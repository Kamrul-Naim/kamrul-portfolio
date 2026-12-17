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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 text-sm text-body transition hover:text-ink"
          aria-label={`Rated ${summary.average.toFixed(1)} out of 5 from ${summary.count} client review${summary.count === 1 ? "" : "s"}. Read the reviews.`}
        >
          <Stars value={summary.average} size={14} />
          <span>
            <span className="font-semibold text-ink tabular-nums">{summary.average.toFixed(1)}</span> from {summary.count} client review
            {summary.count === 1 ? "" : "s"}
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
