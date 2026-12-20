# Design review, round 1

Shots are in `/private/tmp/claude-502/s/451621519085/scratchpad/qc/r1-design/` (called `S/` below). Their frames are in `/private/tmp/claude-502/s/451621519085/scratchpad/mind/shots/`. Shots were taken in Chromium. The pile drawing and the first headline were also checked in WebKit.

## Verdict

The structure is right. Section order, pinned floor, pills, outlined card, rail and close all follow Mind Robotics closely, and white, lime and deep green make it Content Factory's own. The hero and the factory floor are close to their level at 1440.

It is not yet as premium, and it still has sloppy spots a client would see. The worst are wobbly lines and photos cutting through lids in the piles, headlines chopped off in the rail, the closing type printed over the button label, and product shots covered by their own posts at 768. None needs a redesign. No blockers.

## Findings, worst first

### Major

**1. The piles drawing is broken. All widths, "We make more of what works".**
- Two faults:
  - In Chromium the slanted lines are wobbly and stepped, at 1x and at 2x. The same drawing is clean in WebKit. The hero and floor lines are clean, so this section looks like a different, cheaper hand.
  - While a pile grows, the new lid floats up to 60px above while the photo rises on its own path. The photo cuts through the lid or hangs in mid-air. It follows scroll, so it stays broken wherever you stop.
- Evidence: `S/z1.jpg` (Chromium 1x and 2x), `S/z6.jpg` (WebKit), `S/stack2x-1440.png` (photo through the lid), `S/x390/drive0.jpg`. Code: `stacks.tsx:42-53`.
- Fix:
  - Put the photo on the newest lid and move both by the same offset. Or hold the photo on the last landed lid and swap when the new one lands.
  - For the lines, the likely cause is the CSS `translate3d` on each `<g>` inside a scaled parent; I did not test this. Set the SVG `transform` attribute instead, or redraw the paths as `floor.tsx` does for the bars, and size the SVG directly rather than scaling its parent. Check again in Chromium at 1x.

**2. The closing type prints over the button label. 1024 at rest, 1440 and 1024 mid-scroll.**
- At 1024 "factory" already touches "Talk to us" when the section pins. From about 20% to 40% of the pinned scroll the two sit on top of each other and neither reads. This is the page's main call to action. Their circle shows no label while the type crosses it.
- Evidence: `S/x1024/close0.jpg`, `S/x1440/close0.3.jpg`, `S/x1440/close0.4.jpg`, `S/sc1440.jpg`, `S/sc1024.jpg`.
- Fix: keep the lime square blank while the type is over it and fade the label in once "factory" has cleared it. Keep the link's accessible name throughout.

**3. Headlines are chopped off inside the rail pictures. All widths, "Fresh off the line".**
- The 5:4 crop turns "Dinner just woke up" into "WOKE UP" and "How is it this loud?" into "W IS IT / IS LOUD?". The second card is on screen as soon as the section arrives. For a studio selling content, showing its own ads badly cropped is the wrong message.
- Evidence: `S/z2.jpg` (top left), `S/x1440/fresh.jpg`, `S/1440/17.jpg`. Code: `factory.module.css:1173`, `rail.tsx:8-17`.
- Fix: use pieces with no type in them for these two cards, or show each piece at its own ratio at one shared height. Do not rely on `object-position`; the thumbnail is too wide for 5:4.

**4. Posts cover the product they advertise. 768 on every slide, 1440 on Blipo.**
- At 768 the first post hides half the Zubbo label, the Ovvie name and the Norrow model. At 1440 the speaker is mostly hidden behind two posts, and the Hushel lamp is clipped.
- Evidence: `S/x768/stage0-0.jpg`, `S/sx768.jpg`, `S/x1440/stage0-4.jpg`, `S/x1440/stage0-3.jpg`. Code: `factory.module.css:668`.
- Fix: use the phone layout (posts below the product) up to 1023. At 1440 show only two posts for Blipo, or shrink its wide film so the set starts right of the speaker. Shift the Hushel picture left.

**5. The floor hides its own point at two stops. 1440 and 390.**
- At "Learned", the camera rests with the scoreboard running off the top of the screen at 1440. Only "Posting time" and "Trend" can be read; Hook, Format, Length and Sound are cut off. On the phone the headline covers Hook and Format. Hooks and formats are the first two things the card names.
- At "Made again", the headline sits on the copying machine, so the idea of one post in and ten out is hard to see.
- Evidence: `S/step2-1440.jpg`, `S/step2-390.jpg`, `S/step3-1440.jpg`, `S/z4.jpg`. Code: `floor-plan.ts:13-26`.
- Fix: move the third stop so the whole board sits below the menu and right of the headline, or lower the board. Move the fourth stop left along the belt so the machine clears the headline.

**6. The pale tone is too weak on white. All widths.**
- `#f3f5ec` on white is 1.10:1. Their white on cream is 1.26:1. So the hero frames, the "factory" and "We stop the rest" pills, the chips and the closing frames fade away. The closing screen ends as a lime square between two ghosts.
- The menu and logo plate use the same pale, so they melt into the hero and closing frames behind them.
- Evidence: `S/1440/02.jpg`, `S/x1440/end.jpg`, `S/1440/21.jpg` against `1440-25.jpg`. Code: `factory.module.css:7`.
- Fix: deepen the pale used for shapes and pills to about `#e6eada`, and make the menu and logo plate white with the 2px ink outline the floor card already uses.

### Minor

**7. Thin dark edge on the pills. All widths.**
- A finished lime or pale pill shows a dark hairline around its left half. It is the green sweep layer showing through. Easiest to see on "We stop the rest".
- Evidence: `S/z1.jpg` (third crop), `S/stack2x-1440.png`. Code: `factory.module.css:327`.
- Fix: fade out or move away the `::before` layer once the top layer has landed, or inset it by 1px.

