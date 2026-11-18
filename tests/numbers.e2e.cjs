// Browser check of the numbers drill (W1-N, ROADMAP B7), with fake device voices and a fake recogniser:
//   · #/numbers: every level of the course, the one to move up from marked, closed ones with their unit;
//   · a round of 20 in the English interface, hearing: the words are spoken (never the digits), the digits keyed
//     on the keypad or a keyboard, right at once with the answer time, a miss shown both ways and heard again;
//     18 of 20 moves up — stored in cs.ext.num, shown on the list, points and time booked;
//   · clock times keyed as 1430, 14.30 and 2:30 (for "las dos y media"); a round stopped after five;
//   · reading: digits shown, typed digits refused, words typed, said through the recogniser (digits it writes
//     count as the number), a miss with the words shown and spoken;
//   · the Hebrew interface in dark mode: right-to-left, ranges and digits left-to-right, a whole round;
//   · the filler: a session whose plan has run out offers the round, then its summary;
//   · the literacy course (Russian): writing only, no phone level, spelling strict.
//   BASE=http://localhost:8093/ node tests/numbers.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

// opts: chrome — cancel() ends the utterance being spoken with an 'interrupted' error, as Chrome and Android do
// (Safari ends it normally); ms — how long an utterance lasts; synth: false — a device with no speech at all.
const fakes = (opts) => {
  const { chrome = false, ms = 40, synth: hasSynth = true } = opts || {};
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const list = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Anna', 'de-DE'], ['Ru', 'ru-RU'], ['Samantha', 'en-US']].map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => list,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) { if (chrome) u.onerror && u.onerror({ error: 'interrupted' }); else u.onend && u.onend(); } },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, voice: u.voice ? u.voice.name : '', rate: u.rate }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, ms); },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: hasSynth ? synth : undefined, configurable: true });
  // A recogniser that "hears" window.__say.
  class Rec {
    start() {
      const say = window.__say;
      setTimeout(() => {
        if (say == null) { this.onerror && this.onerror({ error: 'no-speech' }); return; }
        const f = [{ transcript: say }]; f.isFinal = true;
        this.onresult && this.onresult({ results: [f] });
        this.onend && this.onend();
      }, 60);
    }
    stop() {} abort() {}
  }
  window.SpeechRecognition = Rec; window.webkitSpeechRecognition = Rec;
};

