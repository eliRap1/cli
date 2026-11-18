// Browser check of connected listening (W1-L, ROADMAP B1), with a fake device voice set (three Spanish
// voices): the listen screen (reached from the Course screen's header), a story heard again (one voice per
// speaker, gist questions, the answer lines marked after a miss, the card rescheduled), the re-listen step
// inside a session (time booked as listening), a library text from a fixture (heard, questions, read along
// with tap-to-gloss, then scheduled), playing everything in a row, the Hebrew interface and dark mode; the
// voices stay in the course's variety, a faster replay started mid-play stays faster, idle time is capped,
// reading instead of listening is booked as reading, and the literacy course (Russian) says "read" throughout.
//   BASE=http://localhost:8093/ node tests/listen.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = () => {
  // Lets the test move the app's clock forward (window.__skew, in ms) without waiting.
  const real = Date.now.bind(Date);
  window.__skew = 0;
  Date.now = () => real() + window.__skew;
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
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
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
      // "Nothing due" includes the units' grammar drills and their message to answer (the early units have
      // them since the back-fill): every drill met and not due, the message answered and not due — else a
      // drill or the reply would be the session's first step, not the re-listen.
      for (const d of u.drillItems || []) {
        cs.intro[d.id] = now - 20 * DAY;
        cs.cards[`${d.id}|p`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
      if (u.reply) ((cs.ext.reply ||= { cards: {}, last: now - 10 * DAY }).cards[u.id] = { s: 20, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 2, lapses: 0 });
    }
    for (const u of ['es01', 'es02', 'es03', 'es04']) cs.stories[u] = { ts: now - 5 * DAY, ok: 3, n: 3 };
    // The library texts open to this learner were heard yesterday, and the week's quick-fire was done yesterday:
    // a text not heard yet is planned before the re-listens, and in five minutes the packages have room for one
    // step (js/engine.js PACKAGE_SHARE), which quick-fire would take (review round 2, PKG-2).
    const L = await import('./js/listen.js');
    cs.ext.listen = { cards: {}, meta: {} };
    for (const x of L.unreadTexts(c, cs)) cs.ext.listen.cards[x.id] = { s: 9, d: 5, due: now + 20 * DAY, last: now - DAY, reps: 1, lapses: 0 };
    cs.ext.fluency = { quick: [{ ts: now - DAY, n: 10, ok: 8, fast: 6, lat: [2100] }], retell: [] };
    const st = { v: 1, ui, onboarded: true, course: 'es', settings: { minutes: 5, strictAccents: false, rate: 1, voices: {}, theme: 'light', audio: true, mic: false, aiKey: '', aiModel: '' },
      courses: { es: cs }, days: { [dayKey(now)]: { ms: 0, n: 0, ok: 0, new: newToday, newBy: { es: newToday }, by: {} } }, log: [], milestones: {}, plan: null, backupAt: now };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, newToday });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);

