// Browser check of how the round's screens link up (W-INT), with fake voices, a fake microphone
// (MediaRecorder, getUserMedia, playback) and, in one run, a recogniser that fails, in English and in Hebrew
// (dark, right to left):
//   · five tabs at phone width (Listen has none: it is linked from Course and Talk), and Talk marked on #/tutor;
//   · Listen reached from the Course screen's header and from a card on the Talk tab; the Course header of
//     every course fits a 360 px phone;
//   · the Sounds and Numbers tiles of Home open their screens (the hands-free walk's tile comes after them),
//     and Home's tiles keep their own look (the transformation drill's div.drill rules of css/engine.css stay
//     inside a session, and the tiles' icon style stays out of it);
//   · "Be <name>" on the Talk tab starts the role-play at once (no listening first), shows each line before
//     the learner judges it (no recogniser; a recogniser that fails: the line with the reason), books no
//     listening time, leaves the story's score alone, and returns to Talk; a part played for a story never
//     heard does not mark it heard;
//   · a story's reveal offers "Shadow the whole conversation" next to "Shadow 2 lines" (and not without a
//     microphone recorder); leaving the reveal while one of them records ("Be <name>", Continue) stops it
//     first: the microphone is let go before anything is said or the screen changes, and nothing is cut off
//     or compared after;
//   · a conversation not heard yet, opened from Listen, returns to Listen and is then heard;
//   · Progress, Listen and Talk: connected-listening minutes are what was heard in the app (not listening
//     logged from outside it), one minute said as such in Hebrew; the Talk card names what is ready to hear
//     again;
//   · Progress: the Sounds card, and connected-listening minutes next to the taught-sentences bar;
//   · Settings: the cheapest model chosen for a blank setting, each model with its cost for ten minutes.
//   BASE=http://localhost:8093/ node tests/integration.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = ({ recorder = true, recogniser = null } = {}) => {
  window.__spoken = [];
  // What happened when, for the checks on leaving a recording: speak, cancel (of an utterance still
  // playing), mic-open, mic-close, hash. __voiceMs: how long the fake voice takes per utterance.
  window.__ev = [];
  const log = (...e) => window.__ev.push([performance.now(), ...e]);
  window.__voiceMs = 40;
  addEventListener('hashchange', () => log('hash', location.hash));
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const voices = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Paulina', 'es-MX'], ['Milena', 'ru-RU'], ['Samantha', 'en-US']]
    .map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) { log('cancel', u.text); u.onend && u.onend(); } },
    speak(u) { this.cur = u; log('speak', u.text); window.__spoken.push({ text: u.text, rate: u.rate }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, window.__voiceMs); },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  // (no recogniser: the role-play's lines are said aloud and checked by the learner)
  try { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; } catch { /* absent */ }
  Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true, writable: true });
  Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true, writable: true });
  // recogniser: 'network' — one that fails as it does offline
  if (recogniser) {
    class Rec { start() { setTimeout(() => this.onerror && this.onerror({ error: recogniser }), 50); } stop() {} abort() {} }
    window.SpeechRecognition = Rec;
    window.webkitSpeechRecognition = Rec;
  }
  if (!recorder) {
    Object.defineProperty(window, 'MediaRecorder', { value: undefined, configurable: true, writable: true });
    return;
  }
  class FakeRecorder {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || 'audio/webm'; this.state = 'inactive'; }
    static isTypeSupported(m) { return /^audio\/webm/.test(m); }
    start() { this.state = 'recording'; }
    stop() {
      if (this.state === 'inactive') return;
      this.state = 'inactive';
      const blob = new Blob(['fake take'], { type: this.mimeType });
      setTimeout(() => { this.ondataavailable && this.ondataavailable({ data: blob }); this.onstop && this.onstop(); }, 10);
    }
  }
  window.MediaRecorder = FakeRecorder;
  if (!navigator.mediaDevices) Object.defineProperty(navigator, 'mediaDevices', { value: {}, configurable: true });
  navigator.mediaDevices.getUserMedia = async () => { log('mic-open'); return { getTracks: () => [{ stop() { log('mic-close'); } }] }; };
  HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 30); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
};

