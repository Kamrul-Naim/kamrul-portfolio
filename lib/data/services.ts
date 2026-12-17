export type ServiceIcon = "frontend" | "backend" | "fullstack" | "problem";

export interface Service {
  icon: ServiceIcon;
  title: string;
  description: string;
  points: string[];
}

export const services: Service[] = [
  {
    icon: "frontend",
    title: "Frontend Development",
    description: "Responsive, accessible interfaces that feel fast and intuitive on every screen.",
    points: ["React.js & Next.js", "Tailwind CSS", "Component-driven UI"],
  },
  {
    icon: "backend",
    title: "Backend Development",
    description: "Secure, well-structured APIs and data models that are easy to extend.",
    points: ["Node.js & Express.js", "REST API design", "JWT & role-based auth"],
  },
  {
    icon: "fullstack",
    title: "Full-Stack Applications",
    description: "End-to-end MERN products, from database schema to deployed interface.",
    points: ["MongoDB & Mongoose", "Multi-role dashboards", "Deployment on Netlify, Vercel & Render"],
  },
  {
    icon: "problem",
    title: "Problem Solving",
    description: "A competitive-programming mindset for correct, efficient solutions.",
    points: ["C++", "Data Structures & Algorithms", "Contest finalist"],
  },
];
