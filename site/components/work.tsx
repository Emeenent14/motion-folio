"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMediaQuery, usePrefersReducedMotion } from "./providers";
import { EASE_OUT_EXPO, Heading, Pill, Reveal, SectionLabel } from "./ui";
import { HeatmapIllustration, PolicyGuardIllustration, StarClosetIllustration } from "./work-illustrations";

type Project = {
  n: string;
  eyebrow: string;
  title: ReactNode;
  plainTitle: string;
  description: string;
  bullets: [string, string, string, string];
  chips: string[];
  more: number;
  href: string;
  Illustration: () => ReactNode;
};

const TECH_DOT: Record<string, string> = {
  "React.js": "#61DAFB",
  "React Native": "#087EA4",
  "Electron.js": "#47848F",
  "Node.js": "#5FA04E",
  "Express.js": "#1c1f33",
  "MongoDB Atlas": "#00684A",
  "OpenAI API": "#10A37F",
  "Prompt Engineering": "#8b857d",
  TypeScript: "#3178C6",
  "Tailwind CSS": "#06B6D4",
  Python: "#3776AB",
  FastAPI: "#009688",
  "scikit-learn": "#F7931E",
  "Framer Motion": "#0055FF",
  Go: "#00ADD8",
  Gin: "#008ECF",
  PostgreSQL: "#4169E1",
  Redis: "#FF4438",
};

const PROJECTS: Project[] = [
  {
    n: "01",
    eyebrow: "Legal intelligence · Web · Desktop · Mobile",
    title: "PolicyGuard AI",
    plainTitle: "PolicyGuard AI",
    description:
      "AI-powered platform for analyzing privacy policies and legal contracts across web, desktop, and mobile applications.",
    bullets: ["Risk detection", "Privacy alerts", "AI risk scoring", "Cross-platform experience"],
    chips: ["React.js", "React Native", "Electron.js", "Node.js", "Express.js", "MongoDB Atlas", "OpenAI API", "Prompt Engineering"],
    more: 5,
    href: "https://github.com/lohithadamisetti123/PolicyGuard-AI",
    Illustration: PolicyGuardIllustration,
  },
  {
    n: "02",
    eyebrow: "ML operations · Random Forest",
    title: "Software Release Risk Heatmap",
    plainTitle: "Software Release Risk Heatmap",
    description:
      "Full-stack ML platform using Random Forest to classify software releases by risk level and visualize risk across teams and modules.",
    bullets: ["Release risk classification", "Interactive heatmap dashboard", "Real-time risk monitoring", "Team × module view"],
    chips: ["React.js", "TypeScript", "Tailwind CSS", "Node.js", "Express.js", "Python", "FastAPI", "scikit-learn"],
    more: 3,
    href: "https://github.com/lohithadamisetti123/Software-Release-Risk-Heatmap",
    Illustration: HeatmapIllustration,
  },
  {
    n: "03",
    eyebrow: "Myntra Bharat AI · Fashion intelligence",
    title: (
      <>
        StarCloset <span className="serif-accent">Myntra Bharat AI</span>
      </>
    ),
    plainTitle: "StarCloset",
    description:
      "AI-powered fashion platform that uses user preferences, occasions, and budgets to generate personalized head-to-toe outfits using conversational AI, stylist personas, and a scalable recommendation engine.",
    bullets: ["Conversational AI stylist", "Stylist personas", "Occasion & budget aware", "Recommendation engine"],
    chips: ["React.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Go", "Gin", "PostgreSQL", "Redis"],
    more: 2,
    href: "https://github.com/lohithadamisetti123/weforshe-starcloset",
    Illustration: StarClosetIllustration,
  },
];

const PILL_W = 72;
const GAP = 12;

