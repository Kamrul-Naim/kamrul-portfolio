"use client";
import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import type { PublicReview } from "@/lib/reviews/shared";
import Stars from "./Stars";

const monthYear = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });
const LONG = 320;

export function Avatar({ name, src, size = 44 }: { name: string; src: string | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  if (src && !broken) {
    return (
      // Google profile photos: plain <img> with no referrer, as Google requires
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="shrink-0 rounded-full object-cover ring-1 ring-white/15"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-300/30 to-violet-500/30 font-display text-sm font-semibold text-white ring-1 ring-white/15"
      style={{ width: size, height: size }}
    >
      {initials}
    </span>
  );
}

export default function ReviewCard({ review, className = "" }: { review: PublicReview; className?: string }) {
  const [open, setOpen] = useState(false);
  const long = review.comment.length > LONG;
  const text = long && !open ? `${review.comment.slice(0, LONG).replace(/\s+\S*$/, "")}…` : review.comment;
  const meta = [review.role, review.project].filter(Boolean).join(", ");

  return (
    <figure className={`relative rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-6 sm:p-7 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <Stars value={review.rating} size={17} />
        <time dateTime={review.createdAt} className="text-xs text-white/40">
          {monthYear.format(new Date(review.createdAt))}
        </time>
      </div>
      <blockquote className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-white/85">{text}</blockquote>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="mt-2 text-sm font-medium text-amber-200 underline-offset-4 hover:underline"
        >
          {open ? "Show less" : "Read the full review"}
        </button>
      )}
      <figcaption className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
        <Avatar name={review.name} src={review.avatar} />
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 font-display text-[15px] font-semibold text-white">
            <span className="truncate">{review.name}</span>
            <BadgeCheck className="h-4 w-4 shrink-0 text-cyan-300" aria-label="Verified with Google" />
          </span>
          {meta && <span className="block truncate text-sm text-muted">{meta}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
