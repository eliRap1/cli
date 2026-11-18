// Browser check of the hands-free walk (W2-H, ROADMAP B14), with fake device voices (Spanish, English and,
// unless a test removes it, Hebrew), a fake recogniser, a fake screen wake lock and the headset keys caught
// from the Media Session API: the plan screen, the anticipation format (meaning · pause · target · gap ·
// target), the speed of the week, pause / again / skip on screen and from the headset, the screen kept on,
// the conversation with a voice per speaker; with the microphone off nothing is rescheduled and the time is
// extra listening on top of the daily practice (no goal, no connected listening), with it on a graded answer
// of a due card is its review — right; wrong only at a second try, with "My answer was right" until the entry
// ends; not graded for noise or part of an answer — and a recogniser that fails, hangs or hears a slow speaker
// neither cuts the pause short nor stops the walk nor cuts the answer off; the summary; the speed rule counted
// as soon as three minutes were heard, and the time booked when the page is closed; the Hebrew interface (a
// Hebrew voice, then English without one), dark mode, and the literacy course, where the walk is not offered.
//   BASE=http://localhost:8093/ node tests/walk.e2e.cjs [screenshot-folder]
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
  // (sessionStorage 'wk.noHe': a phone without a Hebrew voice)
  const list = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Samantha', 'en-US'], ['Carmit', 'he-IL'], ['Milena', 'ru-RU']]
    .filter(([, lang]) => !(lang === 'he-IL' && sessionStorage.getItem('wk.noHe')));
  const voices = list.map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) {
      this.cur = u;
      const said = { text: u.text, voice: u.voice ? u.voice.name : '', lang: u.lang, rate: u.rate, at: performance.now() };
      window.__spoken.push(said);
      setTimeout(() => u.onstart && u.onstart(), 5);
      this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; said.end = performance.now(); u.onend && u.onend(); } }, window.__sayMs || 60);
    },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  // window.__recMode: 'say' (default: hears window.__say), 'network' (fails), 'hang' (never answers, ignores
  // stop) or 'slow' (interim words at the times in window.__slow, the last of them final when stopped).
  class Rec {
    start() {
      window.__recStarts = (window.__recStarts || 0) + 1;
      const mode = window.__recMode || 'say';
      if (mode === 'hang') return;
      if (mode === 'network') { setTimeout(() => this.onerror && this.onerror({ error: 'network' }), 50); return; }
      if (mode === 'slow') {
        this.last = '';
        for (const [ms, text] of window.__slow || []) {
          setTimeout(() => { if (this.done) return; this.last = text; const a = [{ transcript: text }]; a.isFinal = false; this.onresult && this.onresult({ results: [a] }); }, ms);
        }
        return;
      }
      const say = window.__say;
      setTimeout(() => {
        if (say == null) { this.onerror && this.onerror({ error: 'no-speech' }); return; }
        const a = [{ transcript: say }]; a.isFinal = false;
        this.onresult && this.onresult({ results: [a] });
        setTimeout(() => { const f = [{ transcript: say }]; f.isFinal = true; this.onresult && this.onresult({ results: [f] }); this.onend && this.onend(); }, 80);
      }, 150);
    }
    stop() {
      if (window.__recMode !== 'slow' || this.done) return;
      this.done = true;
      window.__stoppedAt = performance.now();
      const f = [{ transcript: this.last }]; f.isFinal = true;
      this.onresult && this.onresult({ results: [f] });
      this.onend && this.onend();
    }
    abort() {}
  }
  window.SpeechRecognition = Rec; window.webkitSpeechRecognition = Rec;
  // The screen wake lock: counted, and released when asked.
  window.__locks = { asked: 0, held: 0 };
  // (window.__skew: ms added to Date.now, to hear "three minutes" of a walk in a few seconds)
  const realNow = Date.now.bind(Date);
  Date.now = () => realNow() + (window.__skew || 0);
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => {
    window.__locks.asked++; window.__locks.held++;
    let done = false;
    return { release: async () => { if (!done) { done = true; window.__locks.held--; } }, addEventListener() {} };
  } } });
  // Headset keys: the handlers the page gives the media session, kept so the test can press them.
  window.__media = {};
  if (navigator.mediaSession) {
    const ms = navigator.mediaSession;
    const set = ms.setActionHandler.bind(ms);
    ms.setActionHandler = (a, fn) => { window.__media[a] = fn; try { set(a, fn); } catch { /* unsupported action */ } };
  }
};

