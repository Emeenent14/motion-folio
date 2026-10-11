"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { Character } from "./character";
import { usePrefersReducedMotion, useSite } from "./providers";
import { EASE_OUT_EXPO, Pill, revealTransition } from "./ui";

function HeroMedia() {
  const { heroPlaying } = useSite();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const useVideo = Boolean(site.heroVideo) && !failed;

  // An error can fire before hydration, so check the element state too.
  useEffect(() => {
    const v = videoRef.current;
    if (v && (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE)) setFailed(true);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (heroPlaying) v.play().catch(() => {});
    else v.pause();
  }, [heroPlaying, useVideo]);

  if (useVideo) {
    return (
      <video
        ref={videoRef}
        src={site.heroVideo ?? undefined}
        poster={site.heroPoster ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onError={() => setFailed(true)}
        aria-label="Lohitha introducing herself"
        className="h-full w-auto max-w-none object-contain mix-blend-multiply"
      />
    );
  }
  return <Character paused={!heroPlaying} className="h-full w-auto" />;
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // ghost word drifts up slower than the page
  const ghostY = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "28%"]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 40, filter: "blur(10px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: revealTransition(reduced, delay, 1),
  });

  return (
    <section
      id="hero"
      ref={ref}
      aria-label="Introduction"
      className="relative h-[100svh] min-h-[620px] overflow-hidden"
    >
      {/* giant ghost word */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-[-2vw] top-[14vh] z-0 select-none whitespace-nowrap font-extrabold uppercase leading-[0.8] max-sm:top-[8vh]"
        style={{
          y: ghostY,
          fontSize: "25.5vw",
          letterSpacing: "-0.04em",
          color: "rgba(28,31,51,.065)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
      >
        LOHITHA
      </motion.div>

      {/* character */}
      <motion.div
        className="absolute bottom-[12vh] left-[54%] z-10 h-[68vh] -translate-x-1/2 max-sm:bottom-auto max-sm:left-1/2 max-sm:top-[8svh] max-sm:h-[46svh]"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={revealTransition(reduced, 0.15, 1)}
      >
        <HeroMedia />
      </motion.div>

      {/* bottom-left text */}
      <div className="absolute bottom-[14vh] left-[6vw] z-20 max-sm:bottom-[22svh] max-sm:left-4 max-sm:right-4">
        <motion.p className="mono-label !text-[#7b809b]" {...rise(0.35)}>
          Lohitha Damisetti
        </motion.p>
        <h1
          className="mt-3 font-bold text-ink-2 max-sm:!text-[15vw]"
          style={{
            fontSize: "clamp(48px, 7vw, 110px)",
            letterSpacing: "-0.045em",
            lineHeight: 0.95,
          }}
        >
          <motion.span className="block" {...rise(0.45)}>
            Full Stack
          </motion.span>
          <motion.span className="block" {...rise(0.55)}>
            Developer<span className="text-[0.6em] text-muted">.</span>
          </motion.span>
        </h1>
        <motion.p className="mt-4 text-[14px] text-muted" {...rise(0.65)}>
          Creative developer · AI &amp; web technology
        </motion.p>
      </div>

      {/* bottom-right CTAs */}
      <motion.div
        className="absolute bottom-[18vh] right-[5vw] z-20 flex flex-col items-end gap-2.5 max-sm:bottom-[6svh] max-sm:left-4 max-sm:right-4 max-sm:items-stretch"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={revealTransition(reduced, 0.85)}
      >
        <Pill scrollTo="#work" glyph="right" className="max-sm:justify-center">
          Explore work
        </Pill>
        <div className="flex gap-2.5 max-sm:[&>*]:flex-1 max-sm:[&>*]:justify-center">
          <Pill variant="ghost" scrollTo="#contact">
            Let&apos;s talk
          </Pill>
          <Pill variant="ghost" href={site.resume} download="Lohitha-Damisetti-Resume.pdf" glyph="down">
            Resume
          </Pill>
        </div>
      </motion.div>
    </section>
  );
}
