import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/data/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.name}'s portfolio handles contact messages and client reviews.`,
  alternates: { canonical: "/privacy" },
};

const updated = "11 December 2026";

export default function PrivacyPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-2xl px-5 py-16 sm:py-24">
      <Link href="/" className="text-sm text-white/50 hover:text-white">
        Back to portfolio
      </Link>
      <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-white">Privacy policy</h1>
      <p className="mt-3 text-sm text-white/45">Last updated {updated}</p>

      <div className="mt-10 space-y-8 text-[15px] leading-relaxed text-white/75 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white">
        <p>
          This is the personal portfolio of {site.name} at {site.url}. It collects personal information only when you
          send a message or leave a client review. Nothing is sold or shared for advertising.
        </p>

        <section>
          <h2>Contact form</h2>
          <p>
            When you send a message, your name, email address, subject and message are delivered to {site.name} through
            Netlify Forms and forwarded by email. They are used only to reply to you.
          </p>
        </section>

        <section>
          <h2>Client reviews and Google sign-in</h2>
          <p>
            Clients can rate a finished project at /review after signing in with Google. Google shares your name, email
            address and profile photo with this site. They are used to confirm that each review comes from a real client and
            to allow one review per Google account.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>Shown publicly: the name you choose, your Google profile photo, your rating, your comment, and the optional role and project you enter.</li>
            <li>Never shown: your email address. It is stored privately so the one-review rule works.</li>
            <li>No other Google data is requested, and the site does not keep you signed in after you leave the page.</li>
          </ul>
        </section>

        <section>
          <h2>Where data is stored</h2>
          <p>
            Messages and reviews are stored with Netlify, the site&apos;s hosting provider. Reviews stay until you ask for
            them to be removed or {site.name} hides them.
          </p>
        </section>

        <section>
          <h2>Removing your data</h2>
          <p>
            To change or delete your review or any message you sent, email{" "}
            <a href={`mailto:${site.email}`} className="text-cyan-300 underline underline-offset-4">
              {site.email}
            </a>{" "}
            from the same address and it will be removed.
          </p>
        </section>
      </div>
    </main>
  );
}
