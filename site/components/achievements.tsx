"use client";

import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { BrandIcon, iconColor, type IconKey } from "@/lib/icons";
import { useMediaQuery, usePrefersReducedMotion, useSite } from "./providers";
import { EASE_OUT_EXPO, Heading, SectionLabel } from "./ui";

type Achievement = {
  name: string;
  icon: IconKey;
  caption: string;
  description: string;
  prefix?: string;
  value: string;
  suffix?: string;
};

const ITEMS: Achievement[] = [
  { name: "LeetCode", icon: "leetcode", caption: "Problems solved", description: "Data structures, algorithms and daily practice.", value: "450", suffix: "+" },
  { name: "CodeChef", icon: "codechef", caption: "Problems solved", description: "Competitive programming across contests and practice.", value: "500", suffix: "+" },
  { name: "GeeksforGeeks", icon: "gfg", caption: "Problems solved", description: "Core CS concepts and interview-style problems.", value: "280", suffix: "+" },
  { name: "HackerRank", icon: "hackerrank", caption: "Stars earned", description: "Stars earned across HackerRank skill certificates.", value: "20", suffix: "+" },
  { name: "Department Topper", icon: "trophy", caption: "Data Science Department", description: "B.Tech in Data Science · CGPA 9.07", prefix: "No.", value: "1" },
  { name: "Myntra WeForShe HackerRamp 2026", icon: "flag", caption: "Team finish", description: "Built StarCloset — Myntra Bharat AI", prefix: "Top", value: "100" },
];

const CARD_W = 520;
const CARD_GAP = 24;
const STEP = CARD_W + CARD_GAP;

export function Achievements() {
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  const reduced = usePrefersReducedMotion();
  return isDesktop && !reduced ? <PinnedAchievements /> : <ScrollAchievements />;
}

function Header({ progress }: { progress?: MotionValue<number> }) {
  return (
    <div className="container-x flex items-start justify-between gap-6">
      <div>
        <SectionLabel index="06" label="Achievements" />
        <Heading sans="Proud" serif="moments." />
      </div>
      {progress && (
        <div aria-hidden className="mt-3 h-px w-[120px] bg-ink/10">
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
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -maxX]);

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

  useMotionValueEvent(x, "change", (v) => {
    const i = Math.min(ITEMS.length - 1, Math.max(0, Math.round(-v / STEP)));
    setActive((a) => (a === i ? a : i));
  });

  return (
    <section id="achievements" ref={sectionRef} className="relative" style={{ height: "450vh" }}>
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden pt-28">
        <Header progress={scrollYProgress} />
        <div className="flex flex-1 items-center">
          <motion.div
            ref={trackRef}
            className="flex w-max items-center pl-[6vw] pr-[8vw]"
            style={{ x, gap: CARD_GAP }}
          >
            {ITEMS.map((item, i) => (
              <PinnedCard key={item.name} item={item} index={i} active={active === i} x={x} />
            ))}
            <EndPiece />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function PinnedCard({ item, index, active, x }: { item: Achievement; index: number; active: boolean; x: MotionValue<number> }) {
  // distance (in cards) from the focus position drives a slight drop
  const y = useTransform(x, (v) => Math.max(-2, Math.min(2, (index * STEP + v) / STEP)) * 10);
  return (
    <motion.div style={{ y }} className="shrink-0">
      <motion.div
        animate={{ scale: active ? 1 : 0.94, opacity: active ? 1 : 0.7 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
      >
        <Card item={item} index={index} active={active} />
      </motion.div>
    </motion.div>
  );
}

function ScrollAchievements() {
  return (
    <section id="achievements" className="relative py-28">
      <Header />
      <div
        className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-6"
        style={{ paddingInline: "var(--gutter)", scrollPaddingInline: "var(--gutter)" }}
        tabIndex={0}
        aria-label="Achievements, scroll horizontally"
      >
        {ITEMS.map((item, i) => (
          <div key={item.name} className="shrink-0 snap-start">
            <Card item={item} index={i} active />
          </div>
        ))}
        <div className="shrink-0 snap-start pr-4">
          <EndPiece />
        </div>
      </div>
    </section>
  );
}

function Card({ item, index, active }: { item: Achievement; index: number; active: boolean }) {
  const glow = iconColor(item.icon);
  return (
    <article
      className="glass relative flex h-[280px] w-[min(520px,82vw)] flex-col justify-between rounded-[28px] p-7 max-sm:h-[300px] max-sm:p-6"
      style={{ background: "rgba(255,255,255,.62)" }}
    >
      <span className="absolute right-7 top-7 font-mono text-[10px] tracking-[0.12em] text-muted">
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
        <div className="min-w-0 max-w-[230px]">
          <h3 className="text-[18px] font-semibold leading-snug tracking-[-0.01em] text-ink">{item.name}</h3>
          <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.15em] text-muted">{item.caption}</p>
          <p className="mt-1.5 text-[12px] leading-snug text-muted">{item.description}</p>
        </div>
        <p className="shrink-0 whitespace-nowrap font-bold leading-[0.8] tracking-[-0.04em] text-ink" style={{ fontSize: "clamp(64px, 6.6vw, 96px)" }}>
          {item.prefix && <span className="mr-1 align-baseline text-[0.38em] tracking-[-0.02em] text-ghost">{item.prefix}</span>}
          {item.value}
          {item.suffix && <span className="align-baseline text-[0.5em] text-ghost">{item.suffix}</span>}
        </p>
      </div>
    </article>
  );
}

function EndPiece() {
  const { scrollTo } = useSite();
  return (
    <div className="flex shrink-0 items-center gap-4 pl-6">
      <span className="serif-accent whitespace-nowrap !text-[28px]">and counting</span>
      <button
        type="button"
        onClick={() => scrollTo("#contact")}
        aria-label="Continue to contact"
        className="grid size-11 place-items-center rounded-full bg-ink text-white transition-transform duration-300 hover:translate-x-0.5"
      >
        →
      </button>
    </div>
  );
}
