# PORTFOLIO REBUILD SPEC: "Lohitha Damisetti: Full Stack Developer"

> You are rebuilding a single-page, scroll-driven personal portfolio website from this text description alone. Everything below was extracted frame-by-frame from a screen recording of the finished site. Build exactly what is described: layout, copy, motion, hover states and click behavior.
>
> **Confidence legend.** Anything marked **[SEEN]** was directly visible. **[EST]** is an estimated pixel value or hex colour (the recording was a phone filming a laptop, so exact values are approximate; use the numbers given). **[INFER]** is a reasoned guess for behavior that was not fully visible. **[UNKNOWN]** was never shown; use the suggested default.
>
> **Reference viewport:** design at **1440 × 900** desktop, then make it fluid with `clamp()` and `vw` units. Mobile layouts were not shown (see section 14 for suggested defaults).

---

## 0. BIG PICTURE

A one-page, light-theme, editorial portfolio. Seven scroll sections plus a hero. The signature features are:

1. A **talking full-body 3D-cartoon character video** in the hero, composited directly onto the page with no visible box.
2. A **hanging lanyard ID card** in About that swings and **flips in 3D** on click to reveal a "What I am" back side.
3. A **"periodic table" skills grid** (8×4 tiles) with hover-to-see-logo and hover-a-chip-to-filter-by-family.
4. A **horizontal accordion** of three project panels that opens on hover, with animated mock UIs.
5. A **certifications list** with a sliding dark hover bar.
6. A **zig-zag scroll-driven timeline** with giant year numbers.
7. A **pinned horizontal-scroll achievements carousel.**
8. A huge **"Let's build something together."** contact line with a per-letter reveal.

Global feel: calm, premium, lots of whitespace, soft glass cards, one navy accent, italic-serif accent words in every heading, heavy smooth-scroll inertia, and everything fading/blurring in as it enters view.

---

## 1. TECH STACK (recommended)

- **Next.js (App Router) + React + TypeScript + Tailwind CSS.** The bottom-left "N" badge in the recording is the Next.js dev indicator [INFER]. Do not build it as UI.
- **Framer Motion** for reveals, layout animations, spring physics. **GSAP ScrollTrigger** is acceptable for the pinned horizontal carousel and the timeline.
- **Lenis** for inertial smooth scrolling [INFER from feel].
- **Fonts:** Inter (or Geist) for sans, **Instrument Serif Italic** for accent words, **JetBrains Mono / Geist Mono** for labels.
- **Tech logos:** Simple Icons or devicon SVGs (see Section 7 for the list).
- Hero is an `<video>` element (`autoplay muted loop playsinline`), not Lottie or canvas.

---

## 2. DESIGN TOKENS

```css
:root {
  /* surfaces */
  --bg:            #f6f4ec;   /* warm off-white page [EST] */
  --bg-glow:       #f3efc9;   /* faint yellow gradient blobs near top of sections [EST] */
  --card:          rgba(255,255,255,.62);   /* frosted glass cards */
  --card-border:   rgba(255,255,255,.75);
  --hairline:      rgba(28,31,51,.10);

  /* ink */
  --ink:           #1c1f33;   /* near-black navy: primary buttons, active states, headings [EST] */
  --ink-2:         #3d4160;   /* hero headline slate-indigo [EST] */
  --text:          #4a4d63;   /* body */
  --muted:         #8c8e9b;   /* secondary text */
  --ghost:         #b9b7b0;   /* faded second line of contact heading */
  --serif-accent:  #8b857d;   /* warm grey-brown for italic serif words [EST] */

  /* shape */
  --r-pill: 999px;
  --r-card: 24px;
  --shadow-soft: 0 10px 40px -12px rgba(28,31,51,.18);
  --shadow-tile: 0 2px 0 rgba(0,0,0,.18), 0 12px 22px -10px rgba(0,0,0,.28);

  /* easing */
  --ease-out-expo: cubic-bezier(.16,1,.3,1);
  --ease-in-out:   cubic-bezier(.65,0,.35,1);
}
```

### Typography system

| Role | Font | Spec |
|---|---|---|
| Display headlines | Inter/Geist | weight 700, letter-spacing −0.045em, line-height 0.95–1.0 |
| Italic accent word(s) in every heading | Instrument Serif *italic* | weight 400, colour `--serif-accent`, slightly larger optical size, same baseline |
| Body | Inter | 16px / 1.65, colour `--text` |
| Small copy | Inter | 13–14px, `--muted` |
| Mono labels | JetBrains Mono | 10–11px, UPPERCASE, letter-spacing .2em, colour `--muted` |

### The universal heading pattern

Every section heading is **bold sans phrase + italic serif phrase + period**, on one line (or two where noted), the serif part lighter in colour:

- "Hi, I'm *Lohitha.*"
- "The periodic table *of my stack.*"
- "Things I've *built.*"
- "Always / *learning.*" (stacked on two lines)
- "Education & *experience.*"
- "Proud *moments.*"
- "Let's build / something together." (special: both bold sans, second line pale grey)

### The universal section label

`01 ——— ABOUT`: a two-digit mono number, a ~40px 1px horizontal rule, then the mono uppercase label. Sits above the heading with ~16px gap.

### The universal pill button

