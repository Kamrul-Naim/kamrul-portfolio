"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Loader2, Mail, MapPin, Send, TriangleAlert } from "lucide-react";
import { site } from "@/lib/data/site";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";
import { GithubIcon, LinkedinIcon } from "../ui/BrandIcons";

type Status = "idle" | "sending" | "sent" | "error";
type Errors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const message = String(data.get("message") ?? "").trim();
  if (name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";
  if (message.length < 10) errors.message = "Please write at least 10 characters.";
  return errors;
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white placeholder:text-white/30 outline-none transition focus:border-cyan-300/60 focus:bg-white/[0.06] focus:ring-4 focus:ring-cyan-300/10 aria-[invalid=true]:border-rose-400/70";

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
    <form
      name="contact"
      method="POST"
      noValidate
      onSubmit={onSubmit}
      className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
      aria-describedby="form-status"
    >
      <input type="hidden" name="form-name" value="contact" />
      <p className="hidden">
        <label>
          Leave this field empty: <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-white/80">Name</label>
          <input id="name" name="name" autoComplete="name" placeholder="Your name" className={inputClass}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          {errors.name && <p id="name-error" className="mt-1.5 text-xs text-rose-300">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-white/80">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" className={inputClass}
            aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
          {errors.email && <p id="email-error" className="mt-1.5 text-xs text-rose-300">{errors.email}</p>}
        </div>
      </div>
      <div className="mt-5">
        <label htmlFor="subject" className="mb-2 block text-sm font-medium text-white/80">
          Subject <span className="text-white/40">(optional)</span>
        </label>
        <input id="subject" name="subject" placeholder="Job opportunity, freelance project, collaboration…" className={inputClass} />
      </div>
      <div className="mt-5">
        <label htmlFor="message" className="mb-2 block text-sm font-medium text-white/80">Message</label>
        <textarea id="message" name="message" rows={5} placeholder="Tell me a little about what you have in mind…"
          className={`${inputClass} resize-y`} aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined} />
        {errors.message && <p id="message-error" className="mt-1.5 text-xs text-rose-300">{errors.message}</p>}
      </div>

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === "sending"}
          className="group inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-7 py-3.5 font-semibold text-space-950 shadow-[0_10px_40px_-12px_rgba(34,211,238,0.7)] transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70"
        >
          {status === "sending" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending…
            </>
          ) : (
            <>
              Send Message <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
            </>
          )}
        </button>
        <div id="form-status" role="status" aria-live="polite" className="text-sm">
          <AnimatePresence mode="wait">
            {status === "sent" && (
              <motion.p key="ok" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-emerald-300">
                <Check className="h-4 w-4" aria-hidden /> Thanks! Your message has been sent.
              </motion.p>
            )}
            {status === "error" && (
              <motion.p key="err" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-rose-300">
                <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden />
                <span>
                  Couldn&apos;t send right now. Please email{" "}
                  <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>.
                </span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </form>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(site.email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-muted transition hover:text-white"
      aria-label={copied ? "Email copied" : "Copy email address"}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
    </button>
  );
}

export default function Contact() {
  const channels = [
    { label: "LinkedIn", value: "in/kamrulhasannaim", href: site.socials.linkedin, Icon: LinkedinIcon, hover: "hover:border-[#0a66c2]/70" },
    { label: "GitHub", value: "Kamrul-Naim", href: site.socials.github, Icon: GithubIcon, hover: "hover:border-white/40" },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="section-pad relative">
      <div aria-hidden className="absolute inset-x-0 top-1/3 -z-10 mx-auto h-96 max-w-4xl rounded-full bg-gradient-to-r from-cyan-500/10 via-violet-500/10 to-fuchsia-500/10 blur-[120px]" />
      <div className="container-x">
        <SectionHeading
          id="contact-title"
          eyebrow="Get in touch"
          title={
            <>
              Let&apos;s build something
              <br />
              <span className="text-gradient">together.</span>
            </>
          }
          description="I'm open to software engineering roles, freelance projects and interesting collaborations. Send a message and I'll get back to you."
        />

        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] [&>*]:min-w-0">
          <Reveal className="space-y-4">
            <div className="glass rounded-3xl p-5 sm:p-6">
              <p className="text-xs uppercase tracking-[0.25em] text-muted">Email</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <a href={`mailto:${site.email}`} className="flex min-w-0 items-center gap-3 text-white hover:text-cyan-200">
                  <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300 min-[400px]:grid">
                    <Mail className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="break-words font-display text-sm font-semibold min-[400px]:text-base sm:text-lg lg:text-base xl:text-lg">
                    {site.email.split("@")[0]}@<wbr />
                    {site.email.split("@")[1]}
                  </span>
                </a>
                <CopyEmail />
              </div>
            </div>
            {channels.map(({ label, value, href, Icon, hover }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className={`glass group flex items-center justify-between gap-3 rounded-3xl p-5 transition sm:p-6 hover:-translate-y-0.5 ${hover}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/5 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs uppercase tracking-[0.25em] text-muted">{label}</span>
                    <span className="block truncate font-display text-sm font-semibold text-white min-[400px]:text-base">{value}</span>
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ))}
            <p className="flex items-center gap-2 px-2 pt-2 text-sm text-muted">
              <MapPin className="h-4 w-4 text-cyan-300" aria-hidden /> Based in {site.location}
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
