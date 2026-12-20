# Engineering review, round 3

Commit 0a45957, /v2 and /v2/talk, in Chromium and WebKit (Safari's engine). Screenshot and log names are from this round's set, which is not in the repo. Code paths start at `src/components/factory/`.

## Verdict

Ready to show once two small faults are fixed. No blockers and no majors. All five ranked findings from round 2 are fixed in both engines. Two of those fixes brought a new minor fault each: the rail's arrow can stop working, and sideways phones lose part of the closing offer.

While I was testing, fixes for both appeared in the working files. I have read them but not run them, because the test server still has the older build.

## Round 2 findings

| # | Finding | Now | Evidence |
|---|---|---|---|
| 1 | Reduced motion or no JavaScript: "factory" covers the offer | **Fixed** | Reduced motion clear at 7 sizes, no JavaScript clear at 3, both engines. `rmclose-chromium-1440.jpg` |
| 2 | Safari's engine: hero films play behind the talk page | **Fixed** | Their clocks stand still, and they play again on Back |
| 3 | Rail loses quick presses | **Fixed**, with a side effect | Three quick presses move three posts at 390, and reach the end at 1440. Side effect: finding 1 |
| 4 | Rail's last press barely moves | **Fixed** | At least 80px at all 17 widths, 320 to 2560 |
| 5 | Egg's open line clips the offer on phones | **Fixed** | `egg-chromium-390-v2.jpg`, `egg-chromium-320-v2.jpg` |
| 6 | Nits | **Mostly fixed** | The 320 button label, the dots and the code comment are done. Two remain, listed below |

## Findings, worst first

### Minor

**1. "More posts" can stop working. Both engines, worst at 1440.**
- Press it twice, open the talk page while the row is still moving, and come back. The row is at the start, the arrow looks active, and pressing it does nothing. An arrow key on the row while it is moving does the same.
- After one press instead of two, or at 390, it works but skips posts.
- Pressing "Earlier posts", or scrolling or touching the row, can free it.
- Cause: `rail.tsx` remembers where the row was going, and only forgets when the row gets there.
- Evidence: `goal-chromium.log`, `goal-webkit.log`, and the "jam" test.
- Fix: forget the target once the row has rested. The working files now do this after 250ms. From reading it, that covers every case I found.

**2. Sideways phones cut the offer under the button. 844 and 932 wide, both engines.**
- At 844x390 the second line is cut through. At 844x340, about what is left with the browser's bars showing, most of it is gone. Scrolling doesn't help, because the panel clips it. It fitted at 844x390 in round 2.
- The button also starts under the menu.
- Cause: the wider middle column for tablets also applies to sideways phones.
- Evidence: `close-chromium-844x390.jpg`, `sideclose-webkit-844x340.jpg`.
- Fix: use the stacked phone layout on short screens. The working files now do this below 560px high, in both `close.tsx` and the styles, and the two limits match.

### Nits

- **844x390, Blipo slide:** the "Thumbnail" label covers the thumbnail's own headline (`wide-chromium-844.jpg`). The new label rule in the working files does not cover this size. Hide it at `max-height: 500px` too.
- **Egg in Chromium, by touch:** a second tap still doesn't shut it. A tap elsewhere does.
- **Hero:** the `ovvie-drop` film still plays while its post is a blank card.
- **No JavaScript:** the logo never gets its white plate, so it disappears over the big "factory" (`nojsclose-chromium-1440.jpg`). Show the plate under `scripting: none`.
- **Talk page:** it downloads the new title font, 18 KiB, and doesn't use it. Fine to leave.

## Lighthouse, from the supplied reports

| Page | Performance | Accessibility | Best practices | SEO | Main content shows |
|---|---|---|---|---|---|
| /v2 phone, two runs | 100 | 100 | 100 | 63 | 1.2s |
| /v2 desktop | 100 | 100 | 100 | 63 | 0.3s |
| /v2/talk phone | 100 | 100 | 100 | 60 | 0.9s |

- No blocking time and no layout shift in any run.
- SEO is low only because of the noindex.
- /v2 is 2.4 MB on a phone, and 1.7 MB of that is film. The new pictures and font did not slow it.
- Accessibility was 97 in round 2. The waiting headline words no longer count against it.

## Checked and working

- **Errors:** no console errors and no broken files, in both engines. The only failed requests were ones the browser drops when you leave a page.
- **Old file names:** none left in the code, the research notes or the page's requests. Every picture and film the code names exists.
- **Menu and jump links:** every one lands exactly on its section, from both pages.
- **Call to action and form:** all "Talk to us" links go to /v2/talk. Empty and spaces-only fields are refused with a message. In Chromium the email is filled in correctly; I stopped it before anything opened.
- **Talk page and back:** it opens at the top from every depth. Back returns to the exact place.
- **Keyboard:** every stop is visible, uncovered and ringed.
- **Width:** nothing overflows at 12 sizes from 320 to 1920. The Rubik titles fit at the six widths I measured.
- **The wide third post** stays inside its slide at all seven sizes.
- **Reduced motion:** no films load and no animations run.
- **Carousels:** one slide's films at a time, and pause holds.
- **Memory:** flat from trip 5 to trip 13 in Chromium. No frame loop is left running in either engine.

## Not checked

- **The fixes now in the working files.** Once they are built, rerun the rail, the sideways close and the titles, whose sizes also changed.
- **Pictures staying blank in Safari.** The working files add a safeguard for this. I could not reproduce it in 70 seconds on the feed and the floor, at 1440 and 390. I see no harm in the safeguard.
- A real iPhone, a real screen reader, and sending the form in WebKit.