// Answers the gist questions on screen: the first one wrong (when `miss`), the rest right. The options of a
// re-listen are shuffled, so the right one is found by its text. Returns whether every answer was marked as
// the data says (the right option marked right, whatever its place).
async function answerQuestions(page, { miss = false, course = 'es' } = {}) {
  let marked = true;
  for (let i = 0; i < 4; i++) {
    const grid = page.locator('.choices');
    if (!(await grid.count())) break;
    const right = await page.evaluate(async (id) => {
      // The right option, read from the course data by the question shown.
      const { COURSES } = await (await import('./js/courses.js')).loadAll();
      const qText = document.querySelector('.prompt .meaning')?.textContent;
      const shown = [...document.querySelectorAll('.choice')].map((b) => b.textContent);
      for (const src of [...COURSES[id].units.map((u) => u.story).filter(Boolean), ...(COURSES[id].library || [])]) {
        for (const q of src.questions || []) {
          if (q.q.en !== qText && q.q.he !== qText) continue;
          const o = q.options[q.answer];
          const k = shown.findIndex((x) => x === o.en || x === o.he);
          if (k >= 0) return k;
        }
      }
      return 0;
    }, course);
    const n = await page.locator('.choice').count();
    const k = miss && i === 0 ? (right + 1) % n : right;
    await page.locator('.choice').nth(k).click();
    marked = marked && await page.locator('.choice').nth(right).evaluate((b) => b.classList.contains('right'));
    await page.locator('.s-foot .btn.primary:not([disabled])').click();
  }
  return marked;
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

  // 1. The listen screen: no tab of its own (five fit a phone), one tap from the Course screen's header; its
  // title, every open story with coverage and when it was heard.
  check(await page.locator('#nav a[href="#/listen"]').count() === 0, 'a Listen tab in the bar');
  await page.locator('#nav a[href="#/course"]').click();
  await page.locator('header.top a[href="#/listen"]').click();
  await page.locator('.ls-page h1').waitFor();
  check(await page.title() === 'Listen · Daber', 'listen screen title: ' + await page.title());
  check(await page.evaluate(() => document.activeElement?.tagName) === 'H1', 'the listen screen does not start at its heading');
  // (the course's library texts that are open are listed too; the five conversations come first)
  const convo = page.locator('.ls-item', { has: page.locator('.ls-kind', { hasText: /^Conversation · unit/ }) });
  const items = await convo.count();
  check(items === 5, `listen screen lists ${items} stories (5 units learned)`);
  const meta = await page.locator('.ls-item').first().innerText();
  check(/\d+% known words/.test(meta) && /Last heard 5 days ago/.test(meta) && /Ready to hear again/.test(meta), 'listen entry meta: ' + meta.replace(/\n/g, ' | '));
  check(/Not heard yet/.test(await convo.nth(4).innerText()), 'unit 5\'s conversation should be "not heard yet"');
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
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const lines = COURSES.es.unitById.es01.story.lines;
    return { lines: lines.map((l) => [l.who, l.t]), spoken: window.__spoken };
  });
  const byWho = {};
  for (const [who, text] of heard.lines) { const u = heard.spoken.find((s) => s.text === text); if (u) (byWho[who] ||= new Set()).add(u.voice); }
  const speakers = Object.keys(byWho);
  check(speakers.length >= 2 && new Set(speakers.map((w) => [...byWho[w]][0])).size === speakers.length, 'speakers do not get different voices: ' + JSON.stringify(Object.fromEntries(speakers.map((w) => [w, [...byWho[w]]]))));
  check(speakers.every((w) => byWho[w].size === 1), 'a speaker changes voice inside the conversation');
  check(speakers.every((w) => !byWho[w].has('Paulina')), 'a Mexican voice speaks in a conversation from Spain: ' + JSON.stringify(Object.fromEntries(speakers.map((w) => [w, [...byWho[w]]]))));
  await shot(page, 'l2-hear');
  await page.locator('.s-foot .btn.primary').click();
  check(await page.locator('.prompt .label').innerText() === 'Question 1 of 2', 'not two gist questions');
  check(await answerQuestions(page, { miss: true }), 'a shuffled option is marked wrongly');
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
  // Left on its result screen for five minutes: only up to the step's cap (2.5× its estimate, ≤ 4 min) counts.
  await page.evaluate(() => { window.__skew += 300000; });
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.s-body > *').first().waitFor();
  st = await stored(page);
  const sessionListen = Object.values(st.days).map((d) => d.kinds?.es?.listen || 0).reduce((a, b) => a + b, 0);
  check(sessionListen > kinds, 'the session step\'s time is not booked as listening');
  check(sessionListen - kinds <= 240000, `idle time on a re-listen booked as listening: ${sessionListen - kinds} ms`);
  const rated = Object.values(st.courses.es.ext.listen.cards).filter((c) => c.reps >= 1).length;
  check(rated >= 2, 'the session re-listen was not rated');
  await page.evaluate(() => { location.hash = '#/'; });
  await page.locator('.hero').waitFor();

  // 4. A library text (fixture: the library files are empty today): opens at ≥95% known words, heard with
  // no text, questions, then heard while read with tap-to-gloss, then on the schedule.
  await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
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
  // "Once more, faster" while the first read-along is still playing: every line after it at 1.15×.
  await page.getByRole('button', { name: 'Listen while reading' }).click();
  await page.waitForTimeout(30);
  const before = await page.evaluate(() => window.__spoken.length);
  await page.getByRole('button', { name: /Once more, faster/ }).click();
  await page.waitForTimeout(1200);
  const rates = await page.evaluate((n) => window.__spoken.slice(n).map((u) => u.rate), before);
  check(rates.length === 2 && rates.every((r) => r === 1.15), 'once more, faster (tapped mid-play): ' + JSON.stringify(rates));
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
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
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

  // 5c. Read instead of heard: its time is reading, not listening.
  await seed(page);
  await page.evaluate(() => { location.hash = '#/listen-play?id=es02'; });
  await page.locator('.ls-card .story-dots').first().waitFor();
  await page.getByRole('button', { name: 'Read it instead' }).click();
  await page.locator('.ls-card .story-row.text').first().waitFor();
  await page.locator('.s-foot .btn.primary').click();
  check(await answerQuestions(page), 'read instead: an option is marked wrongly');
  await page.locator('.story-score').waitFor();
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.ls-page h1').waitFor();
  st = await stored(page);
  const sum = (k) => Object.values(st.days).map((d) => d.kinds?.es?.[k] || 0).reduce((a, b) => a + b, 0);
  check(sum('reading') > 0 && sum('listen') === 0, `read instead booked as listening: listen ${sum('listen')}, reading ${sum('reading')}`);
  check(st.courses.es.ext.listen.cards.es02?.reps === 1, 'read instead: not rated');

  // 5d. The literacy course (Russian, Hebrew interface): its tab, screen and re-reading say "read", not "listen".
  await page.evaluate(async (DAY) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const s = JSON.parse(localStorage.getItem('daber.v1'));
    const now = Date.now();
    const c = COURSES.ru;
    const cs = { started: now - 30 * DAY, profile: { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    for (const u of c.units.slice(0, 12)) {
      cs.units[u.id] = now - 21 * DAY;
      for (const it of u.items) cs.intro[it.id] = now - 21 * DAY;
      if (u.story) cs.stories[u.id] = { ts: now - 5 * DAY, ok: 3, n: 3 };
    }
    s.ui = 'he';
    s.course = 'ru';
    s.courses.ru = cs;
    localStorage.setItem('daber.v1', JSON.stringify(s));
  }, DAY);
  await page.reload();
  await page.evaluate(() => { location.hash = '#/listen'; });
  await page.locator('.ls-page h1').waitFor();
  check(await page.locator('#nav a[href="#/listen"]').count() === 0, 'Russian: a Listen tab in the bar');
  check(await page.title() === 'קריאה · Daber', 'Russian title: ' + await page.title());
  check(await page.locator('.ls-page h1').innerText() === 'קריאה', 'Russian heading');
  // (a text read before: the library's texts not read yet come first in the list now, so the row is found by
  // what it says — "Last read", "Time to read it again")
  const readRow = page.locator('.ls-item', { hasText: 'קריאה אחרונה' }).first();
  const ruItem = await readRow.innerText();
  check(/קריאה אחרונה/.test(ruItem) && /הגיע הזמן לקרוא שוב/.test(ruItem), 'Russian entry: ' + ruItem.replace(/\n/g, ' | '));
  check(!/האזנה|הקשבה|להקשיב/.test(await page.locator('.ls-page').innerText()), 'the Russian listen screen talks of listening');
  await readRow.getByRole('button', { name: /^קריאה/ }).click();
  await page.locator('.ls-card .eyebrow').waitFor();
  check(await page.locator('.ls-card .eyebrow').innerText() === 'קריאה חוזרת', 'Russian eyebrow: ' + await page.locator('.ls-card .eyebrow').innerText());
  await page.locator('.s-foot .btn.primary').click();
  check(await answerQuestions(page, { course: 'ru' }), 'Russian: an option is marked wrongly');
  await page.locator('.ls-next').waitFor();
  check(/הקריאה הבאה/.test(await page.locator('.ls-next').innerText()), 'Russian next line: ' + await page.locator('.ls-next').innerText());
  await shot(page, 'l5d-ru-result');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.ls-page h1').waitFor();
  st = await stored(page);
  check(Object.values(st.days).some((d) => d.kinds?.ru?.reading > 0), 'Russian: time not booked as reading');
  // The Course screen's link says "reading" in Russian — and leads to the reading track (js/views/reading.js), where
  // the literacy course reads its texts — and "listen" again after switching back to Spanish.
  await page.evaluate(() => { location.hash = '#/course'; });
  await page.locator('header.top a[href="#/reading"]').waitFor();
  check((await page.locator('header.top a[href="#/reading"]').innerText()).trim() === 'קריאה', 'Russian link: ' + await page.locator('header.top a[href="#/reading"]').innerText());
  check(await page.locator('header.top a[href="#/listen"]').count() === 0, 'Russian: a Listen link in the Course header');
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.course = 'es'; s.ui = 'en'; localStorage.setItem('daber.v1', JSON.stringify(s)); });
  await page.reload();
  await page.locator('header.top a[href="#/listen"]').waitFor();
  check((await page.locator('header.top a[href="#/listen"]').innerText()).trim() === 'Listen', 'Spanish link after Russian');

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
