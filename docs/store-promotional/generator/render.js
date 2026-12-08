// Renders the store promotional images (promo.html) and the README demo animation (demo.html).
// Usage: npm run promo (the GIF also needs FFmpeg in the PATH).
import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from '@playwright/test';

const directory = path.dirname(fileURLToPath(import.meta.url));
const output = path.resolve(directory, '..');
const docs = path.resolve(output, '..');
const source = name => pathToFileURL(path.join(directory, name)).href;

const images = [
  {layout: 'promo-1400x560', file: 'promo-1400x560.png', scale: 1},
  {layout: 'promo-920x680', file: 'promo-920x680.png', scale: 1},
  {layout: 'promo-440x280', file: 'promo-440x280.png', scale: 1},
  // Rendered at 640x400 CSS pixels, saved at 1280x800 (preferred store size).
  {layout: 'screenshot-1', file: 'screenshots/screenshot-1.png', scale: 2},
];
const gif = {file: 'Open-New-Tab-After-Current-Tab.gif', fps: 20};

const browser = await chromium.launch({args: ['--allow-file-access-from-files']});
try {
  const page = await browser.newPage({viewport: {width: 1600, height: 900}});

  for (const {layout, file, scale} of images) {
    // eslint-disable-next-line no-await-in-loop
    const imagePage = await browser.newPage({deviceScaleFactor: scale, viewport: {width: 1600, height: 900}});
    // eslint-disable-next-line no-await-in-loop
    await imagePage.goto(`${source('promo.html')}?layout=${layout}`);
    // eslint-disable-next-line no-await-in-loop
    await imagePage.locator('#canvas').screenshot({path: path.join(output, file)});
    // eslint-disable-next-line no-await-in-loop
    await imagePage.close();
    console.log(`✔ ${file}`);
  }

  // Demo animation: one screenshot per frame, then encoded to GIF with FFmpeg.
  const frames = mkdtempSync(path.join(tmpdir(), 'ontact-demo-'));
  try {
    await page.goto(source('demo.html'));
    const duration = await page.evaluate(() => globalThis.demoDuration);
    const count = Math.round(duration * gif.fps);
    for (let index = 0; index < count; index++) {
      // eslint-disable-next-line no-await-in-loop
      await page.evaluate(t => globalThis.renderFrame(t), index / gif.fps);
      // eslint-disable-next-line no-await-in-loop
      await page.locator('#canvas').screenshot({path: path.join(frames, `frame-${String(index).padStart(4, '0')}.png`)});
    }

    execFileSync('ffmpeg', [
      '-y',
      '-loglevel',
      'error',
      '-framerate',
      String(gif.fps),
      '-i',
      path.join(frames, 'frame-%04d.png'),
      '-filter_complex',
      '[0:v]split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle',
      '-loop',
      '0',
      path.join(docs, gif.file),
    ], {stdio: 'inherit'});
    console.log(`✔ ${gif.file} (${count} frames)`);
  } finally {
    rmSync(frames, {recursive: true, force: true});
  }
} finally {
  await browser.close();
}