// A learner of `course` who has finished every unit up to `upTo` (teaching order), with nothing due, today's
// new items used up, and today's connected listening, scene, sounds and quick-fire rounds already done — so a session's
// plan is empty and runs straight to the fillers.
async function seed(page, { ui = 'en', theme = 'light', course = 'es', upTo = 'es27', ext = {}, mic = true } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course, upTo, ext, mic }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { dayKey, dayStart } = await import('./js/srs.js');
    const { sources } = await import('./js/listen.js');
    const now = Date.now();
    const c = COURSES[course];
    const last = c.unitById[upTo].index;
    const cs = { started: now - 30 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: JSON.parse(JSON.stringify(ext)) };
    for (const u of c.units) {
      if (u.index > last) continue;
      cs.units[u.id] = now - 20 * DAY;
      cs.stories[u.id] = { ts: now - 10 * DAY, ok: 3, n: 3 };
      for (const it of u.items) {
        cs.intro[it.id] = now - 20 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
      // "Nothing due" includes the units' grammar drills and their message to answer (the early units have
      // them since the back-fill): every drill met and not due, every message answered and not due — else
      // drills and a reply would fill the plan and the fillers would never be reached.
      for (const d of u.drillItems || []) {
        cs.intro[d.id] = now - 9 * DAY;
        cs.cards[`${d.id}|p`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 9 * DAY, reps: 4, lapses: 0 };
      }
      if (u.reply) ((cs.ext.reply ||= { cards: {}, last: now - 9 * DAY }).cards[u.id] = { s: 20, d: 5, due: now + 20 * DAY, last: now - 9 * DAY, reps: 2, lapses: 0 });
    }
    const cards = {};
    for (const s of sources(c)) cards[s.id] = { s: 10, d: 5, due: now + 10 * DAY, last: now - 3600e3, reps: 1, lapses: 0 };
    cs.ext.listen = { cards, meta: {} };
    // (today's scene done: an hour ago, or at the start of the app's day when that is later — a day starts at
    // 04:00, so in the hour after it "an hour ago" would be yesterday's and the day's scene would be offered)
    cs.ext.scenes = { cards: {}, meta: {}, last: Math.max(now - 3600e3, dayStart(now)) };
    // (this week's quick-fire round done an hour ago: the plan offers no other this week)
    if (!cs.ext.fluency) cs.ext.fluency = { quick: [{ ts: now - 3600e3, n: 15, ok: 15, fast: 15, lat: [] }], retell: [] };
    cs.ext.sounds = Object.fromEntries((c.sounds || []).map((x) => [x.id, { days: [{ d: dayKey(now), n: 20, ok: 20 }] }]));
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic, aiKey: '', aiModel: '' },
      courses: { [course]: cs }, days: { [dayKey(now)]: { ms: 0, n: 0, ok: 0, new: 99, newBy: { [course]: 99 }, by: {} } }, log: [], milestones: {}, plan: null, backupAt: now };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, theme, course, upTo, ext, mic });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
  // What a reading says, worked back from numbers.js (the test's own key; the app never shows it).
  await page.evaluate(async () => {
    const N = await import('./js/numbers.js');
    const cache = {};
    window.__key = (kind, text, lang) => {
      const k = kind + lang;
      if (!cache[k]) {
        const m = new Map();
        const add = (list, v) => list.forEach((r) => { if (!m.has(r)) m.set(r, v); });
        if (kind === 'int') for (let n = 0; n <= 9999; n++) add([N.cardinal(n, lang)], String(n));
        if (kind === 'time') for (let h = 0; h < 24; h++) for (let mi = 0; mi < 60; mi++) add(N.time(h, mi, lang), `${h}:${String(mi).padStart(2, '0')}`);
        if (kind === 'price') for (let e = 0; e < 1000; e++) for (const c of [0, 10, 20, 25, 30, 40, 45, 50, 60, 70, 75, 80, 90, 95, 99]) if (e || c) add(N.price(e, c, lang), `${e},${String(c).padStart(2, '0')}`);
        cache[k] = m;
      }
      return cache[k].get(text) ?? null;
    };
    window.__words = (kind, shown, lang) => {
      const s = shown.replace(/ /g, ' ');
      if (kind === 'int') return N.cardinal(Number(s), lang);
      if (kind === 'price') { const m = /(\d+)(?:,(\d{2}))?/.exec(s); return N.price(Number(m[1]), Number(m[2] || 0), lang)[0]; }
      return null;
    };
  });
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const spokenCount = (page) => page.evaluate(() => window.__spoken.length);
const lastSpoken = (page) => page.evaluate(() => window.__spoken[window.__spoken.length - 1]);
// The eyebrow as written (its parts are flex items in capitals: innerText would give "0–20\n· LISTENING").
const eyebrow = (page) => page.locator('.num-eyebrow').first().evaluate((el) => el.textContent.replace(/\s+/g, ' ').trim());

