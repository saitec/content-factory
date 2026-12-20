# Round 3 debate

All four reports agree: no blockers and no majors. Ten minor points came in. After the fixes below, nothing above a nit is open.

## Settled

1. **How small the wide Blipo post should be.** Design said 32% of the stage, motion said 30%. Outcome: 30%. Its label is hidden where the picture is too small to hold a label and its headline.
2. **What goes into the copier.** Story wanted none of the posts that come out to be among those that went in. Round 2 had warned about an empty belt. Outcome: three Zubbo posts go in, twice each and far apart, and five others come out. The belt still looks full enough.
3. **Blank pictures in Safari's engine.** Engineering could not reproduce it by waiting on the page. A scroll through the whole page did, on the build they tested: up to eight posts stayed blank on the way down. Outcome: fixed, and the same scroll now finds none.

## The list, worst first

| # | Width | What | Outcome |
|---|---|---|---|
| 1 | 1440, 390, Safari's engine | Some posts in the wall and on the floor stay blank | Fixed: pictures that are moved by a transform are asked for a screen and a half ahead |
| 2 | all | The rail's arrow can stop working when a move is interrupted | Fixed: where it was going is forgotten once the row rests |
| 3 | Phones held sideways | The offer under the button is cut off | Fixed: the close stacks there, as on an upright phone |
| 4 | 390, Safari's engine | The hero line runs into the press | Fixed |
| 5 | 1440, 1024 | The closing line touches the button as it appears | Fixed: they move together, 24px apart all the way |
| 6 | 1024 to 1920 | The first Blipo post covers the speaker | Fixed |
| 7 | 1440 | The same posts go into the copier and come out | Fixed |
| 8 | 1440, 390 | Two yellow jackets side by side, and two fried eggs | Fixed |
| 9 | | Nits: touching letters at the close, "Start" under the logo plate, hero title past its column, films that sharpen once a second, "Reel" on a still, talk page step 3, a binned post on the talk page, the logo without JavaScript | Fixed |

## Left as they are, all nits

- The foot of a cup shows under the first Hushel post at 1440.
- "UGC" sits alone on a second row at 768.
- In Chromium, a second tap on the footer egg does not shut it. A tap elsewhere does.
- `ovvie-drop` plays for a moment while its post is still a blank card.
- Two bubbles fade in from nothing in `ovvie-fall`.
- At 3440 wide, posts leave the floor just before the right edge.
- The talk page loads the title font and does not use it.

## Not checked

A real iPhone, a real screen reader, and sending the form from Safari.
