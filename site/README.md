# Lohitha Damisetti — portfolio

Single-page, scroll-driven portfolio built from `../portfolio-rebuild-spec.md`.

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Lenis · Simple Icons.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Before you deploy

Everything personal lives in [`lib/site.ts`](lib/site.ts):

| Field | Status |
|---|---|
| `heroVideo` | `null`, so an animated illustrated character is shown. Put the talking-character video (white background) in `public/` and set e.g. `"/hero.mp4"`. It is composited with `mix-blend-mode: multiply` and the pause button controls it. |
| `idPhoto` | `null`, so the illustrated portrait is used on the ID card. Set a head-and-shoulders image path to replace it. |
| `email` | Placeholder `hello@yourdomain.com` (illegible in the source recording). |
| `linkedin` | Placeholder `https://www.linkedin.com/` (not shown in the recording). |
| `resume` | `public/resume.pdf` is a generated one-page résumé built from the spec's content. Replace it with the real file. |

## Map

| Section | File |
|---|---|
| Fixed logo, nav pill + scroll-spy, hero pause button, mobile menu | `components/chrome.tsx` |
| Lenis smooth scroll, reduced-motion + media-query hooks | `components/providers.tsx` |
| Reveal, section label, heading, pill button | `components/ui.tsx` |
| Hero | `components/hero.tsx`, `components/character.tsx` |
| About + lanyard ID card | `components/about.tsx`, `components/id-card.tsx` |
| Skills periodic table | `components/skills.tsx`, `lib/skills.ts`, `lib/icons.tsx` |
| Work accordion + mock UIs | `components/work.tsx`, `components/work-illustrations.tsx` |
| Certifications | `components/certifications.tsx` |
| Experience timeline | `components/experience.tsx` |
| Pinned achievements carousel | `components/achievements.tsx` |
| Contact | `components/contact.tsx` |

Responsive behaviour follows spec §14: below 1024px About stacks, the Skills grid goes to 4 columns, Work becomes a tap accordion, the timeline moves to the left edge and Achievements becomes a swipeable row. Below 768px the nav becomes a menu sheet. `prefers-reduced-motion` turns off smooth scroll, the pendulum, the blur/slide reveals and the horizontal pin.
