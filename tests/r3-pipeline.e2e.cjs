// Browser check of round 3, package B — what only the session screen shows:
//   · a drill that speaks of the speaker (fr03 "Say it about yourself": "Je suis très content." / "…contente.") in the
//     learner's own gender: a woman accepted with "contente" is shown, played and hinted "contente", also when she
//     wrote the man's form or gave up; a man sees "content"; a learner with no gender the form they gave; the contrast
//     card before a leech's next showing compares with her own form too;
//   · a practised conversation line prompted to a woman in the feminine (its hf: pt03:~3 "אני עייפה"), in Hebrew; her
//     answer "Tô cansada…" shown, played and compared as hers, as for a drill; a slip in the man's form of a drill
//     compared with hers; a line whose Hebrew is a woman's (es39:~1, which now has an hm) answered by a man: in Hebrew
//     he is prompted in his own gender and shown his own form, in English his own form too;
//   · no "null" on screen, no sideways scrolling at phone width.
//   BASE=http://localhost:8093/ node tests/r3-pipeline.e2e.cjs [screenshot-folder]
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
  const list = [['Thomas', 'fr-FR'], ['Luciana', 'pt-BR'], ['Samantha', 'en-US']].map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      getVoices: () => list, cancel() {}, addEventListener() {}, removeEventListener() {},
      speak(u) { window.__spoken.push(u.text); setTimeout(() => u.onstart && u.onstart(), 5); setTimeout(() => u.onend && u.onend(), 30); },
    },
  });
};

