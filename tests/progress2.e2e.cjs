// Browser check of W2-P (ROADMAP B13, B19–B22 and the copy of §2), with fake voices, at phone width (390 px), in
// English (light) and Hebrew (dark, right to left):
//   · Home: the headline is "phrases you can say", long-term memory is not on it; the checkpoint offer after 10
//     units and its "Not now" (kept after a reload); the goal line; the Reading tile in the literacy course;
//   · Progress: the level line says "working toward", never a level; the listening bar says what it measures
//     beside one connected-listening line (to #/listen, or #/reading in the literacy course); total hours count
//     the time logged outside the app; where the time goes; can-do lists; "My mistakes" leads to #/mistakes;
//   · a whole checkpoint: heard at 1.0×, five questions, a dictation, three timed minutes, the self-assessment;
//     the run is stored, its time booked by kind, and the text goes on the re-listen schedule;
//   · the course end: the next stage at 80%, the course complete at 100% with the can-do list, a 5-minute
//     maintenance mode and places to go on to, marked as unchecked;
//   · Settings: the pace (with its honest line), the text size (kept after a reload, no sideways scroll at
//     150%), starting a language again and removing it — each confirmed, a backup offered first;
//   · onboarding: one line for each daily time; the method page's "What 10 minutes can do", and its Russian
//     and German variants; the headings go h1 → h2 without a gap, and the session body is a named region that
//     takes the focus on each step;
//   · honest copy: a checkpoint says whether its text was heard before; Home speaks of a share of the course;
//     the situations count says only some units list theirs; the course end lists every unit and promises no
//     new ones; the literacy course's self-assessment names no level and counts its unit texts as read.
//   BASE=http://localhost:8093/ node tests/progress2.e2e.cjs [screenshot-folder]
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
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, rate: u.rate }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 30); },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true, writable: true });
  Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true, writable: true });
};

// A learner with `units` units met (in teaching order), all but the last four solid, six days of practice,
// half an hour of conversation logged outside the app, a wrong answer kept for the mistakes notebook.
async function seed(page, { ui = 'en', theme = 'light', course = 'es', units = 22, share = null, extra = {}, textsRead = course !== 'ru' } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course, units, share, extra, textsRead }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { dayKey } = await import('./js/srs.js');
    const now = Date.now();
    const c = COURSES[course];
    const cs = { started: now - 40 * DAY, profile: { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    const log = [];
    let n = share == null ? units : c.units.length;
    const items = share == null ? null : Math.ceil(c.items.length * share);
    let k = 0;
    c.units.slice(0, n).forEach((u, i) => {
      cs.units[u.id] = now - 30 * DAY;
      for (const it of u.items) {
        if (items != null && k++ >= items) return;
        cs.intro[it.id] = now - 30 * DAY;
        // (unit 4: forgotten twice, a weak spot; unit 6: forgotten once, long ago, not one)
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: i < n - 4 ? 30 : 5, d: 5, due: now + 6 * DAY, last: now - 2 * DAY, reps: 4, lapses: i === 3 ? 2 : i === 5 ? 1 : 0 };
        if (i < 2) log.push([now - 2 * DAY, course, `${it.id}|p`, 'produce', 3, 1]);
      }
      if (u.story) cs.stories[u.id] = { ts: now - 20 * DAY, ok: 2, n: 3 };
    });
    // (textsRead: the course's library texts read already, so a checkpoint checks with a conversation — the
    // Spanish case; the Russian one checks with a text not read yet)
    const texts = {};
    for (const tx of textsRead ? c.library || [] : []) texts[tx.id] = { s: 10, d: 5, due: now + 10 * DAY, last: now - 15 * DAY, reps: 1, lapses: 0 };
    cs.ext.listen = { cards: texts, meta: {} };
    cs.miss = { [c.units[3].items[0].id + '|p']: { input: 'xx', ts: now - DAY, ex: 'produce' } };
    cs.sk = { listen: { n: 12, recent: [1, 1, 0, 1] }, read: { n: 8, recent: [1, 1] }, speak: { n: 5, recent: [1, 0] }, write: { n: 9, recent: [1] } };
    const days = {};
    for (let i = 0; i < 6; i++) {
      days[dayKey(now - i * DAY)] = { ms: 11 * 60000, n: 40, ok: 34, new: 1, by: { [course]: 11 * 60000 }, newBy: { [course]: 1 },
        kinds: { [course]: course === 'ru' ? { reading: 3 * 60000 } : { listen: 3 * 60000, 'speak-open': 60000, ...(i === 1 ? { 'talk-real': 30 * 60000 } : {}) } } };
    }
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic: true, aiKey: '', aiModel: '' },
      courses: { [course]: cs }, days, log, milestones: { [course + ':met10']: now }, plan: null, backupAt: now,
      ext: { outside: [{ ts: now - DAY, course, kind: 'talk-real', min: 30 }] }, ...extra };
    localStorage.setItem('daber.v1', JSON.stringify(st));
    history.replaceState(null, '', '#/'); // (each seed starts on Home)
  }, { DAY, ui, theme, course, units, share, extra, textsRead });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const nav = async (page, hash) => { await page.evaluate((x) => { location.hash = x; }, hash); await page.waitForTimeout(150); };
