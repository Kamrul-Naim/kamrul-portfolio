// Featured projects. Screenshots live in /public/images/projects.

export interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  features: string[];
  tech: string[];
  image: string;
  imageAlt: string;
  live?: string;
  github?: string;
  featured?: boolean;
  accent: string;
  /** Extra structure for the featured case-study layout */
  caseStudy?: {
    problem: string;
    solution: string;
    metrics: { value: string; label: string }[];
    roles: { name: "Farmer" | "Shopkeeper" | "Admin"; points: string[] }[];
    stack: { layer: string; items: string[] }[];
    callouts: string[];
  };
}

export const projects: Project[] = [
  {
    id: "farm2shop",
    name: "Farm2Shop",
    tagline: "Direct farmer-to-shopkeeper egg supply marketplace",
    description:
      "In Bangladesh, eggs pass through up to five intermediaries between the farm and the shop, raising prices at every step. Farm2Shop cuts that chain: farmers list their egg stock, shopkeepers order directly, and an admin team verifies sellers and manages fair category pricing.",
    features: [
      "Three roles (Farmer, Shopkeeper, Admin) with JWT, role-based access",
      "Farmer stock management with images, quantities and minimum order sizes",
      "Shopkeeper ordering, order tracking and SSLCommerz demo payments",
      "Admin verification of farmers & shopkeepers, category pricing and earnings",
    ],
    tech: ["React", "Tailwind CSS", "Node.js", "Express", "MongoDB", "Mongoose", "JWT", "Cloudinary", "SSLCommerz"],
    image: "/images/projects/farm2shop.webp",
    imageAlt: "Farm2Shop home page: 'Fairer Egg Trade. Stronger Farm-to-Shop Connections.' with a farmer holding egg trays",
    live: "https://farm2shop.netlify.app",
    github: "https://github.com/Kamrul-Naim/Farm2Shop-A-Direct-Farmer-to-Shopkeeper-Egg-Supply-Platform",
    featured: true,
    accent: "#34d399",
    caseStudy: {
      problem:
        "In Bangladesh, eggs pass through up to five intermediaries between the farm and the shop, raising prices at every step.",
      solution:
        "Farmers list their egg stock, shopkeepers order directly, and an admin team verifies sellers and manages fair category pricing.",
      metrics: [
        { value: "3", label: "User roles" },
        { value: "Up to 5", label: "Middlemen cut out" },
        { value: "JWT", label: "Role-based access" },
      ],
      roles: [
        { name: "Farmer", points: ["Manage egg stock with images", "Set quantities and minimum order sizes"] },
        { name: "Shopkeeper", points: ["Order directly from farmers", "Track orders", "Pay via SSLCommerz (demo)"] },
        { name: "Admin", points: ["Verify farmers and shopkeepers", "Manage category pricing", "Track earnings"] },
      ],
      stack: [
        { layer: "Frontend", items: ["React", "Tailwind CSS"] },
        { layer: "Backend", items: ["Node.js", "Express", "JWT"] },
        { layer: "Data & services", items: ["MongoDB", "Mongoose", "Cloudinary", "SSLCommerz"] },
      ],
      callouts: ["Role-based dashboards", "SSLCommerz payments (demo)", "Cloudinary image uploads"],
    },
  },
  {
    id: "pulsecare",
    name: "PulseCare",
    tagline: "Medical appointment management system",
    description:
      "A full-stack platform that makes finding a doctor and booking an appointment simple. Patients, doctors and administrators each get a dedicated experience, from browsing specialists to managing schedules and availability.",
    features: [
      "Search and filter doctors by specialty, then book by date and time slot",
      "Doctor dashboard for appointments, availability and profile updates",
      "Admin panel to add and manage doctors and all appointments",
    ],
    tech: ["React", "Tailwind CSS", "Node.js", "Express", "MongoDB", "JWT", "Cloudinary"],
    image: "/images/projects/pulsecare.webp",
    imageAlt: "PulseCare home page with a 'Book Appointment With Trusted Doctors' banner and specialty categories",
    live: "https://pulsecare4u.netlify.app",
    github: "https://github.com/Kamrul-Naim/PulseCare-Medical-Appointment-Management-System",
    accent: "#60a5fa",
  },
  {
    id: "moviehub",
    name: "MovieHub",
    tagline: "Movie discovery & favourites app",
    description:
      "A fast, responsive movie discovery app powered by the TMDB API. Browse what's popular, search any title and keep a personal favourites list that survives page reloads.",
    features: [
      "Popular movies and title search via the TMDB API",
      "Favourites saved with Local Storage and shared through React Context",
      "Client-side routing with React Router",
    ],
    tech: ["React", "Vite", "React Router", "Context API", "TMDB API", "CSS"],
    image: "/images/projects/moviehub.webp",
    imageAlt: "MovieHub home page with a search bar and a grid of popular movie posters",
    live: "https://moviehub-khaki-seven.vercel.app",
    github: "https://github.com/Kamrul-Naim/MovieHub-Project",
    accent: "#f87171",
  },
];
