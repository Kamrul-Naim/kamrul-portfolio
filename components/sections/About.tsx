"use client";
import { about, site } from "@/lib/data/site";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";
import MaskReveal from "../site/MaskReveal";

const strengths = ["Full-stack MERN", "Problem solving", "Clean, readable code"];

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-pad relative">
      <div className="container-x grid items-center gap-14 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] md:gap-16 lg:gap-24">
        <Reveal className="mx-auto w-full max-w-[420px] md:mx-0">
          <MaskReveal />
        </Reveal>

        <div>
          <SectionHeading
            id="about-title"
            index="03"
            label="About"
            className="!mb-8"
            title={
              <>
                I build for the
                <br />
                people using it.
              </>
            }
          />
          <Reveal delay={0.08}>
            <div className="max-w-xl space-y-5 text-[17px] leading-relaxed text-body">
              <p>
                I’m {site.name}, a software developer from {site.location.split(",")[0]}. I care about what happens on the other side of
                the screen: whether a page loads fast, whether a form makes sense, and whether the code underneath will still be easy to
                change next year.
              </p>
              <p>
                Competitive programming in C++ taught me to put correctness and efficiency first, and I bring that habit to every API and
                interface I build, like Farm2Shop, which connects egg farmers directly with shopkeepers.
              </p>
              <p className="text-[15px]">
                {about.education.degree}, {about.education.school}. {about.education.result}.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.14}>
            <ul className="mt-9 flex flex-wrap gap-2.5">
              {strengths.map((s, i) => (
                <li key={s} className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white/[0.03] py-2 pl-2 pr-4 text-sm text-ink">
                  <span className="label-mono grid h-6 w-6 place-items-center rounded-full bg-white/[0.06] text-[10px] text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
