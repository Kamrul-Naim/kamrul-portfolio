// Central place for personal details, links and navigation.
// Edit this file to update the content shown across the site.

export const site = {
  name: "Kamrul Hasan",
  shortName: "Kamrul",
  role: "Software Developer",
  headline: "Software Developer | Full-Stack Developer",
  location: "Dhaka, Bangladesh",
  email: "kamrulnaim7@gmail.com",
  url: "https://kamrulnaim.netlify.app",
  resume: "/resume/Kamrul_Hasan_CV.pdf",
  portrait: "/images/kamrul-hasan.webp",
  description:
    "Kamrul Hasan is a Software Developer and Full-Stack (MERN) Developer from Dhaka, Bangladesh, building scalable web applications with React, Node.js, Express and MongoDB.",
  socials: {
    github: "https://github.com/Kamrul-Naim",
    linkedin: "https://www.linkedin.com/in/kamrulhasannaim",
  },
} as const;

export const navLinks = [
  { id: "work", label: "Work" },
  { id: "process", label: "Process" },
  { id: "about", label: "About" },
  { id: "reviews", label: "Reviews" },
] as const;

/** Hero and ID card copy. */
export const hero = {
  firstName: "Kamrul",
  lastName: "Hasan",
  tagline:
    "Full-stack developer. I build web apps that are fast, clear and easy to use, from the database to the last button.",
  tools: ["React", "Node.js", "MongoDB"],
  strap: "SOFTWARE DEVELOPER • KAMRUL HASAN • ",
  cardId: "ID · 2026 · KH-01",
} as const;

/** The endless strip under the hero. */
export const skillStrip = ["React", "Node.js", "Express", "MongoDB", "TypeScript", "REST APIs", "Tailwind CSS", "C++"] as const;

/**
 * The superhero mask reveal on the About photo.
 * Until `maskImage` points to the AI-edited version of the portrait, a drawn placeholder cowl is shown.
 */
export const maskReveal = {
  hero: "Batman",
  maskImage: null as string | null,
} as const;

export type SectionId = (typeof navLinks)[number]["id"] | "home" | "contact";

export const about = {
  summary:
    "I'm a Computer Science and Engineering graduate from Daffodil International University who builds full-stack web apps with MongoDB, Express.js, React and Node.js. Competitive programming in C++ taught me to put correctness and efficiency first, and I bring that habit to every API and interface I build. I care about clean, readable code and products that solve real problems, like Farm2Shop, which connects egg farmers directly with shopkeepers.",
  education: {
    degree: "BSc in CSE, graduated 2026",
    school: "Daffodil International University",
    result: "CGPA 3.88 / 4.00",
  },
  highlights: [
    {
      title: "Programming Contest Finalist",
      detail: "DIU Take-Off Programming Contest and Unlock the Algorithm Programming Contest.",
    },
    {
      title: "Team Leader, Academic Projects",
      detail: "Led teams on software engineering projects: planning, task distribution and Git-based collaboration.",
    },
  ],
  focus: ["Full-stack MERN apps", "REST API design", "Problem solving with C++", "Clean, scalable code"],
} as const;
