"use client";
import { useId, useState } from "react";
import { ratingWords } from "@/lib/reviews/shared";

// A soft, rounded star, drawn here so the stroke and fill can change independently.
const STAR =
  "M12 2.8c.4 0 .7.2.9.6l2.3 4.7 5.2.8c.8.1 1.1 1.1.5 1.7l-3.8 3.7.9 5.2c.1.8-.7 1.4-1.4 1l-4.6-2.4-4.6 2.4c-.7.4-1.6-.2-1.4-1l.9-5.2L3.1 10.6c-.6-.6-.3-1.6.5-1.7l5.2-.8 2.3-4.7c.2-.4.5-.6.9-.6Z";

/**
 * Five large stars on native radio inputs: arrow keys, Tab and screen readers work as usual.
 * Colours come from the review page's CSS variables (--honey, --star-line, --ink, --muted).
 */
export default function RatingKeys({
  value,
  onChange,
  invalid,
  describedBy,
}: {
  value: number;
  onChange: (v: number) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const name = useId();
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset aria-describedby={describedBy} aria-invalid={invalid || undefined}>
      <legend className="text-[15px] font-medium text-(--ink)">How would you rate the project?</legend>
      <div className="-ml-1 mt-3 flex items-center gap-0.5 sm:gap-1.5" onPointerLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => {
          const lit = n <= shown;
          return (
            <label
              key={n}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(n)}
              className="group relative cursor-pointer rounded-full p-1"
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={value === n}
                onChange={() => onChange(n)}
                className="peer sr-only"
                aria-label={`${n} star${n > 1 ? "s" : ""}, ${ratingWords[n]}`}
              />
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className={`h-10 w-10 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-active:scale-90 sm:h-12 sm:w-12 ${
                  n === value ? "scale-110" : "group-hover:scale-105"
                }`}
              >
                <path
                  d={STAR}
                  fill={lit ? "var(--honey)" : "transparent"}
                  stroke={lit ? "var(--honey)" : invalid ? "var(--danger)" : "var(--star-line)"}
                  strokeWidth={1.3}
                  strokeLinejoin="round"
                  className="transition-[fill,stroke] duration-200"
                />
              </svg>
              <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full ring-(--pine) peer-focus-visible:ring-2" />
            </label>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-1.5 h-5 text-sm text-(--muted)">
        {shown ? ratingWords[shown] : "Tap a star to rate"}
      </p>
    </fieldset>
  );
}
