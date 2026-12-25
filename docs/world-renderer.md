# The hall's renderer

Custom WebGL2 on three.js 0.187 (`src/components/world/engine/`). `/?look` opens a panel with every
effect on its own switch, every buffer, and what each pass costs on your graphics card.

## Why not WebGPU and TSL

The hall runs on its own GLSL: baked day and night light, eight box-projected probes, a floor mirror,
temporal upscaling. A move to `WebGPURenderer` would mean rewriting all of it to draw the same picture,
and WebGL2 would still have to be kept for the browsers without WebGPU. The missing effects fit the
pipeline as it is.

## A frame

1. Sun depth: 22 m around the camera in whole-texel steps, plus one map of the whole hall drawn once
2. Floor mirror, blurred by roughness
3. The scene: colour and motion, half float, linear. Reflections, bounced light and contact shadows read
   the frame before, moved to where things are now
4. Half size, with an edge-aware blur: ambient shade, bounced light, fog with sun shafts
5. Temporal anti-aliasing and upscale
6. Depth of field focused on the subject, motion blur
7. Bloom without a threshold, streaks, the eye's exposure
8. Film: exposure, AgX, grade, fringing, vignette, sharpening, grain, dither

The page's words sit above the canvas and are never touched by any of it.

## What the audit found

| Weakness | Now |
| --- | --- |
| Every shadow edge equally soft | Softens with distance from what casts it |
| Movers floated a little over the floor and belt | Contact shadows towards the sun and the lamps |
| Neon and posts glowed but lit nothing | One bounce on screen, added to the baked light |
| Lacquer and metal only saw the baked probes | Reflect what is on screen first, then the probes |
| Fixed exposure from the dark press to the bright hall | The eye follows, at most a third of a stop |
| Haze lifted the blacks | Thinner air, deeper toe |
| Robots sank into the dark at night | A rim from the lamps above |
| Colours near pure black or white | Kept between coal and snow |
| Gradients could band with the grain off | Dither stays on |
| Machine and robot surfaces too clean | Rivets, seams, rust, scuffs, dust |
| The press landed without weight | The camera shakes, less the farther you stand |
| Quality guessed from the card's name, and only ever went down | Measured behind the loader; can step back up once |
| Matrices and vectors made anew every frame | Reused |

## Quality steps

| | Low | Medium | High | Ultra |
| --- | --- | --- | --- | --- |
| Drawn at | 67% | 70% | 75% | 90% |
| Sun map | 1024 | 1536 | 2048 | 3072 |
| Shadow samples | 3, fixed softness | 4 | 6 | 9 |
| Floor mirror | probes only | 1/3 size | 1/2 | 0.6 |
| Reflections, steps | off | 9 | 12 | 16 |
| Bounced light, samples | off | 6 | 8 | 12 |
| Fog, steps | 6 | 9 | 14 | 22 |
| Depth of field | off | on | on | on |
| Motion blur | off | off | on | on |

## Limits

- Reflections and bounced light on screen know nothing about what is outside the picture. There the
  probes and the baked light take over.
- The sun has one moving map and one for the whole hall, not a full set of cascades. The hall is 90 m
  long and the camera never sees the far end up close.
- No parallax mapping. Relief is in the slopes of the materials and in the geometry.
- Textures are WebP, not KTX2. The materials are turned into slopes on the graphics card at load, which
  a compressed format would rule out.
