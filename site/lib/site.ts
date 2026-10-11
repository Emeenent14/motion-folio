/**
 * Single place for personal links and media paths.
 * Swap these for the real values before deploying.
 */
export const site = {
  name: "Lohitha Damisetti",
  firstName: "Lohitha",
  role: "Full Stack Developer",
  /** Shown on the back of the ID card and in Contact. Exact address was not legible in the source recording. */
  email: "hello@yourdomain.com",
  github: "https://github.com/lohithadamisetti123",
  /** Not shown in the recording: replace with the real profile URL. */
  linkedin: "https://www.linkedin.com/",
  resume: "/resume.pdf",
  /**
   * Hero character video (white background, composited with multiply).
   * Drop the file in /public and set the path, e.g. "/hero.mp4".
   * While null, an animated illustrated character is rendered instead.
   */
  heroVideo: null as string | null,
  heroPoster: null as string | null,
  /** Head-and-shoulders crop used on the ID card. While null, the illustrated portrait is used. */
  idPhoto: null as string | null,
};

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
