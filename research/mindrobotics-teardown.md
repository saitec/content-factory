# Mind Robotics, taken apart

Read on 20 December 2026 at 1440 x 900 and 390 x 844. Values come from the live page's own CSS and JavaScript, not from guessing. Contact sheets are in `research/mindrobotics/` (1440 in two parts, 390 in one). They are for reference only. None of their copy, pictures, logo or code ships in our site.

Built with Next.js on Vercel, Tailwind, Framer Motion (`useScroll`, `useTransform`) and three.js. Native scroll: no smooth-scroll library drives the page.

## Sections in order (1440)

| # | Section | Top / height | Layout | What it says | How it hands off |
|---|---|---|---|---|---|
| 1 | Hero | 0 / 1908 | Two-line wordmark, first line flush left, second flush right. Two tall pills and a circle (the logo, blown up) sit lower. A line-drawn robot arm runs the full height in front of everything. | The name. Nothing else. | The arm keeps reaching down as you scroll, and its fingertip stops on the next headline. |
| 2 | What we do | 1908 / 994 | 12-column grid, text starts at column 3. One headline, two short paragraphs. | "We build capable robots." | The headline lights up word by word under the hand. White circles roll over the edge into the picture below. |
| 3 | Picture stage | 2902 / 720 | Full bleed, 2:1. Four pictures, dots at the bottom centre. | The place is real. | Plain cut to the cream ground. |
| 4 | Always learning | 3622 / 993 | Split. Headline and copy on the left 6 columns, rounded video on the right. | Robots learn on the job. | Floor grid lines begin at the section's bottom edge. |
| 5 | Factory floor | 4615 / 3600 (400lvh) | Pinned. A drawn isometric factory fills the screen. Headline top left, white card bottom right. | Four skills: pick, sort, fasten, connect. | The card rides up and off with the floor. |
| 6 | Picture stage 2 | 8215 / 720 | As 3, three pictures. | Scale. | Plain cut. |
| 7 | Work imagined | 8935 / 1112 | Split. A framed drawing of a hand on the right; the hand breaks out of its frame, over the text and past the section's foot. | Why it matters. | The fingertips point down at the next headline. |
| 8 | Hands on (jobs) | 10047 / 1469 | Centred headline, then one big white outlined card in two columns with tags and a button. | Join us. | Space. |
| 9 | News rail | 11516 / 878 | Headline, then a sideways rail that runs off the right edge. Arrows and dots below. | Others are talking. | The outro's giant type already shows underneath. |
| 10 | Outro | 12394 / 1800 (200svh) | Pinned. Three words in giant type, stepped left, right, left. Logo shapes behind. The circle is a button. | "Get to know Mind." | Type slides up and away, shapes assemble into the logo. |
| 11 | Footer | 14194 / 128 | One rounded bar, single row. | Contact and legal. | End. |

On a phone (390) the order is the same, total height 10,445. The splits stack, the pinned floor stays pinned with the card full width at the bottom, the menu shrinks to a button and a round icon, and the outro stops being pinned.

## Motion

