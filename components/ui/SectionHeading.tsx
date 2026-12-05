import Reveal from "./Reveal";

type Props = { eyebrow: string; title: React.ReactNode; description?: React.ReactNode; id?: string; align?: "left" | "center" };

export default function SectionHeading({ eyebrow, title, description, id, align = "left" }: Props) {
  const center = align === "center";
  return (
    <Reveal className={`mb-12 md:mb-16 ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <p className={`mb-4 inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-cyan-300/90 ${center ? "justify-center" : ""}`}>
        <span className="h-px w-8 bg-gradient-to-r from-transparent to-cyan-300/80" aria-hidden />
        {eyebrow}
      </p>
      <h2 id={id} className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">
        {title}
      </h2>
      {description && <p className="mt-5 text-base leading-relaxed text-muted md:text-lg">{description}</p>}
    </Reveal>
  );
}
