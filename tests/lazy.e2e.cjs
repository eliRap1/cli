// Browser check of loading only the chosen course (PROD-2):
//   · a first visit: the welcome and the language picker with no course's data; picking Spanish fetches Spanish only;
//   · while a course loads the splash ("Loading…") shows, on screen;
//   · deep links on a cold start (#/session, #/scene?id=…, #/course) draw once the course has loaded;
//   · a saved state of the deployed build (daber-41, tests/fixtures/state-daber-41.json: Spanish and German): Home,
//     the German chip (which loads German), Settings' two languages, and the saved progress unchanged;
//   · offline, a language never downloaded: "did not load", in English and Hebrew, Try again and the other language;
//     axe on that screen with AXE=…;
//   · the service worker: the chosen course is cached, the app opens offline, and the list of the learner's courses
//     is kept for the next build.
//   BASE=http://localhost:8093/ node tests/lazy.e2e.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const base = process.env.BASE || 'http://localhost:8093/';
const AXE = process.env.AXE && fs.existsSync(process.env.AXE) ? fs.readFileSync(process.env.AXE, 'utf8') : null;
const STATE41 = fs.readFileSync(path.join(__dirname, 'fixtures', 'state-daber-41.json'), 'utf8');
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };
const dataOf = (url) => (url.startsWith(base) && url.includes('/data/') ? url.slice(base.length).split('?')[0] : null);

