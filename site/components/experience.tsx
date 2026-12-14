"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ExperienceItem, Portfolio } from "@/lib/content";
import { useContent, useSectionNumber } from "./content";
import { useMediaQuery, usePrefersReducedMotion, useScrollProgress } from "./providers";
import { Heading, litHandlers, Pill, Reveal, revealTransition, SectionLabel } from "./ui";

type Node = {
  year: string;
  side: "left" | "right"; // side of the card
  card: ReactNode;
  next?: boolean;
};

function Tag({ children, solid = false }: { children: ReactNode; solid?: boolean }) {
  return (
    <span
      className="inline-flex h-7 items-center rounded-full px-3 font-mono text-[11px] tracking-[0.16em]"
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
      <span className="font-mono text-[12px] tracking-[0.12em] text-muted">{date}</span>
    </div>
  );
}

function ItemCard({ item }: { item: ExperienceItem }) {
  return (
    <>
      <CardHead tag={item.tag} date={item.dates} solid={item.highlight} />
      <h3 className="mt-5 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink max-sm:text-[24px]">{item.title}</h3>
      {item.org && <p className="mt-1 text-[16px] text-muted">{item.org}</p>}
      {(item.stats.length > 0 || item.badge) && (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-[16px] text-text">
          {item.stats.map((s) => (
            <span key={s.label}>
              {s.label} <strong className="font-semibold text-ink">{s.value}</strong>
            </span>
          ))}
          {item.badge && (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[13.5px] font-medium text-white">
              <span aria-hidden>★</span> {item.badge}
            </span>
          )}
        </div>
      )}
      {item.bullets.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-[16px] text-text">
          {item.bullets.map((b) => (
            <li key={b} className="flex gap-2.5">
              <span aria-hidden className="mt-[11px] size-1 shrink-0 rounded-full bg-ink" />
              {b}
            </li>
          ))}
        </ul>
      )}
      {item.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <li key={t} className="rounded-full bg-ink/[0.06] px-3 py-1 text-[12.5px] text-ink">
              {t}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function NextCard({ next }: { next: NonNullable<Portfolio["experience"]["next"]> }) {
  return (
    <>
      <p className="mono-label">{next.label}</p>
      <h3 className="mt-3 text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink max-sm:text-[24px]">{next.title}</h3>
      {next.text && <p className="mt-2 text-[16px] text-text">{next.text}</p>}
      <div className="mt-5">
        <Pill scrollTo="#contact" glyph="right">
          {next.cta}
        </Pill>
      </div>
    </>
  );
}

/** Timeline nodes alternate sides, with the optional "what's next" card last. */
function buildNodes({ items, next }: Portfolio["experience"]): Node[] {
  const nodes: Node[] = items.map((item) => ({ year: item.year, side: "left", card: <ItemCard item={item} /> }));
  if (next) nodes.push({ year: "Next", side: "left", next: true, card: <NextCard next={next} /> });
  return nodes.map((n, i) => ({ ...n, side: i % 2 === 0 ? "left" : "right" }));
}

/** Fires when the element crosses ~60% of the viewport. */
const NODE_VIEWPORT = { once: true, margin: "0px 0px -40% 0px" } as const;

export function Experience() {
  const { experience } = useContent();
  if (experience.items.length === 0 && !experience.next) return null;
  return <ExperienceSection />;
}

function ExperienceSection() {
  const { experience } = useContent();
  const nodes = buildNodes(experience);
  const reduced = usePrefersReducedMotion();
  const lineRef = useRef<HTMLDivElement>(null);
  const scrollYProgress = useScrollProgress(lineRef, [0, 0.6], [1, 0.6]);
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const listRef = useRef<HTMLOListElement>(null);
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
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
    <section id="experience" className="section-glow section-glow--strong relative pb-16 pt-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index={useSectionNumber("experience")} label="Experience" />
            <Heading sans={experience.heading.sans} serif={experience.heading.serif} />
          </div>
          {experience.intro && (
            <Reveal delay={0.15}>
              <p className="max-w-[300px] text-[15px] leading-relaxed text-muted sm:text-right">{experience.intro}</p>
            </Reveal>
          )}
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
            {nodes.map((node, i) => (
              <TimelineNode key={i} node={node} reduced={reduced} drift={isDesktop && !reduced} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function TimelineNode({ node, reduced, drift }: { node: Node; reduced: boolean; drift: boolean }) {
  const cardLeft = node.side === "left";
  // years and cards drift against each other as the node passes (spec: "cards and years drift with scroll")
  const liRef = useRef<HTMLLIElement>(null);
  const scrollYProgress = useScrollProgress(liRef, [0, 1], [1, 0]);
  const yearY = useTransform(scrollYProgress, [0, 1], drift ? [44, -44] : [0, 0]);
  const cardY = useTransform(scrollYProgress, [0, 1], drift ? [-16, 16] : [0, 0]);
  const yearHidden = { opacity: 0, scale: 0.85, filter: "blur(10px)" };
  const cardHidden = { opacity: 0, x: cardLeft ? -48 : 48, filter: "blur(10px)" };

  const year = node.next ? (
    <span className="serif-accent block !text-[72px] leading-none">Next</span>
  ) : (
    <span className="block font-bold leading-none tracking-[-0.04em] text-[#2a2d45]" style={{ fontSize: "clamp(60px, 6.2vw, 92px)" }}>
      {node.year}
    </span>
  );

  return (
    <li ref={liRef} className="relative grid grid-cols-1 items-center pl-10 lg:grid-cols-2 lg:pl-0">
      {/* dot */}
      <span
        aria-hidden
        data-dot
        className="absolute left-0 top-[34px] size-[14px] rounded-full bg-ink shadow-[0_0_0_4px_rgba(28,31,51,.08)] lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2"
      />

      {/* year */}
      <motion.div
        className={`mb-5 lg:mb-0 lg:row-start-1 ${
          cardLeft ? "lg:col-start-2 lg:pl-[38px] lg:text-left" : "lg:col-start-1 lg:pr-[38px] lg:text-right"
        }`}
        style={{ y: yearY, transformOrigin: cardLeft ? "left center" : "right center" }}
        initial={yearHidden}
        whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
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
        style={{ y: cardY }}
        initial={cardHidden}
        whileInView={{ opacity: 1, x: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
        viewport={NODE_VIEWPORT}
        transition={revealTransition(reduced, 0.12)}
      >
        <div
          {...(node.next ? {} : litHandlers())}
          className={`relative w-full rounded-[22px] p-7 lg:max-w-[88%] ${node.next ? "border border-dashed border-ink/25" : "glass lit"}`}
          style={node.next ? { background: "transparent" } : { background: "rgba(255,255,255,.6)" }}
        >
          {node.card}
        </div>
      </motion.div>
    </li>
  );
}
