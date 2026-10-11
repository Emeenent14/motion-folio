"use client";

import { motion, type Variants } from "framer-motion";
import { site } from "@/lib/site";
import { usePrefersReducedMotion } from "./providers";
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
  const line1 = "Let's build";
  return (
    <section id="contact" className="section-glow relative pb-10 pt-32">
      <div className="container-x">
        <SectionLabel index="07" label="Contact" />
        <h2
          className="mt-8 font-bold"
          style={{ fontSize: "clamp(48px, 9.5vw, 150px)", letterSpacing: "-0.05em", lineHeight: 0.95 }}
        >
          <span className="sr-only">Let&apos;s build something together.</span>
          <MaskedLine text={line1} color="var(--ink)" startDelay={0} />
          <MaskedLine
            text="something together."
            color="var(--ghost)"
            lastCharColor="var(--ink)"
            startDelay={0.2 + line1.replace(/ /g, "").length * CHAR_STAGGER}
          />
        </h2>

        <Reveal delay={0.3} className="mt-14 flex flex-wrap items-center gap-2.5">
          <Pill href={`mailto:${site.email}`} glyph="up-right">
            {site.email}
          </Pill>
          <Pill variant="ghost" href={site.github} external glyph="up-right">
            GitHub
          </Pill>
          <Pill variant="ghost" href={site.linkedin} external glyph="up-right">
            LinkedIn
          </Pill>
          <Pill variant="ghost" href={site.resume} download="Lohitha-Damisetti-Resume.pdf" glyph="down">
            Résumé
          </Pill>
        </Reveal>

        <footer className="mt-32 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
          <p className="mono-label !text-[10px]">© 2026 Lohitha Damisetti</p>
          <p className="mono-label !text-[10px]">From the database to the last pixel</p>
        </footer>
      </div>
    </section>
  );
}
