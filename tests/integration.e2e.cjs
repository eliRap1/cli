// Browser check of how the round's screens link up (W-INT), with fake voices, a fake recogniser and a fake
// microphone (MediaRecorder, getUserMedia, playback), in English and in Hebrew (dark, right to left):
//   · five tabs at phone width (Listen has none: it is linked from Course and Talk), and Talk marked on #/tutor;
//   · Listen reached from the Course screen's header and from a card on the Talk tab;
//   · the Sounds and Numbers tiles of Home open their screens, and Home's tiles keep their own look (the
//     transformation drill's .drill rules of css/engine.css stay inside a session);
//   · "Be <name>" on the Talk tab starts the role-play at once (no listening first), books no listening
//     time and leaves the story's score alone, and returns to Talk;
//   · a story's reveal offers "Shadow the whole conversation" next to "Shadow 2 lines" (and not without a
//     microphone recorder);
//   · Progress: the Sounds card, and connected-listening minutes next to the taught-sentences bar;
//   · Settings: the cheapest model chosen for a blank setting, each model with its cost for ten minutes.
//   BASE=http://localhost:8093/ node tests/integration.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = ({ recorder = true } = {}) => {
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const voices = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Paulina', 'es-MX'], ['Milena', 'ru-RU'], ['Samantha', 'en-US']]
    .map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, rate: u.rate }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 40); },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  // (no recogniser: the role-play's lines are said aloud and checked by the learner)
  try { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; } catch { /* absent */ }
  Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true, writable: true });
  Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true, writable: true });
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
  navigator.mediaDevices.getUserMedia = async () => ({ getTracks: () => [{ stop() {} }] });
  HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 30); return Promise.resolve(); };
  HTMLMediaElement.prototype.pause = function () {};
};

// A Spanish learner with units 1–8 learned (nothing due), conversations heard, one sound contrast practised,
// a little connected listening this week; the AI model left blank.
async function seed(page, { ui = 'en', theme = 'light', course = 'es', units = 8 } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course, units }) => {
    const { COURSES } = await import('./js/courses.js');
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

  // ── 2. Home tiles: Sounds and Numbers, in the grid, looking like the others ──
  await nav(page, '#/');
  await page.locator('.drills').waitFor();
  const tiles = await page.locator('.drills > .drill').evaluateAll((els) => els.map((e) => ({ cls: e.className, display: getComputedStyle(e).display, border: getComputedStyle(e).borderTopStyle, h: e.getBoundingClientRect().height })));
  check(tiles.length === 7, `${L}: ${tiles.length} Home tiles`);
  check(tiles.every((x) => x.display === 'grid' && x.border !== 'none' && x.h >= 60 && x.h < 110), `${L}: a Home tile lost its look: ${JSON.stringify(tiles)}`);
  check(/snd-drill/.test(tiles[4]?.cls) && /num-drill/.test(tiles[5]?.cls) && !/snd|num/.test(tiles[6]?.cls), `${L}: tile order ${tiles.map((x) => x.cls).join(' | ')}`);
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
  await nav(page, '#/course');
  await page.locator('.units').waitFor();
  const link = page.locator('header.top a[href="#/listen"]');
  check(await link.count() === 1, `${L}: no Listen link in the Course header`);
  check(!(await overflow(page)), `${L}: Course scrolls sideways`);
  await shot(page, `${L}-course`);
  await link.click();
  await page.locator('.ls-page h1').waitFor();
  check(await page.locator('#nav a.on').count() === 0 || await page.locator('#nav a.on').getAttribute('href') !== '#/listen', `${L}: a Listen tab is marked`);
  await nav(page, '#/talk');
  await page.locator('.tk-page').waitFor();
  const card = page.locator('.tk-listen');
  check(await card.count() === 1, `${L}: no Listen card on the Talk tab`);
  check(/7/.test(await card.innerText()), `${L}: the Talk Listen card does not say this week's 7 minutes: ${(await card.innerText()).replace(/\n/g, ' | ')}`);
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
  // every line of the learner's part, said aloud and checked by the learner
  for (let i = 0; i < 12; i++) {
    const done = page.locator('.s-foot .btn.primary');
    const got = page.locator('.s-foot .btn.good');
    await Promise.race([done.waitFor({ timeout: 8000 }), got.waitFor({ timeout: 8000 })]).catch(() => {});
    if (await done.count()) break;
    if (await got.count()) await got.click();
  }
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
  await nav(page, '#/story?unit=es02');
  await page.locator('.story').waitFor();
  await page.locator('.s-foot .btn.link').click(); // read instead of listening
  await page.locator('.s-foot .btn.primary').click();
  for (let i = 0; i < 6 && await page.locator('.choices').count(); i++) {
    await page.locator('.choices .choice').first().click();
    await page.locator('.s-foot .btn.primary').click();
  }
  await page.locator('.story-rows').first().waitFor();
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
  await page.locator('.s-foot .btn.primary').last().click();
  await page.locator('.units').waitFor();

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
  const ruLink = (await page.locator('header.top a[href="#/listen"]').innerText()).trim();
  check(ruLink === (L === 'en' ? 'Reading' : 'קריאה'), `${L}: the Russian course's Listen link says "${ruLink}"`);
  await nav(page, '#/progress');
  await page.locator('.stats').first().waitFor();
  check(/\b4\b/.test(await page.locator('.meter-note').innerText().catch(() => '')), `${L}: Russian Progress does not show 4 min of reading`);
  check(await page.locator('#nav a').count() === 5, `${L}: Russian: not five tabs`);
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
  await nav(page, '#/story?unit=es03&role=Nobody');
  await page.locator('.story').waitFor();
  check(await page.locator('.story-rows.roleplay').count() === 0, 'a part nobody plays started a role-play');
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await run(browser, { ui: 'en', theme: 'light' });
    await run(browser, { ui: 'he', theme: 'dark' });
    await noRecorder(browser);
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
