# Herd Unherd: the elephant page (after hape.io)

## Intent
Rebuild Herd Unherd as the simplest of the sites: hape.io's flow and look, with a
photoreal elephant where hape has its 3D ape. Sai's scope: a couple of scrolls,
one hero, a "coming soon" line and a request invite. No elephant world.

## Goals
- Hape-level clarity in the render: sharp, studio-lit, fashion-film feel.
- Same theme as hape: a dark, saturated red studio, floating specks, light
  streaks, a big headline beside the animal, a loader with a percent ring.
- Request invite with the line: "We work only with brands that want to make a
  difference, and set them up with next-generation creative systems."

## Non-goals and anti-goals
- No partners strip, roadmap, marketplace or bottom nav from hape.
- Not a copy of hape's ape, outfit, wordmark, copy or assets. Its structure and
  mood only.
- Not cartoon or plastic CGI: the elephant must read as real.

## Approaches
1. **Sloosh render, scrubbed by scroll (chosen).** Photoreal stills, then one
   Seedance move between them, cut into frames like the sheep film. It reuses
   the film player we already have, and looks real.
2. Live 3D model, as hape does. That needs a modelled, rigged, dressed elephant
   at fashion quality: a modelling job, not a page build.
3. A single still with parallax. Cheapest, but it loses hape's turn and walk.

## The page: hape's elements, our content
The user wants hape's elements, not just its flow. Each one, in order:

| hape | ours |
|---|---|
| Red loader: wordmark, percent ring, "Catching a bunch of HAPES" | Same, with "Rounding up the herd" |
| Film grain over the red, floating glowing specks | Same, on our red |
| Wordmark top left, round menu button top right | Same |
| Glowing white light streaks drifting in 3D around the figure | Same, drawn in WebGL or CSS over the film |
| Dark close behind the head, the camera swings round as the red lights up | The Seedance film, scrubbed by scroll |
| Small kicker (`• • •`, `03/`), two-line heavy uppercase headline, short paragraph at the side | Same type system, our copy |
| Big centred statement ("Discover 8192 unique…") | "Coming soon" |
| Bottom bar: sound toggle at left, centre pill nav, a link at right | Sound toggle, a pill to Request invite, a counter |
| Partners strip of red-tinted cards, many marked "coming soon" | "Coming soon" cards for what the studio is making |
| Footer: big quote left, "Connect with us" links, legal row | Our own quote, links, legal |

The elephant: photoreal, tall like a runway model, styled to look creative:
sunglasses, a chain, a printed jacket, a confident pose. It moves in a
Seedance film rather than standing still.

