"use client";
import { motion, useReducedMotion } from "motion/react";
import { Download } from "lucide-react";
import { hero, site, skillStrip } from "@/lib/data/site";
import { scrollToId } from "@/lib/scroll";
import IdCard from "../site/IdCard";
import RatingBadge from "../reviews/RatingBadge";
import { GithubIcon, LinkedinIcon } from "../ui/BrandIcons";

const ease = [0.22, 1, 0.36, 1] as const;
const AFTER_LOADER = 0.95;

function SkillStrip() {
  const items = [...skillStrip, ...skillStrip];
  return (
    <div className="relative overflow-hidden border-y border-line py-5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <p className="sr-only">Skills: {skillStrip.join(", ")}</p>
      <ul aria-hidden className="animate-marquee flex w-max items-center">
        {[...items, ...items].map((s, i) => (
          <li key={i} className="flex items-center whitespace-nowrap text-[clamp(1.4rem,2.6vw,2.1rem)] font-medium tracking-[-0.04em] text-ink/85">
            {s}
            <span className="mx-8 h-2 w-2 rounded-full bg-accent md:mx-12" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.4 } }
      : {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay: AFTER_LOADER + delay, ease },
        };

  return (
    <>
      <section id="home" aria-labelledby="hero-title" className="relative isolate min-h-[100svh] overflow-hidden">
        {/* soft spotlight */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_70%_35%,rgba(255,255,255,0.07),transparent_70%)]" />
        <IdCard />

        <div className="container-x relative z-0 flex min-h-[100svh] flex-col justify-end pb-14 pt-[500px] md:justify-center md:pb-20 md:pt-32">
          <div className="max-w-[44rem]">
            <motion.div {...rise(0)} className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white/[0.04] px-4 py-2 text-sm text-body">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
                  <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                Available for new projects
              </span>
              <RatingBadge />
            </motion.div>

            <h1 id="hero-title" className="headline mt-7 text-[clamp(4.6rem,15vw,11.5rem)] leading-[0.86] text-ink">
              <motion.span {...rise(0.08)} className="block">
                {hero.firstName}
              </motion.span>
              <motion.span {...rise(0.16)} className="block">
                {hero.lastName}
              </motion.span>
            </h1>

            <motion.p {...rise(0.26)} className="mt-8 max-w-md text-[17px] leading-relaxed text-body md:text-lg">
              {hero.tagline}
            </motion.p>

            <motion.div {...rise(0.34)} className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("projects");
                }}
                className="rounded-full bg-cream px-7 py-3.5 text-[15px] font-medium text-cream-ink transition hover:bg-white"
              >
                See my work
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("contact");
                }}
                className="rounded-full px-6 py-3.5 text-[15px] font-medium text-ink transition hover:bg-white/[0.06]"
              >
                Start a project
              </a>
            </motion.div>

            <motion.div {...rise(0.42)} className="mt-9 flex flex-wrap items-center gap-2.5">
              <a
                href={site.resume}
                download
                className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition hover:border-white/30"
              >
                <Download className="h-4 w-4" aria-hidden /> Résumé
              </a>
              <a
                href={site.socials.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub (opens in a new tab)"
                className="grid h-[42px] w-[42px] place-items-center rounded-full border border-line text-ink transition hover:border-white/30"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href={site.socials.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn (opens in a new tab)"
                className="grid h-[42px] w-[42px] place-items-center rounded-full border border-line text-ink transition hover:border-white/30"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
              <span className="ml-2 text-sm text-body">{hero.tools.join(", ")}</span>
            </motion.div>
          </div>
        </div>
      </section>
      <SkillStrip />
    </>
  );
}
