# ShopOS home, restarted: a human, doodly page

**Status:** approved by the user on 2026-12-16 ("Story works, go").

## Why

On a call, Sai called `/shopos-website` his main site, and found it dark, cluttered and too wordy. The hero shader "looks like a welding factory". The user wants to let go of the glass/dark build and restart it as something more human, doodly and naive, in the manner of Little Plains (littleplains.com). The page flow stays roughly the same.

## The story (approved copy)

1. **Hero.** "We roll up taste." is visible on load, with no "scroll to explore". Under it: "A collective of creative studios who get AI, and get it done for you." A soft, pearly iridescent shader sits behind it.
2. **What ShopOS is.** "The best creative studios in the world, under one roof. They get AI. They get outcomes." A doodle of little studios around one table.
3. **Why we exist.** One line per screen, each with its own doodle:
   - "The internet is filling up with bots, talking to bots."
   - "Moving at the speed of AI shouldn't mean making AI slop."
   - "So we find studios with taste, bring them in, and supercharge them."
   - "So brands can make and sell more, and still feel human."
4. **Check out the studios.** A doodled "Check out the studios →" wipes into a bento grid of Herd Unherd, Content Factory, Crafeed, 4Lunches, KTLG and Sloosh.
   - Jammie stays in the code, commented out.
   - The Warehouse is not listed as a company.
5. **A brand is a world model.** "A brand is more than a kit. It's who it talks to, what it's tried, what worked, and why. Each one gets a Warehouse that remembers it all, and every studio and every AI tool, Claude and ChatGPT included, works from it." It shows the Warehouse screen with handwritten notes around it.
6. **Footer.** A line drawing of where we work, then "Tell us what you're building.", the email, and doodled social icons.

## Goals

- Something human: paper white, serif type, colourful hand-drawn line doodles, a lot of air.
- Short text, one idea per screen, no clutter.
- It toggles between light and dark: the studios wipe into a dark ink room, then the page goes back to paper.

## Non-goals

- The contact page (`/shopos-website/contact`) keeps its current look for now.
- No new image generation: the doodles are drawn as SVG, so they cost no credits.

## Anti-goals

- Glossy, techy or "AI-looking".
- Long paragraphs.
- Purple hovers or harsh shadows.
- Copying Little Plains' words or drawings: we take the manner, not the work.

## Approaches considered

- **A. A new module, `src/modules/shopos-paper`, that the route renders (chosen).**
  - A clean restart, as the user asked.
  - The glass-home module stays for the contact page and its page mask, and as history.
  - Studio images and logos are reused from `public/images/glass-home`.
- **B. Restyle glass-home in place.** Rejected: its pinned 3D stage, dot paper and story timeline are exactly what is being let go, and unpicking them costs more than starting clean.
- **C. Generated raster doodles (image model, then traced).** Rejected for now:
  - it costs credits and needs a quote;
  - traced art is hard to animate cleanly;
  - hand-written SVG gives the naive look and can draw itself in.

## Design calls (mine, open to correction)

- **Type:**
  - Newsreader (serif) for everything that's said;
  - Kalam (a handwriting face by the Indian Type Foundry) for the doodle notes;
  - Instrument Sans for small labels.
- **Colours:**
  - paper `#fbfaf7`;
  - ink `#1d2340`, a deep navy, not black;
  - doodle crayons: blue `#2f6fe4`, sun `#f5b82e`, pink `#ef6fa3`, green `#3fae6a`, red `#e5533d`, lilac `#a98be8`.
- **Hero shader:**
  - a raw WebGL fragment shader of a thin-film, pearl-like iridescence: pale pastel bands drifting slowly over near-white;
  - it is never orange or fiery;
  - under reduced motion, or without WebGL, it shows a still CSS gradient.
- **Doodles:**
  - inline SVG strokes with round caps, slightly wobbly paths, and a subtle turbulence filter;
  - each draws itself in (stroke dash) when it scrolls into view;
  - under reduced motion they appear drawn.