| Where | Trigger | What moves | Timing |
|---|---|---|---|
| Wordmark | Load | Each letter's outline draws, then its fill fades in | Outline 0.8s `cubic-bezier(.645,.045,.355,1)`, 60ms per letter; fill 0.8s `cubic-bezier(.14,1,.34,1)`, starting 0.8s in |
| Arm | Scroll, `start start` to `end start` | A 3D model travels down and turns as it goes; leans slightly to the pointer with damping | Tied to scroll |
| Hero shapes | Scroll, same range | Left pill -22% to -6%, right pill 40% to 0%, circle 0% to 10% of their own height | Tied to scroll, three different speeds |
| Headline words | Headline passes 85% of the screen, once | Words go from clear to solid in order; coloured pills sweep in from the left as stacked colour layers, one behind the other | Short per-word stagger |
| Picture stage | Timer, paused off screen and on a hidden tab | Outgoing picture is wiped away bottom to top (`inset(0 0 100% 0)`) while it drifts up 32px; incoming picture rises 32px to rest | Hold 3s linear (the dot fills), wipe 0.8s `cubic-bezier(.645,.045,.355,1)` |
| Factory floor | Scroll, `start start` to `end end` over 400lvh | Camera pans across the floor. Step = `floor(progress x 4)`. Card text cross-fades | Pan tied to scroll; text 200ms ease-in-out |
| Floor dots | Click | Scrolls to the start of that step; wheel or touch cancels | Browser smooth scroll |
| Outro type | Scroll, `start end` to `end end`, second half only (0.5 to 1) | Moves up 105% of its own height | Tied to scroll |
| Outro shapes | Same | 20%, 50% and 40% of their height down to 0 | Tied to scroll |
| Button fill | Hover | Four round colour layers sweep in from the left, one after another | 600ms ease-in-out, delays 0 / 50 / 100 / 180ms |
| Outro button | Idle | The same sweep plays by itself, then leaves | First after 1.7s, holds 2.9s |
| Colour changes | Hover | Links | 200ms linear |

Reduced motion: the timer stops and the dot shows full, the shapes and type stop moving, the fills do not sweep, anchor jumps are instant.

## Type

One family throughout (a custom rounded geometric sans). Root is 10px.

| Style | 390 | 768 | 1280+ | Weight | Tracking | Leading |
|---|---|---|---|---|---|---|
| Poster | 80/390 of width | 180/768 | 300 to 360/1440 of width | 700 | -.02em | .8 |
| Heading 1 | 36 | 48 | 80 | 650 | -.02em | 1.3 |
| Heading 2 | 28 | 40 | 56 | 650 | -.02em | 1.3 |
| Heading 3 | 28 | 40 | 44 | 500 | -.03em | 1.2 to 1.3 |
| Heading 4 | 20 | 28 | 32 | 500 | -.02em | 1.4 |
| Body large | 18 | 18 | 20 | 400 | .02em | 1.5 |
| Body small | 13 | 13 | 13 to 16 | 400 | .02em | 1.4 |
| Button | 24 base, 16 to 20 in use | | | 700 | -.02em | 1.2 |

Text boxes are trimmed to cap height and baseline, so the gaps you see are the gaps that were set.

## Spacing and grid

- 12 columns. Outer gutter 24 on phones, 32 above. Inner gutter 16, then 24.
- Section padding, phone / tablet / desktop: small 64 / 64 / 112, medium 96 / 112 / 200, large 168 / 168 / 256, extra large 192 to 320.
- Breakpoints 768, 1280, 1680. Corners: big cards about 32 to 40, pills fully round.

## Colour

Cream ground `#e8e5e0`, deeper cream `#dbd7ca`, white for shapes and cards, near-black `#061a1e` for type. Teal `#299093` leads. Coral `#ef6156` and yellow `#ffbd00` are spent only inside pills, small parts and hover sweeps. All flat.

## Why it feels expensive

1. **One shape family.** The logo is two pills and a circle. So are the hero shapes, the headline pills, the dots, the menu, the buttons and the outro.
2. **One object carries the hero.** The arm crosses the screen edge to edge, passes the wordmark and ends on the first sentence. The scroll has a purpose.
3. **The opening says one thing.** A name at full width. No line, no button, no badge.
4. **Pills do the emphasis.** Headlines need no second font, no italics and no gradient text.
5. **Two speeds.** Things you scroll are tied to scroll exactly. Things that play alone use one curve at 0.6 to 0.8s.
6. **The floor is a place.** Four points could have been four cards. They are one drawn room with a camera.
7. **Room.** 200px between blocks on desktop, and a full-bleed picture after each text block.
8. **The frame gets broken once or twice.** The hand leaves its box. Circles roll over a photo edge.
9. **The end mirrors the start.** Same giant type, same shapes, now with a button.

## Weak spots we should not copy

- The fixed menu and logo run over headlines and body copy at every width.
- The phone footer and jobs card are long and grey.
- The sections after the floor lose the thread (a product story turns into hiring and press).
