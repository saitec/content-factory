# Story review, round 2

Commit 806ef83. Shots: `/private/tmp/claude-502/s/451621519085/scratchpad/qc/r2-story/` (short paths start there). Code paths start at `src/components/factory/`.

## Verdict

The story now lands at both widths: a factory, it makes my content, it learns the algorithm, it makes more of what works, talk to us. The words are shorter, they say who does what, and the promises nobody could keep are gone. One major is left: at "Made again", a speaker ad goes into the machine and hot sauce posts come out. The rest is small.

No blockers. 1 major, 3 minors, 3 nits.

## Round 1 findings

| # | Finding | Now | Evidence |
|---|---|---|---|
| 1 | Failed posts came back as the best work | **Fixed** | None of the seven rail posts is in `OUT` (`floor.tsx`), in the losing piles or among the falling posts. I checked every list with `count.mjs`. |
| 2 | Invented brands not marked | **Fixed as agreed** | "Sample brands, made up to show the range." sits under the rail: `1440-rail.jpg`, `390-walk-15.jpg`. The brand stage, much higher up, still has no note. That was settled in the debate. |
| 3 | Close gave no reason to click | **Fixed** | The offer sits under the button and stays on the last screen: `1440-end.jpg`, `390-walk-17.jpg`. |
| 4 | Phone hero line below the first screen | **Fixed** | `390-walk-00.jpg` |
| 5 | Same posts, too much Zubbo | **Mostly fixed** | Four posts are in five or more places, down from eight. The stage opens on Blipo, and Zubbo now builds up where it should, as the winner. One new repeat: finding 4 below. |
| 6 | Posted and Made again did not match their words | **Partly** | The copy now fits, and posts leave by the slot. "Posted" still looks like storage, but that waits for the channel list. "Made again" has a new mismatch: finding 1 below. |
| 7 | Learned ignored its reject bin | **Fixed** | New copy, the whole board is in view, and the arm and bin show at both widths: `1440-step-2.jpg`, `390-step-2.jpg`. |
| 8 | Signal films repeated the Learned card | **Fixed** | The card no longer lists them, and the titles say what is happening: `1440-stage1-0.jpg`. |
| 9 | "Nonstop" four times, unclear who does what | **Fixed** | "You bring the brand. We make the posts, put them out and watch how they do.": `1440-walk-03.jpg` |
| 10 | Two unproven promises | **Fixed** | No climbing reach, no "ten". |
| 11 | Same phrase in two headlines, repeated lines | **Mostly fixed** | "A closer look" works. The card lead still repeats the hero line: finding 5 below. |
| 12 | Thin talk page | **Mostly fixed** | The call is explained, there are three steps, and the button says what it does. It opens at the top after a real click: `1440-talk-settled.jpg`. Leftovers: findings 2 and 3 below. |
| 13 | Losing piles grew | **Fixed** | `1440-drive.jpg` |
| 14 | "UGC. All of it made here." | **Fixed** | The sentence is gone. |

## Findings, worst first

### Major

**1. One brand goes into the machine and another comes out. 1440, floor, "Made again".**
- The card says "The winner goes back in, and comes out as new posts." With the camera moved, you now see both sides of the machine. The Blipo speaker ad goes in on the left while Zubbo hot sauce posts come out on the right. This is the step that explains the whole idea, and the picture says something else.
- Of the eight posts that reach the machine, five are not Zubbo: `ovvie-drop`, `norrow-ad`, `blipo-story`, `hushel-cat`, `ovvie-ad`. Everything that comes out is Zubbo.
- On the phone the way in is off screen, so it does not show there.
- Evidence: `1440-made-late.jpg`, `1440-step-3.jpg`. Code: `floor.tsx` FIRST, OUT and AGAIN.
- Fix: let only Zubbo reach the machine.
  - Take `blipo-story` and `hushel-cat` off the belt. Both are in the rail, so they must not be thrown away.
  - Add `ovvie-drop`, `norrow-ad` and `ovvie-ad` to `OUT`. None of them is in the rail.
  - Take `zubbo-thumb` out of `OUT`, so four of the 13 posts go through.

### Minor

**2. The talk page says the same thing twice. Both widths, /v2/talk.**
- "You see a week of output before you sign anything." is followed by step 3, "You see a week of output."
- Evidence: `1440-talk-settled.jpg`, `390-talk.png`.
- Fix, step 3: **"If it isn't good, you walk away."** It is already published on /book (`src/app/book/page.tsx:15`), and it is a stronger reason to fill in the form.

**3. The talk page drawing shows cardboard boxes, not content. 1440, /v2/talk.**
- Boxes on a belt and on a trolley, with no post in sight. Seen alone, it looks like a delivery company.
- Evidence: `1440-talk.png`. Code: `talk-art.tsx`.
- Fix: put two or three finished posts on the belt in place of the two boxes.

**4. The sleeping cat film follows you down the page. Both widths.**
- `hushel-cat` is in six places: hero, stage, feed, shelf, belt and rail. No other post is in more than five. At "Posted" it is on the shelf, and it comes along the belt beside it too.
- Evidence: `count.mjs`, `1440-walk-01.jpg`, `1440-stage0-2.jpg`.
- Fix: finding 1 takes it off the belt. Also swap it on the shelf for `ovvie-carousel`. A post can be live first and fail later, so that still makes sense.

### Nit

**5. The numbers card repeats the hero line. Both widths.**
- "A completely AI-native studio for helping brands dial up content." says the same as "The AI-native studio that dials up your content."
- It is the client's own line, so keep it unless they agree to a change. Option, using words already on the page: **"We make the posts, put them out and watch how they do."** If that goes here, "What it is" needs to lose it.

**6. The score board is hard to read on the phone. 390, "Learned".**
- All six labels are in view, but they are tiny. The card and the bars carry the idea, so nothing is lost if you can't read them.
- Evidence: `390-step-2.jpg`.
- Fix: show four larger rows on phones, or leave it.

**7. "Every channel" is said twice. Both widths.**
- "24/7, on every channel you have." and then "Every piece goes live, on every channel, at the hour people are there."
- Fix, "Posted" card: **"Every piece goes live at the hour people are there."** When the channel list arrives, name the channels here.

## Still waiting on the client

Channel names for the shelf, the contact address and the stats. I did not count these as findings.

## What works and must not be lost

- The first phone screen: name, what it is, and the machine at work, all at once.
- "You bring the brand. We make the posts, put them out and watch how they do." It is the clearest line on the page.
- "Learned": the board, the arm and the bin show exactly what the card says.
- The piles. Only the winners grow, and the stopped posts fall out in grey.
- The rail at true shapes. The work now looks like work you would want.
- The close, with one button and one honest reason to press it.
- One call to action in the same words all the way down.
