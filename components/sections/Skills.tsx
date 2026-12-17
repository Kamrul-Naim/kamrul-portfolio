"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { skills, type Skill, type SkillCategory } from "@/lib/data/skills";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";

const order: SkillCategory[] = ["Programming", "Frontend", "Backend", "Database", "Tools"];

function Icon({ skill, className = "h-4 w-4" }: { skill: Skill; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={skill.iconPath} />
    </svg>
  );
}

export default function Skills() {
  const [active, setActive] = useState<Skill>(skills.find((s) => s.id === "react") ?? skills[0]);

  return (
    <section id="skills" aria-labelledby="skills-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="skills-title"
          index="02"
          label="Skills"
          title={
            <>
              The tools I
              <br />
              build with.
            </>
          }
          description="Twenty technologies across the stack. Pick one to see how I use it."
        />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
          <Reveal>
            <dl className="divide-y divide-line border-y border-line">
              {order.map((cat) => (
                <div key={cat} className="grid gap-4 py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-start">
                  <dt className="label-mono pt-2.5 text-[11px] text-body">{cat}</dt>
                  <dd>
                    <ul className="flex flex-wrap gap-2">
                      {skills
                        .filter((s) => s.category === cat)
                        .map((s) => {
                          const on = s.id === active.id;
                          return (
                            <li key={s.id}>
                              <button
                                type="button"
                                onClick={() => setActive(s)}
                                onMouseEnter={() => setActive(s)}
                                aria-pressed={on}
                                aria-controls="skill-detail"
                                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[15px] transition-colors ${
                                  on ? "border-accent bg-accent text-white" : "border-line text-ink/90 hover:border-white/30"
                                }`}
                              >
                                <Icon skill={s} className={`h-4 w-4 ${on ? "text-white" : "text-body"}`} />
                                {s.name}
                              </button>
                            </li>
                          );
                        })}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.08} className="lg:sticky lg:top-28 lg:self-start">
            <div id="skill-detail" aria-live="polite" className="min-h-[15rem] rounded-[18px] border border-line bg-panel p-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-white/[0.05]" style={{ color: active.brand }}>
                      <Icon skill={active} className="h-6 w-6" />
                    </span>
                    <span className="label-mono text-[11px] text-body">{active.category}</span>
                  </div>
                  <h3 className="mt-6 text-3xl font-semibold tracking-[-0.045em] text-ink">{active.name}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-body">{active.description}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
