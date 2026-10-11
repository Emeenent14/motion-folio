"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { BrandIcon } from "@/lib/icons";
import { ELEMENTS, FAMILIES, type Element, type Family } from "@/lib/skills";
import { usePrefersReducedMotion } from "./providers";
import { EASE_OUT_EXPO, Heading, Reveal, REVEAL_VIEWPORT, revealTransition, SectionLabel } from "./ui";

export function Skills() {
  const reduced = usePrefersReducedMotion();
  const [hoverFamily, setHoverFamily] = useState<Family | null>(null);
  const [pinnedFamily, setPinnedFamily] = useState<Family | null>(null);
  const [hovered, setHovered] = useState<Element | null>(null);
  const activeFamily = hoverFamily ?? pinnedFamily;

  const tileVariants = {
    hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
    shown: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: revealTransition(reduced, 0, 0.7),
    },
  };

  return (
    <section id="skills" className="section-glow relative py-28">
      <div className="container-x">
        <SectionLabel index="02" label="Skills" />
        <Heading sans="The periodic table" serif="of my stack." />
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-[340px] text-[13px] leading-relaxed text-muted">
            32 elements in six families. Hover a tile to see its logo, or pick a family to light it up.
          </p>
        </Reveal>

        {/* family chips */}
        <Reveal delay={0.15}>
          <ul
            className="mt-7 flex flex-wrap gap-2.5"
            aria-label="Filter by family"
            onMouseLeave={() => setHoverFamily(null)}
          >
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
                    onClick={() => setPinnedFamily((p) => (p === f.name ? null : f.name))}
                    className="flex h-8 items-center gap-2 rounded-full px-3.5 text-[12px] font-medium transition-colors duration-300"
                    style={{
                      background: on ? "var(--ink)" : "rgba(241,235,200,.7)",
                      color: on ? "#fff" : "var(--ink)",
                    }}
                  >
                    <span
                      aria-hidden
                      className="size-2 transition-colors duration-300"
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
            aria-label="Skills"
            className="order-2 grid w-full grid-cols-4 gap-2 max-lg:max-w-[560px] max-lg:self-center lg:order-1 lg:w-[72%] lg:grid-cols-8"
            initial="hidden"
            whileInView="shown"
            viewport={REVEAL_VIEWPORT}
            transition={{ staggerChildren: 0.028, delayChildren: 0.1 }}
            onMouseLeave={() => setHovered(null)}
          >
            {ELEMENTS.map((el) => {
              const dimmed = activeFamily !== null && el.family !== activeFamily;
              return (
                <motion.li key={el.n} variants={tileVariants}>
                  <div
                    className="transition-[opacity,transform] duration-[350ms]"
                    style={{
                      opacity: dimmed ? 0.14 : 1,
                      transform: dimmed ? "scale(.98)" : "none",
                      transitionTimingFunction: "var(--ease-out-expo)",
                    }}
                  >
                    <Tile el={el} onActivate={() => setHovered(el)} active={hovered?.n === el.n} />
                  </div>
                </motion.li>
              );
            })}
          </motion.ol>

          {/* preview */}
          <Reveal className="order-1 lg:order-2 lg:w-[22%]">
            <Preview el={activeFamily ? null : hovered} />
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
      aria-label={`${el.name}, ${el.family}`}
      className="group relative flex aspect-square w-full flex-col items-center justify-center rounded-[14px] transition-[translate,scale,box-shadow] duration-200 hover:-translate-y-[3px] hover:scale-[1.04] focus-visible:-translate-y-[3px] focus-visible:scale-[1.04]"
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
      <span className="absolute left-2 top-1.5 font-mono text-[9px] opacity-70">{String(el.n).padStart(2, "0")}</span>
      <span className="font-bold leading-none tracking-[-0.02em]" style={{ fontSize: "clamp(18px, 2.1vw, 30px)" }}>
        {el.sym}
      </span>
      <span className="absolute inset-x-1 bottom-1.5 truncate text-center text-[9px] leading-tight opacity-90 max-sm:text-[8px]">
        {el.name}
      </span>
    </button>
  );
}

function Preview({ el }: { el: Element | null }) {
  return (
    <div
      className="glass relative grid h-[180px] place-items-center overflow-hidden rounded-[24px] lg:aspect-[1.15] lg:h-auto"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {el ? (
          <motion.div
            key={el.n}
            className="flex flex-col items-center px-4 text-center"
            initial={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
          >
            {el.icon ? (
              <BrandIcon name={el.icon} size={76} />
            ) : (
              <span className="grid size-[76px] place-items-center rounded-full border border-hairline text-[32px] font-bold tracking-[-0.03em] text-ink-2">
                {el.sym}
              </span>
            )}
            <span className="mt-4 text-[12px] text-muted">{el.name}</span>
            <span className="mono-label mt-1 !text-[9px]">{el.family}</span>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            className="flex flex-col items-center gap-2 px-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="text-muted">
              <path d="M2 1.5 11.5 6 7 7.2 5.4 11.8Z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] text-muted">Hover any element to see its logo</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
