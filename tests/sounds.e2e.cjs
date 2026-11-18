// Browser check of hearing the sounds and recording yourself (W1-S, ROADMAP B5, B6), with fake device
// voices (three Spanish ones: two from Spain, one from Mexico) and a fake microphone (MediaRecorder,
// getUserMedia and audio playback; there is no microphone in a test browser):
//   · the Sounds screen: every contrast, the regional one marked, its tip and example;
//   · a round of 20 from it: one word per trial in varied voices and speeds, right/wrong at once, both heard
//     after a miss, the count, stored per contrast and day, then shown on the screen;
//   · record and compare: record → the voice, the take, the voice again; the microphone released; nothing
//     of the take stored;
//   · a round inside a daily session (the `sounds` slot), and none once a round was done today;
//   · one voice only: the note; no MediaRecorder: no record button, the round still works;
//   · shadowing a whole conversation (shadowLines, for the story reveal): each line at 0.9×, a turn, both;
//   · the record button in a session's feedback after a sentence said (W1-E's insertion), in both interfaces;
//   · the record button in a story's "Shadow 2 lines" (W1-L) and a scene's transcript row (W1-T): on a line
//     of its own under the text, the language's tip once per screen;
//   · the voice list arriving late: the regional contrast waits for it, then can be practised;
//   · sound switched off and on while a round's result is shown: the round is recorded once;
//   · the Hebrew interface in dark mode at phone size: right-to-left, the words left-to-right, no overflow.
//   BASE=http://localhost:8093/ node tests/sounds.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

// voices: [name, lang]; recorder: false = no MediaRecorder at all.
// voiceDelay: the voice list comes that many ms after the page (as on many phones), with 'voiceschanged';
// 'manual': only when the test calls window.__voicesNow() (the app may take longer to load than any fixed delay).
const fakes = ({ voices, recorder, voiceDelay = 0 }) => {
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const list = voices.map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  let ready = !voiceDelay;
  const onChange = [];
  const arrive = () => { if (ready) return; ready = true; onChange.forEach((fn) => fn()); };
  window.__voicesNow = arrive;
  if (Number(voiceDelay) > 0) setTimeout(arrive, voiceDelay);
  const synth = {
    cur: null, tm: 0,
    getVoices: () => (ready ? list : []),
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, voice: u.voice ? u.voice.name : '', rate: u.rate, at: Date.now() }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 60); },
    addEventListener(name, fn) { if (name === 'voiceschanged') onChange.push(fn); }, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.__events = [];
  window.__tracksStopped = 0;
  window.__micOpen = 0;
  if (recorder === false) {
    delete window.MediaRecorder;
    try { Object.defineProperty(window, 'MediaRecorder', { value: undefined, configurable: true, writable: true }); } catch { /* gone */ }
  } else {
    class FakeRecorder {
      constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || 'audio/webm'; this.state = 'inactive'; }
      static isTypeSupported(m) { return /^audio\/webm/.test(m); }
      start() { this.state = 'recording'; window.__events.push('rec-start'); }
      stop() {
        if (this.state === 'inactive') return;
        this.state = 'inactive';
        window.__events.push('rec-stop');
        const blob = new Blob(['fake take'], { type: this.mimeType });
        setTimeout(() => { this.ondataavailable && this.ondataavailable({ data: blob }); this.onstop && this.onstop(); }, 10);
      }
    }
    window.MediaRecorder = FakeRecorder;
    if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: {}, configurable: true });
    navigator.mediaDevices.getUserMedia = async () => {
      window.__micOpen++;
      window.__events.push('mic-open');
      return { getTracks: () => [{ stop() { window.__tracksStopped++; window.__micOpen--; window.__events.push('mic-close'); } }] };
    };
  }
  // Playing a take: noted, and over a moment later (a fake take is not real audio).
  HTMLMediaElement.prototype.play = function () {
    window.__events.push('play-take');
    setTimeout(() => this.dispatchEvent(new Event('ended')), 40);
    return Promise.resolve();
  };
  HTMLMediaElement.prototype.pause = function () {};
};

