"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Portfolio } from "@/lib/content";

const ContentContext = createContext<Portfolio | null>(null);

/**
 * Hands the portfolio content to every section. The page passes the parsed
 * content/portfolio.json; a future editor can pass a live draft instead.
 */
export function ContentProvider({ value, children }: { value: Portfolio; children: ReactNode }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): Portfolio {
  const c = useContext(ContentContext);
  if (!c) throw new Error("useContent() must be used inside <ContentProvider>");
  return c;
}
