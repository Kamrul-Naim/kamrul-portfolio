"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Award, Code2, GraduationCap, Layers, MapPin, RotateCw, Users } from "lucide-react";
import { about, site } from "@/lib/data/site";
import { useIsCoarsePointer } from "@/lib/hooks/useMediaQuery";
import SectionHeading from "../ui/SectionHeading";

const ease = [0.22, 1, 0.36, 1] as const;

const stats = [
  { value: 3.88, decimals: 2, suffix: "", label: "CGPA in CSE" },
  { value: 3, decimals: 0, suffix: "", label: "Full-stack products shipped" },
  { value: 2, decimals: 0, suffix: "×", label: "Programming contest finalist" },
  { value: 20, decimals: 0, suffix: "", label: "Technologies in my toolkit" },
];

const chapters = [
  {
    icon: Code2,
    color: "#f472b6",
    title: "Foundations in C++",
    detail: "Data structures and algorithms taught me to think about correctness and efficiency first.",
  },
  {
    icon: Award,
    color: "#fbbf24",
    title: about.highlights[0].title,
    detail: about.highlights[0].detail,
  },
  {
    icon: Users,
    color: "#34d399",
    title: about.highlights[1].title,
    detail: about.highlights[1].detail,
  },
  {
    icon: Layers,
    color: "#22d3ee",
    title: "Full-stack MERN",
    detail: "Built Farm2Shop, PulseCare and MovieHub with MongoDB, Express.js, React and Node.js.",
  },
];

/* ---------- pointer tilt ---------- */

function useTilt(max = 12) {
  const reduce = useReducedMotion();
  const coarse = useIsCoarsePointer();
  const off = reduce || coarse;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 160, damping: 18 });
  const sy = useSpring(py, { stiffness: 160, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const handlers = off
    ? {}
    : {
        onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        },
        onPointerLeave: () => {
          px.set(0.5);
          py.set(0.5);
        },
      };
  return { rotateX, rotateY, sx, sy, handlers, off };
}

/* ---------- 3D ID card ---------- */

