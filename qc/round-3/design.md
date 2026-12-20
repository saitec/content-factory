# Design review, round 3

Commit 0a45957, /v2 and /v2/talk. Chromium at 1440, 1024, 768 and 390. WebKit, Safari's engine, at 1440 and 390. The close was also checked with reduced motion at all four widths. File names are from this round's screenshot set, which is not in the repo. Styles are in `src/components/factory/factory.module.css`.

## Verdict

Ready to show, once two small things are fixed. Nothing is a blocker or a major. All 11 of my round 2 points are fixed or good enough to leave. The new pictures are the best on the page, and Rubik Black gives both ends of the page the weight they lacked. Both minors came in with the last round of changes.

No page errors and no sideways scroll at any width.

## Round 2 points

| # | Point | Now | Evidence |
|---|---|---|---|
| Major 1 | Label over the Norrow head, 390 | **Fixed.** Top right, clear of all five products | `390/c-stage0-2.jpg` |
| Minor 2 | Post cut into Norrow and Ovvie | **Fixed** at 1440 and 1024. Blipo now has the same fault: finding 2 | `1440/c-stage0-2.jpg`, `1440/c-stage0-4.jpg` |
| Minor 3 | White slivers in rounded corners | **Fixed** | `1440/i-fresh.jpg`, enlarged |
| Minor 4 | Headline over the scanner at "Measured" | **Fixed** at 1440. The first post is whole and most of the opening is clear | `1440/e-step1.jpg` |
| Minor 5 | Rail gave no hint of more | **Fixed.** The fourth card is cut by the edge and the arrows fit on the screen | `1440/i-fresh.jpg` |
| Nit 1 | Offer squeezed at the close | **Fixed.** Three even lines at 768 and 1024 | `768/j-close1.jpg` |
| Nit 2 | Blipo row half empty | **Fixed.** The wide thumbnail fills it | `768/c-stage0-1.jpg`, `390/c-stage0-1.jpg` |
| Nit 3 | Belt had no end | **Fixed** | `1440/e-step1.jpg` |
| Nit 4 | Lime pile merged with the lime button | **Fixed.** The button has an ink line | `390/g-drive400.jpg` |
| Nit 5 | Loose line breaks | **Mostly.** "AI-native" holds together. "how they do." and "are there." still sit on short last lines. Fine to leave | `1440/b-what.jpg`, `1440/e-step0.jpg` |
| Nit 6 | Hero line touched the frame, 768 | **Fixed** | `768/a-hero0.jpg` |

## Findings

### Minor

**1. The hero line runs into the press on iPhones. 390, WebKit only, first screen.**
- The end of "content." crosses the press's top corner, with the black outline going through the "t". Chromium breaks the line differently and stays clear.
- Likely cause: the new `text-wrap: pretty` on every paragraph. Safari's engine breaks this line as "The AI-native / studio that dials / up your content.", so the last line is long.
- Evidence: `wk390/a-hero0.jpg` next to `390/a-hero0.jpg`.
- Fix: `.page .heroLine { text-wrap: wrap; }`. It needs the `.page` in front, or the paragraph rule wins. Check it in WebKit.

**2. The first post cuts into the Blipo speaker. 1440 and 1024, brand stage.**
- The wide third post pushes the row left, so the yellow ad hides the speaker's lower right edge. That is about 25px at 1440. The other four products are clear now, so this one stands out.
- Evidence: `1440/c-stage0-1.jpg`, `1024/c-stage0-1.jpg`.
- Fix: make the wide post 32% tall instead of 38% (`.set .setPost[data-wide]:nth-child(3)`). By my sums that moves the first post about 42px right at 1440. Leave the 46% used below 1024.

### Nits

1. **Close, all widths:** letters in "Start" and "factory" touch ("rt", "ct", "ry"), while the hero title keeps clean gaps. Fix: `letter-spacing: -0.02em` on `.closeType`, and check that "factory" still fits at 390. Evidence: `1440/j-close0.jpg`.
2. **Close, 768 and 1024:** when the section pins, "Start" is already partly under the logo plate. At 1440 it only touches. Fix: start the type below the header, `top: max(4.5vw, 112px)` from 768 up. Evidence: `1024/j-close0.jpg`, `768/j-close0.jpg`.
3. **Hero title, 1440 and 390:** the right edge runs past the column, by about 10px at 1440 and 8px at 390, so it does not line up with the menu or the button. Fix: about 1% smaller at 1440 and 2% at 390. Evidence: `1440/a-hero0.jpg`, `390/a-hero0.jpg`.
4. **Hushel, 1440 and 1024:** the foot of a white cup shows under the first post, and you can't tell what it is. This is the first slide. Fix: move the row down about 25px at 1440 on this slide, so the cup is fully covered. Evidence: `1440/c-stage0-0.jpg`.
5. **Numbers, 768:** "UGC" sits alone on a second row of chips. Fix: slightly smaller gaps, or let the row break after "Ads". Evidence: `768/h-num0.jpg`.

## The new pictures and type

- **Zubbo:** fries, "Midnight is dinner" and egg on toast look like one brand with a sense of humour. The egg on blue gives the piles and the floor a colour they needed.
- **Norrow lead:** clean, no chest word.
- **Blipo thumbnail:** the lettering is clean and reads even at phone size. The label on the right does not touch it. Leaving it off on phones is right.
- **Film loops:** I looked at still frames only, so I can't speak for the joins.
- **Rubik Black:** strong, and it sits well with Outfit because it is used twice only. Keep it to those two places.

## Section by section

| Section | Verdict |
|---|---|
| Hero | Very good. Finding 1, nit 3 |
| What it is | Good |
| Brand stage | Three of five slides clean. Finding 2, nit 4 |
| Every format | Good. No repeats in view |
| Floor | All four steps show what their card says |
| Signal films | Good |
| Piles | Good |
| Numbers | Good. Nit 5 |
| Rail | Good |
| Close | Good, also with reduced motion. Nits 1 and 2 |
| Footer | Good |
| Talk page | Good. The drawing now shows posts |

## Keep

The press, the floor, the close, the true-shape rail, the five brand worlds, and one ink line weight throughout.