// A learner of Spanish: units 1–2 met three weeks ago, everything solid and not due, except three cards due —
// saying "Good morning" (production), the heard question "¿Cómo te llamas?" and understanding a sentence — and
// the conversation of unit 1 heard five days ago. The sentence to understand is read from the data (understood():
// the first of units 1–2 with no rejoinders), set before the first seed: a statement with rejoinders is a question
// to answer on a walk (as in Quick questions), and "Gracias", the sentence here before, has "De nada" now.
const DUE = ['es01:buenos_dias|p', 'es02:como_te_llamas|c', null];
const understood = (page) => page.evaluate(async () => {
  const { COURSES } = await (await import('./js/courses.js')).loadAll();
  const c = COURSES.es;
  const it = c.units.slice(0, 2).flatMap((u) => u.items)
    .find((i) => !['l', 'd', 'r'].includes(i.k) && i.en && !(c.replies[i.id] || []).length && !['es01:buenos_dias', 'es02:como_te_llamas'].includes(i.id));
  return it.id + '|c';
});
async function seed(page, { ui = 'en', walk = null, ext = null, course = 'es', theme = 'light', due = DUE } = {}) {
  await page.evaluate(async ({ DAY, ui, walk, ext, course, theme, due }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const now = Date.now();
    const c = COURSES[course];
    const cs = { started: now - 30 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: walk ? { walk } : {} };
    for (const u of c.units.slice(0, 2)) {
      cs.units[u.id] = now - 21 * DAY;
      for (const it of u.items) {
        cs.intro[it.id] = now - 21 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
    }
    if (course === 'es') {
      for (const id of due) cs.cards[id] = { s: 6, d: 5, due: now - DAY, last: now - 7 * DAY, reps: 3, lapses: 0 };
      cs.stories.es01 = { ts: now - 5 * DAY, ok: 3, n: 3 };
    }
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic: true, aiKey: '', aiModel: '' },
      courses: { [course]: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: ext || {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, walk, ext, course, theme, due });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled' }) : null);
const spoken = (page) => page.evaluate(() => window.__spoken);
const until = async (page, fn, arg, ms = 12000) => {
  try { await page.waitForFunction(fn, arg, { timeout: ms }); return true; } catch { return false; }
};
const minutesOf = (st, kind) => Object.values(st.days).reduce((a, d) => a + (kind ? d.kinds?.es?.[kind] || 0 : d.by?.es || 0), 0);
const statusText = (page) => page.evaluate(() => document.querySelector('.wk-status')?.innerText || '');
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll('.toast, [role="status"]')].map((n) => n.textContent).join(' | '));
// A walk with the microphone on, started; the recogniser set up first.
async function micWalk(page, rec, seedOpts = {}) {
  await seed(page, { ext: { walk: { mic: true, min: 10 } }, ...seedOpts });
  await page.evaluate(() => { location.hash = '#/walk'; });
  await page.locator('.wk h1').waitFor();
  await page.evaluate((r) => { window.__spoken = []; window.__recStarts = 0; window.__sayMs = 0; window.__stoppedAt = 0; Object.assign(window, r); }, rec);
  await page.locator('.wk-start').click();
  await page.locator('.wk-now').waitFor();
}
const endWalk = async (page) => { await page.getByRole('button', { name: 'End the walk' }).click(); await page.locator('.wk-done').waitFor(); };
// Text nodes that say null / undefined / NaN: a value that never arrived.
const junk = (page) => page.evaluate(() => {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (/\b(null|undefined|NaN)\b/.test(n.textContent)) out.push((n.parentElement?.className || '?') + ': ' + n.textContent.trim());
  return out;
});
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const strings = (page) => page.evaluate(async () => (await import('./js/i18n.js')).STRINGS);

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(fakes);
  await page.goto(base);
  DUE[2] = await understood(page);
  await seed(page);
  const S = await strings(page);

  // 1. The plan: what will be played, how long, at which speed; the length and microphone switches.
  await page.evaluate(() => { location.hash = '#/walk'; });
  await page.locator('.wk h1').waitFor();
  check(await page.title() === 'Hands-free walk · Daber', 'walk title: ' + await page.title());
  check(await page.locator('#nav a').count() === 0, 'the walk shows the tab bar');
  check(await page.evaluate(() => document.activeElement?.tagName) === 'H1', 'the walk does not start at its heading');
  const plan = await page.locator('.wk-plan').innerText();
  check(/sentences? to say/.test(plan) && /to understand/.test(plan) && /questions? to answer/.test(plan) && /A conversation:/.test(plan), 'plan rows: ' + plan.replace(/\n/g, ' | '));
  check(/About \d+ min · speed 1×/.test(plan), 'plan length and speed: ' + plan.replace(/\n/g, ' | '));
  check(/3 of them are due for review today/.test(plan), 'due count on the plan: ' + plan.replace(/\n/g, ' | '));
  check((await page.locator('.wk-speed').innerText()).trim() === '1×', 'speed tag of a first walk');
  check(/speech stops when the screen locks/.test(await page.locator('.wk-tips').innerText()), 'no iOS note');
  check(await page.locator('.wk-note').count() === 0, 'a voice note with a Hebrew voice in an English interface');
  check(/Nothing is rescheduled/.test(await page.locator('.s-body').innerText()), 'the microphone switch does not say what off means');
  check(await noOverflow(page), 'plan screen scrolls sideways');
  check(!(await junk(page)).length, 'plan screen shows: ' + (await junk(page)).join(' / '));
  await shot(page, 'w1-plan');
  // The length is kept for next time.
  await page.getByRole('button', { name: '10 min' }).click();
  check((await stored(page)).ext.walk?.min === 10, 'the length is not kept');
  check(await page.evaluate(() => document.activeElement?.textContent) === '10 min', 'a choice moves the focus away from it');
  check(/About (\d) min/.test(await page.locator('.wk-plan').innerText()), 'a 10-minute plan is not shorter');

  // 2. Playing, microphone off: the meaning in English, a pause of 1.5 s + 0.5 s a word, the target at 1×, a 2 s
  // gap, the target again — and nothing rescheduled.
  const before = (await stored(page)).courses.es.cards;
  await page.evaluate(() => { window.__spoken = []; });
  await page.locator('.wk-start').click();
  await page.locator('.wk-now').waitFor();
  check(await until(page, () => window.__locks.held > 0, null, 3000), 'the screen is not kept on while playing');
  check(await until(page, () => ['play', 'pause', 'nexttrack', 'previoustrack'].every((a) => typeof window.__media[a] === 'function'), null, 3000), 'headset keys are not handled: ' + JSON.stringify(Object.keys(await page.evaluate(() => window.__media))));
  check(/1 of \d+/.test(await page.locator('.wk-now .eyebrow').textContent()), 'entry counter');
  check(/Say it in Spanish/.test(await page.locator('.wk-kind').innerText()), 'first entry is not a sentence to say: ' + await page.locator('.wk-kind').innerText());
  check(await until(page, () => window.__spoken.filter((s) => s.text === 'Buenos días').length >= 2, null, 9000), 'the target is not said twice: ' + JSON.stringify(await spoken(page)));
  let sp = await spoken(page);
  if (!sp.some((s) => s.text === 'Buenos días')) throw new Error('nothing to measure: ' + errors.join(' / '));
  const m = sp.find((s) => s.text === 'Good morning');
  const t1 = sp.find((s) => s.text === 'Buenos días');
  const t2 = sp.filter((s) => s.text === 'Buenos días')[1];
  check(m && m.voice === 'Samantha' && /^en/.test(m.lang), 'the meaning is not said in English: ' + JSON.stringify(m));
  check(sp.indexOf(m) < sp.indexOf(t1), 'the meaning does not come before the target');
  const pause = t1.at - m.end;
  check(pause >= 2400 && pause < 3400, `the pause for a two-word answer is ${Math.round(pause)} ms, not 2.5 s`);
  const gap = t2.at - t1.end;
  check(gap >= 1900 && gap < 2800, `the gap between target and target again is ${Math.round(gap)} ms, not 2 s`);
  check(t1.rate === 1 && t2.rate === 1 && /^es/.test(t1.lang), 'target rate in the first week: ' + JSON.stringify([t1, t2]));
  check(await page.locator('.wk-target .tl').count() === 1, 'the target is not shown after its turn');
  await shot(page, 'w2-playing');

  // The heard question comes next; pause (screen), play (headset), again (screen), skip (headset).
  const counter = () => page.evaluate(() => document.querySelector('.wk-now .eyebrow')?.textContent || '');
  check(await until(page, () => /^2 of/.test(document.querySelector('.wk-now .eyebrow')?.textContent || '') && window.__spoken.some((s) => s.text === '¿Cómo te llamas?'), null, 6000), 'the walk does not go on to its second entry');
  check(/Answer the question/.test(await page.locator('.wk-kind').innerText()), 'second entry is not the heard question');
  await page.locator('.wk-play').click();
  check(await page.locator('.wk-play').getAttribute('aria-label') === 'Play', 'pause button does not turn into play');
  check(await until(page, () => window.__locks.held === 0, null, 2000), 'the screen lock is kept while paused');
  const n0 = (await spoken(page)).length;
  await page.waitForTimeout(700);
  check((await spoken(page)).length === n0, 'speech goes on while paused');
  await page.evaluate(() => { window.__spoken = []; window.__media.play(); });
  check(await page.locator('.wk-play').getAttribute('aria-label') === 'Pause', 'the headset play key does not resume');
  check(await until(page, () => window.__spoken.some((s) => s.text === '¿Cómo te llamas?'), null, 3000), 'play does not start the entry again');
  check(/^2 of/.test(await counter()), 'play moved on');
  await page.evaluate(() => { window.__spoken = []; });
  await page.locator('.wk-btn[aria-label="Again"]').click();
  check(await until(page, () => window.__spoken.some((s) => s.text === '¿Cómo te llamas?'), null, 3000), 'again does not say the question again');
  check(/^2 of/.test(await counter()), 'again moved on');
  // The question: 4 s to answer, then a model answer.
  check(await until(page, () => window.__spoken.some((s) => /Me llamo Dani|Soy Dani/.test(s.text)), null, 9000), 'no model answer after the question');
  sp = await spoken(page);
  const q = sp.find((s) => s.text === '¿Cómo te llamas?');
  const a = sp.find((s) => /Me llamo Dani|Soy Dani/.test(s.text));
  if (!a) throw new Error('no model answer: ' + errors.join(' / ') + ' :: ' + JSON.stringify(sp.map((s) => s.text)));
  check(a.at - q.end >= 3900 && a.at - q.end < 4900, `the pause after a question is ${Math.round(a.at - q.end)} ms, not 4 s`);
  await page.evaluate(() => window.__media.nexttrack());
  check(await until(page, () => /^3 of/.test(document.querySelector('.wk-now .eyebrow')?.textContent || ''), null, 3000), 'the headset next key does not skip: ' + await counter());
  check(/Listen and understand/.test(await page.locator('.wk-kind').innerText()), 'third entry is not a sentence to understand');
  // Skip on screen until the conversation: each speaker in a voice of their own.
  for (let i = 0; i < 30 && !(await page.locator('.wk-lines .story-row').count()); i++) {
    await page.locator('.wk-btn[aria-label="Skip"]').click();
    await page.waitForTimeout(80);
  }
  check(await page.locator('.wk-lines .story-row').count() === 6, 'the conversation is not played');
  check(await until(page, () => document.querySelectorAll('.wk-lines .story-row.on').length === 1, null, 3000), 'the line heard is not marked');
  check(await until(page, () => window.__spoken.length >= 4 && document.querySelector('.wk-lines .story-row:last-child.on'), null, 9000), 'the conversation is not played to its end');
  const lines = await page.evaluate(async () => (await (await import('./js/courses.js')).loadAll()).COURSES.es.unitById.es01.story.lines.map((l) => [l.who, l.t]));
  sp = await spoken(page);
  const byWho = {};
  for (const [who, text] of lines) { const u = sp.find((s) => s.text === text); if (u) (byWho[who] ||= new Set()).add(u.voice); }
  check(Object.keys(byWho).length >= 2 && new Set(Object.values(byWho).map((v) => [...v][0])).size === Object.keys(byWho).length, 'speakers share a voice: ' + JSON.stringify(Object.fromEntries(Object.entries(byWho).map(([k, v]) => [k, [...v]]))));
  await shot(page, 'w3-conversation');
  // The end: nothing rescheduled, the time booked as extra listening.
  await page.getByRole('button', { name: 'End the walk' }).click();
  await page.locator('.wk-done').waitFor();
  check(/Nothing was rescheduled/.test(await page.locator('.wk-done').innerText()), 'the summary does not say nothing was rescheduled: ' + await page.locator('.wk-done').innerText());
  let st = await stored(page);
  check(JSON.stringify(st.courses.es.cards) === JSON.stringify(before), 'cards changed with the microphone off');
  check(st.log.length === 0, 'answers logged with the microphone off');
  // (booked as the walk's own kind only: not today's practice — goal, ring, streak, pace — nor connected listening)
  const extra = minutesOf(st, 'walk'), all = minutesOf(st, null);
  check(extra > 5000 && all === 0, `walk time not booked as extra listening apart from practice: ${extra} ms walk, ${all} ms practice`);
  check(minutesOf(st, 'listen-extra') === 0 && minutesOf(st, 'listen') === 0, 'walk time booked as connected listening');
  const kept = await page.evaluate(async () => {
    const [{ connectedMinutes }, { todayMs }, { COURSES }] = await Promise.all([import('./js/views/listen.js'), import('./js/store.js'), import('./js/courses.js').then((m) => m.loadAll())]);
    return { connected: connectedMinutes(COURSES.es, { days: 7 }), today: todayMs(Date.now(), 'es') };
  });
  check(kept.connected === 0 && kept.today === 0, 'a walk counts as practice or connected listening: ' + JSON.stringify(kept));
  check(!(st.courses.es.ext.walk?.n > 0), 'a walk of a few seconds counted for the speed rule');
  check(await until(page, () => window.__locks.held === 0, null, 2000), 'the screen lock is kept after the walk');
  await shot(page, 'w4-done');

  // 3. Microphone on. Only part of an answer ("Buenos" for "Buenos días") is not graded, and gets no second try;
  // again, said right, it is the due card's review, and that entry's time is practice.
  await seed(page, { ext: { walk: { mic: true, min: 10 } } });
  await page.evaluate(() => { location.hash = '#/walk'; });
  await page.locator('.wk h1').waitFor();
  check(/Your spoken answers are checked/.test(await page.locator('.s-body').innerText()), 'the microphone switch does not say what on means');
  check(/second try/.test(await page.locator('.s-body').innerText()), 'the microphone switch does not mention the second try');
  await page.evaluate(() => { window.__spoken = []; window.__recStarts = 0; window.__recMode = 'say'; window.__say = 'Buenos'; });
  await page.locator('.wk-start').click();
  check(await until(page, () => /Only part of an answer/.test(document.querySelector('.wk-status')?.textContent || ''), null, 8000), 'part of an answer is not left unchecked: ' + await statusText(page));
  check(await page.evaluate(() => window.__recStarts) === 1, 'part of an answer got a second try');
  st = await stored(page);
  check(st.courses.es.cards['es01:buenos_dias|p'].reps === 3 && st.log.length === 0, 'part of an answer changed the card: ' + JSON.stringify(st.courses.es.cards['es01:buenos_dias|p']));
  await page.evaluate(() => { window.__say = 'Buenos días'; window.__recStarts = 0; });
  await page.locator('.wk-btn[aria-label="Again"]').click();
  check(await until(page, () => /Right/.test(document.querySelector('.wk-status')?.textContent || ''), null, 8000), 'a right spoken answer is not marked right: ' + await statusText(page));
  check(await page.evaluate(() => window.__recStarts) === 1, 'the recogniser did not listen once in the pause');
  check(/Counted as its review/.test(await statusText(page)), 'a graded answer of a due card is not said to count');
  st = await stored(page);
  const c1 = st.courses.es.cards['es01:buenos_dias|p'];
  check(c1.reps === 4 && c1.due > Date.now() + DAY, 'a right answer did not reschedule the due card: ' + JSON.stringify(c1));
  check(st.log.length === 1 && st.log[0][2] === 'es01:buenos_dias|p' && st.log[0][4] === 3, 'the review is not logged: ' + JSON.stringify(st.log));
  check(await page.locator('.wk-status.ok').count() === 1, 'the verdict is not shown as right');
  check(!(await junk(page)).length, 'verdict shows: ' + (await junk(page)).join(' / '));
  await shot(page, 'w5-mic-right');
  // The question, answered with the question said back: a second try (the question asked again), then wrong —
  // and "My answer was right" while the entry plays; overruled, remembered with an effort (rating 2).
  // (slower voices here: time to see the verdict before the entry ends)
  await page.evaluate(() => { window.__say = 'Cómo te llamas'; window.__sayMs = 3000; });
  check(await until(page, () => /^2 of/.test(document.querySelector('.wk-now .eyebrow')?.textContent || ''), null, 12000), 'did not move on to the question');
  await page.evaluate(() => { window.__recStarts = 0; window.__spoken = []; });
  check(await until(page, () => /Once more/.test(document.querySelector('.wk-status')?.textContent || ''), null, 9000), 'a first wrong answer gets no second try: ' + await statusText(page));
  check(await until(page, () => !!document.querySelector('.wk-overrule'), null, 12000), 'a wrong answer of a due card cannot be overruled: ' + await statusText(page));
  const verdict2 = await statusText(page);
  st = await stored(page);
  check(st.courses.es.cards['es02:como_te_llamas|c'].reps === 3 && st.log.length === 1, 'a wrong verdict was settled before its entry ended');
  await shot(page, 'w5b-mic-wrong');
  await page.locator('.wk-overrule').click({ timeout: 3000 });
  check(/Not the answer/.test(verdict2), 'the second miss is not wrong: ' + verdict2);
  check(await page.evaluate(() => window.__recStarts) === 2 && (await spoken(page)).filter((x) => x.text === '¿Cómo te llamas?').length === 1, 'the second try does not ask the question again: ' + JSON.stringify((await spoken(page)).map((x) => x.text)));
  check(/Counted as right/.test(await statusText(page)) && await page.locator('.wk-overrule').count() === 0, 'the overrule is not shown: ' + await statusText(page));
  st = await stored(page);
  const c2 = st.courses.es.cards['es02:como_te_llamas|c'];
  check(c2.reps === 4 && c2.lapses === 0 && !st.courses.es.miss?.['es02:como_te_llamas|c'], 'overruled, still forgotten: ' + JSON.stringify(c2));
  check(st.log.length === 2 && st.log[1][3] === 'answer-it' && st.log[1][4] === 2, 'the overruled answer is not logged as remembered with an effort: ' + JSON.stringify(st.log));
  // Noise is not graded: the comprehension card after it is never asked, and the next sentence to say (not due)
  // heard as noise changes nothing.
  await page.evaluate(() => { window.__say = 'xq zzv blorp'; window.__sayMs = 0; });
  const due3 = JSON.stringify(st.courses.es.cards[DUE[2]]);
  for (let i = 0; i < 6; i++) {
    const kind = await page.locator('.wk-kind').innerText();
    if (/Say it in Spanish/.test(kind) && !/^1 of/.test(await page.locator('.wk-now .eyebrow').textContent())) break;
    await page.locator('.wk-btn[aria-label="Skip"]').click();
    await page.waitForTimeout(100);
  }
  check(await until(page, () => /Not checked/.test(document.querySelector('.wk-status')?.textContent || ''), null, 9000), 'noise is not "not checked": ' + await statusText(page));
  const st3 = await stored(page);
  check(JSON.stringify(st3.courses.es.cards[DUE[2]]) === due3, 'a sentence to understand was rescheduled');
  check(st3.log.length === 2, 'noise was logged as an answer: ' + JSON.stringify(st3.log));
  await endWalk(page);
  let sum = await page.locator('.wk-done').innerText();
  check(!(await junk(page)).length, 'summary shows: ' + (await junk(page)).join(' / '));
  check(/Answers checked: 2\. Counted as reviews: 2, right: 2\./.test(sum), 'summary of checked answers: ' + sum);
  check(!/without a checked answer/.test(sum), 'summary of the time: ' + sum);
  st = await stored(page);
  check(minutesOf(st, null) > 3000 && minutesOf(st, 'walk') > 0, `reviewed entries are not practice: ${minutesOf(st, null)} ms practice, ${minutesOf(st, 'walk')} ms walk`);
  await shot(page, 'w6-mic-done');

  // A wrong answer twice ("Gracias" for "Buenos días"): forgotten once its entry ends, kept for the notebook.
  await micWalk(page, { __recMode: 'say', __say: 'Gracias' });
  check(await until(page, () => /^2 of/.test(document.querySelector('.wk-now .eyebrow')?.textContent || ''), null, 15000), 'the walk does not go on after a wrong answer');
  st = await stored(page);
  const cw = st.courses.es.cards['es01:buenos_dias|p'];
  check(await page.evaluate(() => window.__recStarts) >= 2, 'a wrong answer got no second try');
  check(cw.lapses === 1 && st.courses.es.miss?.['es01:buenos_dias|p']?.input === 'Gracias' && st.log[0]?.[4] === 1, 'a wrong second try was not rated forgotten: ' + JSON.stringify([cw, st.log]));
  await endWalk(page);

  // The recogniser fails (no connection outdoors): the walk goes on without it, and the pause is kept.
  await micWalk(page, { __recMode: 'network' });
  check(await until(page, () => window.__spoken.filter((s) => s.text === 'Buenos días').length >= 1, null, 9000), 'no model answer after a failed recogniser');
  sp = await spoken(page);
  let gapMs = sp.find((x) => x.text === 'Buenos días').at - sp.find((x) => x.text === 'Good morning').end;
  check(gapMs >= 2400 && gapMs < 3400, `a failed recogniser cuts the pause to ${Math.round(gapMs)} ms`);
  check(/without checking answers/.test(await toasts(page)) || /Microphone off/.test(await page.locator('.wk-live').innerText()), 'a failed recogniser is not reported');
  await endWalk(page);

  // A recogniser that never answers (and ignores stop): given up on, the walk goes on to the model answer.
  await micWalk(page, { __recMode: 'hang' });
  check(await until(page, () => window.__spoken.some((s) => s.text === 'Buenos días'), null, 18000), 'a hanging recogniser stops the walk');
  sp = await spoken(page);
  gapMs = sp.find((x) => x.text === 'Buenos días').at - sp.find((x) => x.text === 'Good morning').end;
  check(gapMs >= 11000 && gapMs < 14500, `a hanging recogniser is given up on after ${Math.round(gapMs)} ms`);
  check(/stopped responding/.test(await toasts(page)) || /Microphone off/.test(await page.locator('.wk-live').innerText()), 'a hanging recogniser is not reported');
  await endWalk(page);

  // A slow speaker: words still arriving at the end of the pause are not cut off ("Buenos" at 4.6 s, "Buenos
  // días" at 5.3 s, the pause and its extra ending at 5 s).
  await micWalk(page, { __recMode: 'slow', __slow: [[4600, 'Buenos'], [5300, 'Buenos días']] });
  check(await until(page, () => /Right/.test(document.querySelector('.wk-status')?.textContent || ''), null, 12000), 'a slow answer was cut off: ' + await statusText(page));
  st = await stored(page);
  check(st.courses.es.cards['es01:buenos_dias|p'].reps === 4, 'a slow right answer did not count');
  await endWalk(page);

  // Answers checked, none of them due: the summary says so once, and the time is extra listening.
  await micWalk(page, { __recMode: 'say', __say: 'Gracias hola gracias' }, { due: [] });
  check(await until(page, () => /Not due yet/.test(document.querySelector('.wk-status')?.textContent || ''), null, 12000), 'a wrong answer of a card not due: ' + await statusText(page));
  check(await page.locator('.wk-overrule').count() === 0, 'an answer that changes nothing can be overruled');
  await until(page, () => /^2 of/.test(document.querySelector('.wk-now .eyebrow')?.textContent || ''), null, 9000);
  await endWalk(page);
  sum = await page.locator('.wk-done').innerText();
  check(/None was due for review/.test(sum) && /The time counts as extra listening/.test(sum) && !/without a checked answer/.test(sum), 'the summary contradicts itself: ' + sum.replace(/\n/g, ' | '));
  check((await stored(page)).log.length === 0, 'an answer of a card not due was logged');

  // The speed rule counts a walk as soon as three minutes were heard (here: skipped through with the clock
  // moved on), not only at its end; closing the page books the time of the entry playing.
  await seed(page);
  await page.evaluate(() => { location.hash = '#/walk'; window.__skew = 0; });
  await page.locator('.wk h1').waitFor();
  await page.locator('.wk-start').click();
  await page.locator('.wk-now').waitFor();
  for (let i = 0; i < 20 && !((await stored(page)).courses.es.ext.walk?.n > 0); i++) {
    await page.evaluate(() => { window.__skew += 60000; });
    await page.locator('.wk-btn[aria-label="Skip"]').click();
    await page.waitForTimeout(60);
  }
  st = await stored(page);
  check(st.courses.es.ext.walk?.n === 1 && st.courses.es.ext.walk?.weeks === 1, 'three minutes heard, the walk is not counted before its end: ' + JSON.stringify(st.courses.es.ext.walk));
  await page.waitForTimeout(1500);
  const walkedBefore = minutesOf(await stored(page), 'walk');
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
  st = await stored(page);
  check(minutesOf(st, 'walk') - walkedBefore >= 1000, `closing the page lost the entry's time: ${walkedBefore} → ${minutesOf(st, 'walk')} ms`);
  check(st.courses.es.ext.walk?.n === 1, 'the walk counted twice, or not at all, after closing: ' + JSON.stringify(st.courses.es.ext.walk));
  await page.evaluate(() => { window.__skew = 0; });

  // 4. The speed: a learner who walked three earlier weeks hears 1.15×; the meaning stays at 1.
  const week = await page.evaluate(async () => (await import('./js/walk.js')).weekOf(Date.now()));
  await seed(page, { walk: { weeks: 3, wk: week - 1, n: 5, last: Date.now() - 7 * DAY } });
  await page.evaluate(() => { location.hash = '#/walk'; window.__spoken = []; });
  await page.locator('.wk h1').waitFor();
  check((await page.locator('.wk-speed').innerText()).trim() === '1.15×', 'speed after three weeks: ' + await page.locator('.wk-speed').innerText());
  check(/speed 1\.15×/.test(await page.locator('.wk-plan').innerText()), 'plan speed after three weeks');
  await page.locator('.wk-start').click();
  check(await until(page, () => window.__spoken.filter((s) => s.text === 'Buenos días').length >= 2, null, 9000), 'the target is not said twice at speed');
  sp = await spoken(page);
  const fast = sp.filter((s) => s.text === 'Buenos días');
  check(fast[0].rate === 1 && fast[1].rate === 1.15 && sp.find((s) => s.text === 'Good morning').rate === 1, 'rates at 1.15×: ' + JSON.stringify(fast.map((s) => s.rate)));
  // Leaving mid-walk stops the voice and lets the screen go.
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.page').first().waitFor();
  const quiet = (await spoken(page)).length;
  await page.waitForTimeout(800);
  check((await spoken(page)).length === quiet, 'the walk goes on speaking after leaving');
  check(await page.evaluate(() => window.__locks.held) === 0, 'the screen lock is kept after leaving');

  // 5. Hebrew interface, dark mode: the meanings in a Hebrew voice, the buttons not mirrored, nothing sideways.
  await page.emulateMedia({ colorScheme: 'dark' });
  await seed(page, { ui: 'he', theme: 'auto' });
  await page.evaluate(() => { location.hash = '#/walk'; window.__spoken = []; });
  await page.locator('.wk h1').waitFor();
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'Hebrew walk is not right to left');
  check(await page.locator('.wk h1').innerText() === S.wkTitle[1], 'Hebrew title');
  check(await page.locator('.wk-note').count() === 0, 'a voice note with a Hebrew voice');
  check(await noOverflow(page), 'Hebrew plan scrolls sideways');
  await shot(page, 'w7-he-plan-dark');
  await page.locator('.wk-start').click();
  check(await until(page, () => window.__spoken.some((s) => s.voice === 'Carmit'), null, 4000), 'the meaning is not said in Hebrew: ' + JSON.stringify(await spoken(page)));
  const he = (await spoken(page)).find((s) => s.voice === 'Carmit');
  check(/[֐-׿]/.test(he.text), 'the Hebrew voice says no Hebrew: ' + he.text);
  check(await page.evaluate(() => getComputedStyle(document.querySelector('.wk-controls')).direction) === 'ltr', 'the media buttons are mirrored');
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('.wk-now')).backgroundColor);
  check(bg !== 'rgb(255, 254, 251)', 'dark mode: the card stays light: ' + bg);
  check(await noOverflow(page), 'Hebrew walk scrolls sideways');
  check(!(await junk(page)).length, 'Hebrew walk shows: ' + (await junk(page)).join(' / '));
  await shot(page, 'w8-he-playing-dark');
  await page.locator('.wk-play').click();
  await page.emulateMedia({ colorScheme: 'light' });

  // 6. Hebrew interface on a phone with no Hebrew voice: English meanings, and the screen says so.
  await page.evaluate(() => sessionStorage.setItem('wk.noHe', '1'));
  await seed(page, { ui: 'he' });
  await page.evaluate(() => { location.hash = '#/walk'; window.__spoken = []; });
  await page.locator('.wk h1').waitFor();
  check((await page.locator('.wk-note').innerText()).includes(S.wkNoHebrew[1]), 'no note about the missing Hebrew voice');
  await shot(page, 'w9-he-no-voice');
  await page.locator('.wk-start').click();
  check(await until(page, () => window.__spoken.some((s) => s.text === 'Good morning' && s.voice === 'Samantha'), null, 4000), 'without a Hebrew voice the meaning is not said in English: ' + JSON.stringify(await spoken(page)));
  await page.locator('.wk-play').click();
  await page.evaluate(() => sessionStorage.removeItem('wk.noHe'));

  // 7. The literacy course: not offered, and Home gets no tile for it.
  await seed(page, { course: 'ru' });
  await page.evaluate(() => { location.hash = '#/walk'; });
  await page.locator('.wk h1').waitFor();
  check(await page.locator('.wk-start').count() === 0, 'the walk is offered in the literacy course');
  check(/reading course/.test(await page.locator('.s-body').innerText()), 'no reason given in the literacy course');
  const tiles = await page.evaluate(async () => {
    const { walkDrill } = await import('./js/views/walk.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { state } = await import('./js/store.js');
    return { ru: walkDrill(COURSES.ru, state.courses.ru) === null, es: !!walkDrill(COURSES.es, { cards: { 'es01:hola|p': { reps: 1 } } }) };
  });
  check(tiles.ru && tiles.es, 'Home tile: ' + JSON.stringify(tiles));

  await browser.close();
  if (errors.length) {
    console.error('walk e2e: ' + errors.length + ' problem(s)');
    for (const e of errors) console.error(' - ' + e);
    process.exit(1);
  }
  console.log('walk e2e: all checks passed');
})().catch((e) => { console.error(e); for (const x of errors) console.error(' - ' + x); process.exit(1); });
