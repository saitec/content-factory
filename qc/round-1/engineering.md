# Engineering review, round 1

Commit 0d12f05, http://localhost:3241/v2 and /v2/talk. Shots and logs are in /private/tmp/claude-502/s/451621519085/scratchpad/qc/r1-eng/ (called `r1-eng/` below).

## 1. Verdict

The page is sound. There are no console errors, no bad responses, no broken images and no page overflow in Chromium or WebKit at 1440, 1024, 768 and 390. Lighthouse is 100 for performance and 97 for accessibility. No blockers. Four things should be fixed before it ships: films that play on hidden slides, the talk page opening at its foot, the factory floor on a phone held sideways, and a link on the live home that now leads to this page.

## 2. Findings, worst first

### Major

**1. All widths, both carousels: films on hidden slides load and play.**
- Waiting slides are only `visibility: hidden`, and the observer in `Clip` does not notice that. At "Five brands on the line" five films run when one slide is showing. At "What we read" the hidden signal films run too.
- Up to 7 films played at once at 1440, with at most 3 of them really visible. Hidden slides kept playing after the carousel was paused.
- Evidence: `r1-eng/a-cr.log` and `a-wk.log` ("inert slide"), `b-cr.log` ("films while paused"). Code: `clip.tsx:21-30`, `stage.tsx:33-45`, `factory.module.css` `.slide`.
- Fix: tell `Clip` whether its slide is the current one. Load and play only then, and pause when the slide has finished leaving.

**2. All widths, every "Talk to us" link: the talk page opens at its foot, then slides up to the top.**
- Right after the click the talk page is at 287px of scroll at 1440 and 556px at 390, which is its very bottom. It then scrolls up by itself. Same in both engines, from any depth.
- Cause: `globals.css:87` sets `scroll-behavior: smooth` on `html`, and Next 16 no longer turns that off when the route changes.
- Evidence: `r1-eng/f-cr.log`, `f-wk.log`. Next's guide: `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md:961`.
- Fix: add `data-scroll-behavior="smooth"` to `<html>` in `src/app/layout.tsx`. That file is shared with the live home and the other sites, so check those too.

**3. Phone held sideways (844x390 and 932x430), the factory floor: the step card covers the headline and slides under the menu.**
- The step's name is hidden behind the menu, and "rewards" is cut off by the card. 844 counts as a wide screen, so the phone gets the desktop card on a 390px tall screen.
- Evidence: `r1-eng/land-floor-chromium.jpg`, `land-floor-webkit.jpg`. It is fine at 1280x640 and 1024x600.
- Code: `.stepCard` and `.floorHead` in `factory.module.css`.
- Fix: add a short-screen rule, for example `(max-height: 500px)`, with a small card (about 16px padding, 20px title, no 56px gap over the dots) and the headline higher and smaller.

**4. Live home: its "Previous site" link now opens V3.**
- `src/components/attention/attention.tsx:79` still points to `/v2`. The older home moved to `/previous`, so after merge the live home sends people to this unfinished page.
- Fix: point it to `/previous`. This is a one-line change to the live home, so get the user's word on it.

### Minor

**5. 1600, 1280, 1180 and 768, "Fresh off the line": the right arrow never switches off and the last dot never fills.**
- The row is at its end but the button still looks live and does nothing. 1440, 1024 and 390 are fine.
- Evidence: `r1-eng/b-cr.log` and `b-wk.log`, "rail". Code: `rail.tsx:30`. The page count rounds up, the current page rounds to nearest.
- Fix: treat `scrollLeft >= scrollWidth - clientWidth - 2` as the last page.

**6. "Fresh off the line", keyboard: focus is lost at the end of the row.**
- The focused arrow becomes `disabled`, so focus falls back to the page body. Code: `rail.tsx:62,72`.
- Fix: use `aria-disabled` and ignore the press.

**7. Lighthouse accessibility: the missing 3 points are all contrast.**
- Only the waiting headline words are flagged ("your", "like", "a", "off", "the", "line"). They sit at 12% opacity, which is 1.27 to 1; 3 to 1 is needed.
- Code: `.word { opacity: 0.12 }`. The effect is on purpose, and the words do light up.
- Fix: the score already passes 90. To clear it, start the words at about 0.5 opacity and measure.

**8. Safari engine, after going from /v2 to the talk page: the hero films keep playing unseen.**
- Next keeps the old page hidden in memory. In WebKit two films ran on (0.07s to 1.57s in 1.5 seconds). Chromium pauses them itself.
- Evidence: `r1-eng/f-wk.log`. Code: the cleanup in `clip.tsx:31` only drops the observer.
- Fix: also pause the film in that cleanup.

**9. 390, footer: an invisible link to shopos.ai can be tapped.**
- The closed easter egg's link is at zero opacity but still takes taps, in the empty space at the left of the footer card.
- Evidence: `r1-eng/c-cr.log`, "egg"; `egg-closed-chromium.jpg`. Code: `src/components/site/shopos-egg.tsx`, shared with the other sites.
- Fix: `pointer-events: none` until it is open. Keep it focusable, since focus opens it.

