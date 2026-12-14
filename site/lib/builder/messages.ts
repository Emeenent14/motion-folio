import type { Portfolio } from "@/lib/content";

/** Messages between the builder page and the preview iframe (same origin only). */
export type BuilderMessage =
  | { type: "portfolio:content"; content: Portfolio }
  | { type: "portfolio:scroll"; target: string };

export type PreviewMessage = { type: "portfolio:ready" };

export const DRAFT_STORAGE_KEY = "portfolio-builder:draft";
