"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, Menu, X } from "lucide-react";
import { navLinks, site, type SectionId } from "@/lib/data/site";
import { scrollToId } from "@/lib/scroll";
import { GithubIcon, LinkedinIcon } from "./ui/BrandIcons";
import { useHasReviews } from "@/lib/reviews/useReviews";

export default function Navbar() {
  const [active, setActive] = useState<SectionId>("home");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const hasReviews = useHasReviews();
  // the Reviews link only appears once there is something to read
  const links = navLinks.filter((l) => l.id !== "reviews" || hasReviews);

  // Track the section currently in the middle of the viewport
  useEffect(() => {
    const ids = navLinks.map((l) => l.id);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const id = e.target.id as SectionId | "services";
            if (id !== "services") setActive(id);
            else if (id === "services") setActive("projects");
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    [...ids, "services"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Lock scrolling while the mobile menu is open
  useEffect(() => {
    if (open) {
      window.__lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      window.__lenis?.start();
      document.body.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    // allow the menu to close before scrolling on mobile
    requestAnimationFrame(() => scrollToId(id));
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`container-x transition-all duration-500 ${scrolled ? "pt-3" : "pt-5"}`}
      >
        <nav
          aria-label="Primary"
          className={`flex items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-500 ${
            scrolled ? "border border-white/10 bg-space-950/70 backdrop-blur-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)]" : "border border-transparent"
          }`}
        >
          <a href="#home" onClick={go("home")} className="group flex items-center gap-2.5" aria-label={`${site.name}, back to top`}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 p-[1.5px]">
              <span className="grid h-full w-full place-items-center rounded-[10px] bg-space-900 font-display text-sm font-extrabold text-white">
                KH
              </span>
            </span>
            <span className="font-display text-[15px] font-semibold tracking-tight text-white">
              {site.name}
            </span>
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={go(link.id)}
                  aria-current={active === link.id ? "true" : undefined}
                  className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                    active === link.id ? "text-white" : "text-muted hover:text-white"
                  }`}
                >
                  {active === link.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.07]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  {link.label}
                  {active === link.id && (
                    <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-cyan-300" />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={site.resume}
              download
              className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-space-950 transition hover:bg-cyan-200 sm:inline-flex"
            >
              <Download className="h-4 w-4" aria-hidden /> Resume
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-0 -z-10 bg-space-950/95 backdrop-blur-xl lg:hidden"
          >
            <div className="flex h-full flex-col justify-between px-6 pb-10 pt-28">
              <ul className="space-y-2">
                {links.map((link, i) => (
                  <motion.li
                    key={link.id}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.06, ease: [0.22, 1, 0.36, 1], duration: 0.5 }}
                  >
                    <a
                      href={`#${link.id}`}
                      onClick={go(link.id)}
                      className={`flex items-baseline gap-4 py-2 font-display text-4xl font-bold ${
                        active === link.id ? "text-white" : "text-white/50"
                      }`}
                    >
                      <span className="font-mono text-xs text-cyan-300/80">0{i + 1}</span>
                      {link.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="space-y-5"
              >
                <a
                  href={site.resume}
                  download
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 font-semibold text-space-950"
                >
                  <Download className="h-5 w-5" aria-hidden /> Download Resume
                </a>
                <div className="flex items-center justify-center gap-6 text-muted">
                  <a href={site.socials.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-white">
                    <GithubIcon className="h-6 w-6" />
                  </a>
                  <a href={site.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-white">
                    <LinkedinIcon className="h-6 w-6" />
                  </a>
                  <a href={`mailto:${site.email}`} className="text-sm hover:text-white">
                    {site.email}
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
