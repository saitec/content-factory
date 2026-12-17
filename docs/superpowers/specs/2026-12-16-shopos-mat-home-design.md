# ShopOS home on the cutting mat

Date: 2026-12-16. This replaces the paper home (`2026-12-16-shopos-paper-home-design.md`). The user wasn't happy with the paper home's font, its doodle lines or its cards. They asked to study atulkhola.com in depth and rebuild on its system.

## What atulkhola.com does

These values were read from the live page at 1440×900.

- **The screen:**
  - The page is black.
  - A fixed panel sits on top of it, inset 14px with a 30px radius.
  - The panel is a green cutting mat, `rgb(23 112 69)`. It has a fine grid, a heavier line every few squares, and ruler numbers (1–33 across, 1–20 down) printed along its edges.
  - Everything scrolls inside the panel, so the black frame never moves.
- **Type:** there are three faces, each with one job.
  - **SF Rounded 500, white:**
    - the story paragraphs, 36px, centred, about a 540px column;
    - card titles, 43px/45px;
    - card body copy, 24px/34px.
  - **Geist Pixel, 14px, uppercase:** chapter labels (`//ABOUT`, `//BATTLE SCARS`), dates and metadata. The nav uses its circle variant.
  - **Nanum Pen, 32px, yellow `#FFE100`:** handwritten notes in the margins, each with a little hand-drawn yellow arrow. Key words in a paragraph get a hand-drawn yellow circle or underline.
- **Story scroll:**
  - The paragraphs sit at 42% opacity.
  - The one in the middle of the screen is at 100%.
  - Each paragraph brings its own props into the margins (stickers, photo strips, polaroids, sticky notes). They are tilted and have real shadows.
- **Rich cards:**
  - **Stickers:** die-cut embroidered patches scattered over the mat on the first screen.
  - **Brands:** an ornate framed painting on the left, the role on the right (pixel dates, a rounded 43px title, 24px copy with yellow marks).
  - **Work:**
    - a large dark media card on the left, with pixel metadata, a title, copy and pill tags on the right;
    - a row of coloured file folders with label tabs along the bottom of the screen, one folder per project.
  - **Influence:** three paper slips (yellow, pink, blue) with pinked zig-zag edges. Each is a list with ↗ arrows, with patches around them.
  - **Contact:** a row of chunky 3D keycap buttons (mail, Instagram, LinkedIn, X, download), each with a handwritten yellow note and an arrow.
- **Nav:** a black tab fixed to the bottom centre, rounded only on top (32px). It holds lowercase pixel-font links, with the current one in white.

## How it maps onto ShopOS

We follow the system, not the art. The words and every picture are ShopOS's own.

- **The mat is blue (`#2353c0`), not green.** The user asked for blue and white, and green is Atul's signature.
- **Fonts:**
  - The rounded face is `ui-rounded` (SF Rounded itself on Apple devices), falling back to Nunito 600.
  - The labels use Geist Pixel.
  - The notes use Nanum Pen Script.
  - The page has no serif and no doodle illustrations; the user found our lines weird. The only hand-drawn lines are the yellow circles, underlines and arrows that go with the notes.
- **First screen:**
  - "We roll up taste." sits in the middle in rounded type.
  - The studios' own die-cut logo stickers (`story/stickers/*.webp`, Jammie left out) are scattered round it. They float and can be dragged.
- **About:** the story as lit paragraphs, each with its own props.
  - **bots:** a note only.
  - **AI slop:** the slop ad drafts (`story/drafts/slop-*`) as tilted photos either side.
  - **studios with taste:** studio posters as polaroids.
  - **still feel human:** the tasteful draft (`good.webp`).
- **Studios:** the work layout.
  - The section pins.
  - Each studio has a big media card on the left (its poster, or Sloosh's loop) and pixel metadata, title, line, tags and Visit on the right.
  - A row of coloured file folders runs along the bottom, one per studio, each with that studio's sticker on its tab.
  - Scrolling moves through the studios and lifts the current folder. Clicking a folder goes to its studio.
- **Warehouse:**
  - "A brand is a world model." sits above two paper slips with zig-zag edges.
    - The yellow slip is what the Warehouse remembers.
    - The blue slip is who reads it.
  - A pinned polaroid of the Warehouse sits beside them.
- **Contact:**
  - Keycaps for email, LinkedIn, Instagram and X, each with a handwritten note.
  - Underneath: a pixel-font line, "Made with care in Bengaluru · © 2026 ShopOS", and the half ShopOS wordmark, a third of the page wide.
- **Dropped:** the blue sky shader, the star wipe, the doodles and the serif. Chapters change plainly, as on the reference.
- **Phone:**
  - The frame is 8px with an 18px radius, and the type steps down.
  - Props shrink, or tuck in above their paragraph.
  - The folders scroll sideways.
- **Reduced motion:** nothing floats or pins. Paragraphs are all lit, and props are simply there.
