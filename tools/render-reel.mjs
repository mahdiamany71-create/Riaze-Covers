import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const FPS = 30;

const root = process.cwd();
const framesDir = path.join(root, 'frames-reel');
fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

const browser = await puppeteer.launch({
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--font-render-hinting=none',
    '--allow-file-access-from-files'
  ]
});

const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
page.on('console', (m) => console.log('[page]', m.text()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));

await page.goto(pathToFileURL(path.join(root, 'tools/reel.html')).href, {
  waitUntil: 'networkidle0',
  timeout: 60000
});

await page.waitForFunction('window.REEL_READY === true || window.REEL_ERROR', { timeout: 60000 });
const initError = await page.evaluate('window.REEL_ERROR || ""');
if (initError) {
  console.error('init error:', initError);
  process.exit(1);
}

const duration = await page.evaluate('window.REEL.DURATION');
const total = Math.round(FPS * duration);
console.log('duration', duration, 'frames', total);

for (let i = 0; i < total; i++) {
  const t = i / FPS;
  const dataUrl = await page.evaluate((tt) => {
    window.REEL.render(tt);
    return document.getElementById('c').toDataURL('image/jpeg', 0.94);
  }, t);
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  fs.writeFileSync(
    path.join(framesDir, `f-${String(i).padStart(4, '0')}.jpg`),
    Buffer.from(base64, 'base64')
  );
  if (i % 100 === 0) console.log('rendered', i, '/', total);
}

// کاور PNG
const coverUrl = await page.evaluate(() => {
  window.REEL.drawCover();
  return document.getElementById('c').toDataURL('image/png');
});
fs.writeFileSync(
  path.join(root, 'reel-cover.png'),
  Buffer.from(coverUrl.slice(coverUrl.indexOf(',') + 1), 'base64')
);

await browser.close();

execFileSync('ffmpeg', [
  '-y',
  '-framerate', String(FPS),
  '-i', path.join(framesDir, 'f-%04d.jpg'),
  '-c:v', 'libx264',
  '-pix_fmt', 'yuv420p',
  '-profile:v', 'high',
  '-crf', '20',
  '-preset', 'medium',
  '-movflags', '+faststart',
  path.join(root, 'reel.mp4')
], { stdio: 'inherit' });

const pick = (sec, name) => {
  const idx = Math.min(total - 1, Math.round(sec * FPS));
  fs.copyFileSync(
    path.join(framesDir, `f-${String(idx).padStart(4, '0')}.jpg`),
    path.join(root, name)
  );
};
pick(2.0, 'reel-poster-1.jpg');
pick(21.6, 'reel-poster-2.jpg');

console.log('done: reel.mp4, reel-cover.png, posters');
