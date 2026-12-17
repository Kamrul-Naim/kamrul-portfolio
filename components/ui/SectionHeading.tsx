import Reveal from "./Reveal";

type Props = {
  /** e.g. "01" */
  index?: string;
  label: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  id?: string;
  className?: string;
};

/** "01 — Selected work" in mono caps, then a big tight headline. */
export default function SectionHeading({ index, label, title, description, id, className = "" }: Props) {
  return (
    <Reveal className={`mb-12 max-w-3xl md:mb-16 ${className}`}>
      <p className="label-mono text-body">
        {index && <span className="text-accent">{index} — </span>}
        {label}
      </p>
      <h2 id={id} className="headline mt-5 text-[clamp(2.6rem,6.4vw,5.25rem)] text-ink">
        {title}
      </h2>
      {description && <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-body">{description}</p>}
    </Reveal>
  );
}
