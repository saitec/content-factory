# Design review, round 2

Commit 806ef83, http://localhost:3241/v2 and /v2/talk. Chromium at 1440, 1024, 768 and 390, WebKit at 1440 and 390. Shots are in `/private/tmp/claude-502/s/451621519085/scratchpad/qc/r2-design/` (short paths start there). Styles are in `src/components/factory/factory.module.css`.

## Verdict

The page has stopped looking sloppy. The piles, the floor, the close and the picture rail were the weak parts, and all four now hold up at full size next to Mind Robotics. One new fault is serious: on the phone, the brand label covers the Norrow model's whole head. The rest is small finishing.

No blockers. 1 major, 4 minors, 6 nits. No page errors and no sideways scroll at any width.

## Round 1 findings

| # | Finding | Now | Evidence |
|---|---|---|---|
| 1 | Piles drawn badly | **Fixed** | Straight lines, pictures sit on their lids, losing piles stay one layer: `1440/g-drive150.jpg` |
| 2 | Close type ran over the button label | **Fixed** | The square stays blank while the type crosses, then the label and offer appear: `1440/j-close0.45.jpg`, `1440/j-close1.jpg` |
| 3 | Rail cut off the lettering | **Fixed** | Each picture has its own shape: `1440/i-fresh.jpg` |
| 4 | Posts covered the product | **Partly** | Fixed at 768, and for Blipo, Hushel and Zubbo at 1440. Norrow and Ovvie are still cut: finding 2 |
| 5 | Floor stops hid their subject | **Mostly fixed** | Learned and Made again are clear: `1440/e-step2.jpg`, `1440/e-step3.jpg`. Measured is not: finding 4 |
| 6 | Pale green too weak | **Fixed** | `1440/d-split.jpg` |
| 7 | Light edge on the dark pills | **Fixed** | `1440/b-what.jpg` |
| 8 | Round dot off the pill's line | **Fixed** | Centres match to about half a pixel at all four widths |
| 9 | Footer broke into rows | **Fixed** | One 72px row from 768 up: `1440/k-end.jpg` |
| 10 | Stopped posts clashed | **Fixed** | `768/g-drive150.jpg` |
| 11 | Wordmark under the menu at 768 | **Fixed** | `768/a-hero0.jpg` |
| 12 | Hero busy, line tight | **Partly** | Fixed at 1440 and 1024. At 768 the pale frame starts right under the line: nit 6 |
| 13 | Caption hit the progress pill at 1024 | **Fixed** | `1024/f-stage1-2.jpg` |
| 14 | Pile cut by the screen edge | **Fixed** | `390/g-drive400.jpg`, `768/g-drive150.jpg` |
| 15 | Third Blipo post off screen at 390 | **Fixed** | Blipo has two posts now: `390/c-stage0-0.jpg` |
| 16 | Figures cramped at 1024 | **Fixed** | `1024/h-num1.jpg` |
| 17 | Talk page thin and off the grid | **Fixed** | `1440/l-talk.jpg`, `768/l-talk.jpg`, `390/l-talk.jpg` |
| 18 | Plain cut into the first picture | **Not changed** | It was a nit. Mind cuts the same way, so leave it |
| 19 | Stray dot by the T | **Fixed** | `1440/j-close0.jpg` |

## Findings, worst first

### Major

**1. The brand label covers the model's head. 390, brand stage, Norrow.**
- The white "Norrow Fashion" pill sits exactly on the head, so a body stands there without one. The same pill hides most of the Zubbo cap and the top of the Ovvie dropper. WebKit does the same.
- At 768 the pill clears all three.
- Evidence: `390/c-stage0-1.jpg`, `390/c-stage0-3.jpg`, `390/c-stage0-4.jpg`, `wk390/c-stage0-1.jpg`. Code: `.campaignName` in the `max-width: 1023px` block (line 797).
- Fix: below 768, put the pill at the top right: `left: auto; right: var(--gutter)`. That corner is empty in all five pictures.

### Minor

**2. The first post still cuts into two products. 1440 and 1024, brand stage.**
- It slices off Norrow's sleeve, and the right side of the Ovvie bottle. On Norrow, yellow sleeve runs straight into yellow coat, so it reads as a mistake.
- Evidence: `1440/c-stage0-1.jpg`, `1440/c-stage0-4.jpg`, `1024/c-stage0-1.jpg`. Code: `.set`, about line 716.
- Fix: from 1024 up, `right: 2vw` and `height: 55%`. By my sums that moves the first post about 90px right at 1440. Check both pictures after.

