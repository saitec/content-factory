# ShopOS Paper Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Rebuild `/shopos-website` as a human, doodly paper page that follows the approved six-part story.

**Architecture:** A new module, `src/modules/shopos-paper`, that the route renders.
- It is built from client components, with one CSS file scoped under `.sp`.
- Copy lives in `content.ts`.
- The scroll maths are pure functions in `lib/`, tested with `node --test`.
- `glass-home` stays in place for the contact page and `PageMask`.

**Tech stack:**
- Next.js app router;
- `next/font/google` (Newsreader, Kalam), with Instrument Sans from glass-home's local file;
- Lenis (already in `smooth-scroll.tsx`);
- raw WebGL for the hero shader.

**Spec:** `docs/superpowers/specs/2026-12-16-shopos-paper-home-design.md`

## Global Constraints

- **Copy:** the story text exactly as in the spec.
- **Studios:** Herd Unherd, Content Factory, Crafeed, 4Lunches, KTLG and Sloosh, in that order.
  - Jammie stays in `content.ts`, commented out.
  - The Warehouse is never a studio.
- **Colours:**
  - paper `#fbfaf7`, ink `#1d2340`;
  - crayons: blue `#2f6fe4`, sun `#f5b82e`, pink `#ef6fa3`, green `#3fae6a`, red `#e5533d`, lilac `#a98be8`.
- **No purple hovers; soft shadows only.**
- **Reduced motion:** the shader is a still gradient, doodles show drawn, there is no wipe, and the text is simply visible.
- **No image generation.**

## Review Focus

- **Reduced motion and no WebGL:** the hero must still show the headline and a pearly background.
- **Phone (375px):** the bento is one column, the doodles must not cover the text, and the wipe must still end fully dark.
- **Fast scrolling past the wipe:** the panel ends fully open, never stuck half-way.
- **Nav over the dark room:** it stays readable (it inverts).
- **Studio tiles without a link (4Lunches):** not clickable, and no broken anchor.

---

### Task 1: Module, content, scroll maths, route

**Files:**
- Create: `src/modules/shopos-paper/content.ts`;
- Create: `lib/scroll.ts` and `lib/scroll.test.ts`;
- Create: `lib/fonts.ts`, `components/PaperHome.tsx`, `index.ts` and `shopos-paper.css`;
- Modify: `src/app/shopos-website/page.tsx` to render `PaperHome`;
- Modify: the title in its metadata.

**Interfaces, produced:**
- `content`, with fields hero, intro, why[], studios[] (`Studio {id, name, line, poster, video?, link?, logo?, size: 'wide'|'tall'|'small'|'full'}`), world, footer and nav.
- `progress(top: number, height: number, vh: number): number`: how far a sticky section has scrolled, clamped to 0..1.
- `wipeRadius(p: number, w: number, h: number): number`: the circle's radius in px. It is 0 at p ≤ 0.1 and covers the screen at p ≥ 0.8.

**Steps:**
- [ ] Write the tests in `scroll.test.ts`:
  - `progress` is 0 before the section, 1 past it, and 0.5 half-way;
  - `wipeRadius(0.05)` is 0, and `wipeRadius(0.6, 1440, 900)` is ≥ the diagonal (1698);
  - `content.studios` ids equal the ordered list, with no `jammie` and no `warehouse`.
- [ ] Run `node --test src/modules/shopos-paper/lib/*.test.ts`. Expected: FAIL (the module is not found).
- [ ] Implement, then run again. Expected: PASS.
- [ ] Commit.

### Task 2: Hero

**Files:** `components/Hero.tsx`, `components/Iridescence.tsx` and `components/Nav.tsx`.

- **The shader:**
  - a full-screen canvas over a pearl gradient;
  - thin-film colour from `0.5 + 0.5*cos(6.283*(t + vec3(0,.33,.67)))`, mixed about 22% over near-white;
  - the bands are driven by slow fbm noise, at DPR ≤ 1.5;
  - it pauses off screen.
- **Hero copy:** the headline in Newsreader at about 9vw, with the subline. A CTA leads to contact.

Check: visible on load, and nothing says "scroll".

### Task 3: Doodles, intro and why

**Files:** `components/Doodle.tsx` and `components/doodles.tsx` (path sets: studios, bots, slop, lift, heart, arrow, globe, bengaluru), plus `components/Intro.tsx` and `components/Why.tsx`.

- **Doodle:**
  - takes `name` and draws the strokes with `pathLength=1` and `stroke-dasharray:1`;
  - its `--d` goes 1→0 when it is in view (IntersectionObserver), staggered per stroke.

### Task 4: Studios wipe and bento

**Files:** `components/Studios.tsx`.

- **The stage:**
  - the section is a sticky stage 250svh tall;
  - `progress` → `wipeRadius` → `clip-path: circle(r at x y)` on the ink panel;
  - the bento rises in once p > 0.55.
- **The nav:** gets `data-dark` while the ink panel covers it.
- **Phone:** one column.

### Task 5: World model and footer

**Files:** `components/WorldModel.tsx` and `components/Footer.tsx`.

- **World model:**
  - the Warehouse screen (`/images/glass-home/product/warehouse-home.webp`, with its phone crop);
  - four Kalam notes with doodled arrows: who it talks to, what it's tried, what worked and why, and Claude & ChatGPT read from here.
- **Footer:**
  - the Bengaluru doodle, "Tell us what you're building.", hi@shopos.ai and the doodled socials;
  - © 2026 ShopOS.

### Task 6: Verify

- Run tsc, lint, `node --test` and build.
- Use the browser at 1440×900 and 375×812, including fast-scrolling through the wipe.
- Check reduced motion headless.
- Commit; do not push.
