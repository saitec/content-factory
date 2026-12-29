# ShopOS AI Labs

The ShopOS AI Labs site, at `/shopos-ai-labs`. Plain HTML, CSS and JavaScript modules: no build step, nothing shared with the Next.js pages.

- Address: the rewrite in `next.config.ts` serves `index.html`. The first script in it adds the closing slash, so the relative paths work.
- Words and companies: `js/content.js`. Look: `css/style.css`.
- Black background with the blurred lines: `js/circuit.js` (`TINT` is the colour at the edges, `SHEEN` the brightness of the lines).
- Company films on the cards: `js/cloth.js`, files in `img/films`. Keep them H.264, `yuv420p`, about 1 MB, or Safari will not play them.
- The memory chip: `js/recall.js`, pictures in `img/chip`.
