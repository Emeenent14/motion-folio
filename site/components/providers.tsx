"use client";

import Lenis from "lenis";
import { MotionConfig, useScroll, useTransform } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

type SiteContextValue = {
  scrollTo: (target: string | number) => void;
  heroPlaying: boolean;
  setHeroPlaying: (playing: boolean) => void;
};

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside <SiteProvider>");
  return ctx;
}

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** SSR-safe media query. Server and first client render assume `serverValue`. */
export function useMediaQuery(query: string, serverValue = true) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** True on devices with a mouse/trackpad that can hover. False during SSR. */
export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)", false);
}

/**
 * Tracks whether an element is near the viewport (not once-only), so
 * continuous animations can stop while it is off screen.
 */
export function useNearViewport<T extends Element>(ref: React.RefObject<T | null>, margin = "200px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}

/** [element fraction, viewport fraction]: [0, 1] means "element top meets viewport bottom". */
export type ScrollEdge = readonly [number, number];

function documentTop(el: HTMLElement) {
  // offsetTop chain ignores transforms, so in-flight reveal offsets don't skew it
  let y = 0;
  let node: HTMLElement | null = el;
  while (node) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

/**
 * Scroll progress (0…1) of an element between two edges, like framer's
 * useScroll({ target, offset }) but measured only on resize: framer re-walks the
 * element's offsetParent chain on every scroll frame for every target, which with
 * a dozen targets dominated scroll cost on slower phones.
 */
export function useScrollProgress(ref: React.RefObject<HTMLElement | null>, start: ScrollEdge, end: ScrollEdge) {
  const { scrollY } = useScroll();
  const [range, setRange] = useState<[number, number]>([1e6, 1e6 + 1]);
  const [s0, s1] = start;
  const [e0, e1] = end;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const top = documentTop(el);
      const h = el.offsetHeight;
      const vh = window.innerHeight;
      const a = top + h * s0 - vh * s1;
      const b = top + h * e0 - vh * e1;
      setRange([a, b > a ? b : a + 1]);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref, s0, s1, e0, e1]);
  return useTransform(scrollY, range, [0, 1], { clamp: true });
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [heroPlaying, setHeroPlaying] = useState(true);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.09, autoRaf: true, anchors: false });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const scrollTo = useCallback((target: string | number) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, {
        duration: 1.2,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
      return;
    }
    if (typeof target === "number") {
      window.scrollTo({ top: target });
    } else {
      document.querySelector(target)?.scrollIntoView();
    }
  }, []);

  const value = useMemo(
    () => ({ scrollTo, heroPlaying, setHeroPlaying }),
    [scrollTo, heroPlaying],
  );

  return (
    <SiteContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SiteContext.Provider>
  );
}
