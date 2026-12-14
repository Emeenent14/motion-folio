"use client";

import { useContent, useSectionNumber } from "./content";
import { IdCard } from "./id-card";
import { Heading, Pill, Reveal, SectionLabel } from "./ui";

export function About() {
  const { about, links, profile } = useContent();
  return (
    <section id="about" className="section-glow relative pb-28 pt-40 max-lg:pt-32">
      <div className="container-x about-grid">
        {/* text */}
        <div className="about-text lg:pt-6">
          <SectionLabel index={useSectionNumber("about")} label="About" />
          <Heading sans={about.heading.sans} serif={about.heading.serif} />
          <Reveal delay={0.1}>
            <p className="mt-7 max-w-[580px] text-[19px] leading-[1.6] text-text max-sm:text-[17px]">{about.lead}</p>
          </Reveal>
          {about.secondary && (
            <Reveal delay={0.18}>
              <p className="mt-4 max-w-[560px] text-[16px] text-muted">{about.secondary}</p>
            </Reveal>
          )}
          <Reveal delay={0.26} className="mt-7 flex flex-wrap gap-2.5">
            {links.resume && (
              <Pill href={links.resume} download={links.resumeFileName ?? true} glyph="down">
                Résumé
              </Pill>
            )}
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
            {about.facts.map(({ label, value }, i) => (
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
              &ldquo;{profile.motto}&rdquo;
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