// How many units of the Spanish course list their situations (`cando`), of how many, and how many of the first
// `met` in teaching order (the units the seed met) list none: read from the data, which content work changes
// (the early units list theirs since they were back-filled).
const candoCover = (page, met) => page.evaluate(async (met) => {
  const { COURSES } = await (await import('./js/courses.js')).loadAll();
  const { candoListed } = await import('./js/checkpoint.js');
  const c = COURSES.es;
  return { ...candoListed(c), bareMet: c.units.slice(0, met).filter((u) => !(u.cando || []).length).length };
}, met);
// A course part-way through listing its situations, whatever the data holds: in this page's copy of the course
// only (a reload undoes it), the first `n` units in teaching order list none — as es01–es40 did before the
// back-fill. n = 0 puts every list back.
const stripCando = (page, n) => page.evaluate(async (n) => {
  const { COURSES } = await (await import('./js/courses.js')).loadAll();
  const c = COURSES.es;
  window.__cando ||= c.units.map((u) => u.cando);
  c.units.forEach((u, i) => { u.cando = i < n ? [] : window.__cando[i]; });
}, n);
// Heading levels on the screen: h1 first, and never a jump of more than one level down.
const headingGap = (page) => page.evaluate(() => {
  const hs = [...document.querySelectorAll('#app h1, #app h2, #app h3, #app h4')].filter((e) => e.offsetParent !== null).map((e) => Number(e.tagName[1]));
  if (hs[0] !== 1) return 'first heading h' + hs[0];
  for (let i = 1; i < hs.length; i++) if (hs[i] > hs[i - 1] + 1) return `h${hs[i - 1]} → h${hs[i]}`;
  return null;
});

