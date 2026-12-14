"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { hiddenSections, type Portfolio } from "@/lib/content-schema";
import { navItems, sectionOrder, type SectionId } from "@/lib/site";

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

/** Sections that have content, in page order. */
export function useVisibleSections(): SectionId[] {
  const c = useContent();
  return useMemo(() => {
    const hidden = hiddenSections(c);
    return sectionOrder.filter((id) => !hidden.has(id));
  }, [c]);
}

/** Nav entries for the sections on the page. */
export function useNavItems() {
  const visible = useVisibleSections();
  return navItems.filter((item) => visible.includes(item.id));
}

/** "01", "02"… for a section's label, counting only the sections shown (the hero is unnumbered). */
export function useSectionNumber(id: SectionId): string {
  const visible: SectionId[] = useVisibleSections().filter((s) => s !== "hero");
  return String(visible.indexOf(id) + 1).padStart(2, "0");
}