## Calls made (correct any)
- **The elephant (the user's call):** photoreal, dressed in dark fashion
  streetwear and standing like hape's ape. Our own outfit, not hape's.
- Ground: hape's deep red, since the user asked for the same theme. Pink stays
  for the one accent word.
- Built as a new page beside the sheep site, so that work stays until the name
  is confirmed. The name lives in one place.
- Request invite opens an email to the studio until there is a form backend.

## Left to the builder
Copy beyond the invite line, exact scroll lengths and the phone crop.

## Round 2 (same day): an agency, not a coming-soon page

Feedback: the wide uppercase type didn't work, the wordmark is one word ("Herdunherd", no divider line),
the copy should say plainly that this is a creative agency, with elephant lines. Show that we make bold work
without showing any work. Add a manifesto, a "Why we matter" and a form. Elephant's blueprint
(Drive: Elephant_03_Website_Blueprint_Team_Edition.pdf) gave the lines: never forgets, the memory tax,
"we have excellent ears", the enquiry fields.

- Type: Bricolage Grotesque 800 at display size, sentence case; one word per heading in Instrument Serif italic.
- Opening: once the loader leaves, the film plays on its own from behind the head to the elephant facing
  you (frame 112/144, 4.2s). The scroll then carries it to the full-figure walk. The camera slides the
  elephant away from the copy (the backdrop edge is stretched so the red runs on), with a slight
  push and a lean toward the pointer.
- Page: film (three beats) → manifesto lit word by word → a band of what we make → Why we matter
  (memory tax; we remember, we imagine, we go big) → request invite form → footer. The cards are gone:
  no work is shown.
- Form: name, email, company, website (optional), what to make, what they want to achieve, consent.
  No backend yet: it opens a filled-in email to the placeholder address.

## Round 3 (same day): hape's type, three worlds, one contact form

What the user asked for after seeing round 2:

- Keep the first fold. Change the font to the one hape.io uses, and use the Herdunherd logo.
- Nobody reads kickers or long subtext. Each scroll says one thing: a big two-line headline and a short caption, the way hape does it.
- Nothing below the film except a contact form: the existing Herdunherd one. It is not invite-only; the ask is "Get in touch" and "Drop your request and we'll get back to you."
- The manifesto moves to its own page. "Why we matter" and the band are gone.
- Smoother scroll. No `01/04` counter. Numerals and small labels never use a second font.
- A switch like hape's: press it and the site turns white.

What was built:

- **Type.** hape sets headlines in Integral CF, body in Neue Plak Extended and button labels in Druk Text Wide. All three are paid. Montserrat stands in for everything: weight 900, uppercase, tight tracking for headlines; weight 500 at 15px for captions; weight 600 to 800 with wide tracking for labels and numerals. With an Integral CF licence the swap is one line in `layout.tsx`.
- **Logo.** The `Lockup` SVG from `src/app/herdunherd/_components/logo.tsx`, in the header, loader and footer.
- **The film.** Four beats, no kickers: We never forget; The elephant in the room; For the brave ones (Sai's line as the caption); Got something big in mind? with a Get in touch button.
- **Worlds.** Red, black and white, set by `data-theme` on `.un`. The bar at the foot ("Press Herdbar to switch", or the space bar) fills, the screen flashes white and the next world comes up. The film is drawn in WebGL (`film.ts`): a matte per frame (`public/unherd/film/da`, `ma`, cut by `design/herdunherd-elephant/matte.py`) lets the shader swap the red backdrop for the world's colour, take the red spill off the elephant and keep its floor shadow. The lights have a palette per world. The switch is off during the loader and the opening turn, because only the frames after the turn have mattes. The world is not remembered across reloads.
- **Scroll.** Lenis for the page, and the film eases to the scroll position.
- **Pages.** `/unherd` is the film and the contact form. `/unherd/manifesto` holds the manifesto, lit word by word, with pink for the emphasised words. Chrome (header, menu, bar, footer) lives in the layout, so both pages share it.

Still open: the name and domain (Sai), the form's inbox (it opens a mailto to a placeholder address), and the Instagram and LinkedIn links.

## Round 4 (same day): no switch, one headline size, contact on its own page

- The world switch is gone (the user asked for it out), and with it the mattes and the black and white palettes in the page. `film.ts` and `lights.ts` still know about worlds; that goes when the walking film lands.
- Nothing follows the pointer. Only the scroll moves the camera.
- Every headline is one size. Captions are two lines at most; Sai's line is cut to "We work only with brands that want to make a difference."
- The home page ends on the film's last beat. Its button, and the link at the foot, go to `/unherd/contact`, which holds the form and a "Back home" link. No pink on hover.
- **Typeface, still open.** The user liked Unbounded's width but wants more even letter shapes. Five wide families are on trial behind a temporary picker (keys 1 to 5, or `?type=`): Unbounded, Mona Sans Expanded, Lexend Giga, Encode Sans Expanded, Anybody Expanded. When one is picked, the picker and the other four go.
- **Walking film.** The user wants the elephant to keep walking in real time while the scroll only moves the camera. The old film could not do that (its walk is 2.7 seconds inside a camera pull-back), so the walk is now a looping video: portrait 9:16 so close crops stay sharp, first and last frame the same mid-stride still (`design/herdunherd-elephant/walk-start.jpg`, cut from styled-1), camera tracking back at his pace (Seedance 2.5 draft, 6 seconds, 9.25 credits; the last frame repeats the first and is dropped in the web encode).
  - The opening turn is still the old film's frames. When he faces you the walk dissolves in over 0.7 seconds, lined up on his sunglasses (`WALK` and `GLASSES` in `stage.tsx`).
  - The scroll pulls the camera back from his face until the whole figure fills the screen's height, and slides him aside for the copy. The lights use the same camera.
  - `film.ts` is now a plain 2D canvas that draws layers (frames or video) and stretches the backdrop past their edges. If the video can't play, or motion is reduced, the old frames carry on as before.
  - On the page now: the 480p draft (`public/unherd/film/walk.mp4`), soft in close-up. The 1080p final is quoted at 51.17 credits and waits on approval.

## Round 5

- **Font:** Anybody, set wide (126% on its width axis), picked from the five tried. It is the only family; the picker and the other four are gone.
- **Hand-off into the walk, matched.** The film's last frame and the loop's first frame are the same picture (the loop was started from the still the film ends on; the loop's frame is the strip x 544.7 to 1050.9 of the film's 1600 x 900 frame, to within a pixel). So the film now plays to its end and the loop starts from its first frame at that moment, with a 0.25 second fade.
  - The film's own camera backs away over its last 32 frames. Ours holds on to his sunglasses instead (`TRACK` in `stage.tsx`, measured from the frames and smoothed), so he stays close and ends at the resting close-up.
  - The turn plays 1.5 times faster than shot and eases back to true speed as he starts to walk.
  - The scroll never moves the film now, only the camera. If the video can't play, or motion is reduced, the film's last frame stands in for the loop.
  - The loop on the page is the 1080p final (51.17 credits): `walk.mp4` at 1080 x 1920, `walk-m.mp4` at 720 x 1280 for phones. The master is `design/herdunherd-elephant/walk-final.mp4`, not committed.
- **Menu, after the reference (aks-six-sigma.vercel.app):** three round glass buttons top centre (home, sound, menu); the menu is a blurred sheet over the whole screen with a short numbered list in the middle and a line of links under it. Ours is in the site's dark red, and the numerals are the same font (the reference uses a mono for them).
- **Nothing at the foot of the screen.** The way to the contact page is a button top right, a little bigger; it steps aside while the film's last block shows its own, larger button. On the contact page it reads "Back home".
- **Loader:** the logo is the progress bar (faint, filling from the left), with the count in large numerals bottom left.

## Round 6

- **Header:** the logo on the left; on the right the contact button and the menu button. The home and sound buttons are gone, and so is the sound. The menu sheet keeps its short numbered list; the line of social links under it is gone.
- **Film copy:** headlines only, no caption under them. Each is two fuller lines that say what the agency is: "A creative agency / that never forgets", "We make brands the / elephant in the room", "For brave brands out / to make a difference", "Got something big? / Let's make it loud". One size, a little larger than before; the elephant slides further aside to make room.
- **One scroll, one step (`pager.ts`):** inside the film and the manifesto a turn of the wheel, a swipe or an arrow key glides to the next headline or line and stops there. Past the last step the page scrolls on as usual. The pinned screens take `touch-action: none`, so on a phone a swipe pages instead of dragging.
- **Manifesto, after the reference's "journey" section:** the lines sit in the middle and are read one per scroll, the next one dim beneath. With each line a tilted photograph of the elephant and a numbered word land at the sides and stay. On narrow screens the photographs gather in one pile above the lines.
- **Contact page:** a dark room instead of bright red so the form reads, wider side margins that bring both halves toward the middle, larger labels and fields.
- **Footer:** one small line, "© 2026 Herdunherd" and "Part of ShopOS AI Labs". On the home page it rides at the foot of the film's last screen.

## Round 7

- **Type:** buttons, the form, the footer, the loader line and the manifesto's counter use Geist, a plain family the root layout already loads. Headlines, the manifesto lines and the menu stay in Anybody, set wide.
- **Manifesto:** four lines, text only. The photographs and the words at the sides are gone.
- **Footer:** none on the home page. The one-line footer appears on the contact and manifesto pages only.
