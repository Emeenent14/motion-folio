import type { PortfolioInput } from "@/lib/content";

/** A blank-ish portfolio that passes validation: a starting point for someone new. */
export const starterContent: PortfolioInput = {
  $schema: "./portfolio.schema.json",
  meta: {
    title: "Your Name — Your Role",
    description: "Portfolio of Your Name.",
  },
  profile: {
    name: "Your Name",
    firstName: "Your",
    role: "Software Engineer",
    tagline: "What you do, in a few words",
    motto: "A line you like to live by.",
  },
  links: {
    email: "you@example.com",
    github: "https://github.com/",
  },
  about: {
    lead: "One or two sentences about who you are and what you build.",
    secondary: "A shorter line about what you work on.",
    facts: [
      { label: "Based in", value: "Your city" },
      { label: "Focus", value: "Your focus" },
    ],
  },
  idCard: {
    fields: [
      { label: "ID NO.", value: "YN-0001" },
      { label: "DEPT", value: "Engineering" },
      { label: "SINCE", value: String(new Date().getFullYear()) },
    ],
    backRows: [{ title: "Software Engineer", sub: "Your main stack" }],
  },
  skills: {
    families: [
      { name: "Languages", swatch: "#1c1f36" },
      { name: "Tools", swatch: "#ddd6c8" },
      { name: "Core", swatch: "#f7f5ef", ring: true },
    ],
    items: [
      { sym: "Js", name: "JavaScript", family: "Languages", icon: "javascript" },
      { sym: "Py", name: "Python", family: "Languages", icon: "python" },
      { sym: "Gt", name: "Git", family: "Tools", icon: "git" },
      { sym: "Sd", name: "System Design", family: "Core" },
    ],
  },
  projects: {
    intro: "A few things I've built.",
    items: [
      {
        eyebrow: "Category · Platform",
        title: "Project name",
        description: "What it does and who it is for.",
        bullets: ["Key feature", "Another feature"],
        tech: ["React.js", "Node.js"],
        link: { href: "https://github.com/", label: "View on GitHub" },
      },
    ],
  },
  certifications: {
    intro: "",
    items: [{ title: "Certification name", issuer: "Issuer" }],
  },
  experience: {
    intro: "",
    items: [
      {
        year: String(new Date().getFullYear() - 1),
        tag: "EXPERIENCE",
        highlight: true,
        dates: "Start — End",
        title: "Your role",
        org: "Company",
        bullets: ["Something you did."],
      },
    ],
    next: { title: "Your team?", text: "Open to new roles." },
  },
  achievements: {
    items: [{ name: "Something you're proud of", icon: "trophy", caption: "Award", prefix: "No.", value: 1 }],
  },
};
