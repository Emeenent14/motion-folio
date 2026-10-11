"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { EASE_OUT_EXPO } from "./ui";

/** Floating callouts sit "above" the card: they drift against the pointer (PanelArt sets --px/--py). */
const nearLayer = (depth: number): React.CSSProperties => ({
  translate: `calc(var(--px, 0) * ${-depth}px) calc(var(--py, 0) * ${-depth}px)`,
  transition: "translate 300ms ease-out",
});

function Caption() {
  return (
    <span className="absolute bottom-3 right-4 font-mono text-[8px] uppercase tracking-[0.2em] text-muted">
      Illustrative UI
    </span>
  );
}

/* ---------------- 01 PolicyGuard AI ---------------- */

const DOC_LINES: { w: number; flag?: boolean }[] = [
  { w: 92 }, { w: 78 }, { w: 86 }, { w: 64, flag: true }, { w: 90 }, { w: 72 },
  { w: 84 }, { w: 58 }, { w: 88, flag: true }, { w: 76 }, { w: 68 }, { w: 82 }, { w: 54 },
];

export function PolicyGuardIllustration() {
  const risk = 72;
  return (
    <div className="relative size-full">
      {/* document */}
      <div className="absolute left-[10%] top-[10%] h-[78%] w-[56%] overflow-hidden rounded-[14px] bg-white p-4 shadow-[0_18px_40px_-20px_rgba(28,31,51,.35)]">
        <p className="font-mono text-[8.5px] tracking-[0.14em] text-muted">PRIVACY_POLICY.PDF · AI SCAN</p>
        <div className="mt-3 space-y-[7px]">
          {DOC_LINES.map((l, i) => (
            <div
              key={i}
              className="rounded-full"
              style={{
                width: `${l.w}%`,
                height: l.flag ? 6 : 4,
                background: l.flag ? "var(--ink)" : "rgba(28,31,51,.1)",
              }}
            />
          ))}
        </div>
        {/* scan line: the track is the card's height, so translateY(%) sweeps top to bottom */}
        <div aria-hidden className="scan-track pointer-events-none absolute inset-x-0 top-0 h-full">
          <div className="h-[2px]" style={{ background: "var(--ink)", boxShadow: "0 0 12px 2px rgba(28,31,51,.25)" }} />
        </div>
      </div>

      {/* callouts */}
      <div
        className="bob absolute right-[6%] top-[16%] w-[44%] max-w-[220px] rounded-[12px] bg-white px-3 py-2.5 shadow-[0_14px_30px_-14px_rgba(28,31,51,.35)] max-sm:top-[30%]"
        style={nearLayer(10)}
      >
        <p className="font-mono text-[8.5px] font-semibold tracking-[0.16em] text-ink">HIGH</p>
        <p className="mt-0.5 text-[12px] leading-snug text-text">Data shared with third parties</p>
      </div>
      <div
        className="bob absolute right-[12%] top-[42%] w-[42%] max-w-[210px] rounded-[12px] bg-white px-3 py-2.5 shadow-[0_14px_30px_-14px_rgba(28,31,51,.35)] max-sm:top-[55%]"
        style={{ ...nearLayer(7), ["--bob" as string]: "5px", animationDuration: "3.6s", animationDelay: "-1.2s" }}
      >
        <p className="font-mono text-[8.5px] font-semibold tracking-[0.16em] text-muted">MEDIUM</p>
        <p className="mt-0.5 text-[12px] leading-snug text-text">Retention period unclear</p>
      </div>

      {/* gauge */}
      <div
        className="absolute bottom-[12%] right-[10%] grid size-16 place-items-center rounded-full bg-ink shadow-[0_14px_30px_-12px_rgba(28,31,51,.55)]"
        style={nearLayer(14)}
      >
        <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="4" />
          <motion.circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: risk / 100 }}
            transition={{ duration: 1.4, ease: EASE_OUT_EXPO, delay: 0.5 }}
          />
        </svg>
        <span className="relative text-center leading-none text-white">
          <span className="block font-mono text-[7px] tracking-[0.18em] opacity-70">RISK</span>
          <span className="block text-[16px] font-bold">{risk}</span>
        </span>
      </div>
      <Caption />
    </div>
  );
}

/* ---------------- 02 Release risk heatmap ---------------- */

const COLS = 9;
const ROWS = 6;
const SHADES = ["#1c1f33", "#3d4057", "#64677a", "#8e909c", "#b7b8be", "#d9d9d8", "#ecebe6"];

function seeded(i: number) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}
const INITIAL_CELLS = Array.from({ length: COLS * ROWS }, (_, i) => Math.floor(seeded(i + 1) * SHADES.length));