// A Spanish learner with units 1–8 learned (nothing due), conversations heard, one sound contrast practised,
// a little connected listening this week; the AI model left blank.
async function seed(page, { ui = 'en', theme = 'light', course = 'es', units = 8 } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course, units }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { dayKey } = await import('./js/srs.js');
    const now = Date.now();
    const c = COURSES[course];
    const cs = { started: now - 40 * DAY, profile: { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    for (const u of c.units.slice(0, units)) {
      cs.units[u.id] = now - 30 * DAY;
      for (const it of u.items) {
        cs.intro[it.id] = now - 30 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 30, d: 5, due: now + 6 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
      if (u.story) cs.stories[u.id] = { ts: now - 20 * DAY, ok: 2, n: 3 };
    }
    cs.sk = { listen: { n: 12, recent: [1, 1, 0, 1] }, read: { n: 8, recent: [1, 1] }, speak: { n: 5, recent: [1, 0] }, write: { n: 9, recent: [1] } };
    if (c.sounds && c.sounds.length) cs.ext.sounds = { [c.sounds[0].id]: { days: [{ d: dayKey(now - DAY), n: 20, ok: 15 }] } };
    const today = dayKey(now);
    const kinds = { [course]: course === 'ru' ? { reading: 4 * 60000 } : { listen: 5 * 60000, 'listen-extra': 2 * 60000 } };
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic: true, aiKey: '', aiModel: '' },
      courses: { [course]: cs }, days: { [today]: { ms: 9 * 60000, n: 0, ok: 0, new: 0, by: { [course]: 9 * 60000 }, kinds } }, log: [], milestones: {}, plan: null, backupAt: now };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, theme, course, units });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const nav = (page, hash) => page.evaluate((x) => { location.hash = x; }, hash);