// A learner of `course` who has met the first `units` units (and their conversations), with About me's gender, and a
// production card for each of `cards` (a drill or a conversation line: neither is introduced like a unit item).
async function seed(page, { ui = 'en', course = 'fr', units = 30, gender = 'f', cards = [], lapses = 0, miss = null, audio = true } = {}) {
  // (out of the session first: a session open saves its state as it goes, which would write over the new one)
  await page.goto(base + '#/');
  await page.waitForLoadState('load');
  await page.waitForTimeout(300);
  await page.evaluate(async ({ DAY, ui, course, units, gender, cards, lapses, miss, audio }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const c = COURSES[course];
    const now = Date.now();
    const cs = { started: now - 60 * DAY, profile: { listen: 1, read: 1, speak: 1, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {}, miss: {} };
    c.units.slice(0, units).forEach((u, k) => {
      cs.units[u.id] = now - (50 - k) * DAY;
      u.items.forEach((it, i) => {
        cs.intro[it.id] = now - (50 - k) * DAY + i;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 30, d: 5, due: now + 6 * DAY, last: now - 3 * DAY, reps: 4, lapses: 0 };
      });
      if (u.story) cs.stories[u.id] = { ts: now - 10 * DAY, ok: 3, n: 3 };
    });
    for (const id of cards) {
      cs.intro[id] = now - 5 * DAY;
      cs.cards[`${id}|p`] = { s: 2, d: 6, due: now - DAY, last: now - 3 * DAY, reps: 2, lapses };
      if (miss) cs.miss[`${id}|p`] = { input: miss, ts: now - DAY, ex: 'transform' };
    }
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme: 'light', audio, mic: false, aiKey: '', aiModel: '' },
      courses: { [course]: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: gender ? { me: { name: 'Noa', gender } } : {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, course, units, gender, cards, lapses, miss, audio });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const nav = async (page, hash) => { await page.evaluate((x) => { location.hash = x; }, hash); await page.waitForTimeout(60); };
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const nullText = (page) => page.evaluate(() => {
  const out = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (/^(null|undefined|NaN)$/.test(n.textContent.trim())) out.push(n.parentElement?.className || '?');
  return out;
});
async function screen(page, where) {
  await page.waitForTimeout(80);
  const found = await nullText(page);
  check(!found.length, `${where}: "null" written on screen in ${found.join(', ')}`);
  check(!(await overflow(page)), `${where}: horizontal scroll at phone width`);
}

const DRILL = 'fr03:d:je_suis_content';
const HIS = 'Je suis très content.', HERS = 'Je suis très contente.';
const mask = (s) => s.replace(/(\p{L})(\p{L}*)/gu, (m, a, b) => a + '·'.repeat(b.length));
// The drill, answered (typed; '' gives up). → what the answer screen shows and says
async function drill(page, typed, { hint = false } = {}) {
  await nav(page, '#/session?mode=custom&ids=' + encodeURIComponent(`${DRILL}|p`));
  await page.locator('.drill').waitFor();
  await page.locator('input.answer').waitFor();
  let hinted = '';
  if (hint) {
    await page.locator('.s-foot .btn.ghost').nth(1).click();
    hinted = (await page.locator('.hint-box').innerText()).trim();
  }
  await page.evaluate(() => { window.__spoken = []; });
  if (typed) {
    await page.locator('input.answer').fill(typed);
    await page.locator('.s-foot .btn.primary').click();
  } else await page.locator('.s-foot .btn.ghost').first().click();
  await page.locator('.fb').waitFor();
  await page.waitForTimeout(120);
  return {
    cls: await page.locator('.fb').getAttribute('class'),
    answer: (await page.locator('.fb .fb-answer').innerText()).trim(),
    spoken: await page.evaluate(() => window.__spoken.slice()),
    hinted,
  };
}

async function drills(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);

  // a woman, accepted with "contente": shown and said "contente", and hinted with its letters
  await seed(page, { gender: 'f', cards: [DRILL] });
  let r = await drill(page, HERS, { hint: true });
  check(/\bok\b/.test(r.cls), 'a woman\'s "contente" is not right: ' + r.cls);
  check(r.answer.startsWith(HERS), `a woman accepted with "contente" is shown "${r.answer}"`);
  check(r.spoken.includes(HERS) && !r.spoken.includes(HIS), 'the answer said aloud is not hers: ' + JSON.stringify(r.spoken));
  check(r.hinted === mask(HERS), `the hint is not her form's letters: "${r.hinted}" (want "${mask(HERS)}")`);
  await screen(page, 'drill, woman');
  await shot(page, 'r3b-1-drill-woman');
  // …also when she wrote the man's form (right) or gave up
  await seed(page, { gender: 'f', cards: [DRILL] });
  r = await drill(page, HIS);
  check(/\bok\b/.test(r.cls) && r.answer.startsWith(HERS), `a woman who wrote "content": ${r.cls} / "${r.answer}"`);
  await seed(page, { gender: 'f', cards: [DRILL] });
  r = await drill(page, '');
  check(/\bbad\b/.test(r.cls) && r.answer.startsWith(HERS), `a woman who gave up is shown "${r.answer}"`);
  // a man: his own
  await seed(page, { gender: 'm', cards: [DRILL] });
  r = await drill(page, HIS);
  check(/\bok\b/.test(r.cls) && r.answer.startsWith(HIS) && !r.answer.includes('contente'), `a man is shown "${r.answer}"`);
  // no gender chosen: the form given, else the drill's own
  await seed(page, { gender: null, cards: [DRILL] });
  r = await drill(page, HERS);
  check(r.answer.startsWith(HERS), `no gender, "contente" written: shown "${r.answer}"`);
  await seed(page, { gender: null, cards: [DRILL] });
  r = await drill(page, '');
  check(r.answer.startsWith(HIS), `no gender, given up: shown "${r.answer}"`);
  // a wrong answer is compared with her form, word by word
  await seed(page, { gender: 'f', cards: [DRILL] });
  r = await drill(page, 'Je suis très heureuse.');
  check(/\bbad\b/.test(r.cls) && r.answer.replace(/\s+/g, ' ').startsWith(HERS), `a woman's wrong answer is compared with "${r.answer}"`);

  // a slip in the man's form (a typo): the answer row is her form, the one played
  await seed(page, { gender: 'f', cards: [DRILL] });
  r = await drill(page, 'Je suis très contnt.');
  check(r.answer.replace(/\s+/g, ' ').startsWith(HERS) && !r.answer.includes(HIS), `a woman's typo in "content" is compared with "${r.answer}"`);
  check(r.spoken.includes(HERS) && !r.spoken.includes(HIS), 'a woman\'s typo: the answer said aloud is not hers: ' + JSON.stringify(r.spoken));

  // the contrast card before a leech's next showing (four lapses and a miss): her form
  await seed(page, { gender: 'f', cards: [DRILL], lapses: 5, miss: 'Je suis content' });
  await nav(page, '#/session?mode=custom&ids=' + encodeURIComponent(`${DRILL}|p`));
  await page.locator('.card.contrast').waitFor();
  const ct = (await page.locator('.card.contrast .ct-answer').innerText()).replace(/\s+/g, ' ').trim();
  check(ct === HERS, `the contrast card compares a woman with "${ct}"`);
  await screen(page, 'contrast, woman');
  await shot(page, 'r3b-2-contrast');
  await ctx.close();
}

// A conversation line practised as the learner's own, in Hebrew: a woman is prompted with its hf.
async function hebrewLine(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`he pageerror: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  const line = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const it = COURSES.pt.byId['pt03:~3'];
    return { he: it.he, hf: it.hf };
  });
  check(!!line.hf && line.hf !== line.he, 'pt03:~3 has no hf of its own: ' + JSON.stringify(line));
  for (const [gender, want, not] of [['f', line.hf, line.he], ['m', line.he, line.hf]]) {
    await seed(page, { ui: 'he', course: 'pt', units: 10, gender, cards: ['pt03:~3'], audio: false });
    await nav(page, '#/session?mode=custom&ids=' + encodeURIComponent('pt03:~3|p'));
    await page.locator('.s-body .prompt, .s-body .choices').first().waitFor();
    const text = await page.locator('.s-body').innerText();
    check(text.includes(want) && !text.includes(not), `pt03:~3 prompted to a ${gender === 'f' ? 'woman' : 'man'} as: ${text.replace(/\s+/g, ' ').slice(0, 160)}`);
    check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'Hebrew: not right to left');
    await screen(page, `line, ${gender}`);
    if (gender === 'f') await shot(page, 'r3b-3-line-woman');
  }
  await ctx.close();
}

// A conversation line said from its meaning (produce: write, microphone off), answered. → what the answer screen shows
async function answerLine(page, id, typed) {
  await nav(page, '#/session?mode=custom&ids=' + encodeURIComponent(`${id}|p`));
  await page.locator('.s-body .prompt input.answer, .s-body input.answer').first().waitFor();
  await page.evaluate(() => { window.__spoken = []; });
  await page.locator('input.answer').fill(typed);
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.fb').waitFor();
  await page.waitForTimeout(120);
  return {
    cls: await page.locator('.fb').getAttribute('class'),
    answer: (await page.locator('.fb .fb-answer').innerText()).replace(/\s+/g, ' ').trim(),
    spoken: await page.evaluate(() => window.__spoken.slice()),
  };
}

// A line said as the learner's own, answered in their gender: the answer screen agrees with the prompt and the answer.
async function lineAnswers(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`line pageerror: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  const HIS = 'Tô cansado, Ana. Muito cansado.', HERS = 'Tô cansada, Ana. Muito cansada.';
  for (const ui of ['he', 'en']) {
    // a woman (prompted "אני עייפה" in Hebrew): "cansada" is right, and shown, said and compared as hers
    await seed(page, { ui, course: 'pt', units: 10, gender: 'f', cards: ['pt03:~3'] });
    let r = await answerLine(page, 'pt03:~3', HERS);
    check(/\bok\b/.test(r.cls) && r.answer.startsWith(HERS), `${ui}: a woman's "${HERS}" is shown "${r.answer}" (${r.cls})`);
    check(r.spoken.includes(HERS) && !r.spoken.includes(HIS), `${ui}: the line said aloud to a woman is not hers: ` + JSON.stringify(r.spoken));
    await screen(page, `line answer, woman, ${ui}`);
    if (ui === 'he') await shot(page, 'r3b-4-line-answer-woman');
    // …a wrong answer compared with her form
    await seed(page, { ui, course: 'pt', units: 10, gender: 'f', cards: ['pt03:~3'] });
    r = await answerLine(page, 'pt03:~3', 'Tô cansada, Ana. Muito feliz.');
    check(/\bbad\b/.test(r.cls) && r.answer.startsWith(HERS), `${ui}: a woman's wrong answer is compared with "${r.answer}"`);
    // a man: his own
    await seed(page, { ui, course: 'pt', units: 10, gender: 'm', cards: ['pt03:~3'] });
    r = await answerLine(page, 'pt03:~3', HIS);
    check(/\bok\b/.test(r.cls) && r.answer.startsWith(HIS), `${ui}: a man is shown "${r.answer}"`);
  }
  // es39:~1, Marta's "אני מאוד עייפה" (hm "אני מאוד עייף"): a man in Hebrew is prompted in his own gender and, even
  // if he answers in the feminine, is shown his own form; in English ("I'm very tired") his own form
  const CANSADA = 'Hoy no me apetece. Estoy muy cansada.', CANSADO = 'Hoy no me apetece. Estoy muy cansado.';
  await seed(page, { ui: 'he', course: 'es', units: 40, gender: 'm', cards: ['es39:~1'] });
  let r = await answerLine(page, 'es39:~1', CANSADA);
  check(/\bok\b/.test(r.cls) && r.answer.startsWith(CANSADO), `he: a man, prompted in his own gender (hm), is shown "${r.answer}"`);
  await seed(page, { ui: 'en', course: 'es', units: 40, gender: 'm', cards: ['es39:~1'] });
  r = await answerLine(page, 'es39:~1', CANSADA);
  check(/\bok\b/.test(r.cls) && r.answer.startsWith(CANSADO), `en: a man is shown "${r.answer}"`);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await drills(browser);
    await hebrewLine(browser);
    await lineAnswers(browser);
  } finally {
    await browser.close();
  }
  if (errors.length) { console.error('r3-pipeline e2e FAILED:\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log('r3-pipeline e2e OK');
})().catch((e) => { console.error(e); console.error(errors); process.exit(1); });
