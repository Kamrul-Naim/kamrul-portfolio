"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReviews } from "@/lib/reviews/useReviews";
import type { PublicReview } from "@/lib/reviews/shared";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";
import Stars from "../reviews/Stars";

const monthYear = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });
const ease = [0.22, 1, 0.36, 1] as const;

// Big type for short quotes, calmer type as they get longer.
function quoteSize(len: number) {
  if (len <= 140) return "text-2xl sm:text-3xl lg:text-[2.35rem] lg:leading-[1.3]";
  if (len <= 320) return "text-xl sm:text-2xl lg:text-[1.75rem] lg:leading-[1.4]";
  return "text-lg sm:text-xl lg:text-[1.3rem] lg:leading-[1.6]";
}

function Avatar({ name, src }: { name: string; src: string | null }) {
  const [broken, setBroken] = useState(false);
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  if (src && !broken) {
    return (
      // Google profile photos: plain <img> without a referrer, as Google requires
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" width={40} height={40} referrerPolicy="no-referrer" onError={() => setBroken(true)} className="h-10 w-10 shrink-0 rounded-full object-cover" />
    );
  }
  return (
    <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/[0.07] text-xs font-semibold text-ink/80">
      {initials}
    </span>
  );
}

function Quote({ review }: { review: PublicReview }) {
  const meta = [review.role, review.project].filter(Boolean).join(", ");
  return (
    <figure>
      <Stars value={review.rating} size={16} />
      <blockquote className={`mt-6 whitespace-pre-line font-medium tracking-[-0.035em] text-ink ${quoteSize(review.comment.length)}`}>
        <span aria-hidden className="text-accent">“</span>
        {review.comment}
        <span aria-hidden className="text-accent">”</span>
      </blockquote>
      <figcaption className="mt-8 flex items-center gap-3">
        <Avatar name={review.name} src={review.avatar} />
        <span className="min-w-0 text-sm leading-snug">
          <span className="block font-semibold text-ink">{review.name}</span>
          <span className="block text-body">
            {meta ? `${meta}, ` : ""}
            {monthYear.format(new Date(review.createdAt))}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function Reviews() {
  const state = useReviews();
  const reduce = useReducedMotion();
  const [[index, dir], setPage] = useState<[number, number]>([0, 1]);
  const data = state.status === "ready" ? state.data : null;
  const has = !!data && data.summary.count > 0;
  const total = data?.reviews.length ?? 0;
  const go = (step: number) => total > 1 && setPage(([i]) => [(i + step + total) % total, step]);
  const review = data?.reviews[index] ?? data?.reviews[0];

  // The section stays in the DOM (hidden) so the navbar can observe it once reviews arrive.
  return (
    <section id="reviews" aria-labelledby="reviews-title" hidden={!has} className="section-pad relative">
      {has && review && (
        <div className="container-x">
          <SectionHeading
            id="reviews-title"
            index="04"
            label="Client reviews"
            title={
              <>
                What clients
                <br />
                say.
              </>
            }
          />

          <div className="grid gap-12 border-t border-line pt-10 md:pt-14 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-20">
            {/* the average, said once and plainly */}
            <Reveal>
              <p className="headline text-[6rem] tabular-nums text-ink sm:text-[8rem]">
                {data.summary.average.toFixed(1)}
              </p>
              <Stars value={data.summary.average} size={18} className="mt-4" />
              <p className="mt-3 text-sm leading-relaxed text-body">
                Average from {data.summary.count} client{data.summary.count === 1 ? "" : "s"}, each verified by Google sign-in.
              </p>
            </Reveal>

            {/* one review at a time */}
            <Reveal delay={0.1}>
              <div
                role="group"
                aria-roledescription="carousel"
                aria-label="Client reviews"
                tabIndex={total > 1 ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") go(1);
                  if (e.key === "ArrowLeft") go(-1);
                }}
                className="max-w-3xl rounded-sm outline-offset-8"
              >
                <div aria-live="polite" className="relative">
                  <AnimatePresence mode="wait" initial={false} custom={dir}>
                    <motion.div
                      key={review.id}
                      custom={dir}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -24 }}
                      transition={{ duration: 0.45, ease }}
                      drag={total > 1 && !reduce ? "x" : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.15}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -60) go(1);
                        else if (info.offset.x > 60) go(-1);
                      }}
                      className="touch-pan-y"
                    >
                      <Quote review={review} />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {total > 1 && (
                  <div className="mt-10 flex items-center gap-5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => go(-1)}
                        aria-label="Previous review"
                        className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink transition hover:border-white/30"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => go(1)}
                        aria-label="Next review"
                        className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink transition hover:border-white/30"
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      </button>
                    </div>
                    <p className="text-sm tabular-nums text-body">
                      <span className="text-ink">{index + 1}</span> of {total}
                    </p>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      )}
    </section>
  );
}
