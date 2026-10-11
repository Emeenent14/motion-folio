"use client";

import { motion, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { BrandIcon, iconColor, type IconKey } from "@/lib/icons";
import { useMediaQuery, usePrefersReducedMotion, useSite, useScrollProgress } from "./providers";
import { EASE_OUT_EXPO, Heading, SectionLabel } from "./ui";

type Achievement = {
  name: string;
  icon: IconKey;
  caption: string;
  description: string;
  prefix?: string;
  value: number;
  suffix?: string;
  /** count up from 0 as the card arrives (only for "N+" stats) */
  count?: boolean;
};

const ITEMS: Achievement[] = [
  { name: "LeetCode", icon: "leetcode", caption: "Problems solved", description: "Data structures, algorithms and daily practice.", value: 450, suffix: "+", count: true },
  { name: "CodeChef", icon: "codechef", caption: "Problems solved", description: "Competitive programming across contests and practice.", value: 500, suffix: "+", count: true },
  { name: "GeeksforGeeks", icon: "gfg", caption: "Problems solved", description: "Core CS concepts and interview-style problems.", value: 280, suffix: "+", count: true },
  { name: "HackerRank", icon: "hackerrank", caption: "Stars earned", description: "Stars earned across HackerRank skill certificates.", value: 20, suffix: "+", count: true },
  { name: "Department Topper", icon: "trophy", caption: "Data Science Department", description: "B.Tech in Data Science · CGPA 9.07", prefix: "No.", value: 1 },
  { name: "Myntra WeForShe HackerRamp 2026", icon: "flag", caption: "Team finish", description: "Built StarCloset — Myntra Bharat AI", prefix: "Top", value: 100 },
];

const CARD_W = 520;
const CARD_GAP = 24;
const STEP = CARD_W + CARD_GAP;
/** share of the pin spent moving the track; the rest fades the stage out into Contact */
const TRAVEL_END = 0.88;

export function Achievements() {
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  const reduced = usePrefersReducedMotion();
  return isDesktop && !reduced ? <PinnedAchievements /> : <ScrollAchievements />;
}

function Header({ progress, headingScale }: { progress?: MotionValue<number>; headingScale?: MotionValue<number> }) {
  return (
    <div className="container-x flex items-start justify-between gap-6">
      <motion.div style={{ scale: headingScale ?? 1, transformOrigin: "0% 50%" }}>
        <SectionLabel index="06" label="Achievements" />
        <Heading sans="Proud" serif="moments." />
      </motion.div>
      {progress && (
        <div aria-hidden className="mt-3 h-px w-[140px] shrink-0 bg-ink/10">
          <motion.div className="h-full origin-left bg-ink" style={{ scaleX: progress }} />
        </div>
      )}
    </div>
  );
}

function PinnedAchievements() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxX, setMaxX] = useState(0);
  const [active, setActive] = useState(0);
  const scrollYProgress = useScrollProgress(sectionRef, [0, 0], [1, 1]);
  const x = useTransform(scrollYProgress, [0, TRAVEL_END], [0, -maxX], { clamp: true });
  const travel = useTransform(scrollYProgress, [0, TRAVEL_END], [0, 1], { clamp: true });
  const stageOpacity = useTransform(scrollYProgress, [TRAVEL_END, 1], [1, 0]);
  const stageScale = useTransform(scrollYProgress, [TRAVEL_END, 1], [1, 0.95]);
  const headingScale = useTransform(scrollYProgress, [0, TRAVEL_END], [1, 0.9]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setMaxX(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Active card follows how far the track has travelled, so the last card is
  // reached exactly at the end (rounding x by card width never got there).
  useMotionValueEvent(travel, "change", (t) => {
    const i = Math.min(ITEMS.length - 1, Math.max(0, Math.round(t * (ITEMS.length - 1))));
    setActive((a) => (a === i ? a : i));
  });

  return (
    <section id="achievements" ref={sectionRef} className="relative" style={{ height: "300vh" }}>
      <motion.div
        className="sticky top-0 flex h-screen flex-col overflow-hidden pt-28"
        style={{ opacity: stageOpacity, scale: stageScale }}
      >
        <Header progress={travel} headingScale={headingScale} />
        <div className="flex flex-1 items-center">
          <motion.div ref={trackRef} className="flex w-max items-center pl-[6vw] pr-[8vw]" style={{ x, gap: CARD_GAP }}>
            {ITEMS.map((item, i) => (
              <PinnedCard key={item.name} item={item} index={i} active={active === i} x={x} />
            ))}
            <EndPiece />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

function PinnedCard({ item, index, active, x }: { item: Achievement; index: number; active: boolean; x: MotionValue<number> }) {
  // distance (in cards) from the focus position: drives a slight drop and the count-up
  const dist = useTransform(x, (v) => (index * STEP + v) / STEP);
  const y = useTransform(dist, (d) => Math.max(-2, Math.min(2, d)) * 10);
  const shown = useTransform(dist, (d) => {
    const f = Math.max(0, Math.min(1, 1 - (d - 0.15) / 1.2));
    return Math.round(item.value * (1 - Math.pow(1 - f, 3)));
  });
  return (
    <motion.div style={{ y }} className="shrink-0">
      <motion.div
        animate={{ scale: active ? 1 : 0.94, opacity: active ? 1 : 0.7 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      >
        <Card item={item} index={index} active={active} value={item.count ? shown : undefined} />
      </motion.div>
    </motion.div>
  );
}

function ScrollAchievements() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  // touch: the card nearest the row's left edge is the active one
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
      const left = row.getBoundingClientRect().left + pad;
      let best = 0;
      let bestD = Infinity;
      Array.from(row.querySelectorAll<HTMLElement>("[data-card]")).forEach((c, i) => {
        const d = Math.abs(c.getBoundingClientRect().left - left);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setActive(best);
      const max = row.scrollWidth - row.clientWidth;
      setProgress(max > 0 ? row.scrollLeft / max : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    row.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      row.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section id="achievements" className="relative pb-16 pt-28">
      <div className="container-x flex items-start justify-between gap-6">
        <div>
          <SectionLabel index="06" label="Achievements" />
          <Heading sans="Proud" serif="moments." />
        </div>
        <div aria-hidden className="mt-3 h-px w-[90px] shrink-0 bg-ink/10">
          <div className="h-full origin-left bg-ink transition-transform duration-150" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </div>
      <div
        ref={rowRef}
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-6"
        style={{ paddingInline: "var(--gutter)", scrollPaddingInline: "var(--gutter)" }}
        tabIndex={0}
        aria-label="Achievements, scroll horizontally"
      >
        {ITEMS.map((item, i) => (
          <div key={item.name} data-card className="shrink-0 snap-start">
            <div
              className="transition-[transform,opacity] duration-500"
              style={{
                transform: active === i ? "none" : "scale(.95)",
                opacity: active === i ? 1 : 0.72,
                transitionTimingFunction: "var(--ease-out-expo)",
              }}
            >
              <Card item={item} index={i} active={active === i} />
            </div>
          </div>
        ))}
        <div className="shrink-0 snap-start pr-4">
          <EndPiece />
        </div>
      </div>
      <div aria-hidden className="mt-2 flex justify-center gap-1.5">
        {ITEMS.map((item, i) => (
          <span
            key={item.name}
            className="h-1.5 rounded-full bg-ink transition-[width,opacity] duration-300"
            style={{ width: active === i ? 18 : 6, opacity: active === i ? 1 : 0.2 }}
          />
        ))}
      </div>
    </section>
  );
}

function Card({
  item,
  index,
  active,
  value,
}: {
  item: Achievement;
  index: number;
  active: boolean;
  value?: MotionValue<number>;
}) {
  const glow = iconColor(item.icon);
  return (
    <article
      className="glass lit relative flex h-[300px] w-[min(520px,84vw)] flex-col justify-between rounded-[28px] p-7 transition-transform duration-300 ease-out max-sm:h-[320px] max-sm:p-6"
      style={{
        background: "rgba(255,255,255,.62)",
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
        el.style.setProperty("--lit", "1");
        el.style.transform = `perspective(1000px) rotateX(${-(py - 0.5) * 6}deg) rotateY(${(px - 0.5) * 6}deg)`;
      }}
      onPointerLeave={(e) => {
        const el = e.currentTarget;
        el.style.setProperty("--lit", "0");
        el.style.transform = "";
      }}
    >
      <span className="absolute right-7 top-7 font-mono text-[12px] tracking-[0.12em] text-muted">
        {String(index + 1).padStart(2, "0")} / {String(ITEMS.length).padStart(2, "0")}
      </span>

      <div className="relative size-16">
        <span
          aria-hidden
          className="absolute inset-[-14px] rounded-[30px] blur-xl transition-opacity duration-500"
          style={{ background: glow, opacity: active ? 0.35 : 0 }}
        />
        <span className="relative grid size-16 place-items-center rounded-[18px] bg-white shadow-[0_10px_24px_-10px_rgba(28,31,51,.3)]">
          <BrandIcon name={item.icon} size={32} />
        </span>
      </div>

      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 max-w-[240px]">
          <h3 className="text-[21px] font-semibold leading-snug tracking-[-0.01em] text-ink max-sm:text-[19px]">{item.name}</h3>
          <p className="mt-1.5 font-mono text-[12px] uppercase tracking-[0.15em] text-muted">{item.caption}</p>
          <p className="mt-1.5 text-[14px] leading-snug text-muted">{item.description}</p>
        </div>
        <p
          className="shrink-0 whitespace-nowrap font-bold leading-[0.8] tracking-[-0.04em] text-ink"
          style={{ fontSize: "clamp(64px, 6.6vw, 100px)" }}
        >
          <span className="sr-only">
            {item.prefix ? `${item.prefix} ` : ""}
            {item.value}
            {item.suffix ?? ""}
          </span>
          <span aria-hidden>
            {item.prefix && <span className="mr-1 align-baseline text-[0.38em] tracking-[-0.02em] text-ghost">{item.prefix}</span>}
            {value ? <motion.span className="tabular-nums">{value}</motion.span> : item.value}
            {item.suffix && <span className="align-baseline text-[0.5em] text-ghost">{item.suffix}</span>}
          </span>
        </p>
      </div>
    </article>
  );
}

function EndPiece() {
  const { scrollTo } = useSite();
  return (
    <div className="flex shrink-0 items-center gap-4 pl-6">
      <span className="serif-accent whitespace-nowrap !text-[32px]">and counting</span>
      <button
        type="button"
        onClick={() => scrollTo("#contact")}
        aria-label="Continue to contact"
        className="grid size-12 place-items-center rounded-full bg-ink text-[18px] text-white transition-transform duration-300 hover:translate-x-1 active:scale-95"
      >
        →
      </button>
    </div>
  );
}
