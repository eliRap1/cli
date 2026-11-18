// Browser check of fluency (W2-F, ROADMAP B15), with a fake recogniser, fake voices and a clock the test can
// move forward: the Fluency screen; a quick-fire round on demand (a fast right answer, a slow one rated hard,
// nothing heard and checked by the learner, the round ending after its minute) rated through the engine; a
// retelling (continuous transcript with a pause, the story's phrases marked, a round ended by its clock, an
// empty one, the summary and the self-rating); the weekly trend; quick-fire as a step of the daily session;
// and the Hebrew interface in dark mode at phone size, without a recogniser (said aloud, tapped, self-checked;
// timed rounds). Never a horizontal scroll, never "undefined" on screen.
//   BASE=http://localhost:8093/ node tests/fluency.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = () => {
  // The app's clock, moved forward by the test (window.__skew, ms) without waiting.
  const real = Date.now.bind(Date);
  window.__skew = 0;
  Date.now = () => real() + window.__skew;
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const voices = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Samantha', 'en-US']].map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, lang: u.lang }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 80); },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  // One answer (quick-fire): window.__say (a string, a function of nothing, or null: nothing heard) after
  // window.__sayDelay ms, interim first, then final, then the end; with window.__speechAt (ms), the start of
  // speech is reported then (as a phone's recogniser does before its first word).
  // Continuous (retelling): window.__script, [{ at: ms after start, text: everything said so far, final }],
  // played out; it ends only when stopped, as a phone's does while the learner talks.
  class Rec {
    start() {
      window.__recStarts = (window.__recStarts || 0) + 1;
      this.timers = [];
      if (this.continuous) {
        window.__recContinuous = (window.__recContinuous || 0) + 1;
        for (const s of window.__script || []) {
          this.timers.push(setTimeout(() => { const r = [{ transcript: s.text }]; r.isFinal = !!s.final; this.onresult && this.onresult({ results: [r] }); }, s.at));
        }
        return;
      }
      const delay = typeof window.__sayDelay === 'function' ? window.__sayDelay() : (window.__sayDelay || 150);
      if (Number.isFinite(window.__speechAt)) this.timers.push(setTimeout(() => this.onspeechstart && this.onspeechstart(), window.__speechAt));
      this.timers.push(setTimeout(() => {
        const say = typeof window.__say === 'function' ? window.__say() : window.__say;
        if (say == null) { this.onerror && this.onerror({ error: 'no-speech' }); this.onend && this.onend(); return; }
        const a = [{ transcript: say }]; a.isFinal = false;
        this.onresult && this.onresult({ results: [a] });
        this.timers.push(setTimeout(() => { const f = [{ transcript: say }]; f.isFinal = true; this.onresult && this.onresult({ results: [f] }); this.onend && this.onend(); }, 60));
      }, delay));
    }
    stop() { this.timers.forEach(clearTimeout); setTimeout(() => this.onend && this.onend(), 30); }
    abort() { this.stop(); }
  }
  window.SpeechRecognition = Rec; window.webkitSpeechRecognition = Rec;
};

