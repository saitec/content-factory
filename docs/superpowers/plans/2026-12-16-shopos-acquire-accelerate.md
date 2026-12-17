# ShopOS "acquire & accelerate" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** New hero claim, plain white type, a three-pillar product section on the dark room, and real
product screens in the white story.

**Architecture:** The pinned stage's scroll timeline (`lib/timeline.ts`) gains three pillar stops
between the last card and the white sheet; a new `Pillars` DOM layer reads `--gh-pillars` and
`--gh-pillar` from the track. The story's memory, models and harness scenes become hand-placed
"screens" (framed screenshots, and an HTML chat card), placed like the stickers.

**Tech Stack:** Next.js app router, React, plain CSS (`glass-home.css`), Lenis; Node's `node:test`
for the timeline; headless Chrome over CDP (Node's global WebSocket) for screen captures.

**Spec:** `docs/superpowers/specs/2026-12-16-shopos-acquire-accelerate-design.md`

## Global Constraints

- Hero copy exactly: "We acquire agencies &" / "*accelerate* them with AI."
- No silver gradient anywhere on the page: `.gh-accent` and `.gh-silver` become plain white text.
- Free scroll that settles onto the nearest stop; never one gesture per pillar.
- Soft shadows only; no purple; no colour on the mark.
- Screens: crop out personal data (names, emails, credit balances, account initials).
- No third-party logos on the chat card; "In Claude" / "In ChatGPT" in text.

## Review Focus

- Nav "What we do" and "Product" anchors land on the right place after the timeline grows.
- Opening `/shopos-website#story` from the contact page still lands on the first story paragraph.
- Reduced motion: pillars all visible in normal flow; story screens shown without pops.
- Phone (375×812): pillar text and screen both fit one screen; story screens don't cover the text.
- A pillar screen that fails to load leaves the text readable (frame has its own dark fill).

---

### Task 1: Timeline with pillar stops

**Files:**
- Modify: `src/modules/glass-home/lib/timeline.ts`
- Create: `src/modules/glass-home/lib/timeline.test.ts`
- Modify: `src/modules/glass-home/lib/useGlassScroll.ts` (write `--gh-pillars`, `--gh-pillar`)

**Interfaces:**
- Produces: `PILLARS = 3`; `Stops` gains `pillar0: number`; `Stage` gains `pillars: number` (0..1,
  the section's presence) and `pillar: number` (fractional, `s - pillar0`).
- `stops(cards)`: `pillar0 = last + 1`, `whiteFrom = pillar0 + PILLARS - 1 + 0.35`.
- `stageAt`: `pillars = min(ramp(s, last + 0.5, last + 0.9), 1 - ramp(s, whiteFrom - 0.15, whiteFrom + 0.25))`.
- `restStops` includes `pillar0 + i` for i in 0..2, between the last card and `whiteTo`.

- [ ] Test `timeline.test.ts` (node:test): with 7 cards, `stops(7).pillar0 === CARD0 + 7`;
  `snapTarget(pillar0 + 0.4, pillar0, 7) === pillar0 + 1`; `snapTarget(pillar0 + 0.02, pillar0, 7) === pillar0`;
  `stageAt(pillar0 + 1, 7).pillars === 1` and `.cards === 0`; `stageAt(stops(7).whiteTo, 7).pillars === 0`.
- [ ] Run `node --test src/modules/glass-home/lib/timeline.test.ts`: fails.
- [ ] Implement; run again: passes. `tsc --noEmit` clean.
- [ ] Commit.

### Task 2: Capture the product screens

**Files:**
- Create: `scripts/glass-home/capture_product.mjs` (CDP: launch Chrome headless, 1440×900 @2x)
- Create: `public/images/glass-home/product/*.webp`

Screens (desktop crop, and `-phone` crop of the part that matters):
`warehouse-home`, `studio-home`, `connect` (pillars); `warehouse-folder`, `sloosh-models` (story).
Sources per the spec. Studio artifact: serve its files locally (read with the artifacts tool) or
capture from the claude.ai page's frame. Crop out "Vedant", "Priya"/"PS" avatars where they show
personal data (demo names may stay if fictional; the signed-in user's name may not).

- [ ] Capture, crop with PIL to webp (q≈82), check each by eye.
- [ ] Commit.

### Task 3: Hero, type and copy

**Files:** `content/glass-home.json`, `glass-home.css`, `components/Nav.tsx` only if links are not data-driven.

- [ ] Hero line per Global Constraints; story copy, footer `about`, `meta.title`, nav "Product"
  (`/shopos-website#product`) per the spec's sections 3–4.
- [ ] `.gh-accent` and `.gh-silver`: drop gradient and background-clip; `color: #fff` (on white
  surfaces they inherit ink). Check the contact title still reads.
- [ ] Commit.

### Task 4: Pillars section

**Files:**
- Create: `src/modules/glass-home/components/Pillars.tsx`
- Modify: `components/GlassHome.tsx` (render inside `.gh-stage`; `#product` anchor at `pillar0`)
- Modify: `glass-home.css`, `content/glass-home.json` (`pillars: [{ id, title, body, screen, phone, alt }]`)

**Interfaces:** consumes `--gh-pillars`, `--gh-pillar` from Task 1; images from Task 2.

- [ ] Each pillar: text left (title in sans, body), framed screen right; a pillar's own visibility
  `clamp(1 - |pillar - i| * 1.6)` in CSS (`calc` on the vars), sliding up 24px as it comes.
  Phone (≤ 760px): text top, screen below. `<picture>` with the phone crop.
- [ ] Reduced motion: section renders after the track in normal flow, all three stacked.
- [ ] Check at 1440×900 and 375×812 in the browser; commit.

### Task 5: Screens and chat card in the story

**Files:** `lib/story.ts`, `components/Story.tsx`, `glass-home.css`.

**Interfaces:** `StoryScene` gains `{ screens: Screen[] }` where
`Screen = { src?: string; chat?: 'claude' | 'chatgpt'; aspect: number; x: number; y: number; h: number; r: number; phone: [number, number] }`,
placed by the sticker branch of `frame()`.

- [ ] memory: Warehouse open folder (left), Warehouse home search results or README (right).
  models: Sloosh models page, two crops (left/right). harness: chat card "In Claude" (left), "In ChatGPT" (right).
- [ ] Remove `dots: 'memory' | 'harness'` from those scenes (the dot drawers stay in `storyDots.ts`
  untouched unless now unused, then delete them).
- [ ] Chat card: a user bubble ("Three launch captions for Olio Pizza's new menu, in our voice."),
  a tool line ("Reading the Warehouse · Brand kit, Rules"), an answer with three short captions.
- [ ] Check desktop, phone, reduced motion; commit.

### Task 6: Verify and ship

- [ ] `tsc --noEmit`, `pnpm lint`, `pnpm build` clean; `node --test` passes.
- [ ] Browser: scroll the whole page at 1440×900 and 375×812; anchors from the nav and from
  `/shopos-website/contact` links; reduced motion.
- [ ] Push, open PR with the summary and screenshots.
