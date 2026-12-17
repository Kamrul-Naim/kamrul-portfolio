"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { MapPin } from "lucide-react";
import { about, site } from "@/lib/data/site";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";

const stats = [
  { value: 3.88, decimals: 2, suffix: "", label: "CGPA in CSE" },
  { value: 23, decimals: 0, suffix: "", label: "Full-stack products shipped" },
  { value: 2, decimals: 0, suffix: "×", label: "Programming contest finalist" },
  { value: 20, decimals: 0, suffix: "", label: "Technologies in my toolkit" },
];

const chapters = [
  { title: "Foundations in C++", detail: "Data structures and algorithms taught me to think about correctness and efficiency first." },
  { title: about.highlights[0].title, detail: about.highlights[0].detail },
  { title: about.highlights[1].title, detail: about.highlights[1].detail },
  { title: "Full-stack MERN", detail: "Built Farm2Shop and PulseCare with MongoDB, Express.js, React and Node.js." },
];

function Stat({ stat, index }: { stat: (typeof stats)[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(stat.value);
  const started = useRef(false);

  useEffect(() => {
    if (!inView || reduce || started.current) return;
    started.current = true;
    const c = animate(0, stat.value, { duration: 1.4, delay: index * 0.1, ease: [0.22, 1, 0.36, 1], onUpdate: setN });
    return () => c.stop();
  }, [inView, reduce, stat.value, index]);

  return (
    <div ref={ref} className="border-t border-line pt-5">
      <p className="headline text-[clamp(2.6rem,4.6vw,3.6rem)] tabular-nums text-ink">
        <span aria-hidden>
          {n.toFixed(stat.decimals)}
          {stat.suffix}
        </span>
        <span className="sr-only">
          {stat.value.toFixed(stat.decimals)}
          {stat.suffix}
        </span>
      </p>
      <p className="mt-2 text-sm text-body">{stat.label}</p>
    </div>
  );
}

/** The photo drifts up and down inside its frame as the card moves through the viewport. */
function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const y = useTransform(smooth, [0, 1], reduce ? ["0%", "0%"] : ["-7%", "7%"]);

  return (
    <div ref={ref} className="overflow-hidden rounded-[28px] border border-line bg-panel">
      <div className="relative aspect-[720/897] overflow-hidden">
        <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-[8%] will-change-transform">
          <Image
            src={site.portrait}
            alt={`${site.name}, smiling, in a dark suit and tie`}
            fill
            sizes="(min-width: 768px) 400px, 100vw"
            className="object-cover"
          />
        </motion.div>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          id="about-title"
          index="01"
          label="About me"
          title={
            <>
              Engineering mindset,
              <br />
              product focus.
            </>
          }
        />

        <div className="grid items-start gap-12 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-16 lg:gap-24">
          <Reveal className="mx-auto w-full max-w-[400px] md:sticky md:top-28 md:mx-0 md:self-start">
            <figure>
              <Portrait />
              <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-body">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-accent" aria-hidden />
                  {site.location}
                </span>
                <span className="label-mono text-[11px]">Full-stack (MERN)</span>
              </figcaption>
            </figure>
          </Reveal>

          <div>
            <Reveal delay={0.06}>
              <p className="text-[clamp(1.15rem,1.7vw,1.4rem)] leading-relaxed tracking-[-0.01em] text-ink/90">{about.summary}</p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-10 rounded-[18px] border border-line bg-panel p-6">
                <p className="label-mono text-[11px] text-body">Education</p>
                <p className="mt-3 text-xl font-semibold tracking-[-0.03em] text-ink">{about.education.degree}</p>
                <p className="mt-1 text-[15px] text-body">
                  {about.education.school}, {about.education.result}
                </p>
                <p className="label-mono mt-6 text-[11px] text-body">Current focus</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {about.focus.map((f) => (
                    <li key={f} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-ink/90">
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8">
              {stats.map((s, i) => (
                <Stat key={s.label} stat={s} index={i} />
              ))}
            </div>
          </div>
        </div>

        {/* what shaped me */}
        <div className="mt-24 md:mt-32">
          <Reveal>
            <p className="label-mono text-body">What shaped me</p>
          </Reveal>
          <ol className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {chapters.map((c, i) => (
              <li key={c.title}>
                <Reveal delay={i * 0.06}>
                  <div className="flex items-center gap-3">
                    <span className="label-mono text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold tracking-[-0.035em] text-ink">{c.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-body">{c.detail}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