// A Spanish learner with units 1–10 met a month ago, every card three weeks stable and due in six days, the
// stories finished; es03's heard again (twice in all). all: every item and drill of the course met (a daily
// plan with nothing else in it), the sound off.
async function seed(page, { ui = 'en', theme = 'light', mic = true, audio = true, all = false, minutes = 10 } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, mic, audio, all, minutes }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const now = Date.now();
    const c = COURSES.es;
    const cs = { started: now - 60 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    // (met over twenty days: past the first steps, a retelling is for this learner — five units and fourteen days
    // of practice, js/fluency.js retellOpen)
    let k = 0;
    const meet = (it) => {
      cs.intro[it.id] = now - (30 - (k++ % 20)) * DAY;
      for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 30, d: 5, due: now + 6 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
    };
    for (const u of all ? c.units : c.units.slice(0, 10)) {
      cs.units[u.id] = now - 30 * DAY;
      u.items.forEach(meet);
      if (u.story) cs.stories[u.id] = { ts: now - 20 * DAY, ok: 3, n: 3 };
    }
    if (all) {
      (c.drillItems || []).forEach(meet);
      // (and every word of the words lane, met as the lane meets them: one comprehension card — else, the units all
      // finished, the lane's next word would be the day's new item)
      for (const it of c.wordItems || []) { cs.intro[it.id] = now - 20 * DAY; cs.cards[`${it.id}|c`] = { s: 30, d: 5, due: now + 6 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 }; }
      cs.ext.reply = { cards: {}, last: now };
      cs.ext.scenes = { cards: {}, last: now };
    }
    cs.ext.listen = { cards: { es03: { s: 5, d: 5, due: now + 5 * DAY, last: now - DAY, reps: 1, lapses: 0 } }, meta: { es03: { n: 1, q: 0, ts: now - DAY, first: now - 20 * DAY } } };
    const st = { v: 1, ui, onboarded: true, course: 'es', settings: { minutes, strictAccents: false, rate: 1, voices: {}, theme, audio, mic, aiKey: '', aiModel: '' },
      courses: { es: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, theme, mic, audio, all, minutes });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const nullText = (page) => page.evaluate(() => /\b(undefined|NaN|null)\b|\{[a-z]+\}/.test(document.body.innerText));
async function sane(page, where) {
  check(!(await overflow(page)), `${where}: horizontal scroll at 390 px`);
  check(!(await nullText(page)), `${where}: "undefined", "NaN", "null" or a bare {placeholder} on screen`);
}

// The right answer of every card the test may meet: the sentence, or a question's first reply.
async function answers(page) {
  await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const c = COURSES.es;
    const out = {};
    for (const it of c.items) {
      out[`${it.id}|p`] = it.t.replace(/Dani/g, 'Dani');
      const r = (c.replies[it.id] || [])[0];
      out[`${it.id}|c`] = r ? r.t : it.t;
    }
    window.__answers = out;
    window.__cue = () => document.querySelector('.fl-cue')?.dataset.cid || '';
    window.__right = () => window.__answers[window.__cue()] || 'nada';
  });
}

