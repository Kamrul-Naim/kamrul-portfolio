"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Loader2, TriangleAlert } from "lucide-react";
import { LIMITS, type PublicReview } from "@/lib/reviews/shared";
import RatingKeys from "./RatingKeys";
import { FloatingInput, FloatingTextarea } from "./FloatingField";
import Stars from "./Stars";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const ease = [0.22, 1, 0.36, 1] as const;

/* ---------- Google Identity Services (loaded on this page only) ---------- */

interface GoogleId {
  initialize(o: { client_id: string; callback: (r: { credential: string }) => void; auto_select?: boolean; ux_mode?: "popup"; context?: "signin" | "use" }): void;
  renderButton(el: HTMLElement, o: Record<string, string | number>): void;
  disableAutoSelect(): void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

let gisPromise: Promise<GoogleId> | null = null;
function loadGis(): Promise<GoogleId> {
  gisPromise ??= new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve(window.google.accounts.id);
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client?hl=en";
    s.async = true;
    s.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error("gis")));
    s.onerror = () => {
      gisPromise = null;
      reject(new Error("gis"));
    };
    document.head.appendChild(s);
  });
  return gisPromise;
}

/* ---------- state ---------- */

type Profile = { name: string; avatar: string | null; email: string };
type Stage =
  | { kind: "signin"; notice?: string }
  | { kind: "checking" }
  | { kind: "form"; credential: string; profile: Profile }
  | { kind: "done"; review: PublicReview }
  | { kind: "already"; review: PublicReview | null };

type FieldErrors = Partial<Record<"rating" | "name" | "comment", string>>;

/* ---------- pieces ---------- */

const serif = "font-(family-name:--serif)";
const monthYear = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });

