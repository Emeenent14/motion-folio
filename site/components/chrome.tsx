"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { navItems, sectionOrder, site, type SectionId } from "@/lib/site";
import { useSite } from "./providers";
import { EASE_OUT_EXPO } from "./ui";

/** Tracks scroll state shared by the fixed chrome. */
function useScrollState() {
  const [state, setState] = useState<{ pastHero: boolean; active: SectionId }>({
    pastHero: false,
    active: "hero",
  });

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      const hero = document.getElementById("hero");
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : vh;
      // A section is active once its top crosses 50% of the viewport.
      let active: SectionId = "hero";
      for (const id of sectionOrder) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= vh * 0.5) active = id;
      }
      // Contact is short: at the very bottom of the page it should win.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = "contact";
      const pastHero = heroBottom < vh * 0.55;
      setState((s) => (s.active === active && s.pastHero === pastHero ? s : { active, pastHero }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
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
  return (
    <a
      href="#hero"
      aria-label={`${site.name}, back to top`}
      onClick={(e) => {
        e.preventDefault();
        scrollTo(0);
      }}
      className="fixed left-4 top-5 z-50 flex items-center gap-3 sm:left-6"
    >
      <span
        className="grid size-9 place-items-center rounded-full border text-[11px] font-bold tracking-tight transition-colors duration-300"
        style={{
          borderColor: collapsed ? "var(--ink)" : "rgba(28,31,51,.35)",
          background: collapsed ? "var(--ink)" : "transparent",
          color: collapsed ? "#fff" : "var(--ink)",
        }}
      >
        LD
      </span>
      <span
        className="hidden text-[13px] text-muted transition-[opacity,transform] duration-300 sm:inline"
        style={{
          opacity: collapsed ? 0 : 1,
          transform: collapsed ? "translateX(-8px)" : "none",
          transitionTimingFunction: "var(--ease-out-expo)",
        }}
      >
        {site.name}
      </span>
    </a>
  );
}

function Nav({ active }: { active: SectionId }) {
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
        className="fixed right-6 top-5 z-50 hidden rounded-full border p-1 md:block"
        style={{
          background: "rgba(255,255,255,.72)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderColor: "rgba(28,31,51,.06)",
          boxShadow: "0 8px 30px rgba(28,31,51,.06)",
        }}
      >
        <ul className="flex items-center">
          {navItems.map((item) => {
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
                  className="relative block rounded-full px-3.5 py-2 text-[12px] font-medium leading-none transition-colors duration-300 lg:px-3.5"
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
        className="fixed right-4 top-5 z-[60] grid size-10 place-items-center rounded-full border md:hidden"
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
            className="fixed inset-0 z-[55] md:hidden"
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
              className="glass absolute inset-x-4 top-[76px] rounded-[24px] p-2"
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
            >
              <ul>
                {navItems.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          go(item.id);
                        }}
                        className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-[15px] font-medium"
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
      className="fixed right-4 top-[76px] z-40 grid size-8 place-items-center rounded-full bg-ink text-white shadow-[0_6px_16px_-6px_rgba(28,31,51,.5)] transition-[opacity,transform] duration-300 sm:right-6 md:top-[68px]"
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
