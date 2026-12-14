/** Section ids and navigation. Personal content lives in content/portfolio.json. */
export const navItems = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
] as const;

/** Every section in scroll order, including the ones without a nav entry. */
export const sectionOrder = [
  "hero",
  "about",
  "skills",
  "work",
  "certifications",
  "experience",
  "achievements",
  "contact",
] as const;

export type SectionId = (typeof sectionOrder)[number];
