"use client";
import { BrainCircuit, Layers, MonitorSmartphone, ServerCog, type LucideIcon } from "lucide-react";
import { services, type ServiceIcon } from "@/lib/data/services";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";

const icons: Record<ServiceIcon, { Icon: LucideIcon; color: string }> = {
  frontend: { Icon: MonitorSmartphone, color: "#22d3ee" },
  backend: { Icon: ServerCog, color: "#34d399" },
  fullstack: { Icon: Layers, color: "#a78bfa" },
  problem: { Icon: BrainCircuit, color: "#fbbf24" },
};

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="services-title"
          eyebrow="What I do"
          title={
            <>
              From idea to <span className="text-gradient">deployed product</span>
            </>
          }
        />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((s, i) => {
            const { Icon, color } = icons[s.icon];
            return (
              <Reveal key={s.title} delay={i * 0.08} className="h-full">
                <article
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
                  }}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025] p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-white/20"
                  style={{ ["--c" as string]: color }}
                >
                  {/* spotlight following the cursor */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{ background: `radial-gradient(380px circle at var(--x) var(--y), ${color}1f, transparent 60%)` }}
                  />
                  <span
                    className="relative grid h-14 w-14 place-items-center rounded-2xl border border-white/10 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                    style={{ background: `${color}14`, color }}
                  >
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="relative mt-6 font-display text-xl font-semibold text-white">{s.title}</h3>
                  <p className="relative mt-3 text-sm leading-relaxed text-muted">{s.description}</p>
                  <ul className="relative mt-auto space-y-1.5 pt-6">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-center gap-2 font-mono text-xs text-white/70">
                        <span className="h-1 w-1 rounded-full" style={{ background: color }} aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <span
                    aria-hidden
                    className="absolute bottom-0 left-0 h-px w-0 transition-all duration-700 group-hover:w-full"
                    style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
                  />
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