(async () => {
  const browser = await chromium.launch();
  const catalogue = async (page) => page.evaluate(async () => (await import('./js/catalogue.js')).default);

  // ── a first visit ──────────────────────────────────────────────────────────────────────────────────────
  {
    const ctx = await browser.newContext({ serviceWorkers: 'block' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push('first visit: ' + e.message));
    const data = [];
    page.on('request', (r) => { const d = dataOf(r.url()); if (d) data.push(d); });
    await page.goto(base);
    await page.locator('.pick').first().waitFor();
    await page.locator('.pick').first().click();
    await page.locator('.pick.course').first().waitFor();
    const cat = await catalogue(page);
    check(JSON.stringify(data) === JSON.stringify(['data/tracks.js']), 'before a course is picked, only the tracks: ' + data.join(', '));
    const sizes = await page.locator('.pick.course .count').allInnerTexts();
    check(sizes.length === cat.length && sizes.every((s, k) => s.startsWith(`${cat[k].units} units · ${cat[k].items} `)), 'the picker shows the catalogue: ' + sizes.join(' | '));
    data.length = 0;
    await page.locator('.pick.course', { hasText: 'Español' }).click();
    await page.getByRole('button', { name: 'Continue' }).waitFor();
    const es = cat.find((c) => c.id === 'es').files;
    check(JSON.stringify(data.slice().sort()) === JSON.stringify(es.slice().sort()), 'picking Spanish fetches its files only: ' + data.join(', '));
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.locator('.ob-foot .btn.primary').click();
    await page.locator('.hero').waitFor();

    // the splash while the course loads (a slow network: the course file held back), on screen
    await page.route('**/data/es.js', async (route) => { await new Promise((r) => setTimeout(r, 1500)); await route.continue(); });
    await page.reload({ waitUntil: 'commit' });
    await page.waitForTimeout(700);
    const splash = await page.evaluate(() => {
      const s = document.querySelector('.splash'), r = s.getBoundingClientRect();
      return { shown: getComputedStyle(s).display !== 'none', top: r.top, inView: r.top < innerHeight && r.bottom > 0, app: document.getElementById('app').childElementCount };
    });
    check(splash.shown && splash.inView && splash.app === 0, 'the splash is not on screen while the course loads: ' + JSON.stringify(splash));
    await page.locator('.hero').waitFor();
    check(!(await page.locator('.splash').isVisible()), 'the splash stays after the course has loaded');
    await page.unroute('**/data/es.js');

    // deep links on a cold start (the café scene open: es04 and es06 learned)
    await page.evaluate(async () => {
      const es = await (await import('./js/courses.js')).loadCourse('es');
      const st = JSON.parse(localStorage.getItem('daber.v1'));
      for (const u of ['es04', 'es06']) for (const it of es.unitById[u].items) st.courses.es.intro[it.id] = Date.now() - 86400000;
      localStorage.setItem('daber.v1', JSON.stringify(st));
    });
    for (const [hash, sel] of [['#/session', '.session'], ['#/scene?id=es-cafe', '.sc-screen h1.sc-top-title:text("At the café")'], ['#/course', 'header.top h1']]) {
      const p2 = await ctx.newPage();
      p2.on('pageerror', (e) => errors.push(`${hash}: ${e.message}`));
      await p2.goto(base + hash);
      const ok = await p2.locator(sel).first().waitFor({ timeout: 15000 }).then(() => true, () => false);
      check(ok, `${hash} on a cold start: no ${sel}`);
      await p2.close();
    }
    await ctx.close();
  }

  // ── a saved state of the deployed build, two courses ───────────────────────────────────────────────────
  {
    const ctx = await browser.newContext({ serviceWorkers: 'block' });
    await ctx.addInitScript((st) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('daber.v1', st); sessionStorage.setItem('seeded', '1'); } }, STATE41);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push('daber-41 state: ' + e.message));
    const data = [];
    page.on('request', (r) => { const d = dataOf(r.url()); if (d) data.push(d); });
    await page.goto(base);
    await page.locator('.hero').waitFor();
    const cat = await catalogue(page);
    const filesOf = (id) => cat.find((c) => c.id === id).files;
    check(!data.some((d) => filesOf('de').includes(d)), 'German is loaded before it is opened');
    const chips = await page.locator('.chips .chip').allInnerTexts();
    check(chips[0] === 'Spanish' && chips[1] === 'German', 'Home chips: ' + chips.join(', '));
    const before = JSON.parse(STATE41);
    const left = (id) => cat.find((c) => c.id === id).items - Object.keys(before.courses[id].intro).filter((k) => /^[a-z]{2}\d+:[a-z0-9_]+$/.test(k)).length;
    check((await page.locator('.hero .kv').nth(1).innerText()).startsWith(`${left('es')} `), 'Spanish: new items left ' + await page.locator('.hero .kv').nth(1).innerText());
    // German: loaded by its chip, the keyboard staying on it
    await page.locator('.chips .chip', { hasText: 'German' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.chips .chip.on')?.textContent === 'German');
    check(filesOf('de').every((f) => data.includes(f)), 'the German chip loads German');
    check(await page.evaluate(() => document.activeElement?.textContent) === 'German', 'the focus is not on the German chip after it loaded');
    check((await page.locator('.hero .kv').nth(1).innerText()).startsWith(`${left('de')} `), 'German: new items left ' + await page.locator('.hero .kv').nth(1).innerText());
    // Settings: both languages and how far, without loading anything more
    await page.goto(base + '#/settings');
    const rows = await page.locator('.cr-row .set-k').allInnerTexts();
    const met = (id) => Object.keys(before.courses[id].intro).filter((k) => /^[a-z]{2}\d+:[a-z0-9_]+$/.test(k)).length;
    check(rows.length === 2 && rows[0].includes(`${met('es')} of ${cat[0].items}`) && rows[1].includes(`${met('de')} of ${cat[1].items}`), 'Settings, your languages: ' + rows.join(' | '));
    // nothing lost
    const after = JSON.parse(await page.evaluate(() => localStorage.getItem('daber.v1')));
    for (const id of ['es', 'de']) {
      for (const k of ['intro', 'cards', 'units', 'stories', 'profile', 'started']) {
        check(JSON.stringify(before.courses[id][k]) === JSON.stringify(after.courses[id][k]), `daber-41 state: ${id}.${k} changed`);
      }
    }
    check(JSON.stringify(before.days) === JSON.stringify(after.days) && JSON.stringify(before.log) === JSON.stringify(after.log), 'daber-41 state: days or log changed');

    // offline, a language never downloaded: Italian, added to the saved state
    await page.evaluate(() => {
      const st = JSON.parse(localStorage.getItem('daber.v1'));
      st.courses.it = { started: Date.now(), profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
      st.course = 'it';
      localStorage.setItem('daber.v1', JSON.stringify(st));
    });
    // (as offline with the shell cached by the worker: Italian's files cannot be fetched)
    const offline = (route) => route.abort('internetdisconnected');
    const ITALIAN = /\/data\/(it[^/]*|forms\/it)\.js/;
    await ctx.route(ITALIAN, offline);
    for (const ui of ['en', 'he']) {
      await page.evaluate((ui) => { const st = JSON.parse(localStorage.getItem('daber.v1')); st.ui = ui; localStorage.setItem('daber.v1', JSON.stringify(st)); }, ui);
      await page.goto(base + '#/');
      await page.reload();
      const failed = await page.locator('.load-failed h1').waitFor({ timeout: 15000 }).then(() => true, () => false);
      check(failed, `${ui}: offline, no "did not load" screen for Italian`);
      if (!failed) continue;
      const h1 = await page.locator('.load-failed h1').innerText();
      check(ui === 'en' ? h1 === 'The Italian course did not load' : h1 === 'הקורס באיטלקית לא נטען', `${ui}: ${h1}`);
      check(await page.evaluate(() => document.activeElement?.tagName) === 'H1', `${ui}: the focus is not on the heading`);
      const others = await page.locator('.load-failed .btn.ghost').allInnerTexts();
      check(others.join() === (ui === 'en' ? 'Spanish,German' : 'ספרדית,גרמנית'), `${ui}: the other languages: ` + others.join());
      if (AXE && ui === 'he') {
        await page.addScriptTag({ content: AXE });
        const r = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
        for (const v of r.violations.filter((x) => x.impact === 'critical' || x.impact === 'serious')) errors.push(`axe load-failed: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`);
      }
    }
    // back online: Try again opens it
    await ctx.unroute(ITALIAN, offline);
    await page.locator('.load-failed .btn.primary').click();
    await page.locator('.hero').waitFor({ timeout: 15000 }).catch(() => {});
    check(await page.locator('.chips .chip.on').innerText().catch(() => '') === 'איטלקית', 'Try again, online: Italian opens');
    await ctx.close();
  }

  // ── the service worker: the chosen course cached, the app offline ──────────────────────────────────────────
  if (/^http:\/\/localhost[:/]|^https:/.test(base)) {
    const ctx = await browser.newContext({ serviceWorkers: 'allow' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push('offline: ' + e.message));
    await page.goto(base);
    await page.locator('.pick').first().click();
    await page.locator('.pick.course', { hasText: 'Deutsch' }).click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.locator('.ob-foot .btn.primary').click();
    await page.locator('.hero').waitFor();
    const cat = await catalogue(page);
    const de = cat.find((c) => c.id === 'de').files;
    // the worker caches German once told (the page fetched it before the worker was in charge)
    const cached = await page.waitForFunction(async (files) => {
      const keys = await caches.keys();
      const build = keys.find((k) => /^daber-\d+$/.test(k));
      if (!build) return false;
      const c = await caches.open(build);
      for (const f of files) if (!(await c.match(f))) return false;
      const meta = await (await caches.open('daber-meta')).match('chosen-courses.json');
      return meta ? (await meta.json()).join() : false;
    }, de, { timeout: 30000, polling: 500 }).then((h) => h.jsonValue(), () => null);
    check(cached === 'de', 'the worker has not cached German, or not kept the list of courses: ' + cached);
    // nothing of another course in the cache
    const others = await page.evaluate(async (files) => {
      const c = await caches.open((await caches.keys()).find((k) => /^daber-\d+$/.test(k)));
      const out = [];
      for (const f of files) if (await c.match(f)) out.push(f);
      return out;
    }, cat.filter((c) => c.id !== 'de').flatMap((c) => c.files));
    check(!others.length, 'other courses cached on a first visit: ' + others.join(', '));
    await ctx.setOffline(true);
    await page.reload();
    const home = await page.locator('.hero').waitFor({ timeout: 15000 }).then(() => true, () => false);
    check(home, 'offline: the app does not open on Home');
    if (home) check(await page.locator('.chips .chip.on').innerText() === 'German', 'offline: German');
    // a language not downloaded yet, picked offline: the picker says why and stays
    await page.goto(base + '#/add');
    await page.locator('.pick.course', { hasText: 'Español' }).click();
    const note = await page.locator('.ob-load').filter({ hasText: 'did not load' }).waitFor({ timeout: 15000 }).then(() => page.locator('.ob-load').innerText(), () => '');
    check(/The Spanish course did not load/.test(note) && /Connect to the internet/.test(note), 'offline, adding Spanish: ' + note);
    check(await page.locator('.pick.course').count() > 0, 'offline, adding Spanish: the picker is gone');
    await ctx.setOffline(false);
    await ctx.close();
  }

  await browser.close();
  if (errors.length) {
    console.error('lazy e2e: ' + errors.length + ' problem(s):\n  ' + errors.join('\n  '));
    process.exit(1);
  }
  console.log('lazy e2e: ok');
})().catch((e) => { console.error(e); process.exit(1); });
