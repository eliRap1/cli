// Browser check of the talk package (W1-T, ROADMAP B2, B18), with a fake recogniser and fake voices: the Talk
// tab in place of the Tutor tab (each part one tap away), a whole scene spoken (branches, asking again, the
// repair turn heard fast and the line after it slowly, a model after two misses) and a whole scene typed
// with the microphone off, "Say it your way" (continuous transcript, taught chunks marked, the self-rating
// logged), the Hebrew interface in dark mode at phone size, and the tutor with the API stubbed: the cheapest
// model by default, formal address, About me only when allowed, a call (reply heard first, words hidden,
// corrections after), a correction saved as an own sentence, and "Make me a text" behind the 95% gate.
//   BASE=http://localhost:8093/ node tests/talk.e2e.cjs [screenshot-folder]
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
  const voices = [['Lucia', 'es-ES'], ['Jorge', 'es-ES'], ['Paulina', 'es-MX'], ['Thomas', 'fr-FR'], ['Amelie', 'fr-CA'], ['Samantha', 'en-US']]
    .map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push({ text: u.text, rate: u.rate, voice: u.voice ? u.voice.name : '' }); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, window.__speakMs || 120); },
    addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  // A recogniser that hears window.__say (null: nothing), interim first, then final, then ends; or fails with
  // window.__recError ('not-allowed', 'network'…), then ends, as a phone's does.
  class Rec {
    start() {
      window.__recStarts = (window.__recStarts || 0) + 1;
      window.__recContinuous = !!this.continuous;
      const say = window.__say, err = window.__recError;
      setTimeout(() => {
        if (err) { this.onerror && this.onerror({ error: err }); this.onend && this.onend(); return; }
        if (say == null) { this.onerror && this.onerror({ error: 'no-speech' }); this.onend && this.onend(); return; }
        const a = [{ transcript: say }]; a.isFinal = false;
        this.onresult && this.onresult({ results: [a] });
        setTimeout(() => { const f = [{ transcript: say }]; f.isFinal = true; this.onresult && this.onresult({ results: [f] }); this.onend && this.onend(); }, 60);
      }, 60);
    }
    stop() {} abort() {}
  }
  window.SpeechRecognition = Rec; window.webkitSpeechRecognition = Rec;
};

// A Spanish learner with units 1–21 (es01…es20 in teaching order) met a month ago, nothing due today.
// `units`: how many units in teaching order, or a unit id (every unit up to and including it).
async function seed(page, { ui = 'en', theme = 'light', mic = true, key = '', course = 'es', units = 21, me = null } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, mic, key, course, units, me }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const now = Date.now();
    const c = COURSES[course];
    const cs = { started: now - 60 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    const upTo = typeof units === 'string' ? c.units.findIndex((u) => u.id === units) + 1 : units;
    for (const u of c.units.slice(0, upTo)) {
      cs.units[u.id] = now - 30 * DAY;
      for (const it of u.items) {
        cs.intro[it.id] = now - 30 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 30, d: 5, due: now + 6 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
      if (u.story) cs.stories[u.id] = { ts: now - 20 * DAY, ok: 3, n: 3 };
      // "Nothing due" includes the units' grammar drills and their message to answer (the early units have
      // them since the back-fill): every drill met and not due, every message answered and not due — else
      // the session would open with drills and a reply instead of the plan a section checks.
      for (const d of u.drillItems || []) {
        cs.intro[d.id] = now - 20 * DAY;
        cs.cards[`${d.id}|p`] = { s: 30, d: 5, due: now + 6 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 };
      }
      if (u.reply) ((cs.ext.reply ||= { cards: {}, last: now - 10 * DAY }).cards[u.id] = { s: 20, d: 5, due: now + 6 * DAY, last: now - 10 * DAY, reps: 2, lapses: 0 });
    }
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic, aiKey: key, aiModel: '' },
      courses: { [course]: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: me ? { me } : {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, theme, mic, key, course, units, me });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
// Text nodes that say "null" or "undefined" (a missing part written out by the DOM): where they are.
const nullText = (page) => page.evaluate(() => {
  const out = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (/^(null|undefined)$/.test(n.textContent.trim())) out.push(n.parentElement?.className || n.parentElement?.tagName || '?');
  }
  return out;
});
const noNull = async (page, where) => { const found = await nullText(page); check(!found.length, `${where}: "null" on screen in ${found.join(', ')}`); };

