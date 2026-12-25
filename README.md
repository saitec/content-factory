# Content Factory

Marketing site for Content Factory, a shopOS studio: an autonomous production studio and creative
team that runs 24/7, with a Content Factory for channels and a CRO Factory for catalogs.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS v4 (colour tokens in `src/app/globals.css`, `cf-*`)
- Orbitron Black (headlines, a stand-in for Comesa until its web licence is bought: `src/components/factory/title-font.ts`) + Outfit (body) via `next/font`
- pnpm

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Pages

- `/`: the homepage, a walk through a real-time 3D factory (`src/components/world/`, built by `blender/world/`)
- `/b`: version B of the homepage, for testing against `/`: one phone, a factory, a hundred, a box, your brand (`src/components/pack/`)
- `/attention`: the homepage before that ("Attention is all you need.")
- `/book`: Book a call
- `/design-system`: the design rules, tokens, type, motion and components (start here before changing anything)
- `/storyboard`, `/fonts`, `/brand`: internal review pages from the design process
- `/crafeed`: the revamped crafeed.com, with all of Crafeed's content. `/crafeed/design-system` holds its design rules, tokens, type, motion and components; `/crafeed/brand` is the asset library; `docs/crafeed/inventory.md` lists what was captured
- `/shopos-website`: the ShopOS site. Taking it to another repo: [`SHOPOS-HANDOVER.md`](SHOPOS-HANDOVER.md). Its look: [`DESIGN.md`](src/modules/shopos-grid/DESIGN.md)

## Structure

- `src/app/page.tsx`: the homepage: the hall (`components/world/stage.tsx`), then the booking form and footer
- `src/app/design-system/`: the design system page; `rules.ts` is the single source for the rules and the Markdown export
- `src/components/site/`: hero (`scroll-hero`), to-do (`todo-scroll`), work grid, progressive blur, footer and its snap, nav
- `src/components/brand/logo.tsx`: the wordmark
- `public/hero-loop/`: the hero loop (`hero-sign-*`: 720p / 1080p / 1440p)
- `public/work/`, `public/factory/`, `public/closer/`: pictures
- `blender/`: hero source: the Blender scene (`hero-loop.blend`), set plates, stills, the Seedance clips (`sd-clips/`) and their 4K upscales (`sd-clips-up/`)
- `scripts/stitch_hero.py`: builds the hero loop from the clips (eased line wipe, grade, seamless loop)
- `scripts/render_stills.py`: renders one held still per set from the Blender scene

### The 3D hall on the homepage

The hall is modelled in Python, its light is baked in Blender Cycles, and a small custom WebGL2 renderer
draws it live: sun shadows, floor reflections, light in the air, contact shade, temporal anti-aliasing with
upscaling, lens and motion blur, bloom, film. How it works, what each quality costs and its limits:
[`docs/world-renderer.md`](docs/world-renderer.md). `/?look` opens the panel to switch effects and see buffers. No 3D scene file and no photographs of surfaces.

| Where | What |
| --- | --- |
| `blender/world/scene.py`, `geo.py` | the hall, the machines, everything that moves, the printed labels |
| `blender/world/textures.py` | the eight materials (height, roughness, tone) and the label sheet |
| `blender/world/bake.py`, `export.py` | light maps and reflection probes for day and night, packed into `public/world/` |
| `blender/world/media.py`, `stills.js` | the posts on the belt; the first picture and the stills |
| `src/components/world/engine/` | `shaders.ts`, `pipeline.ts` (quality steps in `TIERS`), `line.ts` (belt timing), `path.ts` (camera), `world.ts` |
| `src/components/world/engine/crew.ts` | the seven robots, the copier's eyes, neon, sparks and confetti, the mirror ball |
| `src/components/world/engine/phone.ts` | the hotline at the last stop: types what you type, its keys fill the form, rings when you send it |
| `src/components/world/copy.ts` | every word of the walk, and what the robots say when you poke them |

```bash
pip install bpy pillow scipy
WORLD_CACHE=/tmp/world python3 blender/world/bake.py        # about an hour on 4 cores; `quick` for a rough one
python3 blender/world/textures.py                           # materials and labels only, no baking
node blender/world/stills.js                                # with `pnpm dev -p 3100` running
```

Changing the shape of anything the hall is built of (`build` in `scene.py`) means baking again; changing
what moves (`movers`, `crew`), materials or labels does not
(`bake.py export` is enough). `/?render=still|low|medium|high|ultra` forces a quality. Phones get smaller
textures; reduced motion, data saver, 2G and machines without a graphics card get the stills. The renderer
measures itself behind the loader and steps its quality down when frames take too long. Visitors can turn off
motion blur, shake, background blur, grain and fringing under "Picture". A roller shutter with the logo stays down
until the hall is loaded and has been drawn once at every stop (at most 15 seconds).

