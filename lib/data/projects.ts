// Featured projects. Screenshots live in /public/images/projects.

export type RoleIcon = "farmer" | "shop" | "admin" | "patient" | "calendar" | "settings";
export type BadgeIcon = "egg" | "smile";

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
    badge: BadgeIcon;
    problem: string;
    solution: string;
    metrics: { value: string; label: string }[];
    /** Small label above the role cards, e.g. "Built for three roles" */
    rolesTitle: string;
    roles: { name: string; icon: RoleIcon; points: string[] }[];
    stack: { layer: string; items: string[] }[];
    callouts: string[];
  };
}

export const projects: Project[] = [
  {
    id: "brightsmile",
    name: "BrightSmile",
    tagline: "Dental clinic website with online booking and a staff dashboard",
    description:
      "A complete website for a dental clinic. Patients see every treatment with its price and duration, pick a free time and send a booking request in three steps, and the clinic team manages every request from a private dashboard.",
    features: [
      "Three-step online booking with live free time slots and no account needed",
      "Overlap checks so the same time can't be booked twice",
      "Staff-only dashboard to confirm, reschedule, cancel and complete appointments",
      "Clinic settings for services, prices, opening hours, time zone and closed dates",
    ],
    tech: ["React", "Vite", "Supabase", "PostgreSQL", "Supabase Auth", "CSS"],
    image: "/images/projects/brightsmile.webp",
    imageAlt: "Bright Smile Dental Studio home page: 'Gentle dental care, in safe hands.' over a bright treatment room, with a next-available appointment card",
    live: "https://brightsmile4u.netlify.app",
    featured: true,
    accent: "#2dd4bf",
    caseStudy: {
      badge: "smile",
      problem:
        "Booking a dentist usually means phoning during opening hours, with no way to see prices or free times first.",
      solution:
        "Patients choose a treatment, see clear prices and pick a free slot online. The clinic team confirms each request and runs the schedule from one dashboard.",
      metrics: [
        { value: "3 steps", label: "To book a visit" },
        { value: "Live", label: "Free time slots" },
        { value: "Auth", label: "Staff-only dashboard" },
      ],
      rolesTitle: "How it works",
      roles: [
        {
          name: "Patients",
          icon: "patient",
          points: ["Browse treatments with prices and durations", "Pick a free date and time", "Book without creating an account"],
        },
        {
          name: "Clinic team",
          icon: "calendar",
          points: ["Confirm, reschedule or cancel requests", "Search and filter appointments by status", "See the emails sent for each booking"],
        },
        {
          name: "Clinic settings",
          icon: "settings",
          points: ["Manage services, prices and durations", "Set opening hours, time zone and booking rules", "Block dates when the clinic is closed"],
        },
      ],
      stack: [
        { layer: "Frontend", items: ["React", "Vite", "CSS"] },
        { layer: "Backend", items: ["Supabase", "Supabase Auth"] },
        { layer: "Data", items: ["PostgreSQL"] },
      ],
      callouts: ["Live time-slot availability", "Double-booking protection", "Staff dashboard"],
    },
  },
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
    accent: "#34d399",
    caseStudy: {
      badge: "egg",
      problem:
        "In Bangladesh, eggs pass through up to five intermediaries between the farm and the shop, raising prices at every step.",
      solution:
        "Farmers list their egg stock, shopkeepers order directly, and an admin team verifies sellers and manages fair category pricing.",
      metrics: [
        { value: "3", label: "User roles" },
        { value: "Up to 5", label: "Middlemen cut out" },
        { value: "JWT", label: "Role-based access" },
      ],
      rolesTitle: "Built for three roles",
      roles: [
        { name: "Farmer", icon: "farmer", points: ["Manage egg stock with images", "Set quantities and minimum order sizes"] },
        { name: "Shopkeeper", icon: "shop", points: ["Order directly from farmers", "Track orders", "Pay via SSLCommerz (demo)"] },
        { name: "Admin", icon: "admin", points: ["Verify farmers and shopkeepers", "Manage category pricing", "Track earnings"] },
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
];