async function run(browser, { ui, theme }) {
  const L = ui;
  const he = ui === 'he';
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: theme, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${L}: page error: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  await seed(page, { ui, theme });

  // ── Home ──
  await page.locator('.hero').waitFor();
  const head = await page.locator('.hm-phrases').innerText();
  check(he ? /ביטויים שאתם יודעים לומר עכשיו/.test(head) : /\d+ phrases you can say now/.test(head), `${L}: Home headline "${head}"`);
  check(!/long-term memory|לטווח ארוך/.test(await page.locator('.page').innerText()), `${L}: long-term memory is still on Home`);
  const offer = page.locator('.cp-offer');
  check(await offer.count() === 1 && /20/.test(await offer.innerText()), `${L}: no checkpoint offer after 22 units`);
  check(await page.locator('.gl-home').count() === 1, `${L}: no goal line on Home`);
  check(!(await overflow(page)), `${L}: Home scrolls sideways`);
  check(!(await headingGap(page)), `${L}: Home headings: ${await headingGap(page)}`);
  await shot(page, `${L}-home`);
  await offer.locator('.btn', { hasText: he ? 'לא עכשיו' : 'Not now' }).click();
  check(await page.locator('.cp-offer').count() === 0, `${L}: "Not now" leaves the offer up`);
  await page.reload();
  await page.locator('.hero').waitFor();
  check(await page.locator('.cp-offer').count() === 0, `${L}: "Not now" is forgotten after a reload`);

  // ── Progress ──
  await nav(page, '#/progress');
  await page.locator('.stats').first().waitFor();
  const level = await page.locator('.cp-level').innerText();
  check(he ? level.trim() === 'בדרך ל-A1' : level.trim() === 'Working toward A1', `${L}: level line "${level}"`);
  const text = await page.locator('.page').innerText();
  check(!/you are (A1|A2)|your level is|אתם ב-A/i.test(text), `${L}: Progress claims a level`);
  const label = (await page.locator('.meter-k').first().innerText()).trim();
  check(label === (he ? 'הקשבה (משפטים שנלמדו)' : 'Listening (taught sentences)'), `${L}: the listening bar says "${label}"`);
  check(await page.locator('.meter-note').count() === 1 && await page.locator('.meter-note').getAttribute('href') === '#/listen', `${L}: the connected-listening line`);
  // 6 days × 11 min in the app (66) + 30 min logged outside = 96 min = 1.6 h
  const hours = (await page.locator('.stat').nth(3).innerText()).replace(/\s+/g, ' ');
  check(/1[.,]6/.test(hours) && (he ? /בחוץ 30/.test(hours) : /outside 30 min/.test(hours)), `${L}: total hours "${hours}"`);
  const time = await page.locator('.p2-time').innerText();
  check((he ? /שיחות אמיתיות/.test(time) : /Real conversations \(logged\)\s*30 min/.test(time)) && /83/.test(time), `${L}: where your time goes: ${time}`);
  const cando = page.locator('.cp-card', { has: page.locator('.cp-sit') });
  check(/(Situations covered|מצבים שכיסיתם): \d+ (of|מתוך) \d+/.test(await cando.innerText()), `${L}: no situations line`);
  check(await page.locator('.cp-cando.solid').count() >= 1, `${L}: no can-do statement ticked`);
  // Where only some units list their situations, the card says so, and the units met without a list are there
  // by title; where every unit lists them (Spanish, since its early units were back-filled), nothing is called
  // partial. First as the data is, then with a course part-way through (the first 21 units met list none).
  const partialLine = (cover) => new RegExp(he ? `בינתיים רק ${cover.listed} מתוך ${cover.of} היחידות` : `Only ${cover.listed} of the ${cover.of} units list their situations so far`);
  for (const strip of [0, 21]) {
    if (strip) {
      await stripCando(page, strip);
      await nav(page, '#/');
      await nav(page, '#/progress');
      await page.locator('.stats').first().waitFor();
    }
    const cover = await candoCover(page, 22);
    const partial = await cando.locator('.cp-partial').innerText().catch(() => '');
    const bareSum = await cando.locator('.cp-bare summary').innerText().catch(() => '');
    const bare = await cando.locator('.cp-bare .cp-cando.bare').count();
    if (cover.listed < cover.of) {
      check(partialLine(cover).test(partial), `${L}: the situations count does not say it is partial (${cover.listed} of ${cover.of} units list theirs): "${partial}"`);
      check(cover.bareMet ? new RegExp(`\\(${cover.bareMet}\\)`).test(bareSum) && bare === cover.bareMet : !bareSum, `${L}: the ${cover.bareMet} units met without a list are not shown by title: "${bareSum}", ${bare}`);
      check(!strip || cover.bareMet >= strip, `${L}: the fixture did not take the lists of ${strip} units met`);
    } else {
      check(!partial && !bareSum, `${L}: every unit lists its situations, yet the card says "${partial}" "${bareSum}"`);
    }
  }
  await stripCando(page, 0);
  await nav(page, '#/');
  await nav(page, '#/progress');
  await page.locator('.stats').first().waitFor();
  // Weak spots: the drill's rule (missed lately, or forgotten twice), not every card ever forgotten once.
  const weakTexts = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const u = COURSES.es.units;
    return { weak: u[3].items.map((it) => it.t), once: u[5].items.map((it) => it.t) };
  });
  const weakCard = await page.locator('section.card', { has: page.locator('ul.items') }).innerText().catch(() => '');
  check(weakTexts.weak.some((x) => weakCard.includes(x)) && !weakTexts.once.some((x) => weakCard.includes(x)), `${L}: the weak-spots card does not follow the drill's rule: ${weakCard.slice(0, 200)}`);
  check(await page.locator('a.p2-mistakes').getAttribute('href') === '#/mistakes', `${L}: "My mistakes" does not lead to #/mistakes`);
  check(!(await overflow(page)), `${L}: Progress scrolls sideways`);
  check(!(await headingGap(page)), `${L}: Progress headings: ${await headingGap(page)}`);
  await shot(page, `${L}-progress`);

  // ── A whole checkpoint ──
  await page.locator('.cp-go').click();
  await page.locator('.cp-run').waitFor();
  check(/#\/checkpoint\?n=2$/.test(page.url()), `${L}: the checkpoint opened as ${page.url()}`);
  // Every conversation was heard: the intro says the text was heard before, and never "not heard".
  const intro = await page.locator('.cp-intro').innerText();
  check(he ? /ששמעתם כבר/.test(intro) && !/שעוד לא שמעתם/.test(intro) : /which you have heard before/.test(intro) && !/not heard/.test(intro), `${L}: the intro of a conversation heard before: "${intro}"`);
  await shot(page, `${L}-cp-intro`);
  const before = await stored(page);
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.cp-play').click();
  await page.locator('.s-foot .btn.primary:not([disabled])').waitFor();
  const rates = await page.evaluate(() => [...new Set(window.__spoken.map((s) => s.rate))]);
  check(rates.length === 1 && rates[0] === 1, `${L}: the text is not heard at 1.0×: ${rates}`);
  await page.locator('.s-foot .btn.primary').click();
  let asked = 0;
  while (await page.locator('.cp-run .choices .choice').count() && asked < 8) {
    if (asked === 3) await shot(page, `${L}-cp-detail`);
    await page.locator('.cp-run .choices .choice').first().click();
    await page.locator('.s-foot .btn.primary').click();
    asked++;
  }
  check(asked === 5, `${L}: ${asked} questions, not 3 gist + 2 detail`);
  // The dictation: the line it said is typed back.
  await page.locator('.cp-run input.answer').waitFor();
  await page.waitForTimeout(500);
  const line = await page.evaluate(() => window.__spoken[window.__spoken.length - 1].text);
  await page.locator('.cp-run input.answer').fill(line);
  await shot(page, `${L}-cp-dictation`);
  await page.locator('.s-foot .btn.primary').click();
  const score = await page.locator('.cp-run .label').innerText();
  const [r, n] = (score.match(/\d+/g) || []).map(Number);
  check(r === n && n > 0, `${L}: the dictation typed right scores "${score}"`);
  await page.locator('.s-foot .btn.primary').click();
  // Three minutes, each ended early and rated (the first one lasts a moment, so its time is booked).
  for (let k = 0; k < 3; k++) {
    await page.locator('.cp-clock').waitFor();
    await page.locator('.s-foot .btn.primary').click();
    if (k === 0) { await page.waitForTimeout(1600); await shot(page, `${L}-cp-minute`); }
    check(Number(await page.locator('.cp-clock').innerText()) <= 60, `${L}: no clock`);
    await page.locator('.s-foot .btn.ghost').click();
    await page.locator('.cp-run .choices .choice').nth(2).click();
  }
  await page.locator('.cp-st').first().waitFor();
  check(await page.locator('.cp-st').count() === 5, `${L}: not five self-assessment statements`);
  for (let i = 0; i < 5; i++) await page.locator('.cp-st').nth(i).locator('.seg button').nth(i % 3).click();
  await shot(page, `${L}-cp-self`);
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.cp-result').waitFor();
  const honest = await page.locator('.cp-result .hint').innerText();
  check(he ? /את השיחה הזו כבר שמעתם/.test(honest) : /You had heard this conversation before/.test(honest), `${L}: the result of a conversation heard before: "${honest}"`);
  await shot(page, `${L}-cp-result`);
  const after = await stored(page);
  const es = after.courses.es;
  const runs = es.ext.checkpoint?.runs?.['2'] || [];
  const last = runs[runs.length - 1] || {};
  check(runs.length === 1 && last.fresh === false && last.gist?.[1] === 3 && last.detail?.[1] === 2 && last.dict?.[0] === last.dict?.[1] && last.speak?.length === 3 && last.cefr?.a?.length === 5,
    `${L}: the run stored: ${JSON.stringify(last)}`);
  check(!!es.ext.listen?.cards?.[last.src], `${L}: the checkpoint text ${last.src} is not on the re-listen schedule`);
  const kinds = (st) => Object.values(st.days).reduce((a, d) => { for (const [k, v] of Object.entries(d.kinds?.es || {})) a[k] = (a[k] || 0) + v; return a; }, {});
  const k0 = kinds(before), k1 = kinds(after);
  check(k1.listen > k0.listen && k1['speak-open'] > k0['speak-open'], `${L}: checkpoint time not booked by kind: ${JSON.stringify(k0)} → ${JSON.stringify(k1)}`);
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.cp-level').waitFor();
  check(/#\/progress$/.test(page.url()), `${L}: the result does not lead back to Progress`);
  check(/(Last checkpoint|נקודת הבדיקה האחרונה)/.test(await page.locator('.cp-card').first().innerText()), `${L}: Progress does not show the last checkpoint`);

  // A conversation not heard yet (the last unit's story comes the next day): the checkpoint checks with it, and says so.
  await seed(page, { ui, theme });
  await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    delete st.courses.es.stories[COURSES.es.units[21].id]; // the 22nd unit met
    localStorage.setItem('daber.v1', JSON.stringify(st));
  });
  await page.reload();
  await nav(page, '#/checkpoint?n=2');
  await page.locator('.cp-intro').waitFor();
  const introNew = await page.locator('.cp-intro').innerText();
  check(he ? /שיחה שעוד לא שמעתם/.test(introNew) : /a conversation you have not heard/.test(introNew), `${L}: the intro of an unheard conversation: "${introNew}"`);

  // ── The course end ──
  await seed(page, { ui, theme, share: 0.85 });
  await page.locator('.hero').waitFor();
  check(await page.locator('.cp-end-home').count() === 1, `${L}: no next-stage line on Home at 85%`);
  const endHome = await page.locator('.cp-end-home').innerText();
  check(he ? /\d+% מקורס הספרדית/.test(endHome) : /\d+% of the Spanish course/.test(endHome), `${L}: Home speaks of the language, not the course: "${endHome}"`);
  await nav(page, '#/progress');
  check(/(Next stage|השלב הבא)/.test(await page.locator('.cp-end').innerText()), `${L}: no next-stage card on Progress`);
  await seed(page, { ui, theme, share: 1 });
  await page.locator('.hero').waitFor();
  await page.locator('.cp-end-home .btn').click();
  await page.locator('.cp-page').waitFor();
  check((await page.locator('.cp-page h1').innerText()).trim() === (he ? 'הקורס הושלם' : 'Course complete'), `${L}: course-complete title`);
  // Every unit, those that list no situations yet by title, so the list is not shown as complete when it is not:
  // as the data is (every Spanish unit lists its situations since the back-fill), then with the first 40 units in
  // teaching order listing none (as es01–es40 did before it).
  for (const strip of [0, 40]) {
    if (strip) {
      await stripCando(page, strip);
      await nav(page, '#/');
      await nav(page, '#/course-end');
      await page.locator('.cp-page').waitFor();
    }
    const cover = await candoCover(page, 0);
    const rows = await page.locator('.cp-page .cp-cando').count(), bare = await page.locator('.cp-page .cp-cando.bare').count();
    check(rows === cover.of && bare === cover.of - cover.listed && (!strip || bare >= strip), `${L}: the course end does not list every unit (${strip} stripped): ${rows} of ${cover.of}, ${bare} by title, ${cover.of - cover.listed} expected`);
    const byTitle = await page.locator('.cp-page .hint', { hasText: he ? 'מופיעות לפי השם' : 'are shown by their title' }).count();
    check(byTitle === (cover.listed < cover.of ? 1 : 0), `${L}: the course end ${byTitle ? 'says' : 'does not say'} units are shown by title (${cover.listed} of ${cover.of} list their situations)`);
  }
  await stripCando(page, 0);
  await nav(page, '#/');
  await nav(page, '#/course-end');
  await page.locator('.cp-page').waitFor();
  const coming = await page.locator('.cp-page .cp-card', { has: page.locator('h2', { hasText: he ? 'אם הקורס יגדל' : 'If the course grows' }) }).innerText().catch(() => '');
  check(he ? /אם יתווספו/.test(coming) : /If more units are added/.test(coming), `${L}: the course end promises new units: "${coming}"`);
  check(await page.locator('.cp-res li').count() >= 3 && /(could not check|לא יכולנו לבדוק)/.test(await page.locator('.cp-check').innerText()), `${L}: places to go on, unmarked`);
  check(!(await overflow(page)), `${L}: the course end scrolls sideways`);
  check(!(await headingGap(page)), `${L}: course-end headings: ${await headingGap(page)}`);
  await shot(page, `${L}-course-end`);
  await page.locator('.cp-page .btn.ghost', { hasText: he ? 'לקבוע 5 דקות' : 'Make 5 minutes' }).click();
  check((await stored(page)).settings.minutes === 5, `${L}: maintenance mode does not set 5 minutes`);
  await page.locator('.cp-page .btn.primary', { hasText: he ? 'לתרגל 5 דקות' : 'Practise 5 minutes' }).click();
  await page.locator('.session').waitFor();
  check(/min=5/.test(page.url()), `${L}: maintenance practice is not 5 minutes`);
  // B22: the session's body is a named region that takes the focus on each step (an answer box takes it
  // itself), and a tab stop while the answer sheet is up (it scrolls under the sheet) or while it scrolls with
  // nothing in it to tab to: js/views/session.js.
  await page.locator('.s-body > *').first().waitFor();
  await page.waitForTimeout(150);
  const sb = await page.evaluate(() => {
    const b = document.querySelector('.s-body');
    const by = b.getAttribute('aria-labelledby');
    const bare = b.scrollHeight > b.clientHeight + 1 && !b.querySelector('a[href], button:not([disabled]), input:not([disabled]), textarea, select');
    return { role: b.getAttribute('role'), tab: b.getAttribute('tabindex'), sheet: !!document.querySelector('.s-foot .fb'), bare,
      name: ((by && document.getElementById(by)?.textContent) || b.getAttribute('aria-label') || '').trim(),
      focus: document.activeElement === b || (b.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) };
  });
  check(sb.role === 'region' && sb.name && sb.tab === (sb.sheet || sb.bare ? '0' : '-1') && (sb.sheet || sb.focus), `${L}: the session body is not a named region with the focus: ${JSON.stringify(sb)}`);
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.cp-page, .hero').first().waitFor();
  await nav(page, '#/');
  await page.locator('.hero').waitFor();
  check(await page.locator('.cp-end-home').count() === 0, `${L}: Home still points to the course end once it was seen`);

  // ── Settings ──
  await seed(page, { ui, theme, extra: {} });
  await page.evaluate(async () => {
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    st.courses.de = { started: 1, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: { 'de01:hallo|c': { s: 3, d: 5, due: 2, last: 1, reps: 1, lapses: 0 } }, intro: { 'de01:hallo': 1 }, units: {}, sk: {}, ext: {} };
    st.log.push([Date.now(), 'de', 'de01:hallo|c', 'listen-mc', 3, 0]);
    localStorage.setItem('daber.v1', JSON.stringify(st));
  });
  await page.reload();
  await nav(page, '#/settings');
  await page.locator('.set-row').first().waitFor();
  check(await page.locator('.kt-set').count() === 1 && await page.locator('.me-entry').count() === 1, `${L}: no weekly-conversation row or About me card`);
  const paceSeg = page.locator('.set-row', { hasText: he ? 'קצב' : 'Pace' }).locator('.seg');
  await paceSeg.locator('button').nth(1).click();
  check((await stored(page)).settings.retention === 0.85, `${L}: "Faster" does not set 85%`);
  const paceLine = await page.locator('.set-row', { hasText: he ? 'קצב' : 'Pace' }).locator('.sub').innerText();
  check(he ? /תשכחו קצת יותר/.test(paceLine) : /you will forget a few more/.test(paceLine), `${L}: the pace line says "${paceLine}"`);
  const sizeSeg = page.locator('.set-row', { hasText: he ? 'גודל טקסט' : 'Text size' }).locator('.seg');
  await sizeSeg.locator('button', { hasText: '150%' }).click();
  check(await page.evaluate(() => document.documentElement.style.fontSize) === '150%', `${L}: the text size is not applied`);
  await page.reload();
  await page.locator('.set-row').first().waitFor();
  check(await page.evaluate(() => document.documentElement.style.fontSize) === '150%', `${L}: the text size is lost on reload`);
  for (const r of ['#/settings', '#/', '#/progress']) {
    await nav(page, r);
    await page.waitForTimeout(250);
    check(!(await overflow(page)), `${L}: ${r} scrolls sideways at 150%`);
  }
  await shot(page, `${L}-progress-150`);
  await nav(page, '#/settings');
  await page.locator('.set-row', { hasText: he ? 'גודל טקסט' : 'Text size' }).locator('.seg button', { hasText: '100%' }).click();
  check(await page.evaluate(() => document.documentElement.style.fontSize) === '', `${L}: 100% does not restore the browser's size`);
  check(!(await headingGap(page)), `${L}: Settings headings: ${await headingGap(page)}`);
  // Start German again: confirmed in place, with a backup first.
  const deRow = page.locator('.cr-row', { hasText: he ? 'גרמנית' : 'German' });
  await deRow.locator('.cr-btns .btn').first().click();
  await deRow.locator('.cr-confirm').waitFor();
  check(/(backup|גיבוי)/.test(await deRow.locator('.cr-confirm').innerText()), `${L}: the reset is not confirmed with a backup first`);
  await shot(page, `${L}-settings-reset`);
  const [download] = await Promise.all([page.waitForEvent('download'), deRow.locator('.cr-confirm .btn.ghost').first().click()]);
  check(/daber-backup/.test(download.suggestedFilename()), `${L}: "Save a backup first" saves ${download.suggestedFilename()}`);
  await deRow.locator('.cr-confirm .btn.danger').click();
  await page.waitForTimeout(200);
  let st = await stored(page);
  check(Object.keys(st.courses.de.intro).length === 0 && !st.log.some((x) => x[1] === 'de') && Object.keys(st.courses.es.intro).length > 0, `${L}: starting German again: ${JSON.stringify(st.courses.de).slice(0, 120)}`);
  // …and remove it.
  const deRow2 = page.locator('.cr-row', { hasText: he ? 'גרמנית' : 'German' });
  await deRow2.locator('.cr-btns .btn.danger').click();
  await deRow2.locator('.cr-confirm .btn.danger').click();
  await page.waitForTimeout(200);
  st = await stored(page);
  check(!st.courses.de && st.course === 'es' && !!st.courses.es, `${L}: removing German: ${Object.keys(st.courses)}`);
  check(await page.locator('.cr-row').count() === 1, `${L}: German is still listed`);

  // ── Method page ──
  await nav(page, '#/method');
  await page.locator('.method').first().waitFor();
  const method = await page.locator('.page').innerText();
  check(he ? /מה אפשר לעשות ב-10 דקות/.test(method) && /150–260 שעות/.test(method) : /What 10 minutes can do/.test(method) && /about 60 hours a year/.test(method), `${L}: no "What 10 minutes can do" card`);
  check(!(await headingGap(page)), `${L}: method headings: ${await headingGap(page)}`);
  check(!/German takes longer|גרמנית לוקחת/.test(method), `${L}: the Spanish method page speaks of German`);

  // ── The literacy course ──
  await seed(page, { ui, theme, course: 'ru', units: 12 });
  await page.locator('.hero').waitFor();
  check(await page.locator('.rd-drill').count() === 1, `${L}: no Reading tile on the Russian Home`);
  check(he ? /לכתוב עכשיו/.test(await page.locator('.hm-phrases').innerText()) : /you can write now/.test(await page.locator('.hm-phrases').innerText()), `${L}: Russian headline`);
  await nav(page, '#/progress');
  await page.locator('.cp-level').waitFor();
  check(/(no CEFR level|לא טוען לרמת CEFR)/.test(await page.locator('.cp-level').innerText()), `${L}: the literacy course claims a level`);
  // Its unit texts are its main reading: 6 of the first 12 units have one, all read.
  const ruLevel = await page.locator('.cp-card', { has: page.locator('.cp-level') }).innerText();
  check(he ? /6 טקסטים שקראתם/.test(ruLevel) : /6 texts read/.test(ruLevel), `${L}: Russian texts read: "${ruLevel}"`);
  check(await page.locator('.meter-note').getAttribute('href') === '#/reading', `${L}: Russian connected reading does not lead to #/reading`);
  check(!(await overflow(page)), `${L}: Russian Progress scrolls sideways`);
  await shot(page, `${L}-progress-ru`);
  await nav(page, '#/method');
  await page.locator('.method').first().waitFor();
  const ruMethod = await page.locator('.page').innerText();
  check(he ? /אתם כבר מדברים רוסית/.test(ruMethod) && /מילים שאתם כבר אומרים/.test(ruMethod) : /You already speak Russian/.test(ruMethod) && /Words you already say, then sentences and texts/.test(ruMethod), `${L}: Russian method cards`);

  // The literacy course's checkpoint: a text not read before, and a self-assessment titled by skill, with no level.
  await nav(page, '#/checkpoint?n=1');
  await page.locator('.cp-intro').waitFor();
  const ruIntro = await page.locator('.cp-intro').innerText();
  check(he ? /טקסט שעוד לא קראתם/.test(ruIntro) : /a text you have not read/.test(ruIntro), `${L}: the Russian checkpoint intro: "${ruIntro}"`);
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.cp-text').waitFor();
  await page.locator('.s-foot .btn.primary').click();
  let ruAsked = 0;
  while (await page.locator('.cp-run .choices .choice').count() && ruAsked < 8) {
    await page.locator('.cp-run .choices .choice').first().click();
    await page.locator('.s-foot .btn.primary').click();
    ruAsked++;
  }
  if (await page.locator('.cp-run input.answer').count()) {
    await page.waitForTimeout(400);
    await page.locator('.cp-run input.answer').fill('да');
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.s-foot .btn.primary').click();
  }
  for (let k = 0; k < 3; k++) {
    await page.locator('.cp-clock').waitFor();
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.s-foot .btn.ghost').click();
    await page.locator('.cp-run .choices .choice').nth(1).click();
  }
  await page.locator('.cp-st').first().waitFor();
  const selfTitle = await page.locator('.cp-run h2').innerText();
  check(he ? /^קריאה וכתיבה/.test(selfTitle) : /^Reading and writing/.test(selfTitle), `${L}: the Russian self-assessment title: "${selfTitle}"`);
  check(!/A1|A2/.test(selfTitle) && await page.locator('.cp-st').count() === 2, `${L}: the Russian self-assessment names a level, or asks more than reading and writing`);
  for (let i = 0; i < 2; i++) await page.locator('.cp-st').nth(i).locator('.seg button').nth(2).click();
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.cp-result').waitFor();
  const ruResult = await page.locator('.cp-result').innerText();
  check(!/A1|A2/.test(ruResult) && (he ? /קריאה וכתיבה: "כן" ל-2 מתוך 2/.test(ruResult) : /Reading and writing: "yes" to 2 of 2/.test(ruResult)), `${L}: the Russian checkpoint result: "${ruResult}"`);
  await shot(page, `${L}-cp-ru-result`);

  // German takes longer: its method card says so.
  await seed(page, { ui, theme, course: 'de', units: 3 });
  await nav(page, '#/method');
  await page.locator('.method').first().waitFor();
  const deMethod = await page.locator('.page').innerText();
  check(he ? /גרמנית לוקחת יותר זמן/.test(deMethod) : /German takes longer/.test(deMethod), `${L}: the German method card does not say German takes longer`);
  await ctx.close();
}

