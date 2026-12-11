import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import StarField from "@/components/StarField";
import ReviewForm from "@/components/reviews/ReviewForm";
import { site } from "@/lib/data/site";

export const metadata: Metadata = {
  title: "Review my work",
  description: `Rate your project with ${site.name} and share how working together went.`,
  robots: { index: false, follow: false },
  alternates: { canonical: "/review" },
};

export default function ReviewPage() {
  return (
    <>
      <StarField />
      <header className="relative z-10 mx-auto flex w-full max-w-xl items-center justify-between px-5 pt-6 sm:pt-10">
        <Link href="/" className="group inline-flex items-center gap-2.5 text-sm text-white/70 transition hover:text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500 p-[1.5px]">
            <span className="grid h-full w-full place-items-center rounded-[7px] bg-space-900 font-display text-[11px] font-extrabold text-white">
              KH
            </span>
          </span>
          {site.name}
        </Link>
      </header>

      <main id="main" className="relative z-10 mx-auto w-full max-w-xl px-5 pb-24 pt-14 sm:pt-20">
        <div className="flex items-center gap-4">
          <span className="relative block h-14 w-14 shrink-0 rounded-full">
            <span aria-hidden className="conic-ring absolute -inset-[2px] rounded-full" />
            <span className="relative block h-full w-full overflow-hidden rounded-full bg-space-900">
              <Image src={site.portrait} alt="" width={112} height={140} className="h-full w-full object-cover object-[50%_18%]" priority />
            </span>
          </span>
          <p className="text-sm leading-snug text-white/60">
            Thanks for working with me.
            <br />
            <span className="text-white/90">{site.name}, Software Developer</span>
          </p>
        </div>

        <h1 className="mt-10 font-display text-[clamp(2.4rem,8vw,3.6rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-white">
          How was working with me?
        </h1>
        <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-muted sm:text-lg">
          Rate the project out of five and tell future clients what it was like. It takes about two minutes.
        </p>

        <div className="mt-12 rounded-[1.75rem] border border-white/10 bg-space-900/60 p-4 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-md min-[360px]:p-5 sm:p-8">
          <ReviewForm />
        </div>
      </main>
    </>
  );
}
