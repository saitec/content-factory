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
