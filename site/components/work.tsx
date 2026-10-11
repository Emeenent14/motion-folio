"use client";

import { AnimatePresence, motion, useMotionValueEvent, useTransform, type Variants } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFinePointer, useMediaQuery, useNearViewport, usePrefersReducedMotion, useScrollProgress } from "./providers";
import { EASE_OUT_EXPO, Heading, litHandlers, Pill, Reveal, SectionLabel } from "./ui";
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
  Illustration: (props: { live: boolean }) => ReactNode;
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

const PILL_W = 76;
/** must match the .work-pin media query in globals.css */
const PIN_QUERY = "(min-width: 1024px) and (min-height: 820px) and (prefers-reduced-motion: no-preference)";
const GAP = 12;

export function Work() {
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  // Pinning is decided in CSS (.work-pin) so server and client markup always match;
  // this mirror only drives which panel the scroll opens.
  const pin = useMediaQuery(PIN_QUERY, false);
  const fine = useFinePointer();
  const [open, setOpen] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const near = useNearViewport(sectionRef);

  // Desktop: the section pins and scrolling walks the panels 01 → 02 → 03.
  // Hovering still opens any panel; scroll only takes over again when it crosses a step.
  const scrollYProgress = useScrollProgress(sectionRef, [0, 0], [1, 1]);
  const step = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!pin) return;
    const i = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
    if (i !== step.current) {
      step.current = i;
      setOpen(i);
    }
  });
  const stepBar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <SectionLabel index="03" label="Selected Work" />
        <Heading sans="Things I've" serif="built." />
      </div>
      <Reveal delay={0.15} className="sm:text-right">
        <p className="max-w-[320px] text-[15px] leading-relaxed text-muted">
          Three products across AI, ML operations and fashion tech.{" "}
          {isDesktop ? (pin ? "Scroll or hover to open a panel." : "Hover a panel to open it.") : `${fine ? "Click" : "Tap"} a panel to open it.`}
        </p>
        <div aria-hidden className="work-pin-only ml-auto mt-3 h-px w-[120px] bg-ink/10">
          <motion.div className="h-full origin-left bg-ink" style={{ scaleX: stepBar }} />
        </div>
      </Reveal>
    </div>
  );

  return (
    <section
      id="work"
      ref={sectionRef}
      className={`work-pin section-glow section-glow--strong relative ${near ? "" : "anim-paused"}`}
    >
      <div className="work-pin-stage">
        <div className="container-x">
          {header}
          <Reveal delay={0.1} className="mt-12">
            {isDesktop ? (
              <HorizontalAccordion open={open} setOpen={setOpen} live={near} />
            ) : (
              <VerticalAccordion open={open} setOpen={setOpen} live={near} />
            )}
          </Reveal>
        </div>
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
  shown: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: EASE_OUT_EXPO },
    transitionEnd: { filter: "none" },
  },
};

