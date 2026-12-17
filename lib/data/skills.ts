// Skills shown on the interactive 3D keyboard.
// Each skill is mapped to a physical key so visitors can "type" to explore.
import {
  siCplusplus,
  siJavascript,
  siTypescript,
  siHtml5,
  siCss,
  siReact,
  siTailwindcss,
  siNextdotjs,
  siRedux,
  siNodedotjs,
  siExpress,
  siJsonwebtokens,
  siMongodb,
  siMongoose,
  siMysql,
  siGit,
  siGithub,
  siPostman,
} from "simple-icons";

export type SkillCategory = "Programming" | "Frontend" | "Backend" | "Database" | "Tools";

export const categories: Record<SkillCategory, { color: string; cap: string }> = {
  Programming: { color: "#fbbf24", cap: "#7a4a0c" },
  Frontend: { color: "#22d3ee", cap: "#0b5566" },
  Backend: { color: "#34d399", cap: "#0d5a40" },
  Database: { color: "#a78bfa", cap: "#3f2a85" },
  Tools: { color: "#fb7185", cap: "#7a1f33" },
};

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  /** SVG path data in a 24x24 viewBox */
  iconPath: string;
  /** Brand colour, used in the info panel */
  brand: string;
  /** Physical keyboard key that triggers this skill */
  key: string;
}

// Simple custom glyphs for skills without a brand logo (24x24 viewBox).
const CODE_GLYPH =
  "M8.5 6 2.5 12l6 6L10 16.5 5.5 12 10 7.5zm7 0L14 7.5l4.5 4.5-4.5 4.5 1.5 1.5 6-6zM13.2 4l1.8.4-4.2 15.6-1.8-.4z";
const API_GLYPH =
  "M4 7h11.6l-2.8-2.8L14.2 2.8 19.4 8l-5.2 5.2-1.4-1.4L15.6 9H4zm16 10H8.4l2.8 2.8-1.4 1.4L4.6 16l5.2-5.2 1.4 1.4L8.4 15H20z";

const hex = (h: string) => `#${h}`;

export const skills: Skill[] = [
  // Row 1
  { id: "cpp", name: "C++", category: "Programming", key: "1", iconPath: siCplusplus.path, brand: hex(siCplusplus.hex),
    description: "My first language and my problem-solving tool. I use it for competitive programming, data structures and algorithms." },
  { id: "javascript", name: "JavaScript", category: "Programming", key: "2", iconPath: siJavascript.path, brand: hex(siJavascript.hex),
    description: "The language behind all my web projects, on both the browser and the server (ES6+)." },
  { id: "typescript", name: "TypeScript", category: "Programming", key: "3", iconPath: siTypescript.path, brand: hex(siTypescript.hex),
    description: "Typed JavaScript for safer, self-documenting code. This portfolio is written in TypeScript." },
  { id: "html", name: "HTML", category: "Frontend", key: "4", iconPath: siHtml5.path, brand: hex(siHtml5.hex),
    description: "Semantic, accessible markup as the foundation of every interface I build." },
  { id: "css", name: "CSS", category: "Frontend", key: "5", iconPath: siCss.path, brand: "#2965f1",
    description: "Layouts, responsive design and animation, from Flexbox and Grid to custom transitions." },
  // Row 2
  { id: "react", name: "React.js", category: "Frontend", key: "Q", iconPath: siReact.path, brand: hex(siReact.hex),
    description: "My main UI library: component-based interfaces, hooks, context and React Router in all my projects." },
  { id: "tailwind", name: "Tailwind CSS", category: "Frontend", key: "W", iconPath: siTailwindcss.path, brand: hex(siTailwindcss.hex),
    description: "Utility-first styling for fast, consistent, responsive UIs. Used in Farm2Shop and PulseCare." },
  { id: "nextjs", name: "Next.js", category: "Frontend", key: "E", iconPath: siNextdotjs.path, brand: "#ffffff",
    description: "React framework for routing, rendering and SEO. This portfolio is built with Next.js." },
  { id: "redux", name: "Redux", category: "Frontend", key: "R", iconPath: siRedux.path, brand: hex(siRedux.hex),
    description: "Predictable global state management for larger React applications." },
  { id: "nodejs", name: "Node.js", category: "Backend", key: "T", iconPath: siNodedotjs.path, brand: hex(siNodedotjs.hex),
    description: "JavaScript runtime powering the back ends of my full-stack applications." },
  // Row 3
  { id: "express", name: "Express.js", category: "Backend", key: "A", iconPath: siExpress.path, brand: "#ffffff",
    description: "Minimal Node.js framework I use to structure routes, middleware and controllers for REST APIs." },
  { id: "rest", name: "REST APIs", category: "Backend", key: "S", iconPath: API_GLYPH, brand: "#34d399",
    description: "Designing clear, resource-based endpoints that connect React front ends to Express back ends." },
  { id: "jwt", name: "JWT Auth", category: "Backend", key: "D", iconPath: siJsonwebtokens.path, brand: "#d63aff",
    description: "Token-based authentication with role-based access, used for farmers, shopkeepers, patients, doctors and admins." },
  { id: "mongodb", name: "MongoDB", category: "Database", key: "F", iconPath: siMongodb.path, brand: hex(siMongodb.hex),
    description: "Document database behind my MERN projects: flexible schemas for users, products, orders and appointments." },
  { id: "mongoose", name: "Mongoose", category: "Database", key: "G", iconPath: siMongoose.path, brand: "#e8455b",
    description: "ODM for modelling MongoDB data with schemas, validation and relationships." },
  // Row 4
  { id: "mysql", name: "MySQL", category: "Database", key: "Z", iconPath: siMysql.path, brand: hex(siMysql.hex),
    description: "Relational database design and SQL queries for structured, table-based data." },
  { id: "git", name: "Git", category: "Tools", key: "X", iconPath: siGit.path, brand: hex(siGit.hex),
    description: "Version control for every project: branching, commits and collaborative team workflows." },
  { id: "github", name: "GitHub", category: "Tools", key: "C", iconPath: siGithub.path, brand: "#ffffff",
    description: "Hosting, sharing and collaborating on code. All my projects live on GitHub." },
  { id: "postman", name: "Postman", category: "Tools", key: "V", iconPath: siPostman.path, brand: hex(siPostman.hex),
    description: "Testing and debugging API endpoints while building back ends." },
  { id: "vscode", name: "VS Code", category: "Tools", key: "B", iconPath: CODE_GLYPH, brand: "#3ea6f5",
    description: "My everyday editor for writing, debugging and organising code." },
];

export const KEY_COLUMNS = 5;
