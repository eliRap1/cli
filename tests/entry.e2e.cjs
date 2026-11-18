// Browser check of the entry points wired in Wave 3 (W3-UI), with fake voices, at phone width (390 px), in English
// (light) and Hebrew (dark, right to left), with no sideways scroll and no gap in the heading order anywhere:
//   · the practice session's body is a region named by the step's question that takes the focus on each step (an
//     answer box takes it itself), and a tab stop while the answer sheet is up or while it scrolls with nothing to
//     tab to, and only then; a step that draws its own phases (a story heard again, read with the sound off, at
//     150 % text) keeps it so, and named by the phase on screen; a choice answered hands the keyboard on to
//     Continue, and what had the focus taken away gives it back to the step; the summary starts at its heading;
//   · the other full screens' bodies (W3b): the story, a scene, a fluency round, a reading round (and the word
//     ladder), the walk, a numbers round and the numbers list are each a named region (by the step's question or
//     heading; the list by the screen), a tab stop when it scrolls with nothing to tab to and only then, with the
//     focus moved to each new step (a scene's turn and model, a quick-fire cue and the answer after it — the region
//     named by its status line, never by a card's buttons —, a numbers trial answered aloud, a result); a story's
//     or a reading round's choice answered from the keyboard hands it on to Continue; what had the focus taken
//     away, disabled or hidden gives it back to the step (a number answered with the microphone from the
//     keyboard); the walk's plan drawn again keeps the focus where it was when the device's voices arrive late,
//     and puts it on the toggle chosen, in its own group, also when a tap did not move it there; the "· · ·" of
//     lines not heard yet read at 4.5:1 or more, never faded; with
//     AXE=…/axe.min.js (or axe-core installed) no serious or critical axe finding on any of them; and Settings no
//     longer patches any screen's body from outside (in light and dark, English and Hebrew);
//   · a finished course: the session's summary offers the course end, which takes the session's place in the
//     history (Back leads Home, not into another session);
//   · the course map: a checkpoint after every tenth unit, a link once that many units are met (a taken one marked
//     so), what it waits for before that; the course end as its last row, readable before the course nears its
//     end;
//   · About me (Settings) and Sounds (Progress) are h2 cards; Progress has the fluency trend after Sounds; Talk has
//     the fluency card after Quick questions; Home has the hands-free walk tile after Numbers (none of the three
//     in the literacy course);
//   · Listen: beside "Play all in a row", the hands-free walk (on its own, with no "Or…", before anything has been
//     heard to play in a row); a story heard again for the second time ends with
//     its retelling offered (taking the player's place in the history), but not in the week after a retelling,
//     nor for a learner whose speaking is strong, nor when it was read this time instead of heard;
//   · the first run (PKG-3: MEAS-m2, PROD-m2, PROD-m9): the welcome has the app's name as its heading and says
//     what it is for in English and Hebrew; after each step of the setup — chosen from the keyboard, with the
//     Back button, with the browser's Back — the keyboard and a screen reader are on the step's heading;
//   · a checkpoint taken from the course map (PKG-3: ES-m5, ES-m3): each minute's task with every question of its
//     card; "Back to Progress" lands on Progress, in the checkpoint's place in the history; the course end of
//     the Russian course in Hebrew names its places to go on to in Hebrew (PROD-m3).
//   BASE=http://localhost:8093/ node tests/entry.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = () => {
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  let voices = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Milena', 'ru-RU'], ['Samantha', 'en-US']]
    .map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  // (a voice the device reports late, as on a first load: window.__voiceArrives(name, lang) — a new list, as a
  // browser gives)
  const onVoices = [];
  window.__voiceArrives = (name, lang) => { voices = [...voices, { name, lang, localService: true, default: false, voiceURI: 'v' + voices.length }]; onVoices.forEach((f) => f()); };
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, rate: u.rate }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 20); },
    addEventListener(type, f) { if (type === 'voiceschanged') onVoices.push(f); }, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true, writable: true });
  Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true, writable: true });
};

// A learner with `units` units met (all solid but the last four), every story of them heard once 20 days ago,
// the first checkpoint taken, a sound contrast practised, a quick-fire round last week. all: every item, drill,
// conversation line, message and text of the course met and not due for a month (a finished course).
async function seed(page, { ui = 'en', theme = 'light', course = 'es', units = 22, all = false, profile = null, fluency = null } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course, units, all, profile, fluency }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { dayKey } = await import('./js/srs.js');
    const now = Date.now();
    const c = COURSES[course];
    const far = { s: 40, d: 5, due: now + 30 * DAY, last: now - 2 * DAY, reps: 5, lapses: 0 };
    const cs = { started: now - 60 * DAY, profile: { ...c.defaultProfile, ...(profile || {}) }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    const n = all ? c.units.length : units;
    c.units.slice(0, n).forEach((u, i) => {
      // (a unit a day, the last one 30 days ago: a learner past the first steps, whom the daily plan's rules
      // offer a retelling — js/fluency.js retellOpen: five units and fourteen days of practice)
      const at = now - (30 + n - 1 - i) * DAY;
      cs.units[u.id] = at;
      for (const it of u.items) {
        cs.intro[it.id] = at;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = all ? { ...far } : { s: i < n - 4 ? 30 : 5, d: 5, due: now + 6 * DAY, last: now - 2 * DAY, reps: 4, lapses: 0 };
      }
      if (u.story) cs.stories[u.id] = { ts: now - (all ? DAY : 20 * DAY), ok: 2, n: 3 };
    });
    const listen = {};
    if (all) {
      for (const d of c.drillItems || []) cs.cards[`${d.id}|p`] = { ...far };
      // (every word of the words lane met too, as the lane meets them — one comprehension card: else, every unit
      // finished, the lane's next word would be the day's new item)
      for (const it of c.wordItems || []) { cs.intro[it.id] = now - 30 * DAY; cs.cards[`${it.id}|c`] = { ...far }; }
      for (const it of Object.values(c.byId)) if (it.x && !cs.cards[`${it.id}|p`]) cs.cards[`${it.id}|p`] = { ...far };
      for (const tx of c.library || []) listen[tx.id] = { ...far };
      for (const u of c.units) if (u.story) listen[u.id] = { ...far };
      cs.ext.reply = { cards: Object.fromEntries(c.units.filter((u) => u.reply).map((u) => [u.id, { ...far }])), last: now - DAY };
    }
    cs.ext.listen = { cards: listen, meta: {} };
    cs.ext.checkpoint = { runs: { 1: [{ ts: now - 5 * DAY, src: c.units[9].id, fresh: false, gist: [2, 3], detail: [1, 2], dict: [4, 6], speak: [2, 2, 1], cefr: { level: 'A1', a: [1, 1, 1, 1, 1] }, ms: 420000 }] } };
    if (c.sounds && c.sounds.length) cs.ext.sounds = { [c.sounds[0].id]: { days: [{ d: dayKey(now - DAY), n: 20, ok: 15 }] } };
    cs.ext.fluency = fluency || { quick: [{ ts: now - 8 * DAY, n: 10, ok: 8, fast: 6, lat: [2100, 2600, 3300] }], retell: [] };
    cs.sk = { listen: { n: 12, recent: [1, 1, 0, 1] }, read: { n: 8, recent: [1, 1] }, speak: { n: 5, recent: [1, 0] }, write: { n: 9, recent: [1] } };
    const days = {};
    for (let i = 1; i < 6; i++) days[dayKey(now - i * DAY)] = { ms: 11 * 60000, n: 40, ok: 34, new: 1, by: { [course]: 11 * 60000 }, newBy: { [course]: 1 } };
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic: true, aiKey: '', aiModel: '' },
      courses: { [course]: cs }, days, log: [], milestones: {}, plan: null, backupAt: now, ext: {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
    history.replaceState(null, '', '#/');
  }, { DAY, ui, theme, course, units, all, profile, fluency });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
