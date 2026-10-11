"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useState } from "react";

/** Contact turns dark as its top moves from 80% to 30% of the viewport (shared with contact.tsx). */
export const DARK_EDGES = { start: [0, 0.8], end: [0, 0.3] } as const;
export const DARK_BG = "#15182a";

type Ranges = { warm: number[]; dark: number[] };

/**
 * Fixed colour layers behind the page, cross-faded by scroll position:
 * cream → warmer honey through Work…Experience → deep ink for the Contact finale.
 * Only opacity changes, so scrolling never repaints the page background.
 */
export function Backdrop() {
  const { scrollY } = useScroll();
  const [ranges, setRanges] = useState<Ranges>({ warm: [1e6, 1e6 + 1, 1e6 + 2, 1e6 + 3], dark: [1e6, 1e6 + 1] });

  useEffect(() => {
    const measure = () => {
      const top = (id: string) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      };
      const vh = window.innerHeight;
      const exp = document.getElementById("experience");
      const expBottom = exp ? exp.getBoundingClientRect().bottom + window.scrollY : 0;
      const work = top("work");
      const contact = top("contact");
      const warm = [work - vh * 0.9, work - vh * 0.2, expBottom - vh * 0.7, expBottom - vh * 0.1];
      const dark = [contact - vh * 0.8, contact - vh * 0.3];
      // useTransform needs strictly increasing input ranges
      const ok = (a: number[]) => a.every((v, i) => i === 0 || v > a[i - 1]);
      if (ok(warm) && ok(dark)) setRanges({ warm, dark });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const warm = useTransform(scrollY, ranges.warm, [0, 1, 1, 0]);
  const dark = useTransform(scrollY, ranges.dark, [0, 1]);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: warm,
            background: "radial-gradient(120% 90% at 50% 0%, #f2e7c4 0%, #f1e8cf 45%, #efe9d8 100%)",
          }}
        />
        <motion.div className="absolute inset-0" style={{ opacity: dark, background: DARK_BG }} />
      </div>
      <div aria-hidden className="grain" />
    </>
  );
}
