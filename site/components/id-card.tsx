"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { Character } from "./character";
import { usePrefersReducedMotion } from "./providers";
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

export function IdCard() {
  const reduced = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, margin: "0px 0px -10% 0px" });
  const [flipped, setFlipped] = useState(false);

  // pendulum = entrance spring + idle sway + scroll-velocity tilt
  const swing = useSpring(0, { stiffness: 120, damping: 10 });
  const sway = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const velTilt = useSpring(useTransform(velocity, [-2500, 0, 2500], [4, 0, -4], { clamp: true }), {
    stiffness: 80,
    damping: 14,
  });
  const rotate = useTransform(() => swing.get() + sway.get() + velTilt.get());

  useAnimationFrame((t) => {
    if (!reduced) sway.set(1.5 * Math.sin((t / 4000) * Math.PI * 2));
  });

  useEffect(() => {
    if (!inView || reduced) return;
    // let the strap drop first, then release the card with a kick
    const id = window.setTimeout(() => {
      swing.jump(9);
      swing.set(0);
    }, 450);
    return () => window.clearTimeout(id);
  }, [inView, reduced, swing]);

  // pointer-follow tilt
  const tiltX = useSpring(0, { stiffness: 180, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 180, damping: 18 });
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tiltY.set(px * 12);
    tiltX.set(-py * 12);
  };
  const onPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const toggle = () => setFlipped((f) => !f);

  return (
    <div ref={wrapRef} className="relative flex flex-col items-center">
      {/* strap: hangs from above the section edge */}
      <motion.div
        aria-hidden
        className="relative -mt-[200px] h-[236px] w-[14px] origin-top overflow-hidden rounded-b-[3px] bg-ink max-lg:-mt-[56px] max-lg:h-[96px]"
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
        className="relative z-20 -mt-1 flex flex-col items-center"
        initial={{ y: -40, opacity: 0 }}
        animate={inView ? { y: 0, opacity: 1 } : undefined}
        transition={reduced ? { duration: 0 } : { duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.1 }}
      >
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

      {/* card: pendulum → tilt → flip */}
      <motion.div
        className="relative z-10 -mt-[9px]"
        style={{ rotate: reduced ? 0 : rotate, transformOrigin: "50% 0%", perspective: 1200 }}
        initial={{ y: -120, opacity: 0 }}
        animate={inView ? { y: 0, opacity: 1 } : undefined}
        transition={reduced ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.4 }}
      >
        <motion.div
          style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }}
          onPointerMove={onPointerMove}
          onPointerLeave={onPointerLeave}
        >
          <motion.div
            role="button"
            tabIndex={0}
            aria-pressed={flipped}
            aria-label={flipped ? "ID card, back side. Activate to flip to the front." : "ID card, front side. Activate to flip and see what I am."}
            onClick={toggle}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle();
              }
            }}
            className="relative h-[430px] w-[300px] cursor-pointer select-none rounded-[22px] max-sm:h-[402px] max-sm:w-[280px]"
            style={{ transformStyle: "preserve-3d" }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: reduced ? 0 : 0.7, ease: EASE_IN_OUT }}
          >
            <CardFront />
            <CardBack />
          </motion.div>
        </motion.div>
      </motion.div>

      <p className="mono-label mt-6 !text-[10px]" aria-hidden>
        Click the card to flip
      </p>
    </div>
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
  boxShadow: "0 30px 60px -24px rgba(28,31,51,.38), 0 6px 14px -6px rgba(28,31,51,.18)",
};

function CardFront() {
  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] bg-[#fbfaf6]" style={faceStyle}>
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
    </div>
  );
}

function CardBack() {
  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] bg-[#f4f2ea] px-6 pb-5 pt-9"
      style={{ ...faceStyle, transform: "rotateY(180deg)" }}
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
    </div>
  );
}
