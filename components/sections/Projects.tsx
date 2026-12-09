"use client";
import Image from "next/image";
import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Check,
  Egg,
  Settings2,
  ShieldCheck,
  Smile,
  Sparkles,
  Store,
  Tractor,
  UserRound,
} from "lucide-react";
import { projects, type BadgeIcon, type Project, type RoleIcon } from "@/lib/data/projects";
import { useIsCoarsePointer } from "@/lib/hooks/useMediaQuery";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";
import { GithubIcon } from "../ui/BrandIcons";

const ease = [0.22, 1, 0.36, 1] as const;
const roleIcon: Record<RoleIcon, typeof Tractor> = {
  farmer: Tractor,
  shop: Store,
  admin: ShieldCheck,
  patient: UserRound,
  calendar: CalendarCheck,
  settings: Settings2,
};
const badgeIcon: Record<BadgeIcon, typeof Egg> = { egg: Egg, smile: Smile };

/* ---------- shared bits ---------- */

function BrowserFrame({ project, priority = false, sizes }: { project: Project; priority?: boolean; sizes: string }) {
  const host = project.live ? new URL(project.live).host : project.name.toLowerCase();
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-space-900 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)]">
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3.5 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" aria-hidden />
        <span className="ml-3 truncate rounded-md bg-white/5 px-3 py-0.5 font-mono text-[11px] text-muted">{host}</span>
      </div>
      <div className="relative aspect-[16/10]">
        <Image src={project.image} alt={project.imageAlt} fill sizes={sizes} priority={priority} className="object-cover object-top" />
      </div>
    </div>
  );
}

function LiveButton({ project, size = "md" }: { project: Project; size?: "sm" | "md" }) {
  if (!project.live) return null;
  return (
    <a
      href={project.live}
      target="_blank"
      rel="noreferrer"
      aria-label={`Live demo of ${project.name} (opens in a new tab)`}
      className={`group/btn inline-flex items-center gap-2 rounded-full bg-white font-semibold text-space-950 transition hover:-translate-y-0.5 hover:bg-cyan-100 ${
        size === "sm" ? "px-4 py-2 text-xs" : "px-5 py-2.5 text-sm"
      }`}
    >
      Live Demo
      <ArrowUpRight className="h-4 w-4 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" aria-hidden />
    </a>
  );
}

