"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { useContent, useSectionNumber } from "./content";
import { usePrefersReducedMotion, useScrollProgress } from "./providers";
import { Heading, Reveal, REVEAL_VIEWPORT, revealTransition, SectionLabel } from "./ui";

export function Certifications() {
  const { certifications } = useContent();
  if (certifications.items.length === 0) return null;
  return <CertificationsSection />;
}

function CertificationsSection() {
  const { certifications } = useContent();
  const CERTS = certifications.items;
  const reduced = usePrefersReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const prev = useRef<number | null>(null);

  // One shared bar. Its top and bottom edges are separate springs: the leading
  // edge is stiffer, so the bar stretches across both rows before settling.
  const top = useMotionValue(0);
  const bottom = useMotionValue(0);
  const height = useTransform(() => bottom.get() - top.get());
  const opacity = useMotionValue(0);

  // the sticky column tracks reading position through the list
  const scrollYProgress = useScrollProgress(listRef, [0, 0.75], [1, 0.55]);
  const [reading, setReading] = useState(1);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const n = Math.min(CERTS.length, Math.max(1, Math.ceil(p * CERTS.length)));
    setReading((r) => (r === n ? r : n));
  });

  const moveTo = (i: number) => {
    const list = listRef.current;
    const row = list?.children[i] as HTMLElement | undefined;
    if (!row) return;
    const t = row.offsetTop;
    const b = t + row.offsetHeight;
    const from = prev.current;
    if (from === null || reduced) {
      top.jump(t);
      bottom.jump(b);
      animate(opacity, 1, { duration: 0.2 });
    } else {
      const down = i > from;
      const fast = { type: "spring" as const, stiffness: 700, damping: 50 };
      const slow = { type: "spring" as const, stiffness: 260, damping: 30 };
      animate(top, t, down ? slow : fast);
      animate(bottom, b, down ? fast : slow);
      animate(opacity, 1, { duration: 0.15 });
    }
    prev.current = i;
    setActive(i);
  };

  const leave = () => {
    animate(opacity, 0, { duration: 0.25 });
    prev.current = null;
    setActive(null);
  };

  return (
    <section id="certifications" className="section-glow relative py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[40%_52%] lg:justify-between lg:gap-0">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionLabel index={useSectionNumber("certifications")} label="Certifications" />
          <Heading sans={certifications.heading.sans} serif={certifications.heading.serif} stacked />
          {certifications.intro && (
            <Reveal delay={0.15}>
              <p className="mt-5 max-w-[340px] text-[16px] leading-relaxed text-muted">{certifications.intro}</p>
            </Reveal>
          )}
          <Reveal delay={0.22} className="mt-8 hidden max-w-[260px] lg:block">
            <p className="font-mono text-[13px] tracking-[0.12em] text-ink" aria-hidden>
              <span className="inline-block w-[2ch] tabular-nums">{String(reading).padStart(2, "0")}</span>
              <span className="text-muted"> / {String(CERTS.length).padStart(2, "0")}</span>
            </p>
            <div aria-hidden className="mt-3 h-px w-full bg-ink/10">
              <motion.div className="h-full origin-left bg-ink" style={{ scaleX: scrollYProgress }} />
            </div>
          </Reveal>
        </div>

        <div className="relative" onMouseLeave={leave}>
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -inset-x-4 rounded-[4px] bg-ink"
            style={{ top, height, opacity, boxShadow: "inset 3px 0 0 #0b0d1c" }}
          />
          <motion.ol
            ref={listRef}
            className="relative"
            initial="hidden"
            whileInView="shown"
            viewport={REVEAL_VIEWPORT}
            transition={{ staggerChildren: 0.06 }}
          >
            {CERTS.map(({ title, issuer, href }, i) => {
              const on = active === i;
              return (
                <motion.li
                  key={title}
                  variants={{
                    hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
                    shown: {
                      opacity: 1,
                      y: 0,
                      filter: "blur(0px)",
                      transition: revealTransition(reduced, 0, 0.8),
                      transitionEnd: { filter: "none" },
                    },
                  }}
                  onMouseEnter={() => moveTo(i)}
                  onFocus={() => moveTo(i)}
                  onBlur={leave}
                  tabIndex={0}
                  className="relative flex min-h-[88px] items-center gap-5 border-b border-hairline py-3.5 outline-none first:border-t"
                >
                  <span
                    className="w-7 shrink-0 font-mono text-[12px] transition-colors duration-200"
                    style={{ color: on ? "rgba(255,255,255,.6)" : "var(--muted)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className="block text-[20px] font-medium leading-snug transition-colors duration-200 max-sm:text-[18px]"
                      style={{ color: on ? "#fff" : "var(--ink)" }}
                    >
                      {href ? (
                        // the link's hit area covers the whole row
                        <a href={href} target="_blank" rel="noreferrer" className="after:absolute after:inset-0">
                          {title}
                        </a>
                      ) : (
                        title
                      )}
                    </span>
                    <span
                      className="mt-0.5 block text-[14px] transition-colors duration-200"
                      style={{ color: on ? "rgba(255,255,255,.62)" : "var(--muted)" }}
                    >
                      {issuer}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="text-[18px] text-white transition-[opacity,transform] duration-300"
                    style={{
                      opacity: on ? 1 : 0,
                      transform: on ? "none" : "translate(-4px, 4px)",
                      transitionTimingFunction: "var(--ease-out-expo)",
                    }}
                  >
                    ↗
                  </span>
                </motion.li>
              );
            })}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}
