// Browser check of the Russian reading track and writing aids (W1-R, ROADMAP B10, B11), with a fake device
// voice: the reading screen (#/reading), a timed silent read of a graded text (clock, three questions, the
// speed, a line heard on a tap, the text put on the re-read schedule, the time booked as reading), the same
// text read again on a later day (faster than last time, the chart), the word ladder (syllables, then whole),
// "Write on your own phone" (and its switch to the phone's keyboard), the one-shot Shift key of the on-screen
// keyboard, the Hebrew interface and dark mode at phone size, and the screen for a course that is not Russian.
//   BASE=http://localhost:8093/ node tests/reading.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = () => {
  const real = Date.now.bind(Date);
  window.__skew = 0;
  Date.now = () => real() + window.__skew;
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const voices = [['Milena', 'ru-RU'], ['Yuri', 'ru-RU'], ['Samantha', 'en-US']].map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 40); },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
};

// A reader of the Russian course with units 1–8 learned (in teaching order) ten days ago, nothing due, the
// text of unit 7 read.
async function seed(page, { ui = 'en', theme = 'light', course = 'ru' } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { dayKey } = await import('./js/srs.js');
    const now = Date.now();
    const c = COURSES.ru;
    const cs = { started: now - 30 * DAY, profile: { listen: 2, read: 1, speak: 1, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    for (const u of c.units.slice(0, 8)) {
      cs.units[u.id] = now - 10 * DAY;
      for (const it of u.items) {
        cs.intro[it.id] = now - 10 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
    }
    // (unit 7's text was read the day after: its words count as known, and it is listed with the units' texts)
    cs.stories.ru07 = { ts: now - 9 * DAY, ok: 2, n: 2 };
    const courses = { ru: cs };
    if (course !== 'ru') courses[course] = { started: now, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic: false, aiKey: '', aiModel: '' },
      courses, days: { [dayKey(now)]: { ms: 0, n: 0, ok: 0, new: 0, by: {} } }, log: [], milestones: {}, plan: null, backupAt: now };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, theme, course });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

// Answers the questions on screen, the right option found by its text in the data; the first wrong when `miss`.
async function answer(page, { miss = false } = {}) {
  for (let i = 0; i < 4; i++) {
    if (!(await page.locator('.choices').count())) break;
    const right = await page.evaluate(async () => {
      const { COURSES } = await (await import('./js/courses.js')).loadAll();
      const qText = document.querySelector('.prompt .meaning')?.textContent;
      const shown = [...document.querySelectorAll('.choice')].map((b) => b.textContent);
      for (const tx of COURSES.ru.library) for (const q of tx.questions || []) {
        if (q.q.en !== qText && q.q.he !== qText) continue;
        const k = shown.findIndex((x) => x === q.options[q.answer].en || x === q.options[q.answer].he);
        if (k >= 0) return k;
      }
      return 0;
    });
    const n = await page.locator('.choice').count();
    await page.locator('.choice').nth(miss && i === 0 ? (right + 1) % n : right).click();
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

  // 1. The reading screen: title, no speed yet, the graded texts open after their units, the ladder and phone cards.
  await page.goto(base + '#/reading');
  await page.locator('.rd-page h1').waitFor();
  check(await page.title() === 'Reading track · Daber', 'reading title: ' + await page.title());
  check(await page.evaluate(() => document.activeElement?.tagName) === 'H1', 'the reading screen does not start at its heading');
  check(/Read a text below/.test(await page.locator('.rd-speed').innerText()), 'no "no speed yet" line');
  // (the library grows: every text open after the learned units is listed, in teaching order; "Who's there?" — the
  // text after unit 3 — is the one this test reads)
  const titles = await page.locator('.rd-section').first().locator('.rd-item-title').allInnerTexts();
  const openTexts = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const learned = new Set(COURSES.ru.units.slice(0, 8).map((u) => u.id));
    return COURSES.ru.library.filter((t) => learned.has(t.after)).length;
  });
  check(titles.length >= 6 && titles.length <= openTexts && titles.includes("Who's there?"), `graded texts listed (${openTexts} open by unit): ` + titles.join(' | '));
  const whosThere = page.locator('.rd-item', { hasText: "Who's there?" });
  check(/Level 1 · Dialogue · after unit 3/.test(await whosThere.innerText()), 'text kind line: ' + await whosThere.innerText());
  check(await page.locator('.rd-ladder-card').count() === 1 && await page.locator('a.rd-phone-link[href="#/reading-phone"]').count() === 1, 'the ladder or the phone card is missing');
  check(await noSideScroll(page), 'the reading screen scrolls sideways');
  await shot(page, 'r1-screen');

  // 2. A timed read: the clock starts with the text, the questions, the speed, a line heard on a tap.
  await whosThere.getByRole('button', { name: /^Read: / }).click();
  await page.locator('.rd-read h2').waitFor();
  check(/21 words/.test(await page.locator('.rd-count').innerText()), 'word count: ' + await page.locator('.rd-count').innerText());
  check(!(await page.locator('.rd-text').count()), 'the text shows before the clock starts');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-text .rd-line').first().waitFor();
  check(await page.locator('.rd-text .rd-line').count() === 7, 'the text has 7 lines');
  check(/Ма́ма, кто там\?/.test(await page.locator('.rd-text').innerText()), 'the text with stress marks: ' + await page.locator('.rd-text').innerText());
  check(await page.locator('.rd-timer[role="timer"]').count() === 1, 'no timer');
  await shot(page, 'r2-reading');
  await page.evaluate(() => { window.__skew += 15000; });
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.choices').waitFor();
  check(/Question 1 of 3/.test(await page.locator('.prompt .label').innerText()), 'question count: ' + await page.locator('.prompt .label').innerText());
  await answer(page, { miss: true });
  await page.locator('.rd-result').waitFor();
  const res = await page.locator('.rd-result').innerText();
  check(/\b8[0-9]\b/.test(await page.locator('.rd-result .rd-num').innerText()), 'speed after 15 s for 21 words (about 84): ' + await page.locator('.rd-result .rd-num').innerText());
  check(/2 of 3 answers right/.test(res) && /first timed read/i.test(res), 'result text: ' + res.replace(/\n/g, ' | '));
  check(await page.locator('.rd-line.missed').count() >= 1, 'the answer line is not marked after a miss');
  // the result opens on the speed, not scrolled down to the missed line; a button takes you there
  await page.waitForTimeout(150);
  const top = await page.evaluate(() => ({ scroll: document.querySelector('.s-body').scrollTop, num: document.querySelector('.rd-result .rd-num').getBoundingClientRect().top }));
  check(top.scroll === 0 && top.num >= 0, 'the result does not open at the speed: ' + JSON.stringify(top));
  check(await page.locator('.rd-result button', { hasText: 'Where the answers are' }).count() === 1, 'no button to the missed line');
  await page.evaluate(() => { window.__spoken = []; });
  await page.locator('.rd-say').nth(2).click();
  await page.waitForTimeout(80);
  check((await page.evaluate(() => window.__spoken.map((s) => s.text))).includes('Папа? Нет, там кот!'), 'a tapped line is not heard');
  await page.locator('.rd-result button[aria-pressed]').click();
  check(await page.locator('.rd-tr:not([hidden])').count() === 7, 'the translation does not show');
  await shot(page, 'r3-result');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-page h1').waitFor();
  let st = await stored(page);
  const ext = st.courses.ru.ext;
  check(ext.reading?.runs?.ruL001?.length === 1, 'the run is not stored: ' + JSON.stringify(ext.reading));
  check(!!ext.listen?.cards?.ruL001, 'the text is not on the re-read schedule');
  const dk = Object.keys(st.days).sort().pop();
  check((st.days[dk].kinds?.ru?.reading || 0) >= 10000, 'reading time not booked: ' + JSON.stringify(st.days[dk].kinds));
  check(/\b8[0-9]\b/.test(await page.locator('.rd-speed .rd-num').innerText()) && await page.locator('.rd-chart circle').count() === 1, 'the speed card after one read');

  // 3. Three days on: the text is due again, read faster; the chart has two dots.
  await page.evaluate((DAY) => { window.__skew += 3 * DAY; }, DAY);
  await page.goto(base + '#/');
  await page.goto(base + '#/reading');
  await page.locator('.rd-due').waitFor();
  check(/Who's there\?/.test(await page.locator('.rd-due').innerText()), 'due list: ' + await page.locator('.rd-due').innerText());
  await page.locator('.rd-due .btn', { hasText: "Who's there?" }).click();
  await page.locator('.rd-read h2').waitFor();
  check(/best 8\d words a minute/.test(await page.locator('.rd-count').innerText()), 'best speed shown before reading again');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-text').waitFor();
  await page.evaluate(() => { window.__skew += 10000; });
  await page.locator('.s-foot .btn.primary').click();
  await answer(page);
  await page.locator('.rd-result').waitFor();
  check(/words a minute faster than last time/.test(await page.locator('.rd-result').innerText()), 'no comparison with last time: ' + await page.locator('.rd-result').innerText());
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-page h1').waitFor();
  check(await page.locator('.rd-chart circle').count() === 2, 'the chart has two dots');
  await shot(page, 'r3b-chart');
  check(/Reading speed over your last 2 timed reads/.test(await page.locator('.rd-chart').getAttribute('aria-label')), 'chart label');
  st = await stored(page);
  check(st.courses.ru.ext.listen.cards.ruL001.reps >= 1, 'the re-read was not rated');
  // a "Done" tapped at once is not a read: not kept
  // (another text, not read yet)
  await page.locator('.rd-item', { hasNotText: "Who's there?" }).first().getByRole('button', { name: /^Read: / }).click();
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-text').waitFor();
  await page.locator('.s-foot .btn.primary').click();
  await answer(page);
  check(/too quick to count/.test(await page.locator('.rd-result').innerText()), 'an instant "Done" counted as a read');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-page h1').waitFor();

  // 4. The word ladder: eight words, syllables first, then whole.
  await page.locator('.rd-ladder-card .btn').click();
  await page.locator('.rd-word.syl').waitFor();
  const firstSyl = await page.locator('.rd-word.syl').innerText();
  check(/Word 1 of 8/.test(await page.locator('.rd-ladder .label').innerText()), 'ladder count: ' + await page.locator('.rd-ladder .label').innerText());
  const lengths = [];
  for (let i = 0; i < 8; i++) {
    await page.locator('.rd-word.syl').waitFor();
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.rd-word:not(.syl)').waitFor();
    lengths.push((await page.locator('.rd-word').innerText()).replace(/́/g, '').length);
    if (i === 3) await shot(page, 'r4-ladder');
    await page.locator('.s-foot .btn.primary').click();
  }
  check(lengths.every((n, i) => !i || n >= lengths[i - 1]) && lengths[7] > lengths[0], 'ladder words do not grow: ' + lengths.join(','));
  check(firstSyl.length > 0, 'no syllables shown');
  await page.locator('.rd-ladder .label', { hasText: 'Ladder done' }).waitFor();
  check(/8 of 8 read smoothly/.test(await page.locator('.rd-ladder').innerText()), 'ladder score: ' + await page.locator('.rd-ladder').innerText());
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-page h1').waitFor();
  check((await stored(page)).courses.ru.ext.reading.ladder.n === 1, 'the ladder is not counted');

  // 5. Write on your own phone: the steps say "check on your phone"; the switch to the phone's keyboard.
  await page.locator('a.rd-phone-link').click();
  await page.locator('.rd-phone h1').waitFor();
  const phone = await page.locator('.rd-phone').innerText();
  check(/Android/.test(phone) && /iPhone/.test(phone) && /check on your phone/.test(phone) && /Auto-correction/.test(phone), 'phone card text');
  check(await page.locator('.rd-keys .rd-key').count() === 4, 'ё / ъ keys');
  await page.locator('.rd-phone .btn.primary').click();
  check((await stored(page)).settings.sysKb === true, 'the switch to the phone keyboard is not saved');
  await page.locator('.rd-phone button[aria-pressed="true"]').click();
  check((await stored(page)).settings.sysKb === false, 'the switch back is not saved');
  check(await noSideScroll(page), 'the phone card scrolls sideways');
  await shot(page, 'r5-phone');

  // 6. The one-shot Shift of the on-screen keyboard: the next letter is a capital, then small again.
  const keys = await page.evaluate(async () => {
    const { keyRow } = await import('./js/views/parts.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const input = document.createElement('input');
    document.body.append(input);
    const kbd = keyRow(input, COURSES.ru, () => {});
    document.body.append(kbd);
    const press = (b) => b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    const shift = kbd.querySelector('.key.shift');
    const letter = (ch) => [...kbd.querySelectorAll('.key')].find((b) => b.dataset.ch === ch);
    const out = { label: shift?.getAttribute('aria-label'), lastRow: kbd.querySelectorAll('.kbd-row')[2]?.firstElementChild === shift };
    press(shift);
    out.on = shift.getAttribute('aria-pressed');
    out.shown = letter('м').textContent;
    press(letter('м')); press(letter('а'));
    out.value = input.value;
    out.off = shift.getAttribute('aria-pressed');
    kbd.remove(); input.remove();
    return out;
  });
  check(keys.label === 'Capital letter (Shift)' && keys.lastRow, 'Shift key missing or misplaced: ' + JSON.stringify(keys));
  check(keys.on === 'true' && keys.shown === 'М' && keys.value === 'Ма' && keys.off === 'false', 'Shift is not one-shot: ' + JSON.stringify(keys));

  // The Home tile and the course header's link, as their screens will add them (exports of views/reading.js).
  const links = await page.evaluate(async () => {
    const { readingDrill, readingLink } = await import('./js/views/reading.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const s = JSON.parse(localStorage.getItem('daber.v1'));
    const tile = readingDrill(COURSES.ru, s.courses.ru), link = readingLink(COURSES.ru);
    return { tile: tile?.textContent, link: link?.getAttribute('href'), es: readingDrill(COURSES.es, {}) === null && readingLink(COURSES.es) === null };
  });
  check(/Reading track/.test(links.tile) && /words a minute|to read again/.test(links.tile) && links.link === '#/reading' && links.es, 'reading tile or link: ' + JSON.stringify(links));
  // the course header's link takes the listen link's place in the literacy course: its own class, the same name
  const linkLook = await page.evaluate(async () => {
    const { readingLink } = await import('./js/views/reading.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const a = readingLink(COURSES.ru);
    return { cls: a.className, text: a.textContent };
  });
  check(/course-reading/.test(linkLook.cls) && !/course-listen/.test(linkLook.cls) && linkLook.text === 'Reading', 'course header link: ' + JSON.stringify(linkLook));

  // A unit's own text not read yet (unit 8's), read here first: marked read, so it says "Read again" after.
  await page.goto(base + '#/reading');
  await page.locator('.rd-page h1').waitFor();
  const unit8 = page.locator('.rd-section').nth(1).locator('.rd-item', { hasText: 'unit 8' });
  check(/Read: /.test(await unit8.getByRole('button').getAttribute('aria-label')), 'unit 8 text is not offered to read');
  await unit8.getByRole('button').click();
  await page.locator('.rd-read h2').waitFor();
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-text').waitFor();
  await page.evaluate(() => { window.__skew += 20000; });
  await page.locator('.s-foot .btn.primary').click();
  await answer(page);
  await page.locator('.rd-result').waitFor();
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-page h1').waitFor();
  st = await stored(page);
  check(!!st.courses.ru.stories.ru08 && !!st.courses.ru.ext.listen.cards.ru08, 'the unit text read first here is not marked read: ' + JSON.stringify(st.courses.ru.stories));
  check(/Read again/.test(await page.locator('.rd-section').nth(1).locator('.rd-item', { hasText: 'unit 8' }).getByRole('button').innerText()), 'the unit text does not say "Read again"');

  // The ladder follows Settings: no microphone button with the microphone off, nothing to hear with sound off.
  const canRec = await page.evaluate(async () => (await import('./js/tts.js')).canRecognize);
  for (const [mic, audio] of [[true, true], [false, false]]) {
    await page.evaluate(({ mic, audio }) => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.settings.mic = mic; s.settings.audio = audio; localStorage.setItem('daber.v1', JSON.stringify(s)); }, { mic, audio });
    await page.goto(base + '#/');
    await page.reload();
    await page.goto(base + '#/reading-run?ladder=1');
    await page.locator('.rd-word.syl').waitFor();
    const btns = await page.locator('.rd-ladder').innerText();
    check(/Hear it/.test(btns) === audio, `ladder "Hear it" with sound ${audio ? 'on' : 'off'}: ${btns.replace(/\n/g, ' | ')}`);
    check(/Read aloud/.test(btns) === (mic && !!canRec), `ladder "Read aloud" with the microphone ${mic ? 'on' : 'off'}: ${btns.replace(/\n/g, ' | ')}`);
    await page.goto(base + '#/reading');
    await page.locator('.rd-page h1').waitFor();
  }

  // 7. Hebrew, dark mode, phone width: the screen and a read stay readable, Russian left to right.
  await seed(page, { ui: 'he', theme: 'dark' });
  await page.goto(base + '#/reading');
  await page.locator('.rd-page h1').waitFor();
  check((await page.locator('.rd-page h1').innerText()) === 'מסלול קריאה', 'Hebrew title');
  check(await noSideScroll(page), 'Hebrew reading screen scrolls sideways');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check(bg !== 'rgb(246, 243, 236)', 'dark mode not applied: ' + bg);
  await shot(page, 'r6-he-dark');
  await page.locator('.rd-item').first().locator('.btn').click();
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rd-text').waitFor();
  check(await page.locator('.rd-text').evaluate((el) => getComputedStyle(el).direction) === 'ltr', 'Russian text is not left to right in the Hebrew interface');
  check(await noSideScroll(page), 'Hebrew read scrolls sideways');
  await shot(page, 'r7-he-read');
  await page.goto(base + '#/reading-phone');
  await page.locator('.rd-phone h1').waitFor();
  check(/בדקו בטלפון שלכם/.test(await page.locator('.rd-phone').innerText()), 'Hebrew phone card');
  check(await noSideScroll(page), 'Hebrew phone card scrolls sideways');
  await shot(page, 'r8-he-phone');

  // 8. Another course: the screen says what it is for, and a timed read sends back to it.
  await seed(page, { course: 'es' });
  await page.goto(base + '#/reading');
  await page.locator('.rd-page h1').waitFor();
  check(/Russian reading course/.test(await page.locator('.rd-page').innerText()), 'non-Russian course message');
  await page.goto(base + '#/reading-run?id=ruL001');
  await page.waitForFunction(() => location.hash === '#/reading');

  await browser.close();
  if (errors.length) { console.error('reading e2e FAILED:\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log('reading e2e OK');
})().catch((e) => { console.error(e); console.error(errors); process.exit(1); });
