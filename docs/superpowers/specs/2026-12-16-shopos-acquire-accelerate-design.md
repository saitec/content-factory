# ShopOS home: "We acquire agencies & accelerate them with AI"

Page: `/shopos-website` (module `src/modules/glass-home`). Branch `shopos-acquire-accelerate`.

## Why

ShopOS wants to read the way Long Lake (llmh.com) reads: a holding company that buys businesses and
makes them better with technology it builds itself, said plainly and with confidence. Today the page
says what ShopOS believes ("taste") but never shows the technology. The new claim, "We acquire
agencies & accelerate them with AI", needs proof on the page, and that proof is the product: the Studio
dashboard, the Warehouse, Sloosh, and the Warehouse working inside Claude and ChatGPT over MCP.

## Goals

- Lead with the claim: "We acquire agencies & accelerate them with AI."
- Show the real product, in two places (the user's choice, "Both places"):
  1. a new section on the dark room, three Long Lake-style pillars, each beside a real screen;
  2. the white story, where the paragraphs about memory, models and the harness show the real screens
     instead of the dot drawings.
- Calmer type, as Long Lake does: plain white, no silver shimmer.
- Copy across the page brought in line with the new claim.

## Non-goals

- No change to the 3D glass mark, the studio cards, the contact sheet or the contact page layout.
- No live embeds of the products (iframes): screenshots only, so nothing breaks or asks for a sign-in.
- No new generation spend unless a screen can't be captured.

## Anti-goals (a failure even if it works)

- The page reading as a SaaS landing page. It is still a holding company's home: copy first, screens as
  proof, not a feature tour.
- The same screenshot twice. The section and the story each show their own screens (see below).
- Any colour gradient on the mark; purple hovers; heavy shadows (standing preferences).
- Showing a real person's private data in a screen: crop out names, emails, credit balances.

## Approaches considered

- **A. A new section** with three pillars and screens. Adds proof without touching the tuned story.
- **B. Screens inside the white story**, replacing the dot art for memory, models and harness.
- **C. Live embeds** of the prototypes: rejected, heavy, brittle and some ask for a sign-in.

The user picked **A and B together**.

## The design

### 1. Hero

- Line: **"We acquire agencies & *accelerate* them with AI."** (two rows on desktop: "We acquire
  agencies &" / "*accelerate* them with AI.").
- Type: the sans stays plain white. The accent word stays in the serif italic but turns plain white:
  the brushed-silver gradient (`.gh-accent`, `.gh-silver`) goes everywhere on the page.

### 2. New section: "How we accelerate them" (dark room, after the studio cards, before the white)

Three pillars, one at a time as you scroll, text on the left and a screen on the right (on a phone,
text above, screen below). Copy (draft, the user may edit):

- **Built in-house.** We build the tools our agencies work in: a Warehouse that remembers every brand,
  and Sloosh, every image and video model in one place.
  Screen: **Warehouse home** (the folder shelves: Brand kit, Media, Ads, Moodboards, Reviews, Rules,
  Toolkit).
- **Built together.** Our engineers work inside each agency, building around how their best people
  already work. Brands brief, review and approve in one place.
  Screen: **Studio dashboard home** ("What do you need?", the review queue).
- **Works where you work.** The Warehouse plugs into Claude, ChatGPT, Cursor and Codex, so every
  tool you use knows the brand.
  Screen: **Warehouse "Use it in Claude or ChatGPT" panel.**

Screens sit in a simple rounded frame with a soft shadow, captured at 2x, served as webp.

- **Behind the pillars** (builder's call): the empty dark room with its twinkling dots, the mark
  already gone with the cards. DOM over the canvas only; no change to the WebGL scene.
- **Scroll** (from the user's standing preference): free scrolling that settles gently onto the
  nearest pillar once it stops, the same as the studio cards. Never one gesture per pillar. Each pillar
  is a new resting stop on the timeline; the white sheet, `#story` and the nav anchors move later.
- **Reduced motion**: the three pillars stack in normal flow (outside the pinned stage), all visible.
- **Phones** (builder's call): each screen gets a tighter phone crop from the same 2x capture (the
  part that matters: the shelves, the review queue, the two connector steps), served with `<picture>`.

### 3. The white story

Story copy, revised to the new claim (the user may edit):

1. drafts: "AI can make a thousand drafts. Knowing which one is right is **taste**." (unchanged)
2. acquire: "So ShopOS **acquires agencies with taste**, and accelerates them with AI." (stickers stay)
3. memory: "Every agency gets **a Warehouse**, so nothing a client has taught them is lost."
   Art: a close crop of one Warehouse folder open (its files), replacing the dot folders.
4. models: "**Every model** in one place, in Sloosh, the best one for each job."
   Art: Sloosh's models page (sloosh.ai/models), replacing the model tiles.
5. harness: "And **it works inside Claude and ChatGPT**, with the brand's taste built in."
   Art: a chat card built in HTML (not a copy of either app's UI): someone asks for three launch
   captions in the brand's voice, a line shows the Warehouse being read (Brand kit, Rules), then the
   answer. Labelled "In Claude" / "In ChatGPT" in text, no third-party logos.
6. human: "The machines do the making. Taste stays human." (unchanged)

Different screens from section 2: the story shows an open folder, the models page and a chat; the
section shows the Warehouse home, the Studio home and the connect panel.

### 4. Other copy

- Nav: "Studios", "What we do" stay; add "Product" pointing at the new section.
- Footer about line: "ShopOS acquires agencies with taste and accelerates them with AI: a Warehouse
  for every brand, every model in Sloosh, and all of it inside Claude and ChatGPT."
- Page title: "ShopOS · We acquire agencies & accelerate them with AI" (was "Prototype · Glass home").

## Where the screens come from

- Warehouse home, an open folder and the connect panel: https://wearhouse-livid.vercel.app/ via its
  Flows menu (no sign-in; demo brand "Olio Pizza").
- Studio dashboard: the user's artifact "ShopOS Studio" (demo brand user "Priya").
- Sloosh models page: https://sloosh.ai/models (public).
- Captured with the built-in browser at 1440×900, 2x, cropped, saved under
  `public/images/glass-home/product/`.

## Constraints

- Next.js in this repo has breaking changes: read `node_modules/next/dist/docs` before new APIs.
- The page's scroll timeline (`lib/timeline.ts`, `useGlassScroll.ts`) drives every section; the new
  section must take its own span on it and shift the white sheet and story later.
- Reduced motion: pillars show all at once, no slide-in.

## Left to the builder

- Exact scroll span per pillar, and the slide-in motion (keep it calm, Long Lake-like).
- Screen frame details (radius, shadow), within "soft shadows".
- How the story's art pieces sit around the text (a single framed screen per side is fine).
