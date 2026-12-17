import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[100svh] place-items-center px-6">
      <div className="max-w-xl">
        <p className="label-mono text-body">
          <span className="text-accent">404 — </span>Not found
        </p>
        <h1 className="headline mt-5 text-[clamp(3rem,10vw,6.5rem)] text-ink">This page isn’t here.</h1>
        <p className="mt-6 text-[17px] leading-relaxed text-body">The page you’re looking for doesn’t exist or has moved.</p>
        <Link href="/" className="mt-9 inline-flex rounded-full bg-cream px-7 py-3.5 text-[15px] font-medium text-cream-ink transition hover:bg-white">
          Back to home
        </Link>
      </div>
    </main>
  );
}
