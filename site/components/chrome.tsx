"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { sectionOrder, type SectionId } from "@/lib/site";
import { useContent, useNavItems } from "./content";
import { useSite } from "./providers";
import { EASE_OUT_EXPO } from "./ui";

/** Tracks scroll state shared by the fixed chrome. */
function useScrollState() {
  const [state, setState] = useState<{ pastHero: boolean; active: SectionId }>({
    pastHero: false,
    active: "hero",
  });

  useEffect(() => {
    // Section positions are cached and refreshed only when layout changes, so a
    // scroll frame does arithmetic instead of nine getBoundingClientRect reads.
    let tops: number[] = [];
    let heroBottom = 0;
    let docHeight = 0;
    const docTop = (el: HTMLElement) => {
      let y = 0;
      for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
      return y;
    };
    const cache = () => {
      tops = sectionOrder.map((id) => {
        const el = document.getElementById(id);
        return el ? docTop(el) : Infinity;
      });
      const hero = document.getElementById("hero");
      heroBottom = hero ? docTop(hero) + hero.offsetHeight : window.innerHeight;
      docHeight = document.documentElement.scrollHeight;
    };

    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      // A section is active once its top crosses 50% of the viewport.
      let active: SectionId = "hero";
      sectionOrder.forEach((id, i) => {
        if (tops[i] - y <= vh * 0.5) active = id;
      });
      // Contact is short: at the very bottom of the page it should win.
      if (vh + y >= docHeight - 4) active = "contact";
      const pastHero = heroBottom - y < vh * 0.55;
      setState((s) => (s.active === active && s.pastHero === pastHero ? s : { active, pastHero }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const onLayout = () => {
      cache();
      onScroll();
    };
    cache();
    measure();
    const ro = new ResizeObserver(onLayout);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLayout);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayout);
    };
  }, []);

  return state;
}

export function SiteChrome() {
  const { pastHero, active } = useScrollState();
  return (
    <>
      <Logo collapsed={pastHero} />
      <Nav active={active} />
      <PauseButton visible={!pastHero} />
    </>
  );
}

function Logo({ collapsed }: { collapsed: boolean }) {
  const { scrollTo } = useSite();
  const { profile } = useContent();
  return (
    <a
      href="#hero"
      aria-label={`${profile.name}, back to top`}
      onClick={(e) => {
        e.preventDefault();
        scrollTo(0);
      }}
      className="fixed left-4 top-5 z-50 flex items-center gap-3 sm:left-6"
    >
      <span
        className="hit grid size-11 place-items-center rounded-full border text-[13px] font-bold tracking-tight transition-[background-color,border-color,color,box-shadow] duration-300"
        style={{
          borderColor: collapsed ? "var(--ink)" : "rgba(28,31,51,.35)",
          background: collapsed ? "var(--ink)" : "transparent",
          color: collapsed ? "#fff" : "var(--ink)",
          boxShadow: collapsed ? "0 0 0 1px rgba(255,255,255,.22), 0 6px 18px -8px rgba(28,31,51,.5)" : "none",
        }}
      >
        {profile.initials}
      </span>
      <span
        className="hidden text-[15px] text-muted transition-[opacity,transform] duration-300 sm:inline"
        style={{
          opacity: collapsed ? 0 : 1,
          transform: collapsed ? "translateX(-8px)" : "none",
          transitionTimingFunction: "var(--ease-out-expo)",
        }}
      >
        {profile.name}
      </span>
    </a>
  );
}

function Nav({ active }: { active: SectionId }) {
  const nav = useNavItems();
  const { scrollTo } = useSite();
  const [open, setOpen] = useState(false);

  const go = (id: string) => {
    setOpen(false);
    scrollTo(`#${id}`);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* desktop pill */}
      <nav
        aria-label="Primary"
        className="fixed right-6 top-5 z-50 hidden rounded-full border p-[5px] lg:block"
        style={{
          background: "rgba(255,255,255,.88)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderColor: "rgba(28,31,51,.06)",
          boxShadow: "0 8px 30px rgba(28,31,51,.06)",
        }}
      >
        <ul className="flex items-center">
          {nav.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id} className="relative">
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go(item.id);
                  }}
                  className="relative block rounded-full px-[18px] py-[12px] text-[14.5px] font-medium leading-none transition-colors duration-300"
                  style={{ color: isActive ? "#fff" : "var(--ink)" }}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* mobile: menu button + sheet */}
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="fixed right-4 top-5 z-[60] grid size-11 place-items-center rounded-full border sm:right-6 lg:hidden"
        style={{
          background: "rgba(255,255,255,.8)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderColor: "rgba(28,31,51,.08)",
        }}
      >
        <span className="relative block h-3 w-4">
          <span
            className="absolute left-0 h-[1.5px] w-4 bg-ink transition-transform duration-300"
            style={{ top: open ? 5 : 1, transform: open ? "rotate(45deg)" : "none" }}
          />
          <span
            className="absolute left-0 h-[1.5px] w-4 bg-ink transition-transform duration-300"
            style={{ top: open ? 5 : 9, transform: open ? "rotate(-45deg)" : "none" }}
          />
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet"
            className="fixed inset-0 z-[55] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              className="absolute inset-0 bg-[rgba(28,31,51,.18)] backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.nav
              aria-label="Primary"
              className="glass absolute inset-x-4 top-[80px] rounded-[24px] p-2 sm:left-auto sm:right-6 sm:w-[360px]"
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            >
              <ul>
                {nav.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          go(item.id);
                        }}
                        className="flex items-center justify-between rounded-2xl px-4 py-4 text-[17px] font-medium"
                        style={{
                          background: isActive ? "var(--ink)" : "transparent",
                          color: isActive ? "#fff" : "var(--ink)",
                        }}
                      >
                        {item.label}
                        <span aria-hidden className="text-[13px] opacity-60">
                          →
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function PauseButton({ visible }: { visible: boolean }) {
  const { heroPlaying, setHeroPlaying } = useSite();
  return (
    <button
      type="button"
      onClick={() => setHeroPlaying(!heroPlaying)}
      aria-label={heroPlaying ? "Pause hero animation" : "Play hero animation"}
      aria-pressed={!heroPlaying}
      tabIndex={visible ? 0 : -1}
      className="hit fixed right-[18px] top-[78px] z-40 grid size-9 place-items-center rounded-full bg-ink text-white shadow-[0_6px_16px_-6px_rgba(28,31,51,.5)] transition-[opacity,transform] duration-300 sm:right-[26px] lg:right-7 lg:top-[84px]"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(-6px)",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      {heroPlaying ? (
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
          <rect x="1.5" y="1" width="2.4" height="8" rx=".6" fill="currentColor" />
          <rect x="6.1" y="1" width="2.4" height="8" rx=".6" fill="currentColor" />
        </svg>
      ) : (
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
          <path d="M2.5 1.2v7.6a.5.5 0 0 0 .76.43l6.1-3.8a.5.5 0 0 0 0-.86l-6.1-3.8a.5.5 0 0 0-.76.43Z" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}
