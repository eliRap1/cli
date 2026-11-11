// Browser check of connected listening (W1-L, ROADMAP B1), with a fake device voice set (three Spanish
// voices): the listen screen and its tab, a story heard again (one voice per speaker, gist questions, the
// answer lines marked after a miss, the card rescheduled), the re-listen step inside a session (time booked
// as listening), a library text from a fixture (heard, questions, read along with tap-to-gloss, then
// scheduled), playing everything in a row, the Hebrew interface and dark mode.
//   BASE=http://localhost:8093/ node tests/listen.e2e.cjs [screenshot-folder]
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
  const voices = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Paulina', 'es-MX'], ['Anna', 'de-DE'], ['Samantha', 'en-US']]
    .map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, voice: u.voice ? u.voice.name : '', rate: u.rate, pitch: u.pitch }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 60); },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
};

// A learner of Spanish with units 1–5 learned three weeks ago, nothing due, and the conversations of units
// 1–4 heard five days ago (so their listen cards are due), unit 5's not yet.
async function seed(page, { ui = 'en', newToday = 99 } = {}) {
  await page.evaluate(async ({ DAY, ui, newToday }) => {
    const { COURSES } = await import('./js/courses.js');
    const { dayKey } = await import('./js/srs.js');
    const now = Date.now();
    const c = COURSES.es;
    const cs = { started: now - 30 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    for (const u of c.units.slice(0, 5)) {
      cs.units[u.id] = now - 21 * DAY;
      for (const it of u.items) {
        cs.intro[it.id] = now - 21 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
    }
    for (const u of ['es01', 'es02', 'es03', 'es04']) cs.stories[u] = { ts: now - 5 * DAY, ok: 3, n: 3 };
    const st = { v: 1, ui, onboarded: true, course: 'es', settings: { minutes: 5, strictAccents: false, rate: 1, voices: {}, theme: 'light', audio: true, mic: false, aiKey: '', aiModel: '' },
      courses: { es: cs }, days: { [dayKey(now)]: { ms: 0, n: 0, ok: 0, new: newToday, newBy: { es: newToday }, by: {} } }, log: [], milestones: {}, plan: null, backupAt: now };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, newToday });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);

// Answers the gist questions on screen: the first one wrong (when `miss`), the rest right.
async function answerQuestions(page, { miss = false } = {}) {
  for (let i = 0; i < 4; i++) {
    const grid = page.locator('.choices');
    if (!(await grid.count())) break;
    const right = await page.evaluate(async () => {
      // The right option, read from the course data by the question shown.
      const { COURSES } = await import('./js/courses.js');
      const qText = document.querySelector('.prompt .meaning')?.textContent;
      for (const src of [...COURSES.es.units.map((u) => u.story).filter(Boolean), ...COURSES.es.library]) {
        for (const q of src.questions || []) if (q.q.en === qText || q.q.he === qText) return q.answer;
      }
      return 0;
    });
    const k = miss && i === 0 ? (right + 1) % 3 : right;
    await page.locator('.choice').nth(k).click();
    await page.locator('.s-foot .btn.primary:not([disabled])').click();
  }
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

  // 1. The listen screen: a tab of its own, its title, every open story with coverage and when it was heard.
  check(await page.locator('#nav a[href="#/listen"]').count() === 1, 'no Listen tab');
  await page.locator('#nav a[href="#/listen"]').click();
  await page.locator('.ls-page h1').waitFor();
  check(await page.title() === 'Listen · Daber', 'listen screen title: ' + await page.title());
  check(await page.evaluate(() => document.activeElement?.tagName) === 'H1', 'the listen screen does not start at its heading');
  const items = await page.locator('.ls-item').count();
  check(items === 5, `listen screen lists ${items} stories (5 units learned)`);
  const meta = await page.locator('.ls-item').first().innerText();
  check(/\d+% known words/.test(meta) && /Last heard 5 days ago/.test(meta) && /Ready to hear again/.test(meta), 'listen entry meta: ' + meta.replace(/\n/g, ' | '));
  check(/Not heard yet/.test(await page.locator('.ls-item').nth(4).innerText()), 'unit 5\'s conversation should be "not heard yet"');
  check(await page.locator('.ls-allbtn').count() === 1, 'no "Play all in a row"');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'listen screen scrolls sideways');
  await shot(page, 'l1-screen');

  // 2. A story heard again from the screen: audio only, a voice per speaker, two gist questions, the answer
  // lines marked after a miss, rescheduled.
  await page.evaluate(() => { window.__spoken = []; });
  await page.locator('.ls-item').first().getByRole('button', { name: /^Play/ }).click();
  await page.locator('.ls-card .story-dots').first().waitFor();
  check(await page.title() === 'Listen · Daber', 'player title');
  check(!(await page.locator('.ls-card .tl').count()), 'the text is shown before the questions');
  await page.locator('.s-foot .btn.primary:not([disabled])').waitFor({ timeout: 8000 });
  const heard = await page.evaluate(async () => {
    const { COURSES } = await import('./js/courses.js');
    const lines = COURSES.es.unitById.es01.story.lines;
    return { lines: lines.map((l) => [l.who, l.t]), spoken: window.__spoken };
  });
  const byWho = {};
  for (const [who, text] of heard.lines) { const u = heard.spoken.find((s) => s.text === text); if (u) (byWho[who] ||= new Set()).add(u.voice); }
  const speakers = Object.keys(byWho);
  check(speakers.length >= 2 && new Set(speakers.map((w) => [...byWho[w]][0])).size === speakers.length, 'speakers do not get different voices: ' + JSON.stringify(Object.fromEntries(speakers.map((w) => [w, [...byWho[w]]]))));
  check(speakers.every((w) => byWho[w].size === 1), 'a speaker changes voice inside the conversation');
  await shot(page, 'l2-hear');
  await page.locator('.s-foot .btn.primary').click();
  check(await page.locator('.prompt .label').innerText() === 'Question 1 of 2', 'not two gist questions');
  await answerQuestions(page, { miss: true });
  await page.locator('.story-score').waitFor();
  check(/1 of 2/.test(await page.locator('.story-score').innerText()), 'score after one miss');
  check(await page.locator('.story-row.missed').count() >= 1, 'the answer line is not marked after a miss');
  check(await page.locator('.ls-next').count() === 1, 'no "next time" line');
  await shot(page, 'l3-result');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.ls-page h1').waitFor();
  let st = await stored(page);
  const card = st.courses.es.ext.listen.cards.es01;
  check(card && card.reps === 1, 'es01 was not rated: ' + JSON.stringify(card));
  check(card && card.due - Date.now() >= DAY && card.due - Date.now() <= 3 * DAY, 'one wrong answer: due in about 2 days');
  check(st.courses.es.ext.listen.meta.es01.n === 1, 'times heard not counted');
  const kinds = Object.values(st.days).map((d) => d.kinds?.es?.listen || 0).reduce((a, b) => a + b, 0);
  check(kinds > 0, 'listening time from the screen not booked as listen');
  check(/Ready to hear again/.test(await page.locator('.ls-item').first().innerText()) === false, 'es01 still shown as due');

  // 3. A session: nothing else is due and today's new items are used up, so the day's re-listens are its
  // steps; its time is booked as listening. (Unit 5's conversation is heard first: a day with a new story
  // has no re-listen.)
  await page.evaluate((DAY) => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.courses.es.stories.es05 = { ts: Date.now() - 5 * DAY, ok: 3, n: 3 }; localStorage.setItem('daber.v1', JSON.stringify(s)); }, DAY);
  await page.reload();
  await page.locator('.ls-page h1').waitFor();
  await page.evaluate(() => { location.hash = '#/session'; });
  await page.locator('.ls-card').waitFor();
  check(/Heard again/.test(await page.locator('.ls-card .eyebrow').textContent()), 'session step eyebrow');
  await page.locator('.s-foot .btn.primary:not([disabled])').waitFor({ timeout: 8000 });
  await page.locator('.s-foot .btn.primary').click();
  await answerQuestions(page);
  await page.locator('.story-score').waitFor();
  check(/2 of 2/.test(await page.locator('.story-score').innerText()), 'all right in the session');
  check(await page.locator('.story-row.missed').count() === 0, 'no lines marked when all is right');
  await page.getByRole('button', { name: 'Show the text' }).click();
  check(await page.locator('.ls-card .story-row .tl').count() > 0, 'the text cannot be shown after all right');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.s-body > *').first().waitFor();
  st = await stored(page);
  const sessionListen = Object.values(st.days).map((d) => d.kinds?.es?.listen || 0).reduce((a, b) => a + b, 0);
  check(sessionListen > kinds, 'the session step\'s time is not booked as listening');
  const rated = Object.values(st.courses.es.ext.listen.cards).filter((c) => c.reps >= 1).length;
  check(rated >= 2, 'the session re-listen was not rated');
  await page.evaluate(() => { location.hash = '#/'; });
  await page.locator('.hero').waitFor();

  // 4. A library text (fixture: the library files are empty today): opens at ≥95% known words, heard with
  // no text, questions, then heard while read with tap-to-gloss, then on the schedule.
  await page.evaluate(async () => {
    const { COURSES } = await import('./js/courses.js');
    const known = COURSES.es.units.slice(0, 3).flatMap((u) => u.items).filter((i) => i.k !== 'l').map((i) => i.t);
    COURSES.es.library.push({
      id: 'esL901', after: 'es03', level: 1, kind: 'voicemail', title: { en: 'A voicemail', he: 'הודעה קולית' },
      lines: [{ who: 'Marta', t: known.slice(0, 6).join(' '), en: 'One', he: 'אחת' }, { who: 'Marta', t: known.slice(6, 12).join(' '), en: 'Two', he: 'שתיים' }],
      gloss: { [known[0].replace(/[^\p{L} ]/gu, '').split(' ')[0].toLowerCase()]: { en: 'GLOSS-EN', he: 'GLOSS-HE' } },
      questions: [
        { q: { en: 'Who calls?', he: 'מי מתקשרת?' }, options: [{ en: 'Marta', he: 'מרתה' }, { en: 'Luis', he: 'לואיס' }, { en: 'Ana', he: 'אנה' }], answer: 0, lines: [0] },
        { q: { en: 'Is it a message?', he: 'זו הודעה?' }, options: [{ en: 'Yes', he: 'כן' }, { en: 'No', he: 'לא' }, { en: 'Maybe', he: 'אולי' }], answer: 0, lines: [1] },
      ],
    });
  });
  await page.evaluate(() => { location.hash = '#/listen'; });
  await page.locator('.ls-page h1').waitFor();
  const textItem = page.locator('.ls-item', { hasText: 'A voicemail' });
  check(await textItem.count() === 1, 'the library text is not listed');
  check(/Voicemail · after unit 3/.test(await textItem.innerText()), 'library text label');
  await textItem.getByRole('button', { name: /^Start/ }).click();
  await page.locator('.ls-card .story-dots').first().waitFor();
  check(/New text/.test(await page.locator('.ls-card .eyebrow').textContent()), 'text eyebrow');
  await page.locator('.s-foot .btn.primary:not([disabled])').waitFor({ timeout: 8000 });
  await page.locator('.s-foot .btn.primary').click();
  await answerQuestions(page);
  await page.locator('.ls-line').first().waitFor();
  await shot(page, 'l4-along');
  check(await page.locator('.ls-word').count() >= 1, 'no glossed word to tap');
  await page.locator('.ls-word').first().click();
  check(/GLOSS-EN/.test(await page.locator('.ls-gloss').innerText()), 'tap-to-gloss shows nothing');
  check(await page.locator('.ls-tr:not([hidden])').count() === 0, 'translation shown before asked');
  await page.getByRole('button', { name: 'Show translation' }).click();
  check(await page.locator('.ls-tr:not([hidden])').count() === 2, 'translation toggle');
  await page.waitForTimeout(400);
  check(await page.evaluate(() => window.__spoken.some((s) => s.rate >= 1)), 'the text is not heard while read');
  await page.getByRole('button', { name: /Once more, faster/ }).click();
  await page.waitForTimeout(200);
  check(await page.evaluate(() => window.__spoken.slice(-1)[0]?.rate) === 1.15, 'once more is not at 1.15×');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.ls-page h1').waitFor();
  st = await stored(page);
  const tcard = st.courses.es.ext.listen.cards.esL901;
  check(tcard && tcard.due > Date.now() + DAY && tcard.due < Date.now() + 3 * DAY, 'the text is not scheduled two days on: ' + JSON.stringify(tcard));

  // 5. Read along from the screen (nothing rated), and everything in a row.
  await page.locator('.ls-item').first().getByRole('button', { name: /^Text/ }).click();
  await page.locator('.ls-line').first().waitFor();
  check(await page.locator('.choices').count() === 0, 'read view asks questions');
  await page.locator('.s-top .icon-btn').click();
  await page.locator('.ls-page h1').waitFor();
  await page.evaluate(() => { window.__spoken = []; });
  await page.locator('.ls-allbtn').click();
  await page.locator('.ls-now h2').waitFor();
  await page.waitForTimeout(700);
  check(/Playing all · 1 of/.test(await page.locator('.ls-now').textContent()), 'play all status');
  check(await page.evaluate(() => window.__spoken.length) >= 2, 'play all is silent');
  await page.locator('.ls-all .icon-btn.big').click();
  check(await page.locator('.ls-all .icon-btn.big').getAttribute('aria-label') === 'Play', 'pause does not toggle');
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.waitForTimeout(300);
  check(/2 of/.test(await page.locator('.ls-now').textContent()), 'skip does not move on');
  await shot(page, 'l5-all');
  await page.locator('.s-top .icon-btn').click();
  await page.locator('.ls-page h1').waitFor();
  st = await stored(page);
  check(Object.values(st.days).some((d) => d.kinds?.es?.['listen-extra'] > 0), 'play-all time not booked as extra listening');

  // 5b. For the session (W1-E): a solid item's listening review in another voice, faster, labelled by region;
  // anything not solid keeps the learner's voice (null).
  const rv = await page.evaluate(async () => {
    const { listenReview } = await import('./js/views/listen.js');
    const { COURSES } = await import('./js/courses.js');
    const it = COURSES.es.items.find((i) => i.k !== 'l');
    window.__spoken = [];
    const fresh = listenReview(it, COURSES.es, { s: 3, d: 5, due: 0, last: 0, reps: 2, lapses: 0 });
    const out = [];
    for (let i = 0; i < 2; i++) {
      const solid = listenReview(it, COURSES.es, { s: 40, d: 5, due: 0, last: 0, reps: 5, lapses: 0 });
      solid.play();
      await new Promise((r) => setTimeout(r, 120));
      out.push({ label: solid.label.textContent, spoken: window.__spoken.slice(-1)[0] });
    }
    return { fresh, out };
  });
  check(rv.fresh === null, 'an item that is not solid gets another voice');
  for (const r of rv.out) {
    check(/^Voice from (Spain|Mexico) · 1\.(15|2|25)×$/.test(r.label), 'review voice label: ' + r.label);
    check(r.spoken && r.spoken.voice !== 'Lucia' && r.spoken.rate >= 1.15 && r.spoken.rate <= 1.25, 'review voice: ' + JSON.stringify(r.spoken));
  }
  check(rv.out[0].spoken?.voice !== rv.out[1].spoken?.voice, 'the review voice does not rotate');

  // 6. Hebrew interface (right to left) and dark mode: no sideways scrolling, target language left to right.
  await seed(page, { ui: 'he' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.settings.theme = 'auto'; localStorage.setItem('daber.v1', JSON.stringify(s)); });
  await page.reload();
  await page.evaluate(() => { location.hash = '#/listen'; });
  await page.locator('.ls-page h1').waitFor();
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'Hebrew is not right to left');
  check(await page.title() === 'הקשבה · Daber', 'Hebrew title: ' + await page.title());
  check(/מילים מוכרות/.test(await page.locator('.ls-item').first().innerText()), 'Hebrew entry text');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Hebrew listen screen scrolls sideways');
  const [bg, ink] = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('.ls-item')); return [s.backgroundColor, s.color]; });
  check(bg !== 'rgb(255, 254, 251)' && bg !== ink, 'dark mode: the list keeps a light card: ' + bg);
  await shot(page, 'l6-he-dark');
  await page.locator('.ls-item').first().getByRole('button', { name: /^השמעה/ }).click();
  await page.locator('.s-foot .btn.primary:not([disabled])').waitFor({ timeout: 8000 });
  await page.locator('.s-foot .btn.primary').click();
  await answerQuestions(page, { miss: true });
  await page.locator('.story-score').waitFor();
  const align = await page.evaluate(() => [...document.querySelectorAll('.story-row .tl')].map((el) => getComputedStyle(el).direction));
  check(align.length && align.every((a) => a === 'ltr'), 'Hebrew: the target text is not left to right');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Hebrew result scrolls sideways');
  await shot(page, 'l7-he-result');

  await browser.close();
  if (errors.length) { console.error('listen e2e FAILED:\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log('listen e2e OK');
})().catch((e) => { console.error(e); console.error(errors); process.exit(1); });
