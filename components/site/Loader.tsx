"use client";
import { useEffect, useRef } from "react";

/**
 * A short "● REC" timecode that runs for under a second.
 * The overlay slides away with CSS alone, so a slow script can never keep the page hidden.
 */
export default function Loader() {
  const tc = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let raf = 0;
    const pad = (n: number) => String(n).padStart(2, "0");
    const tick = (t: number) => {
      const ms = Math.min(t - start, 850);
      // runs the clock faster than real time so it reads like footage being scrubbed
      const frames = Math.floor((ms / 850) * 24 * 60 * 4);
      const f = frames % 24;
      const s = Math.floor(frames / 24) % 60;
      const m = Math.floor(frames / 1440);
      if (tc.current) tc.current.textContent = `00:${pad(m)}:${pad(s)}:${pad(f)}`;
      if (ms < 850) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div aria-hidden className="loader fixed inset-0 z-[80] grid place-items-center bg-bg motion-reduce:hidden">
      <p className="label-mono flex items-center gap-3 text-sm text-ink">
        <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
        REC <span ref={tc} className="tabular-nums text-body">00:00:00:00</span>
      </p>
    </div>
  );
}
