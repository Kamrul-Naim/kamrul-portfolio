"use client";
import { useId, useState } from "react";
import { Star } from "lucide-react";
import { ratingWords } from "@/lib/reviews/shared";

/**
 * Five star keycaps, the same physical language as the Skills keyboard.
 * Native radio inputs underneath, so arrow keys, Tab and screen readers work as usual.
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
      <legend className="mb-4 text-sm text-white/70">Your rating</legend>
      <div>
        <div className="flex gap-1 min-[360px]:gap-1.5 sm:gap-2.5" onPointerLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => {
            const lit = n <= shown;
            const pressed = n <= value;
            return (
              <label
                key={n}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(n)}
                className="group relative cursor-pointer select-none"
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
                {/* key well */}
                <span aria-hidden className="block rounded-[14px] bg-black/50 p-[3px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.7)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-300">
                  <span
                    className="grid h-10 w-10 place-items-center rounded-[11px] transition-[transform,box-shadow,background] duration-200 ease-out min-[360px]:h-11 min-[360px]:w-11 min-[420px]:h-14 min-[420px]:w-14 sm:h-16 sm:w-16"
                    style={{
                      transform: pressed ? "translateY(3px)" : lit ? "translateY(-1px)" : "translateY(0)",
                      background: lit
                        ? "linear-gradient(160deg, #fcd34d 0%, #f59e0b 45%, #b45309 100%)"
                        : "linear-gradient(160deg, #222a4d 0%, #151a33 60%, #0f1328 100%)",
                      boxShadow: pressed
                        ? "0 2px 0 #5b2b06, 0 0 28px -4px rgba(251,191,36,0.55), inset 0 1px 0 rgba(255,255,255,0.45)"
                        : lit
                          ? "0 6px 0 #6b3407, 0 0 22px -6px rgba(251,191,36,0.5), inset 0 1px 0 rgba(255,255,255,0.45)"
                          : "0 5px 0 #070915, inset 0 1px 0 rgba(255,255,255,0.08)",
                    }}
                  >
                    <Star
                      className={`h-5 w-5 transition-colors sm:h-6 sm:w-6 ${lit ? "text-amber-50 drop-shadow-[0_1px_0_rgba(120,53,15,0.6)]" : "text-white/25 group-hover:text-white/45"}`}
                      fill="currentColor"
                      strokeWidth={0}
                    />
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>
      <p aria-live="polite" className="mt-3 h-6 font-display text-base font-semibold text-amber-200">
        {ratingWords[shown]}
      </p>
    </fieldset>
  );
}
