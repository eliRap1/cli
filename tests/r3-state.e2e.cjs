// Browser check: a state saved by the deployed build daber-42 (tests/fixtures/state-daber-42.json — made with that
// build's own engine, kit and store: Spanish and French practised, a travel goal on Spanish, About me a woman, the
// Hebrew interface) opens on this build with nothing lost: Home in Spanish with its travel goal, the goal screen, French,
// a session in each, the mistake notebook (drills and lines in her own gender); and what is stored afterwards keeps
// every course's progress, the goal, About me, the days and the settings.
//   BASE=http://localhost:8093/ node tests/r3-state.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const STATE42 = fs.readFileSync(path.join(__dirname, 'fixtures', 'state-daber-42.json'), 'utf8');
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

(async () => {
  const browser = await chromium.launch();
  // (no service worker: each check loads this build's files)
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(base);
  await page.evaluate((s) => localStorage.setItem('daber.v1', s), STATE42);
  await page.reload();
  const before = JSON.parse(STATE42);

  // Home, in Hebrew, Spanish
  await page.locator('.hero').first().waitFor({ timeout: 20000 });
  check(await page.evaluate(() => document.documentElement.lang === 'he' && document.documentElement.dir === 'rtl'), 'the Hebrew interface is not kept');
  if (OUT) await page.screenshot({ path: `${OUT}/r3-state-home.png`, fullPage: true });
  // the goal screen: the travel goal and its date
  await page.goto(base + '#/goal');
  await page.locator('.page').first().waitFor();
  const date = await page.locator('.page input[type="date"]').inputValue().catch(() => '');
  check(date === before.courses.es.ext.goal.date, `the goal screen does not show the trip's date: "${date}"`);
  const units = await page.locator('.page').first().innerText();
  check(/יחידות טיול שפגשתם: \d+ מתוך \d+/.test(units), 'the goal screen does not count the travel units met');
  // the mistake notebook opens
  await page.goto(base + '#/mistakes');
  await page.locator('.mk-page').waitFor({ timeout: 10000 }).catch(() => errors.push('the mistake notebook does not open'));
  check(!/null|undefined/.test(await page.locator('.mk-page').innerText().catch(() => '')), 'the notebook shows "null" or "undefined"');
  // French: Home
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.course = 'fr'; localStorage.setItem('daber.v1', JSON.stringify(s)); });
  await page.goto(base + '#/');
  await page.reload();
  await page.locator('.hero').first().waitFor({ timeout: 20000 });
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Home scrolls sideways');
  await page.goto(base + '#/course');
  await page.locator('.page').first().waitFor();
  await page.goto(base + '#/');
  await page.locator('.hero').first().waitFor();

  // what is stored now
  const after = JSON.parse(await page.evaluate(() => localStorage.getItem('daber.v1')));
  for (const id of ['es', 'fr']) {
    for (const k of ['cards', 'intro', 'units', 'stories', 'profile', 'started', 'sk', 'xp', 'miss']) check(same(before.courses[id][k], after.courses[id][k]), `${id}.${k} changed`);
    for (const k of Object.keys(before.courses[id].ext || {})) if (k !== 'goal') check(same(before.courses[id].ext[k], after.courses[id].ext[k]), `${id}.ext.${k} changed`);
  }
  const g0 = before.courses.es.ext.goal, g1 = after.courses.es.ext.goal || {};
  check(g1.kind === 'travel' && g1.date === g0.date && g1.ts === g0.ts, 'the travel goal changed: ' + JSON.stringify(g1));
  const travel = await page.evaluate(async () => (await import('./data/tracks.js')).default.es.travel);
  check(same(after.courses.es.track, travel), 'the Spanish track is not this build\'s travel track');
  check(after.courses.fr.track === undefined, 'French got an order of its own');
  check(same(before.ext.me, after.ext.me), 'About me changed: ' + JSON.stringify(after.ext.me));
  check(same(before.days, after.days), 'the days changed');
  for (const k of Object.keys(before.settings)) check(same(before.settings[k], after.settings[k]), `settings.${k} changed`);
  check(after.ui === 'he' && Object.keys(after.courses).sort().join() === 'es,fr', 'the interface or the courses changed');

  // then a session in each course starts (practising changes the state, so after the comparison)
  for (const id of ['fr', 'es']) {
    await page.evaluate((id) => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.course = id; localStorage.setItem('daber.v1', JSON.stringify(s)); }, id);
    await page.goto(base + '#/');
    await page.reload();
    await page.locator('.hero').first().waitFor({ timeout: 20000 });
    await page.goto(base + '#/session');
    check(await page.locator('.session, .s-foot').first().waitFor({ timeout: 20000 }).then(() => true).catch(() => false), `no ${id} session`);
    if (OUT) await page.screenshot({ path: `${OUT}/r3-state-session-${id}.png` });
  }

  await browser.close();
  if (errors.length) { console.error('FAIL\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log('r3-state e2e: OK');
})().catch((e) => { console.error(e); process.exit(1); });