Height 40px, padding 0 18px, font 13px/500, fully rounded.
- **Primary:** background `--ink`, text white, a trailing glyph (↓ ↗ →).
- **Ghost:** background rgba(255,255,255,.55), 1px border `--hairline`, text `--ink`, backdrop-blur.
- Hover: primary lifts 2px with deeper shadow; ghost fills to white. The trailing arrow nudges 2px in its direction. Transition 250ms `--ease-out-expo`.

---

## 3. GLOBAL BEHAVIOUR

### 3.1 Smooth scroll [SEEN feel / INFER lib]
Inertial smooth scrolling (Lenis, `lerp ≈ 0.08–0.1`). Scrolling feels weighty, with a slight glide after the wheel stops. Nav clicks scroll smoothly to the section (~1.2s).

### 3.2 Scroll-reveal for everything [SEEN]
Mid-scroll frames show text and cards **semi-transparent and blurred** as they arrive. Implement a universal reveal:
- initial: `opacity: 0; transform: translateY(32px); filter: blur(10px)`
- final: `opacity: 1; translateY(0); blur(0)`
- duration 0.9s, ease `--ease-out-expo`, trigger when element top crosses ~85% of viewport.
- **Headings:** the sans part reveals first, then the serif italic part ~120ms later.
- **Children of lists/grids stagger** (see each section).

### 3.3 Fixed logo, top-left [SEEN]
- Position: fixed, top 20px, left 24px, z above content.
- **Hero state (scrollY ≈ 0):** a 36px circle, transparent with a thin 1px outline, containing "LD" (11px, 700), **followed by** the text "Lohitha Damisetti" (13px, regular, grey) to its right.
- **Scrolled state (after leaving the hero):** the circle fills solid `--ink`, "LD" turns white, and the name text fades/slides out (opacity → 0, translateX −8px, ~300ms). Only the dark circle remains for the rest of the page.

### 3.4 Navigation pill, top-right [SEEN]
- Fixed, top 20px, right 24px. A floating **pill**: background rgba(255,255,255,.72) + `backdrop-filter: blur(14px)`, 1px border rgba(28,31,51,.06), shadow `0 8px 30px rgba(28,31,51,.06)`, padding 4px.
- Items (left→right): **About · Skills · Work · Experience · Achievements · Contact**. Each is 12px/500, colour `--ink`, padding 8px 14px, fully rounded.
- **Active item (scroll-spy):** solid `--ink` pill behind it, white text. Recommend a *sliding* active pill (Framer `layoutId`), though only the colour change was verified.
- **Scroll-spy sequence [SEEN]:** About active from the About section; Skills active during Skills; Work during Work; **during Certifications NO item is active** (certifications has no nav entry); Experience active during the timeline; Achievements during the carousel; Contact active at the end. Section counts as active when its top crosses ~50% of the viewport.
- In the hero, no item is active.

### 3.5 Hero-only pause button [SEEN]
A 32px solid `--ink` circle with a white pause icon (⏸), fixed just **below the nav pill, right-aligned** (≈ top 68px, right 24px). Toggles the hero video play/pause (icon swaps to ▶). It fades out once you scroll past the hero.

### 3.6 Cursor [SEEN]
Normal OS cursor (arrow; hand on clickable items such as the ID card, chips, tiles). No custom cursor needed.

### 3.7 Background
Page background is flat `--bg`. Each section has a very soft yellow-ish radial gradient glow at its top edge (`--bg-glow`, ~40% opacity, 600px radius) that is most visible in Work and Experience. In those sections the top region looks more yellow-cream and fades to near-white lower down.

---

## 4. SECTION 0: HERO (100vh)

### Layout (1440×900)
Everything lives in one full-viewport stage on `--bg`.

1. **Giant ghost word "LOHITHA"** [SEEN]
   - Font: Inter 800, uppercase, `font-size ≈ 24vw` (~345px), letter-spacing −0.04em, line-height 0.8.
   - Colour: ink at ~**6–7% opacity** (very faint warm grey).
   - Position: left −2vw, top ≈ 14vh. It is wide enough to **overflow the right edge**, so the final "A" is clipped. You mostly read "LOH ... HA" because the character stands in front of "IT".
   - Behind everything (z-index lowest). Slight parallax on scroll (moves up slower than the page) [INFER].

