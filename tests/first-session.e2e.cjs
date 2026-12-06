// Browser check of the first session's shape (a new German learner, Hebrew, phone width):
//   · the unit's explanation shows its list of rules as rows, the rest behind "More about this";
//   · new items come three at a time, each group practised before the next introduction;
//   · the prompt of an exercise stays where it is when the answer sheet opens;
//   · the first time a sentence is written its words can be tapped into the answer (word tiles), and it is right;
//   · the setup asks a beginner one thing (from zero, or some known), not four skills;
//   · Home, with one language, names the button that adds another, and says what today brings.
//   BASE=http://localhost:8093/ node tests/first-session.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };
const fakes = () => {
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  Object.defineProperty(window, 'speechSynthesis', { configurable: true,
    value: { getVoices: () => [], cancel() {}, addEventListener() {}, removeEventListener() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 20); } } });
};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  await ctx.addInitScript(fakes);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('page error: ' + e.message));
  const shot = (n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled' }) : null);
  await page.goto(base); await page.waitForLoadState('load'); await page.waitForTimeout(400);
  // 0. the setup: a course that starts from zero asks one thing — from zero (chosen), or some of it known
  await page.locator('.pick', { hasText: 'עברית' }).click();
  await page.locator('.pick.course', { hasText: 'Deutsch' }).click();
  await page.locator('.ob-level').waitFor();
  const opts = page.locator('.ob-level .ob-opt');
  check(await opts.count() === 2 && await opts.nth(0).getAttribute('aria-pressed') === 'true', 'setup: "from zero" is not the chosen answer');
  check(await page.locator('.profile-row').count() === 4 && !(await page.locator('.profile-row').first().isVisible()), 'setup: the four skills are asked of a beginner');
  await opts.nth(1).click();
  check(await page.locator('.profile-row').first().isVisible() && await page.locator('.ob-level .ob-opt').nth(1).getAttribute('aria-pressed') === 'true', 'setup: "I already know some" does not open the skills');
  await page.locator('.ob-level .ob-opt').nth(0).click();
  check(!(await page.locator('.profile-row').first().isVisible()), 'setup: back to "from zero" leaves the skills open');
  await shot('fs-level');
  await page.locator('.btn.primary', { hasText: 'המשך' }).click();
  await page.locator('.ob-mins').waitFor();
  await page.evaluate(() => {
    const now = Date.now();
    const cs = { started: now, profile: { listen: 1, read: 1, speak: 0, write: 1 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {} };
    const st = { v: 1, ui: 'he', onboarded: true, course: 'de', settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme: 'dark', audio: true, mic: false, aiKey: '', aiModel: '' },
      courses: { de: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: {} };
    localStorage.setItem('daber.v1', JSON.stringify(st)); history.replaceState(null, '', location.pathname);
  });
  await page.reload(); await page.locator('.page').first().waitFor();
  // Home: one language, and a button that says it adds another
  const add = page.locator('.chip.add');
  check(await add.count() === 1 && /\S/.test((await add.textContent()) || ''), 'Home: the add-a-language button has no words');
  // the day's card: what today brings (a handful of new items), not everything the course has left
  const newToday = parseInt(await page.locator('.hero .kv').nth(1).innerText(), 10);
  check(newToday >= 3 && newToday <= 14, `Home: ${newToday} new today`);
  await shot('fs-home');

  await page.evaluate(() => { location.hash = '#/session'; });
  await page.locator('.card.pattern').waitFor();
  // 1. the explanation
  const rows = await page.locator('.card.pattern > .rules li').count();
  check(rows >= 4, `explanation: ${rows} rows of rules`);
  check(await page.locator('.card.pattern .rule-k').count() >= 4, 'each rule row leads with its snippet');
  const toggle = page.locator('.pat-toggle');
  check(await toggle.count() === 1, 'a long explanation has "More about this"');
  check(await page.locator('.pat-more').isHidden(), 'the rest of the explanation is folded');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  check(!wide, 'explanation: sideways scrolling');
  await shot('fs-pattern');
  await toggle.click();
  check(await page.locator('.pat-more').isVisible() && await page.locator('.pat-toggle').count() === 0, '"More about this" opens the rest');
  await page.locator('.s-foot .btn.primary').click();

  // 2-4. the steps that follow
  const kinds = [];
  let bank = false, steady = null;
  for (let i = 0; i < 30 && !bank; i++) {
    await page.waitForTimeout(350);
    const input = page.locator('input.answer:not([disabled])');
    if (await page.locator('.card.intro').count()) { kinds.push('intro'); await page.locator('.s-foot .btn.primary').click(); continue; }
    if (await page.locator('.choices .choice').count() && !(await page.locator('.s-foot .fb').count())) {
      kinds.push('pick');
      const top = await page.locator('.prompt').evaluate((el) => el.getBoundingClientRect().top);
      await page.locator('.choices .choice').first().click();
      await page.locator('.s-foot .fb').waitFor();
      const after = await page.locator('.prompt').evaluate((el) => el.getBoundingClientRect().top);
      if (steady === null) steady = Math.abs(after - top);
      await page.locator('.s-foot .btn.primary').click();
      continue;
    }
    if (await input.count()) {
      const tiles = page.locator('.bank .tile');
      if (await tiles.count()) {
        kinds.push('tiles'); bank = true;
        await shot('fs-tiles');
        const words = await tiles.allTextContents();
        const want = words.includes('Morgen') ? ['Guten', 'Morgen'] : words.includes('Tag') ? ['Guten', 'Tag'] : [];
        check(want.length === 2, `tiles: ${words.join(' ')}`);
        check(words.length > want.length, 'tiles: words of other sentences among them');
        for (const w of want) await tiles.filter({ hasText: new RegExp(`^${w}$`) }).first().click();
        check((await input.inputValue()) === want.join(' '), `tiles fill the answer: "${await input.inputValue()}"`);
        check(await page.locator('.bank .tile.used').count() === 2, 'used tiles are marked');
        // a used tile taken back, then tapped again
        await tiles.filter({ hasText: new RegExp(`^${want[1]}$`) }).first().click();
        check((await input.inputValue()) === want[0], 'a used tile takes its word back');
        await tiles.filter({ hasText: new RegExp(`^${want[1]}$`) }).first().click();
        const top = await page.locator('.prompt').evaluate((el) => el.getBoundingClientRect().top);
        await page.locator('.s-foot .btn.primary').click();
        await page.locator('.s-foot .fb').waitFor();
        check(await page.locator('.s-foot .fb.ok').count() === 1, 'the tapped sentence is right');
        const after = await page.locator('.prompt').evaluate((el) => el.getBoundingClientRect().top);
        check(Math.abs(after - top) <= 1, `written answer: the prompt moved ${Math.round(after - top)} px when the sheet opened`);
        await shot('fs-tiles-done');
      } else {
        kinds.push('write');
        await input.fill('Hallo'); await page.keyboard.press('Enter');
        await page.locator('.s-foot .fb').waitFor();
        await page.locator('.s-foot .btn.primary').click();
      }
      continue;
    }
    const next = page.locator('.s-foot .btn.primary');
    if (await next.count()) { kinds.push('other'); await next.click(); } else break;
  }
  const order = kinds.join(' ');
  check(/^intro intro intro pick pick pick/.test(order), `three new items, then each practised: ${order}`);
  check(!/intro intro intro intro/.test(order), `more than three introductions in a row: ${order}`);
  check(steady !== null && steady <= 1, `picking an answer: the prompt moved ${steady} px when the sheet opened`);
  check(bank, `no word tiles on a first written sentence: ${order}`);

  await browser.close();
  if (errors.length) { console.error('first-session e2e FAILED:\n- ' + errors.join('\n- ')); process.exit(1); }
  console.log('first-session e2e OK (' + order + ')');
})();
