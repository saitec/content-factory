# Motion and assets, round 2

Page: http://localhost:3241/v2, commit 806ef83. Stepped frame by frame at 1440x900 and 390x844 in Chromium. The sorting arm, the copier and the slide wipe were checked again in WebKit.

Shot paths are relative to `/private/tmp/claude-502/s/451621519085/scratchpad/qc/r2-motion/`. Code paths are relative to `src/components/factory/`.

## Verdict

This is a big step up. The machines, the arm, the piles, the slide wipe and the hero line now behave like real objects, at both widths and in both engines. No blockers. One major is left, and only people with reduced motion on will see it. The rest is polish.

## Round 1 findings, one by one

| # | Finding | Now | Evidence |
|---|---|---|---|
| 1 | Posts came out from behind the machines | Fixed | `z-slot.jpg`, `z-copy.jpg`, `s-copy-390.jpg` |
| 2 | Posts overlapped on "Made again" | Fixed. Even gaps at both widths | `z-copy.jpg`, `s-copy-390.jpg` |
| 3 | Slide change was a hard cut | Fixed. A clean wipe over 0.8s in both engines | `z-wipe-d.jpg`, `s-wipe-390.jpg`, `z-wk-d.jpg` |
| 4 | Rail cropped its pictures | Fixed at 1440. At 390 only the wide serum film is trimmed at the sides, and it has no lettering to lose | `z-rail.jpg`, `z-rail-m.jpg` |
| 5 | Raincoat and two Ovvie films jump | Waiting on Sloosh, as you said | |
| 6 | A card vanished from the hero pile | Fixed. Each card covers the last one whole | `s-hero1-390.jpg`, `s-hero1-1440.jpg` |
| 7 | Pill words showed before their pill | Fixed, with a side effect: see finding 2 below | `z-pills-d.jpg` |
| 8 | Closing frames cut flat on phones | Fixed. They settle whole | `s-close-390.jpg` |
| 9 | Films played on hidden slides | Fixed. One film at most in each stage, always on the showing slide | `b.log` |
| 10 | Falling post slid under the next one | Fixed | `s-hero1-1440.jpg` |
| 11 | Posts left the press below its slot | Fixed. They come out directly under it | `s-hero0-1440.jpg` |
| 12 | Numbers dropped to zero and slid | Fixed. Same number of digits throughout, pinned left | `z-stats.jpg` |
| 13 | Same pieces too soon | Partly. Hero, stage and rail are better spread. The rest waits for the new Zubbo pieces | `s-slides-1440.jpg` |
| 14 | Two Blipo pictures nearly the same | Fixed. The dark film is off the stage | `s-slides-1440.jpg` |
| 15 | Broken lettering | Waiting on Sloosh. `research/cf-assets.md:9` still says every still was checked | |
| 16 | Arm never moved, bin looked shut | Fixed. This is now one of the best moments on the page | `z-push.jpg`, `s-push-390.jpg` |
| 17 | Belts moved with reduced motion on | Fixed in the code: belts, hero posts and feed hold still | `floor.tsx`, `hero.tsx`, `feed.tsx` |
| 18 | Dots blink off screen | Not fixed. Nit | `factory.module.css:379` |
| 19 | Stage dots animated width | Fixed, with a small side effect: see finding 4 | `factory.module.css` |
| 20 | Hero belt empty, then posts pop on | Fixed. Posts fade in over half a second | `s-load-1440.jpg` |
| 21 | Duller lime in `read-rise` | Not changed. Nit | `s-slides-1440.jpg` |
| 22 | Splash glitch in `read-score` | Not changed. The film is the same file. Nit | |
| 23 | Title did not fit its film | Fixed: "Not going in yet" | `z-rail.jpg` |

## Findings, worst first

### Major, for reduced motion only