// A recogniser that hears window.__say (null: nothing) after window.__recMs (60 ms), for the screens answered
// aloud (a scene's turn, a numbers trial read aloud, a quick-fire cue).
const fakeRec = () => {
  class Rec {
    start() {
      setTimeout(() => {
        const say = window.__say;
        if (say == null) { this.onerror && this.onerror({ error: 'no-speech' }); this.onend && this.onend(); return; }
        const f = [{ transcript: say }]; f.isFinal = true;
        this.onresult && this.onresult({ results: [f] });
        this.onend && this.onend();
      }, window.__recMs || 60);
    }
    stop() {} abort() {}
  }
  Object.defineProperty(window, 'SpeechRecognition', { value: Rec, configurable: true, writable: true });
  Object.defineProperty(window, 'webkitSpeechRecognition', { value: Rec, configurable: true, writable: true });
};
// axe-core: AXE=/path/to/axe.min.js, or the axe-core package when it is installed; none: the axe checks are skipped.
const AXE = (() => {
  if (process.env.AXE && fs.existsSync(process.env.AXE)) return fs.readFileSync(process.env.AXE, 'utf8');
  try { return fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch { return null; }
})();
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const nav = async (page, hash) => { await page.evaluate((x) => { location.hash = x; }, hash); await page.waitForTimeout(150); };
// Heading levels on the screen: h1 first, and never a jump of more than one level down.
const headingGap = (page) => page.evaluate(() => {
  const hs = [...document.querySelectorAll('#app h1, #app h2, #app h3, #app h4')].filter((e) => e.offsetParent !== null).map((e) => Number(e.tagName[1]));
  if (hs[0] !== 1) return 'first heading h' + hs[0];
  for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) return `h${hs[i - 1]} → h${hs[i]}`;
  return null;
});
// (a full screen without the tab bar — a session, a player — has no h1 of its own: only the sideways scroll)
const screen = async (page, L, name, { headings = true } = {}) => {
  check(!(await overflow(page)), `${L}: ${name} scrolls sideways`);
  const gap = headings ? await headingGap(page) : null;
  check(!gap, `${L}: ${name} headings: ${gap}`);
  await shot(page, `${L}-${name}`);
};
// The session body as a screen reader and the keyboard meet it.
const bodyState = (page) => page.evaluate(() => {
  const b = document.querySelector('.s-body');
  const by = b.getAttribute('aria-labelledby');
  const a = document.activeElement;
  const scrolls = b.scrollHeight > b.clientHeight + 1;
  const tabbable = [...b.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex]:not([tabindex^="-"])')].some((e) => e.getClientRects().length > 0);
  return {
    role: b.getAttribute('role'), tab: b.getAttribute('tabindex'), sheet: !!document.querySelector('.s-foot .fb'),
    name: ((by && document.getElementById(by)?.textContent) || b.getAttribute('aria-label') || '').trim(),
    // (aria-labelledby points at something in the body: never at a phase that is gone)
    by: !by || !!b.querySelector('#' + CSS.escape(by)),
    focus: a === b ? 'body' : b.contains(a) ? a.tagName : a ? a.tagName + '.' + a.className : 'none',
    scrolls, tabbable,
    // the tab stop it should have with no answer sheet up
    want: scrolls && !tabbable ? '0' : '-1',
  };
});

