"use client";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import SectionHeading from "../ui/SectionHeading";

const steps = [
  { title: "Plan", text: "I start with the problem and the people who will use it, then map the screens, data and APIs before writing code." },
  { title: "Build", text: "Frontend and backend grow together: React interfaces on top of clean, well-structured APIs and data models." },
  { title: "Test", text: "Edge cases, user roles, slow connections and small screens. I fix what breaks before anyone else sees it." },
  { title: "Ship", text: "Deployed, documented and handed over, with readable code your team can keep building on." },
];

// clips on the timeline: [start %, width %, label]
const tracks: { name: string; tone: string; clips: [number, number, string][] }[] = [
  { name: "UI", tone: "bg-cream/90 text-cream-ink", clips: [[3, 15, "Wireframes"], [27, 26, "Components"], [56, 18, "Responsive"], [80, 15, "Polish"]] },
  { name: "API", tone: "bg-accent text-white", clips: [[12, 20, "Routes"], [35, 18, "Auth"], [56, 22, "Validation"]] },
  { name: "DB", tone: "bg-[#3a3835] text-ink", clips: [[6, 24, "Schema"], [40, 14, "Indexes"], [66, 12, "Seed"]] },
  { name: "QA", tone: "bg-[#2b2a28] text-body", clips: [[50, 10, "Tests"], [62, 13, "Review"], [86, 10, "Deploy"]] },
];

const ticks = ["Day 1", "Day 4", "Day 8", "Day 12", "Day 16"];

export default function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const tilt = useTransform(scrollYProgress, [0, 0.35], reduce ? [0, 0] : [32, 0]);
  const lift = useTransform(scrollYProgress, [0, 0.35], reduce ? [0, 0] : [60, 0]);
  const head = useTransform(scrollYProgress, [0.25, 0.95], ["0%", "100%"]);
  const [active, setActive] = useState(-1);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const t = (v - 0.25) / 0.7;
    setActive(t < 0.02 ? -1 : Math.min(3, Math.floor(t * 4)));
  });
  const clock = useTransform(scrollYProgress, (v) => {
    const days = Math.max(0, Math.min(16, Math.round(((v - 0.25) / 0.7) * 16)));
    return `DAY ${String(days).padStart(2, "0")} / 16`;
  });

  return (
    <section id="process" aria-labelledby="process-title" className="section-pad relative">
      <div className="container-x" ref={ref}>
        <SectionHeading
          id="process-title"
          index="05"
          label="Process"
          title={
            <>
              How a feature
              <br />
              gets shipped.
            </>
          }
        />

        {/* the timeline, tilted back until you scroll to it */}
        <div className="[perspective:1400px]">
          <motion.div
            style={{ rotateX: tilt, y: lift, transformOrigin: "50% 100%" }}
            className="overflow-hidden rounded-[18px] border border-line bg-panel shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]"
            aria-hidden
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3 md:px-5">
              <span className="flex items-center gap-3">
                <span className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </span>
                <span className="label-mono text-[10.5px] text-body">new_feature.timeline</span>
              </span>
              <motion.span className="label-mono text-[10.5px] tabular-nums text-accent">{clock}</motion.span>
            </div>

            <div className="relative px-4 pb-5 pt-3 md:px-5">
              {/* ruler */}
              <div className="ml-10 flex justify-between border-b border-line pb-2 md:ml-14">
                {ticks.map((t) => (
                  <span key={t} className="label-mono text-[9.5px] text-body/70">
                    {t}
                  </span>
                ))}
              </div>

              <div className="relative mt-3 space-y-2">
                {tracks.map((tr) => (
                  <div key={tr.name} className="flex items-center gap-2">
                    <span className="label-mono w-8 shrink-0 text-[10px] text-body md:w-12">{tr.name}</span>
                    <div className="relative h-8 flex-1 rounded-[6px] bg-white/[0.025] md:h-10">
                      {tr.clips.map(([x, w, label]) => (
                        <span
                          key={label}
                          className={`absolute inset-y-1 flex items-center overflow-hidden rounded-[5px] px-2 text-[10px] font-medium md:text-xs ${tr.tone}`}
                          style={{ left: `${x}%`, width: `${w}%` }}
                        >
                          <span className="truncate">{label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}

                {/* playhead */}
                <div className="pointer-events-none absolute inset-y-[-0.75rem] left-10 right-0 md:left-14">
                  <motion.div style={{ left: head }} className="absolute inset-y-0 w-px bg-accent">
                    <span className="absolute -left-[5px] -top-1 h-0 w-0 border-x-[5.5px] border-t-[8px] border-x-transparent border-t-accent" />
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* the four steps light up as the playhead passes */}
        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => {
            const on = reduce || i <= active;
            return (
              <li key={s.title} className={`transition-opacity duration-500 ${on ? "opacity-100" : "opacity-35"}`}>
                <div className="flex items-center gap-3">
                  <span className={`label-mono transition-colors duration-500 ${on ? "text-accent" : "text-body"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={`h-px flex-1 transition-colors duration-500 ${on ? "bg-accent/60" : "bg-line"}`} />
                </div>
                <h3 className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-ink">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-body">{s.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