function GoogleButton({ onCredential }: { onCredential: (c: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const cb = useRef(onCredential);
  cb.current = onCredential;

  useEffect(() => {
    let alive = true;
    loadGis()
      .then((gis) => {
        if (!alive || !ref.current) return;
        gis.initialize({ client_id: CLIENT_ID, callback: (r) => cb.current(r.credential), ux_mode: "popup", context: "use" });
        const width = Math.min(340, ref.current.offsetWidth || 320);
        gis.renderButton(ref.current, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width, logo_alignment: "left", locale: "en" });
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  if (failed) {
    return (
      <Notice>Google sign-in could not load. Turn off any blocker for accounts.google.com, then reload this page.</Notice>
    );
  }
  return <div ref={ref} className="h-11 w-full max-w-[340px]" />;
}

function Notice({ children, tone = "error" }: { children: React.ReactNode; tone?: "error" | "info" }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-[14px] px-4 py-3 text-sm leading-relaxed ${
        tone === "error" ? "bg-(--danger-soft) text-(--danger)" : "bg-white text-(--muted)"
      }`}
    >
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

function Avatar({ name, src, size = 36 }: { name: string; src: string | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  if (src && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" width={size} height={size} referrerPolicy="no-referrer" onError={() => setBroken(true)}
        className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
    );
  }
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-(--pine-soft) text-xs font-semibold text-(--pine)" style={{ width: size, height: size }}>
      {initials}
    </span>
  );
}

/** The review as it will look, in this page's light style. */
function Preview({ review }: { review: PublicReview }) {
  const meta = [review.role, review.project].filter(Boolean).join(", ");
  return (
    <figure className="rounded-[18px] bg-white p-6 shadow-[0_1px_0_var(--line),0_12px_32px_-18px_rgba(30,43,38,0.25)]">
      <div className="flex items-center justify-between gap-3">
        <Stars value={review.rating} size={18} tone="light" />
        <time dateTime={review.createdAt} className="text-xs text-(--muted)">{monthYear.format(new Date(review.createdAt))}</time>
      </div>
      <blockquote className={`${serif} mt-4 whitespace-pre-line text-[17px] leading-relaxed text-(--ink)`}>{review.comment}</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-(--line) pt-4">
        <Avatar name={review.name} src={review.avatar} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-(--ink)">{review.name}</span>
          {meta && <span className="block truncate text-[13px] text-(--muted)">{meta}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

function PortfolioLink() {
  return (
    <Link href="/#reviews" className="inline-flex items-center gap-1.5 text-sm font-semibold text-(--pine) underline-offset-4 hover:underline">
      See it on my portfolio <ArrowUpRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}

/* ---------- main ---------- */

export default function ReviewForm() {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>({ kind: "signin" });

  const [rating, setRating] = useState(0);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [project, setProject] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const onCredential = useCallback(async (credential: string) => {
    setStage({ kind: "checking" });
    try {
      const res = await fetch("/api/reviews/me", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ credential }),
      });
      const data = await res.json();
      if (!res.ok) return setStage({ kind: "signin", notice: data.error ?? "Sign-in failed. Try again." });
      if (data.review) return setStage({ kind: "already", review: data.review });
      setName((n) => n || data.profile.name);
      setStage({ kind: "form", credential, profile: data.profile });
    } catch {
      setStage({ kind: "signin", notice: "The review service could not be reached. Check your connection and sign in again." });
    }
  }, []);

  function switchAccount() {
    window.google?.accounts.id.disableAutoSelect();
    setStage({ kind: "signin" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (stage.kind !== "form") return;
    const next: FieldErrors = {};
    if (!rating) next.rating = "Choose a rating from 1 to 5 stars.";
    if (name.trim().length < LIMITS.name.min) next.name = "Add the name you want shown with your review.";
    if (comment.trim().length < LIMITS.comment.min)
      next.comment = `Write at least ${LIMITS.comment.min} characters, ${LIMITS.comment.min - comment.trim().length} to go.`;
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) {
      document.getElementById(next.rating ? "rating-help" : next.name ? "name" : "comment")?.focus();
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ credential: stage.credential, rating, name, role, project, comment }),
      });
      const data = await res.json();
      if (res.status === 201) setStage({ kind: "done", review: data.review });
      else if (res.status === 409) setStage({ kind: "already", review: data.review });
      else if (res.status === 401) setStage({ kind: "signin", notice: data.error });
      else setFormError(data.error ?? "Your review was not posted. Try again.");
    } catch {
      setFormError("Your review was not posted because the connection dropped. Try again.");
    } finally {
      setSending(false);
    }
  }

  const enter = reduce ? { opacity: 0 } : { opacity: 0, y: 12 };
  const shown = { opacity: 1, y: 0 };

  if (!CLIENT_ID) return <Notice tone="info">Reviews open soon. Sign-in with Google is not switched on for this site yet.</Notice>;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {(stage.kind === "signin" || stage.kind === "checking") && (
        <motion.section key="signin" initial={enter} animate={shown} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }} aria-label="Sign in">
          <p className="text-[15px] leading-relaxed text-(--muted)">
            Sign in with Google to continue. It keeps reviews to one per person, and your email is never shown.
          </p>
          {stage.kind === "signin" && stage.notice && (
            <div className="mt-5">
              <Notice>{stage.notice}</Notice>
            </div>
          )}
          <div className="mt-6 min-h-11">
            {stage.kind === "checking" ? (
              <p className="flex h-11 items-center gap-2 text-sm text-(--muted)" role="status">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Checking your account…
              </p>
            ) : (
              <GoogleButton onCredential={onCredential} />
            )}
          </div>
          <p className="mt-5 text-[13px] text-(--muted)">
            Google shares only your name, email and photo.{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-(--ink)">
              Privacy policy
            </Link>
          </p>
        </motion.section>
      )}

      {stage.kind === "form" && (
        <motion.form key="form" noValidate onSubmit={submit} initial={enter} animate={shown} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }} aria-label="Your review">
          <div className="flex items-center gap-3 text-sm">
            <Avatar name={stage.profile.name} src={stage.profile.avatar} size={32} />
            <span className="min-w-0 flex-1 truncate text-(--muted)">
              Posting as <span className="font-medium text-(--ink)">{stage.profile.name}</span>
            </span>
            <button type="button" onClick={switchAccount} className="shrink-0 text-[13px] font-medium text-(--pine) underline-offset-4 hover:underline">
              Switch
            </button>
          </div>

          <hr className="my-8 border-(--line)" />

          <RatingKeys
            value={rating}
            onChange={(v) => {
              setRating(v);
              setErrors((er) => ({ ...er, rating: undefined }));
            }}
            invalid={!!errors.rating}
            describedBy="rating-help"
          />
          <p id="rating-help" tabIndex={-1} className="text-[12.5px] text-(--danger) outline-none empty:hidden">
            {errors.rating}
          </p>

          <div className="mt-8 space-y-4">
            <FloatingTextarea
              id="comment"
              label="Your review"
              value={comment}
              maxLength={LIMITS.comment.max}
              count={comment.length}
              max={LIMITS.comment.max}
              onChange={(e) => {
                setComment(e.target.value);
                if (errors.comment && e.target.value.trim().length >= LIMITS.comment.min) setErrors((er) => ({ ...er, comment: undefined }));
              }}
              error={errors.comment}
              hint="How did the project go, and what was it like working together?"
              required
            />
            <FloatingInput
              id="name"
              label="Name shown with your review"
              autoComplete="name"
              value={name}
              maxLength={LIMITS.name.max}
              onChange={(e) => setName(e.target.value)}
              error={errors.name}
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FloatingInput
                id="role"
                label="Role and company (optional)"
                autoComplete="organization-title"
                value={role}
                maxLength={LIMITS.role.max}
                onChange={(e) => setRole(e.target.value)}
              />
              <FloatingInput
                id="project"
                label="What I built (optional)"
                value={project}
                maxLength={LIMITS.project.max}
                onChange={(e) => setProject(e.target.value)}
              />
            </div>
          </div>

          {formError && (
            <div className="mt-6">
              <Notice>{formError}</Notice>
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-(--pine) px-7 text-[15px] font-semibold text-white transition hover:bg-(--pine-deep) active:scale-[0.99] disabled:opacity-60"
          >
            {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {sending ? "Posting review…" : "Post review"}
          </button>
          <p className="mt-3 text-center text-[12.5px] text-(--muted)">Your review appears on my portfolio straight away.</p>
        </motion.form>
      )}

      {stage.kind === "done" && (
        <motion.section key="done" initial={enter} animate={shown} transition={{ duration: 0.45, ease }} aria-labelledby="done-title" role="status">
          <h2 id="done-title" className={`${serif} text-[28px] leading-tight text-(--ink)`}>
            Thank you, {stage.review.name.split(" ")[0]}.
          </h2>
          <p className="mt-2 text-[15px] text-(--muted)">Your review is live on my portfolio.</p>
          <div className="mt-7">
            <Preview review={stage.review} />
          </div>
          <div className="mt-6">
            <PortfolioLink />
          </div>
        </motion.section>
      )}

      {stage.kind === "already" && (
        <motion.section key="already" initial={enter} animate={shown} transition={{ duration: 0.45, ease }} aria-labelledby="already-title">
          <h2 id="already-title" className={`${serif} text-[28px] leading-tight text-(--ink)`}>
            You have already left a review
          </h2>
          <p className="mt-2 text-[15px] text-(--muted)">
            Each Google account can post one review.{stage.review ? " Here is yours." : ""}
          </p>
          {stage.review && (
            <div className="mt-7">
              <Preview review={stage.review} />
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <PortfolioLink />
            <button type="button" onClick={switchAccount} className="text-sm font-medium text-(--muted) underline-offset-4 hover:text-(--ink) hover:underline">
              Use a different Google account
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
