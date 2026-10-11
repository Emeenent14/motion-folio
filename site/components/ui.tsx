"use client";

import { motion, useSpring, type HTMLMotionProps } from "framer-motion";
import { useRef, type ReactNode } from "react";
import { usePrefersReducedMotion, useSite } from "./providers";

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

/** Fires when an element's top crosses ~85% of the viewport. */
export const REVEAL_VIEWPORT = { once: true, margin: "0px 0px -15% 0px" } as const;

export const revealHidden = { opacity: 0, y: 32, filter: "blur(10px)" };
/**
 * `filter: none` once settled: a lingering `blur(0px)` still creates a filter
 * layer, costs paint, and stops any `backdrop-filter` inside from seeing through.
 */
export const revealShown = { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } };

/**
 * Transition for a reveal. Initial states never depend on the reduced-motion
 * preference (it is unknown during server render); instead, reduced motion
 * makes every movement and blur instant and keeps only a short fade.
 */
export function revealTransition(reduced: boolean, delay = 0, duration = 0.9) {
  return reduced
    ? { duration: 0.3, ease: EASE_OUT_EXPO, delay: 0, x: { duration: 0 }, y: { duration: 0 }, scale: { duration: 0 }, filter: { duration: 0 } }
    : { duration, ease: EASE_OUT_EXPO, delay };
}

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  as?: "div" | "li" | "p" | "span";
};

/** Universal scroll reveal: fade + rise + de-blur. */
export function Reveal({ delay = 0, as = "div", children, ...rest }: RevealProps) {
  const reduced = usePrefersReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial={revealHidden}
      whileInView={revealShown}
      viewport={REVEAL_VIEWPORT}
      transition={revealTransition(reduced, delay)}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** `01 ——— ABOUT` */
export function SectionLabel({ index, label, className = "" }: { index: string; label: string; className?: string }) {
  return (
    <Reveal className={`mono-label flex items-center gap-3 ${className}`}>
      <span>{index}</span>
      <span aria-hidden className="h-px w-10 bg-current opacity-60" />
      <span>{label}</span>
    </Reveal>
  );
}

/**
 * Bold sans phrase + italic serif phrase. The serif part reveals ~120ms after the sans.
 * `stacked` breaks the serif part onto its own line.
 */
export function Heading({
  sans,
  serif,
  stacked = false,
  className = "",
  size = "clamp(44px, 5.4vw, 84px)",
  as: Tag = "h2",
}: {
  sans: ReactNode;
  serif?: ReactNode;
  stacked?: boolean;
  className?: string;
  size?: string;
  as?: "h1" | "h2" | "h3";
}) {
  const reduced = usePrefersReducedMotion();
  return (
    <Tag className={`display mt-4 ${className}`} style={{ fontSize: size }}>
      <motion.span
        className="inline-block"
        initial={revealHidden}
        whileInView={revealShown}
        viewport={REVEAL_VIEWPORT}
        transition={revealTransition(reduced)}
      >
        {sans}
      </motion.span>
      {serif ? (
        <>
          {stacked ? <br /> : " "}
          <motion.span
            className="serif-accent inline-block"
            initial={revealHidden}
            whileInView={revealShown}
            viewport={REVEAL_VIEWPORT}
            transition={revealTransition(reduced, 0.12)}
          >
            {serif}
          </motion.span>
        </>
      ) : null}
    </Tag>
  );
}

/**
 * Pointer handlers that light an element's `.lit` border where the cursor is.
 * Writes CSS variables directly, so moving the pointer never re-renders React.
 */
export function litHandlers() {
  return {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse") return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      el.style.setProperty("--lit", "1");
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      e.currentTarget.style.setProperty("--lit", "0");
    },
  };
}

/** Drifts its child up to `strength` px toward the cursor (mouse only). */
export function Magnetic({ children, strength = 6, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.6 });
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.6 });
  return (
    <motion.span
      ref={ref}
      className={`inline-flex ${className}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        x.set(Math.max(-1, Math.min(1, dx)) * strength);
        y.set(Math.max(-1, Math.min(1, dy)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

type Glyph = "down" | "right" | "up-right";
const GLYPHS: Record<Glyph, string> = { down: "↓", right: "→", "up-right": "↗" };

type PillProps = {
  variant?: "primary" | "ghost";
  glyph?: Glyph;
  children: ReactNode;
  className?: string;
  magnetic?: boolean;
} & (
  | { href: string; download?: boolean | string; external?: boolean; scrollTo?: never; onClick?: never }
  | { scrollTo: string; href?: never; download?: never; external?: never; onClick?: never }
  | { onClick: () => void; href?: never; download?: never; external?: never; scrollTo?: never }
);

/** The universal pill button. Renders a link, a smooth-scroll link, or a button. */
export function Pill(props: PillProps) {
  const { variant = "primary", glyph, children, className = "", magnetic = false } = props;
  const { scrollTo } = useSite();
  const cls = `pill ${variant === "primary" ? "pill-primary" : "pill-ghost"} ${magnetic ? "w-full justify-center" : ""} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {glyph ? (
        <span aria-hidden className="pill-glyph" data-dir={glyph}>
          {GLYPHS[glyph]}
        </span>
      ) : null}
    </>
  );

  let el: ReactNode;
  if ("scrollTo" in props && props.scrollTo) {
    const target = props.scrollTo;
    el = (
      <a
        href={target}
        className={cls}
        onClick={(e) => {
          e.preventDefault();
          scrollTo(target);
        }}
      >
        {inner}
      </a>
    );
  } else if ("href" in props && props.href) {
    el = (
      <a
        href={props.href}
        className={cls}
        download={props.download}
        {...(props.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {inner}
      </a>
    );
  } else {
    el = (
      <button type="button" className={cls} onClick={props.onClick}>
        {inner}
      </button>
    );
  }
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
