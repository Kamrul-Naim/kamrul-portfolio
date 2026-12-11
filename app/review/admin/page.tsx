import type { Metadata } from "next";
import Link from "next/link";
import ReviewAdmin from "@/components/reviews/ReviewAdmin";

export const metadata: Metadata = { title: "Manage reviews", robots: { index: false, follow: false } };

export default function ReviewAdminPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-5 py-16">
      <Link href="/" className="text-sm text-white/50 hover:text-white">
        Back to portfolio
      </Link>
      <h1 className="mt-6 font-display text-3xl font-bold text-white">Manage reviews</h1>
      <p className="mt-2 text-sm text-muted">Hide a review to remove it from the portfolio and the average. You can show it again at any time.</p>
      <div className="mt-10">
        <ReviewAdmin />
      </div>
    </main>
  );
}
