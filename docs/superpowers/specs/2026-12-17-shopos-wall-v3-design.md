# ShopOS home V3: the wall

Branch `shopos-v3-wall`, cut from the folio (`shopos-acquire-accelerate` @ 9322b03). The folio stays there for later.

## Why
Sai asked for a third take: reverse-engineer davidwhyte.com/experience and make "primitive art with a modern twist" from our own things, carrying our content the way that page carries David Whyte's.

## What the reference does (taken apart)
- **Loader:** a thin ring fills around the word "Loading", with one serif promise line below it.
- **Experience:** a fixed Three.js canvas (r149) and a long landscape on watercolour paper. Paper normal and matcap textures, baked noise, "ink" and "dry" LUTs.
  - Scrolling moves the camera along the land. Each painting (tree, cows, walker, sheep, viaduct) has a `startAt` along the path and paints itself in: water droplets reveal it through noise layers.
  - The cursor wets the paper (a fluid sim).
  - Holding on a painting reveals a video of the real place, with a Back button.
  - Poem fragments in Canela Text sit between the paintings, along with a small place label ("Dales with Cows").
  - There's a "Scroll to explore" button and a sound toggle.
- **After:** the canvas ends and plain HTML follows:
  - a header and pitch;
  - three benefit rows (title + line);
  - two CTAs, each with an indication line;
  - an FAQ accordion;
  - a footer with share, a subtitle, the big name, "Restart the experience" and awards.
- **Look:** warm grey paper, black ink, Canela Text (light serif) with Roobert (grotesk), little chrome.

## Ours: rock art that paints itself like a diffusion model
- **Primitive:** rock-shelter painting in the Bhimbetka manner, in red ochre, yellow ochre, charcoal and kaolin white, on a warm stone wall: stick people, horses, deer, sheep, hand stencils, spirals.
- **Modern twist:** each painting arrives the way an image model makes one.
  - It starts as pigment noise across its patch of rock, then denoises step by step into the figure, while a small cobalt counter ticks "step 18 / 30".
  - The x-ray patterns inside the animal bodies are drawn as a fine cobalt grid.
  - The cursor wets the rock, which darkens the stone and lifts the colour, as real rock art does when wet.
- **Hold on a studio painting:** the real studio's work bleeds through, with a Visit link and Back. Every studio also has a "See the work" button, so this isn't mouse-only.

## Order along the wall
1. Hand stencils, with "We're ShopOS." and the promise line. "Scroll to explore".
2. "The internet is filling up with bots talking to bots." Two square-headed figures face each other.
3. "Moving at the speed of AI shouldn't mean making slop." A rider on a horse.
4. "So we find studios with taste, bring them in, and supercharge them." People round a fire under a shelter.
5. Six studios, one painting each, with name, meta, line and "hold to see the work":
   - **Herd Unherd:** a herd with one pink sheep.
   - **Content Factory:** a sun and a figure making a mark for each day.
   - **Crafeed:** archers and a deer.
   - **4Lunches:** dancers in a ring and sound arcs.
   - **KTLG:** a row of pots, one chosen.
   - **Sloosh:** one figure repeated in clones.
6. Warehouse: a big spiral holding small marks from every studio, with "A brand is a world model." and its line.
7. A cobalt hand beside the ochre ones: "Let's make something with taste."

Then plain HTML, as the reference has it:
- Work with ShopOS: header and pitch.
- What you get: three rows.
- Two CTAs.
- Five questions.
- Footer: share, "Studios with taste", a big ShopOS, "Paint the wall again", socials and credit.

## Calls I made
- Three.js (already in the repo), plain rather than R3F. One orthographic camera over a long wall with a procedural stone shader.
- Paintings are drawn with Canvas 2D daubs into textures, so no images and no credits are spent.
- A sticky section, with scroll position mapped to camera x. Paint progress only rises and eases over time, so a fast scroll still shows the painting happen.
- Text is HTML laid over the canvas, so it stays readable, selectable and accessible.
- Type: Newsreader light (a stand-in for Canela) and Hanken Grotesk (for Roobert).
- No sound: we have no audio. Easy to add later.
- Reduced motion: paintings arrive fully painted, with no grain and no wetting.
- No WebGL: the wall shows as a plain stone colour, and the text and buttons still work.
- Phone: the same wall, sized so a painting fills the width, with labels under it.
- Copy: the wall lines come from our about text. The FAQ and the three rows are my wording, open to edits.