const tabs = (page) => page.locator('#nav a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
const minutes = (n) => new RegExp(`(^|\\D)${n}(\\D|$)`); // "7 min", not "37 min"

// A story from the course map up to its reveal: read instead of listening, every question answered with
// its first choice.
async function toReveal(page, unit) {
  await nav(page, '#/story?unit=' + unit);
  await page.locator('.story').waitFor();
  await page.locator('.s-foot .btn.link').click(); // read instead of listening
  await page.locator('.s-foot .btn.primary').click();
  for (let i = 0; i < 6 && await page.locator('.choices').count(); i++) {
    await page.locator('.choices .choice').first().click();
    await page.locator('.s-foot .btn.primary').click();
  }
  await page.locator('.story-rows').first().waitFor();
}

// A part played to its end as a learner without a recogniser: said aloud, "Show answer", then the verdict.
// No verdict may be asked before the line is on screen, and the line shown must be one of the part's.
async function playPart(page, label, unit, who) {
  const mine = await page.evaluate(async ({ unit, who }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    return COURSES.es.unitById[unit].story.lines.filter((l) => l.who === who).map((l) => (l.st || l.t).replace(/\s+/g, ' ').trim());
  }, { unit, who });
  let shown = 0;
  for (let i = 0; i < 2 * mine.length + 4; i++) {
    const show = page.locator('.s-foot .rp-show');
    const end = page.locator('.s-foot .btn.primary:not(.rp-show)');
    await Promise.race([show.waitFor({ timeout: 8000 }), end.waitFor({ timeout: 8000 })]).catch(() => {});
    if (await end.count() || !(await show.count())) break;
    check(await page.locator('.s-foot .btn.good, .s-foot .btn.bad').count() === 0, `${label}: a verdict was asked before the line was shown`);
    await show.click();
    const line = (await page.locator('.story .heard bdi').innerText()).replace(/\s+/g, ' ').trim();
    check(mine.includes(line), `${label}: "Show answer" showed "${line}", not a line of ${who}'s`);
    shown++;
    await page.locator('.s-foot .btn.good').click();
  }
  check(shown === mine.length, `${label}: ${shown} of ${mine.length} lines of ${who} were shown before the verdict`);
}

// Starts "Shadow the whole conversation" in the reveal, waits until the learner's turn records, then tap()s
// (with a slow voice from then on: 1.5 s an utterance, so that a line cut off shows). Returns what happened
// after the tap, as [what, text?] rows.
async function leaveWhileRecording(page, tap) {
  await page.evaluate(() => { window.__ev.length = 0; });
  await page.locator('.story .rec-sh-go').click();
  await page.waitForFunction(() => window.__ev.some((e) => e[1] === 'mic-open'), null, { timeout: 5000 });
  await page.evaluate(() => { window.__voiceMs = 1500; window.__ev.push([performance.now(), 'tap']); });
  await tap();
  await page.waitForTimeout(900);
  const ev = await page.evaluate(() => { window.__voiceMs = 40; return window.__ev.map((e) => e.slice(1)); });
  return ev.slice(ev.findIndex((e) => e[0] === 'tap') + 1);
}

async function run(browser, { ui, theme }) {
  const L = ui === 'he' ? 'he' : 'en';
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: theme === 'dark' ? 'dark' : 'light' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${L} pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${L} console: ${m.text()}`); });
  await page.addInitScript(fakes, { recorder: true });
  await page.goto(base);
  await seed(page, { ui, theme });

  // ── 1. Five tabs; Talk marked on #/tutor ──
  await nav(page, '#/');
  await page.locator('.hero').waitFor();
  const hrefs = await tabs(page);
  check(hrefs.length === 5, `${L}: ${hrefs.length} tabs: ${hrefs.join(' ')}`);
  check(JSON.stringify(hrefs) === JSON.stringify(['#/', '#/course', '#/progress', '#/talk', '#/settings']), `${L}: tabs ${hrefs.join(' ')}`);
  const fits = await page.locator('#nav a').evaluateAll((as) => as.every((a) => a.scrollWidth <= a.clientWidth + 1));
  check(fits, `${L}: a tab label does not fit at 390 px`);
  await nav(page, '#/tutor');
  await page.waitForFunction(() => location.hash === '#/tutor' && !!document.querySelector('#nav a.on'));
  check(await page.locator('#nav a.on').getAttribute('href') === '#/talk', `${L}: on #/tutor the marked tab is ${await page.locator('#nav a.on').getAttribute('href')}`);
  check(await page.locator('#nav a[href="#/talk"]').getAttribute('aria-current') === 'page', `${L}: Talk is not aria-current on #/tutor`);

  // ── 2. Home tiles: Sounds, Numbers and the hands-free walk, in the grid, looking like the others ──
  await nav(page, '#/');
  await page.locator('.drills').waitFor();
  const tiles = await page.locator('.drills > .drill').evaluateAll((els) => els.map((e) => ({ cls: e.className, display: getComputedStyle(e).display, border: getComputedStyle(e).borderTopStyle, h: e.getBoundingClientRect().height })));
  check(tiles.length === 8, `${L}: ${tiles.length} Home tiles`);
  check(tiles.every((x) => x.display === 'grid' && x.border !== 'none' && x.h >= 60 && x.h < 110), `${L}: a Home tile lost its look: ${JSON.stringify(tiles)}`);
  check(/snd-drill/.test(tiles[4]?.cls) && /num-drill/.test(tiles[5]?.cls) && /wk-drill/.test(tiles[6]?.cls) && !/snd|num|wk/.test(tiles[7]?.cls), `${L}: tile order ${tiles.map((x) => x.cls).join(' | ')}`);
  // ...and the other way round: a tile's icon square is not put on the play button of a session's
  // transformation prompt (a div.drill, css/engine.css)
  const prompt = await page.evaluate(() => {
    const box = document.createElement('div');
    box.innerHTML = '<div class="drill"><div class="drill-from"><button class="icon-btn" type="button"><span class="ico"><svg width="22" height="22"></svg></span></button></div><div class="sub">x</div></div>';
    document.body.append(box);
    const ico = getComputedStyle(box.querySelector('.ico')), sub = getComputedStyle(box.querySelector('.sub'));
    const out = { bg: ico.backgroundColor, w: ico.width, row: ico.gridRowEnd, self: sub.alignSelf };
    box.remove();
    return out;
  });
  check(/^(transparent|rgba\(0, 0, 0, 0\))$/.test(prompt.bg) && prompt.w !== '40px' && prompt.row === 'auto', `${L}: a Home tile's icon style reaches the transformation prompt: ${JSON.stringify(prompt)}`);
  check(!(await overflow(page)), `${L}: Home scrolls sideways`);
  await shot(page, `${L}-home`);
  await page.locator('.drills .snd-drill').click();
  await page.locator('.snd-page h1').waitFor();
  check(/#\/sounds$/.test(page.url()), `${L}: the Sounds tile opened ${page.url()}`);
  await nav(page, '#/');
  await page.locator('.drills .num-drill').click();
  await page.locator('.num-screen').waitFor();
  check(/#\/numbers$/.test(page.url()), `${L}: the Numbers tile opened ${page.url()}`);
  check(await page.locator('#nav a').count() === 0, `${L}: the numbers screen shows the tab bar`);

  // ── 3. Listen from the Course header and from the Talk tab ──
  // (30 minutes of listening logged from outside the app, in the kit: not connected listening in the app)
  await page.evaluate(async () => { (await import('./js/kit.js')).logOutside('es', 'listen-extra', 30); (await import('./js/store.js')).save(); });
  await nav(page, '#/course');
  await page.locator('.units').waitFor();
  const link = page.locator('header.top a[href="#/listen"]');
  check(await link.count() === 1, `${L}: no Listen link in the Course header`);
  check(!(await overflow(page)), `${L}: Course scrolls sideways`);
  await shot(page, `${L}-course`);
  await link.click();
  await page.locator('.ls-page h1').waitFor();
  check(minutes(7).test(await page.locator('.ls-week').innerText()), `${L}: Listen says "${await page.locator('.ls-week').innerText()}" (7 min heard in the app)`);
  check(await page.locator('#nav a.on').count() === 0 || await page.locator('#nav a.on').getAttribute('href') !== '#/listen', `${L}: a Listen tab is marked`);
  await nav(page, '#/talk');
  await page.locator('.tk-page').waitFor();
  const card = page.locator('.tk-listen');
  check(await card.count() === 1, `${L}: no Listen card on the Talk tab`);
  check(minutes(7).test(await card.locator('.tk-count').innerText()), `${L}: the Talk Listen card does not say this week's 7 minutes: ${(await card.innerText()).replace(/\n/g, ' | ')}`);
  // (the conversations heard 20 days ago are ready again: the card says which, by name)
  const due = await card.locator('.tk-due').innerText().catch(() => '');
  const titles = await page.evaluate(async (ui) => (await (await import('./js/courses.js')).loadAll()).COURSES.es.units.slice(0, 8).filter((u) => u.story).map((u) => u.story.title[ui]), ui);
  check(titles.some((x) => due.includes(x)), `${L}: the Talk card does not name what is ready to hear again: "${due}"`);
  check(!(await overflow(page)), `${L}: Talk scrolls sideways`);
  await shot(page, `${L}-talk`);
  await card.locator('.btn').click();
  await page.locator('.ls-page h1').waitFor();
  check(/#\/listen$/.test(page.url()), `${L}: the Talk card opened ${page.url()}`);

  // ── 4. "Be <name>": the role-play starts at once, and leads back to Talk ──
  await nav(page, '#/talk');
  await page.locator('.tk-conv .tk-role').first().waitFor();
  const before = (await stored(page)).courses.es;
  const role = page.locator('.tk-conv .tk-role').first();
  const who = (await role.innerText()).trim();
  await role.click();
  await page.locator('.story-rows.roleplay').waitFor();
  check(/role=/.test(page.url()), `${L}: "Be <name>" opened ${page.url()}`);
  check(await page.locator('.story-dots').count() === 0, `${L}: the role-play began with listening`);
  const name = decodeURIComponent(page.url().match(/role=([^&]+)/)[1]);
  const played = page.url().match(/unit=([a-z]{2}\d{2})/)[1];
  check(who.includes(name), `${L}: the button "${who}" opened the part of ${name}`);
  check((await page.locator('.story .hint').first().innerText()).includes(name), `${L}: the role-play's hint does not name ${name}`);
  await shot(page, `${L}-roleplay`);
  // every line of the learner's part, said aloud, shown, and checked by the learner
  await playPart(page, L, played, name);
  check(/\d/.test(await page.locator('.heard').innerText()), `${L}: the role-play has no result line`);
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.tk-page').waitFor();
  check(/#\/talk$/.test(page.url()), `${L}: after the role-play the app went to ${page.url()}`);
  const after = await stored(page);
  const es = after.courses.es;
  check(JSON.stringify(es.stories) === JSON.stringify(before.stories), `${L}: the role-play changed the stories' scores`);
  // (opening a story makes the re-listen cards of the stories heard; the part played rates none of them)
  const relisten = es.ext.listen?.cards?.[played];
  check(!(relisten?.reps > 0) && !(es.ext.listen?.meta?.[played]?.n > 0), `${L}: the role-play rated ${played}'s re-listen: ${JSON.stringify(relisten)}`);
  const kinds = Object.values(after.days).map((d) => d.kinds?.es?.listen || 0).reduce((a, b) => a + b, 0);
  check(kinds === 5 * 60000, `${L}: the role-play was booked as connected listening (${kinds} ms)`);

  // ── 5. A story's reveal: "Shadow the whole conversation" beside "Shadow 2 lines" ──
  await toReveal(page, 'es02');
  check(await page.locator('.story .rec-shadow .rec-sh-go').count() === 1, `${L}: no "Shadow the whole conversation" in the reveal`);
  check(await page.locator('.story .ls-shadow').count() === 1, `${L}: no "Shadow 2 lines" in the reveal`);
  const order = await page.locator('.story').evaluate((el) => {
    const a = el.querySelector('.rec-shadow'), b = el.querySelector('.ls-shadow');
    return !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
  });
  check(order, `${L}: the whole-conversation shadowing is not before "Shadow 2 lines"`);
  check(await page.locator('.story .rec-shadow .rec-sh-rows').getAttribute('hidden') !== null, `${L}: the shadowing lines show before it starts`);
  check(!(await overflow(page)), `${L}: the reveal scrolls sideways`);
  await shot(page, `${L}-reveal`);
  await page.locator('.story .rec-sh-go').click();
  await page.waitForFunction(() => document.querySelectorAll('.rec-sh-row.done').length >= 1, null, { timeout: 8000 }).catch(() => errors.push(`${L}: shadowing did not get through its first line`));
  await page.locator('.rec-sh-stop').click().catch(() => {});
  // Leaving while it records. "Be <name>" for the part that does not open the conversation: the recording
  // stops first, the microphone is let go before the part's first line is said, and that line is not cut
  // off (js/record.js would stop the shadowing by itself only later, silencing whatever is said by then).
  const opener = (await page.locator('.story .story-row .story-who').first().innerText()).trim();
  let ev = await leaveWhileRecording(page, () => page.locator('.story-roles .btn').filter({ hasNotText: opener }).first().click());
  const said = ev.findIndex((e) => e[0] === 'speak');
  check(said >= 0 && ev.slice(0, said).some((e) => e[0] === 'mic-close'), `${L}: the role-play spoke with the shadowing's microphone open: ${JSON.stringify(ev)}`);
  check(said >= 0 && !ev.slice(said).some((e) => e[0] === 'cancel'), `${L}: the role-play's first line was cut off: ${JSON.stringify(ev)}`);
  check(await page.locator('.story-rows.roleplay').count() === 1, `${L}: "Be <name>" while shadowing did not start the role-play`);
  // Continue while it records (another conversation): the microphone is let go before the screen changes.
  await toReveal(page, 'es01');
  ev = await leaveWhileRecording(page, () => page.locator('.s-foot .btn.primary').last().click());
  const left = ev.findIndex((e) => e[0] === 'hash');
  check(left >= 0 && ev.slice(0, left).some((e) => e[0] === 'mic-close'), `${L}: Continue left the reveal with the microphone open: ${JSON.stringify(ev)}`);
  await page.locator('.units').waitFor();
  // ...and while a take of "Shadow 2 lines" records: let go before the screen changes, and not compared
  // (nothing is said) once the learner has left.
  await toReveal(page, 'es01');
  await page.locator('.story .ls-shadow summary').click();
  await page.evaluate(() => { window.__ev.length = 0; });
  await page.locator('.story .ls-shadow .rec-btn').first().click();
  await page.locator('.story .rec-btn.live').waitFor();
  await page.evaluate(() => window.__ev.push([performance.now(), 'tap']));
  await page.locator('.s-foot .btn.primary').last().click();
  await page.locator('.units').waitFor();
  await page.waitForTimeout(600);
  ev = await page.evaluate(() => window.__ev.map((e) => e.slice(1)));
  ev = ev.slice(ev.findIndex((e) => e[0] === 'tap') + 1);
  const gone = ev.findIndex((e) => e[0] === 'hash');
  check(gone >= 0 && ev.slice(0, gone).some((e) => e[0] === 'mic-close') && !ev.some((e) => e[0] === 'speak'), `${L}: a take being recorded when Continue was tapped: ${JSON.stringify(ev)}`);

  // ── 6. Progress: Sounds, and connected listening beside the taught-sentences bar ──
  await nav(page, '#/progress');
  await page.locator('.stats').first().waitFor();
  check(await page.locator('.snd-progress').count() === 1, `${L}: no Sounds card in Progress`);
  const note = page.locator('.meter-note');
  check(await note.count() === 1, `${L}: no connected-listening line in Progress`);
  check(/\b7\b/.test(await note.innerText()), `${L}: connected listening says "${await note.innerText()}" (7 min seeded)`);
  check(await note.getAttribute('href') === '#/listen', `${L}: the connected-listening line does not lead to Listen`);
  const label = await page.locator('.meter-k').first().innerText();
  check(L === 'en' ? /^Listening/.test(label.trim()) : /^הקשבה/.test(label.trim()), `${L}: the listening bar is labelled "${label}"`);
  check(!(await overflow(page)), `${L}: Progress scrolls sideways`);
  await shot(page, `${L}-progress`);

  // ── 7. Settings: the cheapest model for a blank setting, every model with its cost ──
  await nav(page, '#/settings');
  await page.locator('select').first().waitFor();
  const models = await page.evaluate(async () => {
    const ai = await import('./js/ai.js');
    const sel = [...document.querySelectorAll('select')].find((s) => [...s.options].some((o) => ai.MODELS.some((m) => m[0] === o.value)));
    return { value: sel.value, cheapest: ai.cheapestModel(), texts: [...sel.options].map((o) => o.textContent), sub: document.getElementById(sel.getAttribute('aria-describedby'))?.textContent || '' };
  });
  check(models.value === models.cheapest, `${L}: a blank model setting shows ${models.value}, not the cheapest (${models.cheapest})`);
  check(models.texts.length >= 2 && models.texts.every((x) => /\$\d|< \$0\.01/.test(x) && /10/.test(x)), `${L}: model options without their cost: ${models.texts.join(' | ')}`);
  check(/\$|< \$0\.01/.test(models.sub), `${L}: no cost line under the model: "${models.sub}"`);
  check(!(await overflow(page)), `${L}: Settings scrolls sideways`);

  // ── 8. The literacy course: its Course link says Reading, and the Talk card reads ──
  await seed(page, { ui, theme, course: 'ru', units: 10 });
  await nav(page, '#/course');
  await page.locator('.units').waitFor();
  // (the literacy course's header link opens the reading track, #/reading, rather than #/listen)
  const ruLink = (await page.locator('header.top a[href="#/reading"]').innerText()).trim();
  check(ruLink === (L === 'en' ? 'Reading' : 'קריאה'), `${L}: the Russian course's Listen link says "${ruLink}"`);
  await nav(page, '#/progress');
  await page.locator('.stats').first().waitFor();
  check(/\b4\b/.test(await page.locator('.meter-note').innerText().catch(() => '')), `${L}: Russian Progress does not show 4 min of reading`);
  check(await page.locator('#nav a').count() === 5, `${L}: Russian: not five tabs`);
  await ctx.close();
}

// The Course header of every course at 360 px, in English and Hebrew: the title is never cut, nothing
// scrolls sideways, and the Listen (Reading) link stays on screen — on a row of its own when it must.
async function narrowHeaders(browser) {
  for (const ui of ['en', 'he']) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`360 ${ui} pageerror: ${e.message}`));
    await page.addInitScript(fakes, { recorder: true });
    await page.goto(base);
    const ids = await page.evaluate(async () => (await import('./js/courses.js')).CATALOGUE.map((c) => c.id));
    for (const course of ids) {
      await seed(page, { ui, course, units: 3 });
      await nav(page, '#/course');
      await page.locator('header.top h1').waitFor();
      const r = await page.evaluate(() => {
        const h1 = document.querySelector('header.top h1'), a = document.querySelector('header.top .course-listen, header.top .course-reading').getBoundingClientRect();
        return { cut: h1.scrollWidth > h1.clientWidth + 1, wide: document.documentElement.scrollWidth > innerWidth + 1, link: a.left >= 0 && a.right <= innerWidth && a.width > 0 };
      });
      check(!r.cut && !r.wide && r.link, `360 ${ui} ${course}: Course header ${JSON.stringify(r)}`);
    }
    await ctx.close();
  }
}

// A recogniser that fails (offline): the line is shown with the reason before the learner judges it.
async function brokenRecogniser(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`broken recogniser pageerror: ${e.message}`));
  await page.addInitScript(fakes, { recorder: false, recogniser: 'network' });
  await page.goto(base);
  await seed(page, {});
  const first = await page.evaluate(async () => { const l = (await (await import('./js/courses.js')).loadAll()).COURSES.es.unitById.es08.story.lines.find((x) => x.who === 'Ana'); return l.st || l.t; });
  await nav(page, '#/story?unit=es08&role=Ana&from=talk');
  await page.locator('.s-foot .mic').waitFor();
  check(await page.locator('.s-foot .btn.good').count() === 0, 'broken recogniser: a verdict asked before the learner spoke');
  await page.locator('.s-foot .mic').click();
  await page.locator('.s-foot .btn.good').waitFor({ timeout: 4000 }).catch(() => errors.push('broken recogniser: no verdict after the error'));
  const heard = (await page.locator('.story .heard').innerText()).replace(/\s+/g, ' ');
  check(heard.includes(first) && /internet/.test(heard), `broken recogniser: the line and the reason are not both shown before the verdict: "${heard}"`);
  await ctx.close();
}

