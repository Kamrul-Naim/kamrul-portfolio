import { Star } from "lucide-react";

/**
 * Read-only star row. `value` may be fractional (e.g. 4.6): each star is
 * clipped to show exactly how much of it is earned.
 */
export default function Stars({
  value,
  size = 16,
  className = "",
  tone = "dark",
}: {
  value: number;
  size?: number;
  className?: string;
  tone?: "dark" | "light";
}) {
  const empty = tone === "light" ? "text-[#D5DDD7]" : "text-white/15";
  const full = tone === "light" ? "text-[#E0A43A]" : "text-amber-300";
  return (
    <span className={`inline-flex items-center gap-[2px] ${className}`} role="img" aria-label={`${value} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }} aria-hidden>
            <Star className={`absolute inset-0 ${empty}`} style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={full} style={{ width: size, height: size }} fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        );
      })}
    </span>
  );
}