**10. 360 to 430, the close: the two pale frames end with a flat, cut-off foot.**
- The page runs out before they finish settling, so `.closePin` clips them by 8 to 11px at 390 and 14 to 19px at 430.
- Evidence: `r1-eng/close-390-chromium.png`. Code: `close.tsx:21`.
- Fix: finish the settle earlier on phones, for example `ramp(top, 0.1, 0.8)`, or let the phone layout overflow.

**11. All widths: some motion is not transform or opacity.**
- `.dotShape` animates `width`, which causes layout. `.slide[data-state="leaving"]` animates `clip-path`. The floor bars rewrite SVG path data as you scroll (`floor.tsx:112-119`). The colour fades are harmless.
- The saved timings show no harm: 60fps median, one frame over 34ms under a 4x slowdown.
- Fix: change the dot to a transform. Either rebuild the wipe and the bars with transforms, or accept them as exceptions to the brief.

**12. Talk form: spaces count as an answer, and there is no way on if no email app opens.**
- Name and brand accept only spaces, giving a blank subject and name. The message says the email app "should be open", but shows no address to copy.
- Evidence: `r1-eng/c-cr.log`, "form"; `form-sent.jpg`. Code: `talk-form.tsx:13-19`.
- Fix: trim and check the values, and show the address in the message.

**13. All pages: five fonts are preloaded and one is used.**
- Geist Mono, Geist, Anton and Unbounded are fetched with Outfit, about 149 KB in total, of which Outfit is 33 KB. No text on /v2 uses Geist Mono, but its file is downloaded.
- Code: `src/app/layout.tsx`, shared and there before this branch.
- Fix: set `preload: false` on the fonts /v2 does not use, after checking the live home.

**14. 320: the pill "the algorithm rewards" runs 26px off the right edge.**
- 360 and up are fine. Evidence: `r1-eng/320-floor.jpg`. Fix: a smaller `.floorHead` headline under 360px.

### Nits

- **Touch targets.** Carousel and step dots are 24px wide, and footer links are 20px high. A thumb wants about 44px.
- **Rail focus ring.** Only its top and bottom lines show, because the sides fall off screen (`focus-chromium-1440-22.jpg`). Use a negative `outline-offset`.
- **Talk page** has no skip link. /v2 has one.
- **Floor steps.** A screen reader is not told when the step changes, and steps it is not on are hidden from it.
- **Observers** in `frame.ts`, `clip.tsx` and `stage.tsx` read the first queued entry, not the last. On a busy page a fast scroll could leave the wrong state. I did not see it happen.
- **Reduced motion** is read once by `Clip`, so turning it on mid-visit does not stop films that are already playing.
- **Without JavaScript** plain headline words stay at 12% (`nojs-what.jpg`).
- **Count-up numbers** are the only real source of layout shift: 0.003 to 0.009 for the whole page, far under the 0.1 limit.
- **Leftover:** the `green` headline tone is never used (`headline.tsx:7`, `factory.module.css:276`). Every file in `public/v2` and every class in the stylesheet is used.

## 3. What works and must not be lost

- **Lighthouse on /v2:** performance 100 on desktop and on three phone runs; largest paint 0.3s and 1.2s; blocking time 0 to 10ms. SEO is 63 only because the page is set to `noindex`; remove that at launch. There is no Lighthouse run for /v2/talk.
- **Links:** every "Talk to us" works by mouse and by touch. The menu links land exactly on their sections, also from the talk page and on a direct load.
- **Back and forward:** Back returns to the same scroll position, with headlines already shown.
- **Keyboard:** the order follows the page, every stop is on screen with a solid ring, and nothing hidden takes focus. The egg's link shows itself on focus.
- **Resizing** mid-floor across 1440, 1024, 768, 767 and 390 gives the same picture as a fresh load.
- **Reduced motion:** no films are fetched, nothing moves by itself, headlines show in full, and the dots still work.
- **Screen reader structure:** one h1, clean h2 and h3 order, named sections and buttons, drawings hidden, correct numbers read out.
- **Off screen:** films scrolled out of view do stop. On the talk page no frame loop runs and one observer is left. Over 13 trips, listeners and nodes stayed flat from trip 5 to 13.
- **Form:** empty and badly written emails are caught, and focus goes to the first problem.
- **Live home:** its own code is untouched. Local `main` is behind, so `git diff main --stat` shows 179 source files from other merged work. Against `origin/main`, this branch changes only /v2, /v2/talk, /previous, `components/factory`, `public/v2` and research. `/previous` is an exact copy of the old /v2.
- **Geist Mono:** no element on /v2 uses it.

## Not checked

- A real phone. The floor is pinned at `100lvh`, so the step card's lower edge may sit behind Safari's toolbar while that is showing. Check it on an iPhone.
- A real screen reader. I read the accessibility tree instead.
- Submitting the form in WebKit. In Chromium I stopped the email link before it opened anything.