### Version B

`/b` is a second homepage to compare with `/`. One long scroll drives one number, `s` (0 to 5), and
`src/components/pack/engine/pack.ts` draws the whole story from it, so it plays both ways.

- the set is a miniature on a workbench: a phone lying flat is the floor, a timber factory stands on it, a knitted worker runs it. All of it is built in code (`parts.ts`), no downloaded models
- `film.ts` is the camera: every frame is the average of several takes. Each take moves the lens, the big softbox, the room light and the pixel grid a little, which is where the soft shadows and the blur come from. Moving, a frame is 3 to 12 takes, whatever the machine manages; standing still it refines to 256 and then stops drawing
- `stuff.ts` holds the materials (knit, felt, wood, card, brick, metal, plastic) and the loose fibres; `skins.ts` the screens, prints and blocks
- `wall.ts` draws the blurred workshop behind, once: open `/b?bake` and save the canvas as `public/pack/wall.webp`
- `/b?look` opens the workbench: turn the set, stop it, change samples, aperture, light size, fuzz and exposure
- `/b?shot=2.5,3,256` holds one exact moment (stop, seconds, takes); add `&view=wide`, `medium` or `close` for the stills
- without a graphics card the page shows pictures instead (`blender/pack-stills.js` makes them again); `/b?render` insists on 3D
- the words are in `pack.tsx`
- the A/B switch in both headers is `site.compare` in `src/config/site.ts`: set it to `false` once one has won. Leads say which version they came from

### Getting back to people

`src/config/site.ts` → `contact.whatsapp` (country code and number, digits only) and `contact.email` are
where the WhatsApp buttons and the email links go. The form asks for a phone number or an email and posts
it to `/api/lead`, which passes it on to `LEADS_WEBHOOK_URL`: a Slack incoming webhook, Zapier, Make, or
anything else that takes JSON (`text`, `reach`, `brand`). Without that variable the form offers the same
message on WhatsApp instead.

### Hero loop, current pipeline (no video generation)

1. `blender/signs/<set>.png`: one still per set with "Content so good" in the scene, its own seat
   and warm skin (image model, from the Blender stills as reference).
2. `scripts/tools/mask.swift`: subject matte with the macOS Vision cut-out
   (`swiftc -O scripts/tools/mask.swift -o mask && ./mask in.png in-mask.png`).
   The seat (and anything that sits with him, like the TV-room dog) gets its own matte, so he and
   his seat can leave the room together: `blender/seats.json` holds a box + points per set, and
   `uv run --python 3.12 --with "rembg[cpu]" python scripts/seat_mattes.py` writes
   `<set>-seat.png` next to each still (SAM; the first run downloads ~375 MB of weights).
   `scripts/mattes.py` merges the two.
3. `python3 scripts/prep_sets.py`: splits each still into `blender/layers/<set>/` (him + seat, the
   set with them filled out, the sign-off frame). Sign boxes and flicker frames live in `blender/sets.json`.
4. `Blender -b --factory-startup -P scripts/build_living.py`: a seamless 4 s loop per set
   (camera drift + parallax, breathing, sign flicker), about 4 minutes for all ten.
5. Live hero (what the site shows): one scene, the gadget shop, marked `"live": true` in
   `blender/sets.json` (its red neon is taken out by "decolor"/"erase" there, and "face" marks his
   eyes and brows). `blender/lookup/<set>.png` is him looking up at the viewer (image model, from
   the sign still), cut out with the same mask tool. After any change, in order:
   `python3 scripts/prep_sets.py 02-neonshop` (cuts him and the look-up pose tight, fills his spot
   in the room with real room from the look-up still), `python3 scripts/flow_pose.py 02-neonshop`
   then `Blender -b --factory-startup -P scripts/build_lookup_anim.py -- 02-neonshop` (the move
   between the poses), then `python3 scripts/export_live.py` (writes `public/hero-live/` for the live
   sets). `src/components/site/live-hero.tsx` draws it in WebGL2: he breathes and keeps scrolling
   his phone, blinks, glances and raises his brows now and then, the sign shimmers every 5–10 s; as
   soon as you scroll he puts the phone down and looks up at you while the whole picture goes down
   into a box under the headline, and back to his phone at the top. Without WebGL2, or under reduced
   motion, the poster still stands in.
6. Older fallback video (the ten-set loop, not used by the site now): encode each to
   `blender/living-clips/<set>.mp4`, then
   `OFFSETS='{}' GRADE=0 UNSHARP=0.25 OUT_W=2560 python3 scripts/stitch_hero.py blender/living-clips out.mp4 <sets…>`
   and `scripts/encode_hero.sh out.mp4 public/hero-loop/hero-sign`.

Render frames, master videos and archived renders are not committed (see `.gitignore`); they can be
regenerated from `blender/` with the scripts.
