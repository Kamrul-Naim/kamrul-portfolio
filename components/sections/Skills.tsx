"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Keyboard, MousePointerClick } from "lucide-react";
import { categories, KEY_COLUMNS, skills, type Skill, type SkillCategory } from "@/lib/data/skills";
import { useInView } from "@/lib/hooks/useInView";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/hooks/useMediaQuery";
import { hasWebGL } from "@/lib/webgl";
import SectionHeading from "../ui/SectionHeading";

function KeyboardLoading() {
  return (
    <div className="grid h-full w-full place-items-center">
      <div className="flex flex-col items-center gap-3 text-sm text-muted">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-cyan-300" />
        Assembling keyboard…
      </div>
    </div>
  );
}

const KeyboardScene = dynamic(() => import("../three/KeyboardScene"), { ssr: false, loading: KeyboardLoading });

function SkillIcon({ skill, className }: { skill: Skill; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={skill.iconPath} />
    </svg>
  );
}

/** CSS keycap grid: used when WebGL is unavailable. */
function KeyboardFallback({
  activeId,
  onHover,
  onSelect,
}: {
  activeId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid h-full place-items-center sm:p-4">
      <div
        className="grid gap-2 rounded-3xl border border-white/10 bg-gradient-to-b from-[#161b36] to-[#0b0e1f] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] sm:gap-3 sm:p-5"
        style={{ gridTemplateColumns: `repeat(${KEY_COLUMNS}, minmax(0, 1fr))` }}
      >
        {skills.map((s) => {
          const c = categories[s.category];
          const active = activeId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onMouseEnter={() => onHover(s.id)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(s.id)}
              onBlur={() => onHover(null)}
              onClick={() => onSelect(s.id)}
              aria-label={`${s.name}, ${s.category}`}
              aria-pressed={active}
              className="group relative grid aspect-square w-[min(3.5rem,calc((100vw-6rem)/5))] place-items-center rounded-xl text-white transition-transform duration-150 active:translate-y-1 sm:w-20"
              style={{
                background: `linear-gradient(160deg, ${c.cap}, color-mix(in srgb, ${c.cap} 60%, black))`,
                boxShadow: active
                  ? `0 0 0 2px ${c.color}, 0 6px 0 color-mix(in srgb, ${c.cap} 50%, black), 0 0 30px ${c.color}55`
                  : `0 6px 0 color-mix(in srgb, ${c.cap} 50%, black), inset 0 1px 0 rgba(255,255,255,0.15)`,
              }}
            >
              <span className="absolute left-1.5 top-1 font-mono text-[9px] text-white/50 sm:text-[10px]">{s.key}</span>
              <SkillIcon skill={s} className="h-6 w-6 transition-transform group-hover:-translate-y-0.5 sm:h-8 sm:w-8" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const near = useInView(stageRef, { rootMargin: "800px 0px", once: true });
  const visible = useInView(stageRef, { rootMargin: "100px 0px" });
  const reduce = usePrefersReducedMotion();
  const compact = useMediaQuery("(max-width: 767px)");

  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [press, setPress] = useState<{ id: string; n: number } | null>(null);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    // `?no3d` forces the CSS fallback (handy for testing)
    setWebgl(hasWebGL() && !new URLSearchParams(location.search).has("no3d"));
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const select = useCallback((id: string) => {
    setActiveId(id);
    setPress((p) => ({ id, n: (p?.n ?? 0) + 1 }));
  }, []);

  // Physical keyboard support while the section is on screen
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      const skill = skills.find((s) => s.key === e.key.toUpperCase());
      if (skill) select(skill.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, select]);

  const shownId = hoveredId ?? activeId;
  const shown = skills.find((s) => s.id === shownId) ?? null;

  const step = (dir: 1 | -1) => {
    const idx = skills.findIndex((s) => s.id === (activeId ?? hoveredId));
    const next = skills[(idx + dir + skills.length) % skills.length];
    select(next.id);
  };

  return (
    <section ref={sectionRef} id="skills" aria-labelledby="skills-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="skills-title"
          eyebrow="Technical skills"
          align="center"
          title={
            <>
              My <span className="text-gradient">tech stack</span>
            </>
          }
          description={
            <>
              Every key is a technology I work with. Hover or tap a key, or type on your own keyboard
              {" "}(<kbd className="rounded bg-white/10 px-1.5 font-mono text-sm">1</kbd>–
              <kbd className="rounded bg-white/10 px-1.5 font-mono text-sm">B</kbd>) to explore.
            </>
          }
        />

        <div className="grid items-center gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-6">
          {/* 3D stage */}
          <div
            ref={stageRef}
            className="relative aspect-square max-h-[min(70svh,calc(100svh-7rem))] min-h-[220px] w-full sm:aspect-auto sm:h-[min(440px,calc(100svh-7rem))] lg:h-[min(560px,calc(100svh-7rem))]"
            role="group"
            aria-label="Interactive skills keyboard"
          >
            <div aria-hidden className="absolute inset-x-10 bottom-6 top-16 -z-10 rounded-full bg-gradient-to-r from-cyan-500/15 via-violet-500/15 to-fuchsia-500/10 blur-3xl" />
            {webgl === false ? (
              <KeyboardFallback activeId={activeId} onHover={setHoveredId} onSelect={select} />
            ) : near && webgl ? (
              <KeyboardScene
                skills={skills}
                activeId={activeId}
                hoveredId={hoveredId}
                press={press}
                onHover={setHoveredId}
                onSelect={select}
                running={visible && pageVisible}
                reduceMotion={reduce}
                compact={compact}
                onContextLost={() => setWebgl(false)}
              />
            ) : (
              <KeyboardLoading />
            )}
          </div>

          {/* Info panel */}
          <div aria-live="polite">
            <div className="glass relative min-h-[300px] overflow-hidden rounded-3xl p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {shown ? (
                  <motion.div
                    key={shown.id}
                    initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div
                      aria-hidden
                      className="absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
                      style={{ background: `${categories[shown.category].color}22` }}
                    />
                    <div className="flex items-center gap-4">
                      <span
                        className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-white/10"
                        style={{ background: `${shown.brand}1f`, color: shown.brand }}
                      >
                        <SkillIcon skill={shown} className="h-8 w-8" />
                      </span>
                      <div>
                        <span
                          className="inline-block rounded-full px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider"
                          style={{
                            color: categories[shown.category].color,
                            background: `${categories[shown.category].color}1a`,
                          }}
                        >
                          {shown.category}
                        </span>
                        <h3 className="mt-1.5 font-display text-3xl font-bold text-white">{shown.name}</h3>
                      </div>
                    </div>
                    <p className="mt-5 leading-relaxed text-muted">{shown.description}</p>
                    <p className="mt-5 flex items-center gap-2 text-xs text-muted/80">
                      <Keyboard className="h-3.5 w-3.5" aria-hidden /> Shortcut
                      <kbd className="rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-white">
                        {shown.key}
                      </kbd>
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-[200px] flex-col justify-center"
                  >
                    <MousePointerClick className="h-8 w-8 text-cyan-300" aria-hidden />
                    <h3 className="mt-4 font-display text-2xl font-bold text-white">Press any key</h3>
                    <p className="mt-2 leading-relaxed text-muted">
                      Hover or tap a keycap to see how I use each technology. The keys are colour-coded by category.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                <ul className="flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Categories">
                  {(Object.keys(categories) as SkillCategory[]).map((c) => (
                    <li key={c} className="flex items-center gap-1.5 text-xs text-muted">
                      <span className="h-2 w-2 rounded-full" style={{ background: categories[c].color }} aria-hidden />
                      {c}
                    </li>
                  ))}
                </ul>
                <div className="flex shrink-0 gap-2 pl-3">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-white transition hover:border-cyan-300/50"
                    aria-label="Previous skill"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/5 text-white transition hover:border-cyan-300/50"
                    aria-label="Next skill"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full list for screen readers and search engines */}
        <ul className="sr-only">
          {skills.map((s) => (
            <li key={s.id}>
              {s.name} ({s.category}): {s.description}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