2. **Character video** [SEEN]
   - A full-body 3D-cartoon-style woman, standing, shown head-to-feet, **centred horizontally at ≈ 54% from the left**, height ≈ **68vh**, bottom ≈ 12vh, so her head is at ~22% from the top and her feet at ~88%.
   - She appears to have **no box or background**: the video has a pure white background composited with `mix-blend-mode: multiply` over `--bg` (use `object-fit: contain`, transparent corners). A soft contact shadow lies under her feet (baked into the video).
   - Look: long black hair worn loose, falling over her shoulder to waist; warm brown skin; big friendly eyes, smiling; **white/cream untucked collared button-up, sleeves rolled to forearm**; **charcoal high-waisted pleated wide-leg trousers**; white sneakers.
   - **Motion timeline in the loop [SEEN, 0–7s]:** 0.0s hands in pockets, smiling at camera → ~0.8s right-hand (viewer's left) opens outward in a presenting gesture while lips sync to speech → ~1.4s arm returns → ~1.8s both hands clasped low at the waist → 2.0–5s talking with small hand gestures and head movement → ~5.8–6.0s settles to arms-at-sides, smiling. She remains planted in the centre and never walks. Blinks, small head tilts, lip-sync throughout.
   - The video loops. Attributes: `autoplay muted loop playsinline preload="auto"`. The pause button controls it. (Audio behaviour is [UNKNOWN]; default to muted autoplay.)
   - When scrolling down, the video scrolls away with the page normally (no pinning).

3. **Bottom-left text block** [SEEN]
   - Position: left ≈ 6vw, bottom ≈ 14vh.
   - Eyebrow: **"LOHITHA DAMISETTI"** (mono 11px, tracking .2em, colour muted blue-grey `#7b809b`).
   - Headline: **"Full Stack / Developer."**, two lines. Inter 700, `font-size ≈ clamp(56px, 7vw, 110px)`, letter-spacing −0.045em, line-height .95, colour `--ink-2` (muted indigo-slate). The **final period is smaller/lighter** (colour `--muted`).
   - Subtitle (below, 14px, `--muted`): **"Creative developer · AI & web technology"**.

4. **Bottom-right CTA cluster** [SEEN]
   - Position: right ≈ 5vw, bottom ≈ 18vh, right-aligned column, gap 10px.
   - Row 1: primary pill **"Explore work →"** (scrolls to Work).
   - Row 2 (inline, gap 10px): ghost pill **"Let's talk"** (scrolls to Contact) and ghost pill **"Resume ↓"** (downloads résumé PDF).

### Load animation [UNKNOWN]
The recording started after load. Suggested: ghost word fades in (800ms), character fades up (1s), headline lines rise with blur-in staggered 100ms, CTAs fade in last.

---

## 5. SECTION 01: ABOUT

**Label:** `01 ——— ABOUT`

### Layout [SEEN]
**Three columns** at 1440 (left→right): **text column** (x 0–~45%), **ID-card column** (centred ≈ 56–58%), **Quick Facts column** (x ≈ 70–95%). The card sits directly left of Quick Facts and never overlaps it.

### Left column
- Heading: **"Hi, I'm *Lohitha.*"** (≈ 64px; the name in italic serif, lighter).
- Paragraph 1 (16–17px, `--text`, max-width ~520px): **"Motivated Full Stack Developer skilled in building scalable applications with React, Node.js, and modern backend technologies. Strong in API development, system design, and problem solving."**
- Paragraph 2 (14px, `--muted`): **"I work across frontend, backend, AI, APIs, databases, and creative web development."**
- Button row (gap 10px, margin-top 28px): primary **"Résumé ↓"**, ghost **"GitHub ↗"**, ghost **"LinkedIn ↗"**.

### Right column: "Quick Facts"
- Mono caption `QUICK FACTS`.
- A table of 5 rows, hairline divider between rows (1px `--hairline`), row height ≈ 52px. **Label left in `--muted` 13px; value right-aligned in `--ink` 13px/500.**

| Label | Value |
|---|---|
| Based in | Surampalem, India |
| Studying | B.Tech, Data Science |
| Batch | 2023 – 2027 |
| Interned at | Technical Hub · 2026 |
| Focus | Full stack · AI · Web |

- Below the table, right-aligned, italic serif ≈ 22px, `--serif-accent`: **"From the database to the last pixel."** (with typographic quote marks).

### THE LANYARD ID CARD (centrepiece)

**Lanyard strap** [SEEN]
- A narrow vertical strap, ≈ 14px wide, solid `--ink` navy, with **tiny repeating white mono text** running vertically along it (e.g. "LOHITHA DAMISETTI · DEVELOPER ·"). It hangs from **above the About section's top edge**, visible first as you scroll in from the hero (it descends from the bottom of the hero area, right between the character's feet and the card). Length ≈ 100–120px visible.
- Ends in a **tan/beige rounded clip** (≈ 22×28px, colour `#d9c8a6`) with a small metal loop ring, to which the card hangs by a slot punched at the card's top centre (a small grey rounded slot is visible).

**Card front** [SEEN] (portrait, ≈ **300×430px** at 1440; radius 22px; white `#fbfaf6`; soft shadow)
- **Header band** (top ≈ 22%): solid `--ink` navy. Left: a 26px circular logo "LD". Right of it: **"DEVELOPER ID"** bold white 13px tracking .08em, and beneath it tiny **"Portfolio · 2026"** (10px, white 60%).
- **Photo** (centre): rounded-rectangle frame (≈ 150×170, radius 18) with a **dark 3px border**, containing a head-and-shoulders crop of the same cartoon character: smiling, long hair, white shirt, light background.
- **Name:** **"LOHITHA DAMISETTI"** centred, bold 15px uppercase, tracking .02em.
- **Role:** **"Full Stack Developer"** centred, 10px, `--muted`.
- **3-column data row** (mono 8–9px label above 12px value): `ID NO.` → **LD-0001** · `DEPT` → **Data Science** · `VALID TILL` → **2027**.
- **Barcode**, black vertical bars, bottom-left (≈ 110×26px).
- **Silver/chrome circular sticker** (≈ 18px, radial gradient) bottom-right.

**Card back** [SEEN, off-white `#f4f2ea`, same size, same top slot]
- Title: **"What I am"** (bold 18px).
- Five rows, each: a **dark filled circle (20px) with a white ✓** on the left, a bold 14px title, and a tiny 10px grey subtitle beneath:
  1. **Full Stack Developer**: *React · Node.js · modern backends*
  2. **Data Science undergrad**: *B.Tech · CGPA 9.07*
  3. **Problem solver**: *1,230+ problems solved*
  4. **AI & web builder**: *PolicyGuard AI · StarCloset*
  5. **Department Topper**: *Data Science*