// Home, when reviews fill the day: the slow-down hint in weeks (a date at today's time and at 15 minutes).
async function slowHint(browser, ui) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', (e) => errors.push(`slow hint: page error: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  await page.evaluate(async ({ DAY, ui }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { dayKey } = await import('./js/srs.js');
    const now = Date.now();
    const c = COURSES.es;
    const cs = { started: now - 40 * DAY, profile: { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    let k = 0;
    // 60 reviews due: a 10-minute day holds one new item, a 15-minute day two.
    for (const u of c.units.slice(0, 6)) for (const it of u.items) {
      cs.intro[it.id] = now - 30 * DAY;
      for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 5, d: 5, due: k++ < 60 ? now - DAY : now + 5 * DAY, last: now - 6 * DAY, reps: 4, lapses: 0 };
    }
    const days = {};
    for (let i = 1; i <= 5; i++) days[dayKey(now - i * DAY)] = { ms: 10 * 60000, n: 50, ok: 44, new: 1, by: { es: 10 * 60000 }, newBy: { es: 1 } };
    localStorage.setItem('daber.v1', JSON.stringify({ v: 1, ui, onboarded: true, course: 'es', settings: { minutes: 10 }, courses: { es: cs }, days, log: [], milestones: {}, ext: {} }));
  }, { DAY, ui });
  await page.reload();
  await page.locator('.hero').waitFor();
  const hint = await page.locator('section.callout', { has: page.locator('.btn', { hasText: /15/ }) }).innerText().catch(() => '');
  check(ui === 'he' ? /עם 15 דקות ביום תגיעו ליחידה \d+, .+, בסביבות .+ במקום .+\./.test(hint) : /With 15 minutes a day you would reach unit \d+, .+, around .+ instead of .+\./.test(hint), `${ui}: the slow-down hint is not in weeks: "${hint}"`);
  await page.close();
}

