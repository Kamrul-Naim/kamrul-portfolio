"use client";
import { services } from "@/lib/data/services";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="services-title"
          index="04"
          label="What I do"
          title={
            <>
              From idea to
              <br />
              deployed product.
            </>
          }
        />
        <ul className="grid gap-px overflow-hidden rounded-[18px] border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
          {services.map((s, i) => (
            <li key={s.title} className="bg-bg">
              <Reveal delay={i * 0.06} className="group flex h-full flex-col p-7 transition-colors duration-300 hover:bg-panel">
                <span className="label-mono text-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-8 text-2xl font-semibold tracking-[-0.04em] text-ink">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-body">{s.description}</p>
                <ul className="mt-auto space-y-1.5 pt-8">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm text-ink/80">
                      <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                      {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
