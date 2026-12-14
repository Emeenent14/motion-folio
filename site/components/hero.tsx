"use client";

import { motion, useMotionTemplate, useSpring, useTransform } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { Character } from "./character";
import { useContent } from "./content";
import { useNearViewport, usePrefersReducedMotion, useSite, useScrollProgress } from "./providers";
import { EASE_OUT_EXPO, Pill, revealTransition } from "./ui";
import type { MotionValue } from "framer-motion";

// three.js only loads in the browser, after the page is interactive
const Avatar3D = dynamic(() => import("./avatar-3d"), { ssr: false });

let webglCache: boolean | null = null;
function hasWebGL() {
  if (webglCache === null) {
    try {
      const c = document.createElement("canvas");
      webglCache = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglCache = false;
    }
  }
  return webglCache;
}
const noopSubscribe = () => () => {};
/** "pending" during SSR/hydration, then "3d" or "svg" for this browser. */
function useAvatarMode(): "pending" | "3d" | "svg" {
  return useSyncExternalStore(
    noopSubscribe,
    () => (hasWebGL() ? "3d" : "svg"),
    () => "pending",
  );
}

function HeroMedia({
  active,
  gazeX,
  gazeY,
  wave,
  still,
}: {
  active: boolean;
  gazeX: MotionValue<number>;
  gazeY: MotionValue<number>;
  wave: RefObject<number>;
  still: boolean;
}) {
  const mode = useAvatarMode();
  const { media, profile } = useContent();
  const { heroPlaying } = useSite();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const useVideo = Boolean(media.heroVideo) && !failed;
  const playing = heroPlaying && active;

  // An error can fire before hydration, so check the element state too.
  useEffect(() => {
    const v = videoRef.current;
    if (v && (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE)) setFailed(true);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing, useVideo]);

  if (useVideo) {
    return (
      <video
        ref={videoRef}
        src={media.heroVideo ?? undefined}
        poster={media.heroPoster ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onError={() => setFailed(true)}
        aria-label={`${profile.firstName} introducing themselves`}
        className="h-full w-auto max-w-none object-contain mix-blend-multiply"
      />
    );
  }
  if (mode === "pending") return null;
  if (mode === "3d") {
    return <Avatar3D pointer={{ x: gazeX, y: gazeY }} paused={!playing} still={still} wave={wave} />;
  }
  return (
    <div className="flex h-full justify-center">
      <Character paused={!playing} gazeX={gazeX} gazeY={gazeY} className="h-full w-auto" />
    </div>
  );
}

export function Hero() {
  const { profile, links } = useContent();
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const near = useNearViewport(ref, "0px");
  const scrollYProgress = useScrollProgress(ref, [0, 0], [1, 0]);

  // ---- pointer: one -1…1 value per axis, smoothed; mouse only ----
  const px = useSpring(0, { stiffness: 70, damping: 18 });
  const py = useSpring(0, { stiffness: 70, damping: 18 });
  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onPointerLeave = () => {
    px.set(0);
    py.set(0);
  };

  // she waves shortly after load, and again when the pointer comes back (at most every 8s)
  const wave = useRef(0);
  const lastWave = useRef(-Infinity);
  const triggerWave = () => {
    const now = performance.now();
    if (now - lastWave.current < 8000) return;
    lastWave.current = now;
    wave.current += 1;
  };
  useEffect(() => {
    if (reduced) return;
    const id = window.setTimeout(triggerWave, 1700);
    return () => window.clearTimeout(id);
  }, [reduced]);
  const onPointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") triggerWave();
  };

  // depth: the far ghost word drifts most, the text barely moves
  const ghostX = useTransform(px, (v) => v * -14);
  const ghostPY = useTransform(py, (v) => v * -8);
  const textX = useTransform(px, (v) => v * 3);

  // glow that follows the pointer
  const glowX = useTransform(px, (v) => `${50 + v * 30}%`);
  const glowY = useTransform(py, (v) => `${45 + v * 25}%`);
  const glow = useMotionTemplate`radial-gradient(520px circle at ${glowX} ${glowY}, rgba(243,236,196,.85), rgba(243,236,196,0) 70%)`;

  // ---- scroll exit: the planes separate as the hero leaves ----
  const still = reduced;
  const ghostY = useTransform(scrollYProgress, [0, 1], ["0%", still ? "0%" : "28%"]);
  const charScale = useTransform(scrollYProgress, [0, 1], [1, still ? 1 : 0.88]);
  const charOpacity = useTransform(scrollYProgress, [0, 0.9], [1, still ? 1 : 0.35]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : -160]);
  const ctaOpacity = useTransform(scrollYProgress, [0, 0.35], [1, still ? 1 : 0]);
  const ctaY = useTransform(scrollYProgress, [0, 0.35], [0, still ? 0 : -40]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 40, filter: "blur(10px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } },
    transition: revealTransition(reduced, delay, 1),
  });

  return (
    <section
      id="hero"
      ref={ref}
      aria-label="Introduction"
      onPointerMove={onPointerMove}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="relative h-[100svh] min-h-[620px] overflow-hidden"
    >
      {/* pointer glow */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-0" style={{ background: glow }} />

      {/* giant ghost word (starts barely visible, not invisible: it is the LCP element) */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-[-2vw] top-[14vh] z-0 select-none whitespace-nowrap font-extrabold uppercase leading-[0.8] max-sm:top-[8vh]"
        style={{
          x: ghostX,
          y: ghostY,
          // 25.5vw fits a 7-letter word; longer words shrink so they stay on screen
          fontSize: `${Math.min(25.5, 180 / Math.max(profile.heroWord.length, 1))}vw`,
          letterSpacing: "-0.04em",
          color: "rgba(28,31,51,.065)",
        }}
        initial={{ opacity: 0.02 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduced ? 0 : 0.8, ease: EASE_OUT_EXPO }}
      >
        <motion.span className="block" style={{ y: ghostPY }}>
          {profile.heroWord}
        </motion.span>
      </motion.div>

      {/* character stage: wide enough for her to walk toward the cursor.
          scroll exit (outer) → entrance (inner); the 3D figure moves itself */}
      <motion.div
        className="pointer-events-none absolute bottom-[6vh] left-[54%] z-10 h-[80vh] w-[min(72vw,1100px)] -translate-x-1/2 max-sm:bottom-auto max-sm:left-1/2 max-sm:top-[6svh] max-sm:h-[50svh] max-sm:w-full"
        style={{ scale: charScale, opacity: charOpacity, transformOrigin: "50% 100%" }}
      >
        <motion.div
          className="h-full"
          initial={{ opacity: 0, y: 30, scale: 0.96, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
          transition={revealTransition(reduced, 0.15, 1.2)}
        >
          <HeroMedia active={near} gazeX={px} gazeY={py} wave={wave} still={reduced} />
        </motion.div>
      </motion.div>

      {/* bottom-left text */}
      <motion.div
        className="absolute bottom-[14vh] left-[6vw] z-20 max-sm:bottom-[22svh] max-sm:left-4 max-sm:right-4"
        style={{ x: textX, y: textY }}
      >
        <motion.p className="mono-label !text-[13px] !text-[#7b809b]" {...rise(0.35)}>
          {profile.name}
        </motion.p>
        <h1
          className="mt-3 font-bold text-ink-2 max-sm:!text-[15vw]"
          style={{
            fontSize: "clamp(52px, 7.6vw, 124px)",
            letterSpacing: "-0.045em",
            lineHeight: 0.95,
          }}
        >
          <motion.span className="block" {...rise(0.45)}>
            {profile.roleLines[0]}
          </motion.span>
          <motion.span className="block" {...rise(0.55)}>
            {profile.roleLines[1]}
            <span className="text-[0.6em] text-muted">.</span>
          </motion.span>
        </h1>
        <motion.p className="mt-4 text-[17px] text-muted max-sm:text-[15px]" {...rise(0.65)}>
          {profile.tagline}
        </motion.p>
      </motion.div>

      {/* bottom-right CTAs */}
      <motion.div
        className="absolute bottom-[18vh] right-[5vw] z-20 max-sm:bottom-[6svh] max-sm:left-4 max-sm:right-4"
        style={{ opacity: ctaOpacity, y: ctaY }}
      >
        <motion.div
          className="flex flex-col items-end gap-2.5 max-sm:items-stretch"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={revealTransition(reduced, 0.85)}
        >
          <Pill scrollTo="#work" glyph="right" magnetic className="max-sm:justify-center">
            Explore work
          </Pill>
          <div className="flex gap-2.5 max-sm:[&>*]:flex-1 max-sm:[&>*]:justify-center">
            <Pill variant="ghost" scrollTo="#contact">
              Let&apos;s talk
            </Pill>
            {links.resume && (
              <Pill variant="ghost" href={links.resume} download={links.resumeFileName ?? true} glyph="down">
                Resume
              </Pill>
            )}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