export function HeatmapIllustration({ live }: { live: boolean }) {
  const [cells, setCells] = useState(INITIAL_CELLS);

  useEffect(() => {
    if (!live || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setCells((prev) => {
        const next = prev.slice();
        for (let k = 0; k < 6; k++) {
          const i = Math.floor(Math.random() * next.length);
          next[i] = Math.max(0, Math.min(SHADES.length - 1, next[i] + (Math.random() < 0.5 ? -1 : 1)));
        }
        return next;
      });
    }, 1400);
    return () => window.clearInterval(id);
  }, [live]);

  return (
    <div className="relative size-full">
      <div className="absolute inset-[8%] bottom-[14%] rounded-[16px] bg-white p-4 shadow-[0_18px_40px_-20px_rgba(28,31,51,.35)]">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[8.5px] tracking-[0.14em] text-muted">RELEASE RISK · TEAM × MODULE</p>
          <p className="flex items-center gap-1.5 font-mono text-[8.5px] tracking-[0.14em] text-ink">
            <span className="pulse-dot size-1.5 rounded-full bg-ink" /> LIVE
          </p>
        </div>
        <div
          className="mt-3 grid h-[calc(100%-56px)] gap-[5px]"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0,1fr))`, gridTemplateRows: `repeat(${ROWS}, minmax(0,1fr))` }}
        >
          {cells.map((s, i) => (
            <div
              key={i}
              className="rounded-[5px] transition-colors duration-[1200ms] ease-in-out"
              style={{ background: SHADES[s] }}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 font-mono text-[7.5px] tracking-[0.16em] text-muted">
          <span>LOW</span>
          <span className="h-[5px] flex-1 rounded-full" style={{ background: `linear-gradient(90deg, ${SHADES[6]}, ${SHADES[0]})` }} />
          <span>HIGH</span>
        </div>
      </div>

      <div
        className="bob absolute bottom-[8%] right-[4%] w-[140px] rounded-[12px] bg-white px-3 py-2.5 shadow-[0_14px_30px_-14px_rgba(28,31,51,.4)]"
        style={{ ...nearLayer(10), ["--bob" as string]: "-4px", animationDuration: "3.4s" }}
      >
        <p className="font-mono text-[8px] font-semibold tracking-[0.16em] text-ink">RANDOM FOREST</p>
        {[
          ["High", SHADES[0], 28],
          ["Medium", SHADES[3], 18],
          ["Low", SHADES[5], 10],
        ].map(([label, color, w]) => (
          <div key={label as string} className="mt-1.5 flex items-center justify-between text-[10px] text-text">
            <span>{label}</span>
            <span className="h-[3px] rounded-full" style={{ width: w as number, background: color as string }} />
          </div>
        ))}
      </div>
      <Caption />
    </div>
  );
}

/* ---------------- 03 StarCloset ---------------- */

const pop = (i: number) => ({
  initial: { opacity: 0, scale: 0.6, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0 },
  transition: { type: "spring" as const, stiffness: 260, damping: 18, delay: 0.7 + i * 0.15 },
});

export function StarClosetIllustration() {
  return (
    <div className="relative size-full overflow-hidden">
      <span
        aria-hidden
        className="pointer-events-none absolute -right-[6%] top-[2%] select-none font-bold leading-none text-ink/[0.05]"
        style={{ fontSize: "min(22vw, 300px)" }}
      >
        M
      </span>

      <div className="absolute left-[7%] top-[9%] w-[52%] space-y-3" style={nearLayer(5)}>
        <p className="font-mono text-[8.5px] tracking-[0.18em] text-muted">AI STYLIST</p>
        <motion.div
          className="ml-auto w-fit max-w-full rounded-[14px] rounded-br-[4px] bg-ink px-3.5 py-2 text-[12px] text-white"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.2 }}
        >
          Office day, under ₹3,000
        </motion.div>
        <motion.div
          className="rounded-[14px] rounded-bl-[4px] bg-white px-3.5 py-3 text-[12px] leading-snug text-text shadow-[0_14px_30px_-16px_rgba(28,31,51,.35)]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.45 }}
        >
          <span className="serif-accent !text-[15px] !text-ink">The Minimalist —</span> here&apos;s a head-to-toe look.
          <span className="mt-2 block h-[3px] w-full overflow-hidden rounded-full bg-ink/10">
            <motion.span
              className="block h-full rounded-full bg-ink"
              initial={{ width: "0%" }}
              animate={{ width: "64%" }}
              transition={{ duration: 1.6, ease: EASE_OUT_EXPO, delay: 0.7 }}
            />
          </span>
        </motion.div>
      </div>

      {/* outfit pieces */}
      <div className="absolute right-[6%] top-[9%] flex h-[76%] w-[28%] flex-col items-center justify-between gap-2" style={nearLayer(10)}>
        <motion.div {...pop(0)} className="w-[72%] rounded-[12px] bg-white/80 p-2 shadow-[0_10px_24px_-14px_rgba(28,31,51,.4)]">
          <svg viewBox="0 0 60 50" aria-label="Cream shirt" role="img" className="w-full">
            <path d="M22 4h16l14 8-5 10-6-3v27H19V19l-6 3-5-10Z" fill="#f2ead8" stroke="#d8ccb2" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M26 4l4 7 4-7" fill="none" stroke="#d8ccb2" strokeWidth="1.2" />
            <path d="M30 11v34" stroke="#d8ccb2" strokeWidth="1" />
          </svg>
        </motion.div>
        <motion.div {...pop(1)} className="w-[60%] rounded-[12px] bg-white/80 p-2 shadow-[0_10px_24px_-14px_rgba(28,31,51,.4)]">
          <svg viewBox="0 0 50 60" aria-label="Dark trousers" role="img" className="w-full">
            <path d="M12 4h26l6 52H30L25 20l-5 36H6Z" fill="#33343b" />
            <path d="M12 9h26" stroke="#222" strokeWidth="1.2" />
          </svg>
        </motion.div>
        <motion.div {...pop(2)} className="w-[58%] rounded-[12px] bg-white/80 p-2 shadow-[0_10px_24px_-14px_rgba(28,31,51,.4)]">
          <svg viewBox="0 0 50 40" aria-label="Black handbag" role="img" className="w-full">
            <path d="M16 14c0-7 4-10 9-10s9 3 9 10" fill="none" stroke="#141418" strokeWidth="2.4" />
            <rect x="6" y="14" width="38" height="23" rx="5" fill="#141418" />
            <rect x="21" y="19" width="8" height="3" rx="1.5" fill="#b9a46e" />
          </svg>
        </motion.div>
      </div>
      <Caption />
    </div>
  );
}