// Says `text` into the scene's microphone and waits until the scene has reacted.
async function sayInScene(page, text) {
  const before = await page.evaluate(() => [document.querySelectorAll('.sc-bubble').length, document.querySelector('.sc-run > .heard')?.textContent || '', !!document.querySelector('.sc-sum')]);
  await page.evaluate((x) => { window.__say = x; }, text);
  await page.locator('.sc-ans .mic').click();
  await page.waitForFunction((b) => {
    const n = document.querySelectorAll('.sc-bubble').length;
    const s = document.querySelector('.sc-run > .heard')?.textContent || '';
    return n !== b[0] || (s && s !== b[1] && !/Listening|מקשיב/.test(s)) || !!document.querySelector('.sc-sum') || !!document.querySelector('.sc-model');
  }, before, { timeout: 5000 });
  await page.waitForTimeout(80);
}
// Waits for the next line of the other person (a new bubble on their side).
const nextLine = (page, n) => page.waitForFunction((n) => document.querySelectorAll('.sc-bubble.them').length >= n && !!document.querySelector('.sc-ans .mic, .sc-ans input'), n, { timeout: 5000 });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(fakes);
  await page.goto(base);

  // ── 1. The Talk tab without a key ──
  await seed(page);
  await page.goto(base + '#/talk');
  await page.locator('.tk-page').waitFor();
  check(await page.title() === 'Talk · Daber', 'talk: title is ' + await page.title());
  check(await page.locator('#nav a[href="#/talk"].on').count() === 1, 'talk: the Talk tab is not current');
  check(await page.locator('#nav a[href="#/tutor"]').count() === 0, 'talk: the Tutor tab is still in the bar');
  check(await page.evaluate(() => document.activeElement?.tagName) === 'H1', 'talk: the screen does not start at its heading');
  const sceneTitles = await page.locator('.tk-scenes .tk-title').allInnerTexts();
  // (the scenes open to this learner, as the course data has them: the list grows with the course's scenes)
  const openTitles = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const S = await import('./js/scenes.js');
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    return S.openScenes(COURSES[st.course], st.courses[st.course]).map((sc) => sc.title.en);
  });
  check(sceneTitles.length >= 3 && sceneTitles.join('|') === openTitles.join('|') && sceneTitles.includes('At the café'), 'talk: scenes listed: ' + sceneTitles.join(', '));
  // "Be <name>": only once the story view takes the part to play (js/views/story.js STORY_ROLES)
  const storyRoles = await page.evaluate(async () => (await import('./js/views/story.js')).STORY_ROLES === true);
  const roleHref = await page.locator('.tk-conv .tk-role').count();
  check(storyRoles ? roleHref >= 2 : roleHref === 0, `talk: ${roleHref} "Be <name>" buttons while the story view ${storyRoles ? 'takes' : 'ignores'} the part`);
  check(/\d+ questions you can answer/.test(await page.locator('.tk-quick').innerText()), 'talk: no quick-question count');
  check(await page.locator('.tk-say .btn.primary').count() === 1, 'talk: no "Say it your way" start');
  const aiText = await page.locator('.tk-ai').innerText();
  check(/Anthropic API key/.test(aiText) && await page.locator('.tk-ai button', { hasText: 'Open Settings' }).count() === 1, 'talk: the tutor card without a key is not one honest line and a Settings link');
  check(!(await overflow(page)), 'talk: horizontal scroll at phone width');
  await shot(page, 't01-talk');
  // a role in a conversation: the story view with the role in the address (one tap)
  if (storyRoles) {
    await page.locator('.tk-conv .tk-role').first().click();
    check(/#\/story\?unit=es\d+&role=/.test(page.url()), 'talk: "Be <name>" does not open the story with the role: ' + page.url());
  } else {
    check(/Hear a conversation you have learned again/.test(await page.locator('.tk-conv').innerText()), 'talk: the conversations promise a part to play the story view does not give');
  }
  // Quick questions: one tap into the engine's qa mode, answered by ear
  await page.goto(base + '#/talk');
  await page.locator('.tk-quick .btn.primary').click();
  check(/#\/session\?mode=qa$/.test(page.url()), 'talk: quick questions do not open mode=qa: ' + page.url());
  await page.locator('.s-body > *').first().waitFor();
  check(await page.locator('.answer-q, .prompt').count() > 0, 'talk: the quick-question session shows nothing');
  await page.locator('.s-top .icon-btn').first().click();

  // ── 2. A whole scene, spoken ──
  await page.goto(base + '#/talk');
  await page.locator('.tk-scenes .tk-item', { hasText: 'At the café' }).locator('button').click();
  await page.locator('.sc-card h2').waitFor();
  check(/#\/scene\?id=es-cafe/.test(page.url()), 'scene: not opened in one tap');
  check(await page.title() === 'Scene · Daber', 'scene: title is ' + await page.title());
  const cardsBefore = Object.keys((await stored(page)).courses.es.cards).length;
  await page.evaluate(() => { window.__spoken = []; });
  await page.locator('.s-foot .btn.primary').click();
  await nextLine(page, 1);
  check(await page.locator('.sc-bubble.them .sc-words[hidden]').count() === 1, 'scene: the line is shown as text although it can be heard');
  const first = await page.evaluate(() => window.__spoken[0]);
  check(first && /tomar|pongo/.test(first.text) && first.voice && first.voice !== 'Lucia', 'scene: the first line is not heard in another voice: ' + JSON.stringify(first));
  // asking again costs nothing: the line again, slowly
  await sayInScene(page, 'perdón puede repetir');
  check(/again, more slowly/.test(await page.locator('.sc-run > .heard').innerText()), 'scene: asking again is not answered');
  check(await page.evaluate(() => window.__spoken.at(-1).rate) < 1, 'scene: the line asked for again is not slower');
  // two coffees → the milk question (the branch of that answer)
  await sayInScene(page, 'dos cafés por favor');
  await nextLine(page, 2);
  check(/leche/.test(await page.evaluate(() => window.__spoken.at(-1).text)), 'scene: two coffees did not lead to the milk question');
  // a miss, then right
  await sayInScene(page, 'buenas noches');
  check(/Not quite/.test(await page.locator('.sc-run > .heard').innerText()), 'scene: a miss is not said');
  await sayInScene(page, 'uno con leche y otro sin leche');
  await nextLine(page, 3);
  await sayInScene(page, 'gracias cuánto es');
  await nextLine(page, 4);
  const fast = await page.evaluate(() => window.__spoken.at(-1));
  check(fast.rate > 1, 'scene: the repair turn is not said fast: ' + JSON.stringify(fast));
  await sayInScene(page, 'perdón cuánto es');
  await nextLine(page, 5);
  check(await page.evaluate(() => window.__spoken.at(-1).rate) < 1, 'scene: the line after the repair is not said slowly');
  await shot(page, 't02-scene-turn');
  // two misses: the model, said once
  await sayInScene(page, 'hola');
  await sayInScene(page, 'buenas tardes');
  check(await page.locator('.sc-model').count() === 1, 'scene: no model after two misses');
  await sayInScene(page, 'gracias hasta luego');
  await page.locator('.sc-sum').waitFor({ timeout: 5000 });
  const sum = await page.locator('.sc-sum').innerText();
  check(/One answer was shown to you/.test(sum) && /comes back/.test(sum), 'scene: the summary is not honest: ' + sum.slice(0, 200));
  // the model shown, with its recorder on a line of its own: the sentence keeps its width
  await page.locator('.sc-said > summary').click();
  {
    const geo = await page.evaluate(() => {
      const row = document.querySelector('.sc-said .sc-has-rec');
      if (!row) return null;
      const r = row.getBoundingClientRect(), tx = row.querySelector('.story-text').getBoundingClientRect(), rec = row.querySelector('.sc-rec').getBoundingClientRect();
      return { row: r.width, text: tx.width, below: rec.top >= tx.bottom - 1, inside: rec.left >= r.left - 1 && rec.right <= r.right + 1 };
    });
    check(geo && geo.text > geo.row * 0.5 && geo.below && geo.inside, 'scene: the recorder squeezes the model sentence on the summary: ' + JSON.stringify(geo));
  }
  await noNull(page, 'scene summary');
  await shot(page, 't03-scene-summary');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.tk-page').waitFor();
  {
    const s = await stored(page);
    const box = s.courses.es.ext.scenes;
    check(box && box.cards['es-cafe'] && box.cards['es-cafe'].reps === 1, 'scene: no card for the scene');
    check(box.meta['es-cafe'].r === 2, 'scene: one model shown should rate 2, got ' + box.meta['es-cafe']?.r);
    check(Object.keys(s.courses.es.cards).length === cardsBefore, 'scene: the scene card went into the item cards');
    const kinds = Object.values(s.days)[0]?.kinds?.es || {};
    check(kinds['speak-open'] > 0, 'scene: the time is not booked as open speaking');
    check(/Comes back/.test(await page.locator('.tk-scenes .tk-item', { hasText: 'At the café' }).innerText()), 'talk: the scene done does not say when it comes back');
  }

  // ── 3. A whole scene, typed (microphone off), in French ──
  await seed(page, { mic: false, course: 'fr', units: 9 });
  await page.goto(base + '#/scene?id=fr-cafe');
  await page.locator('.sc-card').waitFor();
  check(/type your answers/i.test(await page.locator('.sc-card').innerText()), 'typed: no word that answers are typed');
  await page.locator('.s-foot .btn.primary').click();
  let typedTurns = 0;
  // (the first typed without its accents: counted, with the words written right under it)
  for (const answer of ['Bonjour, un cafe, s\'il vous plait.', 'Non merci, c\'est tout.', 'Pardon, vous pouvez répéter ?', 'Merci, au revoir !']) {
    await page.locator('.sc-ans input.answer').waitFor({ timeout: 5000 });
    if (!typedTurns) await noNull(page, 'typed turn');
    await page.locator('.sc-ans input.answer').fill(answer);
    // (Enter in the box checks it, as the button does)
    if (typedTurns % 2) await page.locator('.sc-ans input.answer').press('Enter');
    else await page.locator('.s-foot .btn.primary').click();
    typedTurns++;
    await page.waitForFunction((n) => document.querySelectorAll('.sc-bubble.me').length >= n || !!document.querySelector('.sc-sum'), typedTurns, { timeout: 5000 });
    if (typedTurns === 1) {
      const fix = await page.locator('.sc-bubble.me').first().innerText();
      check(/mind the accent/.test(fix) && /café/.test(fix) && /plaît/.test(fix), 'typed: an answer taken with a slip is not shown written right: ' + fix);
      check(await page.locator('.sc-bubble.me').first().locator('.sc-fix mark').count() >= 1, 'typed: the letters to fix are not marked');
      await shot(page, 't02b-scene-typed-slip');
    }
  }
  await page.locator('.sc-sum').waitFor({ timeout: 5000 });
  check(/Every answer was your own/.test(await page.locator('.sc-sum').innerText()), 'typed: a scene answered right is not "every answer your own"');
  check(await page.locator('.sc-said .sc-fixed').count() === 1, 'typed: the summary does not keep the answer written right');
  await noNull(page, 'typed summary');
  check((await stored(page)).courses.fr.ext.scenes.meta['fr-cafe'].r === 3, 'typed: rating 3 expected');
  await page.locator('.s-foot .btn.primary').click();

  // ── 3b. The day's scene inside a daily session (the `scene` slot), right after the first new item ──
  // (the packages share half of the session — js/engine.js PACKAGE_SHARE — so on a day that also has a library text,
  // a re-listen and the week's quick-fire, the scene waits for the next day: here those were done yesterday)
  await seed(page, { units: 6 });
  await page.evaluate(async (DAY) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const L = await import('./js/listen.js');
    const now = Date.now();
    const s = JSON.parse(localStorage.getItem('daber.v1'));
    const cs = s.courses.es;
    const done = { s: 9, d: 5, due: now + 20 * DAY, last: now - DAY, reps: 2, lapses: 0 };
    cs.ext.listen = { cards: Object.fromEntries(L.sources(COURSES.es).filter((x) => x.kind === 'story' ? cs.stories[x.id] : L.isOpen(COURSES.es, cs, x)).map((x) => [x.id, { ...done }])), meta: {} };
    cs.ext.fluency = { quick: [{ ts: now - DAY, n: 10, ok: 8, fast: 6, lat: [2100] }], retell: [] };
    localStorage.setItem('daber.v1', JSON.stringify(s));
  }, DAY);
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
  await page.goto(base + '#/session');
  let seenIntro = false, reached = false;
  for (let i = 0; i < 8 && !reached; i++) {
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.sc-card').count()) { reached = true; break; }
    if (await page.locator('.card.intro').count()) seenIntro = true;
    else if (!(await page.locator('.card.pattern').count())) break; // an exercise first: not the plan expected
    await page.locator('.s-foot .btn.primary').click();
    await page.waitForTimeout(120);
  }
  check(reached && seenIntro, 'session: the scene did not come right after the first new item');
  if (reached) {
    check(/At the café/.test(await page.locator('.sc-card').innerText()), 'session: not the café scene');
    await page.locator('.s-foot .btn.primary').click();
    await nextLine(page, 1);
    for (const [n, x] of [[2, 'un café con leche por favor'], [3, 'y un agua por favor'], [4, 'gracias cuánto es'], [5, 'cómo'], [0, 'gracias adiós']]) {
      await sayInScene(page, x);
      if (n) await nextLine(page, n);
    }
    await page.locator('.sc-sum').waitFor({ timeout: 5000 });
    await noNull(page, 'session: the scene summary');
    const xpBefore = (await stored(page)).courses.es.xp || 0;
    await page.locator('.s-foot .btn.primary').click();
    await page.waitForFunction(() => !document.querySelector('.sc-sum'), null, { timeout: 5000 });
    const s = await stored(page);
    check(s.courses.es.ext.scenes?.meta?.['es-cafe']?.r === 3, 'session: the scene was not rated from the session');
    check((s.courses.es.xp || 0) > xpBefore, 'session: the scene earned no points');
    check((Object.values(s.days)[0]?.kinds?.es?.['speak-open'] || 0) > 0, 'session: the scene\'s time is not booked as open speaking');
    await page.locator('.s-top .icon-btn').first().click();
  }

  // ── 4. Say it your way ──
  // (every unit up to es61 in teaching order: since the back-fill the early units have speaking tasks too, so
  // es61 — a unit with no model answer of its own — is the newest one with a task only when it is the last met)
  await seed(page, { units: 'es61' });
  await page.goto(base + '#/talk');
  await page.locator('.tk-say .btn.primary').click();
  await page.locator('.say-card').waitFor();
  check(/#\/say\?unit=es61/.test(page.url()), 'say: not the newest unit with a speaking task: ' + page.url());
  await page.locator('.say-card .btn.link.small[aria-pressed]').click();
  check(await page.locator('.say-starters li').count() >= 5, 'say: no starters');
  await page.evaluate(() => { window.__say = 'hola me pone un café con leche y una caña por favor'; });
  await page.locator('.say-screen .mic').click();
  await page.waitForFunction(() => document.querySelectorAll('.say-tx mark').length >= 2, null, { timeout: 5000 }).catch(() => errors.push('say: taught chunks not marked'));
  check(await page.evaluate(() => window.__recContinuous), 'say: recognition is not continuous');
  check(/2 phrases from the course/.test(await page.locator('.say-used').innerText()), 'say: the phrases used are not counted');
  check(await page.locator('.say-in .say-swap', { hasText: 'Type instead' }).count() === 1, 'say: no way to type instead');
  // es61 has no model answer of its own: sentences of the unit for its questions, said to be that
  await page.locator('.say-help-show').click();
  check(await page.locator('.say-model:not([hidden]) .say-help li').count() >= 3, 'say: no sentences to use');
  check(/Sentences you could use/.test(await page.locator('.say-model').innerText()) && !/model answer/i.test(await page.locator('.say-model').innerText()), 'say: sentences of the unit presented as a model answer');
  await noNull(page, 'say');
  check(await page.locator('.say-fixes, .say-out button', { hasText: 'Corrections' }).count() === 0 || !(await page.locator('.say-out button', { hasText: 'Corrections' }).isVisible()), 'say: corrections offered without a key');
  await shot(page, 't04-say');
  await page.locator('.say-rate .btn.good').click();
  await page.locator('.tk-page').waitFor();
  {
    const log = (await stored(page)).courses.es.ext.talk?.log || [];
    check(log.length === 1 && log[0].u === 'es61' && log[0].r === 2, 'say: the self-rating is not logged: ' + JSON.stringify(log));
  }

  // ── 4b. Say it your way when the microphone fails ──
  // refused: typing, with the reason said, and no microphone offered again on this screen
  await page.goto(base + '#/say?unit=es61');
  await page.locator('.say-card').waitFor();
  await page.evaluate(() => { window.__recError = 'not-allowed'; });
  await page.locator('.say-screen .mic').click();
  await page.locator('.say-input').waitFor({ timeout: 5000 }).catch(() => errors.push('say: a refused microphone leaves no way to type'));
  check(/not allowed/.test(await page.locator('.say-why').innerText().catch(() => '')), 'say: a refused microphone is not explained');
  check(await page.locator('.say-screen .mic').count() === 0 && await page.locator('.say-swap').count() === 0, 'say: the refused microphone is still offered');
  await page.locator('.say-input').fill('me pone un café con leche');
  check(await page.locator('.say-tx mark').count() >= 1, 'say: typed after a refusal, the phrases are not marked');
  await shot(page, 't04b-say-refused');
  await page.goto(base + '#/talk');
  // offline: what was heard is kept in the box, the reason said, and speaking can be tried again
  await page.evaluate(() => { window.__recError = null; window.__say = 'hola me pone un café con leche'; });
  await page.goto(base + '#/say?unit=es61');
  await page.locator('.say-screen .mic').click();
  await page.waitForFunction(() => document.querySelectorAll('.say-tx mark').length >= 1 && !document.querySelector('.say-screen .mic.live'), null, { timeout: 5000 });
  await page.evaluate(() => { window.__recError = 'network'; });
  await page.locator('.say-screen .mic').click();
  await page.locator('.say-input').waitFor({ timeout: 5000 }).catch(() => errors.push('say: a network failure leaves no way to type'));
  check(/internet/.test(await page.locator('.say-why').innerText().catch(() => '')), 'say: a network failure is not explained');
  check(/me pone un café/.test(await page.locator('.say-input').inputValue().catch(() => '')), 'say: what was heard before the failure is lost');
  await page.evaluate(() => { window.__recError = null; window.__say = 'y una caña'; });
  await page.locator('.say-swap', { hasText: 'Speak instead' }).click();
  await page.locator('.say-screen .mic').click();
  await page.waitForFunction(() => /una caña/.test(document.querySelector('.say-tx')?.textContent || ''), null, { timeout: 5000 }).catch(() => errors.push('say: speaking again after a failure does not work'));
  check(/me pone un café.*una caña/.test(await page.locator('.say-tx').innerText()), 'say: a new stretch of speech does not add to what was said');
  await noNull(page, 'say after a failure');
  await page.evaluate(() => { window.__say = null; });
  await page.goto(base + '#/talk');

  // ── 5. Hebrew, dark, phone size ──
  await seed(page, { ui: 'he', theme: 'dark' });
  await page.goto(base + '#/talk');
  await page.locator('.tk-page').waitFor();
  check(await page.locator('#nav a[href="#/talk"] span:not(.ico)').innerText() === 'דיבור', 'he: the tab is not called דיבור');
  check(await page.locator('.tk-page h1').innerText() === 'דיבור', 'he: heading');
  check(/סצנות/.test(await page.locator('.tk-scenes h2').innerText()) && /שאלות מהירות/.test(await page.locator('.tk-quick h2').innerText()), 'he: section titles not in Hebrew');
  check(!(await overflow(page)), 'he: horizontal scroll');
  await shot(page, 't05-talk-he-dark');
  await page.locator('.tk-scenes .tk-item').nth(1).locator('button').click();
  await page.locator('.s-foot .btn.primary').click();
  await nextLine(page, 1);
  const sides = await page.evaluate(() => {
    const them = document.querySelector('.sc-bubble.them').getBoundingClientRect();
    return { right: Math.round(innerWidth - them.right), left: Math.round(them.left) };
  });
  check(sides.right < sides.left, 'he: the other person is not on the starting (right) side: ' + JSON.stringify(sides));
  check(!(await overflow(page)), 'he: horizontal scroll in a scene');
  await shot(page, 't06-scene-he-dark');
  await page.locator('.s-top .icon-btn').first().click();
  // a unit title that ends in a question mark: no full stop after it
  await seed(page, { ui: 'he', course: 'fr', units: 3 });
  await page.goto(base + '#/talk');
  await page.locator('.tk-page').waitFor();
  {
    const txt = await page.locator('.tk-page').innerText();
    check(!/[?!]\./.test(txt), 'he: a full stop after a question mark: ' + (txt.match(/.{0,30}[?!]\./) || [''])[0]);
    check(/תיפתח אחרי יחידה/.test(txt), 'he: no word of when the first scene opens');
  }

  // ── 6. The tutor, with a key (API stubbed) ──
  const calls = [];
  await page.route('https://api.anthropic.com/**', async (route) => {
    const body = JSON.parse(route.request().postData() || '{}');
    calls.push(body);
    let text;
    if (/short texts/.test(body.system)) {
      text = calls.filter((c) => /short texts/.test(c.system)).length <= 1
        ? 'Marta: Hola, buenos días. ||| Hi, good morning.\nLuis: Hola, Marta. ¿Qué quieres? ||| Hi Marta. What do you want?\nMarta: Un café con leche, por favor. ||| A coffee with milk, please.'
        : 'El ornitorrinco desayuna frambuesas. ||| x\nLa ornitóloga contempla el horizonte. ||| y';
    } else if (/spoke freely/.test(body.system)) {
      text = 'Me pone un café, por favor. ||| Could I have a coffee, please? ||| "me pones" is informal';
    } else {
      text = '¡Hola! ¿Qué te pongo?\n===\nHi! What can I get you?\n===\nQuiero un café. ||| I want a coffee.\n"quero" → quiero';
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text }], usage: { input_tokens: 900, output_tokens: 300, cache_read_input_tokens: 2000 } }) });
  });
  await seed(page, { key: 'sk-ant-test', me: { name: 'Noa', gender: 'f', city: 'Haifa', aiOk: false } });
  const cheapest = await page.evaluate(async () => (await import('./js/ai.js')).cheapestModel());
  await page.goto(base + '#/talk');
  await page.locator('.tk-ai .btn.primary').waitFor();
  check(/ten minutes/.test(await page.locator('.tk-ai').innerText()) && /cheapest/.test(await page.locator('.tk-ai').innerText()), 'tutor card: no cost note for the default model');
  await page.locator('.tk-ai .btn.primary').click();
  await page.locator('.tutor .chip').first().waitFor();
  check(await page.title() === 'Tutor · Daber', 'tutor: title');
  check(await page.locator('.tutor .tu-unit').count() === 1 && await page.locator('.tutor .tu-trip').count() === 5, 'tutor: no unit chip or trip situations');
  // formal address, then a trip situation
  await page.locator('.tutor .tu-formal').click();
  await page.locator('.tutor .tu-trip').nth(2).click();
  await page.locator('.bubble.them:not(.typing)').first().waitFor();
  {
    const b = calls.at(-1);
    check(b.model === cheapest, 'tutor: the default model is not the cheapest: ' + b.model);
    check(/Address the learner with usted/.test(b.system), 'tutor: formal address not asked for');
    check(/hotel reception/.test(b.system), 'tutor: the trip situation is not the scenario');
    check(!/Noa|Haifa/.test(b.system), 'tutor: About-me details sent without consent');
    check(!('thinking' in b) && !('temperature' in b), 'tutor: a parameter the current models reject');
  }
  check(/so far: (about \$\d|less than a cent)/.test(await page.locator('.tu-spent').innerText()), 'tutor: the cost of the conversation is not shown: ' + await page.locator('.tu-spent').innerText());
  // a typed message: its correction can be saved as an own sentence
  await page.locator('.chat-input input').fill('quero un cafe');
  await page.locator('.chat-input .btn.primary').click();
  await page.locator('.bubble.me .tu-save').waitFor({ timeout: 5000 });
  await page.locator('.bubble.me .tu-save').click();
  {
    const own = (await stored(page)).courses.es.ext.own?.items || [];
    check(own.some((o) => o.t === 'Quiero un café.' && o.en === 'I want a coffee.' && o.from === 'tutor'), 'tutor: the correction is not saved as an own sentence with its meaning: ' + JSON.stringify(own));
    const fb = await page.locator('.bubble.me .bubble-fb').first().innerText();
    check(/Quiero un café\. — I want a coffee\./.test(fb) && !/\|\|\|/.test(fb), 'tutor: the correction is not shown with its meaning: ' + fb);
  }
  // About me, allowed: sent
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.ext.me.aiOk = true; localStorage.setItem('daber.v1', JSON.stringify(s)); });
  await page.reload();
  await page.locator('.tutor .chip').first().waitFor();
  await page.locator('.tutor-new, .tutor .chip').first().click().catch(() => {});
  await page.locator('.tutor .chip').first().click();
  await page.waitForFunction((n) => true, null);
  await page.waitForTimeout(300);
  check(/their name is Noa; a woman; lives in Haifa/.test(calls.at(-1).system), 'tutor: About-me details not sent although allowed');
  // a call: hold to talk; the reply heard first, its words hidden; the corrections after the reply
  await page.locator('.tu-modes button').nth(1).click();
  await page.locator('.tu-talk').waitFor();
  check(await page.locator('.chat-input').count() === 0, 'call: the text box is still there');
  // (the reply takes a second and a half to say)
  await page.evaluate(() => { window.__say = 'quero un cafe'; window.__spoken = []; window.__speakMs = 1500; });
  await page.locator('.tu-talk').dispatchEvent('pointerdown');
  await page.locator('.tu-talk').dispatchEvent('pointerup');
  await page.locator('.bubble.them.tu-hidden').last().waitFor({ timeout: 5000 });
  check(await page.evaluate(() => window.__spoken.some((s) => /Qué te pongo/.test(s.text))), 'call: the reply is not heard');
  check(await page.locator('.bubble.me').count() === 1 && await page.locator('.bubble.me .bubble-fb').count() === 0, 'call: the corrections are shown before the reply was heard');
  await page.waitForFunction(() => document.querySelectorAll('.bubble.me .bubble-fb').length >= 1, null, { timeout: 5000 }).catch(() => errors.push('call: the corrections never came after the reply'));
  await page.evaluate(() => { window.__speakMs = 0; });
  await page.locator('.bubble.them.tu-hidden .btn.link').last().click();
  check(/Qué te pongo/.test(await page.locator('.bubble.them').last().innerText()), 'call: the words are not shown when tapped');
  await shot(page, 't07-tutor-call');
  // "Make me a text": kept at ≥95% known, refused below
  await page.locator('.tu-make').click();
  await page.locator('.tu-text').waitFor({ timeout: 5000 });
  check(/You know \d+% of its words/.test(await page.locator('.tu-text').innerText()), 'text: the share known is not shown');
  await page.locator('.tu-make').click();
  await page.waitForFunction(() => [...document.querySelectorAll('.bubble.error')].some((b) => /too many new words/.test(b.textContent)), null, { timeout: 5000 })
    .catch(() => errors.push('text: a text with too many new words was not refused'));
  await shot(page, 't08-tutor-text');
  // Say it your way, with a key: a correction, saved
  await page.goto(base + '#/say?unit=es61');
  await page.evaluate(() => { window.__say = 'me pones un cafe'; });
  await page.locator('.say-screen .mic').click();
  await page.locator('.say-out button', { hasText: 'Corrections' }).waitFor({ timeout: 5000 });
  await page.locator('.say-out button', { hasText: 'Corrections' }).click();
  await page.locator('.say-fix .btn.link').waitFor({ timeout: 5000 });
  await page.locator('.say-fix .btn.link').click();
  {
    const own = (await stored(page)).courses.es.ext.own?.items || [];
    check(own.some((o) => o.t === 'Me pone un café, por favor.' && o.en === 'Could I have a coffee, please?' && o.from === 'talk'), 'say: the correction is not saved with its meaning');
  }
  await page.unroute('https://api.anthropic.com/**');

  await browser.close();
  if (errors.length) {
    console.error('FAILED:\n' + errors.join('\n'));
    process.exit(1);
  }
  console.log('talk e2e OK');
})().catch((e) => { console.error(e); process.exit(1); });
