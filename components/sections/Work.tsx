"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/data/projects";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";
import { GithubIcon } from "../ui/BrandIcons";

const ordered = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));

export default function Work() {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current!;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = rail.current!;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth * 0.6;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section id="work" aria-labelledby="work-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="work-title"
          index="01"
          label="Selected work"
          title={
            <>
              Products built
              <br />
              end to end.
            </>
          }
          description="Full-stack web apps I designed, built and shipped, from the data model to the last screen."
        />

        <div className="mb-5 flex items-center justify-between">
          <p className="text-[15px] font-medium text-ink">Live projects</p>
          <div className="flex items-center gap-2">
            <span className="label-mono mr-2 hidden text-[11px] text-body sm:inline">Drag or use the arrows</span>
            <button
              type="button"
              onClick={() => move(-1)}
              disabled={edge.start}
              aria-label="Previous project"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition hover:border-white/30 disabled:opacity-30"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              disabled={edge.end}
              aria-label="Next project"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition hover:border-white/30 disabled:opacity-30"
            >
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* the rail lines up with the container on the left and bleeds off the right edge */}
      <Reveal>
        <ul
          ref={rail}
          aria-label="Projects"
          className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-4 pl-[max(clamp(1.25rem,4vw,2.5rem),calc((100vw-1200px)/2+clamp(1.25rem,4vw,2.5rem)))] pr-[clamp(1.25rem,4vw,2.5rem)] [scroll-padding-left:max(clamp(1.25rem,4vw,2.5rem),calc((100vw-1200px)/2+clamp(1.25rem,4vw,2.5rem)))]"
        >
          {ordered.map((p, i) => (
            <li key={p.id} className="w-[86vw] shrink-0 snap-start sm:w-[min(62vw,700px)]">
              <article className="group">
                <a
                  href={p.live ?? p.github}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="view"
                  className="relative block aspect-video overflow-hidden rounded-[18px] border border-line bg-panel"
                  aria-label={`Open ${p.name} (opens in a new tab)`}
                >
                  <Image
                    src={p.image}
                    alt={p.imageAlt}
                    width={1400}
                    height={788}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" aria-hidden />
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-cream px-4 py-2 text-sm font-medium text-cream-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    Visit site <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </a>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="text-2xl font-semibold tracking-[-0.04em] text-ink">{p.name}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-body">{p.tagline}</p>
                    <p className="label-mono mt-3 text-[11px] text-body/80">
                      {String(i + 1).padStart(2, "0")} / {p.tech.slice(0, 4).join(", ")}
                    </p>
                  </div>
                  {p.github && (
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noreferrer"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-body transition hover:border-white/30 hover:text-ink"
                      aria-label={`${p.name} source code on GitHub (opens in a new tab)`}
                    >
                      <GithubIcon className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