// Plays a hearing round on screen. answer(i, said, key) → the digits to key (null: "I don't know");
// via(i) → 'pad' | 'keys'. Returns { n, rights, misses, spoken: [texts] }.
async function hearRound(page, { kind = 'int', lang = 'es-ES', answer = (i, said, key) => key, via = (i) => (i % 2 ? 'keys' : 'pad'), max = 20, onTrial = null } = {}) {
  const out = { n: 0, rights: 0, misses: 0, spoken: [] };
  for (let i = 0; i < max; i++) {
    const trial = page.locator('.num-trial');
    if (!(await trial.count())) break;
    await page.locator('.num-pad .num-key:enabled').first().waitFor({ timeout: 4000 });
    // the number is spoken a moment (200 ms) after the trial is shown; the fake voice takes 40 ms
    await page.waitForTimeout(320);
    const said = (await lastSpoken(page))?.text || '';
    out.spoken.push(said);
    check(!/\d/.test(said), `trial ${i + 1}: digits spoken: "${said}"`);
    const key = await page.evaluate(([k, s, l]) => window.__key(k, s, l), [kind, said, lang]);
    check(key !== null, `trial ${i + 1}: "${said}" is not a numbers.js reading`);
    const typed = answer(i, said, key);
    if (onTrial) await onTrial(i, said, key);
    if (typed === null) {
      await page.locator('.s-foot .btn.link', { hasText: /know|מושג/ }).click();
    } else if (via(i) === 'pad') {
      for (const ch of typed) await page.locator('.num-pad .num-key', { hasText: new RegExp('^' + ch.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '$') }).click();
      await page.locator('.s-foot .btn.primary').click();
    } else {
      await page.keyboard.type(typed);
      await page.keyboard.press('Enter');
    }
    out.n++;
    const status = page.locator('.num-status');
    await status.locator('.num-verdict').waitFor({ timeout: 3000 });
    const text = await status.innerText();
    const right = typed !== null && /Right|נכון/.test(text);
    if (right) {
      out.rights++;
      check(/\d\.\d (s|שנ׳)/.test(text), `trial ${i + 1}: no answer time: ${text}`);
    } else {
      out.misses++;
      const n0 = await spokenCount(page);
      await page.waitForFunction((k) => window.__spoken.length > k, n0, { timeout: 2000 }).catch(() => errors.push(`trial ${i + 1}: a miss is not heard again`));
      check(/It was|זה היה/.test(text), `trial ${i + 1}: a miss does not show the number: ${text}`);
    }
    check((await status.locator('.tl').innerText()).trim() === said, `trial ${i + 1}: the words are shown after the answer`);
    if (OUT && i === 0) await shot(page, `${lang.slice(0, 2)}-hear-verdict`);
    // Next (a right answer also moves on by itself after a second)
    await page.locator('.s-foot .btn.primary', { hasText: /^(Next|הבא)$/ }).click({ timeout: 800 }).catch(() => {});
  }
  return out;
}

