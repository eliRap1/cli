// Renders the PNG app icons from inline SVG using the locally installed Chromium (Playwright).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';

const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f45a3"/><stop offset="1" stop-color="#22337f"/></linearGradient></defs>
  <rect width="512" height="512" rx="${pad ? 0 : 116}" fill="url(#g)"/>
  <g transform="translate(256 256) scale(${pad ? 0.74 : 1}) translate(-266 -262)">
    <path d="M168 120h96a124 124 0 0 1 0 248h-46l-74 58V144a24 24 0 0 1 24-24z" fill="#fffefb" stroke="#fffefb" stroke-width="20" stroke-linejoin="round"/>
    <circle cx="204" cy="244" r="21" fill="#2a3f97"/><circle cx="266" cy="244" r="21" fill="#2a3f97"/><circle cx="328" cy="244" r="21" fill="#e2a12b"/>
  </g>
</svg>`;

fs.writeFileSync('icons/icon.svg', svg(false));
const browser = await chromium.launch();
for (const [name, size, pad] of [['icon-192', 192, false], ['icon-512', 512, false], ['icon-maskable-512', 512, true]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg(pad)}`);
  await page.screenshot({ path: `icons/${name}.png`, omitBackground: true });
  await page.close();
}
await browser.close();
console.log('icons written');
