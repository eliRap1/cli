// Loading only the chosen course (PROD-2): the catalogue the screens read without any course's data, loadCourse and
// loadAll, the service worker's shell and per-course files, the screens that list courses; and a learner's Latin
// name in a Hebrew meaning (IP-m6).   node --test tests/lazy.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { catalogueOf, CATALOGUE_IDS } from '../tools/validate.mjs';
import { meaningWithName, withName } from '../js/engine.js';

const ROOT = new URL('..', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, ROOT), 'utf8');
// A courses.js of its own, nothing loaded yet (the data modules themselves are shared with any other copy).
let fresh = 0;
const freshCourses = () => import(`../js/courses.js?lazy=${++fresh}`);
// sw.js's lists, read as the worker reads them
function swLists() {
  const src = read('sw.js');
  const fn = new Function('self', 'caches', 'location', `${src}; return { VERSION, FILES, COURSE_FILES };`);
  return fn({ addEventListener() {} }, {}, {});
}

// ── the catalogue ─────────────────────────────────────────────────────────────────────────────────────────
test('catalogue: one entry per course, in the picker\'s order, saying what the course files say', async () => {
  const { CATALOGUE } = await freshCourses();
  assert.deepEqual(CATALOGUE.map((c) => c.id), CATALOGUE_IDS);
  const now = await catalogueOf();
  for (const [k, c] of CATALOGUE.entries()) {
    assert.deepEqual(c, now[k], `js/catalogue.js is out of date for ${c.id}: node tools/validate.mjs --write-catalogue`);
    assert.ok(c.name.en && /[֐-׿]/.test(c.name.he) && c.blurb.en && /[֐-׿]/.test(c.blurb.he), `${c.id}: names and blurb in English and Hebrew`);
    assert.ok(c.units > 0 && c.items > c.units, `${c.id}: a size`);
    assert.equal(c.files[0], `data/${c.id}.js`, `${c.id}: the course file first`);
  }
  assert.deepEqual(CATALOGUE.filter((c) => c.script).map((c) => c.id), ['ru'], 'the reading course is marked');
});

// ── loadCourse, loadAll ───────────────────────────────────────────────────────────────────────────────────
test('loadCourse: only the course asked for, built once; loadAll: every course, in the catalogue\'s order', async () => {
  const m = await freshCourses();
  assert.deepEqual(Object.keys(m.COURSES), [], 'nothing is loaded at start');
  assert.deepEqual(m.COURSE_LIST, []);
  // two callers at once get the same course, built once
  const [a, b] = await Promise.all([m.loadCourse('de'), m.loadCourse('de')]);
  assert.equal(a, b);
  assert.equal(m.COURSES.de, a);
  assert.deepEqual(Object.keys(m.COURSES), ['de'], 'German only');
  assert.equal(await m.loadCourse('de'), a, 'and kept');
  // what the course is made of: its second file of units, stories, library, scenes, sounds, words and forms
  assert.equal(a.units.length, m.courseInfo('de').units);
  assert.equal(a.items.length, m.courseInfo('de').items);
  assert.ok(a.units.some((u) => u.id === 'de40') && a.units.some((u) => u.story), 'units of data/de2.js and the stories');
  assert.ok(a.library.length && a.scenes.length && a.sounds.length && a.words.length);
  const forms = (await import('../data/forms/de.js')).default.split(/\s+/).filter((w) => /^\p{Ll}+$/u.test(w));
  assert.ok(forms.length && forms.slice(0, 50).every((w) => a.lexicon.has(w)), 'the word forms joined the lexicon');
  await assert.rejects(m.loadCourse('xx'), /no course xx/);
  // a course loaded later takes its place in the catalogue's order
  await m.loadCourse('ru');
  await m.loadCourse('es');
  assert.deepEqual(Object.keys(m.COURSES), ['es', 'de', 'ru']);
  const all = await m.loadAll();
  assert.deepEqual(Object.keys(all.COURSES), CATALOGUE_IDS);
  assert.deepEqual(all.COURSE_LIST.map((c) => c.id), CATALOGUE_IDS);
  assert.equal(all.COURSES.de, a, 'a course is never built twice');
});

