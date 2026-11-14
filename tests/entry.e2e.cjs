// Browser check of the entry points wired in Wave 3 (W3-UI), with fake voices, at phone width (390 px), in English
// (light) and Hebrew (dark, right to left), with no sideways scroll and no gap in the heading order anywhere:
//   · the practice session's body is a region named by the step's question that takes the focus on each step (an
//     answer box takes it itself), and a tab stop while the answer sheet is up or while it scrolls with nothing to
//     tab to, and only then; a step that draws its own phases (a story heard again, read with the sound off, at
//     150 % text) keeps it so, and named by the phase on screen; a choice answered hands the keyboard on to
//     Continue, and what had the focus taken away gives it back to the step; the summary starts at its heading;
//     Settings no longer gives the session's body a tab stop of its own;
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
//     nor for a learner whose speaking is strong, nor when it was read this time instead of heard.
//   BASE=http://localhost:8093/ node tests/entry.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = () => {
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const voices = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Milena', 'ru-RU'], ['Samantha', 'en-US']]
    .map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, rate: u.rate }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 20); },
    addEventListener() {}, removeEventListener() {},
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
    const { COURSES } = await import('./js/courses.js');
    const { dayKey } = await import('./js/srs.js');
    const now = Date.now();
    const c = COURSES[course];
    const far = { s: 40, d: 5, due: now + 30 * DAY, last: now - 2 * DAY, reps: 5, lapses: 0 };
    const cs = { started: now - 60 * DAY, profile: { ...c.defaultProfile, ...(profile || {}) }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    const n = all ? c.units.length : units;
    c.units.slice(0, n).forEach((u, i) => {
      cs.units[u.id] = now - 30 * DAY;
      for (const it of u.items) {
        cs.intro[it.id] = now - 30 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = all ? { ...far } : { s: i < n - 4 ? 30 : 5, d: 5, due: now + 6 * DAY, last: now - 2 * DAY, reps: 4, lapses: 0 };
      }
      if (u.story) cs.stories[u.id] = { ts: now - (all ? DAY : 20 * DAY), ok: 2, n: 3 };
    });
    const listen = {};
    if (all) {
      for (const d of c.drillItems || []) cs.cards[`${d.id}|p`] = { ...far };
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
    const { COURSES } = await import('./js/courses.js');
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
  await nav(page, '#/session?mode=custom&ids=' + encodeURIComponent((await page.evaluate(async () => (await import('./js/courses.js')).COURSES.es.units[0].items.slice(0, 3).map((i) => i.id).join(',')))));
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
    const { COURSES } = await import('./js/courses.js');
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

  // ── Settings no longer patches the session's body, and still names the other full screens' ──
  const kept = await page.evaluate(async () => {
    const box = document.createElement('div');
    box.innerHTML = '<div class="s-body" tabindex="-1" role="region"></div><div class="s-body"></div>';
    document.getElementById('app').append(box);
    await new Promise((r) => setTimeout(r, 50));
    const [own, bare] = box.querySelectorAll('.s-body');
    const out = [own.getAttribute('tabindex'), bare.getAttribute('tabindex'), !!bare.getAttribute('aria-label')];
    box.remove();
    return out;
  });
  check(kept[0] === '-1' && kept[1] === '0' && kept[2], `${L}: a body with its own tabindex was changed, or one without was not named: ${kept}`);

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
  const n = await page.evaluate(async () => Math.floor((await import('./js/courses.js')).COURSES.ru.units.length / 10));
  check(await page.locator('.units [data-checkpoint]').count() === n && await page.locator('.units a[data-checkpoint="1"]').count() === 1, 'ru: the course map does not mark its checkpoints');
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await run(browser, { ui: 'en', theme: 'light' });
    await run(browser, { ui: 'he', theme: 'dark' });
    await literacy(browser);
  } catch (e) {
    errors.push('crashed: ' + (e.stack || e.message));
  }
  await browser.close();
  if (errors.length) { console.error(`entry e2e: ${errors.length} problem(s)\n` + errors.join('\n')); process.exit(1); }
  console.log('entry e2e: OK');
})();
