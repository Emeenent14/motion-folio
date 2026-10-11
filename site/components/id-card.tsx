"use client";

import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { Character } from "./character";
import { useFinePointer, useNearViewport, usePrefersReducedMotion } from "./providers";
import { EASE_IN_OUT, EASE_OUT_EXPO } from "./ui";

const STRAP_TEXT = "LOHITHA DAMISETTI · DEVELOPER · ".repeat(6);

// deterministic barcode widths
const BARS = [2, 1, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3, 1, 1, 2, 1, 2, 3, 1, 1, 2, 1, 1];

const BACK_ROWS = [
  { title: "Full Stack Developer", sub: "React · Node.js · modern backends" },
  { title: "Data Science undergrad", sub: "B.Tech · CGPA 9.07" },
  { title: "Problem solver", sub: "1,230+ problems solved" },
  { title: "AI & web builder", sub: "PolicyGuard AI · StarCloset" },
  { title: "Department Topper", sub: "Data Science" },
];

/** Distance from the strap's top anchor to the middle of the card, used to place the cast shadow. */
const ARM = 520;
const MAX_SWING = 35;

export function IdCard() {
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: "0px 0px -10% 0px" });
  const near = useNearViewport(wrapRef);
  const [flipped, setFlipped] = useState(false);

  // ---- pendulum: entrance kick / drag + idle sway + scroll-velocity tilt ----
  const swing = useSpring(0, { stiffness: 120, damping: 10 });
  const sway = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  // only feed scroll velocity in while the card is near: otherwise every scroll
  // frame would run the whole spring chain for an element nobody can see
  const nearRef = useRef(false);
  useEffect(() => {
    nearRef.current = near;
  }, [near]);
  const velTarget = useMotionValue(0);
  useMotionValueEvent(velocity, "change", (v) => {
    velTarget.set(nearRef.current ? Math.max(-4, Math.min(4, (-v / 2500) * 4)) : 0);
  });
  const velTilt = useSpring(velTarget, { stiffness: 80, damping: 14 });
  const rotate = useTransform(() => swing.get() + sway.get() + velTilt.get());
  // the card trails the strap a little, so the lanyard reads as a hinge, not a rod
  const lag = useSpring(rotate, { stiffness: 55, damping: 9 });
  const cardRel = useTransform(() => Math.max(-9, Math.min(9, (lag.get() - rotate.get()) * 0.9)));
  const clipRel = useTransform(cardRel, (v) => v * 0.45);
  // shadow on the wall behind: follows the card's swing, offset down-right
  const shadowX = useTransform(rotate, (r) => -Math.sin((r * Math.PI) / 180) * ARM * 0.85 + 18);

  // idle sway runs only while the card is near the viewport
  useEffect(() => {
    if (!near || reduced) return;
    const controls = animate(sway, [-1.5, 1.5], {
      duration: 2,
      repeat: Infinity,
      repeatType: "mirror",
      ease: "easeInOut",
    });
    return () => controls.stop();
  }, [near, reduced, sway]);

  useEffect(() => {
    if (!inView || reduced) return;
    // let the strap drop first, then release the card with a kick
    const id = window.setTimeout(() => {
      swing.jump(7);
      swing.set(0);
    }, 450);
    return () => window.clearTimeout(id);
  }, [inView, reduced, swing]);

  // ---- pointer tilt + glare ----
  const tiltX = useSpring(0, { stiffness: 180, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 180, damping: 18 });
  const glareX = useTransform(tiltY, (v) => 50 + v * 6);
  const glareY = useTransform(tiltX, (v) => 50 - v * 6);
  const glareOpacity = useTransform(() => 0.25 + (Math.abs(tiltX.get()) + Math.abs(tiltY.get())) / 12);

  // ---- drag to swing, tap to flip ----
  const drag = useRef<{ x: number; y: number; start: number; moved: boolean; id: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, start: swing.get(), moved: false, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d && d.id === e.pointerId) {
      const dx = e.clientX - d.x;
      if (!d.moved && Math.hypot(dx, e.clientY - d.y) > 5) {
        d.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      if (d.moved && !reduced) {
        // dragging right pushes the bottom of the card right (a negative rotation)
        swing.set(Math.max(-MAX_SWING, Math.min(MAX_SWING, d.start - dx * 0.09)));
      }
    }
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - r.left) / r.width - 0.5) * 12);
    tiltX.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    if (d.moved) {
      swing.set(0); // let go: the spring carries the momentum back through
      return;
    }
    if (cancelled) return;
    setFlipped((f) => !f);
    if (!reduced) {
      // a tap gives the card a small nudge on its strap
      swing.set(swing.get() + (e.pointerType === "mouse" ? 2.5 : 5));
      window.setTimeout(() => swing.set(0), 130);
    }
  };
  const onPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <div ref={wrapRef} className="relative flex flex-col items-center">
      {/* the rig starts above the section edge: its top is the strap's anchor and the swing pivot */}
      <div className="relative -mt-[200px] flex flex-col items-center max-lg:-mt-[56px]">
        {/* cast shadow on the wall: does not rotate, slides with the swing */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute bottom-[-26px] left-1/2 -ml-[135px] h-[380px] w-[270px] rounded-[30px] bg-[rgba(28,31,51,.3)] blur-[26px] max-sm:-ml-[125px] max-sm:h-[350px] max-sm:w-[250px]"
          style={{ x: reduced ? 18 : shadowX, willChange: "transform" }}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : undefined}
          transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.6 }}
        />

        {/* the whole lanyard swings from the top of the strap */}
        <motion.div
          className="relative flex flex-col items-center"
          style={{ rotate: reduced ? 0 : rotate, transformOrigin: "50% 0%" }}
        >
          {/* strap: hangs from above the section edge */}
          <motion.div
            aria-hidden
            className="relative h-[236px] w-[14px] origin-top overflow-hidden rounded-b-[3px] bg-ink max-lg:h-[96px]"
            initial={{ scaleY: 0.2, opacity: 0 }}
            animate={inView ? { scaleY: 1, opacity: 1 } : undefined}
            transition={reduced ? { duration: 0 } : { duration: 0.7, ease: EASE_OUT_EXPO }}
          >
            <span
              className="absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap font-mono text-[6.5px] font-medium tracking-[0.18em] text-white/85"
              style={{ writingMode: "vertical-rl" }}
            >
              {STRAP_TEXT}
            </span>
          </motion.div>

          {/* clip + ring */}
          <motion.div
            aria-hidden
            className="relative z-20 -mt-1"
            initial={{ y: -40, opacity: 0 }}
            animate={inView ? { y: 0, opacity: 1 } : undefined}
            transition={reduced ? { duration: 0 } : { duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.1 }}
          >
            <motion.div className="flex flex-col items-center" style={{ rotate: clipRel, transformOrigin: "50% 0%" }}>
              <div
                className="h-[28px] w-[22px] rounded-[7px] shadow-[0_2px_4px_rgba(0,0,0,.18)]"
                style={{ background: "linear-gradient(180deg,#e3d4b4,#cdb994)" }}
              >
                <div className="mx-auto mt-[5px] h-[3px] w-[10px] rounded-full bg-[#b39f78]" />
              </div>
              <div
                className="-mt-[3px] size-[14px] rounded-full border-[2.5px]"
                style={{ borderColor: "#b9bcc4", boxShadow: "inset 0 0 0 1px rgba(0,0,0,.08)" }}
              />
            </motion.div>
          </motion.div>

          {/* card: trails the strap → tilt → flip */}
          <motion.div
            className="relative z-10 -mt-[9px]"
            initial={{ y: -120, opacity: 0 }}
            animate={inView ? { y: 0, opacity: 1 } : undefined}
            transition={reduced ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.4 }}
          >
            <motion.div style={{ rotate: reduced ? 0 : cardRel, transformOrigin: "50% 0%", perspective: 1200 }}>
              <motion.div
                style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d", touchAction: "pan-y" }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={(e) => endDrag(e, false)}
                onPointerCancel={(e) => endDrag(e, true)}
                onPointerLeave={onPointerLeave}
              >
                <motion.div
                  role="button"
                  tabIndex={0}
                  aria-pressed={flipped}
                  aria-label={
                    flipped
                      ? "ID card, back side. Activate to flip to the front."
                      : "ID card, front side. Activate to flip and see what I am."
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setFlipped((f) => !f);
                    }
                  }}
                  className="relative h-[430px] w-[300px] cursor-grab select-none rounded-[22px] active:cursor-grabbing max-sm:h-[402px] max-sm:w-[280px]"
                  style={{ transformStyle: "preserve-3d" }}
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ duration: reduced ? 0 : 0.7, ease: EASE_IN_OUT }}
                >
                  <CardFront glare={<Glare x={glareX} y={glareY} opacity={glareOpacity} off={reduced} />} />
                  {/* card thickness: seen when the card is edge-on mid-flip */}
                  <div
                    aria-hidden
                    className="absolute bottom-[16px] left-1/2 top-[16px] -ml-[1.5px] w-[3px] bg-[#cdc9bd]"
                    style={{ transform: "rotateY(90deg)" }}
                  />
                  <CardBack glare={<Glare x={glareX} y={glareY} opacity={glareOpacity} off={reduced} mirror />} />
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <p className="mono-label mt-8 !text-[11px]" aria-hidden>
        {fine ? "Click to flip · drag to swing" : "Tap to flip · swipe to swing"}
      </p>
    </div>
  );
}

