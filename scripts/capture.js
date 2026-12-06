// Renders every frame of an episode to PNG via a headless browser.
// Same drawFrame(ctx, t) as the preview -> what you scrub is what you export.
// Usage: npm run capture [-- ep01]
import { chromium } from 'playwright';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { startServer } from './serve.js';
import { FPS } from '../template/style.js';

const ep = process.argv[2] ?? 'ep01';
const outDir = `out/${ep}/frames`;
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const server = await startServer(5174);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
await page.goto(`http://localhost:5174/player/index.html?ep=${ep}&capture=1`);
await page.waitForFunction(() => window.__ready === true);

const duration = await page.evaluate(() => window.DURATION);
const total = Math.round(duration * FPS);
for (let i = 0; i < total; i++) {
  const t = i / FPS;                                    // time comes from the frame index
  const dataUrl = await page.evaluate((t) => window.renderAt(t), t);
  const png = Buffer.from(dataUrl.split(',')[1], 'base64');
  await writeFile(`${outDir}/${String(i).padStart(6, '0')}.png`, png);
  if (i % FPS === 0) process.stdout.write(`\r${ep}: frame ${i}/${total}`);
}
console.log(`\n${total} frames -> ${outDir}`);
await browser.close();
server.close();
