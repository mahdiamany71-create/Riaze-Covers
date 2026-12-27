import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const FPS = 25;
const DURATION = 18;
const TOTAL = FPS * DURATION;

const root = process.cwd();
const framesDir = path.join(root, 'frames');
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

await page.goto(pathToFileURL(path.join(root, 'tools/render.html')).href, {
  waitUntil: 'networkidle0',
  timeout: 60000
});

await page.waitForFunction('window.AD_READY === true || window.AD_ERROR', { timeout: 60000 });
const initError = await page.evaluate('window.AD_ERROR || ""');
if (initError) {
  console.error('init error:', initError);
  process.exit(1);
}

for (let i = 0; i < TOTAL; i++) {
  const t = i / FPS;
  const dataUrl = await page.evaluate((tt) => {
    window.AD.render(tt);
    return document.getElementById('c').toDataURL('image/jpeg', 0.93);
  }, t);
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  fs.writeFileSync(
    path.join(framesDir, `f-${String(i).padStart(4, '0')}.jpg`),
    Buffer.from(base64, 'base64')
  );
  if (i % 50 === 0) console.log('rendered', i, '/', TOTAL);
}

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
  path.join(root, 'ad.mp4')
], { stdio: 'inherit' });

console.log('done: ad.mp4');

// دو فریم نمونه برای بررسی و پیش‌نمایش
const pick = (sec, name) => {
  const idx = Math.min(TOTAL - 1, Math.round(sec * FPS));
  fs.copyFileSync(
    path.join(framesDir, `f-${String(idx).padStart(4, '0')}.jpg`),
    path.join(root, name)
  );
};
pick(1.6, 'poster-hook.jpg');
pick(15.0, 'poster-cta.jpg');
console.log('done: posters');
