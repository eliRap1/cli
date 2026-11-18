// Browser check of R3-A in a scene (js/views/scene.js shows a near miss): a near miss typed in fr-famille —
// "Je suis de Israël." and "J'adore le fromaje." — is not taken, the scene stays on the turn, and the answer is shown
// written right with what was off (in English, and in Hebrew), the typed answer left in the box to put right; then the
// right answer moves the scene on. A slip in a number answer (fr-marche) is shown as the learner's own sentence, no '#'.
//   BASE=http://localhost:8093/ node tests/r3-grade.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = () => {
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const synth = { cur: null, getVoices: () => [{ name: 'Thomas', lang: 'fr-FR', localService: true, voiceURI: 'v0' }],
    cancel() { const u = this.cur; this.cur = null; if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; setTimeout(() => u.onstart && u.onstart(), 5); setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 60); },
    addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
};
// A French learner with every unit up to `upTo` met a month ago, nothing due; the microphone off (answers typed).
async function seed(page, { ui = 'en', upTo = 'fr15' } = {}) {
  await page.evaluate(async ({ DAY, ui, upTo }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const now = Date.now(), c = COURSES.fr;
    const cs = { started: now - 60 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    for (const u of c.units.slice(0, c.units.findIndex((x) => x.id === upTo) + 1)) {
      cs.units[u.id] = now - 30 * DAY;
      for (const it of u.items) { cs.intro[it.id] = now - 30 * DAY; for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 30, d: 5, due: now + 6 * DAY, last: now - 10 * DAY, reps: 4, lapses: 0 }; }
    }
    const st = { v: 1, ui, onboarded: true, course: 'fr', settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme: 'light', audio: true, mic: false, aiKey: '', aiModel: '' },
      courses: { fr: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, upTo });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const typeAnswer = async (page, x) => {
  await page.locator('.sc-ans input.answer').waitFor({ timeout: 5000 });
  await page.locator('.sc-ans input.answer').fill(x);
  await page.locator('.sc-ans input.answer').press('Enter');
  await page.waitForTimeout(150);
};
const theirs = (page) => page.locator('.sc-bubble.them').count();

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(fakes);
  await page.goto(base);

  for (const ui of ['en', 'he']) {
    await seed(page, { ui });
    await page.goto(base + '#/scene?id=fr-famille');
    await page.locator('.sc-card').waitFor();
    await page.locator('.s-foot .btn.primary').click();
    await typeAnswer(page, "Bonjour, madame ! Je m'appelle Noa.");
    await page.waitForFunction(() => document.querySelectorAll('.sc-bubble.them').length >= 2, null, { timeout: 5000 });
    // ── an elision near miss ──
    const before = await theirs(page);
    await typeAnswer(page, 'Je suis de Israël.');
    const near = page.locator('.sc-run > .heard .sc-near');
    check(await near.count() === 1, `${ui}: the near miss is not shown`);
    const text = await near.innerText().catch(() => '');
    check(/d'Israël/.test(text) && (ui === 'en' ? /drops its vowel/.test(text) : /מאבדת את התנועה/.test(text)), `${ui}: the near miss does not say what was off: ${text}`);
    check(ui === 'en' ? /^Almost/.test(text) : /^כמעט/.test(text), `${ui}: the near miss is not shown as "almost": ${text}`);
    check(!/Not quite what the task asks|זה עוד לא מה שהמשימה מבקשת/.test(text), `${ui}: the near miss is shown as a plain miss`);
    check(await near.locator('mark').count() >= 1, `${ui}: the letters to put right are not marked`);
    check(await theirs(page) === before, `${ui}: a near miss moved the scene on`);
    check(await page.locator('.sc-ans input.answer').inputValue() === 'Je suis de Israël.', `${ui}: the typed answer was not left in the box`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${ui}: the page scrolls sideways`);
    if (OUT) await page.screenshot({ path: `${OUT}/r3-near-${ui}.png`, fullPage: true });
    await typeAnswer(page, "Je suis d'Israël.");
    await page.waitForFunction((n) => document.querySelectorAll('.sc-bubble.them').length > n, before, { timeout: 5000 }).catch(() => check(false, `${ui}: the right answer did not move the scene on`));
    check(await page.locator('.sc-run > .heard .sc-near').count() === 0, `${ui}: the near miss stays on the next turn`);
  }

  // ── one letter off: "fromaje" (English interface), at the cheese turn ──
  await seed(page, { ui: 'en' });
  await page.goto(base + '#/scene?id=fr-famille');
  await page.locator('.sc-card').waitFor();
  await page.locator('.s-foot .btn.primary').click();
  for (const x of ["Bonjour, madame ! Je m'appelle Noa. Je suis d'Israël.", 'Vous pouvez répéter ?', 'Bonjour ! Ils ont quel âge, les enfants ?']) {
    const n = await theirs(page);
    await typeAnswer(page, x);
    await page.waitForFunction((k) => document.querySelectorAll('.sc-bubble.them').length > k, n, { timeout: 5000 }).catch(() => check(false, 'cheese: did not get past ' + x));
  }
  // (turns up to the cheese question: answer each with the scene's model until the task asks about cheese)
  for (let k = 0; k < 6; k++) {
    const task = await page.locator('.sc-task .sc-cue').innerText().catch(() => '');
    if (/cheese/i.test(task)) break;
    const model = await page.evaluate(async () => {
      const S = await import('./js/scenes.js');
      const { COURSES } = await import('./js/courses.js');
      const sc = S.sceneById(COURSES.fr, 'fr-famille');
      const cue = document.querySelector('.sc-task .sc-cue')?.textContent || '';
      return sc.turns.find((t) => t.task.en === cue)?.model.replace(/Dani/g, 'Noa') || '';
    });
    const n = await theirs(page);
    await typeAnswer(page, model);
    await page.waitForFunction((x) => document.querySelectorAll('.sc-bubble.them').length > x, n, { timeout: 5000 }).catch(() => {});
  }
  check(/cheese/i.test(await page.locator('.sc-task .sc-cue').innerText().catch(() => '')), 'cheese: never reached the cheese turn');
  const n = await theirs(page);
  await typeAnswer(page, "J'adore le fromaje.");
  const near = await page.locator('.sc-run > .heard .sc-near').innerText().catch(() => '');
  check(/fromage/.test(near) && /one letter is off/.test(near), 'cheese: the one-letter near miss is not shown: ' + near);
  check(await theirs(page) === n, 'cheese: a near miss moved the scene on');
  if (OUT) await page.screenshot({ path: `${OUT}/r3-near-fromage.png`, fullPage: true });

  // ── a slip in a number answer: the learner's own sentence, never '#' ──
  await seed(page, { ui: 'en', upTo: 'fr22' });
  const open = await page.evaluate(async () => {
    const S = await import('./js/scenes.js');
    const { COURSES } = await import('./js/courses.js');
    const { state, courseState } = await import('./js/store.js');
    return S.sceneOpen(COURSES.fr, courseState('fr'), S.sceneById(COURSES.fr, 'fr-marche'));
  });
  if (open) {
    await page.goto(base + '#/scene?id=fr-marche');
    await page.locator('.sc-card').waitFor();
    await page.locator('.s-foot .btn.primary').click();
    await typeAnswer(page, "Trois kilos de tomates, s'il vous plait.");
    await page.waitForFunction(() => document.querySelectorAll('.sc-bubble.me').length >= 1, null, { timeout: 5000 });
    const fix = await page.locator('.sc-bubble.me').first().innerText();
    check(/Trois kilos de tomates, s.il vous plaît/.test(fix.replace(/\s+/g, ' ')) && !/#/.test(fix), 'number: the correction is not the learner\'s own sentence: ' + fix);
  } else check(false, 'number: fr-marche is not open for this learner (seed more units)');

  await browser.close();
  if (errors.length) { console.error('FAIL\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log('r3-grade e2e: OK');
})().catch((e) => { console.error(e); process.exit(1); });
