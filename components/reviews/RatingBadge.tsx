"use client";
import { AnimatePresence, motion } from "motion/react";
import { useReviews } from "@/lib/reviews/useReviews";
import { scrollToId } from "@/lib/scroll";
import Stars from "./Stars";

/** Average client rating for the hero. Renders nothing until there is at least one review. */
export default function RatingBadge() {
  const s = useReviews();
  const summary = s.status === "ready" && s.data.summary.count > 0 ? s.data.summary : null;
  return (
    <AnimatePresence>
      {summary && (
        <motion.a
          href="#reviews"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("reviews");
          }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 text-xs text-white/70 transition hover:text-white"
          aria-label={`Rated ${summary.average.toFixed(1)} out of 5 from ${summary.count} client review${summary.count === 1 ? "" : "s"}. Read the reviews.`}
        >
          <Stars value={summary.average} size={13} />
          <span>
            <span className="font-semibold text-amber-200 tabular-nums">{summary.average.toFixed(1)}</span> from {summary.count} client review
            {summary.count === 1 ? "" : "s"}
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