async function run(browser, { ui, theme }) {
  const L = `${ui}-${theme}`;
  const he = ui === 'he';
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${L}: page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${L}: console: ${m.text()}`); });
  await page.addInitScript(fakes);
  await page.goto(base);
  await seed(page, { ui, theme });
  const { units: U, steps: N } = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    return { units: COURSES.es.units.map((u) => u.id), steps: Math.floor(COURSES.es.units.length / 10) };
  });

  // ── Home: the hands-free walk among the tiles, after Numbers, before Weak spots ──
  await page.locator('.hero').waitFor();
  const tiles = await page.evaluate(() => [...document.querySelectorAll('.drills > *')].map((e) => e.className));
  const wk = tiles.findIndex((c) => /wk-drill/.test(c));
  check(wk > 0 && /num/.test(tiles[wk - 1]) && wk === tiles.length - 2, `${L}: the walk tile is not after Numbers, before Weak spots: ${tiles.join(' | ')}`);
  await screen(page, L, 'home');
  await page.locator('.drills .wk-drill').click();
  await page.waitForFunction(() => location.hash === '#/walk');
  await page.locator('#app h1').first().waitFor();
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.hero').waitFor();

  // ── Course map: a checkpoint every 10 units, the course end last ──
  await nav(page, '#/course');
  await page.locator('.units').waitFor();
  const marks = await page.evaluate(() => [...document.querySelectorAll('.units [data-checkpoint]')].map((m) => ({
    n: Number(m.dataset.checkpoint), tag: m.tagName, href: m.getAttribute('href'), cls: m.className, text: m.innerText,
    after: m.previousElementSibling?.dataset.unit || '',
  })));
  check(marks.length === N, `${L}: ${marks.length} checkpoint markers for ${N} checkpoints`);
  for (const m of marks) {
    check(m.after === U[m.n * 10 - 1], `${L}: checkpoint ${m.n} is not after unit ${m.n * 10} (after ${m.after})`);
    if (m.n <= 2) check(m.tag === 'A' && m.href === `#/checkpoint?n=${m.n}` && /open/.test(m.cls), `${L}: checkpoint ${m.n} is not open with 22 units met: ${JSON.stringify(m)}`);
    else check(m.tag === 'DIV' && !m.href && /locked/.test(m.cls) && /22/.test(m.text) && m.text.includes(String(m.n * 10)), `${L}: checkpoint ${m.n} is not shown as waiting: ${JSON.stringify(m)}`);
  }
  check(/taken/.test(marks[0]?.cls) && (he ? /נעשתה/ : /Done on/).test(marks[0]?.text), `${L}: the checkpoint taken is not marked: ${marks[0]?.text}`);
  check(!/taken/.test(marks[1]?.cls), `${L}: checkpoint 2 is marked as taken`);
  const last = await page.evaluate(() => { const l = document.querySelector('.units').lastElementChild; return [l.tagName, l.getAttribute('href'), l.innerText]; });
  check(last[0] === 'A' && last[1] === '#/course-end', `${L}: the course map does not end with the course end: ${last.join(' | ')}`);
  await screen(page, L, 'course');
  await page.locator('.units a.cp-marker-end').click();
  await page.locator('.cp-page').waitFor();
  check(await page.locator('.cp-page h1').innerText() === (he ? 'סוף הקורס' : 'Course end'), `${L}: the course end before 80% is titled "${await page.locator('.cp-page h1').innerText()}"`);
  check((he ? /פגשתם עד עכשיו \d+%/ : /You have met \d+% of this course so far/).test(await page.locator('.cp-page .lead').innerText()), `${L}: the course end before 80% does not say how far: ${await page.locator('.cp-page .lead').innerText()}`);
  check(await page.locator('.cp-page .cp-cando').count() === U.length, `${L}: the course end does not list every unit`);
  await screen(page, L, 'course-end-early');
  await page.goBack();
  await page.locator('.units').waitFor();
  await page.locator('.units a[data-checkpoint="2"]').click();
  await page.locator('.cp-run').waitFor();
  check(/n=2/.test(page.url()) && (await page.locator('.cp-run').innerText()).includes('20'), `${L}: checkpoint 2 does not open as the one after 20 units`);
  await page.locator('.cp-run .s-top .icon-btn').first().click();
  await page.locator('.page').first().waitFor();

  // ── Settings: About me is an h2 card ──
  await nav(page, '#/settings');
  await page.locator('.me-entry').waitFor();
  check(await page.locator('.me-entry h2').count() === 1 && await page.locator('.me-entry h3').count() === 0, `${L}: About me is not an h2 card`);
  await screen(page, L, 'settings');

  // ── Progress: Sounds is an h2 card, the fluency trend right after it ──
  await nav(page, '#/progress');
  await page.locator('.snd-progress').waitFor();
  check(await page.locator('.snd-progress h2').count() === 1 && await page.locator('.snd-progress h3').count() === 0, `${L}: Sounds is not an h2 card`);
  check(await page.evaluate(() => document.querySelector('.snd-progress')?.nextElementSibling?.classList.contains('fl-trend')), `${L}: the fluency trend is not after Sounds`);
  check(await page.locator('.fl-trend a[href="#/fluency"]').count() === 1, `${L}: the fluency trend does not lead to #/fluency`);
  await screen(page, L, 'progress');

  // ── Talk: the fluency card after Quick questions ──
  await nav(page, '#/talk');
  await page.locator('.tk-quick').waitFor();
  check(await page.evaluate(() => document.querySelector('.tk-quick')?.nextElementSibling?.classList.contains('fl-talk')), `${L}: the fluency card is not after Quick questions`);
  await page.locator('.fl-talk .btn.primary').click();
  await page.waitForFunction(() => location.hash === '#/fluency');
  await page.goBack();
  await page.locator('.tk-quick').waitFor();
  await screen(page, L, 'talk');

  // ── Listen: the walk beside "Play all in a row" ──
  await nav(page, '#/listen');
  await page.locator('.ls-allbtn').waitFor();
  check(await page.evaluate(() => document.querySelector('.ls-allbtn')?.nextElementSibling?.classList.contains('ls-walk')), `${L}: the walk is not beside "Play all in a row"`);
  await screen(page, L, 'listen');
  check(/^(Or |או )/.test(await page.locator('.ls-walk-t').innerText()), `${L}: the walk beside "Play all in a row" is not offered as the other way`);
  await page.locator('.ls-walk .btn').click();
  await page.waitForFunction(() => location.hash === '#/walk');
  await page.locator('.s-top .icon-btn').first().click();
  await page.waitForFunction(() => location.hash === '#/listen');
  // Nothing heard yet (items reviewed): no "Play all in a row", and the walk is not an "Or…" with nothing above it.
  await page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    st.courses.es.stories = {};
    st.courses.es.ext.listen = { cards: {}, meta: {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  });
  await page.reload();
  await page.locator('.ls-page').waitFor();
  const lone = await page.evaluate(() => ({ all: !!document.querySelector('.ls-allbtn'), walk: document.querySelector('.ls-walk-t')?.innerText || '' }));
  check(!lone.all && lone.walk && !/^(Or |או )/.test(lone.walk), `${L}: with nothing heard yet: ${JSON.stringify(lone)}`);
  await screen(page, L, 'listen-nothing-heard');
  await seed(page, { ui, theme });
  await nav(page, '#/listen');
  await page.locator('.ls-page').waitFor();

  // ── A story heard again for the second time: its retelling is offered ──
  const relisten = async () => {
    await page.locator('.ls-play .s-body > *').first().waitFor();
    for (let k = 0; k < 12; k++) {
      if (await page.locator('.ls-play .ls-next').count()) return true;
      const go = page.locator('.ls-play .s-foot .btn.primary');
      if (await page.locator('.ls-play .choices .choice').count()) {
        await page.locator('.ls-play .choice').first().click();
        await page.locator('.ls-play .s-foot .btn.primary:not([disabled])').click();
      } else if (await go.count()) {
        await page.locator('.ls-play .s-foot .btn.primary:not([disabled])').click({ timeout: 8000 });
      }
      await page.waitForTimeout(100);
    }
    return !!(await page.locator('.ls-play .ls-next').count());
  };
  await nav(page, '#/listen-play?id=' + U[0]);
  check(await relisten(), `${L}: the re-listen did not reach its result`);
  check(await page.locator('.ls-play .ls-retell').count() === 1, `${L}: no retelling offered after the second hearing`);
  await screen(page, L, 'relisten-retell', { headings: false });
  await page.locator('.ls-play .ls-retell .btn').click();
  await page.locator('.fl-screen').waitFor();
  check(page.url().endsWith('#/fluency-run?retell=' + U[0]), `${L}: the retelling opened ${page.url()}`);
  const heard = await page.evaluate((id) => JSON.parse(localStorage.getItem('daber.v1')).courses.es.ext.listen.meta[id]?.n, U[0]);
  check(heard === 1, `${L}: the re-listen was not kept before the retelling (${heard})`);
  await page.locator('.fl-screen .s-top .icon-btn').first().click();
  await page.waitForFunction(() => !location.hash.startsWith('#/fluency-run'));
  check(page.url().endsWith('#/listen'), `${L}: closing the retelling leads to ${page.url()}, not back to Listen`);
  // …not in the week after a retelling, nor for a learner whose speaking is strong, nor when it was read this
  // time instead of heard ("Read it instead": no retelling follows a reading, as in the daily plan).
  for (const [why, opts, read] of [['a retelling yesterday', { fluency: { quick: [], retell: [{ ts: Date.now() - DAY, id: U[1], self: 2, rounds: [] }] } }],
    ['strong speaking', { profile: { speak: 2 } }], ['reading it instead', {}, true]]) {
    await seed(page, { ui, theme, ...opts });
    await nav(page, '#/listen');
    await nav(page, '#/listen-play?id=' + U[0]);
    if (read) {
      await page.locator('.ls-play .s-foot .btn.link').first().click();
      await page.locator('.ls-play .story-row.text').first().waitFor();
    }
    check(await relisten(), `${L}: the re-listen did not reach its result (${why})`);
    check(await page.locator('.ls-play .ls-retell').count() === 0, `${L}: a retelling is offered after ${why}`);
  }

  // ── The session's body: a named region with the focus, a tab stop only while the answer sheet is up ──
  await seed(page, { ui, theme });
  await nav(page, '#/session?mode=custom&ids=' + encodeURIComponent((await page.evaluate(async () => (await (await import('./js/courses.js')).loadAll()).COURSES.es.units[0].items.slice(0, 3).map((i) => i.id).join(',')))));
  await page.locator('.s-body > *').first().waitFor();
  await page.waitForTimeout(150);
  let b = await bodyState(page);
  check(b.role === 'region' && b.tab === b.want && b.name && b.by && (b.focus === 'body' || /^(INPUT|TEXTAREA)$/.test(b.focus)), `${L}: the first step's body: ${JSON.stringify(b)}`);
  let sheets = 0;
  for (let i = 0; i < 12 && sheets < 3 && !(await page.locator('.summary').count()); i++) {
    // An answer of any kind: a choice, a typed word, "I said it" — whatever brings the answer sheet up.
    if (await page.locator('.s-body .choice').count()) await page.locator('.s-body .choice').first().click();
    else if (await page.locator('.s-body input.answer').count()) { await page.locator('.s-body input.answer').fill('xx'); await page.locator('.s-foot .btn.primary').click(); }
    else await page.locator('.s-foot .btn').last().click();
    await page.waitForTimeout(120);
    if (await page.locator('.s-foot .fb').count()) {
      sheets++;
      b = await bodyState(page);
      check(b.tab === '0' && b.focus !== 'body', `${L}: with the answer sheet up the body is ${JSON.stringify(b)}`);
      await page.locator('.s-foot .fb .btn').last().click();
      await page.waitForTimeout(150);
      if (await page.locator('.summary').count()) break;
      b = await bodyState(page);
      check(b.tab === b.want && b.name && b.by && (b.focus === 'body' || /^(INPUT|TEXTAREA)$/.test(b.focus)), `${L}: the next step's body: ${JSON.stringify(b)}`);
    }
  }
  check(sheets > 0, `${L}: no answer sheet came up in the session`);
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.page').first().waitFor();

  // ── A step that draws its own phases: a story or text heard again, read with the sound off, at 150 % text ──
  // (the plan holds nothing but that step: every source met and not due, the packages' slots left out but the
  // listening filler, which hands out the longest text with questions; a lower window, so the text scrolls)
  await seed(page, { ui, theme, all: true });
  await page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    st.settings.audio = false;
    st.ext.display = { text: 150 };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  });
  await page.setViewportSize({ width: 390, height: 640 });
  await page.reload();
  await page.locator('.page').first().waitFor();
  const longest = await page.evaluate(async () => {
    const L = await import('./js/listen.js');
    const reg = await import('./js/registry.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const src = L.sources(COURSES.es).filter((x) => x.questions.length).sort((x, y) => y.lines.length - x.lines.length)[0];
    for (const sl of reg.slots()) { sl.provide = null; sl.fill = sl.name === 'listen' ? () => [{ kind: 'listen', id: src.id, ms: 60000 }] : null; }
    location.hash = '#/session';
    return src.id;
  });
  await page.locator('.s-body .ls-card .story-row.text').first().waitFor();
  await page.waitForTimeout(500); // (its lines rise into place)
  b = await bodyState(page);
  check(b.scrolls, `${L}: ${longest} read through at 150 % does not scroll (the case below is not tested)`);
  check(b.tab === '0' && !b.tabbable && b.by && b.name && b.focus !== 'none' && !/^BODY/.test(b.focus), `${L}: ${longest} read through, scrolling with nothing to tab to: ${JSON.stringify(b)}`);
  await page.locator('.s-foot .btn.primary').click();
  let asked = 0;
  for (let k = 0; k < 8 && await page.locator('.s-body .choices .choice').count(); k++) {
    asked++;
    await page.waitForTimeout(100);
    b = await bodyState(page);
    check(b.by && b.name && b.name !== (he ? 'תרגיל' : 'Exercise') && b.tab === b.want, `${L}: question ${k + 1} of ${longest}: ${JSON.stringify(b)}`);
    // Answered from the keyboard: the keyboard goes on to Continue, not to <body>.
    await page.locator('.s-body .choices .choice').first().focus();
    await page.keyboard.press('Enter');
    const f = await page.evaluate(() => { const a = document.activeElement; return a?.closest('.s-foot') && a.matches('.btn.primary:not([disabled])'); });
    check(f, `${L}: after a choice the focus is on ${await page.evaluate(() => document.activeElement?.tagName + '.' + document.activeElement?.className)}, not Continue`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
  }
  check(asked > 0, `${L}: ${longest} asked no question`);
  await page.locator('.s-body .ls-next').waitFor();
  await page.waitForTimeout(400);
  b = await bodyState(page);
  check(b.by && b.name && b.tab === b.want, `${L}: the result of ${longest}: ${JSON.stringify(b)}`);
  // What had the focus is taken away within the step: the focus comes back to the step, not <body>.
  await page.evaluate(() => { const x = document.createElement('button'); x.textContent = 'x'; document.querySelector('.s-body').append(x); x.focus(); x.remove(); });
  await page.waitForTimeout(100);
  b = await bodyState(page);
  check(b.focus === 'body', `${L}: focus taken away within a step lands on ${b.focus}`);
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.summary').waitFor();
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.page').first().waitFor();
  await page.setViewportSize({ width: 390, height: 844 });

  // ── A finished course: the summary offers the course end, in the session's place in the history ──
  await seed(page, { ui, theme, all: true });
  // (the packages' plan slots left out, so the session has nothing left at once — whatever their content holds)
  await page.evaluate(async () => {
    const reg = await import('./js/registry.js');
    for (const s of reg.slots()) { s.provide = null; s.fill = null; }
    location.hash = '#/session';
  });
  await page.locator('.summary').waitFor({ timeout: 8000 }).catch(async () => errors.push(`${L}: a finished course did not end its session at once: ${(await page.locator('.s-body').innerText()).slice(0, 160)}`));
  check(await page.locator('.summary .lead').count() === 1, `${L}: the summary does not say the course is finished`);
  // (the summary starts at its heading, as a screen does)
  await page.waitForTimeout(150);
  b = await bodyState(page);
  check(b.focus === 'body' && b.tab === '0' && b.name === (await page.locator('.summary h2').innerText()).trim(), `${L}: the summary does not start at its heading: ${JSON.stringify(b)}`);
  await screen(page, L, 'summary-finished', { headings: false });
  if (await page.locator('.s-course-end').count()) {
    check(await page.locator('.s-course-end').innerText() === (he ? 'מה הלאה' : 'See what comes next'), `${L}: the course-end button reads "${await page.locator('.s-course-end').innerText()}"`);
    await page.locator('.s-course-end').click();
    await page.locator('.cp-page').waitFor();
    check(page.url().endsWith('#/course-end') && await page.locator('.cp-page h1').innerText() === (he ? 'הקורס הושלם' : 'Course complete'), `${L}: the course end did not open as complete: ${page.url()}`);
    await page.goBack();
    await page.waitForTimeout(300);
    check(!(await page.locator('.session').count()) && await page.locator('.hero').count() === 1, `${L}: Back from the course end goes to ${page.url()}, not Home`);
  } else errors.push(`${L}: the summary of a finished course does not offer the course end`);

  // ── Settings no longer patches a screen's body from outside: every full screen sets its own (screens() below) ──
  const kept = await page.evaluate(async () => {
    const box = document.createElement('div');
    box.innerHTML = '<div class="s-body" tabindex="-1" role="region"></div><div class="s-body"></div>';
    document.getElementById('app').append(box);
    await new Promise((r) => setTimeout(r, 50));
    const [own, bare] = box.querySelectorAll('.s-body');
    const out = [own.getAttribute('tabindex'), bare.getAttribute('tabindex'), bare.getAttribute('role'), bare.getAttribute('aria-label')];
    box.remove();
    return out;
  });
  check(kept[0] === '-1' && kept.slice(1).every((x) => x === null), `${L}: a body was patched from outside: ${kept}`);

  await ctx.close();
}

// ── The other full screens' bodies (W3b): the story, a scene, a fluency round, a reading round, the walk, the numbers ──
// Each body is a region named by the step on screen (the numbers list: by the screen), a tab stop only while it
// scrolls with nothing to tab to, and each new step takes the focus. With a recogniser, so the steps answered
// aloud (a scene's turn, a number read aloud) are the ones met.
async function screens(browser, { ui, theme }) {
  const L = `${ui}-${theme} screens`;
  const he = ui === 'he';
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${L}: page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${L}: console: ${m.text()}`); });
  await page.addInitScript(fakes);
  await page.addInitScript(fakeRec);
  await page.goto(base);
  await seed(page, { ui, theme });
  const settle = (ms = 150) => page.waitForTimeout(ms);
  const focusOf = () => page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + a.className : 'none'; });
  // The body as bodyState sees it, checked: a named region (by what is on screen when `by`, else by the screen),
  // with the tab stop it should have, and the focus in it (or on it).
  const region = async (where, { by = true, focus = true, name = null } = {}) => {
    const b = await bodyState(page);
    check(b.role === 'region' && b.tab === b.want && b.name && b.by, `${L}: ${where}: the body is not a named region with the right tab stop: ${JSON.stringify(b)}`);
    if (by) check(await page.evaluate(() => !!document.querySelector('.s-body').getAttribute('aria-labelledby')), `${L}: ${where}: the body is named by the screen, not by the step on screen (${b.name})`);
    if (name !== null) check(b.name === name, `${L}: ${where}: the body is named "${b.name}", not "${name}"`);
    // (named by a question or a heading: never by something with buttons in it, their names and all)
    const holds = await page.evaluate(() => {
      const by = document.querySelector('.s-body').getAttribute('aria-labelledby');
      const el = by && document.getElementById(by);
      return el ? [...el.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex^="-"])')].map((x) => x.tagName).join(' ') : '';
    });
    check(!holds, `${L}: ${where}: the body is named by something holding controls (${holds}): "${b.name}"`);
    if (focus) check(b.focus !== 'none' && !/^BODY/.test(b.focus), `${L}: ${where}: the focus is not on the step: ${b.focus}`);
    check(!(await overflow(page)), `${L}: ${where} scrolls sideways at 390 px`);
    return b;
  };
  // axe (when there is one): no serious or critical finding, once the screen's content has risen into place.
  const axe = async (where) => {
    if (!AXE) return;
    await settle(700);
    if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE });
    const r = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }));
    for (const v of r.violations.filter((x) => ['serious', 'critical'].includes(x.impact))) {
      errors.push(`${L}: axe ${where}: ${v.id} (${v.impact}, ${v.nodes.length}) ${v.nodes[0]?.target} ${v.nodes[0]?.any?.[0]?.message || ''}`);
    }
  };
  // The "· · ·" of lines not heard yet: 4.5:1 against what is behind them, and never faded (the line being said
  // included), in this theme.
  const dots = async (where, { need = true } = {}) => {
    const list = await page.evaluate(() => {
      const rgb = (x) => (x.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const behind = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.5) return c; } return [255, 255, 255]; };
      return [...document.querySelectorAll('.story-dots')].filter((d) => d.getClientRects().length).map((d) => {
        const a = lum(rgb(getComputedStyle(d).color)), b = lum(behind(d));
        let op = 1;
        for (let e = d; e; e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
        return { ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100, op, on: !!d.closest('.on') };
      });
    });
    if (need) check(list.length > 0, `${L}: ${where}: no "· · ·" to check`);
    for (const d of list) check(d.ratio >= 4.5 && d.op > 0.99, `${L}: ${where}: a "· · ·" reads at ${d.ratio}:1, opacity ${d.op}${d.on ? ' (the line being said)' : ''}`);
    return list;
  };
  const home = async () => { await page.evaluate(() => { location.hash = '#/'; }); await page.locator('.hero').waitFor(); };
  const ids = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const S = await import('./js/scenes.js');
    const N = await import('./js/numdrill.js');
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    const c = COURSES.es, cs = st.courses.es;
    return {
      unit: c.units.find((u, i) => i > 1 && u.story && u.story.lines.length > 6 && u.story.questions.length).id,
      scene: S.openScenes(c, cs)[0]?.id || null,
      level: N.levels(c, cs).find((l) => l.open)?.id || null,
    };
  });

  // The story (from the course map): heard, its questions, the text.
  await nav(page, '#/story?unit=' + ids.unit);
  await page.locator('.card.story .story-dots').first().waitFor();
  await settle();
  await region('the story, heard');
  await settle(500);
  const said = await dots('the story, heard');
  check(said.some((d) => d.on), `${L}: the story, heard: no line marked as being said`);
  await axe('the story, heard');
  await page.locator('.s-foot .btn.primary:not([disabled])').waitFor({ timeout: 15000 });
  await page.locator('.s-foot .btn.primary').click();
  for (let q = 0; q < 6 && await page.locator('.s-body .choices .choice').count(); q++) {
    await settle();
    const b = await region(`the story's question ${q + 1}`);
    check(b.name !== (he ? 'שיחה' : 'Conversation'), `${L}: the story's question ${q + 1} does not name the body`);
    // Answered from the keyboard: the keyboard goes on to Continue, not to the disabled choice or <body>.
    await page.locator('.s-body .choices .choice').first().focus();
    await page.keyboard.press('Enter');
    await settle(80);
    check(await page.evaluate(() => { const a = document.activeElement; return !!a?.closest('.s-foot') && a.matches('.btn.primary:not([disabled])'); }),
      `${L}: after a story's choice the focus is on ${await focusOf()}, not Continue`);
    await page.keyboard.press('Enter');
  }
  await page.locator('.s-body .story-row.full').first().waitFor();
  await settle();
  await region('the story, revealed');
  await axe('the story, revealed');
  // What had the focus is taken away, disabled or hidden within the step: the focus comes back to the step, not
  // <body> (a disabled one keeps it until after the next frame, then the browser lets it go).
  for (const how of ['removed', 'disabled', 'hidden']) {
    await page.evaluate((how) => {
      const x = document.createElement('button');
      x.textContent = 'x';
      x.className = 'gone-test';
      document.querySelector('.s-body').append(x);
      x.focus();
      if (how === 'removed') x.remove(); else if (how === 'disabled') x.disabled = true; else x.hidden = true;
    }, how);
    await settle(300);
    const f = (await bodyState(page)).focus;
    check(f === 'body', `${L}: focus ${how} on the story screen lands on ${f}`);
    await page.evaluate(() => document.querySelector('.gone-test')?.remove());
  }
  await home();

  // A scene (from the Talk tab), answered aloud: each turn starts at what to do, a model at the model, the end at
  // its heading.
  if (ids.scene) {
    await nav(page, '#/scene?id=' + ids.scene);
    await page.locator('.sc-card h2').waitFor();
    await settle();
    await region('a scene\'s start');
    await axe('a scene\'s start');
    await page.locator('.s-foot .btn.primary').click();
    let turns = 0;
    for (let k = 0; k < 12 && !(await page.locator('.sc-sum').count()); k++) {
      await page.locator('.sc-cue, .sc-sum').first().waitFor();
      if (await page.locator('.sc-sum').count()) break;
      await settle();
      check(await page.evaluate(() => document.activeElement?.matches('.sc-cue')), `${L}: a scene's turn ${turns + 1} does not start at what to do: ${await focusOf()}`);
      await region(`a scene's turn ${turns + 1}`, { name: (await page.locator('.sc-cue').innerText()).trim() });
      if (!turns) await axe('a scene\'s turn');
      turns++;
      await page.locator('.s-foot .btn.ghost').click(); // "Show an answer"
      await page.locator('.sc-model').waitFor();
      await settle();
      check(await page.evaluate(() => !!document.activeElement?.closest('.sc-model')), `${L}: a scene's model does not take the focus: ${await focusOf()}`);
      await region(`a scene's model ${turns}`);
      await page.locator('.s-foot .btn.primary').click(); // "I said it"
      await page.waitForFunction(() => !document.querySelector('.sc-model'));
    }
    check(turns > 0, `${L}: the scene had no turn`);
    await page.locator('.sc-sum').waitFor();
    await settle();
    check(await page.evaluate(() => document.activeElement?.matches('.sc-sum h2')), `${L}: a scene's end does not start at its heading: ${await focusOf()}`);
    await region('a scene\'s end');
    await axe('a scene\'s end');
    await home();
  } else errors.push(`${L}: no scene open to check`);

  // A quick-fire round (from the Fluency screen): the start, then a cue.
  await nav(page, '#/fluency-run?run=quick');
  await page.locator('.fl-screen .s-body h2').waitFor();
  await settle();
  await region('a quick-fire round\'s start');
  await axe('a quick-fire round\'s start');
  if (await page.locator('.fl-intro').count()) {
    // (the cue stays on screen while the recogniser is still listening)
    await page.evaluate(() => { window.__recMs = 6000; });
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.fl-cue').waitFor();
    await settle();
    check(await page.evaluate(() => document.activeElement?.matches('.fl-cue .label')), `${L}: a quick-fire cue does not take the focus: ${await focusOf()}`);
    await region('a quick-fire cue', { name: (await page.locator('.fl-cue .label').innerText()).trim() });
    // Passed from the keyboard: the answer's card takes the focus, its region named by its status line only.
    await page.locator('.s-foot .btn.link').first().focus();
    await page.keyboard.press('Enter');
    await page.locator('.fl-after').waitFor();
    await settle();
    check(await page.evaluate(() => document.activeElement?.matches('.fl-after')), `${L}: a quick-fire answer does not take the focus: ${await focusOf()}`);
    await region('a quick-fire answer', { name: (await page.locator('.fl-after [role="status"]').innerText()).trim() });
    await axe('a quick-fire answer');
    await page.evaluate(() => { window.__recMs = 0; });
  }
  await page.locator('.s-top .icon-btn').first().click();
  await page.waitForFunction(() => !location.hash.startsWith('#/fluency-run'));

  // The walk: its plan, then playing.
  await nav(page, '#/walk');
  await page.locator('.wk h1').first().waitFor();
  await settle();
  await region('the walk\'s plan', { name: he ? 'תרגול בלי ידיים' : 'Hands-free walk' });
  await axe('the walk\'s plan');
  // The device's voices arrive after the plan is drawn (a first load, Android): the plan is drawn again, and the
  // focus stays where it was — on the heading, or on a toggle not chosen — never moved to a chosen toggle.
  const walkFocus = () => page.evaluate(() => {
    const a = document.activeElement;
    return { h1: a?.matches('.wk h1') || false, group: a?.closest('.seg')?.getAttribute('aria-labelledby') || null, text: (a?.textContent || '').trim(), pressed: a?.getAttribute('aria-pressed') || null, fresh: !!a && !a.__old };
  });
  const marked = () => page.evaluate(() => { for (const x of document.querySelectorAll('.wk h1, .wk .seg button')) x.__old = true; });
  await page.locator('.wk h1').first().focus();
  await marked();
  await page.evaluate(() => window.__voiceArrives('Carmit', 'he-IL'));
  await settle(300);
  let wf = await walkFocus();
  check(wf.h1 && wf.fresh, `${L}: the walk's plan drawn again when the voices arrive moves the focus from its heading to ${JSON.stringify(wf)}`);
  const other = page.locator('.seg[aria-labelledby="wk-len"] button[aria-pressed="false"]').first();
  const otherText = (await other.innerText()).trim();
  await other.focus();
  await marked();
  await page.evaluate(() => window.__voiceArrives('Daniel', 'en-GB'));
  await settle(300);
  wf = await walkFocus();
  check(wf.group === 'wk-len' && wf.text === otherText && wf.pressed === 'false' && wf.fresh, `${L}: the walk's plan drawn again when the voices arrive moves the focus from "${otherText}" to ${JSON.stringify(wf)}`);
  await region('the walk\'s plan, the voices arrived', { name: he ? 'תרגול בלי ידיים' : 'Hands-free walk' });
  if (await page.locator('.seg[aria-labelledby="wk-mic"]').count()) {
    // A toggle chosen with a tap that does not move the focus (Safari, VoiceOver): the focus goes to it, in its
    // own group; then back from the keyboard, where it stays on the toggle chosen.
    for (const how of ['tap', 'keyboard']) {
      const to = page.locator('.seg[aria-labelledby="wk-mic"] button[aria-pressed="false"]').first();
      const toText = (await to.innerText()).trim();
      if (how === 'tap') {
        await page.locator('.wk h1').first().focus();
        await to.evaluate((x) => x.click());
      } else {
        await to.focus();
        await page.keyboard.press('Enter');
      }
      await settle(300);
      wf = await walkFocus();
      check(wf.group === 'wk-mic' && wf.text === toText && wf.pressed === 'true', `${L}: the walk's microphone "${toText}" chosen by ${how}: the focus is on ${JSON.stringify(wf)}`);
    }
  }
  await page.locator('.wk-start').click();
  await page.locator('.wk-now').waitFor();
  await settle();
  await region('the walk, playing');
  // (the phrase to say, before it is said, and a conversation's lines before they are heard: when on screen)
  await dots('the walk, playing', { need: false });
  await axe('the walk, playing');
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.hero').waitFor();

  // The numbers: the list (named by the screen), a round heard, a round read aloud, its result.
  await nav(page, '#/numbers');
  await page.locator('.num-body .num-level').first().waitFor();
  await settle();
  await region('the numbers list', { by: false, focus: false, name: he ? 'מספרים' : 'Numbers' });
  await axe('the numbers list');
  if (ids.level) {
    await nav(page, `#/numbers?level=${ids.level}&dir=hear`);
    await page.locator('.num-trial').waitFor();
    for (let k = 0; k < 2; k++) {
      await settle(300);
      check(await page.evaluate(() => document.activeElement?.matches('.num-prompt .label')), `${L}: a number heard (${k + 1}) does not start at its question: ${await focusOf()}`);
      await region(`a number heard (${k + 1})`);
      if (!k) await axe('a number heard');
      // Keyed in and answered from the keyboard; then Next, from the keyboard too.
      await page.keyboard.press('9');
      await page.keyboard.press('Enter');
      await page.locator('.s-foot .btn.primary', { hasText: he ? /הבא/ : /Next/ }).waitFor();
      await page.keyboard.press('Enter');
      await page.waitForFunction((n) => new RegExp(`(^|\\D)${n + 2}(\\D|$)`).test(document.querySelector('.num-eyebrow')?.textContent.split('·').pop() || ''), k);
    }
    await nav(page, `#/numbers?level=${ids.level}&dir=read`);
    await page.locator('.num-trial .num-mic').waitFor();
    for (let k = 0; k < 5; k++) {
      await settle(200);
      check(await page.evaluate(() => document.activeElement?.matches('.num-prompt .label')), `${L}: a number read aloud (${k + 1}) does not start at its question: ${await focusOf()}`);
      if (!k) {
        await region('a number read aloud');
        // Said with the microphone, from the keyboard: the microphone is disabled with the verdict, and the focus
        // comes back to the step, not <body>.
        await page.evaluate(() => { window.__say = 'zzz'; });
        await page.locator('.num-mic').focus();
        await page.keyboard.press('Enter');
        await page.locator('.s-foot .btn.primary', { hasText: he ? /הבא/ : /Next/ }).waitFor();
        await settle(500);
        const f = (await bodyState(page)).focus;
        check(f === 'body' || /^[A-Z0-9]+$/.test(f), `${L}: a number said with the microphone from the keyboard leaves the focus on ${f}`);
        await page.evaluate(() => { window.__say = undefined; });
      } else await page.locator('.s-foot .num-links .btn.link').first().click(); // "I don't know"
      await page.locator('.s-foot .btn.primary').click(); // Next
    }
    await page.locator('.s-foot .num-links .btn.link').last().click(); // Skip: five trials are enough for a result
    await page.locator('.num-sum').waitFor();
    await settle();
    check(await page.evaluate(() => document.activeElement?.matches('.num-sum h2')), `${L}: a numbers result does not start at its score: ${await focusOf()}`);
    await region('a numbers result');
    await axe('a numbers result');
  } else errors.push(`${L}: no numbers level open to check`);
  await home();

  // A reading round (the literacy course), in a low window at 150 % text, so the silent reading scrolls with
  // nothing in it to tab to: the body is then the tab stop, with the focus; then its questions and result.
  await seed(page, { ui, theme, course: 'ru', units: 12 });
  await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('daber.v1')); st.ext.display = { text: 150 }; localStorage.setItem('daber.v1', JSON.stringify(st)); });
  await page.setViewportSize({ width: 390, height: 640 });
  await page.reload();
  await page.locator('.page').first().waitFor();
  const text = await page.evaluate(async () => {
    const Lm = await import('./js/listen.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    return Lm.openSources(COURSES.ru, st.courses.ru).filter((x) => x.kind === 'text' && x.questions.length).sort((a, b) => b.lines.length - a.lines.length)[0]?.id;
  });
  await nav(page, '#/reading-run?id=' + text);
  await page.locator('.rd-card h2').waitFor();
  await settle();
  await region('a reading round\'s start');
  await axe('a reading round\'s start');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-text').waitFor();
  await settle(500);
  let b = await region('the silent reading', { by: false });
  check(b.scrolls && b.tab === '0' && b.focus === 'body', `${L}: ${text}, read at 150 %: the body is not the tab stop with the focus: ${JSON.stringify(b)}`);
  // The keyboard scrolls it, and Tab goes on to "Done" and back.
  await page.keyboard.press('PageDown');
  await settle();
  check(await page.evaluate(() => document.querySelector('.s-body').scrollTop > 0), `${L}: ${text}, read at 150 %: the keyboard does not scroll the text`);
  await page.keyboard.press('Tab');
  check(await page.evaluate(() => !!document.activeElement?.matches('.s-foot .btn.primary')), `${L}: ${text}: Tab from the text goes to ${await focusOf()}, not "Done"`);
  await page.keyboard.press('Shift+Tab');
  check((await bodyState(page)).focus === 'body', `${L}: ${text}: Shift+Tab from "Done" goes to ${await focusOf()}, not the text`);
  await axe('the silent reading');
  await page.locator('.s-foot .btn.primary').click();
  for (let q = 0; q < 6 && await page.locator('.s-body .choices .choice').count(); q++) {
    await settle();
    await region(`a reading round's question ${q + 1}`);
    await page.locator('.s-body .choices .choice').first().focus();
    await page.keyboard.press('Enter');
    await settle(80);
    check(await page.evaluate(() => { const a = document.activeElement; return !!a?.closest('.s-foot') && a.matches('.btn.primary:not([disabled])'); }),
      `${L}: after a reading round's choice the focus is on ${await focusOf()}, not Continue`);
    await page.keyboard.press('Enter');
  }
  await page.locator('.rd-result').waitFor();
  await settle();
  await region('a reading round\'s result');
  await axe('a reading round\'s result');
  await page.locator('.s-foot .btn.primary').click();
  await page.waitForFunction(() => !location.hash.startsWith('#/reading-run'));
  // The word ladder: each word starts at its label.
  await nav(page, '#/reading-run?ladder=1');
  await page.locator('.rd-ladder').waitFor();
  await settle();
  if (await page.locator('.rd-ladder .label').count()) {
    check(await page.evaluate(() => document.activeElement?.matches('.rd-ladder .label')), `${L}: the word ladder does not start at its label: ${await focusOf()}`);
    await region('the word ladder');
  }
  await ctx.close();
}

