"use client";
import { useState } from "react";
import { ArrowUpRight, Check, Copy, FileText, Loader2 } from "lucide-react";
import { site } from "@/lib/data/site";
import { useHasReviews } from "@/lib/reviews/useReviews";
import Reveal from "../ui/Reveal";
import { GithubIcon, LinkedinIcon } from "../ui/BrandIcons";

type Status = "idle" | "sending" | "sent" | "error";
type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data: FormData): Errors {
  const errors: Errors = {};
  if (String(data.get("name") ?? "").trim().length < 2) errors.name = "Add your name.";
  if (!EMAIL_RE.test(String(data.get("email") ?? "").trim())) errors.email = "Add an email address I can reply to.";
  if (String(data.get("message") ?? "").trim().length < 10) errors.message = "Write at least 10 characters.";
  return errors;
}

const field =
  "w-full rounded-[12px] border border-black/10 bg-white px-4 py-3 text-[15px] text-cream-ink outline-none transition placeholder:text-black/35 focus:border-black/40 aria-[invalid=true]:border-accent";

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-4 border-y border-black/10 py-5">
      <div className="min-w-0">
        <p className="label-mono text-[11px] text-black/50">Email</p>
        <a href={`mailto:${site.email}`} className="mt-1 block truncate text-lg font-medium tracking-[-0.02em] hover:underline sm:text-xl">
          {site.email}
        </a>
      </div>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(site.email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          } catch {
            window.location.href = `mailto:${site.email}`;
          }
        }}
        className="label-mono inline-flex shrink-0 items-center gap-2 rounded-full border border-black/15 px-4 py-2.5 text-[11px] transition hover:bg-black hover:text-cream"
      >
        {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}

function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const errs = validate(data);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus("sending");
    try {
      // Netlify Forms: post url-encoded data to the static form definition
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(data as unknown as Record<string, string>).toString(),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form name="contact" method="POST" noValidate onSubmit={onSubmit} aria-describedby="form-status" className="space-y-3">
      <input type="hidden" name="form-name" value="contact" />
      <p className="hidden">
        <label>
          Leave this field empty: <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="sr-only">Name</label>
          <input id="name" name="name" autoComplete="name" placeholder="Your name" className={field}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          {errors.name && <p id="name-error" className="mt-1.5 text-xs text-accent">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className="sr-only">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" placeholder="Email" className={field}
            aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
          {errors.email && <p id="email-error" className="mt-1.5 text-xs text-accent">{errors.email}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="subject" className="sr-only">Subject (optional)</label>
        <input id="subject" name="subject" placeholder="Subject (optional)" className={field} />
      </div>
      <div>
        <label htmlFor="message" className="sr-only">Message</label>
        <textarea id="message" name="message" rows={5} placeholder="What are you building?" className={`${field} resize-y`}
          aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} />
        {errors.message && <p id="message-error" className="mt-1.5 text-xs text-accent">{errors.message}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2 rounded-full bg-cream-ink px-7 py-3.5 text-[15px] font-medium text-cream transition hover:bg-black disabled:opacity-60"
        >
          {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p id="form-status" role="status" aria-live="polite" className="text-sm">
          {status === "sent" && <span className="text-emerald-700">Message sent. I’ll reply by email soon.</span>}
          {status === "error" && <span className="text-accent">Your message was not sent. Try again, or email me directly.</span>}
        </p>
      </div>
    </form>
  );
}

export default function Contact() {
  const hasReviews = useHasReviews();
  const socials = [
    { href: site.socials.github, label: "GitHub", Icon: GithubIcon },
    { href: site.socials.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-pad relative">
      <div className="container-x">
        <Reveal>
          <div className="rounded-[28px] bg-cream p-6 text-cream-ink sm:p-10 lg:p-14">
            <p className="label-mono text-black/55">
              <span className="text-accent">{hasReviews ? "07" : "06"} — </span>Contact
            </p>
            <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
              <div>
                <h2 id="contact-title" className="headline text-[clamp(2.8rem,6.6vw,5.4rem)]">
                  Let’s build something worth using.
                </h2>
                <p className="mt-6 max-w-md text-[17px] leading-relaxed text-black/60">
                  Tell me about your project, a role, or an idea you want to test.
                </p>
                <div className="mt-10">
                  <CopyEmail />
                </div>
                <ul className="mt-6 flex flex-wrap gap-2.5">
                  {socials.map(({ href, label, Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-black/12 px-4 py-2.5 text-sm font-medium transition hover:bg-black hover:text-cream"
                      >
                        <Icon className="h-4 w-4" /> {label}
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      href={site.resume}
                      download
                      className="inline-flex items-center gap-2 rounded-full border border-black/12 px-4 py-2.5 text-sm font-medium transition hover:bg-black hover:text-cream"
                    >
                      <FileText className="h-4 w-4" aria-hidden /> Résumé
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  </li>
                </ul>
              </div>
              <div className="lg:pt-2">
                <ContactForm />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
