"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "./providers";
import { Heading, Pill, Reveal, revealTransition, SectionLabel } from "./ui";

type Node = {
  year: string;
  side: "left" | "right"; // side of the card
  card: ReactNode;
  next?: boolean;
};

function Tag({ children, solid = false }: { children: ReactNode; solid?: boolean }) {
  return (
    <span
      className="inline-flex h-6 items-center rounded-full px-2.5 font-mono text-[9.5px] tracking-[0.16em]"
      style={{
        background: solid ? "var(--ink)" : "rgba(28,31,51,.06)",
        color: solid ? "#fff" : "var(--ink)",
      }}
    >
      {children}
    </span>
  );
}

function CardHead({ tag, date, solid }: { tag: string; date: string; solid?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Tag solid={solid}>{tag}</Tag>
      <span className="font-mono text-[10px] tracking-[0.12em] text-muted">{date}</span>
    </div>
  );
}

const NODES: Node[] = [
  {
    year: "2021",
    side: "left",
    card: (
      <>
        <CardHead tag="EDUCATION" date="2021 — 2023" />
        <h3 className="mt-5 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink">Intermediate (MPC)</h3>
        <p className="mt-1 text-[14px] text-muted">Sri Chaitanya Junior College · Kakinada</p>
        <p className="mt-4 text-[14px] text-text">
          Score <strong className="font-semibold text-ink">90.60%</strong>
        </p>
      </>
    ),
  },
  {
    year: "2023",
    side: "right",
    card: (
      <>
        <CardHead tag="EDUCATION" date="2023 — 2027" />
        <h3 className="mt-5 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink">B.Tech in Data Science</h3>
        <p className="mt-1 text-[14px] text-muted">Aditya College of Engineering and Technology · Surampalem</p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-[14px] text-text">
          <span>
            CGPA <strong className="font-semibold text-ink">9.07</strong>
          </span>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-ink px-3 text-[12px] font-medium text-white">
            <span aria-hidden>★</span> Department Topper
          </span>
        </div>
      </>
    ),
  },
  {
    year: "2026",
    side: "left",
    card: (
      <>
        <CardHead tag="EXPERIENCE" date="May — June 2026" solid />
        <h3 className="mt-5 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink">
          Full Stack Development Intern
        </h3>
        <p className="mt-1 text-[14px] text-muted">Technical Hub Pvt Ltd</p>
        <ul className="mt-4 space-y-1.5 text-[14px] text-text">
          {["Trained in Full Stack Development with React Native.", "Developed web and mobile applications."].map((b) => (
            <li key={b} className="flex gap-2.5">
              <span aria-hidden className="mt-[9px] size-1 shrink-0 rounded-full bg-ink" />
              {b}
            </li>
          ))}
        </ul>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {["React Native", "Full Stack", "Web", "Mobile"].map((t) => (
            <li key={t} className="rounded-full bg-ink/[0.06] px-2.5 py-1 text-[11px] text-ink">
              {t}
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    year: "Next",
    side: "right",
    next: true,
    card: (
      <>
        <p className="mono-label !text-[10px]">What&apos;s next</p>
        <h3 className="mt-3 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink">Your team?</h3>
        <p className="mt-2 text-[14px] text-text">Open to full-stack roles and ambitious products.</p>
        <div className="mt-5">
          <Pill scrollTo="#contact" glyph="right">
            Let&apos;s talk
          </Pill>
        </div>
      </>
    ),
  },
];

/** Fires when the element crosses ~60% of the viewport. */
const NODE_VIEWPORT = { once: true, margin: "0px 0px -40% 0px" } as const;

export function Experience() {
  const reduced = usePrefersReducedMotion();
  const lineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: lineRef, offset: ["start 60%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const listRef = useRef<HTMLOListElement>(null);
  const [lineBottom, setLineBottom] = useState(110);

  // the line ends at the last node's dot
  useEffect(() => {
    const list = listRef.current;
    const wrap = lineRef.current;
    if (!list || !wrap) return;
    const measure = () => {
      const dot = list.lastElementChild?.querySelector<HTMLElement>("[data-dot]");
      if (!dot) return;
      const w = wrap.getBoundingClientRect();
      const d = dot.getBoundingClientRect();
      setLineBottom(Math.max(0, w.bottom - (d.top + d.height / 2)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  return (
    <section id="experience" className="section-glow section-glow--strong relative pb-40 pt-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index="05" label="Experience" />
            <Heading sans="Education &" serif="experience." />
          </div>
          <Reveal delay={0.15}>
            <p className="max-w-[260px] text-[12px] leading-relaxed text-muted sm:text-right">
              From Kakinada to Surampalem to building real apps — one path, scroll to follow it.
            </p>
          </Reveal>
        </div>

        <div ref={lineRef} className="relative mt-20">
          {/* centre line (left edge on small screens) */}
          <div
            aria-hidden
            style={{ bottom: lineBottom }}
            className="absolute left-[6.25px] top-0 w-[1.5px] bg-ink/10 lg:left-1/2 lg:-translate-x-1/2"
          />
          <motion.div
            aria-hidden
            className="absolute left-[6.25px] top-0 w-[1.5px] origin-top bg-ink lg:left-1/2 lg:-translate-x-1/2"
            style={{ bottom: lineBottom, scaleY: reduced ? 1 : scaleY }}
          />

          <ol ref={listRef} className="relative space-y-24 lg:space-y-28">
            {NODES.map((node) => (
              <TimelineNode key={node.year} node={node} reduced={reduced} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function TimelineNode({ node, reduced }: { node: Node; reduced: boolean }) {
  const cardLeft = node.side === "left";
  const yearHidden = { opacity: 0, scale: 0.85, filter: "blur(10px)" };
  const cardHidden = { opacity: 0, x: cardLeft ? -48 : 48, filter: "blur(10px)" };

  const year = node.next ? (
    <span className="serif-accent block !text-[64px] leading-none">Next</span>
  ) : (
    <span className="block font-bold leading-none tracking-[-0.04em] text-[#2a2d45]" style={{ fontSize: "clamp(56px, 5.6vw, 80px)" }}>
      {node.year}
    </span>
  );

  return (
    <li className="relative grid grid-cols-1 items-center pl-10 lg:grid-cols-2 lg:pl-0">
      {/* dot */}
      <span
        aria-hidden
        data-dot
        className="absolute left-0 top-[34px] size-[14px] rounded-full bg-ink ring-[5px] ring-[var(--bg)] lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2"
      />

      {/* year */}
      <motion.div
        className={`mb-5 lg:mb-0 lg:row-start-1 ${
          cardLeft ? "lg:col-start-2 lg:pl-[38px] lg:text-left" : "lg:col-start-1 lg:pr-[38px] lg:text-right"
        }`}
        style={{ transformOrigin: cardLeft ? "left center" : "right center" }}
        initial={yearHidden}
        whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        viewport={NODE_VIEWPORT}
        transition={revealTransition(reduced)}
      >
        {year}
      </motion.div>

      {/* card */}
      <motion.div
        className={`lg:row-start-1 ${cardLeft ? "lg:col-start-1 lg:pr-[6%]" : "lg:col-start-2 lg:pl-[6%]"} ${
          cardLeft ? "lg:flex lg:justify-end" : ""
        }`}
        initial={cardHidden}
        whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
        viewport={NODE_VIEWPORT}
        transition={revealTransition(reduced, 0.12)}
      >
        <div
          className={`w-full rounded-[22px] p-7 lg:max-w-[88%] ${node.next ? "border border-dashed border-ink/25" : "glass"}`}
          style={node.next ? { background: "transparent" } : { background: "rgba(255,255,255,.6)" }}
        >
          {node.card}
        </div>
      </motion.div>
    </li>
  );
}
