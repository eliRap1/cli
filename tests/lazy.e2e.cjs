// Browser check of loading only the chosen course (PROD-2):
//   · a first visit: the welcome and the language picker with no course's data; picking Spanish fetches Spanish only;
//   · while a course loads the splash ("Loading…") shows, on screen;
//   · deep links on a cold start (#/session, #/scene?id=…, #/course) draw once the course has loaded;
//   · a saved state of the deployed build (daber-41, tests/fixtures/state-daber-41.json: Spanish and German): Home,
//     the German chip (which loads German), Settings' two languages, and the saved progress unchanged;
//   · a travel goal set in the deployed build (tests/fixtures/state-daber-41-trip.json, its 13-unit track saved): the
//     saved track becomes this build's, the next units are taught in its order, the old trip estimate goes, and the
//     goal screen counts the track it teaches;
//   · offline, a language never downloaded: "did not load", in English and Hebrew, Try again and the other language;
//     axe on that screen with AXE=…;
//   · the service worker: the chosen course is cached, the app opens offline, and the list of the learner's courses
//     is kept for the next build; once a new build's worker has taken the page over, a course is loaded by
//     reloading the page (adding a language, a language chip), never built by the old page's code.
//   BASE=http://localhost:8093/ node tests/lazy.e2e.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const base = process.env.BASE || 'http://localhost:8093/';
const AXE = process.env.AXE && fs.existsSync(process.env.AXE) ? fs.readFileSync(process.env.AXE, 'utf8') : null;
const STATE41 = fs.readFileSync(path.join(__dirname, 'fixtures', 'state-daber-41.json'), 'utf8');
const TRIP41 = fs.readFileSync(path.join(__dirname, 'fixtures', 'state-daber-41-trip.json'), 'utf8');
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
    // (the day's card says what today brings: some new items, never more than this course has left)
    const today = async () => parseInt(await page.locator('.hero .kv').nth(1).innerText(), 10);
    check(await today() >= 1 && await today() <= left('es'), 'Spanish: new today ' + await page.locator('.hero .kv').nth(1).innerText());
    // German: loaded by its chip, the keyboard staying on it
    await page.locator('.chips .chip', { hasText: 'German' }).focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.chips .chip.on')?.textContent === 'German');
    check(filesOf('de').every((f) => data.includes(f)), 'the German chip loads German');
    check(await page.evaluate(() => document.activeElement?.textContent) === 'German', 'the focus is not on the German chip after it loaded');
    check(await today() >= 1 && await today() <= left('de'), 'German: new today ' + await page.locator('.hero .kv').nth(1).innerText());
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

  // ── a travel goal set in the deployed build ───────────────────────────────────────────────────────────────
  {
    const ctx = await browser.newContext({ serviceWorkers: 'block' });
    await ctx.addInitScript((st) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('daber.v1', st); sessionStorage.setItem('seeded', '1'); } }, TRIP41);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push('daber-41 trip: ' + e.message));
    const before = JSON.parse(TRIP41).courses.es;
    check(before.track.length === 13 && before.ext.goal.est?.of === 13, 'the fixture is not a daber-41 travel goal');
    await page.goto(base);
    await page.locator('.hero').waitFor();
    const got = await page.evaluate(async () => {
      const travel = (await import('./data/tracks.js')).default.es.travel;
      const { COURSES } = await import('./js/courses.js');
      const { nextNewItems } = await import('./js/engine.js');
      const saved = JSON.parse(localStorage.getItem('daber.v1')).courses.es;
      const units = [...new Set(nextNewItems(COURSES.es, saved, 120).map((i) => i.unit))];
      // (the track's units not met in full yet, in its order)
      const ahead = travel.filter((u) => COURSES.es.unitById[u].items.some((i) => !saved.intro[i.id]));
      return { travel, track: saved.track, est: saved.ext.goal.est || null, goal: saved.ext.goal, units, ahead };
    });
    check(JSON.stringify(got.track) === JSON.stringify(got.travel), 'daber-41 trip: the saved track is not this build\'s: ' + (got.track || []).join(','));
    check(!got.est || got.est.of === got.travel.length, 'daber-41 trip: the estimate of the old track is kept: ' + JSON.stringify(got.est));
    check(got.goal.kind === 'travel' && got.goal.date === before.ext.goal.date && got.goal.ts === before.ext.goal.ts, 'daber-41 trip: the goal changed: ' + JSON.stringify(got.goal));
    const ahead = got.ahead.slice(0, 4);
    check(ahead.length === 4 && JSON.stringify(got.units.slice(0, 4)) === JSON.stringify(ahead), `daber-41 trip: next units ${got.units.slice(0, 4).join(',')}, not the track's ${ahead.join(',')}`);
    // the goal screen: the plan of the track taught (worked out again, and kept)
    await page.goto(base + '#/goal');
    await page.locator('.gl-est').waitFor({ timeout: 15000 });
    await page.waitForFunction(() => !/Working/i.test(document.querySelector('.gl-est')?.textContent || ''), null, { timeout: 120000, polling: 500 }).catch(() => {});
    const est = await page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')).courses.es.ext.goal.est || null);
    check(!est || est.of === got.travel.length, 'daber-41 trip: the goal screen\'s estimate: ' + JSON.stringify(est));
    const after = JSON.parse(await page.evaluate(() => localStorage.getItem('daber.v1'))).courses.es;
    for (const k of ['intro', 'cards', 'units', 'stories', 'profile', 'started']) check(JSON.stringify(before[k]) === JSON.stringify(after[k]), `daber-41 trip: es.${k} changed`);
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
    // the worker caches German once told (the page fetched it before the worker was in charge). Asked again every
    // half second for up to 30 s: page.waitForFunction cannot wait for this (an async predicate returns a Promise,
    // which it takes as an answer at once).
    let cached = null;
    for (const t0 = Date.now(); cached !== 'de' && Date.now() - t0 < 30000; await page.waitForTimeout(500)) {
      cached = await page.evaluate(async (files) => {
        const keys = await caches.keys();
        const build = keys.find((k) => /^daber-\d+$/.test(k));
        if (!build) return null;
        const c = await caches.open(build);
        for (const f of files) if (!(await c.match(f))) return null;
        const meta = await (await caches.open('daber-meta')).match('chosen-courses.json');
        return meta ? (await meta.json()).join() : null;
      }, de).catch(() => null);
    }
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

    // A new build's worker takes this page over (sw.js: it installs, takes charge of the open pages and deletes the
    // old build's cache): its course files are the new build's, and this page's code builds none of them — it
    // reloads, on the same screen, and goes on (js/courses.js newBuild). The worker's controllerchange event is
    // what the page hears of it; window.__sameBuild marks the page that heard it.
    const takeOver = () => page.evaluate(() => { window.__sameBuild = true; navigator.serviceWorker.dispatchEvent(new Event('controllerchange')); });
    const reloaded = () => page.evaluate(() => !window.__sameBuild);
    check(await page.evaluate(() => !!navigator.serviceWorker.controller), 'the page has no worker in charge');
    await takeOver();
    await page.locator('.pick.course', { hasText: 'Español' }).click();
    const profile = await page.getByRole('button', { name: 'Continue' }).waitFor({ timeout: 15000 }).then(() => true, () => false);
    check(profile && await reloaded(), `adding Spanish after a new build took over: reloaded ${await reloaded()}, the pick went on ${profile}`);
    check(await page.evaluate(() => sessionStorage.getItem('daber.picked')) === null, 'the pick is still kept after the reload');
    if (profile) {
      await page.getByRole('button', { name: 'Continue' }).click();
      await page.locator('.hero').waitFor();
      check(await page.locator('.chips .chip.on').innerText() === 'Spanish', 'after the reload, Spanish was not added');
    }
    // a language chip: German, not loaded in this page
    await page.reload();
    await page.locator('.hero').waitFor();
    check(await page.evaluate(async () => !(await import('./js/courses.js')).COURSES.de), 'German is loaded before its chip');
    await takeOver();
    await page.locator('.chips .chip', { hasText: 'German' }).click();
    const german = await page.waitForFunction(() => !window.__sameBuild && document.querySelector('.chips .chip.on')?.textContent === 'German', null, { timeout: 15000 }).then(() => true, () => false);
    check(german, 'the German chip after a new build took over: no reload, or not German');
    await ctx.close();
  }

  await browser.close();
  if (errors.length) {
    console.error('lazy e2e: ' + errors.length + ' problem(s):\n  ' + errors.join('\n  '));
    process.exit(1);
  }
  console.log('lazy e2e: ok');
})().catch((e) => { console.error(e); process.exit(1); });
