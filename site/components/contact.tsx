"use client";

import { motion, useTransform, type MotionStyle, type Variants } from "framer-motion";
import { useRef } from "react";
import { DARK_EDGES } from "./backdrop";
import { useContent, useSectionNumber } from "./content";
import { useMediaQuery, usePrefersReducedMotion, useScrollProgress } from "./providers";
import { Pill, Reveal, REVEAL_VIEWPORT, revealTransition, SectionLabel } from "./ui";

const CHAR_STAGGER = 0.022;

/** Per-letter reveal: each word is a mask, each letter rises through it. */
function MaskedLine({
  text,
  color,
  startDelay,
  lastCharColor,
}: {
  text: string;
  color: string;
  startDelay: number;
  lastCharColor?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const words = text.split(" ");
  const letter: Variants = {
    hidden: { y: "100%", opacity: 0, filter: "blur(6px)" },
    shown: (i: number) => ({
      y: "0%",
      opacity: 1,
      filter: "blur(0px)",
      transition: revealTransition(reduced, startDelay + i * CHAR_STAGGER),
      transitionEnd: { filter: "none" },
    }),
  };

  let charIndex = 0;
  const total = text.replace(/ /g, "").length;
  return (
    <motion.span className="block" aria-hidden initial="hidden" whileInView="shown" viewport={REVEAL_VIEWPORT} style={{ color }}>
      {words.map((word, wi) => (
        <span key={wi} className="inline-block overflow-hidden pb-[0.1em] align-top" style={{ marginRight: wi < words.length - 1 ? "0.24em" : 0 }}>
          {[...word].map((ch, ci) => {
            const i = charIndex++;
            const isLast = i === total - 1;
            return (
              <motion.span
                key={ci}
                className="inline-block"
                custom={i}
                variants={letter}
                style={isLast && lastCharColor ? { color: lastCharColor } : undefined}
              >
                {ch}
              </motion.span>
            );
          })}
        </span>
      ))}
    </motion.span>
  );
}

export function Contact() {
  const { contact, links, profile, meta } = useContent();
  const line1 = contact.line1;
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  // overlaps the end of the pinned achievements stage as it fades out
  const hasAchievements = useContent().achievements.items.length > 0;
  const overlap = isDesktop && !reduced && hasAchievements;

  // same scroll window as the dark backdrop layer, so text inverts in step with it
  const t = useScrollProgress(ref, DARK_EDGES.start, DARK_EDGES.end);
  const ink = useTransform(t, [0, 1], ["#1c1f33", "#f3f0e6"]);
  const ghost = useTransform(t, [0, 1], ["#b9b7b0", "#4a4e66"]);
  const muted = useTransform(t, [0, 1], ["#8c8e9b", "#8d90a6"]);
  const hairline = useTransform(t, [0, 1], ["rgba(28,31,51,0.1)", "rgba(255,255,255,0.12)"]);
  const pillFg = useTransform(t, [0, 1], ["#ffffff", "#15182a"]);
  const ghostBg = useTransform(t, [0, 1], ["rgba(255,255,255,0.55)", "rgba(255,255,255,0.06)"]);
  const ghostHover = useTransform(t, [0, 1], ["rgba(255,255,255,1)", "rgba(255,255,255,0.14)"]);

  return (
    <motion.section
      id="contact"
      ref={ref}
      className={`relative z-10 flex min-h-screen flex-col pb-10 pt-32 ${overlap ? "-mt-[20vh]" : ""}`}
      style={
        {
          "--c-ink": ink,
          "--c-ghost": ghost,
          "--muted": muted,
          "--hairline": hairline,
          "--pill-bg": ink,
          "--pill-fg": pillFg,
          "--pill-ghost-bg": ghostBg,
          "--pill-ghost-border": hairline,
          "--pill-ghost-fg": ink,
          "--pill-ghost-hover": ghostHover,
        } as unknown as MotionStyle
      }
    >
      <div className="container-x flex flex-1 flex-col">
        <SectionLabel index={useSectionNumber("contact")} label="Contact" />
        <h2
          className="mt-8 font-bold"
          style={{ fontSize: "clamp(52px, 9.4vw, 150px)", letterSpacing: "-0.05em", lineHeight: 0.95 }}
        >
          <span className="sr-only">{`${contact.line1} ${contact.line2}`}</span>
          <MaskedLine text={line1} color="var(--c-ink)" startDelay={0} />
          <MaskedLine
            text={contact.line2}
            color="var(--c-ghost)"
            lastCharColor="var(--c-ink)"
            startDelay={0.2 + line1.replace(/ /g, "").length * CHAR_STAGGER}
          />
        </h2>

        <Reveal delay={0.3} className="mt-14 flex flex-wrap items-center gap-2.5">
          <Pill href={`mailto:${links.email}`} glyph="up-right" magnetic>
            {links.email}
          </Pill>
          {links.github && (
            <Pill variant="ghost" href={links.github} external glyph="up-right">
              GitHub
            </Pill>
          )}
          {links.linkedin && (
            <Pill variant="ghost" href={links.linkedin} external glyph="up-right">
              LinkedIn
            </Pill>
          )}
          {links.resume && (
            <Pill variant="ghost" href={links.resume} download={links.resumeFileName ?? true} glyph="down">
              Résumé
            </Pill>
          )}
        </Reveal>

        <footer className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 max-sm:mt-24">
          <p className="mono-label !text-[11px]">
            © {meta.year} {profile.name}
          </p>
          <p className="mono-label !text-[11px]">{profile.motto.replace(/[.!]$/, "")}</p>
        </footer>
      </div>
    </motion.section>
  );
}
