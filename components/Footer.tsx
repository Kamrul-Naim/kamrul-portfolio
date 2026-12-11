"use client";
import { ArrowUp, Mail } from "lucide-react";
import { navLinks, site } from "@/lib/data/site";
import { scrollToId } from "@/lib/scroll";
import { GithubIcon, LinkedinIcon } from "./ui/BrandIcons";
import { useHasReviews } from "@/lib/reviews/useReviews";

export default function Footer() {
  const year = new Date().getFullYear();
  const hasReviews = useHasReviews();
  return (
    <footer className="relative z-0 border-t border-white/10 bg-space-950/60 backdrop-blur">
      <div className="container-x py-14">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="font-display text-2xl font-bold text-white">{site.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Software Developer building full-stack web applications with React, Node.js, Express and MongoDB.
            </p>
            <div className="mt-5 flex gap-3">
              {[
                { href: site.socials.github, label: "GitHub", Icon: GithubIcon },
                { href: site.socials.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
              ].map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`${label} (opens in a new tab)`}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-muted transition hover:-translate-y-0.5 hover:text-white">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
              <a href={`mailto:${site.email}`} aria-label="Send an email"
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-muted transition hover:-translate-y-0.5 hover:text-white">
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
          <nav aria-label="Footer">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.25em] text-muted/70">Navigate</p>
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2.5 sm:grid-cols-3">
              {navLinks.filter((l) => l.id !== "reviews" || hasReviews).map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); scrollToId(l.id); }}
                    className="text-sm text-muted transition hover:text-white">{l.label}</a>
                </li>
              ))}
              <li>
                <a href={site.resume} download className="text-sm text-muted transition hover:text-white">Resume</a>
              </li>
              <li>
                <a href="/privacy" className="text-sm text-muted transition hover:text-white">Privacy</a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col-reverse items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-muted/70 sm:flex-row">
          <p>© {year} {site.name}. All rights reserved.</p>
          <button type="button" onClick={() => scrollToId("home")}
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-muted transition hover:text-white">
            Back to top <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" aria-hidden />
          </button>
        </div>
      </div>
    </footer>
  );
}