// A courses.js started in a page that a service worker controls (or, controlled: false, a first visit's page): the
// worker container, an EventTarget, is what the page hears of a new build's worker taking over.
async function underWorker({ controlled = true } = {}) {
  const sw = new EventTarget();
  sw.controller = controlled ? {} : null;
  const had = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value: { serviceWorker: sw }, configurable: true, writable: true });
  try {
    return { sw, m: await freshCourses() };
  } finally {
    if (had) Object.defineProperty(globalThis, 'navigator', had);
    else delete globalThis.navigator;
  }
}
test('loadCourse: once a new build\'s worker has taken the page over, no course is built from its files (err.newBuild)', async () => {
  const { sw, m } = await underWorker();
  const es = await m.loadCourse('es');
  assert.equal(m.newBuild, false);
  const de = m.loadCourse('de'); // (its files on their way when the worker changes)
  sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(m.newBuild, true);
  await assert.rejects(de, (e) => e.newBuild === true, 'a course loading at that moment');
  await assert.rejects(m.loadCourse('fr'), (e) => e.newBuild === true, 'a course asked for afterwards');
  await assert.rejects(m.loadAll(), (e) => e.newBuild === true);
  assert.equal(await m.loadCourse('es'), es, 'a course built before stays');
  assert.deepEqual(Object.keys(m.COURSES), ['es']);
  assert.deepEqual(m.COURSE_LIST.map((c) => c.id), ['es']);
  // a first visit's page: the worker that first takes it over is of the build the page came from; one after it is not
  const first = await underWorker({ controlled: false });
  first.sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(first.m.newBuild, false);
  assert.equal((await first.m.loadCourse('de')).id, 'de');
  first.sw.dispatchEvent(new Event('controllerchange'));
  assert.equal(first.m.newBuild, true);
  await assert.rejects(first.m.loadCourse('it'), (e) => e.newBuild === true);
  // what the app does then: the page again (the screens that load a course)
  for (const f of ['js/app.js', 'js/views/onboarding.js']) assert.match(read(f), /if \(err\?\.newBuild\) \{[\s\S]{0,200}?location\.reload\(\);/, f);
});

test('a course built from its files is the same course whichever way it is loaded', async () => {
  const one = await freshCourses(), all = await freshCourses();
  const es = await one.loadCourse('es');
  await all.loadAll();
  const sig = (c) => JSON.stringify([c.units.length, c.items.map((i) => [i.id, i.t, i.alt.length]), c.drillItems.length, c.library.length, c.scenes.length, c.words.length, c.lexicon.size]);
  assert.equal(sig(es), sig(all.COURSES.es));
});

test('itemsMet: the same count for a course not loaded (by its item ids) as for the loaded one', async () => {
  const loaded = await freshCourses(), bare = await freshCourses();
  const es = await loaded.loadCourse('es');
  const intro = {};
  es.items.slice(0, 120).forEach((it) => { intro[it.id] = 1; });
  // a conversation line, drills, lane words and own sentences are not items of the units
  for (const k of ['es01:~2', 'es02:d:eres_de_aqui', 'es-w:casa', 'es-own:o1abc', ...es.drillItems.slice(0, 5).map((d) => d.id)]) intro[k] = 1;
  assert.deepEqual(loaded.itemsMet('es', intro), { met: 120, of: es.items.length });
  assert.deepEqual(bare.itemsMet('es', intro), { met: 120, of: es.items.length });
  assert.deepEqual(Object.keys(bare.COURSES), [], 'and nothing was loaded for it');
  assert.deepEqual(bare.itemsMet('de', {}), { met: 0, of: bare.courseInfo('de').items });
});

// ── the screens ───────────────────────────────────────────────────────────────────────────────────────────
test('no screen imports course data, and none reads every course: lists come from the catalogue', () => {
  const walk = (d) => fs.readdirSync(new URL(d, ROOT), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  for (const f of walk('js').filter((x) => x.endsWith('.js'))) {
    const src = read(f);
    const data = [...src.matchAll(/from '(\.\.\/)+data\/([^']+)'/g)].map((x) => x[2]);
    assert.deepEqual(data.filter((x) => x !== 'tracks.js'), [], `${f} imports course data`);
    if (f === 'js/courses.js') continue;
    assert.doesNotMatch(src, /COURSE_LIST|Object\.(keys|values|entries)\(COURSES\)|COURSES\.[a-z]{2}\b/, `${f} reads every course, or one by name`);
  }
  // the app waits for the learner's course before its first screen, and says so when it cannot load
  const app = read('js/app.js');
  assert.match(app, /if \(want && !COURSES\[want\]\) return waitFor\(want, keepScroll\);/);
  assert.match(app, /loadCourse\(id\)\.then\(/);
  assert.match(app, /t\('loadFailTitle'/);
  // the picker shows the catalogue; onboarding loads the course picked
  assert.match(read('js/views/parts.js'), /CATALOGUE\.filter/);
  assert.match(read('js/views/onboarding.js'), /loadCourse\(c\.id\)\.then\(\(full\) =>/);
  // the splash shows while #app is empty (a course loading), not under an empty full-height #app
  assert.match(read('css/app.css'), /#app:empty \{ min-height: 0; padding-bottom: 0; \}/);
});

// ── the service worker ────────────────────────────────────────────────────────────────────────────────────
test('service worker: the shell and the catalogue at install, each course\'s files as the catalogue lists them', async () => {
  const { CATALOGUE } = await freshCourses();
  const { VERSION, FILES, COURSE_FILES } = swLists();
  assert.match(VERSION, /^daber-\d+$/);
  assert.ok(FILES.includes('js/catalogue.js') && FILES.includes('js/courses.js') && FILES.includes('index.html'));
  assert.deepEqual(FILES.filter((f) => f.startsWith('data/')), ['data/tracks.js'], 'no course data in the shell');
  assert.deepEqual(Object.keys(COURSE_FILES), CATALOGUE.map((c) => c.id));
  for (const c of CATALOGUE) assert.deepEqual(COURSE_FILES[c.id], c.files, `sw.js COURSE_FILES.${c.id}`);
  for (const f of [...FILES.filter((x) => x !== './'), ...Object.values(COURSE_FILES).flat()]) assert.ok(fs.existsSync(new URL(f, ROOT)), `${f} exists`);
  // every data file the app may load is one of a course's (or the shell's tracks)
  const data = fs.readdirSync(new URL('data', ROOT)).filter((f) => f.endsWith('.js')).map((f) => `data/${f}`)
    .concat(fs.readdirSync(new URL('data/forms', ROOT)).map((f) => `data/forms/${f}`));
  const cached = new Set([...FILES, ...Object.values(COURSE_FILES).flat()]);
  assert.deepEqual(data.filter((f) => !cached.has(f)), []);
  // the learner's courses are kept across builds, and cached again at each install
  const sw = read('sw.js');
  assert.match(sw, /k !== VERSION && k !== META/, 'old builds are dropped, the list of courses is kept');
  assert.match(sw, /await cacheCourses\(c, await chosenCourses\(\), true\)/);
  assert.match(sw, /e\.data\?\.type !== 'courses'/);
  assert.match(read('js/app.js'), /postMessage\(\{ type: 'courses', ids \}\)/);
});

// ── IP-m6: a Latin name in a Hebrew meaning ──────────────────────────────────────────────────────────────
test('IP-m6: a learner\'s name in Latin letters goes into the Hebrew meaning isolated (FSI … PDI), as the sentence shows it', async () => {
  const { loadCourse } = await freshCourses();
  const es = await loadCourse('es');
  const FSI = '⁨', PDI = '⁩';
  assert.equal(withName('Me llamo Dani.', es, { name: 'Noa' }), 'Me llamo Noa.');
  assert.equal(meaningWithName('קוראים לי דני.', 'he', { name: 'Noa' }), `קוראים לי ${FSI}Noa${PDI}.`);
  // at the start of the line (which then stays right to left), with a surname, after a joined prefix (with a hyphen)
  assert.equal(meaningWithName('דני, איפה אתה?', 'he', { name: 'Noa' }), `${FSI}Noa${PDI}, איפה אתה?`);
  assert.equal(meaningWithName('היי דני! מה שלומך?', 'he', { name: 'Noa Cohen' }), `היי ${FSI}Noa Cohen${PDI}! מה שלומך?`);
  assert.equal(meaningWithName('דניאל ודני', 'he', { name: 'Noa' }), `דניאל ו-${FSI}Noa${PDI}`);
  // not inside another word, not in a conversation line, not a name in Hebrew letters (no isolate needed) or in another script
  assert.equal(meaningWithName('הדני', 'he', { name: 'Noa' }), 'הדני');
  assert.equal(meaningWithName('דניה, איפה אתה?', 'he', { name: 'Noa' }), 'דניה, איפה אתה?');
  assert.equal(meaningWithName('היי דני!', 'he', { name: 'Noa' }, { x: true }), 'היי דני!');
  assert.equal(meaningWithName('קוראים לי דני.', 'he', { name: 'נועה' }), 'קוראים לי נועה.');
  assert.equal(meaningWithName('קוראים לי דני.', 'he', { name: 'Лена' }), 'קוראים לי דני.');
  assert.equal(meaningWithName('My name is Dani.', 'en', { name: 'Noa' }), 'My name is Noa.', 'English needs no isolate');
  // a real item, both lines
  const item = es.items.find((i) => /\bDani\b/.test(i.t) && /דני/.test(i.he) && !i.x);
  const he = meaningWithName(item.he, 'he', { name: 'Noa' }, item);
  assert.ok(he.includes(`${FSI}Noa${PDI}`) && !he.includes('דני'), he);
  // the isolates are not spoken (js/tts.js speak)
  assert.match(read('js/tts.js'), /new SpeechSynthesisUtterance\(String\(text\)\.replace\(\/\[\\u200e\\u200f\\u2066-\\u2069\]\/g, ''\)\)/);
});

test('strings: the course-loading messages in English and Hebrew', async () => {
  const { STRINGS } = await import('../js/i18n.js');
  for (const k of ['loadingCourse', 'loadFailTitle', 'loadFailBody', 'loadFailOther', 'tryAgain']) {
    assert.ok(STRINGS[k]?.[0] && /[֐-׿]/.test(STRINGS[k][1]), k);
  }
  assert.ok(STRINGS.loadFailTitle[0].includes('{lang}') && STRINGS.loadFailTitle[1].includes('{lang}'));
});
