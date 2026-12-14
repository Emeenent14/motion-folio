/**
 * The portfolio's content model (no Node or Next APIs: safe to use in the browser and in scripts).
 *
 * Everything personal on the site (name, about, skills, projects, experience…)
 * lives in content/portfolio.json and is checked against this schema at build
 * time. To make the site your own, edit that one file: no component changes needed.
 *
 * Run `npm run schema` after changing this file to refresh
 * content/portfolio.schema.json (editor autocomplete and inline errors).
 */
import { z } from "zod";
import { ICON_KEYS } from "./icon-keys";

const text = z.string().trim().min(1, "Cannot be empty");
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex colour such as "#1c1f33"');
/** A full URL, a site path ("/resume.pdf") or a mailto: link. */
const href = z.string().regex(/^(https?:\/\/|\/|mailto:)/, 'Use a full URL ("https://…") or a path starting with "/"');
const media = href.nullable().default(null);
const heading = (sans: string, serif: string) =>
  z
    .object({
      sans: text.describe("Plain part of the section heading"),
      serif: text.describe("Italic serif part that follows it"),
    })
    .default({ sans, serif });
const labelled = z.object({ label: text, value: text });

export const ILLUSTRATIONS = ["policyguard", "heatmap", "starcloset"] as const;

export const portfolioSchema = z
  .object({
    $schema: z.string().optional(),
    meta: z.object({
      title: text.describe("Browser tab and search result title"),
      description: text.describe("Search result and link preview description"),
      year: text.describe("Shown in the footer copyright and on the ID card").default(String(new Date().getFullYear())),
    }),
    profile: z.object({
      name: text.describe("Full name"),
      firstName: text,
      initials: z.string().trim().max(3).optional().describe("Shown on the ID card badge; derived from the name if left out"),
      role: text.describe('e.g. "Full Stack Developer"'),
      roleLines: z
        .tuple([text, text])
        .optional()
        .describe("The hero headline on two lines; defaults to the role split in half"),
      tagline: text.describe("Small line under the hero headline"),
      heroWord: z.string().trim().optional().describe("Giant faded word behind the hero; defaults to the first name"),
      motto: text.describe("Quote under Quick Facts and in the footer"),
    }),
    links: z.object({
      email: z.email(),
      github: href.optional(),
      linkedin: href.optional(),
      resume: href.optional().describe('Put the file in /public and use its path, e.g. "/resume.pdf"'),
      resumeFileName: z.string().optional().describe("File name the résumé downloads as"),
    }),
    media: z
      .object({
        heroVideo: media.describe("Hero video on a white background; the animated avatar is used while null"),
        heroPoster: media,
        idPhoto: media.describe("Head-and-shoulders photo for the ID card; the illustration is used while null"),
      })
      .default({ heroVideo: null, heroPoster: null, idPhoto: null }),
    about: z.object({
      heading: z
        .object({ sans: text, serif: text })
        .optional()
        .describe('Defaults to "Hi, I\'m" + first name'),
      lead: text,
      secondary: z.string().optional(),
      facts: z.array(labelled).max(8),
    }),
    idCard: z.object({
      strapText: z.string().optional().describe("Repeating text on the lanyard; defaults to NAME · ROLE"),
      title: text.default("DEVELOPER ID"),
      fields: z.array(labelled).max(3),
      backTitle: text.default("What I am"),
      backRows: z.array(z.object({ title: text, sub: z.string() })).max(6),
    }),
    skills: z.object({
      heading: heading("The periodic table", "of my stack."),
      families: z
        .array(
          z.object({
            name: text,
            swatch: color,
            ring: z.boolean().optional().describe("Draw the swatch as an outlined circle (for very light colours)"),
          }),
        )
        .min(1)
        .max(8),
      items: z
        .array(
          z.object({
            sym: z.string().trim().min(1).max(3).describe("1–3 letter symbol shown on the tile"),
            name: text,
            family: text.describe("Must match one of the family names"),
            icon: z.enum(ICON_KEYS).optional(),
            bg: color.optional().describe("Tile colour; defaults to the family swatch"),
          }),
        )
        .min(1)
        .max(40),
    }),
    projects: z.object({
      label: text.default("Selected Work").describe('Small label above the heading, e.g. "Services"'),
      heading: heading("Things I've", "built."),
      intro: z.string().default(""),
      items: z
        .array(
          z.object({
            eyebrow: z.string().default(""),
            title: text,
            titleAccent: z.string().optional().describe("Italic serif text after the title"),
            description: text,
            bullets: z.array(text).max(6).default([]),
            tech: z.array(text).max(12).default([]),
            moreTech: z.number().int().min(0).optional().describe('Shown as a "+N" chip after the tech list'),
            link: z.object({ href, label: text.default("View project") }).optional(),
            illustration: z.enum(ILLUSTRATIONS).optional().describe("One of the built-in animated illustrations"),
            image: href.optional().describe("Screenshot or artwork, used when there is no illustration"),
          }),
        )
        .min(1)
        .max(6),
      techColors: z.record(z.string(), color).default({}).describe("Dot colour per tech name, added to the built-in ones"),
    }),
    certifications: z.object({
      heading: heading("Always", "learning."),
      intro: z.string().default(""),
      items: z
        .array(z.object({ title: text, issuer: z.string().default(""), href: href.optional() }))
        .default([])
        .describe("Leave empty to hide the section"),
    })
      .prefault({}),
    experience: z.object({
      heading: heading("Education &", "experience."),
      intro: z.string().default(""),
      items: z
        .array(
          z.object({
            year: text.describe("Big number on the timeline"),
            tag: text.describe('e.g. "EDUCATION" or "EXPERIENCE"'),
            highlight: z.boolean().optional().describe("Solid dark tag"),
            dates: z.string().default(""),
            title: text,
            org: z.string().default(""),
            stats: z.array(labelled).default([]),
            badge: z.string().optional(),
            bullets: z.array(text).default([]),
            tags: z.array(text).default([]),
          }),
        )
        .default([])
        .describe("Leave empty (and set next to null) to hide the section"),
      next: z
        .object({
          label: text.default("What's next"),
          title: text,
          text: z.string().default(""),
          cta: text.default("Let's talk"),
        })
        .nullable()
        .default(null)
        .describe("Dashed closing card on the timeline; null hides it"),
    })
      .prefault({}),
    achievements: z.object({
      heading: heading("Proud", "moments."),
      closing: z.string().default("and counting"),
      items: z
        .array(
          z.object({
            name: text,
            icon: z.enum(ICON_KEYS),
            caption: z.string().default(""),
            description: z.string().default(""),
            prefix: z.string().optional(),
            value: z.number(),
            suffix: z.string().optional(),
            count: z.boolean().optional().describe("Count up from 0 as the card arrives"),
          }),
        )
        .default([])
        .describe("Leave empty to hide the section"),
    })
      .prefault({}),
    contact: z
      .object({
        line1: text.default("Let's build"),
        line2: text.default("something together."),
      })
      .default({ line1: "Let's build", line2: "something together." }),
  })
  .superRefine((c, ctx) => {
    const families = new Set(c.skills.families.map((f) => f.name));
    c.skills.items.forEach((item, i) => {
      if (!families.has(item.family)) {
        ctx.addIssue({
          code: "custom",
          path: ["skills", "items", i, "family"],
          message: `"${item.family}" is not one of the families: ${[...families].join(", ")}`,
        });
      }
    });
  });