// First run: one line for each daily time, the chosen one marked.
async function onboarding(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`onboarding: page error: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'English' }).click();
  await page.locator('.pick.course', { hasText: 'Español' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.locator('.ob-mins').waitFor();
  const lines = await page.locator('.ob-mins li').allInnerTexts();
  check(lines.length === 4 && /5 min.*keeps what you know/.test(lines[0]) && /10 min.*steady/.test(lines[1]) && /15 min.*noticeably faster/.test(lines[2]), `onboarding: minute lines ${JSON.stringify(lines)}`);
  check(await page.locator('.ob-mins li.on').getAttribute('data-min') === '10', 'onboarding: the chosen time is not marked');
  await page.locator('.seg.wide button', { hasText: '15 min' }).click();
  check(await page.locator('.ob-mins li.on').getAttribute('data-min') === '15', 'onboarding: choosing 15 does not mark its line');
  check(!(await overflow(page)), 'onboarding scrolls sideways');
  await shot(page, 'onboarding-minutes');
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await run(browser, { ui: 'en', theme: 'light' });
    await run(browser, { ui: 'he', theme: 'dark' });
    await onboarding(browser);
    await slowHint(browser, 'en');
    await slowHint(browser, 'he');
  } catch (e) {
    errors.push('crashed: ' + (e.stack || e.message));
  }
  await browser.close();
  if (errors.length) {
    console.error(`progress2 e2e: ${errors.length} problem(s)\n  ` + errors.join('\n  '));
    process.exit(1);
  }
  console.log('progress2 e2e: OK');
})();