- Signature: **"Lohitha"** in italic serif ≈ 26px.
- Bottom: two lines of tiny mono (≈ 8px) reading roughly **"If found, say hello"** over the contact email (exact email illegible; use a placeholder like `hello@yourdomain.com`).

### Card motion [SEEN]
1. **Entrance:** as About scrolls up, the strap and clip descend first, then the card slides down into place with a small pendulum overshoot (±6° rotation damping out over ~1s). Use a spring (`stiffness 120, damping 10`) on rotation about the clip point.
2. **Idle sway:** the card gently sways ±1–2° continuously (slow sine, ~4s period) and tilts as the page scrolls (rotation follows scroll velocity).
3. **Hover:** optional pointer-follow tilt of ±6° (rotateX/rotateY toward the cursor) with the cursor becoming a hand pointer.
4. **Click flips it in 3D:** `transform-style: preserve-3d; perspective: 1200px; rotateY(0 → 180deg)`, `backface-visibility: hidden` on both faces. Duration ≈ **700ms**, ease `--ease-in-out`. At the midpoint (90°) the card is edge-on, a thin sliver (seen at ~9.2s). The pendulum sway keeps going while it flips and the strap stays fixed. A second click flips back (≈ 0.6s later in the recording). Neither face mirrors text.
5. When the page scrolls on, the card simply scrolls up with its section (**not sticky**).

---

## 6. SECTION 02: SKILLS ("The periodic table of my stack.")

**Label:** `02 ——— SKILLS`
**Heading:** **"The periodic table *of my stack.*"** (≈ 64px)
**Sub-copy** (13px, `--muted`, 2 lines, max-width 340px): **"32 elements in six families. Hover a tile to see its logo, or pick a family to light it up."**

### Family chips [SEEN]
A row of 6 pills under the sub-copy (gap 10px): each has a small **8px square swatch** + label (12px). Idle background: **soft warm-yellow tint** (`#f1ebc8` @ 70%). The swatches are shade-coded:

| Chip | Swatch |
|---|---|
| Languages | dark navy `#1c1f36` |
| Frontend | dark slate `#5b5662` |
| Backend | taupe `#9a8f8a` |
| Databases | tan `#c5b8b3` |
| Tools | pale cream `#ddd6c8` |
| Core | near-white circle with 1px ring |

**Active/hover chip:** fills solid `--ink`, text white, swatch lightens (see behaviour).

### Layout
Two zones: a **grid** (≈ 70% width) on the left and a **preview panel** (≈ 22% width) on the right, vertically centred against the grid.

### The grid [SEEN]
8 columns × 4 rows = 32 tiles, gap 8px, tiles roughly square (≈ 118×118px at 1440). Each tile (radius 14px) contains: **atomic number top-left** (mono 9px, 70% opacity), a **big bold 2-letter symbol** centred (≈ 30px/700, tracking −0.02em), and the **full name tiny at the bottom centre** (9px).

**Tile shade is a gradient by index, dark→light** (NOT strictly by family). Use:

| # | Sym | Name | Tile bg | Text |
|---|---|---|---|---|
| 01 | C++ | C++ | #1b1e37 | white |
| 02 | Jv | Java | #1d2038 | white |
| 03 | Py | Python | #1d2038 | white |
| 04 | Js | JavaScript | #1d2038 | white |
| 05 | Sq | SQL | #1f2239 | white |
| 06 | Re | React.js | #26293f | white |
| 07 | Rn | React Native | #2a2d42 | white |
| 08 | Ht | HTML | #2e3144 | white |
| 09 | Cs | CSS | #6a656c | white |
| 10 | Tw | Tailwind CSS | #6b666d | white |
| 11 | No | Node.js | #9a8f8a | ink |
| 12 | Ex | Express.js | #9d928c | ink |
| 13 | Ra | REST APIs | #a1958f | ink |
| 14 | Sb | Spring Boot | #a49891 | ink |
| 15 | Mg | MongoDB | #b3a79f | ink |
| 16 | Pg | PostgreSQL | #b8aca4 | ink |
| 17 | My | MySQL | #c5b8b3 | ink |
| 18 | Ma | MongoDB Atlas | #c7b9b8 | ink |
| 19 | Dk | Docker | #d8d0c4 | ink |
| 20 | Gt | Git | #dad2c7 | ink |
| 21 | Rd | Redis | #ddd5ca | ink |
| 22 | Jw | JWT | #e0d9ce | ink |
| 23 | Pm | Postman | #e3dcd2 | ink |
| 24 | El | Electron | #e5dfd5 | ink |
| 25 | Ds | Data Structures | none (text only) | ink-2 |
| 26 | Al | Algorithms | none | ink-2 |
| 27 | Op | OOP | none | ink-2 |
| 28 | Sd | System Design | none | ink-2 |
| 29 | Ad | API Design | none | ink-2 |
| 30 | Ai | Artificial Intelligence | none | ink-2 |
| 31 | Ml | Machine Learning | none | ink-2 |
| 32 | Dt | Data Science | none | ink-2 |