**3. White slivers inside the rounded corners. All widths, rail and brand stage.**
- A thin white crescent shows between the dark outline and the picture. It is clearest on dark pictures. You can see it at normal size on the phone.
- Cause: the picture takes the same radius as its frame, but it sits inside a 2px border, so its curve is too round.
- Evidence: crops in `z1.jpg` (top row) and `z5.jpg` (bottom right), from `1440/i-fresh.jpg` and `390/c-stage0-3.jpg`. Code: `.clip` line 78, `.setPost` line 726, `.railPicture` about line 1292.
- Fix: in those two frames, give `.clip` the frame's radius minus 2px.

**4. At "Measured", the headline sits on the thing being explained. 1440, floor.**
- The second pill covers the scanner's opening and the top of the post coming out of it. The card covers the next post but one. Only one post is whole at the stop about watching posts.
- Evidence: `1440/e-step1.jpg`.
- Fix: move this camera stop so the scanner sits about 200px further right and 100px lower, clear of the headline. At "Learned", a smaller shift to the left would also free the pusher from the card.

**5. The rail gives no hint that there is more. 1440, A closer look.**
- The third card ends 3px from the screen edge, so the row looks like three finished cards. The arrows are below the first screen, because the section is 1,079px tall.
- Evidence: `1440/i-fresh.jpg`.
- Fix: from 1024 up, `--tall: 380px`. The first card drops from 768px to about 676px wide, the fourth card shows, and the arrows move up. Also put the "Sample brands" line on the same row as the arrows, at the left.

### Nits

**1. The offer is squeezed. 768 and 1024, close.** Four short lines at 768, three at 1024, the last one just "anything." at 768. Evidence: `768/j-close1.jpg`. Fix: from 768 to 1023, make the pillars narrower and the middle column wider, as the phone layout already does (`1fr 1.5fr 1fr`). Add `text-wrap: balance`.

**2. Blipo leaves half the row empty. 768 and 390, brand stage.** Two posts on the left, nothing on the right, and it is the first brand you see. Evidence: `768/c-stage0-0.jpg`, `390/c-stage0-0.jpg`. Fix: add a third Blipo post when the new pieces are made. `blipo-thumb` is the natural one once its lettering is fixed.

**3. The belt has no end where it leaves the machine. All widths, floor.** The lower line of the belt's side starts in mid-air, and the dark slot pokes out to the left of it. Evidence: crops in `z1.jpg`, from `1440/e-step1.jpg` and `1440/e-step3.jpg`. Fix: add the short upright line that closes the belt's side.

**4. Lime on lime. 390, piles.** As it scrolls, the tall pile passes behind the lime "Talk to us" button and the two shapes merge. Evidence: `390/g-drive400.jpg`. Fix: a 2px ink outline on the phone button, like the one on the logo plate.

**5. Loose line breaks.** "AI-" and "native" split over two lines at 1024 (`1024/h-num1.jpg`). "posts." sits alone on the Made again card (`1440/e-step3.jpg`), and "how they do." on its own line in What it is (`1440/b-what.jpg`). Fix: a non-breaking hyphen in "AI-native", and `text-wrap: pretty` on body text.

**6. The hero line touches the pale frame. 768, hero.** The line ends at 428px and the frame starts at about 430px. Evidence: `768/a-hero0.jpg`. Fix: start that frame 40px lower at this width.

## Not counted

- Both winning piles show "Three ways with Zubbo", and the dumplings show twice in the feed. Both come from the stand-in pictures.
- A wipe caught halfway looks right at all four widths: the edge moves and the pictures stay still (`wipe.jpg`).

## Next to Mind Robotics

- **Level with it:** hero, headline pills, floor, signal films, piles, close, footer.
- **Just behind:** the brand stage, because of findings 1 and 2, and the rail, because of finding 5. Mind never lets a label or card touch its subject.
- **Our own:** the lime press, real posts on the belt, and colour pictures on white. It does not read as a copy.

## Keep

- The press and its run of posts in the hero.
- The floor drawing, the score board and the reject bin.
- The close: big type crossing a blank lime square, then the button.
- The white, lime and deep green, and the 2px ink line used everywhere.
- The rail's true picture shapes.
- The talk page's three steps.