function SourceButton({ project, size = "md" }: { project: Project; size?: "sm" | "md" }) {
  if (!project.github) return null;
  return (
    <a
      href={project.github}
      target="_blank"
      rel="noreferrer"
      aria-label={`${project.name} source code on GitHub (opens in a new tab)`}
      className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] font-semibold text-white transition hover:-translate-y-0.5 hover:border-white/40 ${
        size === "sm" ? "px-4 py-2 text-xs" : "px-5 py-2.5 text-sm"
      }`}
    >
      <GithubIcon className="h-4 w-4" /> Source
    </a>
  );
}

/* ---------- featured: 3D showcase ---------- */

function Showcase({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const coarse = useIsCoarsePointer();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const enter = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 });

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spx = useSpring(px, { stiffness: 140, damping: 18 });
  const spy = useSpring(py, { stiffness: 140, damping: 18 });

  // scroll brings the screen from a steep angle to a gentle one; the pointer adds a little on top
  const rotateY = useTransform([enter, spx] as MotionValue<number>[], ([e, p]: number[]) =>
    reduce ? -8 : -26 + e * 18 + p * 10,
  );
  const rotateX = useTransform([enter, spy] as MotionValue<number>[], ([e, p]: number[]) =>
    reduce ? 4 : 16 - e * 12 - p * 8,
  );
  const glareX = useTransform(spx, [-0.5, 0.5], ["20%", "80%"]);
  const glare = useMotionTemplate`linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.10) ${glareX}, transparent 75%)`;
  const callouts = project.caseStudy?.callouts ?? [];

  return (
    <div
      ref={ref}
      className="relative [perspective:1600px]"
      onPointerMove={(e) => {
        if (reduce || coarse) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      <motion.div style={{ rotateX, rotateY }} className="relative [transform-style:preserve-3d]">
        {/* glow plate behind the screen */}
        <div
          aria-hidden
          className="absolute -inset-6 rounded-[2rem] opacity-60 blur-3xl [transform:translateZ(-80px)]"
          style={{ background: `radial-gradient(circle at 40% 50%, ${project.accent}55, transparent 70%)` }}
        />
        <div className="relative">
          <BrowserFrame project={project} priority sizes="(min-width: 1024px) 680px, 100vw" />
          <motion.div aria-hidden style={{ background: glare }} className="pointer-events-none absolute inset-0 rounded-xl" />
        </div>

        {/* floating callouts at different depths */}
        {callouts.map((c, i) => {
          const pos = [
            "-left-3 top-[18%] xl:-left-8",
            "-right-3 top-[44%] xl:-right-8",
            "left-[12%] -bottom-5",
          ][i];
          const depth = [70, 110, 90][i];
          return (
            <motion.span
              key={c}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -20% 0px" }}
              transition={{ duration: 0.7, delay: 0.4 + i * 0.15, ease }}
              style={{ transform: `translateZ(${depth}px)` }}
              className={`absolute ${pos} hidden items-center gap-2 rounded-full border border-white/15 bg-space-900/90 px-3.5 py-2 text-xs font-medium text-white shadow-[0_20px_40px_-15px_rgba(0,0,0,0.9)] backdrop-blur-md sm:inline-flex`}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: project.accent }} aria-hidden />
              {c}
            </motion.span>
          );
        })}
      </motion.div>
    </div>
  );
}

function FeaturedProject({ project }: { project: Project }) {
  const cs = project.caseStudy!;
  const accent = project.accent;
  const Badge = badgeIcon[cs.badge];

  return (
    <Reveal>
      <article
        aria-labelledby={`${project.id}-title`}
        className="glass relative overflow-hidden rounded-[2rem] p-5 sm:p-8 lg:p-12"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full blur-[110px]"
          style={{ background: `${accent}2e` }}
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/50 to-transparent" />

        {/* header */}
        <header className="relative flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-300 sm:text-[11px] sm:tracking-[0.25em]">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-400/15">
                <Badge className="h-3.5 w-3.5" aria-hidden />
              </span>
              Featured case study · 01
            </p>
            <h3 id={`${project.id}-title`} className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {project.name}
            </h3>
            <p className="mt-2 text-base text-emerald-100/80 sm:text-lg">{project.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 sm:gap-3">
            <LiveButton project={project} />
            <SourceButton project={project} />
          </div>
        </header>

        {/* showcase + story */}
        <div className="relative mt-10 grid items-center gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-14 [&>*]:min-w-0">
          <Showcase project={project} />

          <div className="space-y-4">
            <div className="rounded-2xl border border-rose-300/15 bg-rose-400/[0.04] p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-rose-300/90">The problem</p>
              <p className="mt-2 text-[15px] leading-relaxed text-white/80">{cs.problem}</p>
            </div>
            <div aria-hidden className="flex justify-center">
              <span className="grid h-8 w-8 rotate-90 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-emerald-300">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
            <div className="rounded-2xl border border-emerald-300/20 bg-emerald-400/[0.05] p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-300">The solution</p>
              <p className="mt-2 text-[15px] leading-relaxed text-white/85">{cs.solution}</p>
            </div>
            <dl className="grid grid-cols-3 gap-2 pt-2 sm:gap-3 [&>*]:min-w-0">
              {cs.metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-white/10 bg-white/[0.03] px-1.5 py-3 text-center sm:px-3">
                  <dt className="sr-only">{m.label}</dt>
                  <dd className="whitespace-nowrap font-display text-base font-bold text-white min-[400px]:text-lg sm:text-2xl">{m.value}</dd>
                  <dd aria-hidden className="mt-0.5 break-words text-[10px] leading-tight text-muted min-[400px]:text-[11px]">
                    {m.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* roles */}
        <div className="relative mt-14">
          <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">{cs.rolesTitle}</p>
          <ul className="grid gap-4 md:grid-cols-3">
            {cs.roles.map((r, i) => {
              const Icon = roleIcon[r.icon];
              return (
                <motion.li
                  key={r.name}
                  initial={{ opacity: 0, y: 30, rotateX: -25 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                  transition={{ duration: 0.8, delay: i * 0.12, ease }}
                  style={{ transformPerspective: 900, transformOrigin: "50% 0%" }}
                  className="group relative rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-emerald-300/30 hover:bg-emerald-400/[0.04]"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300 transition-transform group-hover:-translate-y-0.5">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h4 className="font-display text-lg font-semibold text-white">{r.name}</h4>
                  </div>
                  <ul className="mt-4 space-y-2">
                    {r.points.map((pt) => (
                      <li key={pt} className="flex gap-2.5 text-sm text-white/75">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </motion.li>
              );
            })}
          </ul>
        </div>

        {/* stack */}
        <div className="relative mt-10 grid gap-4 rounded-2xl border border-white/10 bg-space-950/40 p-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-white/10 sm:p-0">
          {cs.stack.map((g) => (
            <div key={g.layer} className="sm:p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">{g.layer}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${g.layer} technologies`}>
                {g.items.map((t) => (
                  <li key={t} className="rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-white/80">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </article>
    </Reveal>
  );
}

/* ---------- other projects ---------- */

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      aria-labelledby={`${project.id}-title`}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 50, rotateX: 18 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay: index * 0.12, ease }}
      style={{ transformPerspective: 1200 }}
      className="glass group relative flex h-full flex-col overflow-hidden rounded-[1.75rem]"
    >
      {/* screenshot stage: the screen tilts back and lifts on hover */}
      <div className="relative overflow-hidden border-b border-white/10 px-6 pt-7 [perspective:1200px] sm:px-8 sm:pt-8">
        <div
          aria-hidden
          className="absolute inset-0 opacity-70"
          style={{ background: `radial-gradient(120% 90% at 50% 0%, ${project.accent}30, transparent 65%)` }}
        />
        <span className="absolute left-5 top-4 font-mono text-[11px] tracking-[0.25em] text-white/40">0{index + 2}</span>
        <div className="relative translate-y-3 transition-transform duration-700 ease-out [transform-origin:50%_100%] group-hover:translate-y-0 group-hover:[transform:rotateX(8deg)_scale(1.02)]">
          <BrowserFrame project={project} sizes="(min-width: 768px) 540px, 100vw" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id={`${project.id}-title`} className="font-display text-2xl font-bold text-white">
              {project.name}
            </h3>
            <p className="mt-0.5 text-sm font-medium" style={{ color: project.accent }}>
              {project.tagline}
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted">{project.description}</p>
        <ul className="mt-5 space-y-2">
          {project.features.map((f) => (
            <li key={f} className="flex gap-2.5 text-sm text-white/75">
              <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: project.accent }} aria-hidden />
              {f}
            </li>
          ))}
        </ul>
        <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies used">
          {project.tech.map((t) => (
            <li key={t} className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/75">
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-7">
          <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">
            <LiveButton project={project} size="sm" />
            <SourceButton project={project} size="sm" />
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const featured = projects.find((p) => p.featured && p.caseStudy) ?? projects[0];
  const rest = projects.filter((p) => p !== featured);
  return (
    <section id="projects" aria-labelledby="projects-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="projects-title"
          eyebrow="Featured projects"
          title={
            <>
              Things I&apos;ve <span className="text-gradient">built</span>
            </>
          }
          description="Products built around real problems, from a clinic booking platform to multi-role MERN marketplaces. Every one is live to try."
        />
        <FeaturedProject project={featured} />

        <div className="mt-20 flex items-end justify-between gap-6 md:mt-24">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/45">More projects</p>
          <span aria-hidden className="mb-1.5 h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
        </div>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {rest.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
