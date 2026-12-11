"use client";
import { useEffect, useState } from "react";
import type { ReviewsResponse } from "./shared";

type State = { status: "loading" | "error"; data: null } | { status: "ready"; data: ReviewsResponse };

// one request per page view, shared by the hero badge, the navbar and the reviews section
let request: Promise<ReviewsResponse> | null = null;
let cached: ReviewsResponse | null = null;

function load() {
  request ??= fetch("/api/reviews", { headers: { accept: "application/json" } })
    .then((r) => {
      if (!r.ok || !r.headers.get("content-type")?.includes("application/json")) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<ReviewsResponse>;
    })
    .then((d) => (cached = d))
    .catch((e) => {
      request = null;
      throw e;
    });
  return request;
}

export function useReviews(): State {
  const [state, setState] = useState<State>(() => (cached ? { status: "ready", data: cached } : { status: "loading", data: null }));
  useEffect(() => {
    if (cached) return;
    let alive = true;
    load().then(
      (data) => alive && setState({ status: "ready", data }),
      () => alive && setState({ status: "error", data: null }),
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

/** True once reviews have loaded and at least one is public. */
export function useHasReviews() {
  const s = useReviews();
  return s.status === "ready" && s.data.summary.count > 0;
}
