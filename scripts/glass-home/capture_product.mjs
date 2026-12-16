// Captures the product screens for the ShopOS home (public/images/glass-home/product/) from the live
// prototypes, at 1440×900 and twice the pixels, with headless Chrome over the DevTools protocol. No
// packages: Node's own fetch and WebSocket.
//
//   node scripts/glass-home/capture_product.mjs <outdir> [job ...]
//
// Writes <job>.png, full frame; scripts/glass-home/crop_product.py cuts them to webp.

import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;
const [outdir, ...only] = process.argv.slice(2);
if (!outdir) throw new Error('usage: capture_product.mjs <outdir> [job ...]');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Clicks the first button, link or menu item whose text starts with `text`.
const click = (text) => `(() => {
  const el = [...document.querySelectorAll('button, a, [role=menuitem], [role=tab]')]
    .find((e) => e.textContent.trim().startsWith(${JSON.stringify(text)}));
  if (!el) throw new Error('no ' + ${JSON.stringify(text)});
  el.click();
})()`;
// The prototype's own "Flows" controls and the signed-in person's name stay out of the picture.
const tidyWarehouse = `(() => {
  const s = document.createElement('style');
  s.textContent = '[aria-label^="Flow"], button:has(> span:only-child):is([class*="flows" i]) {display:none!important}';
  document.head.append(s);
  for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Flows') b.style.display = 'none';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode()); ) n.nodeValue = n.nodeValue.replace('Vedant', 'Ana');
  for (const b of document.querySelectorAll('button[aria-label="Account"]')) b.textContent = 'A';
})()`;

const WAREHOUSE = 'https://wearhouse-livid.vercel.app/';
const toWarehouseHome = [
  ['go', WAREHOUSE],
  ['wait', 2500],
  ['eval', click('Flows')],
  ['wait', 400],
  ['eval', click('Overview')],
  ['wait', 600],
  // Past its first state (loading, which holds), let it arrive, then close the flow.
  ['eval', `document.querySelector('[aria-label="State 2: Arriving"]').click()`],
  ['wait', 3500],
  ['eval', `document.querySelector('[aria-label="Close the flow"]').click()`],
  ['wait', 2500],
];

const JOBS = {
  'warehouse-home': [...toWarehouseHome, ['eval', tidyWarehouse], ['wait', 800]],
  'warehouse-folder': [
    ...toWarehouseHome,
    ['eval', `location.hash = '#/f/brand-kit'`],
    ['wait', 3000],
    ['eval', tidyWarehouse],
    ['wait', 800],
  ],
  connect: [
    ...toWarehouseHome,
    ['eval', tidyWarehouse],
    ['eval', click('Connect to Claude/ChatGPT')],
    ['wait', 1200],
  ],
  // Search across the folders: the flow's own state, its panel hidden by tidyWarehouse.
  'warehouse-search': [
    ['go', WAREHOUSE],
    ['wait', 2500],
    ['eval', click('Flows')],
    ['wait', 400],
    ['eval', click('Overview')],
    ['wait', 600],
    ['eval', `document.querySelector('[aria-label="State 4: Search results by folder"]').click()`],
    ['wait', 3000],
    ['eval', tidyWarehouse],
    ['wait', 800],
  ],
  'sloosh-models': [['go', 'https://sloosh.ai/models'], ['wait', 5000]],
  'sloosh-grid': [['go', 'https://sloosh.ai/models'], ['wait', 5000], ['wheel', 800], ['wait', 2500]],
  // The Studio dashboard: the "ShopOS Studio" artifact, from its local source
  // (~/workspace/shopos-studio) served on :8765, since claude.ai's frame is behind a bot check.
  'studio-home': [['go', 'http://127.0.0.1:8765/'], ['wait', 4000]],
};

async function main() {
  const profile = mkdtempSync(join(tmpdir(), 'cap-'));
  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    '--hide-scrollbars',
    '--no-first-run',
  ]);
  try {
    for (let i = 0; i < 40; i++) {
      try {
        await fetch(`http://127.0.0.1:${PORT}/json/version`);
        break;
      } catch {
        await sleep(250);
      }
    }
    for (const [name, steps] of Object.entries(JOBS)) {
      if (only.length && !only.includes(name)) continue;
      await run(name, steps);
    }
  } finally {
    chrome.kill();
  }
}

async function run(name, steps) {
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id;
      pending.set(n, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    return r.result.value;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  for (const [kind, arg] of steps) {
    if (kind === 'go') await send('Page.navigate', { url: arg });
    else if (kind === 'wait') await sleep(arg);
    else if (kind === 'eval') await evaluate(arg);
    else if (kind === 'wheel')
      // A real wheel, for pages that drive their own smooth scroll.
      await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 720, y: 450, deltaX: 0, deltaY: arg });
    else if (kind === 'until') {
      for (let i = 0; i < 60 && !(await evaluate(arg)); i++) await sleep(250);
    }
  }
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(outdir, `${name}.png`), Buffer.from(data, 'base64'));
  console.log('captured', name);
  ws.close();
  await fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`);
}

await main();
