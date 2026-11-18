// The plug-in points of js/registry.js and the store seams (ROADMAP §5.1): a registered step, exercise and
// screen render in the real app, a slot provider is asked and held to its share, a package's data survives
// the repair step, and time is booked by kind.   node --test tests/seams.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';

import {
  registerStep, registerExercise, registerSlot, registerRoute, registerSanitizer,
  stepView, exerciseView, exerciseSkills, slots, route, sanitizer, RESERVED,
} from '../js/registry.js';
import { Session, exSkills } from '../js/engine.js';
import { state, sanitize, addTime, timeOf, todayMs, courseState, TIME_KINDS } from '../js/store.js';
import { pseudoCards, addPseudo, ratePseudo, duePseudo, cleanPseudoCards } from '../js/pseudo.js';
import { dueCards } from '../js/engine.js';
import { COURSES, loadAll } from '../js/courses.js';
// (every course, loaded before the tests: js/courses.js loads a course only when it is needed)
await loadAll();
import { KEYS, STRINGS, STRING_PACKS, DUPLICATES } from '../js/i18n.js';
import { DAY, dayKey, dayStart } from '../js/srs.js';

const rngFrom = (seed) => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296); };
const blankCs = (course) => ({ started: Date.now(), profile: { ...course.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, ext: {} });
const NOW = new Date('2026-03-02T08:00:00').getTime();
// Providers registered here answer only while their test runs (the registry is shared by the whole file).
const live = new Set();

test('registry: names are checked, built-in and duplicate names are refused', () => {
  assert.throws(() => registerStep('ex', () => {}), /built in/);
  assert.throws(() => registerExercise('produce', () => {}), /built in/);
  assert.throws(() => registerRoute('settings', () => {}), /built in/);
  assert.throws(() => registerStep('Bad Name', () => {}), /bad step name/);
  assert.throws(() => registerStep('t-nofn', null), /function/);
  registerStep('t-dup', () => {});
  assert.throws(() => registerStep('t-dup', () => {}), /already registered/);
  assert.equal(typeof stepView('t-dup'), 'function');
  assert.equal(stepView('nothing-here'), null);
  // Every reserved name is free for its package to take.
  for (const k of RESERVED.steps) assert.equal(stepView(k), null, k);
  for (const k of RESERVED.exercises) assert.equal(exerciseView(k), null, k);
});

test('registry: an exercise form says which skills it trains', () => {
  registerExercise('t-hear', () => {}, { skills: ['listen'] });
  assert.deepEqual(exerciseSkills('t-hear'), ['listen']);
  assert.deepEqual(exSkills('t-hear', COURSES.es), ['listen'], 'the engine (and the skill statistics) use it');
  assert.deepEqual(exSkills('produce', COURSES.es), ['write']);
  assert.deepEqual(exSkills('t-unknown', COURSES.es), ['write']);
});

test('slots: a provider is asked after reviews and new items are planned, and held to its share', () => {
  const es = COURSES.es;
  const calls = [];
  registerSlot('t-cap', {
    priority: 1, maxShare: 0.25,
    provide(ctx) {
      if (!live.has('t-cap')) return null;
      calls.push(ctx);
      return Array.from({ length: 5 }, (_, i) => ({ kind: 't-step', n: i, ms: 60000 }));
    },
  });
  live.add('t-cap');
  const s = new Session({ course: es, cs: blankCs(es), minutes: 10, now: NOW, rng: rngFrom(1) });
  assert.equal(calls.length, 1);
  const ctx = calls[0];
  assert.equal(ctx.course, es);
  assert.equal(ctx.minutes, 10);
  assert.equal(ctx.budgetMs, 150000, 'a quarter of ten minutes');
  assert.ok(ctx.steps.some((st) => st.kind === 'intro'), 'the new items were planned before the provider was asked');
  const mine = s.queue.filter((st) => st.slot === 't-cap');
  assert.deepEqual(mine.map((st) => st.n), [0, 1], 'two minutes fit a 2.5-minute share; the rest is dropped');
  assert.ok(s.queue.indexOf(mine[0]) <= 7, 'placed after the warm-up');
  // Never between a unit's explanation and its first item.
  s.queue.forEach((st, i) => { if (st.kind === 'pattern') assert.equal(s.queue[i + 1].kind, 'intro'); });

  // Not in the three-minute catch-up, not in a single-skill drill (unless the slot asks for them).
  calls.length = 0;
  new Session({ course: es, cs: blankCs(es), minutes: 3, now: NOW, catchUp: true });
  new Session({ course: es, cs: blankCs(es), minutes: 10, now: NOW, mode: 'listen' });
  assert.equal(calls.length, 0);
  live.delete('t-cap');
});

test('slots: positions, priorities, and a provider that fails does not break the session', () => {
  const es = COURSES.es;
  const order = [];
  registerSlot('t-late', { priority: 30, provide: () => (live.has('pos') ? (order.push('late'), { kind: 't-step', tag: 'late', ms: 1000 }) : null) });
  registerSlot('t-early', { priority: 20, provide: () => (live.has('pos') ? (order.push('early'), { kind: 't-step', tag: 'early', ms: 1000 }) : null) });
  registerSlot('t-end', { priority: 40, provide: () => (live.has('pos') ? { kind: 't-step', tag: 'end', at: 'end', ms: 1000 } : null) });
  registerSlot('t-new', { priority: 40, provide: () => (live.has('pos') ? { kind: 't-step', tag: 'new', at: 'afterNew', ms: 1000 } : null) });
  registerSlot('t-boom', { priority: 5, provide: () => { if (live.has('pos')) throw new Error('boom'); return null; } });
  assert.deepEqual(slots().filter((x) => x.name.startsWith('t-')).map((x) => x.name).slice(0, 2), ['t-cap', 't-boom']);
  live.add('pos');
  const quiet = console.error;
  console.error = () => {};
  let s;
  try { s = new Session({ course: es, cs: blankCs(es), minutes: 10, now: NOW, rng: rngFrom(2) }); } finally { console.error = quiet; }
  live.delete('pos');
  assert.deepEqual(order, ['early', 'late'], 'lower priority numbers are asked first');
  const at = (tag) => s.queue.findIndex((st) => st.tag === tag);
  assert.ok(at('early') < at('late'), 'and keep their order at the same place');
  assert.equal(at('end'), s.queue.length - 1);
  const firstIntro = s.queue.findIndex((st) => st.kind === 'intro');
  assert.equal(at('new'), firstIntro + 1, 'right after the first new item');
  assert.ok(s.queue.some((st) => st.kind === 'intro'), 'the plan itself is intact');
});

test('slots: a filler is asked once the plan has run out, once per session', () => {
  const es = COURSES.es;
  let asked = 0;
  registerSlot('t-fill', { priority: 10, fill: () => (live.has('fill') ? (asked++, { kind: 't-step', tag: 'fill', ms: 1000 }) : null) });
  live.add('fill');
  // Nothing due and today's new items used up: the plan is empty.
  const s = new Session({ course: es, cs: blankCs(es), minutes: 10, now: NOW, newToday: 99 });
  assert.equal(s.queue.length, 0);
  assert.equal(s.extend(NOW), true, 'the filler comes before "That\'s everything"');
  assert.equal(s.next({ now: NOW }).tag, 'fill');
  assert.equal(s.extend(NOW), false, 'and only once');
  assert.equal(asked, 1);
  // Not in a catch-up session.
  assert.equal(new Session({ course: es, cs: blankCs(es), minutes: 3, now: NOW, catchUp: true }).extend(NOW), false);
  live.delete('fill');
});

test('a package step earns its points and is counted', () => {
  const es = COURSES.es;
  const cs = blankCs(es);
  const s = new Session({ course: es, cs, minutes: 10, now: NOW });
  assert.equal(s.finishStep({ kind: 't-step' }, { xp: 5 }), 5);
  assert.equal(s.finishStep({ kind: 't-step' }), 0);
  assert.equal(cs.xp, 5);
  assert.equal(s.stats.xp, 5);
  assert.equal(s.stats.steps['t-step'], 2);
});

test('ext: a package\'s data survives the repair step and is cleaned by its own sanitizer', () => {
  // Stored before the package registered (its module loads after the saved state): kept, then cleaned.
  const cs = courseState('es', {});
  cs.ext.tdemo = { cards: { a: { s: 'x', due: 5, reps: 2 }, b: null }, junk: true };
  state.ext.tdemo = { keep: 1, junk: 2 };
  registerSanitizer('tdemo', (raw, { scope, courseId }) => (scope === 'course'
    ? { cards: cleanPseudoCards(raw?.cards), courseId }
    : { keep: Number(raw?.keep) || 0 }));
  assert.ok(sanitizer('tdemo'));
  assert.deepEqual(cs.ext.tdemo, { cards: { a: { s: 0, d: 0, due: 5, last: 0, reps: 2, lapses: 0 } }, courseId: 'es' });
  assert.deepEqual(state.ext.tdemo, { keep: 1 });

  // Through a save and a load (or a backup file).
  cs.ext.tlater = { anything: [1, 2, 3] }; // a package that has not registered yet: kept as it is
  registerSanitizer('tgone', () => undefined); // a sanitizer that rejects its data: dropped
  const raw = JSON.parse(JSON.stringify({ ...state, onboarded: true, ui: 'en', course: 'es' }));
  raw.courses.es.ext.tgone = { x: 1 };
  raw.courses.es.ext['bad name!'] = 1;
  const s = sanitize(raw);
  assert.deepEqual(s.courses.es.ext.tdemo, cs.ext.tdemo);
  assert.deepEqual(s.courses.es.ext.tlater, { anything: [1, 2, 3] });
  assert.ok(!('tgone' in s.courses.es.ext));
  assert.ok(!('bad name!' in s.courses.es.ext));
  assert.deepEqual(s.ext.tdemo, { keep: 1 });
  // A sanitizer that throws drops its data rather than the whole state.
  registerSanitizer('tthrow', () => { throw new Error('bad'); });
  const r2 = sanitize({ ...raw, ext: { tthrow: 1, tdemo: { keep: 3 } } });
  assert.deepEqual(r2.ext, { tdemo: { keep: 3 } });
  assert.equal(r2.course, 'es');
  // Old saves without ext load with an empty one.
  assert.deepEqual(sanitize({ v: 1, courses: { es: {} } }).courses.es.ext, {});
  assert.deepEqual(sanitize({ v: 1 }).ext, {});
});

test('time kinds: booked by kind on top of the totals, repaired, and summed', () => {
  assert.deepEqual(TIME_KINDS, ['listen', 'speak-open', 'talk-real', 'listen-extra']);
  const now = new Date('2026-05-10T12:00:00').getTime();
  addTime(60000, 'es', now, 'listen');
  addTime(30000, 'es', now, 'speak-open');
  addTime(45000, 'es', now);
  addTime(20000, 'de', now, 'listen');
  addTime(15000, 'es', now - DAY, 'listen');
  addTime(5000, 'es', now, 'bad kind!'); // not a kind: counted in the totals only
  const d = state.days[dayKey(now)];
  assert.deepEqual(d.kinds, { es: { listen: 60000, 'speak-open': 30000 }, de: { listen: 20000 } });
  assert.equal(d.by.es, 140000, 'kinds are practice time too');
  assert.equal(todayMs(now, 'es'), 140000);
  assert.equal(todayMs(now, 'de'), 20000);
  assert.equal(todayMs(now), 160000);
  assert.equal(timeOf('es', { kind: 'listen', now }), 60000);
  assert.equal(timeOf('es', { kind: 'listen', days: 2, now }), 75000);
  assert.equal(timeOf('es', { days: 7, now }), 155000);
  const s = sanitize(JSON.parse(JSON.stringify({ v: 1, days: { ...state.days, [dayKey(now)]: { ...d, kinds: { ...d.kinds, fr: { listen: 'x', 'speak open': 3 }, it: null } } } })));
  assert.deepEqual(s.days[dayKey(now)].kinds, d.kinds, 'damaged kinds are dropped, good ones kept');
});

test('pseudo-cards: an FSRS schedule outside cs.cards', () => {
  const es = COURSES.es;
  const cs = blankCs(es);
  const c = addPseudo(cs, 'listen', 'es03', NOW, { due: NOW + 2 * DAY });
  assert.equal(c.due, NOW + 2 * DAY);
  assert.equal(addPseudo(cs, 'listen', 'es03', NOW + 5), c, 'added once');
  assert.deepEqual(duePseudo(cs, 'listen', NOW), []);
  assert.equal(duePseudo(cs, 'listen', NOW + 3 * DAY)[0].id, 'es03');
  const next = ratePseudo(cs, 'listen', 'es03', 3, NOW + 3 * DAY, { rng: () => 0.5, minDays: 2, maxDays: 90 });
  assert.ok(next.due >= dayStart(NOW + 3 * DAY) + 2 * DAY, 'held to the minimum interval');
  const forgot = ratePseudo(cs, 'listen', 'es03', 1, NOW + 9 * DAY, { minDays: 2 });
  assert.ok(forgot.due >= dayStart(NOW + 9 * DAY) + 2 * DAY, 'even after a miss');
  for (let i = 0; i < 12; i++) ratePseudo(cs, 'listen', 'es03', 4, NOW + (20 + i * 200) * DAY, { rng: () => 0.5, maxDays: 90 });
  const far = pseudoCards(cs, 'listen').es03;
  assert.ok(far.due - dayStart(far.last) <= 90 * DAY, 'held to the maximum interval');
  assert.deepEqual(cs.cards, {}, 'never in the item cards');
  assert.deepEqual(dueCards(es, cs, NOW + 9999 * DAY), [], 'so the item plan never sees them');
});

test('strings: every package file is merged, and every key has both languages', () => {
  const dir = path.resolve('js/strings');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort();
  assert.deepEqual([...STRING_PACKS].sort(), files, 'each js/strings file is imported by i18n.js');
  assert.deepEqual(DUPLICATES, [], 'no package key repeats another key');
  for (const k of KEYS) {
    const row = STRINGS[k];
    assert.ok(Array.isArray(row) && row.length === 2, `${k}: [en, he]`);
    assert.ok(typeof row[0] === 'string' && row[0].trim(), `${k}: English`);
    assert.ok(typeof row[1] === 'string' && /[֐-׿]/.test(row[1]), `${k}: Hebrew`);
  }
});

test('package stylesheets are linked once and use only the design tokens', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  for (const f of fs.readdirSync('css').filter((x) => x.endsWith('.css'))) {
    assert.equal(html.split(`href="css/${f}"`).length - 1, 1, `css/${f} linked once`);
    if (f === 'app.css') continue;
    const css = fs.readFileSync(path.join('css', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(!/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(css), `css/${f}: colours come from the :root tokens of app.css`);
  }
  const app = fs.readFileSync('js/app.js', 'utf8');
  for (const f of fs.readdirSync('js/views')) {
    if (/^(home|session|progress|course|tutor|settings|method|onboarding|story|placement|parts|motiv)\.js$/.test(f)) continue;
    assert.ok(app.includes(`import './views/${f}';`), `js/views/${f} is imported once by app.js`);
  }
});

// ── in the real app ───────────────────────────────────────────────────────────

function serve(root) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(root, url.endsWith('/') ? url + 'index.html' : url);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

let chromium = null;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* no browser: those tests are skipped */ }

test('in the app: a registered step, exercise and screen render, and the step\'s time is booked by kind', { skip: !chromium && 'Playwright is not installed', timeout: 90000 }, async () => {
  const server = await serve(path.resolve('.'));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base);
    await page.evaluate(() => {
      const now = Date.now();
      localStorage.setItem('daber.v1', JSON.stringify({
        v: 1, ui: 'en', onboarded: true, course: 'es',
        settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme: 'light', audio: false, mic: false },
        courses: { es: { started: now, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: { 'es01:hola|c': { s: 3, d: 5, due: now + 5 * 864e5, last: now - 864e5, reps: 2, lapses: 0 } }, intro: { 'es01:hola': now - 864e5 }, units: { es01: now - 864e5 }, sk: {} } },
        days: {}, log: [], milestones: {}, plan: null, backupAt: now,
      }));
    });
    await page.reload();
    await page.locator('.hero').waitFor();
    // What a package's own module would do at load.
    await page.evaluate(async () => {
      const reg = await import('./js/registry.js');
      reg.registerStep('t-demo', (ctx) => {
        const card = document.createElement('div');
        card.className = 'card t-demo';
        card.innerHTML = '<h2>Demo step</h2>';
        ctx.body.append(card);
        const btn = ctx.primary('Demo done', () => ctx.done({ xp: 7 }));
        ctx.foot.append(btn);
        ctx.setEnter(() => ctx.done({ xp: 7 }));
        return { stop() { window.__demoStopped = true; }, mute() {} };
      });
      reg.registerExercise('t-ex', (api) => {
        const p = document.createElement('div');
        p.className = 'prompt t-ex';
        p.innerHTML = '<div class="label">Demo exercise</div>';
        api.body.append(p);
        api.foot.append(api.primary('Demo right', () => api.feedback({ correct: true, rating: 3 })));
      }, { skills: ['listen'] });
      reg.registerSlot('t-demo', {
        priority: 1, maxShare: 0.5,
        provide: (ctx) => [
          { kind: 't-demo', at: 0, ms: 30000, timeKind: 'listen' },
          { kind: 'ex', ex: 't-ex', cid: 'es01:hola|c', type: 'comp', item: ctx.course.byId['es01:hola'], at: 1, ms: 20000 },
        ],
      });
      reg.registerRoute('t-route', () => {
        const page = document.createElement('div');
        page.className = 'page';
        page.innerHTML = '<header class="top"><h1>Demo screen</h1></header>';
        return page;
      }, { title: 'navProgress', nav: { icon: 'star', label: 'navProgress', replaces: 'progress' } });
    });
    await page.evaluate(() => { location.hash = '#/session'; });
    await page.locator('.t-demo').waitFor();
    await page.waitForTimeout(400);
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Demo step', 'the step\'s heading has the focus');
    await page.getByRole('button', { name: 'Demo done' }).click();
    await page.locator('.t-ex').waitFor();
    await page.getByRole('button', { name: 'Demo right' }).click();
    await page.locator('.fb.ok').waitFor();
    await page.locator('.fb .btn.primary').click();
    await page.locator('.s-body > *').first().waitFor();
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
    const today = Object.values(st.days)[0];
    assert.ok(today.kinds.es.listen >= 300, `the step's time is booked as listening (${JSON.stringify(today.kinds)})`);
    assert.ok(st.courses.es.xp >= 7, 'its points are kept');
    assert.ok(st.courses.es.cards['es01:hola|c'].reps === 3, 'the exercise was graded like any other');
    assert.equal(st.log.at(-1)[3], 't-ex');
    assert.equal(st.courses.es.sk.listen?.n, 1, 'with the skills it declared');
    // The screen, its tab (in place of Progress) and its title.
    await page.evaluate(() => { location.hash = '#/t-route'; });
    await page.locator('h1', { hasText: 'Demo screen' }).waitFor();
    assert.equal(await page.title(), 'Progress · Daber');
    assert.equal(await page.locator('#nav a[href="#/t-route"].on').count(), 1);
    assert.equal(await page.locator('#nav a[href="#/progress"]').count(), 0);
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Demo screen', 'a new screen starts at its heading');
    // A step left half-way (the session closed) is stopped.
    await page.evaluate(() => { location.hash = '#/session'; });
    await page.locator('.t-demo').waitFor();
    assert.equal(await page.evaluate(() => window.__demoStopped), undefined);
    await page.evaluate(() => { location.hash = '#/'; });
    await page.locator('.hero').waitFor();
    assert.equal(await page.evaluate(() => window.__demoStopped), true);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    server.close();
  }
});
