"use client";
import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import { projects, type Project } from "@/lib/data/projects";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";
import { GithubIcon } from "../ui/BrandIcons";

const ordered = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

function Links({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {project.live && (
        <a
          href={project.live}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-cream px-5 py-2.5 text-sm font-medium text-cream-ink transition hover:bg-white"
        >
          Live demo <ArrowUpRight className="h-4 w-4" aria-hidden />
          <span className="sr-only">of {project.name} (opens in a new tab)</span>
        </a>
      )}
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition hover:border-white/30"
        >
          <GithubIcon className="h-4 w-4" /> Source
          <span className="sr-only">code of {project.name} on GitHub (opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}

function Screen({ project }: { project: Project }) {
  const host = project.live ? new URL(project.live).host : project.name.toLowerCase();
  return (
    <a
      href={project.live ?? project.github}
      target="_blank"
      rel="noreferrer"
      data-cursor="view"
      tabIndex={-1}
      aria-hidden
      className="group block overflow-hidden rounded-[18px] border border-line bg-panel"
    >
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="label-mono ml-3 truncate text-[10.5px] normal-case text-body">{host}</span>
      </div>
      <div className="aspect-[16/10] overflow-hidden">
        <Image
          src={project.image}
          alt=""
          width={1400}
          height={875}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.025]"
        />
      </div>
    </a>
  );
}

function CaseStudy({ project, index }: { project: Project; index: number }) {
  const cs = project.caseStudy!;
  return (
    <article aria-labelledby={`${project.id}-title`} className="border-t border-line pt-10 md:pt-14">
      <Reveal>
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="label-mono text-[11px] text-body">
              <span className="text-accent">{String(index + 1).padStart(2, "0")}</span>
              {project.featured ? " / Featured case study" : " / Case study"}
            </p>
            <h3 id={`${project.id}-title`} className="headline mt-4 text-[clamp(2.4rem,5vw,4rem)] text-ink">
              {project.name}
            </h3>
            <p className="mt-3 text-lg text-body">{project.tagline}</p>
          </div>
          <Links project={project} />
        </header>
      </Reveal>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
        <Reveal>
          <Screen project={project} />
          <span className="sr-only">{project.imageAlt}</span>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="space-y-7">
            <div>
              <p className="label-mono text-[11px] text-accent">The problem</p>
              <p className="mt-2 text-[16px] leading-relaxed text-ink/90">{cs.problem}</p>
            </div>
            <div>
              <p className="label-mono text-[11px] text-body">The solution</p>
              <p className="mt-2 text-[16px] leading-relaxed text-ink/90">{cs.solution}</p>
            </div>
            <dl className="grid grid-cols-3 border-y border-line">
              {cs.metrics.map((m, i) => (
                <div key={m.label} className={`py-4 ${i > 0 ? "border-l border-line pl-4" : ""}`}>
                  <dt className="sr-only">{m.label}</dt>
                  <dd className="text-xl font-semibold tracking-[-0.04em] text-ink sm:text-2xl">{m.value}</dd>
                  <dd aria-hidden className="mt-1 text-xs leading-snug text-body">
                    {m.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>

      <Reveal>
        <p className="label-mono mt-12 text-[11px] text-body">{cs.rolesTitle}</p>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {cs.roles.map((r) => (
            <li key={r.name} className="rounded-[18px] border border-line bg-panel p-6">
              <h4 className="text-lg font-semibold tracking-[-0.03em] text-ink">{r.name}</h4>
              <ul className="mt-4 space-y-2.5">
                {r.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5 text-[15px] leading-snug text-body">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                    {pt}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="mt-4 grid gap-5 rounded-[18px] border border-line p-6 sm:grid-cols-3 sm:gap-6">
          {cs.stack.map((g) => (
            <div key={g.layer}>
              <p className="label-mono text-[11px] text-body">{g.layer}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${g.layer} technologies`}>
                {g.items.map((t) => (
                  <li key={t} className="rounded-full bg-white/[0.05] px-3 py-1 text-[13px] text-ink/90">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
    </article>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article aria-labelledby={`${project.id}-title`} className="border-t border-line pt-10 md:pt-14">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-14">
        <Reveal>
          <p className="label-mono text-[11px] text-body">
            <span className="text-accent">{String(index + 1).padStart(2, "0")}</span> / Project
          </p>
          <h3 id={`${project.id}-title`} className="headline mt-4 text-[clamp(2.4rem,5vw,4rem)] text-ink">
            {project.name}
          </h3>
          <p className="mt-3 text-lg text-body">{project.tagline}</p>
          <p className="mt-6 text-[16px] leading-relaxed text-ink/90">{project.description}</p>
          <ul className="mt-6 space-y-2.5">
            {project.features.map((f) => (
              <li key={f} className="flex gap-2.5 text-[15px] leading-snug text-body">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.tech.map((t) => (
              <li key={t} className="rounded-full bg-white/[0.05] px-3 py-1 text-[13px] text-ink/90">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Links project={project} />
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <Screen project={project} />
          <span className="sr-only">{project.imageAlt}</span>
        </Reveal>
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="projects-title"
          index="03"
          label="Projects"
          title={
            <>
              Products built
              <br />
              end to end.
            </>
          }
          description="Full-stack web apps I designed, built and shipped, from the data model to the last screen."
        />
        <div className="space-y-20 md:space-y-28">
          {ordered.map((p, i) =>
            p.caseStudy ? <CaseStudy key={p.id} project={p} index={i} /> : <ProjectCard key={p.id} project={p} index={i} />,
          )}
        </div>
      </div>
    </section>
  );
}