(async () => {
  const browser = await chromium.launch();
  const open = async ({ theme = 'light', speech = {} } = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: theme === 'dark' ? 'dark' : 'light' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    await page.addInitScript(fakes, speech);
    await page.goto(base);
    return page;
  };

  // ── 1. The list of levels (English) ───────────────────────────────────────
  let page = await open();
  await seed(page, { upTo: 'es27' });
  await page.evaluate(() => { location.hash = '#/numbers'; });
  await page.locator('.num-levels').waitFor();
  check(await page.title() === 'Numbers · Daber', 'title: ' + await page.title());
  check(await page.locator('.num-level').count() === 7, 'seven levels in Spanish');
  check(await page.locator('.num-level.next .num-lv-name').innerText() === '0–20', 'the first level is next');
  check(await page.locator('.num-level.open').count() === 5, 'five open at es27: ' + await page.locator('.num-level.open').count());
  const big = page.locator('.num-level', { hasText: '100–9,999' });
  check(/Opens after unit \d+: Renting a flat/.test(await big.innerText()), 'a closed level names its unit: ' + await big.innerText());
  check(await page.locator('.num-level.open').first().locator('.num-start').count() === 2, 'two directions');
  check(!(await overflow(page)), 'list: horizontal overflow');
  await shot(page, 'a1-list-en');

  // ── 2. A hearing round, 18 of 20 ──────────────────────────────────────────
  const xp0 = (await stored(page)).courses.es.xp || 0;
  await page.locator('.num-level.next .num-start').first().click();
  await page.locator('.num-trial').waitFor();
  check(/0–20 · Listening · 1 of 20/.test(await eyebrow(page)), 'eyebrow: ' + await eyebrow(page));
  check(await page.locator('.num-display').getAttribute('dir') === 'ltr' && await page.locator('.num-pad').getAttribute('dir') === 'ltr', 'digits left-to-right');
  await shot(page, 'a2-hear-trial');
  // (a miss on trials 4 and 9: keyed wrong once, "I don't know" once)
  const r1 = await hearRound(page, { answer: (i, said, key) => (i === 3 ? String((Number(key) + 1) % 21) : i === 8 ? null : key) });
  check(r1.n === 20 && r1.rights === 18 && r1.misses === 2, `round: ${JSON.stringify({ n: r1.n, rights: r1.rights, misses: r1.misses })}`);
  check(new Set(r1.spoken).size >= 12, 'numbers vary: ' + r1.spoken.join(','));
  await page.locator('.num-sum').waitFor();
  const sum = await page.locator('.num-sum').innerText();
  check(/18 of 20 right/.test(sum), 'summary count: ' + sum);
  check(/Typical answer time: \d\.\d s/.test(sum), 'summary time: ' + sum);
  check(/90% or more: on to the next level/.test(sum), 'moves up: ' + sum);
  check(await page.locator('.num-missed li').count() === 2, 'the two misses listed');
  check(await page.locator('.s-foot .btn', { hasText: 'Next level' }).count() === 1, 'next level offered');
  let st = await stored(page);
  const rec = st.courses.es.ext.num?.n20;
  check(rec && rec.n === 20 && rec.ok === 18 && rec.up === true && rec.d === 'hear' && rec.ms > 0 && rec.k === 1, 'stored: ' + JSON.stringify(rec));
  check((st.courses.es.xp || 0) - xp0 === 4, 'points: ' + ((st.courses.es.xp || 0) - xp0));
  check(Object.values(st.days)[0].ms > 0 || Object.values(st.days).some((d) => d.ms > 0), 'time booked');
  await shot(page, 'a3-summary');
  await page.locator('.s-foot .btn', { hasText: 'All levels' }).click();
  await page.locator('.num-levels').waitFor();
  check(/Passed/.test(await page.locator('.num-level').first().innerText()), 'n20 passed on the list');
  check(/Last round: 18 of 20 right · typical answer \d\.\d s · today/.test(await page.locator('.num-level').first().innerText()), 'last round on the list: ' + await page.locator('.num-level').first().innerText());
  check((await page.locator('.num-level.next .num-lv-name').innerText()) === '0–100', 'now 0–100 is next');

  // ── 3. Clock times: 1430, 14.30, 2:30; stopped after five ─────────────────
  await page.evaluate(() => { location.hash = '#/numbers?level=time&dir=hear'; });
  await page.locator('.num-trial').waitFor();
  check(await page.locator('.num-sep').innerText() === ':', 'the separator key is a colon for times');
  const forms = [];
  await hearRound(page, {
    kind: 'time', max: 5, via: () => 'keys',
    answer: (i, said, key) => {
      const [h, m] = key.split(':');
      // the key is the first hour that reads so: a 12-hour reading gives the morning hour
      const f = [`${h}${m}`, `${h}.${m}`, `${h}:${m}`, `${Number(h) + 12}:${m}`, `${h}h${m}`][i];
      const twelve = !/catorce|quince|dieciséis|diecisiete|dieciocho|diecinueve|veinte|veintiuna|veintidós|veintitrés|trece|cero|mediod|medianoche/.test(said);
      forms.push(f);
      return i === 3 && !twelve ? `${h}:${m}` : f;
    },
  });
  check(await page.locator('.num-verdict.bad').count() === 0, 'every form of a time accepted: ' + forms.join(' '));
  await page.locator('.s-foot .btn.link', { hasText: 'Stop the round' }).click();
  await page.locator('.num-sum').waitFor();
  check(/Only a full round of 20 counts/.test(await page.locator('.num-sum').innerText()), 'a stopped round says it does not move up');
  st = await stored(page);
  check(st.courses.es.ext.num.time?.n === 5 && !st.courses.es.ext.num.time.up, 'a round of five stored, not passed: ' + JSON.stringify(st.courses.es.ext.num.time));
  await page.locator('.s-foot .btn', { hasText: 'All levels' }).click();
  await page.locator('.num-levels').waitFor();

  // ── 4. Reading: typed and said ────────────────────────────────────────────
  await page.evaluate(() => { location.hash = '#/numbers?level=price&dir=read'; });
  await page.locator('.num-trial').waitFor();
  check(/Reading aloud/.test(await eyebrow(page)), 'reading eyebrow: ' + await eyebrow(page));
  const shown1 = await page.locator('.num-big').innerText();
  check(/^\d+(,\d{2})? €$/.test(shown1.replace(/ /g, ' ')), 'a price as written in Spain: ' + shown1);
  check(await page.locator('.num-mic').count() === 1, 'a microphone to say it');
  const n0 = await spokenCount(page);
  await page.locator('.num-input').fill(shown1.replace(/[^\d,]/g, ''));
  await page.locator('.s-foot .btn.primary').click();
  check(/In words, please/.test(await page.locator('.num-status').innerText()), 'digits refused');
  check(!(await page.locator('.num-input').isDisabled()), 'and the answer box stays open');
  await page.locator('.num-input').fill(await page.evaluate((s) => window.__words('price', s, 'es-ES'), shown1));
  await page.keyboard.press('Enter');
  await page.locator('.num-verdict').waitFor();
  check(/Right · \d\.\d s/.test(await page.locator('.num-status').innerText()), 'typed words right');
  await shot(page, 'a4-read-right');
  await page.locator('.s-foot .btn.primary').click();
  // said: the recogniser writes the digits
  const shown2 = await page.locator('.num-big').innerText();
  await page.evaluate((s) => { window.__say = s.replace(/ /g, ' '); }, shown2);
  await page.locator('.num-mic').click();
  await page.locator('.num-verdict').waitFor();
  check(/Right/.test(await page.locator('.num-status').innerText()), 'said (digits from the recogniser) right: ' + shown2);
  await page.locator('.s-foot .btn.primary').click();
  // said wrong: another number in words
  await page.evaluate(() => { window.__say = 'mil euros'; });
  await page.locator('.num-mic').click();
  await page.locator('.num-wordline').waitFor();
  const miss = await page.locator('.num-status').innerText();
  check(/In words/.test(miss) && /Heard/.test(miss), 'a miss shows the words and what was heard: ' + miss);
  await page.waitForTimeout(400);
  check((await spokenCount(page)) > n0, 'the words are spoken after a miss');
  await shot(page, 'a5-read-miss');
  await page.locator('.s-foot .btn.link', { hasText: 'Stop the round' }).click();
  await page.waitForFunction(() => location.hash === '#/numbers');
  st = await stored(page);
  check(!st.courses.es.ext.num.price, 'three answers: nothing recorded');
  await page.context().close();

  // ── 5. Hebrew, dark: a whole round ───────────────────────────────────────
  page = await open({ theme: 'dark' });
  await seed(page, { ui: 'he', theme: 'dark', upTo: 'es27' });
  await page.evaluate(() => { location.hash = '#/numbers'; });
  await page.locator('.num-levels').waitFor();
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'Hebrew is right-to-left');
  check(await page.title() === 'מספרים · Daber', 'Hebrew title: ' + await page.title());
  const range = page.locator('.num-level').first().locator('.num-range');
  check(await range.getAttribute('dir') === 'ltr' && (await range.innerText()) === '0–20', 'a range stays left-to-right');
  check(/הבא בתור/.test(await page.locator('.num-level.next').innerText()), 'next in Hebrew');
  check(/ייפתח אחרי יחידה \d+/.test(await page.locator('.num-level', { hasText: '100–9,999' }).innerText()), 'closed in Hebrew');
  check(!(await overflow(page)), 'Hebrew list: horizontal overflow');
  await shot(page, 'b1-list-he-dark');
  await page.locator('.num-level.next .num-start').first().click();
  await page.locator('.num-trial').waitFor();
  check(/0–20 · הקשבה · 1 מתוך 20/.test(await eyebrow(page)), 'Hebrew eyebrow: ' + await eyebrow(page));
  await shot(page, 'b2-trial-he-dark');
  const r2 = await hearRound(page, { via: (i) => (i % 3 ? 'pad' : 'keys') });
  check(r2.n === 20 && r2.rights === 20, 'Hebrew round: ' + JSON.stringify({ n: r2.n, rights: r2.rights }));
  await page.locator('.num-sum').waitFor();
  const sumHe = await page.locator('.num-sum').innerText();
  check(/20 מתוך 20 נכונות/.test(sumHe) && /זמן תשובה אופייני/.test(sumHe) && /90% ומעלה/.test(sumHe), 'Hebrew summary: ' + sumHe);
  check(!(await overflow(page)), 'Hebrew summary: horizontal overflow');
  await shot(page, 'b3-summary-he-dark');
  // Reading in Hebrew: the digits stay left-to-right
  await page.evaluate(() => { location.hash = '#/numbers?level=time&dir=read'; });
  await page.locator('.num-trial').waitFor();
  check(await page.locator('.num-big .num-digits').getAttribute('dir') === 'ltr', 'digits isolated left-to-right');
  check(/^\d{1,2}:\d{2}$/.test(await page.locator('.num-big').innerText()), 'a time reads 14:30 in Hebrew too: ' + await page.locator('.num-big').innerText());
  check(!(await overflow(page)), 'Hebrew reading: horizontal overflow');
  await shot(page, 'b4-read-he-dark');
  await page.context().close();

  // ── 6. The filler in a session ────────────────────────────────────────────
  page = await open();
  await seed(page, { upTo: 'es06' });
  await page.evaluate(() => { location.hash = '#/session'; });
  await page.locator('.num-trial').waitFor({ timeout: 8000 }).catch(() => errors.push('session: no numbers round when the plan runs out'));
  if (await page.locator('.num-trial').count()) {
    check(/0–20 · Listening/.test(await eyebrow(page)), 'session round: the level to move up from, hearing first: ' + await eyebrow(page));
    await shot(page, 'c1-session-round');
    const r3 = await hearRound(page, {});
    check(r3.n === 20 && r3.rights === 20, 'session round: ' + JSON.stringify({ n: r3.n, rights: r3.rights }));
    await page.locator('.num-sum').waitFor();
    await page.locator('.s-foot .btn.primary', { hasText: 'Continue' }).click();
    await page.locator('.session h2').first().waitFor();
    st = await stored(page);
    check(st.courses.es.ext.num?.n20?.n === 20, 'session round stored');
    check(Object.values(st.days).some((d) => d.ms > 0), 'session time booked');
    // a second session today: no second round
    await page.evaluate(() => { location.hash = '#/'; });
    await page.locator('.page').first().waitFor();
    await page.evaluate(() => { location.hash = '#/session'; });
    await page.waitForTimeout(800);
    check(await page.locator('.num-trial').count() === 0, 'one filler round a day');
  }
  await page.context().close();

  // ── 7. The literacy course: writing only ─────────────────────────────────
  page = await open();
  await seed(page, { course: 'ru', upTo: 'ru15' });
  await page.evaluate(() => { location.hash = '#/numbers'; });
  await page.locator('.num-levels').waitFor();
  check(await page.locator('.num-level').count() === 6, 'no phone level in Russian');
  check(/Number words/.test(await page.locator('.lead').innerText()), 'the writing lead');
  check(await page.locator('.num-level.open').first().locator('.num-start').count() === 1 && /Write the digits in words/.test(await page.locator('.num-start').first().innerText()), 'one direction: writing');
  await page.locator('.num-start').first().click();
  await page.locator('.num-trial').waitFor();
  check(await page.locator('.kbd').count() === 1, 'the course\'s own keyboard');
  check(await page.locator('.num-mic').count() === 0, 'no microphone: writing is the point');
  for (let i = 0; i < 3; i++) {
    const n = Number(await page.locator('.num-big').innerText());
    const right = await page.evaluate(async (x) => (await import('./js/numbers.js')).cardinal(x, 'ru-RU'), n);
    // the second answer leaves out the soft sign, or drops a letter (a spelling slip is wrong here)
    const soft = right.includes('ь');
    await page.locator('.num-input').fill(i === 1 ? (soft ? right.replace('ь', '') : right.slice(0, -1)) : right);
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.num-status .num-wordline, .num-status .num-verdict').first().waitFor();
    const text = await page.locator('.num-status').innerText();
    check(i === 1 ? !/Right/.test(text) : /Right/.test(text), `ru answer ${i + 1}: ${text}`);
    // a left-out soft sign is explained by its rule (unit 11), as in a session
    if (i === 1 && soft) check(/soft sign/.test(await page.locator('.num-why').first().innerText().catch(() => '')), 'the rule a misspelling breaks: ' + text);
    if (i === 1) await shot(page, 'd1-ru-miss');
    await page.locator('.s-foot .btn.primary').click();
  }
  await page.context().close();

  // ── 8. Chrome's speech: a play cut short is not a missing voice ───────────
  // On Chrome and Android, cancel() ends the utterance being spoken with an 'interrupted' error. Hear it again
  // (or 0.7×) while the number is still being said, or a quick answer, must not show the words or say "no voice".
  page = await open({ speech: { chrome: true, ms: 1500 } });
  await seed(page, { upTo: 'es27' });
  await page.evaluate(() => { location.hash = '#/numbers?level=n20&dir=hear'; });
  await page.locator('.num-trial').waitFor();
  await page.waitForTimeout(500); // the number is being said (1.5 s)
  await page.locator('button[aria-label="Hear it again"]').click();
  await page.waitForTimeout(300);
  check(!(await page.locator('.num-shown').isVisible()) && !(await page.locator('.num-note').isVisible()), 'replay mid-number: the words stay hidden, no "no voice" note');
  await page.locator('button[aria-label="Play slowly"]').first().click();
  await page.waitForTimeout(300);
  check(!(await page.locator('.num-shown').isVisible()) && !(await page.locator('.num-note').isVisible()), 'slower mid-number: the words stay hidden');
  await page.waitForTimeout(2200); // the slow play ends normally
  check(!(await page.locator('.num-note').isVisible()), 'no note once heard');
  // a quick wrong answer: the replay after the miss cuts the first play short
  await page.locator('.s-foot .btn.link', { hasText: 'Stop the round' }).click();
  await page.locator('.num-trial').waitFor({ state: 'detached' });
  await page.evaluate(() => { location.hash = '#/numbers?level=n100&dir=hear'; });
  await page.locator('.num-trial').waitFor();
  await page.waitForTimeout(400);
  await page.keyboard.type('1');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);
  check(!(await page.locator('.num-note').isVisible()) && !(await page.locator('.num-shown').isVisible()), 'a quick wrong answer: no "no voice" note, the words once (in the verdict)');
  check(await page.locator('.num-status .tl').count() === 1, 'the words once, in the verdict');
  await shot(page, 'e1-chrome-quick-miss');
  await page.context().close();

  // ── 9. No voice, no microphone: what is offered says so ──────────────────
  page = await open({ speech: { synth: false } });
  await seed(page, { upTo: 'es27', mic: false });
  await page.evaluate(() => { location.hash = '#/numbers'; });
  await page.locator('.num-levels').waitFor();
  const btns = await page.locator('.num-level.open').first().locator('.num-start').allInnerTexts();
  check(btns.length === 1 && /Write the digits in words/.test(btns[0]), 'no voice: no hearing; mic off: written, not said — ' + btns.join(' | '));
  await page.evaluate(() => { location.hash = '#/numbers?level=n20&dir=hear'; });
  await page.waitForFunction(() => location.hash === '#/numbers').catch(() => errors.push('no voice: a hearing address does not fall back to the list'));
  await page.locator('.num-level.open .num-start').first().click();
  await page.locator('.num-trial').waitFor();
  check(/0–20 · Writing · 1 of 20/.test(await eyebrow(page)), 'eyebrow: writing — ' + await eyebrow(page));
  check(/Write it in words/.test(await page.locator('.num-prompt .label').innerText()) && await page.locator('.num-mic').count() === 0, 'asked to write it, no microphone');
  await page.context().close();

  // ── 10. Sound switched off mid-round: recorded as what most of it was ─────
  page = await open();
  await seed(page, { upTo: 'es06' });
  await page.evaluate(() => { location.hash = '#/session'; });
  await page.locator('.num-trial').waitFor({ timeout: 8000 });
  await hearRound(page, { max: 12 });
  await page.locator('.num-pad').waitFor();
  await page.locator('button[aria-label="Sound and speaking"]').click();
  await page.locator('.s-opts .s-opt').first().locator('button').click();
  await page.locator('.num-big').waitFor();
  check(/Sound is off/.test(await page.locator('.num-status').innerText()), 'the rest of the round is reading');
  for (let k = 0; k < 8; k++) {
    const shown = (await page.locator('.num-big').innerText()).trim();
    await page.locator('.num-input').fill(await page.evaluate((x) => window.__words('int', x, 'es-ES'), shown));
    await page.keyboard.press('Enter');
    await page.locator('.num-status .num-verdict').waitFor();
    await page.locator('.s-foot .btn.primary', { hasText: /^Next$/ }).click({ timeout: 1000 }).catch(() => {});
    if (k < 7) await page.locator('.num-input:enabled').waitFor();
  }
  await page.locator('.num-sum').waitFor();
  st = await stored(page);
  check(st.courses.es.ext.num?.n20?.n === 20 && st.courses.es.ext.num.n20.d === 'hear', '12 heard, 8 read: recorded as hearing — ' + JSON.stringify(st.courses.es.ext.num?.n20));
  await page.context().close();

  await browser.close();
  if (errors.length) {
    console.error('numbers e2e: ' + errors.length + ' problem(s):\n  ' + errors.join('\n  '));
    process.exit(1);
  }
  console.log('numbers e2e: ok');
})().catch((e) => { console.error(e); process.exit(1); });
