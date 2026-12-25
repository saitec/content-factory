// The six pictures version B shows where there is no WebGL. Needs the site on :3100. node blender/pack-stills.js
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const out = `${__dirname}/../public/pack`;
(async () => {
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const only = process.argv.slice(2).map(Number);
  for (const [i, t] of [[0, 1], [1, 1.6], [2, 3], [3, 3], [4, 3], [5, 3]]) {
    if (only.length && !only.includes(i)) continue;
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
    await p.goto(`http://localhost:3100/b?shot=${i},${t}`);
    await p.waitForSelector('[data-ready="true"]');
    await p.addStyleTag({ content: "header,footer,main>div,nextjs-portal{display:none!important}" });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `/tmp/stop-${i}.png` });
    execFileSync("python3", ["-c", `from PIL import Image; Image.open('/tmp/stop-${i}.png').convert('RGB').save('${out}/stop-${i}.webp', quality=82, method=6)`]);
    await p.close();
  }
  await b.close();
})();