Tile depth: every filled tile has a thicker bottom edge for a 3D "key" feel: `box-shadow: 0 2px 0 rgba(0,0,0,.18), 0 12px 22px -10px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.12)`. Core tiles (25–32) have no box. Symbol and name sit directly on the page.

**Family membership (used by the chips):**
- **Languages:** C++, Jv, Py, Js, Sq
- **Frontend:** Re, Rn, Ht, Cs, Tw
- **Backend:** No, Ex, Ra, Sb
- **Databases:** Mg, Pg, My, Ma
- **Tools:** Dk, Gt, Rd, Jw, Pm, El
- **Core:** Ds, Al, Op, Sd, Ad, Ai, Ml, Dt

### Preview panel [SEEN]
A large soft white glass card (radius 24, ≈ 22% width × ~2 tile-rows tall), content centred.
- **Idle:** a tiny pointer-arrow icon with 10px grey text **"Hover any element to see its logo"**.
- **On tile hover:** the technology's brand logo (≈ 72–80px, full colour) with its **name beneath (12px grey)** and a tiny mono caption under that (the family name, e.g. LANGUAGES). Logos change with a quick crossfade (scale .9→1, blur 6→0, 250ms).
- Logos verified in the recording: **Tailwind (teal waves), C++ (blue hexagon), Java (red/blue cup), MongoDB (green leaf), PostgreSQL (blue elephant), Spring Boot (green leaf), JWT (black radial-burst), Electron (atom).** Use brand logos for all tile entries that have one. For Core concepts (no brand logo) [UNKNOWN], show the 2-letter symbol large or a simple line icon.

### Behaviours [SEEN]
1. **Entrance:** tiles stagger in as the grid scrolls into view: each fades from opacity 0 + blur 8px + translateY 24px, ~28ms stagger in reading order (a wave that sweeps row 1 → row 4). Chips fade in just before.
2. **Tile hover:** tile lifts `translateY(−3px) scale(1.04)`, shadow deepens, 200ms. Preview panel updates.
3. **Family filter (hover a chip):** while the pointer rests on a chip, that chip goes solid `--ink` with white text, tiles **in that family keep full opacity and shade**, **all other tiles drop to ~14% opacity** (wash out to near-invisible, slight scale .98). The preview panel returns to its idle hint. Transition 350ms. When the pointer leaves the chips, everything returns to full. Verified sequence: Languages → Frontend → Backend → Databases. Also support click-to-pin for touch.
4. The "Core" chip highlight lights the bottom text-only row.

---

## 7. LOGO LIST FOR THE PREVIEW PANEL
Simple Icons slugs: `cplusplus, openjdk (or java), python, javascript, mysql/postgresql (SQL: use a generic "SQL" db icon), react, react (React Native: same atom, tinted), html5, css3, tailwindcss, nodedotjs, express, (REST API: generic), springboot, mongodb, postgresql, mysql, mongodb (Atlas), docker, git, redis, jsonwebtokens, postman, electron.`

---

## 8. SECTION 03: WORK ("Things I've built.")

**Label:** `03 ——— SELECTED WORK`
**Heading:** **"Things I've *built.*"** (≈ 64px)
**Top-right micro-copy** (right-aligned, 12px, `--muted`, max-width 280px, 2 lines): **"Three products across AI, ML operations and fashion tech. Hover a panel to open it."**

### Layout [SEEN]
A **horizontal accordion** of three panels in one row (full container width, height ≈ 440px, gap 12px). Exactly **one panel is open**; the other two are collapsed vertical "pills". **Default open: panel 01.** DOM order is always 01, 02, 03 left→right.

- **Open panel:** ≈ 78% of row width. Glass card (white @ 70%, radius 28, shadow). Two halves: **text left (~52%)** and **illustration right (~48%)** inside a warm-beige inner rounded rectangle (gradient `#efe9cf → #f7f4e8`, radius 22).
- **Collapsed pill:** ≈ 72px wide, full height, radius 28, white @ 55% glass. Contents: **number at the top** (mono "02"), **title rotated 90° reading bottom-to-top** (`writing-mode: vertical-rl; transform: rotate(180deg)`, 17px/600), and a **solid navy 28px circle with a white "+" at the bottom**.

### Interaction [SEEN]
- **Opening is hover-driven.** Moving the pointer onto a collapsed pill opens it; the previously open one collapses. When 02 is open, 01 is a pill on the left and 03 a pill on the right. When 03 is open, 01 and 02 are pills stacked on the left.
- **Animation (≈ 800ms):** widths animate with `--ease-out-expo` (flex-grow / Framer `layout`). The **outgoing panel's content fades + blurs out first (~150ms)**, so mid-transition frames look nearly empty. The **incoming panel's content fades in after the width settles** (~350ms delay), with its children staggering 60ms: eyebrow → title → description → bullets → chips → button → illustration.
- Keyboard focus also opens a panel.

