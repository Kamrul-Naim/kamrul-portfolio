import Link from "next/link";
import type { Metadata } from "next";
import StarField from "@/components/StarField";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

const caps = ["4", "0", "4"];

export default function NotFound() {
  return (
    <main className="relative grid min-h-[100svh] place-items-center px-6 text-center">
      <StarField />
      <div>
        <div className="mb-10 flex justify-center gap-3 sm:gap-4" aria-hidden>
          {caps.map((c, i) => (
            <span
              key={i}
              className="animate-float grid h-20 w-20 place-items-center rounded-2xl font-display text-4xl font-extrabold text-white sm:h-28 sm:w-28 sm:text-5xl"
              style={{
                animationDelay: `${i * 0.3}s`,
                background: ["linear-gradient(160deg,#0b5566,#06303a)", "linear-gradient(160deg,#3f2a85,#22174a)", "linear-gradient(160deg,#7a1f33,#45111d)"][i],
                boxShadow: "0 8px 0 rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.15)",
              }}
            >
              {c}
            </span>
          ))}
        </div>
        <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">This page took a wrong key.</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 to-violet-500 px-7 py-3.5 font-semibold text-space-950"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