// Waits for the next cue (a new one: its number differs from `prev`), returns its number and card id.
async function nextCue(page, prev = '') {
  await page.waitForFunction((p) => { const n = document.querySelector('.fl-cue') && document.querySelector('.fl-count')?.textContent; return n && n !== p; }, prev, { timeout: 8000 });
  return page.evaluate(() => ({ n: document.querySelector('.fl-count').textContent, cid: document.querySelector('.fl-cue').dataset.cid, kind: document.querySelector('.fl-cue').dataset.kind }));
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(fakes);
  await page.goto(base);
  await seed(page);
  await answers(page);

  // ── 1. The Fluency screen ──
  await page.goto(base + '#/fluency');
  await page.locator('.fl-page').waitFor();
  check(/Fluency/.test(await page.locator('h1').innerText()), 'the Fluency screen has its title');
  const startBtn = page.locator('.fl-hub').first().locator('.btn.primary');
  check(await startBtn.isEnabled(), 'quick-fire can start (solid sentences)');
  check(/\d+ sentences ready/.test(await page.locator('.fl-hub').first().innerText()), 'how many sentences are ready');
  check(await page.locator('.fl-story').count() === 1, 'one story heard twice to retell');
  check(/heard twice/.test(await page.locator('.fl-story').innerText()), 'how often it was heard');
  check(/weekly trend appears here/.test(await page.locator('.fl-page').innerText()), 'the trend: nothing yet');
  check(/right after a story heard again: it can come in the next one/.test(await page.locator('.fl-hub').nth(1).innerText()), 'a 10-minute session can add a retelling, after a story heard again');
  check(/about once a week: it can come in the next one/.test(await page.locator('.fl-hub').first().innerText()), 'and quick-fire');
  await sane(page, 'hub');
  await shot(page, 'f1-hub');

  // The Talk tab's card (the Talk tab's owner puts it in place): how much is ready, one tap to the screen.
  const talk = await page.evaluate(async () => {
    const { fluencyTalkCard } = await import('./js/views/fluency.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { courseState } = await import('./js/store.js');
    const el = fluencyTalkCard(COURSES.es, courseState('es'));
    return el ? { text: el.innerText || el.textContent, cls: el.className, btn: !!el.querySelector('button') } : null;
  });
  check(talk && /tk-card/.test(talk.cls) && talk.btn && /Quick-fire: \d+ sentences/.test(talk.text) && /1 story to retell/.test(talk.text), 'the Talk card: ' + JSON.stringify(talk));

  // ── 2. Quick-fire on demand ──
  await startBtn.click();
  await page.locator('.fl-intro').waitFor();
  check(/3 seconds/.test(await page.locator('.fl-intro').innerText()), 'the intro names the 3-second aim');
  await shot(page, 'f2-quick-intro');
  await page.evaluate(() => { window.__say = window.__right; window.__sayDelay = 150; });
  await page.locator('.s-foot .btn.primary').click();
  // cue 1: right and fast
  const c1 = await nextCue(page);
  await page.locator('.fl-res.good').waitFor({ timeout: 8000 });
  check(/Right ·/.test(await page.locator('.fl-res').innerText()), 'a fast right answer says how fast');
  await shot(page, 'f3-quick-fast');
  // cue 2: right but slow (3.4 s before the first sound)
  await page.evaluate(() => { window.__sayDelay = 3400; });
  const c2 = await nextCue(page, c1.n);
  await page.locator('.fl-res.warn').waitFor({ timeout: 10000 });
  check(/to start/.test(await page.locator('.fl-res').innerText()), 'a slow right answer says it took long to start');
  check(/counts as hard/.test(await page.locator('.fl-after').innerText()), 'and that it counts as hard');
  await shot(page, 'f4-quick-slow');
  // cue 3: nothing heard → the learner checks: not yet
  await page.evaluate(() => { window.__sayDelay = 150; window.__say = null; });
  const c3 = await nextCue(page, c2.n);
  await page.locator('.fl-check').waitFor({ timeout: 10000 });
  check(/Nothing was heard/.test(await page.locator('.fl-check').innerText()), 'nothing heard: the learner is asked');
  await shot(page, 'f5-quick-check');
  await page.locator('.s-foot .btn.bad').click();
  await page.locator('.fl-res.bad').waitFor();
  await page.evaluate(() => { window.__say = window.__right; });
  await page.locator('.s-foot .btn.primary').click();
  // then: a meaning cue misheard as other real words — wrong, unless the learner overrules it ("My answer
  // was right"); a heard question before it is answered right
  await page.evaluate(() => { window.__say = () => (document.querySelector('.fl-cue')?.dataset.kind === 'say' ? 'estoy en casa' : window.__right()); });
  let prevN = c3.n, c4 = null, extra = 0;
  for (let i = 0; i < 3 && !c4; i++) {
    const c = await nextCue(page, prevN);
    prevN = c.n;
    if (c.kind === 'ask') { await page.locator('.fl-res.good').waitFor({ timeout: 8000 }); extra++; continue; }
    await page.locator('.fl-res.bad').waitFor({ timeout: 8000 });
    check(await page.locator('.fl-overrule').count() === 1, 'a heard answer in real words that is not the sentence: "My answer was right"');
    await shot(page, 'f5b-quick-wrong');
    await page.locator('.fl-overrule').click();
    c4 = c;
  }
  check(!!c4, 'a meaning cue came up');
  // one more right one; then the minute is over
  await page.evaluate(() => { window.__say = window.__right; });
  await nextCue(page, prevN);
  await page.locator('.fl-res.good').waitFor({ timeout: 8000 });
  await page.evaluate(() => { window.__skew += 61000; });
  await page.locator('.fl-sum').waitFor({ timeout: 8000 });
  const sum = await page.locator('.fl-sum').innerText();
  check(new RegExp(`${4 + extra} of ${5 + extra} right`).test(sum), `summary: ${4 + extra} of ${5 + extra} right — ` + sum.slice(0, 120));
  check(/started within 3 seconds/.test(sum) && /median start/.test(sum), 'summary: started within 3 s, median start');
  check(await page.locator('.fl-sum .fl-list li').count() === 3, 'three to work on: the slow one, the missed one, the self-checked one');
  await sane(page, 'quick summary');
  await shot(page, 'f6-quick-summary');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-page').waitFor();
  let st = await stored(page);
  let cs = st.courses.es;
  const q = cs.ext.fluency?.quick || [];
  check(q.length === 1 && q[0].n === 5 + extra && q[0].ok === 4 + extra && q[0].lat.length === 4 + extra, 'the round is logged: ' + JSON.stringify(q));
  const rated = (id) => st.log.filter((l) => l[2] === id).map((l) => l[4]);
  check(rated(c1.cid).join() === '3', `fast → rated 3 (${rated(c1.cid)})`);
  check(rated(c2.cid).join() === '2', `slow → rated 2 (${rated(c2.cid)})`);
  check(rated(c3.cid).join() === '1', `not yet → rated 1 (${rated(c3.cid)})`);
  check(c4 && rated(c4.cid).length === 1 && rated(c4.cid)[0] >= 2, `overruled → rated as right, once (${c4 && rated(c4.cid)})`);
  check(c4 && cs.ext.lat?.[c4.cid] === undefined, 'a self-checked start is not kept as the engine\'s latency');
  check(cs.cards[c1.cid].reps === 5 && cs.cards[c2.cid].reps === 5, 'the cards were reviewed');
  check(cs.ext.lat?.[c2.cid] >= 3000, 'the slow start is kept as the engine keeps it: ' + cs.ext.lat?.[c2.cid]);
  check(cs.cards[c2.cid].due < cs.cards[c1.cid].due + DAY * 30, 'a hard review is scheduled');
  check(/Last round/.test(await page.locator('.fl-hub').first().innerText()), 'the hub shows the last round');
  check(/about once a week: next from (\w+ \d{1,2}|\d{1,2} \w+)\./.test(await page.locator('.fl-hub').first().innerText()), 'and the day the daily session may offer it again, with its date: ' + await page.locator('.fl-hub').first().innerText());
  check(await page.locator('.fl-trend tbody tr').count() === 1, 'the trend has this week');
  await sane(page, 'hub after quick-fire');

  // ── 2b. The start of speech; Enter on a check screen; leaving halfway ──
  // A phone reports the start of speech before its first word: began at 2.6 s, first word written at 3.4 s →
  // within the aim. A noise at 0.4 s and the first word at 3.4 s → slow. Then nothing heard: Enter on the
  // "Did you say this?" screen rates nothing (the verdict is a tap). Then X: the round so far is logged.
  await page.locator('.fl-hub').first().locator('.btn.primary').click();
  await page.locator('.fl-intro').waitFor();
  await page.evaluate(() => { window.__say = window.__right; window.__sayDelay = 3400; window.__speechAt = 2600; });
  await page.locator('.s-foot .btn.primary').click();
  const s1 = await nextCue(page);
  await page.locator('.fl-res').waitFor({ timeout: 10000 });
  check(await page.locator('.fl-res.good').count() === 1, 'speech began at 2.6 s, its first word at 3.4 s: within 3 s — ' + await page.locator('.fl-res').innerText());
  check(/about/.test(await page.locator('.fl-res').innerText()), 'the start is said as approximate');
  await page.evaluate(() => { window.__speechAt = 400; });
  const s2 = await nextCue(page, s1.n);
  await page.locator('.fl-res').waitFor({ timeout: 10000 });
  check(await page.locator('.fl-res.warn').count() === 1, 'a noise at 0.4 s does not make a 3.4 s answer fast');
  await page.evaluate(() => { window.__speechAt = null; window.__say = null; window.__sayDelay = 150; });
  await page.locator('.s-foot .btn.primary').click();
  const s3 = await nextCue(page, s2.n);
  await page.locator('.fl-check').waitFor({ timeout: 10000 });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  check(await page.locator('.fl-check').count() === 1 && await page.locator('.fl-res').count() === 0, 'Enter on "Did you say this?" does nothing');
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.fl-page').waitFor();
  st = await stored(page);
  cs = st.courses.es;
  const left = (cs.ext.fluency?.quick || [])[1];
  check((cs.ext.fluency?.quick || []).length === 2 && left && left.n === 2 && left.ok === 2 && left.fast === 1, 'a round left halfway is logged with what was answered: ' + JSON.stringify(cs.ext.fluency?.quick));
  check(rated(s1.cid).join() === '3' && rated(s2.cid).join() === '2', `the start of speech decides: ${rated(s1.cid)} / ${rated(s2.cid)}`);
  check(rated(s3.cid).length === 0, 'the unchecked cue is not rated: ' + rated(s3.cid));
  check(cs.ext.lat?.[s1.cid] < 3000 && cs.ext.lat?.[s2.cid] >= 3000, 'the engine keeps the same starts: ' + cs.ext.lat?.[s1.cid] + ' / ' + cs.ext.lat?.[s2.cid]);
  await sane(page, 'hub after a round left halfway');

  // ── 3. A retelling ──
  await page.locator('.fl-story .btn').click();
  await page.locator('.fl-intro').waitFor();
  check(await page.locator('.fl-plan li').count() === 3, 'three rounds');
  check(/60/.test(await page.locator('.fl-plan').innerText()) && /30/.test(await page.locator('.fl-plan').innerText()), '60 … 30 seconds');
  await shot(page, 'f7-retell-intro');
  // round 1: said with a pause of 1.6 s, phrases of the story in it; ended with Done
  await page.evaluate(() => {
    window.__script = [
      { at: 200, text: 'hola' },
      { at: 500, text: 'hola cómo estás' },
      { at: 2100, text: 'hola cómo estás estoy en casa' },
      { at: 2400, text: 'hola cómo estás estoy en casa y tú', final: true },
    ];
  });
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-round').waitFor();
  check((await page.locator('.fl-clock').innerText()).trim() === '60', 'round 1 counts down from 60');
  await page.locator('.fl-hit').first().waitFor({ timeout: 5000 });
  check(await page.evaluate(() => window.__recContinuous >= 1), 'continuous recognition');
  await page.waitForTimeout(2700);
  await shot(page, 'f8-retell-round');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-between').waitFor();
  const r1 = await page.locator('.fl-between').innerText();
  check(/words a minute/.test(r1) && /pauses over 1 s/.test(r1) && /phrases from the story/.test(r1), 'round 1 measures: ' + r1.slice(0, 160));
  const stats = await page.locator('.fl-between .fl-stat-v').allInnerTexts();
  check(Number(stats[0]) > 0 && Number(stats[1]) >= 1 && Number(stats[2]) >= 2, 'words a minute > 0, a pause, two phrases: ' + stats.join(' '));
  await shot(page, 'f9-retell-between');
  // round 2: its clock runs out by itself
  await page.evaluate(() => { window.__script = [{ at: 300, text: 'estoy en casa' }, { at: 600, text: 'estoy en casa estoy muy cansado', final: true }]; });
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-round').waitFor();
  check((await page.locator('.fl-clock').innerText()).trim() === '45', 'round 2 counts down from 45');
  await page.waitForTimeout(900);
  await page.evaluate(() => { window.__skew += 46000; });
  await page.locator('.fl-between').waitFor({ timeout: 5000 });
  // round 3: nothing said
  await page.evaluate(() => { window.__script = []; });
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-round').waitFor();
  check((await page.locator('.fl-clock').innerText()).trim() === '30', 'round 3 counts down from 30');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-between').waitFor();
  check(/Nothing was heard/.test(await page.locator('.fl-between h2').innerText()), 'an empty round says so');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-sum').waitFor();
  check(await page.locator('.fl-sum tbody tr').count() === 3, 'the summary has the three rounds');
  check(await page.locator('.fl-chips li').count() >= 2, 'the phrases used are listed');
  check(await page.locator('.fl-rate .btn').count() === 3, 'self-rating');
  await sane(page, 'retell summary');
  await shot(page, 'f10-retell-summary');
  await page.locator('.fl-rate .btn').nth(1).click();
  await page.locator('.fl-page').waitFor();
  st = await stored(page);
  cs = st.courses.es;
  const rt = cs.ext.fluency?.retell || [];
  check(rt.length === 1 && rt[0].id === 'es03' && rt[0].self === 2 && rt[0].rounds.length === 3, 'the retelling is logged: ' + JSON.stringify(rt));
  check(rt[0]?.rounds[0].wpm > 0 && rt[0].rounds[0].pauses >= 1 && rt[0].rounds[0].chunks >= 2, 'round 1 measures stored');
  check(rt[0]?.rounds[1].ms >= 44000 && rt[0].rounds[1].ms <= 45000, 'round 2 ran its 45 s: ' + rt[0]?.rounds[1].ms);
  check(rt[0]?.rounds[2].words === 0, 'round 3: no words');
  const kinds = Object.values(st.days).map((d) => d.kinds?.es?.['speak-open'] || 0).reduce((a, b) => a + b, 0);
  check(kinds > 0, 'retelling time is booked as open speaking');
  check(/words a minute/.test(await page.locator('.fl-trend').innerText()) || await page.locator('.fl-trend td').count() >= 3, 'the trend shows the week');
  check(!/–$/.test((await page.locator('.fl-trend tbody tr td').last().innerText()).trim()), 'words a minute in the trend');
  await shot(page, 'f11-hub-trend');
  // a retelling left after its first round keeps that round's measures, not rated
  await page.locator('.fl-story .btn').click();
  await page.locator('.fl-intro').waitFor();
  await page.evaluate(() => { window.__script = [{ at: 200, text: 'hola cómo estás' }, { at: 500, text: 'hola cómo estás estoy en casa', final: true }]; });
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-hit').first().waitFor({ timeout: 5000 });
  await page.waitForTimeout(700);
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-between').waitFor();
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.fl-page').waitFor();
  st = await stored(page);
  const rt2 = st.courses.es.ext.fluency?.retell || [];
  check(rt2.length === 2 && rt2[1].self === 0 && rt2[1].rounds.length === 1 && rt2[1].rounds[0].words === 6, 'a retelling left after round 1 is logged, not rated: ' + JSON.stringify(rt2[1]));

  // ── 3b. The retelling as a session step: only right after the story was heard again today ──
  const stepRuns = await page.evaluate(async () => {
    const { stepView } = await import('./js/registry.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { state, courseState } = await import('./js/store.js');
    const course = COURSES.es, cs = courseState('es');
    const view = stepView('retell');
    const run = () => new Promise((resolve) => {
      const body = document.createElement('div'), foot = document.createElement('div');
      document.body.append(body, foot);
      let done = null;
      const ctl = view({ step: { kind: 'retell', id: 'es03' }, course, cs, ui: state.ui, body, foot, setEnter() {}, audio: () => true, mic: () => true, done: (r) => { done = r; } });
      setTimeout(() => { const drawn = !!body.querySelector('.fl-intro'); ctl?.stop?.(); body.remove(); foot.remove(); resolve({ drawn, done: !!done }); }, 50);
    });
    cs.ext.listen.meta.es03.ts = Date.now() - 2 * 86400000;
    const before = await run();
    cs.ext.listen.meta.es03.ts = Date.now();
    const after = await run();
    return { before, after };
  });
  check(stepRuns.before.done && !stepRuns.before.drawn, 'a retelling step whose story was not heard today is passed over: ' + JSON.stringify(stepRuns.before));
  check(stepRuns.after.drawn && !stepRuns.after.done, 'right after the story was heard again, the retelling is drawn: ' + JSON.stringify(stepRuns.after));

  // ── 4. Quick-fire as a step of the daily session (everything else done; the sound off) ──
  await seed(page, { all: true, audio: false });
  await answers(page);
  await page.evaluate(() => { window.__say = window.__right; window.__sayDelay = 150; });
  await page.goto(base + '#/session');
  await page.locator('.fl-intro').waitFor({ timeout: 8000 });
  check(await page.locator('.s-foot .fl-skip').count() === 1, 'in a session the step can be put off ("Not now")');
  await shot(page, 'f12-session-quick');
  await page.locator('.s-foot .btn.primary').click();
  let prev = '';
  for (let i = 0; i < 3; i++) {
    const c = await nextCue(page, prev);
    prev = c.n;
    check(c.kind === 'say', 'with the sound off, meanings only');
    await page.locator('.fl-res.good').waitFor({ timeout: 8000 });
  }
  await page.evaluate(() => { window.__skew += 61000; });
  await page.locator('.fl-sum').waitFor({ timeout: 8000 });
  check(/Continue/.test(await page.locator('.s-foot .btn.primary').innerText()), 'in a session: Continue');
  await page.locator('.s-foot .btn.primary').click();
  await page.waitForTimeout(300);
  st = await stored(page);
  check((st.courses.es.ext.fluency?.quick || []).length === 1, 'the session\'s round is logged');
  check(st.log.filter((l) => l[3] === 'speak').length >= 3, 'its answers are in the attempt log');
  await page.locator('.s-top .icon-btn').first().click();
  // "Not now": passed over, nothing logged, not offered again today
  await seed(page, { all: true, audio: false });
  await page.goto(base + '#/session');
  await page.locator('.fl-intro').waitFor({ timeout: 8000 });
  await page.locator('.s-foot .fl-skip').click();
  await page.waitForFunction(() => !document.querySelector('.fl-intro'), null, { timeout: 5000 });
  st = await stored(page);
  check(!(st.courses.es.ext.fluency?.quick || []).length && st.courses.es.ext.fluency?.skip > 0, '"Not now" logs no round and notes the day');
  await page.locator('.s-top .icon-btn').first().click();
  await page.goto(base + '#/session');
  await page.locator('.s-body > *').first().waitFor();
  await page.waitForTimeout(300);
  check(!(await page.locator('.fl-intro').count()), 'not offered again the same day');
  await page.locator('.s-top .icon-btn').first().click();
  // A session closed halfway through the round (the X after one answer): that answer stays rated, the round so
  // far is logged, and the plan does not offer quick-fire again that day.
  await seed(page, { all: true, audio: false });
  await answers(page);
  await page.evaluate(() => { window.__say = window.__right; window.__sayDelay = 150; });
  await page.goto(base + '#/session');
  await page.locator('.fl-intro').waitFor({ timeout: 8000 });
  await page.locator('.s-foot .btn.primary').click();
  const half1 = await nextCue(page);
  await page.locator('.fl-res.good').waitFor({ timeout: 8000 });
  await page.locator('.s-top .icon-btn').first().click();
  await page.waitForTimeout(300);
  st = await stored(page);
  const half = st.courses.es.ext.fluency?.quick || [];
  check(half.length === 1 && half[0].n === 1 && half[0].ok === 1, 'a session closed mid-round logs the round so far: ' + JSON.stringify(half));
  check(st.log.filter((l) => l[2] === half1.cid).map((l) => l[4]).join() === '3', 'and its answer stays rated once: ' + JSON.stringify(st.log));
  await page.goto(base + '#/session');
  await page.locator('.s-body > *').first().waitFor();
  await page.waitForTimeout(300);
  check(!(await page.locator('.fl-intro').count()), 'a round left halfway is not offered again the same day');
  await page.locator('.s-top .icon-btn').first().click();

  // ── 5. Hebrew, dark, no recogniser: tapped and self-checked; timed rounds ──
  await seed(page, { ui: 'he', theme: 'dark', mic: false, minutes: 5 });
  await page.goto(base + '#/fluency');
  await page.locator('.fl-page').waitFor();
  check(/אין לזה מקום/.test(await page.locator('.fl-hub').nth(1).innerText()), 'a 5-minute session has no room for a retelling, said plainly');
  check(/בערך פעם בשבוע/.test(await page.locator('.fl-hub').first().innerText()), 'quick-fire fits in 5 minutes');
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'Hebrew is right to left');
  check(/שטף דיבור/.test(await page.locator('h1').innerText()), 'Hebrew title');
  await sane(page, 'he hub');
  await shot(page, 'f13-he-hub');
  await page.locator('.fl-hub').first().locator('.btn.primary').click();
  await page.locator('.fl-intro').waitFor();
  check(/הקישו/.test(await page.locator('.fl-intro').innerText()), 'without the microphone: tap as you start');
  await page.locator('.s-foot .btn.primary').click();
  prev = '';
  for (let i = 0; i < 2; i++) {
    const c = await nextCue(page, prev);
    prev = c.n;
    await page.locator('.fl-tap:not([disabled])').waitFor();
    if (i === 0) {
      await shot(page, 'f14-he-cue');
      await page.locator('.fl-tap').click();
      await page.locator('.fl-check').waitFor();
    } else {
      // Enter starts the clock as the tap does, but on the check screen it never stands for "I said it"
      await page.keyboard.press('Enter');
      await page.locator('.fl-check').waitFor();
      await page.waitForTimeout(150);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      check(await page.locator('.fl-check').count() === 1 && !(await page.locator('.fl-after').count()), 'tap mode: a second Enter rates nothing');
    }
    await page.locator('.s-foot .btn.good').click();
    await page.locator('.fl-after').waitFor();
  }
  await page.evaluate(() => { window.__skew += 61000; });
  await page.locator('.fl-sum').waitFor({ timeout: 8000 });
  check(/2 מתוך 2/.test(await page.locator('.fl-sum h2').innerText()), 'Hebrew summary');
  await sane(page, 'he quick summary');
  await shot(page, 'f15-he-quick-summary');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-page').waitFor();
  st = await stored(page);
  check(st.log.length === 2 && st.log.every((l) => l[4] === 3), 'tapped within 3 s and right: rated 3 (self-checked) ' + JSON.stringify(st.log));
  // a retelling without a recogniser: timed rounds, no counts
  await page.locator('.fl-story .btn').click();
  await page.locator('.fl-intro').waitFor();
  check(/המיקרופון כבוי בהגדרות/.test(await page.locator('.fl-intro').innerText()), 'no counts with the microphone off, and why');
  for (let k = 0; k < 3; k++) {
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.fl-round').waitFor();
    if (k === 0) { await sane(page, 'he round'); await shot(page, 'f16-he-round'); }
    await page.evaluate(() => { window.__skew += 8000; });
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.fl-between').waitFor();
  }
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fl-sum').waitFor();
  check(await page.locator('.fl-sum thead th').count() === 2, 'without counts: round and time only');
  await sane(page, 'he retell summary');
  await shot(page, 'f17-he-retell-summary');
  await page.locator('.fl-rate .btn.good').click();
  await page.locator('.fl-page').waitFor();
  st = await stored(page);
  const he = st.courses.es.ext.fluency?.retell || [];
  check(he.length === 1 && he[0].rounds.every((r) => r.words === null && r.ms >= 8000), 'timed rounds stored without words: ' + JSON.stringify(he));
  await sane(page, 'he hub after');
  check(/הפעם הבאה החל מ־\d{1,2} \S+/.test(await page.locator('.fl-hub').first().innerText()), 'Hebrew: the next day the daily session may offer it, with its date');
  await shot(page, 'f18-he-hub-after');

  // ── 5b. A damaged backup (a time no date can show) does not stop the screen ──
  await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('daber.v1')); st.courses.es.ext.fluency = { quick: [{ ts: 9e15, n: 5, ok: 4, fast: 3, lat: [1200] }], retell: [], skip: 1e300 }; localStorage.setItem('daber.v1', JSON.stringify(st)); });
  await page.reload();
  await page.goto(base + '#/fluency');
  await page.locator('.fl-page .fl-hub').first().waitFor();
  check(/בערך פעם בשבוע: זה יכול להופיע/.test(await page.locator('.fl-hub').first().innerText()), 'the unreadable round and "Not now" are dropped: quick-fire can come again');
  await sane(page, 'he hub after a damaged backup');

  // ── 6. The reading course: no speaking drills, said plainly ──
  await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('daber.v1')); st.course = 'ru'; st.courses.ru = { started: Date.now(), profile: { listen: 2, read: 0, speak: 2, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, ext: {} }; localStorage.setItem('daber.v1', JSON.stringify(st)); });
  await page.reload();
  await page.goto(base + '#/fluency');
  await page.locator('.fl-page').waitFor();
  check(await page.locator('.fl-hub').count() === 0 && /קריאה וכתיבה/.test(await page.locator('.fl-page').innerText()), 'the reading course says why there is nothing here');
  check(await page.evaluate(async () => (await import('./js/views/fluency.js')).fluencyTalkCard((await (await import('./js/courses.js')).loadAll()).COURSES.ru, { ext: {}, cards: {}, intro: {} }) === null), 'no Talk card in the reading course');
  await sane(page, 'ru hub');

  await browser.close();
  if (errors.length) {
    console.error('FAIL\n' + [...new Set(errors)].join('\n'));
    process.exit(1);
  }
  console.log('fluency e2e: ok');
})().catch((e) => { console.error(e); process.exit(1); });