// The first run, from the keyboard: each step starts at its heading (MEAS-m2, PROD-m2); the welcome's heading is
// the app's name, with what it is for in both languages (PROD-m9).
async function firstRun(browser, { ui }) {
  const L = `first run ${ui}`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${L}: page error: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  await page.evaluate(() => { localStorage.clear(); history.replaceState(null, '', '#/'); });
  await page.reload();
  await page.locator('.ob-brand').waitFor();
  const focus = () => page.evaluate(() => { const a = document.activeElement; return { tag: a?.tagName, text: (a?.textContent || '').trim().slice(0, 60), h1: (document.querySelector('.onboard h1')?.textContent || '').trim().slice(0, 60) }; });
  const atHeading = async (where) => {
    await page.waitForTimeout(120);
    const f = await focus();
    check(f.tag === 'H1' && f.text === f.h1, `${L}: after ${where} the focus is on ${f.tag} "${f.text}", not the step's heading "${f.h1}"`);
  };
  // the welcome: the app's name is its heading; what it is for, in English and in Hebrew
  check(await page.locator('.ob-brand h1.logo').count() === 1, `${L}: the welcome has no h1 (the app's name)`);
  const promise = await page.locator('.ob-promise p').allInnerTexts();
  check(promise.length === 2 && /Ten focused minutes a day/.test(promise[0]) && /עשר דקות ממוקדות ביום/.test(promise[1]), `${L}: the welcome's promise: ${promise.join(' | ')}`);
  check(await page.locator('.ob-promise p[lang="he"][dir="rtl"]').count() === 1, `${L}: the Hebrew line is not marked right to left`);
  await screen(page, L, 'welcome');
  // the interface language, chosen from the keyboard
  await page.locator('.pick').nth(ui === 'he' ? 1 : 0).focus();
  await page.keyboard.press('Enter');
  await page.locator('.onboard h1', { hasText: ui === 'he' ? 'מה תרצו ללמוד' : 'What do you want to learn' }).waitFor();
  await atHeading('choosing the language');
  await screen(page, L, 'which');
  // the course, then what you can do already (Spanish from zero: no placement), then the daily time
  await page.locator('.pick', { hasText: 'Español' }).focus();
  await page.keyboard.press('Enter');
  await page.locator('.onboard .ob-bar').waitFor();
  await atHeading('choosing the course');
  await page.locator('.ob-foot .btn.primary').focus();
  await page.keyboard.press('Enter');
  await page.locator('#ob-minutes').waitFor();
  await atHeading('"Continue"');
  // the step's Back button, and the browser's Back
  await page.locator('.ob-bar .back').click();
  await page.locator('.onboard .ob-bar').waitFor();
  check(await page.locator('#ob-minutes').count() === 0, `${L}: Back did not go back a step`);
  await atHeading('the Back button');
  await page.locator('.ob-foot .btn.primary').click();
  await page.locator('#ob-minutes').waitFor();
  await page.goBack();
  await page.waitForFunction(() => !document.querySelector('#ob-minutes'));
  await atHeading("the browser's Back");
  await ctx.close();
}

