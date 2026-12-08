// Renders the store promotional images from promo.html.
// Usage: npm run promo
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from '@playwright/test';

const directory = path.dirname(fileURLToPath(import.meta.url));
const output = path.resolve(directory, '..');
const source = pathToFileURL(path.join(directory, 'promo.html')).href;

const images = [
  {layout: 'promo-1400x560', file: 'promo-1400x560.png', scale: 1},
  {layout: 'promo-920x680', file: 'promo-920x680.png', scale: 1},
  {layout: 'promo-440x280', file: 'promo-440x280.png', scale: 1},
  // Rendered at 640x400 CSS pixels, saved at 1280x800 (preferred store size).
  {layout: 'screenshot-1', file: 'screenshots/screenshot-1.png', scale: 2},
];

const browser = await chromium.launch({args: ['--allow-file-access-from-files']});
try {
  for (const {layout, file, scale} of images) {
    // eslint-disable-next-line no-await-in-loop
    const page = await browser.newPage({deviceScaleFactor: scale, viewport: {width: 1600, height: 900}});
    // eslint-disable-next-line no-await-in-loop
    await page.goto(`${source}?layout=${layout}`);
    // eslint-disable-next-line no-await-in-loop
    await page.locator('#canvas').screenshot({path: path.join(output, file)});
    // eslint-disable-next-line no-await-in-loop
    await page.close();
    console.log(`✔ ${file}`);
  }
} finally {
  await browser.close();
}
