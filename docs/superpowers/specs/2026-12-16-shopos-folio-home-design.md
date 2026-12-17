# ShopOS home: a folio on white paper

Date: 2026-12-16. This replaces the blue cutting-mat page (`2026-12-16-shopos-mat-home-design.md`). The user said that page copied atulkhola.com too closely and "the blue version is irrelevant".

They sent four references and asked to take elements from each, tweaked: clean and simple, a little naive, with plain motion. They also pointed to lusion.co. They liked one reference's border and how the lower part of a page was laid out.

## What each reference gives us

- **Belle** (designer folio): the hero.
  - A warm white page.
  - A centred serif line: a black opener, then the rest in warm grey.
  - Bold, black hand-drawn doodles (sparkles, stars, hearts, clouds, curls, dots) arc round it. A few are filled with flat colour (sky blue, tomato, lime), the fill slightly off the line like a print.
  - A dark "Let's chat" pill sits beside a small two-line status.
  - A long ground line runs underneath with a little scene drawn on it.
- **Gimaev Folio:** the about section.
  - A clean white card with a narrow left column: name, a volume line, years in grey.
  - Large plain sans text on the right under a small grey label.
  - A row of info cards below: a grey card of labelled facts, a photo, and an outlined card with an email in a colour and a live local time.
- **marijanapav, "The weight of paper":** the studios.
  - An open notebook. The left page is lined, with a serif title, a short text and a handwritten "select a stamp to see the details" with an arrow.
  - The right page is grid paper with perforated stamps scattered on it. It has "organize" and "shuffle" in handwriting, coloured tabs down the edge, binder holes along the spine, and a thin mono footer.
- **ADI, 1999:** the border and the Warehouse.
  - A white page inside a dark navy frame. This is the border the user liked.
  - Mono nav with a hand-drawn box round the current item.
  - A collage in the middle: photos with white borders, a paper clip, postmarks and blue-ink doodles.
  - Blue-ink handwritten labels with a word struck through ("ITALY, ~~NEW YORK~~, DUBLIN").
  - A mono credit line at the foot.
- **Lusion:** restraint.
  - Clean sans copy, pill buttons, rounded media cards.
  - Small "+" registration marks on a hairline between sections.
  - Smooth, quiet motion.

## The page

1. **Frame:** the page is warm white (`#fffdf9`), set inside a fixed navy frame (`#16213b`, 16px). Everything scrolls inside it.
2. **Nav:** the ShopOS wordmark is in the centre, with mono links either side: studios and about on the left, warehouse and contact on the right. A hand-drawn box appears round a link on hover.
3. **Hero (Belle):**
   - "Hello! We're ShopOS," in black serif, then "we roll up taste: the best creative studios, supercharged with AI." in warm grey.
   - Doodles arc round it.
   - "Let's chat" pill with "Say hi / hi@shopos.ai".
   - A ground line with a little shop (striped awning, ✱ in the window), a tree and a sleeping cat.
4. **"+" hairline** (Lusion), between sections.
5. **About (Gimaev):**
   - Left: "ShopOS ✱ Folio", "Studios with taste, vol. 1", "2025 — 2026".
   - Right: the "About us" label, then the story in plain sans: hello; a collective of the best studios under one roof; bots talking to bots; AI slop; we find studios with taste and supercharge them; so brands still feel human.
   - Cards:
     - facts: studios, works with, based in, what we want;
     - a studio picture;
     - email and Bengaluru's live time.
6. **Studios (stamp book):**
   - The left page has the title, a short line, and either the handwritten prompt or the chosen studio's details (meta, name, line, tags, Visit).
   - The right page is grid paper with the six studios as perforated stamps. "organize" puts them in a neat grid; "shuffle" scatters them anew.
   - Tabs down the edge (all, brand, ads, product, voice) fade out the stamps that don't match.
7. **Warehouse (ADI collage):**
   - "~~a brand kit~~" struck through in mono, above "A brand is a world model." in blue pen with an underline.
   - A centred collage of three Warehouse shots, a paper clip, a blue postmark and blue-ink doodles.
   - Blue handwritten labels: "who it talks to, what it's tried, what worked", and "read by: every studio, ~~guesswork~~, Claude & ChatGPT".
8. **Footer (Belle and ADI):**
   - "Let's make something with taste." in serif.
   - The chat pill and email.
   - Mono socials.
   - The mono credit line.
   - The half ShopOS wordmark at the bottom, a third of the page wide.

## Type and colour

- **Type:**
  - Newsreader for serif lines.
  - Inter for clean text and UI.
  - Courier Prime for mono labels and nav.
  - Nanum Pen Script for handwriting, in blue ink (`#2547b5`).
- **Colour:**
  - Ink `#1d1a17`, warm grey `#8a847d`.
  - Doodle fills: sky `#8fb9f2`, tomato `#ff5533`, lime `#b8d65b`, butter `#ffd35c`.
  - Navy only in the frame.

## Motion

Plain:
- things fade up a few pixels as they arrive;
- doodles pop in one after another on load;
- stamps glide when organized or shuffled;
- hovers lift gently.

There is no pinning, no wipes and no shaders. Under reduced motion everything is simply there.