**1. The closing word covers the offer. 1440 and 1024, reduced motion on.**
"factory" is printed over "A 20-minute call. You see a week of output before you sign anything." The type never moves away in this mode, so the line can't be read at any scroll position. At 1024 the word also runs over the lower part of the button. 768 and 390 are fine, and so is the normal version at every width.
- Evidence: `red-close/1440.jpg`, `red-close/1024.jpg`. `close.tsx:19-25` shows the line at once when motion is off, but leaves the type in place.
- Fix: with reduced motion on, use the phone layout at every width: type first, then the frames and button, then the line.

### Minor

**2. Headlines leave lone grey words on an empty page. 1440 and 390.**
Pill words now wait for their pill, but plain words still start at 12%. While you scroll in, you see "off" alone, or "A" and "look" with a hole between them. Mind also shows its plain words early, but holds the pill's place with a pale empty pill.
- Evidence: `page-1440/09900.jpg`, `s-page-1440.jpg` (rows 8 to 10), `s-stack-390.jpg`, and Mind's in `../r1-motion/mindf-1440.jpg`. `.word` in `factory.module.css`.
- Fix: start `.word` at 0, so the whole line arrives together. Or give each pill a pale resting shape, as Mind does.

**3. A white bar wipes out the pictures behind the floor headline. 1440 and 390.**
The lime pill has a white layer under it. On a white page nobody sees it. On the floor it crosses the posts and shelf as a blank white bar for about half a second before the lime arrives.
- Evidence: `z-pill-floor.jpg`, `s-scan-390.jpg` (rows 1 and 2). `--b: #fff` in the lime tone, `factory.module.css`.
- Fix: inside `.floorHead`, set `--b` to the darker lime.

### Nits

**4.** The current dot now stretches from a stub, so for 0.4s there is a gap in the row where the bar will be (`s-scan-390.jpg`, row 1). Scale it from the centre, or fade it in at full width.

**5.** Dark square corners show round the front of a lime or pale pill for a few frames (`z-pills-d.jpg`). Make the under layer's first colour match the pill.

**6.** When a wide 16:9 post is pushed off, its white edge passes through the bin's corner for about 0.3s (`z-wide.jpg`, rows 2 and 5). Swap the two wide throwaways for narrower posts, or start the drop a little later.

**7.** On very wide screens (3440) posts vanish before the right edge at "Made again". 1024 to 1920 are clean, and at 2560 only a few pixels show (`d.log`). Run the belt further right.

**8.** Still open from round 1: dots blinking off screen, the duller lime in `read-rise`, the splash in `read-score`, and the line in `cf-assets.md`.

## Pacing against Mind Robotics

| Moment | Theirs | Ours | Judgement |
|---|---|---|---|
| Slide wipe | 0.8s, same curve, 32px drift | 0.8s, same curve, 32px drift | Matches |
| Slide hold | 3s | 4s, signal films 5s | Slower, but ours carry more to look at. Keep |
| Floor | Pinned over 400lvh, four steps | Same, and it rests at each stop | Matches |
| Headline | Starts when it passes 85% of the screen | Same. The longest takes about 1.5s | Matches, apart from finding 2 |
| Hero frames | Three speeds | Three speeds | Matches |
| Closing type | Moves in the second half of the scroll | Starts almost at once | Right for us: it has to clear the button |
| Wordmark on load | Outlines draw, then fill | Already there, small nudge | Plainer, but reads sooner |

## What works and must not be lost

- **The arm and the bin.** It reaches, touches the post, pushes it over the edge and goes back before the next one arrives.
- **The slots.** Posts appear out of the dark, with a clean edge, and the belt runs on from the opening.
- **The piles.** Straight lines, the photo rides its lid, and the losing piles stay flat.
- **The hero line.** Every corner and the landing on the pile now read correctly.
- **The button waiting for the type** at the close. It is clear and well timed at 768, 1024 and 1440.
- **The rail at true shapes.** The pictures finally look like finished work.
- **Reduced motion elsewhere.** No films load, nothing plays by itself, and headlines are solid at once.
- **No page errors** at 1440 or 390 in either engine.

## Not checked

A real phone. Speed, as asked.
