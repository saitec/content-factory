# Motion and assets, round 1

Page: http://localhost:3241/v2. Checked at 1440x900 and 390x844 in Chromium, with a few checks in WebKit.

Shot paths below are relative to `/private/tmp/claude-502/s/451621519085/scratchpad/qc/r1-motion/`. Code paths are relative to `src/components/factory/`.

## Verdict

The motion idea is right and it runs smoothly, and most of the pictures are good. It is not ready yet. The machines, the belts and the slide change each have a visible fault, and the rail crops its pictures badly. There are no blockers, but the eight majors are the kind of thing the client would call sloppy.

## Findings, worst first

### Major

**1. Posts come out from behind the machines, not out of the slot. All widths, the floor.**
Both machines are drawn on top of every post. A post that has already left is still cut off by the machine's right edge, while the dark slot beside it stays empty.
- Evidence: `d/05250.jpg` (pink card under the scanner's corner), `step/bin/014.jpg`, `step/copier/008.jpg`. `FloorFront` in `floor-art.tsx:114` is drawn after all the posts in `floor.tsx`.
- Fix: split each machine in two. Keep the front and top above the posts, and put the side with the slot below any post that has passed the machine's right edge. Line the slot up with the belt.

**2. Posts run into each other on the "Made again" belt. All widths, the floor.**
Posts sit about 199 units apart whatever their size, but "One sauce. Everything." is 300 wide. Its neighbours cut through it.
- Evidence: `step/copier/008.jpg`, `step/bin/014.jpg`. `floor.tsx:27` and `floor.tsx:37-38`.
- Fix: space posts by their own width plus one even gap. Use fewer posts if they don't fit.

**3. The slide change is a hard cut, not a wipe. All widths, both full-width stages.**
The old picture disappears in one frame and the new one then slides up 32px. The wipe is written in the code but never plays. The slide goes from no clip to a clipped state, and browsers can't animate from "none". I sampled every frame in Chromium and WebKit: the clip had only two values, start and end.
- Evidence: `w1.log`, `w2.log`, `live-stage1.jpg` (row 3, frames 2 to 3). `factory.module.css:574` and `:585`.
- Fix: add `clip-path: inset(0 0 0 0)` to `.slide[data-state="on"]`, then check the wipe frame by frame.

**4. The rail crops its pictures badly. 1440 and 390, "What has come off the line".**
Every card is forced to 5:4.
- "Nobody else is out in this" shows a jacket with no head.
- "How is it this loud?" reads "W IS IT / IS LOUD?".
- "Dinner just woke up" loses its first line.
- Evidence: `rail-d.jpg`, `rail-m.jpg`. `.railPicture` at `factory.module.css:1173`.
- Fix: keep one card height and let each card take its picture's own ratio. Or make 5:4 versions. Moving the crop can save the jacket film, but not the two pictures with lettering.

**5. The raincoat film jumps every four seconds. All widths, in the hero, first stage, feed and rail.**
The last frame of `norrow-walk` is much further down the street than the first, so the loop is a clear cut. `ovvie-ugc` and `ovvie-fall` have a smaller jump.
- Evidence: `assets/norrow-walk.jpg`. Average first-to-last difference is 27 to 34 out of 255, against about 10 to 12 for the two Ovvie films and 1 to 5 for the rest.
- Fix: re-render `norrow-walk` so it ends where it starts, for example walking on the spot with a camera that keeps pace. Do the two Ovvie films after that.

**6. A card vanishes from the hero pile. 1440 and 390.**
When the dumplings land on "Skin, but awake", the wider pink card still shows round the edge. One frame later it is gone.
- Evidence: `step/herostack/004.jpg` then `005.jpg`; `step-mhero.jpg`, frames 16 to 17. The loop in `hero.tsx:52-66`.
- Fix: give every hero post the same width and height. Or keep the old card until a bigger one covers it.

**7. Headlines read wrongly while they fill in. All widths, every headline with pills.**
The words inside pills are at full colour from the start, while the plain words are still faint. So "content factory" reads before "We run your". White pill words sit on a white page before their pill arrives, so "We make more / of what works / We stop the rest" has an empty middle line for about half a second. On Mind's page the word arrives with its pill.
- Evidence: `d/08400.jpg`, `live-drive.jpg` (rows 2 and 3), `mindf-1440.jpg`. `.tagText` at `factory.module.css:334`, `headline.tsx:44`.
- Fix: hide `.tagText` until its own pill reaches it, using the same delay.

**8. The closing frames are cut off flat. 390, end of the page.**
The two pale frames have round tops and square feet for most of the approach. Even at the very end of the page they have not settled. Mind's are whole pills there.
- Evidence: `foot.jpg` (top row), `m/end.jpg`. `.closePin` keeps `overflow: clip` on phones (`factory.module.css:1242`), and the phone timing in `close.tsx` ends after the page does.
- Fix: set `overflow: visible` on `.closePin` under 768px, and end the settle while the frames are still in the middle of the screen.

### Minor

**9. Films play on slides nobody can see. All widths, both stages.**
At the first stage seven films play at once and four of them are on hidden slides. At the signals stage it is three, two of them hidden. It costs data and battery on a phone.
- Evidence: `live-b.log`. `clip.tsx:28` only checks position, and hidden slides are still in position.
- Fix: tell each film whether its slide is showing. Play that one and preload only the next.

**10. A falling post goes under the post below it. 1440, the hero corner.**
The raincoat card drops from the upper belt and slides under the lamp card.
- Evidence: `step/heroturn/000.jpg`. `hero.tsx:66` gives all moving posts the same layer.
- Fix: put posts further back on the line on a higher layer.

**11. Posts leave the hero press below its slot. 1440 and 390.**
The dark slot is 70 units above the belt, so the card slides out from under the machine.
- Evidence: `step/heroturn/000.jpg`. `line-art.tsx:42`.
- Fix: lower the slot to the belt.

**12. The numbers show, drop to zero, then count up. All widths, the stats.**
You see 1,200+ and 480M, then 0, then the count. The digits are pinned right, so they also slide away from their left edge.
- Evidence: `live-stats.jpg` (frames 3 to 5), `m-sheet3.jpg`. `stats.tsx:31-39`, `factory.module.css:1123`.
- Fix: set the start value before the numbers come into view and pin the digits left. Or drop the count.

**13. The same pieces come round too soon. All widths.**
The dumplings finish the hero pile, open the first slide, then sit in the first rows of the feed. "Three ways with Zubbo" is in the hero, stage, feed, both floor belts and the piles. "Made again" has eight places but only five pieces, so the promise of ten new posts looks like the same posters repeated.
- Evidence: `d-sheet0.jpg`, `d-sheet1.jpg`. `floor.tsx:27`.
- Fix: start the stage with another brand, reorder the feed, and make three or four real Zubbo variants for this belt.

**14. Two Blipo pictures side by side are nearly the same shot. 1440, last slide of the first stage.**
The big picture and the product film show the same set-up in two colours. The small posts also cover much of the speaker. The film is almost black and is the darkest thing on a white page.
- Evidence: `live/s1-4.jpg`.
- Fix: re-render the film as a different shot on a lighter set.

**15. Broken lettering in two pictures. All widths.**
- `blipo-thumb.jpg`: the name on the speaker is garbled.
- `norrow-set.jpg`: the chest mark starts with a malformed letter and reads like "WORRON". It fills the screen at 1440.
- `blipo-ugc.jpg`: nonsense script on the bike frame. This one is a nit.
- Evidence: `assets/letters1.jpg`.
- Fix: regenerate the first two. Also correct `research/cf-assets.md`, which says every still was checked for broken lettering.

**16. The sorting machine doesn't push anything. All widths, the floor, "Learned".**
The arm never moves and posts slide off by themselves. The bin's opening is one flat colour with no inside walls, so cards seem to sink through a lid.
- Evidence: `step/scan/006.jpg` to `009.jpg`. `floor-art.tsx:103-107`.
- Fix: give the arm a short push timed to each post, and draw two inner walls in the bin.

### Nits

**17.** With reduced motion on, the belts still move as you scroll (6 pieces in the hero, 22 to 25 in the feed and floor). Nothing moves when the page is still. Freeze them if you want it strict.

**18.** The background dots keep blinking when they are off screen (17 animations). Pause them with the observer already used elsewhere.

**19.** The stage dots animate their width (`factory.module.css:621`). The brief allows transform and opacity only.

**20.** On load the hero belt is empty for a moment, then the posts pop on. Draw the first positions on the server or fade them in.

**21.** The lime in the `read-rise` film looks duller and more olive than the page's #e7ff07 (`live/s2-1.jpg`). The other two signal films are closer.

**22.** `read-score` has a small splash glitch in its first tile mid-loop (`assets/read-score.jpg`, frame 4).

**23.** "Nobody else is out in this" is the title of a film with cars and people in the background. Change the title or the film.

## What works and must not be lost

- **Smoothness.** In the timings already taken, the typical frame is 16.7ms at both widths on a slowed processor. One frame went over 34ms at 1440 and none at 390. Layout shift is about 0.004.
- **The floor's camera.** It travels, rests at each stop and moves on. This is the closest thing to Mind's page and the best part of ours.
- **The piles.** Winners climb out of the frame and stopped posts drop away in grey. It explains the idea without words.
- **The close at 1440.** The three frames arrive at different speeds and settle as the type slides off, as theirs do.
- **Films behave off screen.** They stop when their section leaves, and posters match the first frame with no visible jump.
- **Reduced motion.** No films load, headlines are solid at once, the numbers are final and slides don't change by themselves.
- **The pictures.** Hands and faces look right, products stay the same from piece to piece, and I saw no real brand marks. `hushel-cat`, `zubbo-pour`, `blipo-powder` and `ovvie-drop` loop cleanly.
- **The signal films.** Lime on white suits the page, and they loop well.
- **The asset list.** The 27 stills and 10 films in `research/cf-assets.md` match `public/v2` exactly.

## Not checked

I took no speed measurements of my own, as asked. I did not test on a real phone.