**8. The round dot sits lower than its pill. All widths.**
- "Every format every day" and "We make more". The dot's centre is 6.5px low at 1440, 5px at 768 and 1024, 3.5px at 390. Theirs line up exactly.
- Evidence: `S/x1440/split.jpg`, measured in the page. Code: `factory.module.css:344`.
- Fix: put dot and pill in one inline-flex row with `align-items: center`, in place of `vertical-align: -0.46em`.

**9. The footer breaks onto a second row. 1024, 768 and 390.**
- The hidden ShopOS line still takes 375px, so the egg drops to its own row. The bar grows from 73px to 127px with an empty half. On the phone it leaves about 100px of blank at the bottom.
- Evidence: `S/x1024/end.jpg`, `S/x768/end.jpg`, `S/x390/end.jpg`. Code: `shopos-egg.tsx`, `factory.module.css` `.egg`.
- Fix: take the hidden line out of the layout and float it above the egg. On the phone, pin the egg to the top right, level with the logo.

**10. The stopped posts run into the next headline. 768.**
- The grey photo is cut off behind the "What has come" pill. At 1440 the two photos float in an empty white gap and look left over.
- Evidence: `S/x768/num0.jpg`, `S/768/12.jpg`, `S/1440/15.jpg`. Code: `stacks.tsx:23-26`.
- Fix: shorten the fall so both stay attached to the frame's bottom edge, one half out, and fade them as they go.

**11. The wordmark runs under the menu. 768.**
- "CONTENT" starts at 78px and the menu ends at 100px, so the menu covers the tops of its last letters on the very first screen.
- Evidence: `S/768/00.jpg`. Code: `.poster { top: 10.2vw }`.
- Fix: `top: max(10.2vw, 116px)`, with the press and the hero line moved down by the same amount.

**12. The hero is busier than theirs behind the name. 1440 and 1024.**
- Their arm is mostly blank where the letters cross it. Here the lime lid, hatch, vents and side windows all sit behind "CTO". It reads, but it is the one place the hero feels crowded.
- The hero line also sits 16px above the left frame at 1440, and touches it at 768.
- Evidence: `S/1440/00.jpg` against `1440-00.jpg`, `S/768/00.jpg`. Code: `line-art.tsx:48-56`.
- Fix: make the lid one plain lime panel without the inner hatch and vents. Start the left frame at least 48px below the line.

**13. The caption touches the progress pill. 1024, "What we read".**
- 2px between them on "Posting times and trends".
- Evidence: `S/x1024/stage1-2.jpg`.
- Fix: below 1280, right-align the progress pill, or raise the caption as already done below 1024.

**14. Pile cut by the screen edge. 390 and 768.**
- The front pile is sliced by the left edge. Their hand breaks its frame on the phone but stays on screen.
- Evidence: `S/x390/drive200.jpg`, `S/x768/drive200.jpg`.
- Fix: shift the drawing right by about 60 units, or scale it to 0.85, below 1024.

**15. Blipo loses a post on the phone. 390.**
- The wide film runs off the right edge and the UGC post starts at 409px, fully off screen.
- Evidence: `S/x390/stage0-4.jpg`.
- Fix: use a square or 4:5 piece in place of the film on phones.

**16. Figures crowd each other. 1024.**
- "1,200+" and "480M" are 24px apart and read as one line. "Founder hours given back" wraps when the others do not.
- Evidence: `S/x1024/num1.jpg`.
- Fix: cut the card's side padding to 56px below 1280, and give the figures column more width.

**17. The talk page is off the grid and plain. 1440 and 768.**
- The form ends at 1364 while the menu ends at 1408. At 768 it stops short of the right gutter. The left half under the line is empty and nothing of the factory carries over.
- Evidence: `S/x1440/talk.jpg`, `S/x768/talk.jpg`. Code: `factory.module.css:1408`.
- Fix: right-align the form to the gutter, full width below 1024. Put one drawn piece, such as the press or the finished stack, under the copy.

### Nit

**18. The hand-off into the first picture is a plain cut.** Theirs rolls two circles over the photo's edge. Evidence: `S/1440/03.jpg` against `1440-04.jpg`. Fix: let one or two blank posts overlap the top right edge of the stage.

**19. A stray pale dot beside the hero "T".** 1440, at about 650, 342. Only one dot of the pattern shows, so it looks like a mark. Evidence: `S/1440/00.jpg`. Fix: move the pattern clear of the letters, or remove it.

## Section by section against theirs

| Section | How close | Note |
|---|---|---|
| Hero | Close | Same stagger and scale. Busier behind the type. Findings 11, 12 |
| What it is | Very close | The stack lands on the headline as their hand does. Finding 18 |
| Output | Close | Feed window is strong. Product shots get covered. Finding 4 |
| Floor | Very close | Best section. Two stops need reframing. Finding 5 |
| Driving it up | Falls short | Right idea, broken drawing. Finding 1 |
| Numbers | Very close | Same card, spacing and tags. Finding 16 |
| Rail | Close | Same layout, bad crops. Finding 3 |
| Close and footer | Falls short | Label clash and weak shapes. Findings 2, 6, 9 |

## What works and must not be lost

- The hero press: one object carries the scroll, blanks go in, posts come out, and the stack lands on the first headline.
- The floor at 1440: even line weight, consistent angle, lime used sparingly, and a clear card.
- The moving feed in its lime frame. It says volume and variety at once.
- The pill headlines in ink, lime and pale. Size and spacing match theirs.
- The white and lime signal films. They belong to the same world as the drawings.
- The outlined numbers card at 1440.
- The logo plate that appears on scroll. It fixes a real weak spot on their page.
- The phone floor, which keeps its pinning and stays readable.
