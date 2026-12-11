"use client";
import RatingBadge from "../reviews/RatingBadge";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, Download } from "lucide-react";
import { site } from "@/lib/data/site";
import { buildPhrases, stackLayers } from "@/lib/data/stack";
import { scrollToId } from "@/lib/scroll";
import { hasWebGL } from "@/lib/webgl";
import { useInView } from "@/lib/hooks/useInView";
import { useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { GithubIcon, LinkedinIcon } from "../ui/BrandIcons";

const StackScene = dynamic(() => import("../three/StackScene"), { ssr: false });

const ease = [0.22, 1, 0.36, 1] as const;
const INTRO = 0.9; // seconds the letterbox takes to open

/** Word revealed letter by letter from behind a mask. */
function MaskedWord({ text, delay, className = "" }: { text: string; delay: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <span className={`inline-flex overflow-hidden pb-[0.08em] ${className}`} aria-hidden>
      {text.split("").map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={reduce ? { opacity: 0 } : { y: "110%" }}
          animate={reduce ? { opacity: 1 } : { y: "0%" }}
          transition={{ duration: 1, delay: delay + i * 0.045, ease }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

/** "I build ___" with the phrase cycling every few seconds. */
function RotatingPhrase({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => setI((n) => (n + 1) % buildPhrases.length), 2600);
    }, delay * 1000 + 1800);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [delay]);

  return (
    <span className="relative grid basis-full overflow-hidden sm:basis-auto">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={buildPhrases[i]}
          initial={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease }}
          className="text-gradient whitespace-nowrap pb-1"
        >
          {buildPhrases[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Non-WebGL version of the stack: three isometric CSS slabs. */
function StackFallback({ active, onActive }: { active: number | null; onActive: (i: number | null) => void }) {
  return (
    <div className="grid h-full w-full place-items-center [perspective:1400px]" aria-hidden>
      <div className="relative h-56 w-56 [transform:rotateX(58deg)_rotateZ(-40deg)] [transform-style:preserve-3d] sm:h-64 sm:w-64">
        {stackLayers.map((l, i) => (
          <div
            key={l.id}
            onPointerEnter={() => onActive(i)}
            onPointerLeave={() => onActive(null)}
            className="absolute inset-0 rounded-2xl border-2 p-4 transition-transform duration-500"
            style={{
              borderColor: l.color,
              background: `linear-gradient(135deg, ${l.color}26, rgba(10,15,34,0.92))`,
              boxShadow: `0 0 50px -10px ${l.color}`,
              transform: `translateZ(${(2 - i) * 70 + (active === i ? 26 : 0)}px)`,
              opacity: active !== null && active !== i ? 0.5 : 1,
            }}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: l.color }}>
              {l.index} /
            </p>
            <p className="font-display text-xl font-extrabold uppercase text-white">{l.title}</p>
            <p className="mt-1 font-mono text-[10px] text-white/60">{l.tech.join(" · ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion() ?? false;
  const compact = useMediaQuery("(max-width: 1023px)");
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef(0);
  const visible = useInView(stageRef, { rootMargin: "0px" });
  const [mode, setMode] = useState<"pending" | "3d" | "fallback">("pending");
  const [pageVisible, setPageVisible] = useState(true);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const no3d = !hasWebGL() || new URLSearchParams(location.search).has("no3d");
    const id = window.setTimeout(() => setMode(no3d ? "fallback" : "3d"), no3d ? 0 : 120);
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Scroll exit: the copy drifts up, the stack separates and recedes
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  useMotionValueEvent(progress, "change", (v) => {
    scrollRef.current = v;
  });
  const copyY = useTransform(progress, [0, 1], [0, -120]);
  const copyOpacity = useTransform(progress, [0, 0.55], [1, 0]);
  const stageOpacity = useTransform(progress, [0.2, 0.9], [1, 0]);
  const stageScale = useTransform(progress, [0, 1], [1, 0.9]);

  const d = reduce ? 0 : INTRO;
  const current = active !== null ? stackLayers[active] : null;

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* backdrop: glow + grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 opacity-70" />
        <div className="absolute right-[-10%] top-1/2 h-[80vmin] w-[80vmin] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,108,246,0.25)_0%,rgba(34,211,238,0.08)_45%,transparent_70%)] blur-2xl" />
      </div>

      <div className="container-x grid flex-1 items-center gap-6 pb-16 pt-24 sm:pt-28 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:pb-20 lg:pt-24">
        {/* ---------- identity ---------- */}
        <motion.div style={{ y: copyY, opacity: copyOpacity }} className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: d, duration: 0.9, ease }}
            className="flex items-center gap-4"
          >
            <span className="relative block h-16 w-16 shrink-0 rounded-full sm:h-[72px] sm:w-[72px]">
              <span aria-hidden className="conic-ring absolute -inset-[2px] rounded-full" />
              <span className="relative block h-full w-full overflow-hidden rounded-full bg-space-900">
                <Image
                  src={site.portrait}
                  alt="Portrait of Kamrul Hasan"
                  width={720}
                  height={897}
                  priority
                  sizes="72px"
                  className="h-full w-full object-cover object-[50%_18%]"
                />
              </span>
            </span>
            <span className="flex flex-col gap-1.5">
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/55">Hello, I&apos;m</span>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300/90">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Available for opportunities
              </span>
              <RatingBadge />
            </span>
          </motion.div>

          <h1
            id="hero-title"
            aria-label={`${site.name}, ${site.headline}`}
            className="mt-6 font-display text-[clamp(3.1rem,11vw,6.4rem)] font-extrabold leading-[0.9] tracking-[-0.045em] text-white lg:text-[clamp(3.6rem,6.4vw,6.6rem)]"
          >
            <MaskedWord text="Kamrul" delay={d + 0.1} />
            <br />
            <MaskedWord text="Hasan" delay={d + 0.3} className="text-gradient" />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: d + 0.8, duration: 0.8, ease }}
            className="mt-6 flex flex-wrap items-baseline gap-x-[0.3em] font-display text-[clamp(1.3rem,3.6vw,2rem)] lg:text-[clamp(1.4rem,2.3vw,2rem)] font-semibold leading-tight text-white/90"
          >
            <span>I build</span>
            <RotatingPhrase delay={d} />
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: d + 0.95, duration: 0.8, ease }}
            className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.22em] text-white/55 sm:text-[13px]"
          >
            <span className="whitespace-nowrap">Software Developer</span>
            <span aria-hidden className="hidden h-1 w-1 rounded-full bg-cyan-300 sm:block" />
            <span className="whitespace-nowrap">Full-Stack (MERN)</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: d + 1.1, duration: 0.8, ease }}
            className="mt-8 flex flex-wrap items-center gap-3 sm:mt-9"
          >
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollToId("projects");
              }}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-space-950 shadow-[0_0_40px_-8px_rgba(165,243,252,0.6)] transition hover:-translate-y-0.5 hover:bg-cyan-100"
            >
              Explore My Work
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </a>
            <a
              href={site.resume}
              download
              className="group inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:border-cyan-300/60"
            >
              <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden />
              Resume
            </a>
            <span className="hidden gap-3 sm:flex">
              <a
                href={site.socials.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile (opens in a new tab)"
                className="grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 backdrop-blur-md transition hover:-translate-y-0.5 hover:text-white"
              >
                <GithubIcon className="h-[18px] w-[18px]" />
              </a>
              <a
                href={site.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile (opens in a new tab)"
                className="grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 backdrop-blur-md transition hover:-translate-y-0.5 hover:text-white"
              >
                <LinkedinIcon className="h-[18px] w-[18px]" />
              </a>
            </span>
          </motion.div>
        </motion.div>

        {/* ---------- the stack ---------- */}
        <motion.div style={{ opacity: stageOpacity, scale: stageScale }} className="relative">
          <motion.div
            ref={stageRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : 0.5, duration: 1 }}
            className="relative h-[min(92vw,400px)] w-full sm:h-[440px] lg:h-[min(66vh,620px)]"
          >
            {mode === "3d" && (
              <StackScene
                scrollRef={scrollRef}
                running={visible && pageVisible}
                reduceMotion={reduce}
                compact={compact}
                active={active}
                onActive={setActive}
              />
            )}
            {mode === "fallback" && <StackFallback active={active} onActive={setActive} />}
          </motion.div>

          {/* legend: hover a chip (or a layer) to light it up */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: d + 1.4, duration: 0.8, ease }}
            className="relative z-10 -mt-2 flex flex-col items-center gap-3"
          >
            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Layers of the stack I work across">
              {stackLayers.map((l, i) => (
                <button
                  key={l.id}
                  type="button"
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(active === i ? null : i)}
                  aria-pressed={active === i}
                  className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition"
                  style={{
                    borderColor: active === i ? l.color : "rgba(255,255,255,0.12)",
                    background: active === i ? `${l.color}1f` : "rgba(255,255,255,0.03)",
                    color: active === i ? "#fff" : "rgba(255,255,255,0.65)",
                  }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: l.color }} />
                  {l.title}
                </button>
              ))}
            </div>
            <p className="min-h-10 max-w-sm px-2 text-center text-sm leading-5 text-white/60 sm:min-h-5 sm:max-w-none" aria-live="polite">
              {current ? (
                <>
                  <span style={{ color: current.color }}>{current.title}:</span> {current.caption} with{" "}
                  {current.tech.slice(0, 3).join(", ")}
                </>
              ) : (
                <span className="text-white/40">One developer, every layer of the stack</span>
              )}
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* bottom HUD */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: d + 1.6, duration: 1 }}
        className="pointer-events-none absolute inset-x-0 bottom-6 z-10 hidden font-mono text-[10px] uppercase tracking-[0.3em] text-white/45 lg:block"
      >
        <motion.div style={{ opacity: copyOpacity }} className="container-x flex items-end justify-between">
          <p>{site.location}</p>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("about");
            }}
            className="pointer-events-auto flex items-center gap-3 hover:text-white"
            aria-label="Scroll to About section"
          >
            Scroll
            <span className="relative block h-10 w-px overflow-hidden bg-white/15">
              <span className="animate-scroll-line absolute inset-x-0 top-0 h-4 bg-cyan-300" />
            </span>
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
