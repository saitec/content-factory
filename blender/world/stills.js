// Takes the page's first picture and its stills from the real renderer.
//   pnpm dev -p 3100, then: node blender/world/stills.js [wide|tall] [poster gate intake ...]
// Needs Playwright and a browser with WebGL2 (a software one will do; it takes a few minutes).
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const path = require("path");
const out = path.resolve(__dirname, "../../public/world");
//           walk position, beat of the line, frames to settle
const SHOTS = { poster: [0, 3.2], gate: [0, 3.2], intake: [1.4, 21.55], press: [2.35, 22.3], reader: [3.7, 22.3], sorter: [4.5, 22.3], wall: [5.75, 22.3], dial: [6.5, 22.3], book: [7.5, 22.3] };
const SIZES = { wide: [1600, 900], tall: [720, 1280] };

(async () => {
  const args = process.argv.slice(2), only = args.filter((a) => SHOTS[a]), shapes = args.filter((a) => SIZES[a]);
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const [shape, [width, height]] of Object.entries(SIZES)) {
    if (shapes.length && !shapes.includes(shape)) continue;
    const p = await b.newPage({ viewport: { width, height } });
    await p.goto(`http://localhost:3100/?render=${process.env.QUALITY || "ultra"}`);
    await p.waitForFunction(() => window.__world?.ready, null, { timeout: 240000 });
    await p.evaluate(() => {
      const w = window.__world;
      w.stop();
      w.start = () => {};
      const put = w.setScroll.bind(w);
      w.setScroll = () => {}; // the page keeps reporting its own scroll
      w.goTo = put;
      w.manual = true;
      document.body.append(document.querySelector("canvas"));
      document.querySelectorAll("body > :not(canvas)").forEach((e) => (e.style.visibility = "hidden"));
      document.body.style.background = "#000";
    });
    await p.addStyleTag({ content: "canvas{position:fixed!important;inset:0;opacity:1!important} nextjs-portal{display:none}" });
    for (const [name, [s, beats]] of Object.entries(SHOTS)) {
      if (only.length && !only.includes(name)) continue;
      await p.evaluate(async ([name, s, beats]) => {
        const w = window.__world;
        w.early = name === "poster";
        w.wallMedia();
        await new Promise((r) => setTimeout(r, 1500));
        w.goTo(s);
        w.dialValue = 0.6;
        w.beats = beats;
        const draw = w.pipe.render;
        w.pipe.render = () => {};
        for (let i = 0; i < 20; i++) w.step(0.1); // let the wall's flashes die down, unseen
        w.pipe.render = draw;
        w.pipe.cut();
        for (let i = 0; i < 22; i++) { w.step(1 / 60); await new Promise((r) => setTimeout(r)); }
      }, [name, s, beats]);
      const png = `/tmp/still-${name}-${shape}.png`;
      await p.screenshot({ path: png, timeout: 120000 });
      const file = path.join(out, name === "poster" ? `poster-${shape}.webp` : `still-${name}-${shape}.webp`);
      execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=72,method=6)", png, file]);
      console.log(file);
    }
    await p.close();
  }
  await b.close();
})();