function PanelText({ p }: { p: Project }) {
  return (
    <div className="flex min-w-0 flex-col">
      <motion.p variants={itemVariants} className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
        <span>{p.n}</span>
        <span aria-hidden className="h-px w-6 bg-current opacity-60" />
        <span>{p.eyebrow}</span>
      </motion.p>
      <motion.h3
        variants={itemVariants}
        className="mt-4 font-bold leading-[1.02] tracking-[-0.035em] text-ink"
        style={{ fontSize: "clamp(30px, 2.8vw, 42px)" }}
      >
        {p.title}
      </motion.h3>
      <motion.p variants={itemVariants} className="mt-3 max-w-[520px] text-[16px] leading-relaxed text-text">
        {p.description}
      </motion.p>
      <motion.ul variants={itemVariants} className="mt-4 grid max-w-[500px] grid-cols-2 gap-x-6 gap-y-1.5 text-[14.5px] text-ink">
        {p.bullets.map((b) => (
          <li key={b} className="flex items-center gap-2">
            <span aria-hidden className="size-1 shrink-0 rounded-full bg-ink" />
            {b}
          </li>
        ))}
      </motion.ul>
      <motion.ul variants={itemVariants} className="mt-5 flex max-w-[540px] flex-wrap gap-1.5" aria-label="Tech stack">
        {p.chips.map((c) => (
          <li key={c} className="flex h-7 items-center gap-1.5 rounded-full border border-hairline bg-white/50 px-3 text-[12.5px] text-ink">
            <span aria-hidden className="size-1.5 rounded-full" style={{ background: TECH_DOT[c] ?? "var(--muted)" }} />
            {c}
          </li>
        ))}
        <li className="flex h-7 items-center rounded-full bg-ink/[0.06] px-3 text-[12.5px] font-medium text-ink" aria-label={`and ${p.more} more`}>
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

/** Illustration card: tilts toward the pointer; its floating callouts read --px/--py to drift as a nearer layer. */
function PanelArt({ p, live }: { p: Project; live: boolean }) {
  const { Illustration } = p;
  return (
    <motion.div variants={itemVariants} className="h-full" style={{ perspective: 900 }}>
      <div
        className="relative h-full min-h-[240px] overflow-hidden rounded-[22px] transition-transform duration-300 ease-out"
        style={{
          background: "linear-gradient(160deg, #efe9cf, #f7f4e8)",
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * 2 - 1;
          const py = ((e.clientY - r.top) / r.height) * 2 - 1;
          e.currentTarget.style.setProperty("--px", px.toFixed(3));
          e.currentTarget.style.setProperty("--py", py.toFixed(3));
          // 3D only while hovered, so idle panels stay flat (no extra compositor layers)
          e.currentTarget.style.transform = `rotateY(${px * 4}deg) rotateX(${py * -4}deg)`;
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.setProperty("--px", "0");
          e.currentTarget.style.setProperty("--py", "0");
          e.currentTarget.style.transform = "";
        }}
      >
        <Illustration live={live} />
      </div>
    </motion.div>
  );
}

/* ---------------- desktop: horizontal accordion ---------------- */

function HorizontalAccordion({ open, setOpen, live }: { open: number; setOpen: (i: number) => void; live: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [rowW, setRowW] = useState(1200);
  const variants = useContentVariants();
  const lit = litHandlers();

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setRowW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const openW = Math.max(0, rowW - 2 * PILL_W - 2 * GAP);

  return (
    <div ref={rowRef} className="work-row relative">
      {PROJECTS.map((p, i) => {
        const isOpen = open === i;
        // Panels are positioned with translateX and only their width animates (their
        // left edge never moves in layout), so opening one causes no layout shift.
        const x = i <= open ? i * (PILL_W + GAP) : open * (PILL_W + GAP) + openW + GAP + (i - open - 1) * (PILL_W + GAP);
        return (
          <div
            key={p.n}
            id={`project-${p.n}`}
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            {...(isOpen ? lit : {})}
            // no backdrop-filter here: these panels animate their width, and a
            // glass layer under every frame of that was the costliest paint on the page
            className="lit absolute left-0 top-0 h-full overflow-hidden rounded-[28px] transition-[width,transform,background-color,box-shadow] duration-[800ms]"
            style={{
              width: isOpen ? openW : PILL_W,
              transform: `translateX(${x}px)`,
              background: isOpen ? "rgba(255,255,255,.78)" : "rgba(255,255,255,.6)",
              border: "1px solid var(--card-border)",
              boxShadow: isOpen ? "var(--shadow-soft)" : "0 6px 20px -14px rgba(28,31,51,.2)",
              contain: "layout paint style",
              transitionTimingFunction: "var(--ease-out-expo)",
            }}
          >
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  key="open"
                  className="absolute inset-y-0 left-0 grid grid-cols-[52fr_48fr] gap-6 p-8"
                  style={{ width: openW }}
                  variants={variants}
                  initial="hidden"
                  animate="shown"
                  exit="exit"
                >
                  <PanelText p={p} />
                  <PanelArt p={p} live={live} />
                </motion.div>
              ) : (
                <motion.button
                  key="closed"
                  type="button"
                  aria-expanded={false}
                  aria-label={`Open project ${p.n}: ${p.plainTitle}`}
                  onClick={() => setOpen(i)}
                  className="absolute inset-0 flex cursor-pointer flex-col items-center justify-between py-7"
                  style={{ width: PILL_W }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.4, delay: 0.3 } }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                >
                  <span className="font-mono text-[12px] tracking-[0.12em] text-muted">{p.n}</span>
                  <span
                    className="whitespace-nowrap text-[19px] font-semibold tracking-[-0.01em] text-ink"
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    {p.plainTitle}
                  </span>
                  <span aria-hidden className="grid size-8 place-items-center rounded-full bg-ink text-[16px] leading-none text-white">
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

function VerticalAccordion({ open, setOpen, live }: { open: number; setOpen: (i: number) => void; live: boolean }) {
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
              className="flex w-full items-center gap-4 px-5 py-4 text-left transition-transform duration-150 active:scale-[.99]"
            >
              <span className="font-mono text-[12px] tracking-[0.12em] text-muted">{p.n}</span>
              <span className="flex-1 text-[19px] font-semibold tracking-[-0.01em] text-ink">{p.plainTitle}</span>
              <span
                aria-hidden
                className="grid size-9 place-items-center rounded-full bg-ink text-[16px] leading-none text-white transition-transform duration-300"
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
                      <PanelArt p={p} live={live} />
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
