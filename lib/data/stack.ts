// The three layers of the full-stack hero scene. Kept free of three.js so the hero
// can render the legend and the CSS fallback without loading the 3D chunk.

export const stackLayers = [
  {
    id: "frontend",
    index: "01",
    title: "Frontend",
    tech: ["React", "Next.js", "Tailwind CSS", "Redux"],
    caption: "Responsive, accessible interfaces",
    color: "#22d3ee",
  },
  {
    id: "backend",
    index: "02",
    title: "Backend",
    tech: ["Node.js", "Express", "REST APIs", "JWT"],
    caption: "Secure APIs and authentication",
    color: "#34d399",
  },
  {
    id: "database",
    index: "03",
    title: "Database",
    tech: ["MongoDB", "Mongoose", "MySQL"],
    caption: "Data models and efficient queries",
    color: "#a78bfa",
  },
] as const;

export type StackLayer = (typeof stackLayers)[number];

/** Rotating phrases after "I build". */
export const buildPhrases = [
  "full-stack web apps",
  "secure REST APIs",
  "scalable MERN products",
  "efficient algorithms",
] as const;