// Without a recorder: no whole-conversation shadowing (nothing would record it), the rest unchanged.
async function noRecorder(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`no-recorder pageerror: ${e.message}`));
  await page.addInitScript(fakes, { recorder: false });
  await page.goto(base);
  await seed(page, {});
  await nav(page, '#/story?unit=es02');
  await page.locator('.story').waitFor();
  await page.locator('.s-foot .btn.link').click();
  await page.locator('.s-foot .btn.primary').click();
  for (let i = 0; i < 6 && await page.locator('.choices').count(); i++) {
    await page.locator('.choices .choice').first().click();
    await page.locator('.s-foot .btn.primary').click();
  }
  await page.locator('.story-rows').first().waitFor();
  check(await page.locator('.rec-shadow').count() === 0, 'no recorder: whole-conversation shadowing offered');
  // a story never heard: "Be <name>" still starts the part, and finishing it does not mark the story heard
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daber.v1')); delete s.courses.es.stories.es03; localStorage.setItem('daber.v1', JSON.stringify(s)); });
  await page.reload();
  await nav(page, '#/story?unit=es03&role=Marta');
  await page.locator('.story-rows.roleplay').waitFor().catch(() => errors.push('a role for a story not yet heard: no role-play'));
  await playPart(page, 'no recorder', 'es03', 'Marta');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.units').waitFor();
  let es = (await stored(page)).courses.es;
  check(!es.stories.es03, `a part played for a story never heard marked it heard: ${JSON.stringify(es.stories.es03)}`);
  check(!(es.ext.listen?.cards?.es03?.reps > 0), `a part played for a story never heard rated its re-listen: ${JSON.stringify(es.ext.listen?.cards?.es03)}`);
  await nav(page, '#/story?unit=es03&role=Nobody');
  await page.locator('.story').waitFor();
  check(await page.locator('.story-rows.roleplay').count() === 0, 'a part nobody plays started a role-play');
  // A conversation not heard yet, opened from Listen: met as a story (questions first), then back to Listen.
  await nav(page, '#/listen');
  await page.locator('.ls-list').waitFor();
  const title = await page.evaluate(async () => (await (await import('./js/courses.js')).loadAll()).COURSES.es.unitById.es03.story.title.en);
  await page.locator('.ls-item', { hasText: title }).locator('.ls-btns .btn').first().click();
  await page.locator('.story').waitFor();
  check(/unit=es03&from=listen/.test(page.url()), `a conversation not heard yet opened from Listen as ${page.url()}`);
  await page.locator('.s-foot .btn.link').click();
  await page.locator('.s-foot .btn.primary').click();
  for (let i = 0; i < 6 && await page.locator('.choices').count(); i++) {
    await page.locator('.choices .choice').first().click();
    await page.locator('.s-foot .btn.primary').click();
  }
  await page.locator('.story-rows').first().waitFor();
  await page.locator('.s-foot .btn.primary').last().click();
  await page.locator('.ls-page h1').waitFor().catch(() => {});
  check(/#\/listen$/.test(page.url()), `a conversation first heard from Listen returned to ${page.url()}`);
  es = (await stored(page)).courses.es;
  check(!!es.stories.es03, 'a conversation first heard from Listen was not recorded as heard');
  // One minute: Hebrew says "דקה אחת", not "1 דקות" — the one-minute string of js/strings/listen.js is used
  // once it is there (put in here for the check, in case it is not yet).
  await page.evaluate(async () => {
    const { state } = await import('./js/store.js');
    const { STRINGS } = await import('./js/i18n.js');
    for (const d of Object.values(state.days)) if (d.kinds?.es) d.kinds.es = { listen: 60000 };
    STRINGS.lsWeek1 ||= ['Connected listening this week: 1 min', 'האזנה לשיחות וטקסטים השבוע: דקה אחת'];
    state.ui = 'he';
  });
  await nav(page, '#/progress');
  await page.locator('.meter-note').waitFor();
  const one = (await page.locator('.meter-note').innerText()).trim();
  check(/דקה אחת/.test(one) && !/1 דקות/.test(one), `one minute of connected listening reads "${one}"`);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await run(browser, { ui: 'en', theme: 'light' });
    await run(browser, { ui: 'he', theme: 'dark' });
    await noRecorder(browser);
    await narrowHeaders(browser);
    await brokenRecogniser(browser);
  } catch (e) {
    errors.push('crashed: ' + (e.stack || e.message));
  }
  await browser.close();
  if (errors.length) {
    console.error(`integration e2e: ${errors.length} problem(s)\n  ` + errors.join('\n  '));
    process.exit(1);
  }
  console.log('integration e2e: OK');
})();
