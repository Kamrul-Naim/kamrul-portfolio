import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { Figtree, Newsreader } from "next/font/google";
import ReviewForm from "@/components/reviews/ReviewForm";
import { site } from "@/lib/data/site";

// This page has its own calm, light look, separate from the dark portfolio.
const serif = Newsreader({ subsets: ["latin"], variable: "--serif", weight: ["400", "500"], display: "swap" });
const sans = Figtree({ subsets: ["latin"], variable: "--sans", weight: ["400", "500", "600"], display: "swap" });

export const metadata: Metadata = {
  title: "Review my work",
  description: `Rate your project with ${site.name} and share how working together went.`,
  robots: { index: false, follow: false },
  alternates: { canonical: "/review" },
};

export const viewport: Viewport = { themeColor: "#EEF2EE" };

const palette = {
  "--mist": "#EEF2EE", // page
  "--ink": "#1E2B26", // text
  "--muted": "#5B6B64", // secondary text (5.2:1 on mist)
  "--line": "#D5DDD7",
  "--line-strong": "#B9C6BE",
  "--star-line": "#A9B8AF",
  "--pine": "#2F5D50", // actions
  "--pine-deep": "#244A40",
  "--pine-soft": "#DCE8E2",
  "--honey": "#E0A43A", // stars only
  "--danger": "#A8443A",
  "--danger-soft": "#F6E4E1",
} as React.CSSProperties;

export default function ReviewPage() {
  return (
    <div
      style={palette}
      className={`${serif.variable} ${sans.variable} relative min-h-svh bg-(--mist) font-(family-name:--sans) text-(--ink) [color-scheme:light] selection:bg-(--pine-soft) [&_:focus-visible]:outline-(--pine)`}
    >
      {/* keep overscroll in the same calm tone */}
      <style>{`html{background:#EEF2EE}`}</style>

      <div className="mx-auto flex min-h-svh w-full max-w-[34rem] flex-col px-6 pb-14 pt-8 sm:pt-12">
        <header>
          <Link href="/" className="inline-flex items-center gap-3 rounded-full">
            <Image
              src={site.portrait}
              alt=""
              width={80}
              height={100}
              priority
              className="h-10 w-10 rounded-full object-cover object-[50%_18%]"
            />
            <span className="leading-tight">
              <span className="block text-[15px] font-semibold">{site.name}</span>
              <span className="block text-[13px] text-(--muted)">Software Developer</span>
            </span>
          </Link>
        </header>

        <main id="main" className="mt-16 flex-1 sm:mt-20">
          <h1 className="font-(family-name:--serif) text-[clamp(2.25rem,7vw,2.9rem)] font-normal leading-[1.08] tracking-[-0.01em]">
            How was working with me?
          </h1>
          <p className="mt-4 max-w-[28rem] text-[16px] leading-relaxed text-(--muted)">
            Your honest rating helps future clients decide. It takes about two minutes.
          </p>

          <div className="mt-10">
            <ReviewForm />
          </div>
        </main>

        <footer className="mt-16 text-[12.5px] text-(--muted)">
          <Link href="/" className="hover:text-(--ink)">
            kamrulnaim.netlify.app
          </Link>
          <span aria-hidden className="mx-2">
            /
          </span>
          <Link href="/privacy" className="hover:text-(--ink)">
            Privacy
          </Link>
        </footer>
      </div>
    </div>
  );
}
