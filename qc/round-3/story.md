# Story review, round 3

Commit 0a45957, `/v2` and `/v2/talk`, Chromium at 1440x900 and 390x844. Shot names refer to this reviewer's round 3 folder, which is not in the repo. Code paths start at `src/components/factory/`.

## Verdict

The story is ready. In one scroll, at both widths, a brand owner gets it: a factory, it makes my content, it learns what the algorithm rewards, it makes more of what works, talk to us. I found no untrue, padded or confusing line of copy.

No blockers, no majors, 1 minor, 5 nits.

## Is "the winner goes back in, and comes out as new posts" clear now?

Yes, at a glance. Only hot sauce goes in, only hot sauce comes out, and the new pictures look like new posts. It is weaker if you stay and watch, because most of the posts coming out are the same ones that went in: finding 1.

## Round 2 findings

| # | Finding | Now | Evidence |
|---|---|---|---|
| 1 | Speaker ad in, hot sauce out | **Fixed** | Over 14 seconds at this stop, only Zubbo posts reached the machine: `copier.log`, `1440-step-3.jpg` |
| 2 | Talk page said the offer twice | **Fixed** | Step 3 is now "If it isn't good, you walk away.": `1440-talk-settled.png`. See nit 2. |
| 3 | Talk drawing showed only boxes | **Fixed** | Three posts stand on the belt. See nit 3. |
| 4 | Sleeping cat in six places | **Fixed** | Four now: hero, brand stage, feed, rail |
| 5 | Numbers card repeats the hero line | **Kept on purpose** | It is the client's own line. I agree. |
| 6 | Phone score board too small to read | **Kept on purpose** | The card and bars carry the idea. |
| 7 | "Every channel" twice | **Fixed** | "Every piece goes live at the hour people are there." |

## Findings

### Minor

**1. Most of the "new" posts are the ones that just went in. 1440, floor, "Made again".**
- Six of the seven posts that come out also go in. Only the egg on toast is new.
- You can catch it: the fries go in on the left while the same fries are already on the belt at the right. About a second after one goes in, the same picture comes out of the slot.
- On the phone the way in is off screen, so it does not show.
- Evidence: `copier.log`, 1440 samples 1, 2, 9 and 10. Code: `floor.tsx`, FIRST and AGAIN.
- Fix: no new pictures needed, just two separate sets.
  - Going in: `zubbo-pour`, `zubbo-ad`, `zubbo-carousel`, used twice each, as every second post of twelve.
  - Coming out: `zubbo-fries`, `zubbo-night`, `zubbo-toast`, `zubbo-ugc`, `zubbo-thumb`.
  - Then check that the two copies of a post are never on screen together, and that the gaps on the second belt still look full.

### Nits

**1. The fries are labelled "Reel" but never move. Both widths, brand stage, Zubbo.** The first post on every other slide labelled "Reel" is a film. Fix: change the format of `zubbo-fries` to "Post" in `pieces.ts`.

**2. Step 3 on the talk page has lost what "it" means. Both widths.** After "We pick the formats.", "it" could be the formats. This was my own wording. Fix: **"You see the week. If it isn't good, you walk away."**

**3. A rejected post is on the talk page drawing. 1440.** "Let it rain" is pushed into the bin on the floor, then stands on the belt here as finished work. Fix: use `hushel-ad` in `talk-art.tsx`. It is the same shape and is never binned.

**4. The last Blipo post has no label on the phone. 390, brand stage.** Every other post on the stage has one. It is hidden on purpose, because it would cover the headline in the picture. Leave it, or put the label under the picture.

**5. The sample note comes late. Both widths.** "Sample brands, made up to show the range." is under the rail, long after the five brands and after the numbers. Its place was settled in round 1, so I am only noting it. If the client wants to be safer, repeat it once in small type under the brand stage.

## Descriptions and labels against their pictures

I looked at each new picture at a readable size and at the new films frame by frame.

| Piece | Description or title | Matches? |
|---|---|---|
| `norrow-walk` | "Someone standing in heavy rain in a yellow shell", titled "Not going in yet" | Yes. The feet stay planted for the whole film. |
| `ovvie-fall` | "A serum bottle rocking in water", titled "The serum takes a swim" | Yes |
| `ovvie-ugc` | "A customer holding up the serum in their bathroom" | Yes |
| `zubbo-fries` | "Chilli sauce dripping over a cone of fries" | Yes. The "Reel" label does not: nit 1. |
| `zubbo-night` | "Hot sauce alone in a fridge door at night: Midnight is dinner" | Yes |
| `zubbo-toast` | "A smiley face in hot sauce on a fried egg on toast" | Yes |
| `blipo-loud` | "Video thumbnail: How is it this loud?" | Yes |
| Norrow lead picture | "Someone in a yellow Norrow rain shell in falling rain" | Yes. The broken name on the chest is gone. |

## Copy rules

- **Hero line:** eight words.
- **Em dashes:** none.
- **Stats:** 1,200+ Videos out the door, 480M Views so far, 40+ Channels live, 6,000+ Founder hours given back. The numbers and labels match `src/components/site/home-hero.tsx` exactly. `src/components/attention`, named in the brief as the current home, holds no stats to compare with.
- **One idea per section:** yes.
- **Claims:** no promised results and no invented numbers. The 20-minute call, the week of output and "you walk away" are all on the existing /book page.
- **Winners and losers:** nothing that is binned on the floor appears in the rail.

## Waiting on the client

Channel names, the contact address and confirmed stats. Once the real inbox is set, "Write the email" can become "Send".

## What works and must not be lost

- The first screen at both widths. The heavy title makes the name land faster, and the line under it still reads.
- "You bring the brand. We make the posts, put them out and watch how they do."
- The four floor steps, each with one short card and a drawing that shows the same thing.
- The new Zubbo pictures. They make "one winner, many posts" easy to believe.
- The piles, with the egg on toast now on the second winning pile.
- The close: one button and the offer under it.