### Panel 01: PolicyGuard AI
- Eyebrow (mono 10px): `01 —— LEGAL INTELLIGENCE · WEB · DESKTOP · MOBILE`
- Title: **PolicyGuard AI** (bold ≈ 36px)
- Description: **"AI-powered platform for analyzing privacy policies and legal contracts across web, desktop, and mobile applications."**
- Bullets (2 columns): Risk detection · AI risk scoring | Privacy alerts · Cross-platform experience
- Tech chips (small outlined pills with a tiny coloured dot/icon each): React.js · React Native · Electron.js · Node.js · Express.js · MongoDB Atlas · OpenAI API · Prompt Engineering · **+5**
- Button: primary **"View on GitHub ↗"** → `https://github.com/lohithadamisetti123/PolicyGuard-AI`
- **Illustration (mock UI):** a paper-document card with mono header **`PRIVACY_POLICY.PDF · AI SCAN`**, placeholder text bars (some thin pale, some thick **dark** = flagged lines). Two floating callout cards: **"HIGH: Data shared with third parties"** and **"MEDIUM: Retention period unclear"** (mono HIGH/MEDIUM label + 11px text). A dark circular **gauge** (≈ 64px) with an arc ring reading **"RISK 72"** (arc ≈ 72% filled). Caption `ILLUSTRATIVE UI` (mono 8px). **Animation [SEEN]:** a thin dark **scan line sweeps down the document** repeatedly (~3s loop) and the callouts gently bob; the gauge arc draws on when the panel opens.

### Panel 02: Software Release Risk Heatmap
- Eyebrow: `02 —— ML OPERATIONS · RANDOM FOREST`
- Title: **Software Release Risk Heatmap** (wraps to 2 lines)
- Description: **"Full-stack ML platform using Random Forest to classify software releases by risk level and visualize risk across teams and modules."**
- Bullets: Release risk classification · Real-time risk monitoring | Interactive heatmap dashboard · Team × module view
- Chips: React.js · TypeScript · Tailwind CSS · Node.js · Express.js · Python · FastAPI · scikit-learn · **+3**
- Button → `https://github.com/lohithadamisetti123/Software-Release-Risk-Heatmap`
- **Illustration:** a white rounded card with mono header `RELEASE RISK · TEAM × MODULE` and a **"● LIVE"** indicator (dot pulses) top-right. A **grid of tall rounded cells (≈ 9 cols × 5–6 rows)** in a grayscale ramp from near-black to pale. A floating legend card **"RANDOM FOREST"** with rows High / Medium / Low and dash marks. Along the bottom a **gradient bar** labelled LOW (left) → HIGH (right). Caption `ILLUSTRATIVE UI`. Cells slowly shimmer/re-shade.

### Panel 03: StarCloset
- Eyebrow: `03 —— MYNTRA BHARAT AI · FASHION INTELLIGENCE`
- Title: **StarCloset** bold, followed inline by *Myntra Bharat AI* in italic serif.
- Description: **"AI-powered fashion platform that uses user preferences, occasions, and budgets to generate personalized head-to-toe outfits using conversational AI, stylist personas, and a scalable recommendation engine."**
- Bullets: Conversational AI stylist · Occasion & budget aware | Stylist personas · Recommendation engine
- Chips: React.js · TypeScript · Tailwind CSS · Framer Motion · Go · Gin · PostgreSQL · Redis · **+2**
- Button → `https://github.com/lohithadamisetti123/weforshe-starcloset`
- **Illustration:** header mono `AI STYLIST`. A **navy chat bubble** reading **"Office day, under ₹3,000"**, then a reply card with **italic-serif** "The Minimalist —" followed by "here's a head-to-toe look." and a small progress dash. To the right, **outfit pieces** (cream shirt, dark trousers, black handbag) pop in with a stagger. Caption `ILLUSTRATIVE UI`. A large faint "M" glyph is partially visible at the far edge [EST].

### Link hover [SEEN]
Hovering "View on GitHub" shows the destination URL in the browser status bar (a normal `<a href target="_blank">`).

---

## 9. SECTION 04: CERTIFICATIONS ("Always learning.")

**Label:** `04 ——— CERTIFICATIONS`

### Layout [SEEN]
Two columns. **Left column is sticky** (stays in view while the list scrolls past): the heading **"Always / *learning.*"** stacked on two lines (≈ 64px; "Always" bold sans, "learning." italic serif lighter) plus the sub-copy **"8 certifications across databases, cloud, languages and data science."** (13px muted). **Right column** (starts ≈ 40% from left, ≈ 52% wide) is the list.

### The list [SEEN]
8 rows, each ≈ 76px tall, hairline divider between. Row anatomy: **mono 2-digit number far left (10px)**, then a **title (17px/500, `--ink`)** with a **12px grey issuer line under it**. On hover a trailing **↗** appears at the far right.

| # | Title | Issuer |
|---|---|---|
| 01 | MongoDB Certified Associate Developer | MongoDB |
| 02 | GitHub Foundations | Microsoft |
| 03 | CLA: Programming Essentials in C/C++ | CLA · C/C++ |
| 04 | HTML & CSS | Certiport · IT Pearson |
| 05 | Python & Introduction to Data Science | Cisco Networking Academy |
| 06 | Java Foundations | Oracle Certified Foundations Associate |
| 07 | JavaScript Essentials 1 & 2 | Cisco Networking Academy |
| 08 | Google Cloud Career Launchpad: Data Analytics Track | Google Cloud |