// A checkpoint taken from the course map: the minutes' tasks with all their questions (ES-m3), "Back to Progress"
// to Progress, in the checkpoint's place (ES-m5).
async function checkpointBack(browser, { ui, from = 'course' }) {
  const L = `checkpoint ${ui} from ${from}`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${L}: page error: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  await seed(page, { ui });
  // (read, not heard: the sound off — no dictation either, which needs it)
  await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('daber.v1')); st.settings.audio = false; localStorage.setItem('daber.v1', JSON.stringify(st)); });
  await page.reload();
  await page.locator('.hero').waitFor();
  if (from === 'course') {
    await nav(page, '#/course');
    await page.locator('.units a[data-checkpoint="2"]').click();
  } else {
    await nav(page, '#/progress');
    await page.locator('.page h1').first().waitFor();
    await nav(page, '#/checkpoint?n=2');
  }
  await page.locator('.cp-run').waitFor();
  const qs = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { state } = await import('./js/store.js');
    const { unitOrder } = await import('./js/engine.js');
    const CP = await import('./js/checkpoint.js');
    return CP.openPrompts(COURSES.es, state.courses.es, { order: unitOrder(COURSES.es, state.courses.es) }).map((p) => p.qs.length);
  });
  const seen = [];
  for (let k = 0; k < 80 && !page.url().includes('#/progress'); k++) {
    if (await page.locator('.cp-open').count() && !(await page.locator('.cp-open .cp-clock').count() === 0)) {
      const n = await page.locator('.cp-open .meaning:not(.big)').count();
      if (!seen.length || seen[seen.length - 1].at !== k - 1) seen.push({ at: k, n });
    }
    const choice = page.locator('.cp-run .choice:not([disabled])');
    if (await choice.count()) { await choice.first().click(); await page.waitForTimeout(60); }
    const stop = page.locator('.cp-run .s-foot .btn.ghost:visible');
    const go = page.locator('.cp-run .s-foot .btn.primary:not([disabled]):visible');
    if (await stop.count()) await stop.first().click();
    else if (await go.count()) await go.first().click();
    await page.waitForTimeout(80);
  }
  await page.waitForFunction(() => location.hash === '#/progress', null, { timeout: 5000 }).catch(() => {});
  check(page.url().endsWith('#/progress'), `${L}: "Back to Progress" led to ${page.url()}`);
  await page.locator('.page h1').first().waitFor();
  const minutes = seen.map((x) => x.n);
  check(minutes.length === qs.length && minutes.every((n, i) => n === qs[i]), `${L}: the minutes' questions on screen ${JSON.stringify(minutes)}, their cards have ${JSON.stringify(qs)}`);
  // the checkpoint is gone from the history: Back leads to where Progress or the map was opened from, never into
  // the checkpoint again, nor to a second Progress
  await page.goBack();
  await page.waitForTimeout(200);
  check(!page.url().includes('checkpoint') && !page.url().endsWith('#/progress'), `${L}: Back from Progress led to ${page.url()}`);
  check(page.url().endsWith(from === 'course' ? '#/course' : '#/'), `${L}: Back from Progress led to ${page.url()}, not ${from === 'course' ? 'the course map' : 'Home'}`);
  await ctx.close();
}