function Glare({
  x,
  y,
  opacity,
  off,
  mirror = false,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  opacity: MotionValue<number>;
  off: boolean;
  mirror?: boolean;
}) {
  const gx = useTransform(x, (v) => (mirror ? 100 - v : v));
  const background = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${y}%, rgba(255,255,255,.75), rgba(255,255,255,0) 60%)`;
  if (off) return null;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-20 rounded-[22px]"
      style={{ background, opacity, mixBlendMode: "soft-light" }}
    />
  );
}

function Slot() {
  return (
    <div
      aria-hidden
      className="absolute left-1/2 top-[10px] z-10 h-[7px] w-[34px] -translate-x-1/2 rounded-full"
      style={{ background: "#c9c8c3", boxShadow: "inset 0 1px 2px rgba(0,0,0,.25)" }}
    />
  );
}

const faceStyle: React.CSSProperties = {
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
  boxShadow: "0 2px 3px rgba(28,31,51,.12), 0 10px 18px -10px rgba(28,31,51,.25)",
};

function CardFront({ glare }: { glare: React.ReactNode }) {
  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] bg-[#fbfaf6]"
      style={{ ...faceStyle, transform: "translateZ(1.5px)" }}
    >
      <div className="relative flex h-[22%] items-center gap-3 bg-ink px-5 pt-3">
        <Slot />
        <span className="grid size-[26px] shrink-0 place-items-center rounded-full border border-white/40 text-[9px] font-bold text-white">
          LD
        </span>
        <span className="leading-tight">
          <span className="block text-[13px] font-bold tracking-[0.08em] text-white">DEVELOPER ID</span>
          <span className="block text-[10px] text-white/60">Portfolio · 2026</span>
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center px-5 pt-4">
        <div className="h-[170px] w-[150px] overflow-hidden rounded-[18px] border-[3px] border-ink bg-[#eeeae0] max-sm:h-[150px] max-sm:w-[134px]">
          {site.idPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={site.idPhoto} alt="Lohitha Damisetti" className="size-full object-cover" draggable={false} />
          ) : (
            <Character crop="portrait" animated={false} className="size-full" />
          )}
        </div>
        <p className="mt-3 text-[15px] font-bold uppercase leading-tight tracking-[0.02em] text-ink">Lohitha Damisetti</p>
        <p className="text-[10px] text-muted">Full Stack Developer</p>

        <dl className="mt-3 grid w-full grid-cols-3 gap-2 text-center">
          {[
            ["ID NO.", "LD-0001"],
            ["DEPT", "Data Science"],
            ["VALID TILL", "2027"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-mono text-[8px] tracking-[0.12em] text-muted">{k}</dt>
              <dd className="text-[12px] font-semibold leading-tight text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex w-full items-end justify-between pb-4">
          <div aria-hidden className="flex h-[26px] w-[110px] items-stretch gap-[1.5px] overflow-hidden">
            {BARS.map((w, i) => (
              <span key={i} className="bg-ink" style={{ width: w }} />
            ))}
          </div>
          <span
            aria-hidden
            className="size-[18px] rounded-full"
            style={{
              background: "radial-gradient(circle at 35% 30%, #ffffff, #d4d6dc 40%, #9a9ea8 75%, #c9ccd3)",
              boxShadow: "0 1px 2px rgba(0,0,0,.25)",
            }}
          />
        </div>
      </div>
      {glare}
    </div>
  );
}

function CardBack({ glare }: { glare: React.ReactNode }) {
  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] bg-[#f4f2ea] px-6 pb-5 pt-9"
      style={{ ...faceStyle, transform: "rotateY(180deg) translateZ(1.5px)" }}
    >
      <Slot />
      <p className="text-[18px] font-bold leading-tight text-ink">What I am</p>
      <ul className="mt-3.5 space-y-2.5 max-sm:space-y-2">
        {BACK_ROWS.map((r) => (
          <li key={r.title} className="flex items-start gap-3">
            <span className="mt-[1px] grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] text-white">
              ✓
            </span>
            <span className="leading-tight">
              <span className="block text-[14px] font-bold text-ink">{r.title}</span>
              <span className="block text-[10px] text-muted">{r.sub}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="serif-accent mt-auto !text-[26px] leading-none">Lohitha</p>
      <div className="mt-2 border-t border-hairline pt-2 font-mono text-[8px] uppercase leading-relaxed tracking-[0.14em] text-muted">
        <p>If found, say hello</p>
        <p className="normal-case tracking-[0.06em]">{site.email}</p>
      </div>
      {glare}
    </div>
  );
}
