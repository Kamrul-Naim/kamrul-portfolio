"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Loader2, LogOut, ShieldCheck, TriangleAlert } from "lucide-react";
import { LIMITS, type PublicReview } from "@/lib/reviews/shared";
import RatingKeys from "./RatingKeys";
import { FloatingInput, FloatingTextarea } from "./FloatingField";
import ReviewCard, { Avatar } from "./ReviewCard";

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
        const width = Math.min(360, ref.current.offsetWidth || 320);
        gis.renderButton(ref.current, { theme: "filled_black", size: "large", shape: "pill", text: "continue_with", width, logo_alignment: "left", locale: "en" });
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  if (failed) {
    return (
      <p className="flex items-start gap-2 text-sm text-rose-300">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        Google sign-in could not load. Turn off any blocker for accounts.google.com, then reload this page.
      </p>
    );
  }
  return <div ref={ref} className="h-11 w-full max-w-[360px] [color-scheme:light]" />;
}

function Banner({ children, tone = "error" }: { children: React.ReactNode; tone?: "error" | "info" }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
        tone === "error" ? "border-rose-400/30 bg-rose-500/10 text-rose-100" : "border-cyan-300/25 bg-cyan-400/10 text-cyan-50"
      }`}
    >
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      {children}
    </p>
  );
}

function PortfolioLink() {
  return (
    <Link
      href="/#reviews"
      className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-space-950 transition hover:bg-amber-100"
    >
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

  const enter = reduce ? { opacity: 0 } : { opacity: 0, y: 18 };

  if (!CLIENT_ID) {
    return (
      <Banner tone="info">
        Reviews open soon. Sign-in with Google is not switched on for this site yet.
      </Banner>
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {(stage.kind === "signin" || stage.kind === "checking") && (
        <motion.section key="signin" initial={enter} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease }} aria-labelledby="signin-title">
          <h2 id="signin-title" className="font-display text-lg font-semibold text-white">
            Sign in to leave your review
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Signing in with Google confirms the review is really from you and keeps it to one per account. Your name and profile photo
            appear with the review. Your email address is never shown.
          </p>
          {stage.kind === "signin" && stage.notice && (
            <div className="mt-5">
              <Banner>{stage.notice}</Banner>
            </div>
          )}
          <div className="mt-7 min-h-11">
            {stage.kind === "checking" ? (
              <p className="flex items-center gap-2 text-sm text-white/70" role="status">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Checking your account…
              </p>
            ) : (
              <GoogleButton onCredential={onCredential} />
            )}
          </div>
          <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-white/40">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>
              Google only shares your name, email and photo with this page.{" "}
              <Link href="/privacy" className="underline underline-offset-2 hover:text-white/70">
                Privacy policy
              </Link>
            </span>
          </p>
        </motion.section>
      )}

      {stage.kind === "form" && (
        <motion.form
          key="form"
          noValidate
          onSubmit={submit}
          initial={enter}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease }}
          className="space-y-8"
          aria-label="Your review"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 pr-2">
            <Avatar name={stage.profile.name} src={stage.profile.avatar} size={40} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-white">Posting as {stage.profile.name}</span>
              <span className="block truncate text-xs text-white/45">{stage.profile.email}</span>
            </span>
            <button
              type="button"
              onClick={switchAccount}
              title="Switch account"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              <span className="sr-only min-[420px]:not-sr-only">Switch account</span>
            </button>
          </div>

          <div>
            <RatingKeys
              value={rating}
              onChange={(v) => {
                setRating(v);
                setErrors((er) => ({ ...er, rating: undefined }));
              }}
              invalid={!!errors.rating}
              describedBy="rating-help"
            />
            <p id="rating-help" tabIndex={-1} className="mt-1 text-xs text-rose-300 outline-none">
              {errors.rating}
            </p>
          </div>

          <div className="space-y-4">
            <FloatingInput
              id="name"
              label="Name shown on the review"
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
                label="Role and company"
                autoComplete="organization-title"
                value={role}
                maxLength={LIMITS.role.max}
                onChange={(e) => setRole(e.target.value)}
                hint="Optional, e.g. Founder, Acme Ltd"
              />
              <FloatingInput
                id="project"
                label="What I built for you"
                value={project}
                maxLength={LIMITS.project.max}
                onChange={(e) => setProject(e.target.value)}
                hint="Optional, e.g. Booking website"
              />
            </div>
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
          </div>

          {formError && <Banner>{formError}</Banner>}

          <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-white/40">Your review goes live on kamrulnaim.netlify.app straight away.</p>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-b from-amber-200 to-amber-400 px-7 py-3.5 text-sm font-semibold text-amber-950 shadow-[0_4px_0_#92400e,0_14px_30px_-12px_rgba(251,191,36,0.6)] transition active:translate-y-[3px] active:shadow-[0_1px_0_#92400e] disabled:opacity-60 sm:w-auto"
            >
              {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {sending ? "Posting review…" : "Post review"}
            </button>
          </div>
        </motion.form>
      )}

      {stage.kind === "done" && (
        <motion.section key="done" initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease }} aria-labelledby="done-title" role="status">
          <h2 id="done-title" className="font-display text-2xl font-bold text-white sm:text-3xl">
            Review posted. Thank you, {stage.review.name.split(" ")[0]}.
          </h2>
          <p className="mt-2 text-[15px] text-muted">It is now live on my portfolio, exactly as it appears here.</p>
          <ReviewCard review={stage.review} className="mt-7" />
          <div className="mt-7">
            <PortfolioLink />
          </div>
        </motion.section>
      )}

      {stage.kind === "already" && (
        <motion.section key="already" initial={enter} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease }} aria-labelledby="already-title">
          <h2 id="already-title" className="font-display text-2xl font-bold text-white sm:text-3xl">
            You have already reviewed my work
          </h2>
          <p className="mt-2 text-[15px] text-muted">
            Each Google account can post one review.{stage.review ? " This is the one you posted:" : ""}
          </p>
          {stage.review && <ReviewCard review={stage.review} className="mt-7" />}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <PortfolioLink />
            <button
              type="button"
              onClick={switchAccount}
              className="rounded-full px-4 py-3 text-sm font-medium text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              Use a different Google account
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
