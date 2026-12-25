// The twelve pictures (six stops, wide and tall) version B shows where there is no WebGL. Needs the site on :3100. node blender/pack-stills.js
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const out = `${__dirname}/../public/pack`;
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const only = process.argv.slice(2).map(Number);
  for (const i of [0, 1, 2, 3, 4, 5]) for (const [width, height, end] of [[1600, 900, ""], [640, 1280, "-tall"]]) {
    if (only.length && !only.includes(i)) continue;
    const p = await b.newPage({ viewport: { width, height } });
    p.setDefaultTimeout(300000);
    await p.goto(`http://localhost:${process.env.PORT || 3100}/b?shot=${i},1,96`);
    await p.waitForSelector('[data-ready="true"]');
    await p.addStyleTag({ content: "header,footer,main>div,nextjs-portal{display:none!important}" });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `/tmp/stop-${i}${end}.png` });
    execFileSync("python3", ["-c", `from PIL import Image; Image.open('/tmp/stop-${i}${end}.png').convert('RGB').save('${out}/stop-${i}${end}.webp', quality=82, method=6)`]);
    await p.close();
  }
  await b.close();
})();