(08's title uses an em dash: "Google Cloud Career Launchpad — Data Analytics Track".)

### Hover behaviour [SEEN]
- A **single solid `--ink` navy highlight bar slides between rows** as the pointer moves. It is one shared element, not per-row backgrounds. During the move it momentarily **stretches over both rows** (stretch-then-settle, ~300ms spring) before landing on the new row. In Framer Motion, use `layoutId`.
- The bar **bleeds ~16px beyond the list's left and right** edges, has small corner radius (≈ 4px), and shows a slightly darker/thicker left edge.
- Hovered row text turns **white**, the number and issuer lighten, and the **↗ arrow** fades in at the right.
- When the pointer leaves the list, the bar fades out.
- Rows themselves also reveal with a 60ms stagger when the list enters.

---

## 10. SECTION 05: EXPERIENCE ("Education & experience.")

**Label:** `05 ——— EXPERIENCE`
**Heading:** **"Education & *experience.*"** (≈ 64px)
**Top-right micro-copy** (right-aligned, 12px muted, ~260px wide): **"From Kakinada to Surampalem to building real apps — one path, scroll to follow it."**

### Timeline layout [SEEN]
A **vertical centre line** (1.5px, `--ink`) down the middle of the container. It **draws progressively downward with scroll** (scaleY from 0, tied to scroll progress). At each milestone a **solid 14px navy dot sits on the line**. The layout **zig-zags**: the **big year number** sits on one side of the line and the **card** on the opposite side, alternating.

| Order | Card side | Year side |
|---|---|---|
| 2021 | LEFT | RIGHT |
| 2023 | RIGHT | LEFT |
| 2026 | LEFT | RIGHT |
| Next | RIGHT | LEFT |

**Year numbers:** Inter 700, ≈ 80px, tracking −0.04em, colour `#2a2d45`, placed beside the dot (≈ 24px gap).

### Cards (glass: white @ 60%, radius 22, padding 28, 1px white border, soft shadow, width ≈ 44% of container)
Anatomy: a **mono tag pill** top-left, a **mono date range** top-right, a **title (≈ 24px/600)**, an **organisation line (14px grey)**, then details.

1. **2021: EDUCATION**
   - Tag: `EDUCATION` (light grey pill)
   - Date: `2021 — 2023`
   - Title: **Intermediate (MPC)**
   - Org: Sri Chaitanya Junior College · Kakinada
   - Detail: "Score **90.60%**" (value bold)
2. **2023: EDUCATION**
   - Tag: `EDUCATION`
   - Date: `2023 — 2027`
   - Title: **B.Tech in Data Science**
   - Org: Aditya College of Engineering and Technology · Surampalem
   - Detail: "CGPA **9.07**" + a dark pill badge **"★ Department Topper"**
3. **2026: EXPERIENCE**
   - Tag: `EXPERIENCE` (**solid navy pill, white mono text**)
   - Date: `May — June 2026`
   - Title: **Full Stack Development Intern**
   - Org: Technical Hub Pvt Ltd
   - Bullets: "Trained in Full Stack Development with React Native." · "Developed web and mobile applications."
   - Tag chips (pale pills): React Native · Full Stack · Web · Mobile
4. **Next: "What's next"** (a lighter, **outlined/dashed-border** card with transparent fill, no glass)
   - Mono eyebrow: `WHAT'S NEXT`
   - Title: **Your team?**
   - Text: **"Open to full-stack roles and ambitious products."**
   - Button: primary pill **"Let's talk →"**
   - On the opposite side of the line, instead of a year, the word ***"Next"*** in **large italic serif** (≈ 64px, `--serif-accent`). The line ends at this node.

### Motion [SEEN]
- Each node's **year scales in** (0.85 → 1, blur 10 → 0, opacity 0 → 1) when the dot passes ~60% viewport height.
- Each **card slides in from its own side** (translateX ±48px → 0) with fade + blur 10 → 0, 900ms `--ease-out-expo`, 120ms after the year.
- Cards and years drift with scroll. The "Next" card finishes the section, then the page continues straight into Achievements with generous empty space.

---

## 11. SECTION 06: ACHIEVEMENTS ("Proud moments.")

**Label:** `06 ——— ACHIEVEMENTS`
**Heading:** **"Proud *moments.*"**

### Layout and scroll mechanics [SEEN]
- The section is **pinned (sticky for ≈ 400–500vh of scroll)**. While pinned, **vertical scrolling translates a horizontal track of cards leftward**. The heading stays put top-left. A **thin progress rule** to the right of the heading (top-right, ≈ 120px max) grows from 0 → full as the track advances.
- Track: cards ≈ **520×280px**, radius 28, gap 24px, vertically centred in the lower half. The first card starts ~6vw from the left; the next one peeks in from the right edge.
- **Active card** (the one in the "focus" position, left-of-centre): scale 1, full opacity, and its **icon tile gets a soft glow in the brand colour** (e.g. green glow behind HackerRank). Neighbours: scale ≈ .94, opacity ≈ .7, softer. Cards also tilt/shift slightly in Y with scroll progress.

### Card anatomy (glass: white @ 62%, 1px white border, soft shadow)
- **Counter** top-right (mono 10px): `01 / 06`
- **Icon tile** top-left: 64px white rounded-square (radius 18) with shadow, holding the platform logo.
- **Name** bottom-left (18px/600), then a **mono caption** (11px, tracking .15em), then a **12px grey description**.
- **Giant number bottom-right** (≈ 96px/700, tracking −0.04em). The trailing **"+" is smaller (≈ 48px) and light grey**, baseline-aligned. For text prefixes, the prefix ("No." / "Top") is smaller grey and the number is big.

### The six cards (in order)

| # | Name | Logo tile | Caption | Description | Big number |
|---|---|---|---|---|---|
| 01 | **LeetCode** | orange/yellow LC glyph | PROBLEMS SOLVED | Data structures, algorithms and daily practice. | **450+** |
| 02 | **CodeChef** | chef-hat logo | PROBLEMS SOLVED | Competitive programming across contests and practice. | **500+** |
| 03 | **GeeksforGeeks** | green GfG logo | PROBLEMS SOLVED | Core CS concepts and interview-style problems. | **280+** |
| 04 | **HackerRank** | green rounded square "H" | STARS EARNED | Stars earned across HackerRank skill certificates. | **20+** |
| 05 | **Department Topper** | trophy line icon | DATA SCIENCE DEPARTMENT | B.Tech in Data Science · CGPA 9.07 | **No. 1** |
| 06 | **Myntra WeForShe HackerRamp 2026** | flag line icon | TEAM FINISH | Built StarCloset — Myntra Bharat AI | **Top 100** |

### End of track [SEEN]
After card 06 the track ends with the italic serif phrase **"and counting"** (≈ 28px, `--serif-accent`) followed by a **44px solid navy circular button with a white "→"** (scrolls on to Contact). Then the pin releases and the page scrolls to Contact.

---

## 12. SECTION 07: CONTACT

**Label:** `07 ——— CONTACT`

**Heading (huge, ≈ 9–10vw, 700, tracking −0.05em, line-height .95), two lines:**
- Line 1: **"Let's build"** colour `--ink`.
- Line 2: **"something together."** same font and size but colour pale `--ghost` (a muted light grey, as if fading), ending in a **solid dark period** (the only dark character on the second line).

**Motion [SEEN]:** a **per-letter reveal**. As the heading enters, each character rises from below through a mask (`overflow: hidden` per word, letters `translateY(100% → 0)`) with blur/fade, staggered ≈ 20–25ms per character, line 2 starting after line 1. Mid-reveal frames show letters half-clipped at their bottoms.

**Nav:** while this section is in view, the nav's **Contact** item is the active pill.

**Beyond the heading [UNKNOWN]:** the recording ended before anything below was visible. Suggested defaults to add: a row with email link, GitHub, LinkedIn (ghost pills like About), and a small mono footer "© 2026 Lohitha Damisetti".

---

## 13. END-OF-VIDEO NOTE
The recording cuts to an unrelated Google-Doc-style how-to guide about generating the character image/video. **That is not part of the website. Ignore it.**

---

## 14. RESPONSIVE DEFAULTS [UNKNOWN: not shown, suggested]
- **< 1024px:** About collapses to one column (text → card → quick facts). Skills grid becomes 4 columns × 8 rows and the preview panel moves above the grid. Work accordion becomes a vertical accordion (tap to open). Timeline centre line moves to the left edge, all cards on the right. Achievements stays horizontal but is not pinned (native horizontal scroll-snap).
- **< 640px:** hero stacks. Character video on top (height 55vh), headline below at 15vw, CTAs full-width. Nav pill becomes a hamburger sheet. Hover-only behaviours (skills preview, chip filter, work accordion, cert highlight) become tap-to-activate.
- Respect `prefers-reduced-motion`: disable blur/transform reveals, the pendulum, and horizontal pinning.

---

## 15. FULL SCROLL CHOREOGRAPHY: ORDERED CHECKLIST (what a viewer experiences)

1. Page loads: ghost "LOHITHA", the talking character (hands in pockets → presenting gesture → hands clasped), left headline, right CTAs, pause button, fixed outlined logo and nav.
2. Scroll → hero slides up; logo collapses to a solid dark circle; nav "About" becomes active; the lanyard strap and clip descend between her feet and the About section.
3. About: heading + copy + buttons on the left, Quick Facts on the right; the ID card swings in and settles.
4. Click card → 3D flip to "What I am"; click again → flips back.
5. Scroll → card scrolls away; Skills heading blur-reveals; chips appear; 32 tiles ripple in.
6. Hover tiles → preview logos swap; hover chips → families light up and the rest fade.
7. Scroll → Work heading; accordion with PolicyGuard AI open and its scan-line animation running.
8. Hover pill 02 → panel morphs open (content fades out, widths animate, new content fades in); hover pill 03 → StarCloset; hover 01 → back.
9. Scroll → Certifications: sticky "Always learning." with the list scrolling; the navy bar slides between rows on hover. Nav shows no active item.
10. Scroll → Experience: line draws; 2021 (card left), 2023 (card right), 2026 (card left), "Next" (card right) each reveal with a giant year or the italic word.
11. Scroll → Achievements pins; vertical scroll slides six cards sideways; progress rule fills; "and counting →" ends it.
12. Scroll → "Let's build / something together." reveals letter by letter; nav "Contact" active.

---

## 16. KNOWN UNKNOWNS (decide sensibly, keep the aesthetic)
- Exact hex/px values (all [EST]).
- Whether hero audio plays and whether the video autoplays with sound.
- Hero entrance animation on first load.
- Contact section content below the heading.
- Whether the active nav pill slides or cross-fades.
- Whether chip filtering is hover-only or hover + click (spec: both).
- Preview-panel content for Core concept tiles (no brand logo).
- Mobile layouts.
- The email printed on the back of the ID card.
- Note: **the ghosted/doubled text edges seen on headings during scroll in the recording are screen-capture frame-blending artifacts, not a design effect. Do not recreate them.**