export type PortfolioInput = z.input<typeof portfolioSchema>;
type Parsed = z.output<typeof portfolioSchema>;
export type Project = Parsed["projects"]["items"][number];
export type SkillItem = Parsed["skills"]["items"][number];
export type ExperienceItem = Parsed["experience"]["items"][number];
export type Achievement = Parsed["achievements"]["items"][number];

/** Parsed content with every derived default filled in, so components never guess. */
export type Portfolio = Parsed & {
  profile: Parsed["profile"] & { initials: string; roleLines: [string, string]; heroWord: string };
  about: Parsed["about"] & { heading: { sans: string; serif: string } };
  idCard: Parsed["idCard"] & { strapText: string };
};

function splitRole(role: string): [string, string] {
  const words = role.split(/\s+/);
  if (words.length < 2) return [role, ""];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

export type ContentIssue = { path: (string | number)[]; message: string };

/** Validate and fill in defaults, without throwing (used by the builder). */
export function validatePortfolio(
  input: unknown,
): { success: true; data: Portfolio } | { success: false; issues: ContentIssue[] } {
  const result = portfolioSchema.safeParse(input);
  if (!result.success) {
    return {
      success: false,
      issues: result.error.issues.map((i) => ({ path: i.path.map((k) => (typeof k === "symbol" ? String(k) : k)), message: i.message })),
    };
  }
  return { success: true, data: withDerived(result.data) };
}

/** Validate and fill in defaults. Throws one readable message listing every problem. */
export function parsePortfolio(input: unknown): Portfolio {
  const result = validatePortfolio(input);
  if (!result.success) {
    const lines = result.issues.map((i) => `  • ${i.path.join(".") || "(root)"}: ${i.message}`);
    throw new Error(`content/portfolio.json is not valid:\n${lines.join("\n")}`);
  }
  return result.data;
}

function withDerived(c: Parsed): Portfolio {
  const { name, firstName, role } = c.profile;
  return {
    ...c,
    profile: {
      ...c.profile,
      initials:
        c.profile.initials ||
        name
          .split(/\s+/)
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
      roleLines: c.profile.roleLines ?? splitRole(role),
      heroWord: c.profile.heroWord || firstName.toUpperCase(),
    },
    about: { ...c.about, heading: c.about.heading ?? { sans: "Hi, I'm", serif: `${firstName}.` } },
    idCard: { ...c.idCard, strapText: c.idCard.strapText || `${name} · ${role}`.toUpperCase() },
  };
}

/** Sections with nothing to show are left out of the page and the nav. */
export function hiddenSections(c: Portfolio): Set<string> {
  const hidden = new Set<string>();
  if (c.certifications.items.length === 0) hidden.add("certifications");
  if (c.experience.items.length === 0 && !c.experience.next) hidden.add("experience");
  if (c.achievements.items.length === 0) hidden.add("achievements");
  return hidden;
}
