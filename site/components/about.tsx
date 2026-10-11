import { site } from "@/lib/site";
import { IdCard } from "./id-card";
import { Heading, Pill, Reveal, SectionLabel } from "./ui";

const FACTS = [
  ["Based in", "Surampalem, India"],
  ["Studying", "B.Tech, Data Science"],
  ["Batch", "2023 – 2027"],
  ["Interned at", "Technical Hub · 2026"],
  ["Focus", "Full stack · AI · Web"],
] as const;

export function About() {
  return (
    <section id="about" className="section-glow relative pb-28 pt-40 max-lg:pt-32">
      <div className="container-x about-grid">
        {/* text */}
        <div className="about-text lg:pt-6">
          <SectionLabel index="01" label="About" />
          <Heading sans="Hi, I'm" serif="Lohitha." />
          <Reveal delay={0.1}>
            <p className="mt-7 max-w-[580px] text-[19px] leading-[1.6] text-text max-sm:text-[17px]">
              Motivated Full Stack Developer skilled in building scalable applications with React, Node.js, and
              modern backend technologies. Strong in API development, system design, and problem solving.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <p className="mt-4 max-w-[560px] text-[16px] text-muted">
              I work across frontend, backend, AI, APIs, databases, and creative web development.
            </p>
          </Reveal>
          <Reveal delay={0.26} className="mt-7 flex flex-wrap gap-2.5">
            <Pill href={site.resume} download="Lohitha-Damisetti-Resume.pdf" glyph="down">
              Résumé
            </Pill>
            <Pill variant="ghost" href={site.github} external glyph="up-right">
              GitHub
            </Pill>
            <Pill variant="ghost" href={site.linkedin} external glyph="up-right">
              LinkedIn
            </Pill>
          </Reveal>
        </div>

        {/* ID card */}
        <div className="about-card flex justify-center">
          <IdCard />
        </div>

        {/* quick facts */}
        <div className="about-facts xl:pt-6">
          <Reveal>
            <p className="mono-label">Quick Facts</p>
          </Reveal>
          <dl className="mt-4">
            {FACTS.map(([label, value], i) => (
              <Reveal
                key={label}
                delay={0.06 * i}
                className="flex h-[58px] items-center justify-between gap-4 border-b border-hairline first:border-t"
              >
                <dt className="text-[15px] text-muted">{label}</dt>
                <dd className="text-right text-[15px] font-medium text-ink">{value}</dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={0.35}>
            <p className="serif-accent mt-6 text-right !text-[26px] leading-snug">
              &ldquo;From the database to the last pixel.&rdquo;
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