// The literacy course: no walk tile, no fluency card or trend, no walk beside the texts.
async function literacy(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`ru: page error: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  await seed(page, { course: 'ru', units: 12 });
  await page.locator('.hero').waitFor();
  check(await page.locator('.wk-drill').count() === 0, 'ru: a walk tile in the literacy course');
  await nav(page, '#/talk');
  await page.locator('.page h1').waitFor();
  check(await page.locator('.fl-talk').count() === 0, 'ru: a fluency card on Talk in the literacy course');
  await nav(page, '#/progress');
  await page.locator('.page h1').waitFor();
  check(await page.locator('.fl-trend').count() === 0, 'ru: a fluency trend in the literacy course');
  await nav(page, '#/course');
  await page.locator('.units').waitFor();
  const n = await page.evaluate(async () => Math.floor((await (await import('./js/courses.js')).loadAll()).COURSES.ru.units.length / 10));
  check(await page.locator('.units [data-checkpoint]').count() === n && await page.locator('.units a[data-checkpoint="1"]').count() === 1, 'ru: the course map does not mark its checkpoints');
  // in Hebrew, the places to go on to that are kinds of things are named in Hebrew (PROD-m3); names stay names
  await seed(page, { course: 'ru', units: 12, ui: 'he' });
  await nav(page, '#/course-end');
  await page.locator('.cp-res').waitFor();
  const names = await page.locator('.cp-res li b').allInnerTexts();
  check(names.includes('כתוביות ברוסית') && names.includes('ספרי שמע עם הטקסט') && names.includes('הודעה שבועית') && !names.some((x) => /subtitles|Audiobooks|weekly/.test(x)), 'ru (he): the course end names its places in English: ' + names.join(' | '));
  check(names.some((x) => /Чуковский/.test(x)), 'ru (he): a proper name was translated: ' + names.join(' | '));
  await ctx.close();
}

// The literacy course's timed read where a session and the listen screen time it (views/listen.js runListen,
// RU-5), and "Read again" on the reading screen before a text is due (CODE-m5). The clock is Date.now, moved on
// by hand (window.__skew):
//  · a unit's text heard before, read again in 30 s, its questions right: kept once, as a re-read (re: 1), about
//    30 s; its questions wrong: not stored;
//  · a text with no questions (none in the data today: one is made so here): "yes" to "Did you follow it?" is 1 of
//    1 and keeps the read, "no" does not;
//  · "Read again" before the text is due: at most a point, its card not moved.
async function timedReads(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`ru timed read: page error: ${e.message}`));
  await page.addInitScript(fakes);
  await page.addInitScript(() => { const real = Date.now.bind(Date); window.__skew = 0; Date.now = () => real() + window.__skew; });
  await page.goto(base);
  await seed(page, { course: 'ru', units: 12 });
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')).courses.ru);
  const runsOf = async (id) => (await saved()).ext.reading?.runs?.[id] || null;
  // The questions on screen answered from the data (a unit's text, or a library text), right or each one wrong.
  const answer = async (right) => {
    for (let i = 0; i < 4; i++) {
      if (!(await page.locator('.choices').count())) break;
      const k = await page.evaluate(async (right) => {
        const { COURSES } = await (await import('./js/courses.js')).loadAll();
        const qText = document.querySelector('.prompt .meaning')?.textContent;
        const shown = [...document.querySelectorAll('.choice')].map((b) => b.textContent);
        const all = [...COURSES.ru.units.map((u) => u.story).filter(Boolean), ...(COURSES.ru.library || [])];
        for (const src of all) for (const q of src.questions || []) {
          if (q.q.en !== qText) continue;
          const r = shown.findIndex((x) => x === q.options[q.answer].en);
          if (r >= 0) return right ? r : (r + 1) % shown.length;
        }
        return 0;
      }, right);
      await page.locator('.choice').nth(k).click();
      await page.locator('.s-foot .btn.primary:not([disabled])').click();
    }
  };
  const listenPlay = async (id, { right = true, follow = null } = {}) => {
    await nav(page, '#/listen-play?id=' + id);
    await page.locator('.ls-card').waitFor();
    await page.evaluate(() => { window.__skew += 30000; });
    await page.locator('.s-foot .btn.primary').click();
    if (follow == null) await answer(right);
    else await page.locator(follow ? '.s-foot .btn.good' : '.s-foot .btn.bad').click();
    await page.locator('.ls-next').waitFor();
    await page.locator('.s-foot .btn.primary').click();
    await page.waitForFunction(() => !location.hash.includes('listen-play'));
  };
  await listenPlay('ru09', { right: true });
  const r09 = await runsOf('ru09');
  check(r09?.length === 1 && r09[0].re === 1 && Math.abs(r09[0].ms - 30000) < 5000 && r09[0].wpm > 0, 'ru: a timed re-read with its questions right is not kept once as a re-read of about 30 s: ' + JSON.stringify(r09));
  await listenPlay('ru08', { right: false });
  check(await runsOf('ru08') === null, 'ru: a timed read with its questions wrong was kept: ' + JSON.stringify(await runsOf('ru08')));
  // (the questions taken off two texts for this page only: the sources are the app's own objects)
  await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const Lm = await import('./js/listen.js');
    for (const id of ['ru10', 'ru11']) Lm.sourceById(COURSES.ru, id).questions = [];
  });
  await listenPlay('ru10', { follow: true });
  const r10 = await runsOf('ru10');
  check(r10?.length === 1 && r10[0].re === 1, 'ru: a timed read followed ("yes", no questions) was not kept: ' + JSON.stringify(r10));
  await listenPlay('ru11', { follow: false });
  check(await runsOf('ru11') === null, 'ru: a timed read not followed ("no") was kept');
  // "Read again" on the reading screen, four days before the text is due
  const text = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const Lm = await import('./js/listen.js');
    const { state, save } = await import('./js/store.js');
    const cs = state.courses.ru, now = Date.now(), DAY = 864e5;
    const src = Lm.openSources(COURSES.ru, cs).find((x) => x.kind === 'text' && x.questions?.length);
    Lm.listenBox(cs).meta[src.id] = { n: 1, ts: now - 3 * DAY, q: 0 };
    Lm.listenBox(cs).cards[src.id] = { s: 8, d: 5, due: now + 4 * DAY, last: now - 3 * DAY, reps: 2, lapses: 0 };
    save();
    return src.id;
  });
  const before = await saved();
  for (let k = 0; k < 2; k++) {
    await nav(page, '#/reading-run?id=' + text);
    await page.locator('.rd-read h2').waitFor();
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.rd-text .rd-line').first().waitFor();
    await page.evaluate(() => { window.__skew += 20000; });
    await page.locator('.s-foot .btn.primary').click();
    await answer(true);
    await page.locator('.rd-result').waitFor();
    await page.locator('.s-foot .btn.primary').click();
    await page.waitForFunction(() => !location.hash.includes('reading-run'));
  }
  const after = await saved();
  const xp = (after.xp || 0) - (before.xp || 0);
  check(xp <= 2, `ru: two early re-reads on the reading screen earned ${xp} points (at most 1 each)`);
  check(JSON.stringify(after.ext.listen.cards[text]) === JSON.stringify(before.ext.listen.cards[text]), 'ru: an early re-read moved the text\'s card: ' + JSON.stringify([before.ext.listen.cards[text], after.ext.listen.cards[text]]));
  check(after.ext.listen.meta[text]?.n === 3, 'ru: an early re-read did not count as read: ' + JSON.stringify(after.ext.listen.meta[text]));
  await ctx.close();
}

// "Start again" after today's goal (CODE-m2), from Settings: the fresh course is not "met" — Home offers its
// first 10 minutes, not "a bit more", and no "reviews fill your day" note from the old course's week — while
// the streak stays.
async function restarted(browser, { ui }) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${ui} restart: page error: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  await seed(page, { ui, course: 'es', units: 22 });
  const home = () => page.evaluate(async () => {
    const { t } = await import('./js/i18n.js');
    const notes = [...document.querySelectorAll('.callout')].map((c) => c.textContent);
    return {
      button: document.querySelector('.hero .btn.primary')?.textContent.trim(),
      slow: notes.some((x) => x.includes(t('slowTry', { longer: 15 })) || x.includes(t('slowPile'))),
      streak: document.querySelector('.streak, .hero-streak, [data-streak]')?.textContent || '',
      want: { start: t('startSession', { n: 10 }), more: t('startExtra') },
    };
  });
  const first = await home();
  check(first.slow, `${ui} restart: (setup) the old course's slow week shows no note before the restart`);
  // today's 10 minutes of it, and "all done"
  await page.evaluate(async () => {
    const { state, save, addTime } = await import('./js/store.js');
    const { dayKey } = await import('./js/srs.js');
    addTime(10 * 60000, 'es', Date.now());
    (state.days[dayKey(Date.now())].doneBy ||= {}).es = 1;
    save();
    history.replaceState(null, '', '#/');
  });
  await page.reload();
  await page.locator('.hero').waitFor();
  const met = await home();
  check(met.button?.startsWith(met.want.more), `${ui} restart: (setup) today's goal met does not offer "a bit more": ${met.button}`);
  await nav(page, '#/settings');
  await page.locator('.cr-row .cr-btns .btn').first().click();
  await page.locator('.cr-confirm .btn.danger').click();
  await nav(page, '#/');
  await page.locator('.hero').waitFor();
  const fresh = await home();
  check(fresh.button?.startsWith(fresh.want.start), `${ui} restart: a course started again is "met" today: ${fresh.button}`);
  check(!fresh.slow, `${ui} restart: a course started again shows the old course's "reviews fill your day" note`);
  check(fresh.streak === met.streak, `${ui} restart: the streak changed: ${met.streak} → ${fresh.streak}`);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await run(browser, { ui: 'en', theme: 'light' });
    await run(browser, { ui: 'he', theme: 'dark' });
    await literacy(browser);
    await timedReads(browser);
    for (const ui of ['en', 'he']) await restarted(browser, { ui });
    for (const ui of ['en', 'he']) { await firstRun(browser, { ui }); await checkpointBack(browser, { ui, from: ui === 'en' ? 'course' : 'progress' }); }
    for (const [ui, theme] of [['en', 'light'], ['he', 'dark'], ['en', 'dark'], ['he', 'light']]) await screens(browser, { ui, theme });
  } catch (e) {
    errors.push('crashed: ' + (e.stack || e.message));
  }
  await browser.close();
  if (errors.length) { console.error(`entry e2e: ${errors.length} problem(s)\n` + errors.join('\n')); process.exit(1); }
  console.log('entry e2e: OK');
})();
