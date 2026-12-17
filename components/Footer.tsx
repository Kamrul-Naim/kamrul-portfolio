"use client";
import { navLinks, site } from "@/lib/data/site";
import { scrollToId } from "@/lib/scroll";
import { useHasReviews } from "@/lib/reviews/useReviews";

export default function Footer() {
  const year = new Date().getFullYear();
  const hasReviews = useHasReviews();
  const link = "text-sm text-body transition hover:text-ink";
  return (
    // extra bottom space keeps the floating "let's collab" button clear of the links
    <footer className="container-x pb-32 pt-6">
      <div className="flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-body">
          © {year} {site.name}
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {navLinks
              .filter((l) => l.id !== "reviews" || hasReviews)
              .map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); scrollToId(l.id); }} className={link}>
                    {l.label}
                  </a>
                </li>
              ))}
            <li>
              <a href={site.socials.github} target="_blank" rel="noreferrer" className={link}>GitHub</a>
            </li>
            <li>
              <a href={site.socials.linkedin} target="_blank" rel="noreferrer" className={link}>LinkedIn</a>
            </li>
            <li>
              <a href={site.resume} download className={link}>Résumé</a>
            </li>
            <li>
              <a href="/privacy" className={link}>Privacy</a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
