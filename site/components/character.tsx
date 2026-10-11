"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { useId } from "react";

const SKIN = "#b97c57";
const SKIN_DARK = "#9c6444";
const HAIR = "#17161c";
const SHIRT = "#f8f5ee";
const SHIRT_SHADE = "#e4ddcd";
const SHIRT_LINE = "#d3cbb9";
const TROUSER = "#3a3b42";
const TROUSER_LINE = "#2a2b31";

/**
 * Illustrated stand-in for the hero character video: full body, long black hair,
 * white rolled-sleeve shirt, charcoal wide-leg trousers, white sneakers.
 * `crop="portrait"` frames head and shoulders for the ID card.
 */
export function Character({
  animated = true,
  paused = false,
  crop = "full",
  className,
  style,
  gazeX,
  gazeY,
}: {
  animated?: boolean;
  paused?: boolean;
  crop?: "full" | "portrait";
  className?: string;
  style?: React.CSSProperties;
  /** -1…1 pointer position; eyes and head follow it. */
  gazeX?: MotionValue<number>;
  gazeY?: MotionValue<number>;
}) {
  const uid = useId().replace(/:/g, "");
  const eyeClip = `eye-${uid}`;
  const shirtGrad = `shirt-${uid}`;
  const legGrad = `leg-${uid}`;
  const faceGrad = `face-${uid}`;
  const viewBox = crop === "portrait" ? "66 46 168 196" : "0 0 300 760";

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={crop === "portrait" ? "xMidYMid slice" : "xMidYMax meet"}
      role="img"
      aria-label="Illustration of Lohitha: long black hair, white shirt, charcoal trousers, smiling"
      className={`char ${animated ? "char-anim" : ""} ${paused ? "char-paused" : ""} ${className ?? ""}`}
      style={style}
    >
      <defs>
        <linearGradient id={shirtGrad} x1="0" x2="1">
          <stop offset="0" stopColor={SHIRT_SHADE} />
          <stop offset=".35" stopColor={SHIRT} />
          <stop offset=".7" stopColor={SHIRT} />
          <stop offset="1" stopColor={SHIRT_SHADE} />
        </linearGradient>
        <linearGradient id={legGrad} x1="0" x2="1">
          <stop offset="0" stopColor="#2f3036" />
          <stop offset=".5" stopColor={TROUSER} />
          <stop offset="1" stopColor="#2f3036" />
        </linearGradient>
        <radialGradient id={faceGrad} cx=".5" cy=".42" r=".6">
          <stop offset="0" stopColor="#c48a64" />
          <stop offset="1" stopColor={SKIN} />
        </radialGradient>
      </defs>

      {/* contact shadow */}
      {crop === "full" && (
        <ellipse className={animated ? "char-shadow" : undefined} cx="150" cy="742" rx="96" ry="11" fill="rgba(28,31,51,.14)" />
      )}

      <g className="char-body">
        {/* hair, back layer */}
        <path
          d="M150 56C98 56 80 98 84 152c3 44 10 64 20 80h92c10-16 17-36 20-80 4-54-14-96-66-96Z"
          fill={HAIR}
        />

        {/* shoes */}
        <path d="M88 712h58c4 8 5 18 2 27H78c-7 0-8-13 10-27Z" fill="#fbfbf7" />
        <path d="M78 734h70v5H78z" fill="#dcd8cc" />
        <path d="M154 712h58c18 14 17 27 10 27h-70c-3-9-2-19 2-27Z" fill="#fbfbf7" />
        <path d="M152 734h70v5h-70z" fill="#dcd8cc" />

        {/* wide-leg trousers */}
        <path d="M98 392h104l16 326h-64l-4-252-4 252H82Z" fill={`url(#${legGrad})`} />
        <path d="M123 410v170M177 410v170" stroke={TROUSER_LINE} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M150 470v246" stroke="#26272c" strokeWidth="1" />

        {/* neck */}
        <path d="M136 148h28v52h-28z" fill={SKIN_DARK} />

        {/* shirt torso, untucked */}
        <path
          d="M96 214c4-14 24-20 40-22h28c16 2 36 8 40 22l8 116 4 80c-26 9-106 9-132 0l4-80Z"
          fill={`url(#${shirtGrad})`}
          stroke={SHIRT_LINE}
          strokeWidth="1"
        />
        {/* open neck */}
        <path d="M138 192l12 30 12-30Z" fill={SKIN} />
        {/* collar */}
        <path d="M136 191l14 32-24-9-2-19Z" fill={SHIRT} stroke={SHIRT_LINE} strokeWidth="1" strokeLinejoin="round" />
        <path d="M164 191l-14 32 24-9 2-19Z" fill={SHIRT} stroke={SHIRT_LINE} strokeWidth="1" strokeLinejoin="round" />
        {/* placket + buttons */}
        <path d="M150 222v186" stroke={SHIRT_LINE} strokeWidth="1.2" />
        {[252, 288, 324, 360, 394].map((y) => (
          <circle key={y} cx="153.5" cy={y} r="2.1" fill="#cfc7b4" />
        ))}
        {/* folds */}
        <path d="M112 300c6 30 4 70 0 100M190 300c-6 30-4 70 0 100" stroke={SHIRT_SHADE} strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* head: the CSS talk loop runs inside, the gaze turn wraps it */}
        <Gaze gazeX={gazeX} gazeY={gazeY} kind="head">
        <g className="char-head">
          <ellipse cx="110" cy="124" rx="7" ry="11" fill={SKIN_DARK} />
          <ellipse cx="190" cy="124" rx="7" ry="11" fill={SKIN_DARK} />
          <ellipse cx="150" cy="118" rx="40" ry="48" fill={`url(#${faceGrad})`} />

          {/* cheeks */}
          <ellipse cx="125" cy="142" rx="8" ry="5" fill="#e08a70" opacity=".35" />
          <ellipse cx="175" cy="142" rx="8" ry="5" fill="#e08a70" opacity=".35" />

          {/* eyes */}
          {[133, 167].map((cx) => (
            <g key={cx}>
              <clipPath id={`${eyeClip}-${cx}`}>
                <ellipse cx={cx} cy="122" rx="9" ry="10" />
              </clipPath>
              <ellipse cx={cx} cy="122" rx="9" ry="10" fill="#fff" />
              <g clipPath={`url(#${eyeClip}-${cx})`}>
                <Gaze gazeX={gazeX} gazeY={gazeY} kind="pupil">
                  <circle cx={cx + 1} cy="124" r="6.6" fill="#3a2216" />
                  <circle cx={cx + 1} cy="124" r="3.2" fill="#0d0a08" />
                  <circle cx={cx + 3} cy="120.5" r="1.9" fill="#fff" />
                </Gaze>
              </g>
              <path
                d={`M${cx - 11} 117c4-7 16-8 22-2`}
                stroke={HAIR}
                strokeWidth="2.4"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          ))}
          {/* eyelids (blink) */}
          <g className="char-lids">
            <ellipse cx="133" cy="122" rx="10" ry="11" fill={SKIN} />
            <ellipse cx="167" cy="122" rx="10" ry="11" fill={SKIN} />
          </g>

          {/* brows */}
          <path d="M122 104q11-6 22-1M156 103q11-5 22 1" stroke={HAIR} strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* nose */}
          <path d="M150 128q-3 11 1 15" stroke={SKIN_DARK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          {/* mouth */}
          <g className="char-mouth-open">
            <path d="M140 151q10 11 20 0Z" fill="#5a1f1a" />
          </g>
          <path d="M138 150q12 10 24 0" stroke="#6b2f25" strokeWidth="2.4" fill="none" strokeLinecap="round" />

          {/* hair, front: cap with side part + face-framing strand */}
          <path
            d="M106 130c-8-52 22-70 46-70 34 0 54 24 44 74-4-22-14-38-30-46-16 9-38 13-54 16-4 8-5 17-6 26Z"
            fill={HAIR}
          />
          <path d="M108 104c-8 36-6 66 4 92l-8 4c-12-30-12-70-4-96Z" fill={HAIR} />
        </g>
        </Gaze>

        {/* arm, viewer left */}
        <g className="char-arm-l">
          <path d="M92 208c-8 32-12 72-12 98l24 4c2-30 4-60 8-88Z" fill={SHIRT} stroke={SHIRT_LINE} strokeWidth="1" />
          <g className="char-forearm-l">
            <path d="M81 312h23l-4 74H85Z" fill={SKIN} />
            <ellipse cx="92" cy="395" rx="11" ry="14" fill={SKIN} />
            <rect x="76" y="300" width="31" height="15" rx="7" fill={SHIRT_SHADE} stroke={SHIRT_LINE} strokeWidth="1" />
          </g>
        </g>

        {/* arm, viewer right */}
        <g className="char-arm-r">
          <path d="M208 208c8 32 12 72 12 98l-24 4c-2-30-4-60-8-88Z" fill={SHIRT} stroke={SHIRT_LINE} strokeWidth="1" />
          <g className="char-forearm-r">
            <path d="M196 312h23l-4 74h-15Z" fill={SKIN} />
            <ellipse cx="208" cy="395" rx="11" ry="14" fill={SKIN} />
            <rect x="193" y="300" width="31" height="15" rx="7" fill={SHIRT_SHADE} stroke={SHIRT_LINE} strokeWidth="1" />
          </g>
        </g>

        {/* long hair falling over her left shoulder (viewer right), to the waist */}
        <path
          d="M188 104c16 18 24 50 22 96-1 44 8 104-4 160-5 14-22 14-24 0 8-56-2-110-2-156 0-30 4-52 0-76Z"
          fill={HAIR}
        />
        <path d="M196 214c2 40 4 92 0 138" stroke="#2a2930" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Follows the pointer. Without gaze values it renders a plain <g>, so the
 * static ID-card portrait carries no motion at all.
 */
function Gaze({
  gazeX,
  gazeY,
  kind,
  children,
}: {
  gazeX?: MotionValue<number>;
  gazeY?: MotionValue<number>;
  kind: "head" | "pupil";
  children: React.ReactNode;
}) {
  if (!gazeX || !gazeY) return <g>{children}</g>;
  return (
    <GazeMotion gazeX={gazeX} gazeY={gazeY} kind={kind}>
      {children}
    </GazeMotion>
  );
}

function GazeMotion({
  gazeX,
  gazeY,
  kind,
  children,
}: {
  gazeX: MotionValue<number>;
  gazeY: MotionValue<number>;
  kind: "head" | "pupil";
  children: React.ReactNode;
}) {
  const head = kind === "head";
  const x = useTransform(gazeX, (v) => v * (head ? 2.5 : 2.4));
  const y = useTransform(gazeY, (v) => v * (head ? 1.5 : 2));
  const rotate = useTransform(gazeX, (v) => (head ? v * 4 : 0));
  return (
    <motion.g style={{ x, y, rotate, transformBox: "fill-box", transformOrigin: "50% 90%" }}>{children}</motion.g>
  );
}