- **Why lines:**
  - each line sits in its own screen-tall block;
  - the words fade up from a soft blur as the block enters, and the doodle draws beside them.
- **Studios wipe:**
  - a sticky stage: the "Check out the studios →" line sits on paper;
  - as you scroll, a dark ink panel grows from a circle at the arrow until it fills the screen;
  - the bento grid then rises in;
  - reduced motion skips the wipe and shows the dark section.
- **Bento:**
  - a 12-column grid with uneven tile sizes;
  - each tile shows the studio's poster (Sloosh plays its loop), its logo or name, and one short line;
  - tiles with a link open the studio's site;
  - tiles round to 20px, with soft shadows only.
- **Footer place:** Bengaluru, because Crafeed's office there is the one address the repo knows. It is a naive drawing of a low building, a rain tree and an auto-rickshaw. Swap it if ShopOS sits elsewhere.
- **Nav:**
  - a small paper pill with the wordmark, Studios, What we do and "Get in touch";
  - it inks over (inverts) while over the dark studios room;
  - CTAs keep a letter-roll text hover.
- **Product cards:** the three product cards are dropped. The Warehouse moves to section 5, and Sloosh is in the grid.

## Left to the builder

The exact doodle drawings, spacing, easing, and how each tile reads on a phone (one column).

## Revision, 2026-12-16 (after the first look)

The user found the colours bad: no rainbow, and no blue, grey or brown tints. They asked for black and white, and for the type to follow Little Plains more closely. This revision replaces the type, colour and bento calls above.

- **Colour:** white `#fff` and black `#000` only. Greys are black or white at 60%. The doodles are one black line, the hero sheen is silver with no hue, and the studios room is black.
- **Type:** Little Plains uses two faces, Jjannon Display (a light old-style serif, 18px text, 32–54px statements, italic for emphasis) and Söhne (a light sans, for small things). Here they are Crimson Pro 300/400 with italics, and Inter 300/400. The handwriting face is dropped.
- **Grid:** each section has a small label in a sticky left rail (28%) and its content in one column beside it. On a phone the label sits above the section.
- **Studios:**
  - rows of two (7/5, 5/7, 6/6) with every picture in a row the same height;
  - the name, "Visit ↗" and the line sit under the picture, not on a card.
- **After the footer:** the ShopOS wordmark spans the full width with only its top half showing.

## Revision 2, 2026-12-16

- **Intro:** a human start after the hero. A doodle of someone lying on the grass drawing sits above one paragraph about what ShopOS is. The paragraph writes itself in with the scroll, word by word from faint grey to black, as Little Plains' intro does.
- **Colour in the doodles:** lines stay mostly black. A few take one of four plain colours: sun yellow, leaf green, sky blue, brick red. The page itself stays black and white.
- **Why we exist:** the four lines sit in a 2×2 grid on one screen instead of four tall rows.
- **Studios:** every card is the same size, three to a row at 4:3, captions under each.
- **Brand world:** three pinned pieces of the Warehouse (the kit, a search, the home) sit beside the words instead of one full screenshot.
- **Length:** the wipe is shorter (165svh).
- **Open:** the user named a scroll reference, "Khatul Kola's website". It isn't found yet and is waiting on a link.

## Revision 3, 2026-12-16

- **Hero:** the hero is a soft blue sky with drifting white clouds, fading to white at its foot. The whole sky fades out as the hero scrolls away. A CSS sky stands in when WebGL can't run.
- **Why we exist:** this follows atulkhola.com.
  - A big italic heading sits inside a yellow crayon loop.
  - Below it, four lines in one centred column. Each waits in grey and lights up when it reaches the middle of the screen.
  - The lit line's key words get a yellow crayon underline.
  - Its doodle pops into the margin, right then left. On a phone the doodle sits above its line.
- **Studios wipe:** an eight-point star, after the asterisk in the ShopOS mark, comes out of the arrow. It starts small, spins half a turn as it grows, and blacks out the screen. The wipe has 220svh of room so it can be read.
- **Footer wordmark:** a third of the page wide (min(34vw, 460px)), centred, with its top half showing.
