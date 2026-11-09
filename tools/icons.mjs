// Renders the PNG app icons from inline SVG using the locally installed Chromium (Playwright).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';

const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${pad ? 0 : 112}" fill="#0f766e"/>
  <g transform="translate(256 256) scale(${pad ? 0.78 : 1}) translate(-256 -256)">
    <path d="M112 132h288a36 36 0 0 1 36 36v150a36 36 0 0 1-36 36H250l-86 66v-66h-52a36 36 0 0 1-36-36V168a36 36 0 0 1 36-36z" fill="#fffdf8"/>
    <path d="M186 198h44c38 0 62 20 62 46s-24 46-62 46h-44z" fill="none" stroke="#0f766e" stroke-width="30" stroke-linejoin="round"/>
    <circle cx="340" cy="270" r="20" fill="#f59e0b"/>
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