export function Work() {
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  const [open, setOpen] = useState(0);

  return (
    <section id="work" className="section-glow section-glow--strong relative py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index="03" label="Selected Work" />
            <Heading sans="Things I've" serif="built." />
          </div>
          <Reveal delay={0.15}>
            <p className="max-w-[280px] text-[12px] leading-relaxed text-muted sm:text-right">
              Three products across AI, ML operations and fashion tech.{" "}
              {isDesktop ? "Hover a panel to open it." : "Tap a panel to open it."}
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-12">
          {isDesktop ? (
            <HorizontalAccordion open={open} setOpen={setOpen} />
          ) : (
            <VerticalAccordion open={open} setOpen={setOpen} />
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- shared panel content ---------------- */

function useContentVariants(): Variants {
  const reduced = usePrefersReducedMotion();
  return {
    hidden: { opacity: 0 },
    shown: {
      opacity: 1,
      transition: { delayChildren: reduced ? 0 : 0.35, staggerChildren: reduced ? 0 : 0.06 },
    },
    exit: { opacity: 0, filter: "blur(6px)", transition: { duration: 0.15 } },
  };
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(6px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE_OUT_EXPO } },
};

function PanelText({ p }: { p: Project }) {
  return (
    <div className="flex min-w-0 flex-col">
      <motion.p variants={itemVariants} className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
        <span>{p.n}</span>
        <span aria-hidden className="h-px w-6 bg-current opacity-60" />
        <span>{p.eyebrow}</span>
      </motion.p>
      <motion.h3
        variants={itemVariants}
        className="mt-4 font-bold leading-[1.02] tracking-[-0.035em] text-ink"
        style={{ fontSize: "clamp(28px, 2.5vw, 36px)" }}
      >
        {p.title}
      </motion.h3>
      <motion.p variants={itemVariants} className="mt-3 max-w-[460px] text-[14px] leading-relaxed text-text">
        {p.description}
      </motion.p>
      <motion.ul variants={itemVariants} className="mt-4 grid max-w-[440px] grid-cols-2 gap-x-6 gap-y-1.5 text-[12.5px] text-ink">
        {p.bullets.map((b) => (
          <li key={b} className="flex items-center gap-2">
            <span aria-hidden className="size-1 rounded-full bg-ink" />
            {b}
          </li>
        ))}
      </motion.ul>
      <motion.ul variants={itemVariants} className="mt-5 flex max-w-[480px] flex-wrap gap-1.5" aria-label="Tech stack">
        {p.chips.map((c) => (
          <li
            key={c}
            className="flex h-6 items-center gap-1.5 rounded-full border border-hairline bg-white/50 px-2.5 text-[11px] text-ink"
          >
            <span aria-hidden className="size-1.5 rounded-full" style={{ background: TECH_DOT[c] ?? "var(--muted)" }} />
            {c}
          </li>
        ))}
        <li className="flex h-6 items-center rounded-full bg-ink/[0.06] px-2.5 text-[11px] font-medium text-ink" aria-label={`and ${p.more} more`}>
          +{p.more}
        </li>
      </motion.ul>
      <motion.div variants={itemVariants} className="mt-6">
        <Pill href={p.href} external glyph="up-right">
          View on GitHub
        </Pill>
      </motion.div>
    </div>
  );
}

function PanelArt({ p }: { p: Project }) {
  const { Illustration } = p;
  return (
    <motion.div
      variants={itemVariants}
      className="relative h-full min-h-[240px] overflow-hidden rounded-[22px]"
      style={{ background: "linear-gradient(160deg, #efe9cf, #f7f4e8)" }}
    >
      <Illustration />
    </motion.div>
  );
}

/* ---------------- desktop: horizontal accordion ---------------- */

function HorizontalAccordion({ open, setOpen }: { open: number; setOpen: (i: number) => void }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [rowW, setRowW] = useState(1200);
  const variants = useContentVariants();

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setRowW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const openW = Math.max(0, rowW - 2 * PILL_W - 2 * GAP);

  return (
    <div ref={rowRef} className="work-row flex" style={{ gap: GAP }}>
      {PROJECTS.map((p, i) => {
        const isOpen = open === i;
        return (
          <div
            key={p.n}
            id={`project-${p.n}`}
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            className="relative h-full overflow-hidden rounded-[28px] transition-[flex-grow,background-color,box-shadow] duration-[800ms]"
            style={{
              flexGrow: isOpen ? 1 : 0,
              flexShrink: 0,
              flexBasis: PILL_W,
              background: isOpen ? "rgba(255,255,255,.7)" : "rgba(255,255,255,.55)",
              border: "1px solid var(--card-border)",
              boxShadow: isOpen ? "var(--shadow-soft)" : "0 6px 20px -14px rgba(28,31,51,.2)",
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              transitionTimingFunction: "var(--ease-out-expo)",
            }}
          >
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  key="open"
                  className="absolute inset-y-0 left-0 grid grid-cols-[52fr_48fr] gap-6 p-7"
                  style={{ width: openW }}
                  variants={variants}
                  initial="hidden"
                  animate="shown"
                  exit="exit"
                >
                  <PanelText p={p} />
                  <PanelArt p={p} />
                </motion.div>
              ) : (
                <motion.button
                  key="closed"
                  type="button"
                  aria-expanded={false}
                  aria-label={`Open project ${p.n}: ${p.plainTitle}`}
                  onClick={() => setOpen(i)}
                  className="absolute inset-0 flex cursor-pointer flex-col items-center justify-between py-6"
                  style={{ width: PILL_W }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.4, delay: 0.3 } }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                >
                  <span className="font-mono text-[11px] tracking-[0.12em] text-muted">{p.n}</span>
                  <span
                    className="whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] text-ink"
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    {p.plainTitle}
                  </span>
                  <span aria-hidden className="grid size-7 place-items-center rounded-full bg-ink text-[15px] leading-none text-white">
                    +
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- tablet / mobile: vertical accordion ---------------- */

function VerticalAccordion({ open, setOpen }: { open: number; setOpen: (i: number) => void }) {
  const variants = useContentVariants();
  return (
    <div className="flex flex-col gap-3">
      {PROJECTS.map((p, i) => {
        const isOpen = open === i;
        return (
          <div key={p.n} className="glass overflow-hidden rounded-[28px]">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`project-m-${p.n}`}
              onClick={() => setOpen(i)}
              className="flex w-full items-center gap-4 px-5 py-4 text-left"
            >
              <span className="font-mono text-[11px] tracking-[0.12em] text-muted">{p.n}</span>
              <span className="flex-1 text-[17px] font-semibold tracking-[-0.01em] text-ink">{p.plainTitle}</span>
              <span
                aria-hidden
                className="grid size-7 place-items-center rounded-full bg-ink text-[15px] leading-none text-white transition-transform duration-300"
                style={{ transform: isOpen ? "rotate(45deg)" : "none" }}
              >
                +
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="body"
                  id={`project-m-${p.n}`}
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                  className="overflow-hidden"
                >
                  <motion.div
                    className="grid gap-6 px-5 pb-6 md:grid-cols-2"
                    variants={variants}
                    initial="hidden"
                    animate="shown"
                    exit="exit"
                  >
                    <PanelText p={p} />
                    <div className="h-[280px] md:h-auto">
                      <PanelArt p={p} />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
