# Motion and assets, round 3

Page: http://localhost:3241/v2, commit 0a45957. Stepped frame by frame at 1440x900 and 390x844 in Chromium. The sorting arm, the copier and the slide wipe were checked again in WebKit.

Shot paths are relative to `scratch/qc/r3-motion/`. Code paths are relative to `src/components/factory/`.

## Verdict

Ready from the motion and assets side. No blockers and no majors. All eight new pieces are clean, and the three films no longer jump. Three minor points are left, each a small change. The rest is nits.

## The eight new pieces

| Piece | Result |
|---|---|
| `norrow-stage.jpg` | Clean. Good face, hands in pockets, no lettering anywhere |
| `blipo-loud.jpg` | Clean. Headline is right, the small lettering is gone, and the shadow joke reads |
| `zubbo-fries.jpg` | Clean. Natural hand, believable sauce |
| `zubbo-night.jpg` | Clean. Headline and label both right. The best of the new posts |
| `zubbo-toast.jpg` | Clean, and it reads at a tiny size |
| `norrow-walk.mp4` | Loop fixed. Face holds, and NORROW stays readable |
| `ovvie-fall.mp4` | Loop fixed. One nit: see 4 below |
| `ovvie-ugc.mp4` | Loop fixed. Hand, face and label hold all the way through. Looks like a real customer film |

No real brand marks seen. The loop was measured as the average difference between the last and first frame, out of 255, at half size:

| Film | Loop, round 1 | Loop now | Poster against first frame |
|---|---|---|---|
| norrow-walk | 27 to 34 | 4.8 | 4.2 |
| ovvie-fall | 10 to 12 | 3.7 | 2.9 |
| ovvie-ugc | about 12 | 3.5 | 4.0 |
| The other seven | 1 to 5 | 1.0 to 4.3 | 2.3 to 3.9 |

The new films now sit with the ones that were always clean. Each poster is the same picture as its first frame; what is left is compression (`z-posters.jpg`).

## Round 2 findings, one by one

| # | Finding | Now | Evidence |
|---|---|---|---|
| 1 | Reduced motion: "factory" covers the offer | Fixed at 390, 768, 1024 and 1440 | `z-redclose.jpg` |
| 2 | Lone grey headline words | Fixed. Words start at 0. A plain word can still light a moment before its pill fills, which is the intended order | `s-pill.jpg`, `sm-pill.jpg` |
| 3 | White bar over the floor pictures | Fixed. The lime pill now has a pale layer under it | `s-scan.jpg`, `sm-scan.jpg` |
| 4 | Gap in the dots while the bar stretches | Fixed. The bar fades in at full width | `s-scan.jpg` |
| 5 | Dark corners round pills | Fixed | `s-pill.jpg` |
| 6 | Wide post's edge through the bin's corner | Nearly gone. One frame in a 150 ms series. Nit | `z-wide.jpg` |
| 7 | Posts vanish before the right edge | Fixed at 2560. Still there at 3440. Nit | `d.log` |
| 8 | Dots blink off screen | Left on purpose | `qc/round-2/debate.md` |
| 9 | Duller lime in `read-rise` | Left on purpose | same |
| 10 | Splash in `read-score` | Left on purpose | same |
| 11 | Wrong claim in `cf-assets.md` | Fixed. It now says what was redone, and the notes match | `research/cf-assets.md:9` |

Also checked from the debate: only Zubbo posts go into the copier, and only Zubbo posts come out. The belt does not look empty. At "Measured" the opening and the post coming out of it are clear of the headline at 1440.

## Findings, worst first

### Minor

**1. The closing line touches the button as it appears. 1440, and close at 1024.**
The line fades in while the lime square is still rising. At 1440 its box starts 7px inside the square, and it is fully dark with only 2px between them. The proper 24px comes only at the very end of the scroll. This is tied to scroll, so anyone who stops there sees it.
- Evidence: `z-gap.jpg`, and the numbers in `g.log`. `close.tsx`: the square starts 18% low and settles over the whole scroll, but `.closeNote` does not move.
- Fix: move the line with the square, by the same 18% of `--mid`. Then the gap is 24px all the way.

**2. The first Blipo post covers the speaker's right side. 1024, 1440 and 1920.**
By my estimate about 30px of the speaker is hidden at 1440. Norrow, Hushel and Zubbo are clear, and Ovvie only meets the gel. Blipo is tight because its third post is wide.
- Evidence: `slides-1440/s0-1.jpg`, `z-blipo.jpg`. `.set .setPost[data-wide]:nth-child(3)` in `factory.module.css`.
- Fix: take the wide post from 38% to 30% high. That gives back about 56px at 1440. Check 1024 separately, because it uses 46% below that width.

**3. Two near repeats sit side by side. 1440 and 390.**
- In the wall of posts, `norrow-walk` and `norrow-ugc` pass next to each other: two people, front on, in the same yellow jacket (`z-jackets.jpg`). Fix: in the third column of `feed.tsx`, swap `norrow-ugc` with `ovvie-fall`.
- On the Zubbo slide, the ad and the toast both show a fried egg (`slides-1440/s0-3.jpg`). Fix: use `zubbo-night` in place of `zubbo-ad` in `pieces.ts`. The ad is already in the rail.

### Nits

**4.** `ovvie-fall`: two big bubbles fade in out of nothing at about 2.6s (`ovvie-bub.jpg`). Only worth fixing if the film is ever made again.

**5.** All the films I measured closely sharpen very slightly once a second, at each key frame (`pulse.jpg`, shown 8 times stronger in the right column). Export with one key frame for the whole film, or a little more data.

**6.** `norrow-walk` holds a walking pose without walking. The rail title "Not going in yet" covers it well. Leave it.

**7.** At 1024 the "Thumbnail" label hides the speaker inside the wide Blipo post (`z-blipo.jpg`). Hide the label up to 1200.

**8.** The wide post still clips the bin's corner for a moment, and posts still vanish early at 3440 (round 2, points 6 and 7).

## Pacing

| Moment | What I saw | Judgement |
|---|---|---|
| Load | Type is there at once, posts fade in on the belt | Good |
| Slide wipe | 0.8s, clean edge, small drift, both engines | Good |
| Headlines | 0.95s to 1.5s, in reading order | Good |
| Floor | Rests at all four stops. The card's old words leave before the new ones arrive | Better than round 2 |
| The arm | Reaches, pushes, the post drops, the arm goes back | Still the best moment on the page |
| Numbers | Count up in place, no sliding | Good |
| Rail | Two quick presses move two posts, at both widths. No backward steps, and the last press always moves | Good |
| Close | Type clears first, then the button speaks | Good, apart from finding 1 |

The frame timings you gave look healthy. A median of 16.7 ms with 2 slow frames in 817 and 2 in 607, and no long tasks, is smooth. I did not measure speed myself.

## What works and must not be lost

- **The new Zubbo set.** What comes out of the copier is now clearly one brand in many shapes.
- **The arm and the bin**, the dark slots, and the belt that runs through the machines.
- **The button waiting for the type** at the close.
- **One film at most per stage**, and only on the showing slide.
- **Reduced motion.** No films load, nothing moves by itself, and everything can be read.
- **No page errors** at 1440 or 390 in either engine.

## Not checked

A real phone. Speed, as asked.
