"use client";

import { AnimatePresence, motion, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { BrandIcon } from "@/lib/icons";
import type { Portfolio, SkillItem } from "@/lib/content";
import { useContent, useSectionNumber } from "./content";
import { useFinePointer, useMediaQuery, usePrefersReducedMotion, useScrollProgress } from "./providers";
import { Heading, Reveal, REVEAL_VIEWPORT, revealTransition, SectionLabel } from "./ui";

type Family = string;

/** A skill tile: its position, resolved colour, and whether it needs light text. */
type Element = Omit<SkillItem, "bg"> & { n: number; bg: string | null; dark: boolean };

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const countWord = (n: number) => WORDS[n] ?? String(n);

/** Relative luminance (0 black … 1 white) of a #rrggbb colour. */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function toElements({ items, families }: Portfolio["skills"]): Element[] {
  return items.map((item, i) => {
    const family = families.find((f) => f.name === item.family);
    // ring families (very light swatches) get outlined, unfilled tiles
    const bg = item.bg ?? (family?.ring ? null : (family?.swatch ?? null));
    return { ...item, n: i + 1, bg, dark: bg !== null && luminance(bg) < 0.2 };
  });
}

export function Skills() {
  const { skills } = useContent();
  const FAMILIES = skills.families;
  const ELEMENTS = toElements(skills);
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  const [hoverFamily, setHoverFamily] = useState<Family | null>(null);
  const [pinnedFamily, setPinnedFamily] = useState<Family | null>(null);
  const [hovered, setHovered] = useState<Element | null>(null);
  const activeFamily = hoverFamily ?? pinnedFamily;
  const cols = isDesktop ? 8 : 4;

  // rows drift apart slightly as the table passes through the viewport (desktop only)
  const gridRef = useRef<HTMLOListElement>(null);
  const scrollYProgress = useScrollProgress(gridRef, [0, 1], [1, 0]);
  const drift = !reduced && isDesktop;
  const row0 = useTransform(scrollYProgress, [0, 1], [drift ? 6 : 0, drift ? -6 : 0]);
  const row1 = useTransform(scrollYProgress, [0, 1], [drift ? 14 : 0, drift ? -14 : 0]);
  const row2 = useTransform(scrollYProgress, [0, 1], [drift ? 22 : 0, drift ? -22 : 0]);
  const row3 = useTransform(scrollYProgress, [0, 1], [drift ? 30 : 0, drift ? -30 : 0]);
  const row4 = useTransform(scrollYProgress, [0, 1], [drift ? 38 : 0, drift ? -38 : 0]);
  const rowY = [row0, row1, row2, row3, row4];

  // tiles fade and rise in; no blur (32 blurred layers at once was the page's worst frame cost)
  const tileVariants = {
    hidden: { opacity: 0, y: 24 },
    shown: { opacity: 1, y: 0, transition: revealTransition(reduced, 0, 0.7) },
  };

  const hoveredIndex = hovered ? ELEMENTS.findIndex((e) => e.n === hovered.n) : -1;
  const isNeighbour = (i: number) => {
    if (hoveredIndex < 0 || i === hoveredIndex) return false;
    const [r, c] = [Math.floor(i / cols), i % cols];
    const [hr, hc] = [Math.floor(hoveredIndex / cols), hoveredIndex % cols];
    return (r === hr && Math.abs(c - hc) === 1) || (c === hc && Math.abs(r - hr) === 1);
  };

  return (
    <section id="skills" className="section-glow relative py-28">
      <div className="container-x">
        <SectionLabel index={useSectionNumber("skills")} label="Skills" />
        <Heading sans={skills.heading.sans} serif={skills.heading.serif} />
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-[420px] text-[16px] leading-relaxed text-muted">
            {`${ELEMENTS.length} elements in ${countWord(FAMILIES.length)} ${FAMILIES.length === 1 ? "family" : "families"}.`} {fine ? "Hover" : "Tap"} a tile to see its logo, or pick a family to light it up.
          </p>
        </Reveal>

        {/* family chips */}
        <Reveal delay={0.15}>
          <ul className="mt-7 flex flex-wrap gap-2.5" aria-label="Filter by family" onMouseLeave={() => setHoverFamily(null)}>
            {FAMILIES.map((f) => {
              const on = activeFamily === f.name;
              return (
                <li key={f.name}>
                  <button
                    type="button"
                    aria-pressed={pinnedFamily === f.name}
                    onMouseEnter={() => {
                      setHoverFamily(f.name);
                      setHovered(null);
                    }}
                    onFocus={() => {
                      setHoverFamily(f.name);
                      setHovered(null);
                    }}
                    onBlur={() => setHoverFamily(null)}
                    onClick={() => {
                      setHovered(null);
                      setPinnedFamily((p) => (p === f.name ? null : f.name));
                    }}
                    className="flex h-11 items-center gap-2.5 rounded-full px-4 text-[14px] font-medium transition-[background-color,color,transform] duration-300 active:scale-[.96]"
                    style={{
                      background: on ? "var(--ink)" : "rgba(241,235,200,.7)",
                      color: on ? "#fff" : "var(--ink)",
                    }}
                  >
                    <span
                      aria-hidden
                      className="size-2.5 transition-colors duration-300"
                      style={{
                        background: on ? (f.ring ? "#fff" : lighten(f.swatch)) : f.swatch,
                        borderRadius: f.ring ? 999 : 2,
                        boxShadow: f.ring ? `0 0 0 1px ${on ? "rgba(255,255,255,.7)" : "rgba(28,31,51,.35)"}` : undefined,
                      }}
                    />
                    {f.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </Reveal>

        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* grid */}
          <motion.ol
            ref={gridRef}
            aria-label="Skills"
            className="order-2 grid w-full grid-cols-4 gap-2 max-lg:max-w-[560px] max-lg:self-center lg:order-1 lg:w-[72%] lg:grid-cols-8"
            initial="hidden"
            whileInView="shown"
            viewport={REVEAL_VIEWPORT}
            transition={{ staggerChildren: 0.028, delayChildren: 0.1 }}
            onMouseLeave={() => setHovered(null)}
          >
            {ELEMENTS.map((el, i) => {
              const dimmed = activeFamily !== null && el.family !== activeFamily;
              const neighbour = !dimmed && isNeighbour(i);
              return (
                <motion.li key={el.n} variants={tileVariants}>
                  <motion.div style={{ y: isDesktop ? rowY[Math.min(rowY.length - 1, Math.floor(i / 8))] : 0 }}>
                    <div
                      className="transition-[opacity,transform] duration-[350ms]"
                      style={{
                        opacity: dimmed ? 0.14 : 1,
                        transform: dimmed ? "scale(.98)" : neighbour ? "translateY(2px) scale(.985)" : "none",
                        transitionTimingFunction: "var(--ease-out-expo)",
                      }}
                    >
                      <Tile el={el} onActivate={() => setHovered(el)} active={hovered?.n === el.n} />
                    </div>
                  </motion.div>
                </motion.li>
              );
            })}
          </motion.ol>

          {/* preview: a big card beside the grid on desktop, a sticky strip above it on touch/tablet */}
          <Reveal className="order-1 max-lg:sticky max-lg:top-[78px] max-lg:z-20 lg:order-2 lg:w-[22%]">
            <Preview el={activeFamily ? null : hovered} fine={fine} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function lighten(hex: string) {
  // mix with white ~55%
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * 0.55);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `rgb(${r},${g},${b})`;
}

function Tile({ el, onActivate, active }: { el: Element; onActivate: () => void; active: boolean }) {
  const filled = el.bg !== null;
  const color = el.dark ? "#fff" : filled ? "var(--ink)" : "var(--ink-2)";
  return (
    <button
      type="button"
      onMouseEnter={onActivate}
      onFocus={onActivate}
      onClick={onActivate}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        // the 3D transform exists only while hovered: a permanent perspective()
        // would promote all 32 tiles to their own compositor layers
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const rx = -((e.clientY - r.top) / r.height - 0.5) * 8;
        e.currentTarget.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.transform = "";
      }}
      aria-label={`${el.name}, ${el.family}`}
      className="group relative flex aspect-square w-full flex-col items-center justify-center rounded-[14px] transition-[translate,scale,box-shadow,transform] duration-200 hover:-translate-y-[3px] hover:scale-[1.04] focus-visible:-translate-y-[3px] focus-visible:scale-[1.04] active:translate-y-[1px] active:scale-[.97] active:duration-75"
      style={{
        background: el.bg ?? "transparent",
        color,
        boxShadow: filled
          ? active
            ? "0 3px 0 rgba(0,0,0,.2), 0 20px 30px -12px rgba(0,0,0,.38), inset 0 1px 0 rgba(255,255,255,.12)"
            : "0 2px 0 rgba(0,0,0,.18), 0 12px 22px -10px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.12)"
          : "none",
        transitionTimingFunction: "var(--ease-out-expo)",
      }}
    >
      <span className="absolute left-2 top-1.5 font-mono text-[10px] opacity-70">{String(el.n).padStart(2, "0")}</span>
      <span className="font-bold leading-none tracking-[-0.02em]" style={{ fontSize: "clamp(20px, 2.3vw, 34px)" }}>
        {el.sym}
      </span>
      <span className="absolute inset-x-1 bottom-1.5 truncate text-center text-[10.5px] leading-tight opacity-90 max-sm:text-[9px]">
        {el.name}
      </span>
    </button>
  );
}

function Preview({ el, fine }: { el: Element | null; fine: boolean }) {
  return (
    <div
      className="glass relative grid h-[84px] place-items-center overflow-hidden rounded-[22px] lg:aspect-[1.15] lg:h-auto lg:rounded-[24px]"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {el ? (
          <motion.div
            key={el.n}
            className="flex w-full items-center gap-4 px-5 text-left lg:flex-col lg:gap-0 lg:px-4 lg:text-center"
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{
              opacity: { duration: 0.2 },
              default: { type: "spring", stiffness: 420, damping: 20 },
            }}
          >
            <span className="grid size-12 shrink-0 place-items-center lg:size-[80px]">
              {el.icon ? (
                <BrandIcon name={el.icon} size={80} className="size-full" />
              ) : (
                <span className="grid size-full place-items-center rounded-full border border-hairline text-[18px] font-bold tracking-[-0.03em] text-ink-2 lg:text-[32px]">
                  {el.sym}
                </span>
              )}
            </span>
            <span className="flex flex-col lg:items-center">
              <span className="text-[15px] font-medium text-ink lg:mt-4 lg:text-[14px] lg:font-normal lg:text-muted">{el.name}</span>
              <span className="mono-label mt-1 !text-[10px]">{el.family}</span>
            </span>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            className="flex items-center gap-2 px-6 text-center lg:flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <svg width="16" height="16" viewBox="0 0 14 14" aria-hidden className="text-muted">
              <path d="M2 1.5 11.5 6 7 7.2 5.4 11.8Z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
            <span className="text-[13px] text-muted">{fine ? "Hover" : "Tap"} any element to see its logo</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
