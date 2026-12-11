"use client";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck } from "lucide-react";
import { useReviews } from "@/lib/reviews/useReviews";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";
import Stars from "../reviews/Stars";
import ReviewCard from "../reviews/ReviewCard";

const PAGE = 6;

export default function Reviews() {
  const state = useReviews();
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(PAGE);
  const data = state.status === "ready" ? state.data : null;
  const has = !!data && data.summary.count > 0;

  // The section stays in the DOM (hidden) so the navbar can observe it once reviews arrive.
  return (
    <section id="reviews" aria-labelledby="reviews-title" hidden={!has} className="section-pad relative">
      {has && (
        <div className="container-x">
          <SectionHeading
            id="reviews-title"
            eyebrow="Client reviews"
            title={
              <>
                What clients <span className="text-gradient">say</span>
              </>
            }
            description="Every review comes from a client who signed in with Google after we finished a project, one review per account."
          />

          <div className="grid gap-10 lg:grid-cols-[19rem_1fr] lg:gap-14 [&>*]:min-w-0">
            {/* summary */}
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-3xl border border-amber-200/15 bg-gradient-to-b from-amber-300/[0.07] to-transparent p-6 sm:p-7">
                <p className="flex items-end gap-3">
                  <span className="font-display text-7xl font-extrabold leading-none tracking-tight text-white tabular-nums">
                    {data.summary.average.toFixed(1)}
                  </span>
                  <span className="pb-2 text-sm text-white/50">out of 5</span>
                </p>
                <Stars value={data.summary.average} size={22} className="mt-4" />
                <p className="mt-3 text-sm text-muted">
                  Average of {data.summary.count} client review{data.summary.count === 1 ? "" : "s"}
                </p>

                <dl className="mt-6 space-y-2" aria-label="Rating breakdown">
                  {[5, 4, 3, 2, 1].map((n) => {
                    const c = data.summary.distribution[n - 1];
                    const pct = data.summary.count ? (c / data.summary.count) * 100 : 0;
                    return (
                      <div key={n} className="grid grid-cols-[1.25rem_1fr_1.5rem] items-center gap-3 text-xs">
                        <dt className="text-white/60 tabular-nums">{n}</dt>
                        <dd className="h-2 overflow-hidden rounded-full bg-white/[0.07]" aria-label={`${c} review${c === 1 ? "" : "s"} with ${n} star${n === 1 ? "" : "s"}`}>
                          <motion.span
                            className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-200"
                            initial={{ width: reduce ? `${pct}%` : 0 }}
                            whileInView={{ width: `${pct}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 1, delay: (5 - n) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </dd>
                        <dd aria-hidden className="text-right text-white/45 tabular-nums">
                          {c}
                        </dd>
                      </div>
                    );
                  })}
                </dl>

                <p className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-white/45">
                  <BadgeCheck className="h-4 w-4 text-cyan-300" aria-hidden />
                  Verified with Google sign-in
                </p>
              </div>
            </Reveal>

            {/* reviews */}
            <div>
              <div className="gap-5 sm:columns-2 [&>*]:mb-5 [&>*]:break-inside-avoid">
                {data.reviews.slice(0, shown).map((r) => (
                  <ReviewCard key={r.id} review={r} />
                ))}
              </div>
              {data.reviews.length > shown && (
                <button
                  type="button"
                  onClick={() => setShown((s) => s + PAGE)}
                  className="mt-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-white/40"
                >
                  Show more reviews ({data.reviews.length - shown} left)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
