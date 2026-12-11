import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { purgeCache, type Config } from "@netlify/functions";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { LIMITS, summarize, type AdminReview, type PublicReview, type ReviewInput } from "../../lib/reviews/shared";

/*
  Client reviews API
  GET   /api/reviews        public reviews + average (cached on the CDN, purged on every write)
  POST  /api/reviews        submit a review; needs a Google ID token; one review per Google account
  POST  /api/reviews/me     look up the signed-in client's own review
  GET   /api/reviews/admin  every review, emails included   (header x-admin-key)
  PATCH /api/reviews/admin  { id, hidden } hide or show one  (header x-admin-key)

  Env (Netlify → Project configuration → Environment variables):
  NEXT_PUBLIC_GOOGLE_CLIENT_ID  the OAuth client ID (public; also used by the page at build time)
  REVIEWS_ADMIN_KEY             a long random secret for the admin page
*/

export const config: Config = {
  path: ["/api/reviews", "/api/reviews/me", "/api/reviews/admin"],
};

interface StoredReview extends AdminReview {
  sub: string;
}

const CACHE_TAG = "reviews";
const google = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const store = () => getStore({ name: "client-reviews", consistency: "strong" });
const keyFor = (email: string) => createHash("sha256").update(email.trim().toLowerCase()).digest("hex");

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
const fail = (status: number, error: string) => json({ error }, status);

function toPublic(r: StoredReview): PublicReview {
  return {
    id: r.id,
    name: r.name,
    avatar: r.avatar,
    role: r.role,
    project: r.project,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
  };
}

/* ---------- input cleaning ---------- */

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0009\u000B-\u001F\u007F]/g;
const line = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(CONTROL, "").replace(/\s+/g, " ").trim().slice(0, max) : "";
const block = (v: unknown, max: number) =>
  typeof v === "string"
    ? v.replace(/\r\n?/g, "\n").replace(CONTROL, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max)
    : "";

async function readBody<T>(req: Request): Promise<T | null> {
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > 16_000) return null;
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

/* ---------- Google identity ---------- */

interface GoogleIdentity {
  sub: string;
  email: string;
  name: string;
  avatar: string | null;
}

async function verifyGoogle(credential: unknown): Promise<GoogleIdentity | null> {
  const audience = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!audience || typeof credential !== "string" || credential.length > 4096) return null;
  try {
    const { payload } = await jwtVerify(credential, google, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience,
    });
    if (typeof payload.email !== "string" || payload.email_verified !== true || typeof payload.sub !== "string") return null;
    const picture = typeof payload.picture === "string" && payload.picture.startsWith("https://") ? payload.picture : null;
    return {
      sub: payload.sub,
      email: payload.email.toLowerCase(),
      name: line(payload.name, LIMITS.name.max) || payload.email.split("@")[0],
      avatar: picture,
    };
  } catch {
    return null;
  }
}

/* ---------- admin ---------- */

function isAdmin(req: Request) {
  const expected = process.env.REVIEWS_ADMIN_KEY;
  const given = req.headers.get("x-admin-key");
  if (!expected || expected.length < 16 || !given) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

async function allReviews(): Promise<StoredReview[]> {
  const s = store();
  const { blobs } = await s.list();
  const rows = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" }) as Promise<StoredReview | null>));
  return rows.filter((r): r is StoredReview => !!r).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function purge() {
  try {
    await purgeCache({ tags: [CACHE_TAG] });
  } catch {
    // not available in local dev; the CDN entry then simply expires
  }
}

/* ---------- handlers ---------- */

async function listPublic() {
  const visible = (await allReviews()).filter((r) => !r.hidden);
  return json({ summary: summarize(visible), reviews: visible.map(toPublic) }, 200, {
    "cache-control": "public, max-age=0, must-revalidate",
    "netlify-cdn-cache-control": "public, durable, s-maxage=3600, stale-while-revalidate=86400",
    "netlify-cache-tag": CACHE_TAG,
  });
}

async function mine(req: Request) {
  const body = await readBody<{ credential?: string }>(req);
  const who = await verifyGoogle(body?.credential);
  if (!who) return fail(401, "Your Google sign-in has expired. Sign in again to continue.");
  const existing = (await store().get(keyFor(who.email), { type: "json" })) as StoredReview | null;
  return json({
    profile: { name: who.name, avatar: who.avatar, email: who.email },
    review: existing ? toPublic(existing) : null,
  });
}

async function submit(req: Request) {
  const body = await readBody<ReviewInput>(req);
  if (!body) return fail(400, "The review could not be read. Refresh the page and try again.");

  const who = await verifyGoogle(body.credential);
  if (!who) return fail(401, "Your Google sign-in has expired. Sign in again to post your review.");

  const rating = Number(body.rating);
  const name = line(body.name, LIMITS.name.max);
  const role = line(body.role, LIMITS.role.max) || null;
  const project = line(body.project, LIMITS.project.max) || null;
  const comment = block(body.comment, LIMITS.comment.max);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail(422, "Choose a rating from 1 to 5 stars.");
  if (name.length < LIMITS.name.min) return fail(422, "Add the name you want shown with your review.");
  if (comment.length < LIMITS.comment.min)
    return fail(422, `Write at least ${LIMITS.comment.min} characters about the work.`);

  const review: StoredReview = {
    id: randomUUID(),
    sub: who.sub,
    email: who.email,
    name,
    avatar: who.avatar,
    role,
    project,
    rating: rating as StoredReview["rating"],
    comment,
    createdAt: new Date().toISOString(),
    hidden: false,
  };

  // onlyIfNew makes "one review per Google account" atomic, even for double clicks
  const result = await store().setJSON(keyFor(who.email), review, { onlyIfNew: true });
  if (!result.modified) {
    const existing = (await store().get(keyFor(who.email), { type: "json" })) as StoredReview | null;
    return json({ error: "This Google account has already posted a review.", review: existing ? toPublic(existing) : null }, 409);
  }
  await purge();
  return json({ review: toPublic(review) }, 201);
}

async function admin(req: Request) {
  if (!isAdmin(req)) return fail(401, "That admin key is not correct.");
  if (req.method === "GET") return json({ reviews: await allReviews() });
  if (req.method === "PATCH") {
    const body = await readBody<{ id?: string; hidden?: boolean }>(req);
    if (!body?.id || typeof body.hidden !== "boolean") return fail(400, "Send an id and hidden: true or false.");
    const s = store();
    const { blobs } = await s.list();
    for (const b of blobs) {
      const r = (await s.get(b.key, { type: "json" })) as StoredReview | null;
      if (r?.id === body.id) {
        r.hidden = body.hidden;
        await s.setJSON(b.key, r);
        await purge();
        return json({ review: r });
      }
    }
    return fail(404, "No review with that id.");
  }
  return fail(405, "Method not allowed.");
}

export default async (req: Request) => {
  const { pathname } = new URL(req.url);
  try {
    if (pathname.endsWith("/admin")) return await admin(req);
    if (pathname.endsWith("/me")) return req.method === "POST" ? await mine(req) : fail(405, "Method not allowed.");
    if (req.method === "GET") return await listPublic();
    if (req.method === "POST") return await submit(req);
    return fail(405, "Method not allowed.");
  } catch (err) {
    console.error("reviews function error", err);
    return fail(500, "The review service is unavailable right now. Try again in a minute.");
  }
};
