// Shared between the Netlify function and the browser. Keep it dependency-free.

export const LIMITS = {
  name: { min: 2, max: 60 },
  role: { max: 80 },
  project: { max: 80 },
  comment: { min: 20, max: 1000 },
} as const;

/** What visitors of the portfolio see. Never contains an email address. */
export interface PublicReview {
  id: string;
  name: string;
  avatar: string | null;
  role: string | null;
  project: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createdAt: string;
}

/** What the owner sees on the private admin page. */
export interface AdminReview extends PublicReview {
  email: string;
  hidden: boolean;
}

export interface ReviewSummary {
  count: number;
  average: number;
  /** index 0 = one star … index 4 = five stars */
  distribution: [number, number, number, number, number];
}

export interface ReviewsResponse {
  summary: ReviewSummary;
  reviews: PublicReview[];
}

export interface ReviewInput {
  credential: string;
  rating: number;
  name: string;
  role?: string;
  project?: string;
  comment: string;
}

export const ratingWords = ["", "Poor", "Fair", "Good", "Very good", "Excellent"] as const;

export function summarize(reviews: Pick<PublicReview, "rating">[]): ReviewSummary {
  const distribution: ReviewSummary["distribution"] = [0, 0, 0, 0, 0];
  let total = 0;
  for (const r of reviews) {
    distribution[r.rating - 1]++;
    total += r.rating;
  }
  const count = reviews.length;
  return { count, average: count ? Math.round((total / count) * 10) / 10 : 0, distribution };
}
