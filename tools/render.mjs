// Renders render.html to entry.png at exactly 1024x1024 with headless Chromium.
// Run from this repo's root:  node tools/render.mjs
// Uses the playwright-core install already on this machine; no network.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { statSync } from 'node:fs';

const dir = dirname(fileURLToPath(import.meta.url));
const root = join(dir, '..');
const require = createRequire(join(root, 'tools', 'render.mjs'));
const { chromium } = require('/home/hatch/workspace/makefun/survival-game/node_modules/playwright-core');

const browser = await chromium.launch({ args: ['--no-sandbox', '--force-color-profile=srgb'] });
try {
  const page = await browser.newPage({
    viewport: { width: 1024, height: 1024 },
    deviceScaleFactor: 1,
  });
  await page.goto('file://' + join(root, 'render.html'), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(root, 'entry.png'), type: 'png' });
} finally {
  await browser.close();
}

const size = statSync(join(root, 'entry.png')).size;
console.log(`entry.png: ${size} bytes (${size <= 1048576 ? 'within' : 'OVER'} the 1 MiB cap)`);
