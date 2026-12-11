"use client";
import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, LogOut } from "lucide-react";
import type { AdminReview } from "@/lib/reviews/shared";
import Stars from "./Stars";

const SESSION_KEY = "reviews-admin-key";
const dateFmt = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

export default function ReviewAdmin() {
  const [key, setKey] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [reviews, setReviews] = useState<AdminReview[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async (k: string) => {
    setError(null);
    setBusy("load");
    try {
      const res = await fetch("/api/reviews/admin", { headers: { "x-admin-key": k }, cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        sessionStorage.removeItem(SESSION_KEY);
        setKey(null);
        setError(data.error ?? "Could not load reviews.");
        return;
      }
      sessionStorage.setItem(SESSION_KEY, k);
      setKey(k);
      setReviews(data.reviews);
    } catch {
      setError("The review service could not be reached.");
    } finally {
      setBusy(null);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) load(saved);
  }, [load]);

  async function toggle(r: AdminReview) {
    if (!key) return;
    setBusy(r.id);
    try {
      const res = await fetch("/api/reviews/admin", {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-admin-key": key },
        body: JSON.stringify({ id: r.id, hidden: !r.hidden }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error ?? "Could not update the review.");
      setReviews((list) => list?.map((x) => (x.id === r.id ? { ...x, hidden: data.review.hidden } : x)) ?? null);
    } finally {
      setBusy(null);
    }
  }

  if (!key) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) load(draft.trim());
        }}
        className="space-y-4"
      >
        <label htmlFor="admin-key" className="block text-sm text-white/70">
          Admin key
        </label>
        <input
          id="admin-key"
          type="password"
          autoComplete="current-password"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none focus:border-amber-300/60"
        />
        {error && <p className="text-sm text-rose-300">{error}</p>}
        <button
          type="submit"
          disabled={busy === "load"}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-space-950 disabled:opacity-60"
        >
          {busy === "load" ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} Open reviews
        </button>
      </form>
    );
  }

  const visible = reviews?.filter((r) => !r.hidden).length ?? 0;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {reviews?.length ?? 0} reviews, {visible} shown on the portfolio
        </p>
        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem(SESSION_KEY);
            setKey(null);
            setReviews(null);
            setDraft("");
          }}
          className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" /> Lock
        </button>
      </div>
      {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
      {reviews?.length === 0 && <p className="mt-8 text-white/60">No reviews yet. Share the review link with a client to get the first one.</p>}
      <ul className="mt-6 space-y-4">
        {reviews?.map((r) => (
          <li key={r.id} className={`rounded-2xl border p-5 ${r.hidden ? "border-white/5 bg-white/[0.01] opacity-60" : "border-white/10 bg-white/[0.03]"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-white">
                  {r.name} <span className="font-normal text-white/45">{r.email}</span>
                </p>
                <p className="mt-0.5 text-xs text-white/45">
                  {[r.role, r.project].filter(Boolean).join(", ") || "No role or project"} · {dateFmt.format(new Date(r.createdAt))}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggle(r)}
                disabled={busy === r.id}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:border-white/40 disabled:opacity-60"
              >
                {busy === r.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : r.hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {r.hidden ? "Show on portfolio" : "Hide from portfolio"}
              </button>
            </div>
            <Stars value={r.rating} size={15} className="mt-3" />
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-white/80">{r.comment}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