// A learner of Spanish who has learnt units 1–5 (nothing due), started 20 days ago, today's new items used up.
// The session then holds nothing but what the slots plan.
async function seed(page, { ui = 'en', theme = 'light', ext = {}, minutes = 10 } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, ext, minutes }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { dayKey } = await import('./js/srs.js');
    const now = Date.now();
    const c = COURSES.es;
    const cs = { started: now - 20 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext };
    for (const u of c.units.slice(0, 5)) {
      cs.units[u.id] = now - 15 * DAY;
      // (its conversation heard yesterday: no new story today, and nothing to hear again yet)
      cs.stories[u.id] = { ts: now - DAY, ok: 3, n: 3 };
      for (const it of u.items) {
        cs.intro[it.id] = now - 15 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
      // "Nothing due" includes the units' grammar drills and their message to answer (the early units have
      // them since the back-fill): every drill met and not due, every message answered and not due — else
      // drills and a reply would open the session, not what the slots plan.
      for (const d of u.drillItems || []) {
        cs.intro[d.id] = now - 14 * DAY;
        cs.cards[`${d.id}|p`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
      if (u.reply) ((cs.ext.reply ||= { cards: {}, last: now - 10 * DAY }).cards[u.id] = { s: 20, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 2, lapses: 0 });
    }
    // (nothing else due includes the library texts open to this learner — heard yesterday — and the week's
    // quick-fire, done yesterday: in five minutes the packages have room for one step, js/engine.js PACKAGE_SHARE)
    const L = await import('./js/listen.js');
    cs.ext.listen ||= { cards: {}, meta: {} };
    for (const x of L.unreadTexts(c, cs)) cs.ext.listen.cards[x.id] = { s: 9, d: 5, due: now + 20 * DAY, last: now - DAY, reps: 1, lapses: 0 };
    cs.ext.fluency ||= { quick: [{ ts: now - DAY, n: 10, ok: 8, fast: 6, lat: [2100] }], retell: [] };
    const st = { v: 1, ui, onboarded: true, course: 'es', settings: { minutes, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic: false, aiKey: '', aiModel: '' },
      courses: { es: cs }, days: { [dayKey(now)]: { ms: 0, n: 0, ok: 0, new: 99, newBy: { es: 99 }, by: {} } }, log: [], milestones: {}, plan: null, backupAt: now };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, theme, ext, minutes });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

// Plays the round on screen: answers every trial from what was spoken, wrongly where `wrong(i)`. Returns
// { n, voices, rates, bothAfterMiss } — the voices and rates heard, and whether a miss played both words.
async function playRound(page, { wrong = () => false, max = 20 } = {}) {
  const voices = new Set(), rates = [];
  let n = 0, bothAfterMiss = true, shown = true;
  for (let i = 0; i < max; i++) {
    const words = page.locator('.snd-word:enabled');
    if (!(await words.count())) break;
    // the word is spoken a moment after the trial is shown
    await page.waitForFunction((k) => window.__spoken.length > k, await page.evaluate(() => window.__spoken.length)).catch(() => {});
    const last = await page.evaluate(() => window.__spoken[window.__spoken.length - 1]);
    const texts = await words.allInnerTexts();
    if (!texts.includes(last.text)) { shown = false; errors.push(`trial ${i + 1}: heard "${last.text}", shown ${texts.join(' / ')}`); }
    voices.add(last.voice);
    rates.push(last.rate);
    const miss = wrong(i);
    const pick = miss ? texts.find((x) => x !== last.text) : last.text;
    const before = await page.evaluate(() => window.__spoken.length);
    await page.locator('.snd-word', { hasText: new RegExp('^' + pick.replace(/[.?¿*+()[\]\\^$|]/g, '\\$&') + '$') }).click();
    n++;
    if (miss) {
      check(await page.locator('.snd-word.wrong').count() === 1 && await page.locator('.snd-word.right').count() === 1, `trial ${i + 1}: a miss is not marked at once`);
      await page.waitForFunction((k) => window.__spoken.length >= k + 2, before, { timeout: 3000 }).catch(() => {});
      const after = await page.evaluate((k) => window.__spoken.slice(k).map((s) => s.text), before);
      if (!(after.includes(texts[0]) && after.includes(texts[1]))) bothAfterMiss = false;
      if (OUT && i < 3) await shot(page, 'b2-miss');
      await page.locator('.s-foot .btn.primary').click();
    } else {
      check(await page.locator('.snd-word.right').count() === 1, `trial ${i + 1}: a right answer is not marked`);
      // (it moves on by itself; the button does the same)
      await page.locator('.s-foot .btn.primary').click().catch(() => {});
    }
    await page.waitForTimeout(30);
  }
  return { n, voices, rates, bothAfterMiss, shown };
}

(async () => {
  const browser = await chromium.launch();
  const ES = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Paulina', 'es-MX'], ['Anna', 'de-DE'], ['Samantha', 'en-US']];
  const open = async (opts) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    await page.addInitScript(fakes, opts);
    await page.goto(base);
    return page;
  };

  // ── 1. The Sounds screen ──────────────────────────────────────────────────
  let page = await open({ voices: ES, recorder: true });
  await seed(page);
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-page h1').waitFor();
  check(await page.title() === 'Sounds · Daber', 'title: ' + await page.title());
  check(await page.locator('.snd-item').count() === 4, 'four Spanish contrasts listed');
  check(/r or rr/.test(await page.locator('.snd-item').first().innerText()), 'r or rr is first');
  check(await page.locator('.snd-item', { hasText: 'z or s' }).locator('.snd-note', { hasText: 'Spain' }).count() === 1, 'the regional contrast says it is played in voices from Spain');
  check(await page.locator('.snd-item.due').count() === 2, 'two contrasts learnt at a time, both due (never practised)');
  check(await page.locator('.snd-item.waiting').count() === 2 && /Its turn comes after the two sounds/.test(await page.locator('.snd-item.waiting').first().innerText()), 'the other two wait their turn, and say so');
  check(/Not practised yet/.test(await page.locator('.snd-item').first().innerText()), 'not practised yet');
  check(await page.locator('.snd-note', { hasText: 'Only one' }).count() === 0, 'no one-voice note with three voices');
  // an example word is heard on a tap
  await page.locator('.snd-item').first().locator('.snd-chip').first().click();
  check((await page.evaluate(() => window.__spoken.slice(-1)[0]?.text)) === 'pero', 'the example chip plays its word');
  check(!(await overflow(page)), 'Sounds screen: horizontal overflow');
  await shot(page, 'a1-sounds');

  // ── 2. Record and compare (the details of a contrast) ──────────────────────
  await page.locator('.snd-item').first().locator('summary').click();
  const rec = page.locator('.snd-item').first().locator('.rec-box');
  check(await rec.count() === 1, 'a record button in the contrast details');
  check(/single r is one quick tap/.test(await page.locator('.snd-item').first().locator('.snd-tip').innerText()), 'the contrast\'s tip in its details');
  check(await rec.locator('.rec-tip').count() === 0, 'the language tip is not repeated under the contrast\'s own');
  // Elsewhere (session feedback, a story, a scene) the button carries the language's pronunciation tip.
  const tips = await page.evaluate(async () => {
    const { recordButton } = await import('./js/record.js');
    return ['es-ES', 'fr-FR', 'it-IT', 'de-DE', 'pt-BR', 'ru-RU'].map((lang) => recordButton({ text: 'x', lang })?.querySelector('.rec-tip')?.textContent || '');
  });
  check(/rr/.test(tips[0]) && /ou \(tout\)/.test(tips[1]) && /double/.test(tips[2]) && /ü/.test(tips[3]) && /nose/.test(tips[4]) && tips[5] === '', 'one pronunciation tip per language: ' + tips.join(' | '));
  const before = JSON.stringify(await stored(page));
  await page.evaluate(() => { window.__spoken = []; window.__events = []; });
  await rec.locator('.rec-btn').click();
  await rec.locator('.rec-btn.live').waitFor({ timeout: 3000 });
  check(/Recording/.test(await rec.locator('.rec-status').innerText()), 'says it is recording');
  check(await page.evaluate(() => window.__micOpen) === 1, 'the microphone is open while recording');
  await shot(page, 'a2-recording');
  await rec.locator('.rec-btn').click();
  await rec.locator('.rec-again:not([hidden])').waitFor({ timeout: 5000 });
  await page.waitForFunction(() => window.__spoken.length >= 2, null, { timeout: 5000 }).catch(() => {});
  const ev = await page.evaluate(() => window.__events.join(' '));
  check(/mic-open rec-start rec-stop mic-close/.test(ev), 'record order: ' + ev);
  check(/mic-close.*play-take/.test(ev), 'the take is played after the microphone is released: ' + ev);
  const spoken = await page.evaluate(() => window.__spoken.map((s) => s.text));
  check(spoken.length === 2 && spoken.every((x) => x === 'pero, perro'), 'the voice, the take, the voice again: ' + spoken.join(' | '));
  check(await page.evaluate(() => window.__micOpen) === 0, 'the microphone is released');
  check(/Record again/.test(await rec.locator('.rec-btn').innerText()), 'the button offers another take');
  check(JSON.stringify(await stored(page)) === before, 'a take is never stored');
  await shot(page, 'a3-compared');
  // the take is heard again with the voice around it
  await page.evaluate(() => { window.__spoken = []; window.__events = []; });
  await rec.locator('.rec-again').click();
  await page.waitForFunction(() => window.__spoken.length >= 2, null, { timeout: 5000 }).catch(() => {});
  check(await page.evaluate(() => window.__events.filter((e) => e === 'play-take').length) === 1, 'Play again plays the take once');
  await rec.locator('.rec-status', { hasText: 'until you leave this screen' }).waitFor({ timeout: 5000 }).catch(() => errors.push('does not say how long the take is kept'));
  // Leaving the screen lets go of the take ("until you leave this screen" is true).
  await page.evaluate(() => { location.hash = '#/progress'; });
  await page.locator('.page h1').waitFor();
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-page h1').waitFor();
  await page.locator('.snd-item').first().locator('summary').click();
  check(await rec.locator('.rec-again').isHidden() && /Record and compare/.test(await rec.locator('.rec-btn').innerText()), 'after leaving the screen, the take is gone');

  // ── 3. A round of 20, from the Sounds screen ───────────────────────────────
  await page.locator('.snd-item').first().getByRole('button', { name: /Practise/ }).click();
  await page.locator('.snd-card h2').waitFor();
  check(/r or rr/.test(await page.locator('.snd-card h2').innerText()), 'the round names its contrast');
  check(await page.title() === 'Sounds · Daber', 'round title');
  await shot(page, 'b1-intro');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.snd-word').first().waitFor();
  check(await page.locator('.snd-word').count() === 2, 'two written words');
  check((await page.locator('.snd-word').first().getAttribute('dir')) === 'ltr', 'the words are left-to-right');
  await page.evaluate(() => { window.__spoken = []; });
  const r = await playRound(page, { wrong: (i) => i === 3 || i === 11 });
  check(r.n === 20, `a round has 20 trials, played ${r.n}`);
  check(r.bothAfterMiss, 'a miss plays both words');
  check(r.voices.size >= 2, 'the trials use several voices: ' + [...r.voices].join(', '));
  check(r.rates.every((x) => x >= 0.9 && x <= 1.1) && new Set(r.rates).size > 1, 'rates vary within ±10%: ' + r.rates.join(','));
  check(![...r.voices].includes('Anna') && ![...r.voices].includes('Samantha'), 'only Spanish voices');
  await page.locator('.snd-score').waitFor();
  check(/18 of 20 right/.test(await page.locator('.snd-score').innerText()), 'the count: ' + await page.locator('.snd-score').innerText());
  check(await page.locator('.snd-miss').count() === 2, 'the two pairs mixed up are listed');
  check(await page.locator('.snd-sum .rec-box').count() === 1, 'say the pair yourself, with the record button');
  check(await page.locator('.snd-miss-head').count() === 1 && /Played\s*You chose/.test(await page.locator('.snd-miss-head').innerText()), 'the mixed-up list is headed once');
  const broken = await page.locator('.snd-miss .tl').evaluateAll((els) => els.map((e) => {
    const r = document.createRange(); r.selectNodeContents(e);
    return { t: e.textContent, lines: new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size, words: e.textContent.trim().split(/\s+/).length };
  }).filter((x) => x.lines > x.words));
  check(!broken.length, 'a word of the mixed-up list is broken inside: ' + JSON.stringify(broken));
  await shot(page, 'b3-summary');
  let st = await stored(page);
  const days = st.courses.es.ext.sounds?.['r-rr']?.days || [];
  check(days.length === 1 && days[0].n === 20 && days[0].ok === 18, 'stored per contrast and day: ' + JSON.stringify(days));
  check(!st.courses.es.ext.sounds['r-rr'].mastered, 'one day is not mastery');
  const xp0 = st.courses.es.xp || 0;
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.snd-page h1').waitFor();
  st = await stored(page);
  check((st.courses.es.xp || 0) > xp0, 'the round earns points');
  check(/Last time: 18 of 20 right, today/.test(await page.locator('.snd-item').first().innerText()), 'the screen shows the last round');
  check(/in 3 days/.test(await page.locator('.snd-item').first().locator('.snd-due').innerText()), 'and when it comes back');
  check(Object.values(st.days).some((d) => (d.by?.es || 0) > 0), 'the time is booked');
  // The Home tile and the Progress card (for their owners' one line each), drawn here on the Sounds screen.
  const helpers = await page.evaluate(async () => {
    const { soundsDrill, soundsCard } = await import('./js/views/sounds.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { state, courseState } = await import('./js/store.js');
    const cs = courseState('es');
    const box = document.createElement('div');
    box.id = 'helpers';
    box.append(soundsDrill(COURSES.es, cs), soundsCard(COURSES.es, cs));
    document.querySelector('.snd-page').prepend(box);
    return { ru: soundsDrill(COURSES.ru, courseState('ru')) === null, none: soundsCard(COURSES.es, { ...cs, ext: {} }) === null, ui: state.ui };
  });
  check(helpers.ru && helpers.none, 'no tile for the literacy course; no card before any round');
  check(/Sounds\s*1 ready to practise/.test(await page.locator('#helpers .drill').innerText()), 'Home tile (the other open one): ' + await page.locator('#helpers .drill').innerText());
  check(/r or rr\s*Last 30 days: 90% right of 20/.test(await page.locator('#helpers .snd-progress').innerText()), 'Progress card: ' + await page.locator('#helpers .snd-progress').innerText());
  await shot(page, 'b4-home-progress-helpers');
  await page.evaluate(() => { location.hash = '#/'; });
  await page.locator('.hero').waitFor();
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-page h1').waitFor();

  // ── 4. In a daily session ──────────────────────────────────────────────────
  // Not today: a round was done today (one a day is enough).
  await page.evaluate(() => { location.hash = '#/session'; });
  await page.locator('.s-body > *').first().waitFor();
  check(!(await page.locator('.snd-card').count()), 'no second round on the same day');
  // (left first: a session saves its state when the page goes, which would undo the seed below)
  await page.evaluate(() => { location.hash = '#/'; });
  await page.locator('.hero').waitFor();
  // A fresh learner (nothing done today): the round is the session's step (nothing else is due).
  await seed(page, { minutes: 5 });
  await page.evaluate(() => { location.hash = '#/session'; });
  await page.locator('.snd-card').waitFor({ timeout: 8000 }).catch(() => errors.push('the sounds slot did not plan a round in the daily session'));
  if (await page.locator('.snd-card').count()) {
    check(/Hearing the sounds/.test(await page.locator('.snd-card .eyebrow').textContent()), 'session step eyebrow');
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.snd-word').first().waitFor();
    const counter = await page.locator('.snd-card .eyebrow').textContent();
    check(/1 of 13/.test(counter), 'a 5-minute session has a shorter round: ' + counter);
    const s = await playRound(page, { max: 13 });
    check(s.n === 13, 'played ' + s.n);
    await page.locator('.snd-score').waitFor();
    // Sound switched off and on while the result is shown: the result stays, and the round is recorded once.
    await page.locator('.s-top .icon-btn').last().click();
    await page.locator('.s-opts button').first().click();
    await page.waitForTimeout(150);
    check(await page.locator('.snd-score').count() === 1, 'the result stays when the sound is switched off');
    await page.locator('.s-opts button').first().click();
    await page.keyboard.press('Escape').catch(() => {});
    check((await stored(page)).courses.es.ext.sounds?.['r-rr']?.days?.[0]?.n === 13, 'recorded once');
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.s-body > *, .summary').first().waitFor();
    st = await stored(page);
    check(st.courses.es.ext.sounds?.['r-rr']?.days?.[0]?.n === 13, 'the session round is stored, once: ' + JSON.stringify(st.courses.es.ext.sounds));
  }
  await page.close();

  // ── 5. One voice only; skipping a round early stores nothing ───────────────
  page = await open({ voices: [['Lucia', 'es-ES']], recorder: true });
  await seed(page);
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-item', { hasText: 'Where the stress falls' }).getByRole('button', { name: /Practise/ }).click();
  await page.locator('.snd-card').waitFor();
  check(await page.locator('.snd-note', { hasText: 'Only one Spanish voice' }).count() === 1, 'the one-voice note');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.snd-word').first().waitFor();
  await page.locator('.s-foot .btn.link', { hasText: 'Not now' }).click();
  await page.locator('.snd-page h1').waitFor();
  st = await stored(page);
  check(!st.courses.es.ext?.sounds?.stress, 'a round skipped at once stores nothing');
  // The Spain-only contrast needs a voice from Spain: with only es-MX it cannot be practised.
  await page.close();
  page = await open({ voices: [['Paulina', 'es-MX']], recorder: true });
  await seed(page);
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-item').first().waitFor();
  const zs = page.locator('.snd-item', { hasText: 'z or s' });
  check(/Needs a voice from Spain/.test(await zs.innerText()), 'z or s needs a voice from Spain');
  check(await zs.getByRole('button', { name: /Practise/ }).isDisabled(), 'and cannot be started without one');
  await page.close();
  // The voice list arrives late (as on many phones): no false "none is installed", and once it is in, the
  // screen is drawn again and the contrast can be practised.
  // (they arrive when the test says so, once the screen is drawn without them: not after a fixed delay, which a
  // slow load of the app can outlast)
  page = await open({ voices: ES, recorder: true, voiceDelay: 'manual' });
  await seed(page);
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-page h1').waitFor();
  const zsLate = page.locator('.snd-item', { hasText: 'z or s' });
  const early = await zsLate.innerText();
  check(!/none is installed/.test(early) && /not listed its voices yet/.test(early), 'voices loading: said so, not "none": ' + early);
  await page.evaluate(() => window.__voicesNow());
  await page.locator('.snd-item', { hasText: 'z or s' }).locator('.snd-note', { hasText: 'elsewhere the two words sound the same' }).waitFor({ timeout: 4000 }).catch(() => errors.push('the screen is not drawn again when the voices arrive'));
  check(!(await page.locator('.snd-item', { hasText: 'z or s' }).getByRole('button', { name: /Practise/ }).isDisabled()), 'once the voices are in, z or s can be practised');
  await page.close();

  // ── 6. No MediaRecorder: no record button; the round works ─────────────────
  page = await open({ voices: ES, recorder: false });
  await seed(page);
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-item').first().waitFor();
  check(await page.evaluate(async () => (await import('./js/record.js')).recordButton({ text: 'hola', lang: 'es-ES' })) === null, 'recordButton is null without MediaRecorder');
  check(await page.locator('.rec-box').count() === 0, 'no record button without MediaRecorder');
  await page.close();

  // ── 7. Shadowing a whole conversation (the story owner's one line) ──────────
  page = await open({ voices: ES, recorder: true });
  await seed(page);
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-page h1').waitFor();
  await page.evaluate(async () => {
    const { shadowLines } = await import('./js/record.js');
    const lines = [{ who: 'Ana', t: 'Hola, buenos días.' }, { who: 'Luis', t: '¿Qué tal?' }, { who: 'Ana', t: 'Muy bien, gracias.' }];
    const el = shadowLines(lines, 'es-ES', { rate: 1 });
    el.id = 'shadow-test';
    document.querySelector('.snd-page').prepend(el);
    window.__spoken = []; window.__events = [];
  });
  check(/about 1 min/.test(await page.locator('#shadow-test .rec-sh-go').innerText()), 'the button says how long it takes');
  await page.locator('#shadow-test .rec-sh-go').click();
  await page.locator('#shadow-test .rec-sh-phase', { hasText: 'Your turn' }).waitFor({ timeout: 5000 }).catch(() => errors.push('shadowing: no turn for the learner'));
  await shot(page, 'c1-shadowing');
  await page.locator('#shadow-test .rec-sh-phase', { hasText: 'Done' }).waitFor({ timeout: 20000 }).catch(() => errors.push('shadowing did not finish'));
  const sp = await page.evaluate(() => window.__spoken);
  const evs = await page.evaluate(() => window.__events);
  check(sp.length === 6, 'each line twice: ' + sp.map((s) => s.text).join(' | '));
  check(sp.every((s) => Math.abs(s.rate - 0.9) < 0.001), 'each line at 0.9×: ' + sp.map((s) => s.rate).join(','));
  check(new Set(sp.filter((s, i) => i % 2 === 0).map((s) => s.voice)).size === 2, 'each speaker keeps a voice of their own');
  check(evs.filter((e) => e === 'rec-start').length === 3 && evs.filter((e) => e === 'play-take').length === 3, 'a take per line, each played: ' + evs.join(' '));
  check(await page.evaluate(() => window.__micOpen) === 0, 'the microphone is released after shadowing');
  check(await page.locator('#shadow-test .rec-sh-line:enabled').count() === 3, 'every line can be heard again with its take');
  await page.close();

  // ── 7b. In other screens' rows: a story's "Shadow 2 lines" and a scene's transcript ────────────────
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    page = await open({ voices: ES, recorder: true });
    await seed(page, { ui, theme });
    await page.evaluate(() => { location.hash = '#/sounds'; });
    await page.locator('.snd-page h1').waitFor();
    await page.evaluate(async () => {
      const { h, tl } = await import('./js/ui.js');
      const { recordButton } = await import('./js/record.js');
      const { shadowBlock } = await import('./js/views/story.js');
      const { COURSES } = await (await import('./js/courses.js')).loadAll();
      const course = COURSES.es;
      // the story reveal's block, as W1-L builds it, and a scene transcript row as js/views/scene.js does
      const story = shadowBlock({ lines: course.units[1].story.lines, course });
      const mine = 'Quería un café con leche, por favor.';
      const row = h('div.story-row.text.mine.bad', h('span.story-who', 'You'),
        h('span.story-text', h('bdi', tl(mine, course)), h('span.sub', 'model')),
        recordButton({ text: mine, lang: course.lang, rate: 1 }));
      const box = h('div#rows-test.session', h('div.s-body', h('div.card', story), h('div.card.sc-card.sc-sum', h('details.sc-said', { open: true }, h('summary', 'said'), h('div.story-rows', row)))));
      document.querySelector('.snd-page').prepend(box);
      story.open = true;
    });
    await page.waitForTimeout(400);
    const rows = await page.locator('#rows-test .ls-shadow-row, #rows-test .story-row').evaluateAll((els) => els.map((e) => {
      const text = (e.querySelector('.story-text') || e.querySelector('bdi')).getBoundingClientRect();
      const rec = e.querySelector('.rec-box').getBoundingClientRect();
      return { textW: Math.round(text.width), below: rec.top >= text.bottom - 1, recW: Math.round(rec.width) };
    }));
    check(rows.length >= 2 && rows.every((r) => r.textW > 120 && r.below), `${ui}: the record button sits under the text, which keeps its width: ${JSON.stringify(rows)}`);
    check(await page.locator('#rows-test .rec-tip:visible').count() === 1, `${ui}: the language's tip once on the screen, not under every button`);
    check(!(await overflow(page)), `${ui}: story and scene rows: horizontal overflow`);
    await page.locator('#rows-test').screenshot({ path: OUT ? `${OUT}/c2-rows-${ui}-${theme}.png` : undefined }).catch(() => {});
    await page.close();
  }

  // ── 8. In a session's feedback after a sentence said (the engine owner's one line) ────────────────
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    page = await open({ voices: ES, recorder: true });
    await seed(page, { ui, theme });
    await page.evaluate(() => { location.hash = '#/session?mode=speak'; });
    let fb = false;
    for (let i = 0; i < 12 && !fb; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.summary').count()) break;
      // (a heard question answered in your own words — answer-it, which solid cards of items with rejoinders
      // now come as, early units included — has no sentence to say after the voice: no record button in its
      // feedback, and on to the next step)
      const answerIt = await page.locator('.s-body .answer-q').count() > 0;
      await page.locator('.s-foot .btn').first().click();
      fb = await page.locator('.fb').waitFor({ timeout: 3000 }).then(() => true, () => false);
      if (fb && answerIt) {
        check(await page.locator('.fb .rec-box').count() === 0, `${ui}: record and compare offered after a question answered in your own words`);
        await page.locator('.s-foot .btn.primary').click();
        fb = false;
      }
    }
    if (!fb) { errors.push(`${ui}: no feedback after a sentence said`); await page.close(); continue; }
    const inFb = page.locator('.fb .rec-box');
    check(await inFb.count() === 1, `${ui}: record and compare in the feedback after saying a sentence`);
    // (the language's tip once a session, under the first sentence it is about — an r in Spanish — and under no
    // other: review round 2, ES-m1; this is the first sentence said in the session)
    const sentence = await page.locator('.fb .fb-answer .tl').first().innerText();
    const fits = await page.evaluate(async (s) => (await import('./js/record.js')).tipFits('es-ES', s), sentence);
    check(await inFb.locator('.rec-tip').count() === (fits ? 1 : 0), `${ui}: the language's tip ${fits ? 'missing under' : 'shown under'} "${sentence.trim()}"`);
    check(!(await overflow(page)), `${ui}: feedback with the record button: horizontal overflow`);
    const fbBox = await page.locator('.fb').boundingBox(), recBox = await inFb.boundingBox();
    check(recBox && fbBox && recBox.x >= fbBox.x && recBox.x + recBox.width <= fbBox.x + fbBox.width + 1, `${ui}: the record button stays inside the sheet`);
    await page.evaluate(() => { window.__spoken = []; window.__events = []; });
    await inFb.locator('.rec-btn').click();
    await inFb.locator('.rec-btn.live').waitFor({ timeout: 3000 });
    await inFb.locator('.rec-btn').click();
    await inFb.locator('.rec-again:not([hidden])').waitFor({ timeout: 5000 });
    await page.waitForFunction(() => window.__spoken.length >= 2, null, { timeout: 5000 }).catch(() => {});
    check(await page.evaluate(() => window.__events.includes('play-take') && window.__micOpen === 0), `${ui}: compared in the feedback, microphone released`);
    await shot(page, `e1-feedback-record-${ui}-${theme}`);
    await page.close();
  }

  // ── 9. Hebrew, dark, phone size ────────────────────────────────────────────
  page = await open({ voices: ES, recorder: true });
  await seed(page, { ui: 'he', theme: 'dark' });
  await page.evaluate(() => { location.hash = '#/sounds'; });
  await page.locator('.snd-page h1').waitFor();
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'Hebrew is right-to-left');
  check((await page.locator('.snd-page h1').innerText()) === 'צלילים', 'Hebrew title');
  check(!(await overflow(page)), 'Hebrew Sounds screen: horizontal overflow');
  await page.locator('.snd-item').first().locator('summary').click();
  await shot(page, 'd1-sounds-he-dark');
  await page.locator('.snd-item').first().getByRole('button', { name: /לתרגל/ }).click();
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.snd-word').first().waitFor();
  const dirs = await page.locator('.snd-word').evaluateAll((els) => els.map((e) => getComputedStyle(e).direction));
  check(dirs.every((d) => d === 'ltr'), 'the words stay left-to-right in Hebrew: ' + dirs);
  check(!(await overflow(page)), 'Hebrew round: horizontal overflow');
  await shot(page, 'd2-round-he-dark');
  await page.locator('.snd-word').first().click();
  await shot(page, 'd3-answered-he-dark');
  await page.close();

  await browser.close();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('sounds e2e OK');
})().catch((e) => { console.error(e); process.exit(1); });
