"use client";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { navLinks, site, type SectionId } from "@/lib/data/site";
import { scrollToId } from "@/lib/scroll";
import { useHasReviews } from "@/lib/reviews/useReviews";

/** Floating frosted pill. Slides away while scrolling down, back when scrolling up. */
export default function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<SectionId>("home");
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const hasReviews = useHasReviews();
  const links = navLinks.filter((l) => l.id !== "reviews" || hasReviews);

  // hide on scroll down, show on scroll up, and drive the progress line
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 160);
          if (y > last) setOpen(false);
          last = y;
        }
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.current?.style.setProperty("transform", `scaleX(${max > 0 ? y / max : 0})`);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // highlight the section in view
  useEffect(() => {
    const ids: SectionId[] = ["home", ...navLinks.map((l) => l.id), "contact"];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [hasReviews]);

  const go = (id: SectionId) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      {/* reading progress */}
      <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[3px]">
        <div
          ref={bar}
          className="h-full origin-left bg-[linear-gradient(90deg,#5b6cff,#c04cff,#ff3b2f,#ffb02f)]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <header
        className={`fixed inset-x-0 top-4 z-50 px-4 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] sm:top-5 ${
          hidden ? "-translate-y-[140%]" : "translate-y-0"
        }`}
      >
        <nav
          aria-label="Main"
          className="glass mx-auto flex max-w-[1200px] items-center justify-between gap-4 rounded-full py-2 pl-6 pr-2 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]"
        >
          <a href="#home" onClick={go("home")} className="text-[17px] font-semibold lowercase tracking-[-0.03em] text-ink">
            {site.name}
          </a>
          <div className="flex items-center gap-1">
            <ul className="mr-2 hidden items-center gap-0.5 lg:flex">
              {links.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={go(l.id)}
                    aria-current={active === l.id ? "true" : undefined}
                    className={`rounded-full px-3.5 py-2 text-sm transition-colors ${
                      active === l.id ? "text-ink" : "text-body hover:text-ink"
                    }`}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={site.resume}
              download
              className="mr-1 hidden rounded-full border border-line px-4 py-2.5 text-sm font-medium text-ink transition hover:border-white/30 sm:inline-flex"
            >
              Résumé
            </a>
            <a
              href="#contact"
              onClick={go("contact")}
              className="rounded-full bg-cream px-5 py-2.5 text-sm font-medium text-cream-ink transition hover:bg-white"
            >
              Let’s talk
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="ml-1 grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-white/[0.06] lg:hidden"
            >
              {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </nav>

        <div
          id="mobile-menu"
          hidden={!open}
          className="glass mx-auto mt-2 max-w-[1200px] rounded-[24px] p-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] lg:hidden"
        >
          <ul>
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={go(l.id)}
                  className="block rounded-[14px] px-4 py-3 text-lg font-medium tracking-[-0.03em] text-ink transition hover:bg-white/[0.05]"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="sm:hidden">
              <a href={site.resume} download className="block rounded-[14px] px-4 py-3 text-lg font-medium tracking-[-0.03em] text-ink transition hover:bg-white/[0.05]">
                Résumé
              </a>
            </li>
          </ul>
        </div>
      </header>
    </>
  );
}