function IdCard() {
  const [flipped, setFlipped] = useState(false);
  const { rotateX, rotateY, sx, sy, handlers } = useTilt(14);
  const flip = useSpring(0, { stiffness: 90, damping: 16 });
  useEffect(() => flip.set(flipped ? 180 : 0), [flipped, flip]);
  const rotY = useTransform([rotateY, flip] as MotionValue<number>[], ([a, b]: number[]) => a + b);
  const sheenX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const sheenY = useTransform(sy, [0, 1], ["0%", "100%"]);
  const sheen = useMotionTemplate`radial-gradient(circle at ${sheenX} ${sheenY}, rgba(255,255,255,0.18), transparent 45%)`;

  const face =
    "absolute inset-0 rounded-[28px] border border-white/10 bg-[linear-gradient(160deg,#121836_0%,#0a0d1f_55%,#0d0a24_100%)] p-6 shadow-[0_40px_80px_-30px_rgba(34,211,238,0.35)] [backface-visibility:hidden] [transform-style:preserve-3d]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotateX: 30 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: 1.1, ease }}
      className="mx-auto w-full max-w-[19rem] sm:max-w-[22rem] [perspective:1200px]"
    >
      <motion.div
        {...handlers}
        style={{ rotateX, rotateY: rotY }}
        className="relative aspect-[3/4.1] w-full [transform-style:preserve-3d]"
      >
        {/* front */}
        <div className={`${face} flex flex-col`}>
          <motion.div aria-hidden style={{ background: sheen }} className="pointer-events-none absolute inset-0 rounded-[28px]" />
          <div className="flex items-center justify-between [transform:translateZ(30px)] [backface-visibility:hidden]">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-cyan-300/40 bg-cyan-300/10 font-display text-xs font-bold text-cyan-200">
              KH
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">Developer ID</span>
          </div>
          <div className="relative mt-5 [backface-visibility:hidden] [transform:translateZ(60px)]">
            <span aria-hidden className="conic-ring absolute -inset-[2px] rounded-2xl opacity-70" />
            <div className="relative aspect-[4/3.2] overflow-hidden rounded-2xl bg-space-900 sm:aspect-[4/3.6]">
              <Image
                src={site.portrait}
                alt="Portrait of Kamrul Hasan in a black suit"
                width={720}
                height={897}
                sizes="(min-width: 1024px) 320px, 80vw"
                className="h-full w-full object-cover object-[50%_20%]"
              />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-space-950/60 via-transparent to-transparent" />
            </div>
          </div>
          <div className="mt-4 [backface-visibility:hidden] [transform:translateZ(45px)]">
            <p className="font-display text-2xl font-bold text-white">{site.name}</p>
            <p className="mt-0.5 text-xs text-cyan-200/80 sm:text-sm">Software Developer · Full-Stack (MERN)</p>
          </div>
          <div className="mt-auto flex items-end justify-between pt-3 [backface-visibility:hidden] [transform:translateZ(25px)]">
            <span className="inline-flex items-center gap-1.5 text-xs text-white/50">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {site.location}
            </span>
            <span aria-hidden className="flex h-6 items-end gap-[2px]">
              {[3, 5, 2, 6, 4, 6, 2, 5, 3, 6, 4, 2].map((h, i) => (
                <span key={i} className="w-[2px] bg-white/30" style={{ height: `${h * 4}px` }} />
              ))}
            </span>
          </div>
        </div>

        {/* back */}
        <div className={`${face} [transform:rotateY(180deg)]`}>
          <div className="flex h-full flex-col [backface-visibility:hidden] [transform:translateZ(40px)]">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300 sm:h-11 sm:w-11">
              <GraduationCap className="h-5 w-5" aria-hidden />
            </span>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-white/40 sm:mt-5">Education</p>
            <p className="mt-2 font-display text-lg font-semibold leading-snug text-white sm:text-xl">{about.education.degree}</p>
            <p className="mt-1 text-sm text-muted">{about.education.school}</p>
            <p className="mt-4 font-display text-4xl font-bold text-gradient sm:mt-6 sm:text-5xl">3.88</p>
            <p className="font-mono text-xs text-white/50">CGPA / 4.00</p>
            <p className="mt-auto pt-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">Current focus</p>
            <ul className="mt-2 flex flex-wrap gap-1.5 sm:mt-3">
              {about.focus.map((f) => (
                <li key={f} className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-cyan-100/80 sm:px-2.5 sm:py-1 sm:text-[11px]">
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className="mx-auto mt-6 flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70 transition hover:border-cyan-300/50 hover:text-white"
      >
        <RotateCw className="h-3.5 w-3.5" aria-hidden />
        {flipped ? "Show profile" : "Flip for education"}
      </button>
    </motion.div>
  );
}

/* ---------- summary: unfolds toward the viewer ---------- */

function Unfold({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, rotateX: -55, y: 40 }}
      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1, delay, ease }}
      style={{ transformPerspective: 900, transformOrigin: "50% 0%" }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- chapters: cards stand up off a 3D floor as you scroll ---------- */

function Chapter({
  chapter,
  index,
  progress,
  still,
}: {
  chapter: (typeof chapters)[number];
  index: number;
  progress: MotionValue<number>;
  still: boolean;
}) {
  const start = index * 0.12;
  const rotateX = useTransform(progress, [start, start + 0.45], [80, 0]);
  const opacity = useTransform(progress, [start, start + 0.3], [0, 1]);
  const z = useTransform(progress, [start, start + 0.45], [-120, 0]);
  const { rotateX: tiltX, rotateY: tiltY, handlers } = useTilt(10);
  const Icon = chapter.icon;

  return (
    <motion.li
      style={still ? undefined : { rotateX, opacity, z, transformOrigin: "50% 100%" }}
      className="[transform-style:preserve-3d]"
    >
      <motion.div
        {...handlers}
        style={{ rotateX: tiltX, rotateY: tiltY }}
        className="group relative h-full rounded-2xl border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.015))] p-6 backdrop-blur-md [transform-style:preserve-3d]"
      >
        <span
          aria-hidden
          className="absolute inset-x-6 -bottom-px h-px opacity-70"
          style={{ background: `linear-gradient(90deg, transparent, ${chapter.color}, transparent)` }}
        />
        <div className="flex items-center justify-between [transform:translateZ(40px)]">
          <span
            className="grid h-11 w-11 place-items-center rounded-xl"
            style={{ background: `${chapter.color}1a`, color: chapter.color }}
          >
            <Icon className="h-5 w-5" aria-hidden />
          </span>
          <span className="font-mono text-xs text-white/30">0{index + 1}</span>
        </div>
        <h3 className="mt-5 font-display text-lg font-semibold text-white [transform:translateZ(30px)] [backface-visibility:hidden]">{chapter.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted [transform:translateZ(18px)]">{chapter.detail}</p>
      </motion.div>
    </motion.li>
  );
}

function Chapters() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 });
  const beam = useTransform(progress, [0.1, 0.9], ["0%", "100%"]);

  return (
    <div className="relative mt-24 md:mt-32">
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease }}
        className="mb-10 font-mono text-xs uppercase tracking-[0.3em] text-white/45"
      >
        What shaped me
      </motion.p>

      <div className="relative [perspective:1400px]">
        {/* glowing floor */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-6 bottom-[-150px] hidden h-72 [transform:rotateX(72deg)] md:block"
        >
          <div className="h-full w-full bg-[linear-gradient(rgba(34,211,238,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.18)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_50%_0%,#000_10%,transparent_70%)]" />
        </div>
        <div aria-hidden className="absolute inset-x-0 -bottom-3 hidden h-px bg-white/10 md:block">
          <motion.div style={{ width: reduce ? "100%" : beam }} className="h-px bg-gradient-to-r from-pink-400 via-amber-300 to-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
        </div>

        <ol ref={ref} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 [transform-style:preserve-3d]">
          {chapters.map((c, i) => (
            <Chapter key={c.title} chapter={c} index={i} progress={progress} still={reduce} />
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---------- stats with count-up ---------- */

function Stat({ stat, index }: { stat: (typeof stats)[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(reduce ? stat.value : 0);
  const { rotateX, rotateY, handlers } = useTilt(14);

  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, stat.value, { duration: 1.6, delay: index * 0.12, ease, onUpdate: setDisplay });
    return () => c.stop();
  }, [inView, reduce, stat.value, index]);

  return (
    <motion.div
      ref={ref}
      initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: -70, x: -20 }}
      animate={inView ? { opacity: 1, rotateY: 0, x: 0 } : undefined}
      transition={{ duration: 1, delay: index * 0.12, ease }}
      style={{ transformPerspective: 900 }}
    >
      <motion.div
        {...handlers}
        style={{ rotateX, rotateY }}
        className="glass relative rounded-2xl p-5 [transform-style:preserve-3d]"
      >
        <p className="font-display text-3xl font-bold text-white [transform:translateZ(36px)] md:text-4xl">
          <span aria-hidden>
            {display.toFixed(stat.decimals)}
            {stat.suffix}
          </span>
          <span className="sr-only">
            {stat.value.toFixed(stat.decimals)}
            {stat.suffix}
          </span>
        </p>
        <p className="mt-1 text-sm text-muted [transform:translateZ(18px)]">{stat.label}</p>
      </motion.div>
    </motion.div>
  );
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="about-title"
          eyebrow="About me"
          title={
            <>
              Engineering mindset,
              <br />
              <span className="text-gradient">product focus.</span>
            </>
          }
        />

        <div className="grid items-start gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <IdCard />

          <div className="lg:self-center">
            <Unfold>
              <p className="text-base leading-relaxed text-white/85 md:text-lg">{about.summary}</p>
            </Unfold>
            <div className="mt-10 grid grid-cols-2 gap-4">
              {stats.map((s, i) => (
                <Stat key={s.label} stat={s} index={i} />
              ))}
            </div>
          </div>
        </div>

        <Chapters />
      </div>
    </section>
  );
}
