# Engineering review, round 2

Commit 806ef83, /v2 and /v2/talk. Checked in Chromium and WebKit. Shots and logs are in `/private/tmp/claude-502/s/451621519085/scratchpad/qc/r2-eng/` (called `S/` below): `cr.log`, `wk.log`, `x-cr.log`, `x-wk.log`.

## 1. Verdict

No blockers and one major. Most of round 1 is properly fixed: the carousels, the talk page's position, sideways phones, the form and the footer egg all hold up in both engines. The major is new: with reduced motion on, the giant "factory" covers the new line under the close button. One round 1 fix does not work: in Safari's engine the hero films still play behind the talk page.

## 2. Round 1 findings

| # | Finding | Now | Evidence |
|---|---|---|---|
| 1 | Films on hidden slides | **Fixed** | Every frame watched for 13 seconds per carousel, both engines: never more than one slide playing, none while hidden |
| 2 | Talk page opens at its foot | **Fixed** | Scroll is 0 from the first frame, from four depths, by the header and the close button |
| 3 | Sideways phone, floor card | **Fixed** | 932x430, 844x390, 667x375: card, headline and menu are clear of each other. `S/side-floor-chromium-844.jpg` |
| 4 | Live home's "Previous site" link | Waiting for the client | Known |
| 5 | Rail arrow never switches off | **Fixed** | 17 widths, 320 to 2560. New small points: findings 3 and 4 |
| 6 | Rail loses keyboard focus | **Fixed** | Focus stays on "More posts" at the end |
| 7 | Waiting words' contrast | Left on purpose | Still the only 3 points lost on /v2. /v2/talk scores 100 |
| 8 | Safari plays hidden films | **Not fixed** | Finding 2 |
| 9 | Closed egg link can be tapped | **Fixed** | No hit when shut, at four widths |
| 10 | Phone close frames cut flat | **Fixed** | Whole at 320, 360, 390 and 430. `S/close-chromium-390x844.jpg` |
| 11 | Motion other than transform and opacity | **Partly** | The dot and the wipe now use transforms. Bars, piles and the arm still rewrite SVG paths; floor posts get a new `clip-path` as they pass a machine |
| 12 | Form takes spaces, shows no address | **Fixed** | Spaces refused with a message; the address is shown |
| 13 | Five fonts preloaded | Not changed | Sits in the shared layout, so it needs the client's word |
| 14 | 320 headline off the edge | **Fixed** | Nothing runs off at any width tested |

Nits fixed: the rail's focus ring, the talk page's skip link, the observers, headline words without JavaScript, the count-up shift (now 0.004 or less) and the unused green tone. Still open: small touch targets, floor step changes not announced, and films ignoring reduced motion if it is switched on mid-visit.

## 3. Findings now, worst first

### Major

**1. Reduced motion, 844 to 1920 wide, the close: "factory" covers the offer.**
- "A 20-minute call. You see a week of output before you sign anything." sits under the giant type and can't be read. Nothing moves in this mode, so no scroll position clears it. The button label stays readable. 768 and phones are fine.
- The same happens without JavaScript at 1440.
- Evidence: `S/rm-close-chromium-1440.jpg`, `S/rmclose-webkit-1024.jpg`. Code: `close.tsx:19-24`. `still` leaves the type in place but sets `--said` to 1.
- Fix: under reduced motion, and under `scripting: none`, drop the pinning and stack the type, the button and the line, as the phone layout already does.

### Minor

**2. Safari's engine, /v2 to the talk page: hero films keep playing unseen.**
- Two films ran from 0.05s to 1.25s while hidden. Chromium pauses them by itself.
- Cause: React empties `film.current` when it hides the page, before the cleanup at `clip.tsx:39` runs, so there is nothing to pause.
- Evidence: `S/wk.log`, "hiddenfilms".
- Fix: use the box, which the effect already holds: `el.querySelector("video")?.pause()`. That also removes the need for the lint exception.

**3. Rail, all widths: quick presses are lost.**
- Three quick clicks on "More posts" move one post, not three. Same in both engines.
- Cause: `go(page + 1)` uses the page from the last scroll event, which has not moved on yet.
- Evidence: `S/x-cr.log`, `S/x-wk.log`, "quickrail". Code: `rail.tsx:48-52`.
- Fix: remember the target in a ref, step from that, and reset it when the scroll ends.

**4. Rail, several widths: the last press barely moves.**
- It moves 37px at 1440, 30px at 1180, 43px at 390 and 22px at 767. It feels like a dead button.
- Evidence: `S/cr.log`, "rail". Code: `rail.tsx:27`, which only merges stops within 8px.
- Fix: merge any stop within about 80px of the end.

**5. 320 and 390, footer egg: its open line clips the offer above it.**
- The bubble cuts the bottoms of "before you sign anything."
- Evidence: `S/egg-chromium-390-v2.jpg`, `S/egg-chromium-320-v2.jpg`.
- Fix: about 24px more space under the close on phones, or lower the bubble onto the footer card.

### Nits

- **Egg in Chromium, by touch:** a second tap does not shut it, because it still has focus. A tap elsewhere does. WebKit shuts it.
- **320, the close:** the button label wraps to two lines and sits left-aligned. Add `text-align: center`.
- **Hero:** one film (`ovvie-drop`) plays while its post is still a blank card before the press.
- **Touch targets:** the dots are still 24px wide.
- **Code:** the "One size for all" comment in `hero.tsx:12` is detached from the line it explains.

## 4. What works and must not be lost

- **No errors, failed requests or sideways overflow** at 12 sizes from 320 to 1920, in both engines.
- **The wipe plays** smoothly in both engines. Pause holds, and clicking quickly through every dot leaves one slide showing.
- **Back and Forward** return to the exact place, at 1440 and 390.
- **Keyboard:** every stop is on screen, uncovered and ringed. The close button shows its label when focused, even while the type crosses it.
- **The egg** works by mouse, touch and keyboard, and stays open while the pointer crosses to the link.
- **Reduced motion:** no films fetched, no animations, no faint words. In WebKit at 390 one stop of the sweep showed a position change; I did not find out why.
- **Without JavaScript** headlines, copy, numbers and links all show.
- **Memory:** flat from trip 5 to trip 13, with no frame loop left on the talk page.
- **Scope:** against `origin/main`, the only existing page changed is /v2. The live home and shared layout are untouched, and nothing in /v2 uses Geist Mono.

## Not checked

- **Scroll smoothness after these changes.** `lh-r2` holds Lighthouse runs only, which cover page load. The floor now does more per frame, so repeat round 1's frame timing on an idle machine.
- **A real iPhone or a real screen reader.**
- **Submitting the form in WebKit.** In Chromium I stopped the email link before it opened anything.
