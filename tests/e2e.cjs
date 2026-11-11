// Browser smoke test: node tests/e2e.cjs [screenshot-dir]   (needs Playwright + a server on :8080)
const { chromium, devices } = require('playwright');
const out = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8080/';

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'] });
  const page = await ctx.newPage();
  // Lets the test move the app's clock forward (window.__skew, in ms) without waiting.
  await ctx.addInitScript(() => { const real = Date.now.bind(Date); window.__skew = 0; Date.now = () => real() + window.__skew; });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  let expectFailures = false; // set while the tutor test makes the stubbed API fail on purpose
  page.on('console', (m) => { if (m.type() === 'error' && !(expectFailures && /Failed to load resource/.test(m.text()))) errors.push('console: ' + m.text()); });
  const shot = async (name) => { if (out) await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' }); };
  const click = (text) => page.getByRole('button', { name: text, exact: false }).first().click();
  const seen = new Set();

  // One pass through whatever step is on screen. Answers right about 3 times out of 4.
  async function playStep(i) {
    const foot = page.locator('.s-foot');
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.summary').count()) return false;
    if (await page.locator('.card.pattern').count()) { seen.add('pattern'); if (i < 3) await shot('s-pattern'); await foot.locator('.btn.primary').click(); return true; }
    if (await page.locator('.card.intro').count()) { if (!seen.has('intro')) await shot('s-intro'); seen.add('intro'); await foot.locator('.btn.primary').click(); return true; }
    if (await page.locator('.choices').count()) {
      if (!seen.has('mc')) await shot('s-choice');
      seen.add('mc');
      await page.locator('.choice').nth(i % 4).click();
    } else if (await page.locator('input.answer').count()) {
      // The phone keyboard must not autocorrect answers into other words.
      const attrs = await page.locator('input.answer').evaluate((el) => [el.getAttribute('autocorrect'), el.getAttribute('spellcheck')]);
      if (attrs[0] !== 'off' || attrs[1] !== 'false') errors.push('answer field autocorrect/spellcheck: ' + attrs);
      const kind = (await page.locator('.cloze').count()) ? 'cloze' : (await page.locator('.prompt .icon-btn.big').count()) ? 'dictation' : 'produce';
      if (!seen.has(kind)) await shot('s-' + kind);
      seen.add(kind);
      if (i % 5 === 4) await click(/I don't know|אין לי מושג/);
      else {
        const answer = await page.evaluate(() => window.__answer?.() || 'hola');
        if (await page.locator('.kbd').count()) {
          seen.add('kbd');
          for (const ch of 'да') await page.locator('.kbd .key', { hasText: ch }).first().dispatchEvent('pointerdown');
        } else await page.locator('input.answer').fill(i % 3 ? answer : 'xx yy');
        await foot.locator('.btn.primary').click();
      }
    } else if (await page.locator('.mic-wrap, .s-body .hint').count()) {
      seen.add('speak');
      await shot('s-speak');
      await click(/Show answer|הצגת התשובה/);
      await click(/Yes, I had it|כן, ידעתי/);
      return true;
    }
    await page.locator('.fb').waitFor({ timeout: 5000 }).catch(async (e) => { await shot('FAIL'); console.error('STUCK:', (await page.locator('.session').innerText()).slice(0, 400), errors); throw e; });
    const cls = await page.locator('.fb').getAttribute('class');
    if (!seen.has(cls)) { seen.add(cls); await shot('s-' + cls.replace(/\s+/g, '-')); }
    await page.locator('.fb .btn.primary').click({ timeout: 5000 }).catch(async (e) => { await shot('FAIL'); console.error('STUCK2:', cls, '|', (await page.locator('.session').innerText()).slice(0, 500), errors); throw e; });
    return true;
  }

  await page.goto(base);
  await shot('01-welcome');
  await click('English');
  await shot('02-pick-language');
  await page.locator('.pick').first().click();
  await shot('03-profile');
  await click('Continue');
  await shot('04-minutes');
  await click('Start learning');
  await page.locator('.hero').waitFor();
  await shot('05-home');

  // Shorten the session so the run reaches the summary quickly.
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.settings.minutes = 5; localStorage.setItem('daber.v1', JSON.stringify(s)); });
  await page.reload();
  await page.locator('.hero .btn.primary').click();
  for (let i = 0; i < 45 && await playStep(i); i++);
  await page.locator('.s-top .icon-btn').first().click();
  await page.locator('.hero').waitFor();

  // With the clock pushed forward a minute per step, the five-minute session reaches its summary.
  await page.locator('.hero .btn.primary').click();
  for (let i = 0; i < 30 && await playStep(i); i++) await page.evaluate(() => { window.__skew += 61000; });
  await page.locator('.summary').waitFor();
  await shot('06-summary');
  await click('Done');
  await page.locator('.hero').waitFor();
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.settings.minutes = 10; localStorage.setItem('daber.v1', JSON.stringify(s)); });
  await page.reload();
  await page.locator('.hero').waitFor();
  await shot('07-home-after');

  for (const [route, name] of [['course', '08-course'], ['progress', '09-progress'], ['settings', '10-settings'], ['method', '11-method'], ['tutor', '12-tutor']]) {
    await page.goto(base + '#/' + route);
    await page.locator('.page').waitFor();
    if (out) await page.screenshot({ path: `${out}/${name}.png`, fullPage: true, animations: 'disabled' });
  }

  // Hebrew interface + Russian literacy track.
  await page.goto(base + '#/settings');
  await click('עברית');
  await page.goto(base + '#/add');
  await shot('13-add-he');
  await page.locator('.pick', { hasText: 'Русский' }).click();
  await shot('14-profile-ru-he');
  await click('המשך');
  // Russian asks what the learner can already read, row by row; this one marks nothing and starts
  // with the letters.
  await page.locator('.pl-row').first().waitFor();
  if (await page.locator('.pl-row').count() !== 6) throw new Error('expected six alphabet rows in the reading check');
  await page.locator('.pl-row').nth(0).locator('.seg button').first().click();
  await page.locator('.pl-row').nth(1).locator('.seg button').first().click();
  await shot('14b-placement-he');
  await page.locator('.pl-row').nth(0).locator('.seg button').last().click();
  await page.locator('.pl-row').nth(1).locator('.seg button').last().click();
  await page.locator('.onboard .btn.primary').click();
  await page.locator('.hero').waitFor();
  await shot('15-home-he');
  await page.locator('.hero .btn.primary').click();
  for (let i = 0; i < 60 && await playStep(i + 1); i++);
  await shot('16-ru-session');
  // A story stays closed until its unit has been learned, also when the address is typed by hand.
  // (the redirect replaces the history entry, so set the address from inside the page)
  await page.evaluate(() => { location.hash = '#/story?unit=ru07'; });
  await page.waitForFunction(() => location.hash.startsWith('#/course'));
  await page.locator('.units').waitFor();
  if (await page.locator('.card.story').count()) throw new Error('a locked story opened by address');
  // With the unit learned: read → questions → text with translation.
  await page.goto(base + '#/settings');
  await page.evaluate(async () => {
    const { COURSES } = await import('./js/courses.js');
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    for (const it of COURSES.ru.unitById.ru07.items) st.courses.ru.intro[it.id] = Date.now() - 2 * 86400000;
    localStorage.setItem('daber.v1', JSON.stringify(st));
  });
  await page.reload();
  await page.locator('.page').first().waitFor();
  await page.evaluate(() => { location.hash = '#/story?unit=ru07'; });
  await page.locator('.card.story').waitFor();
  await shot('16b-story-read');
  await page.locator('.s-foot .btn.primary').click();
  for (let q = 0; q < 3; q++) {
    await page.locator('.choice').first().click();
    if (q === 0) await shot('16c-story-question');
    await page.locator('.s-foot .btn.primary').click();
  }
  await page.locator('.story-score').waitFor();
  await shot('16d-story-text');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.units, .page').first().waitFor();
  seen.add('story');

  await page.goto(base + '#/progress');
  await page.locator('.page').waitFor();
  if (out) await page.screenshot({ path: `${out}/17-progress-he.png`, fullPage: true, animations: 'disabled' });

  for (const k of ['pattern', 'intro', 'mc', 'produce', 'kbd', 'story']) if (!seen.has(k)) errors.push('never saw step kind: ' + k);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

  // The optional AI tutor, with the API stubbed: what the app sends, what it shows, how it fails.
  {
    const calls = [];
    let mode = 'ok';
    await page.route('https://api.anthropic.com/**', async (route) => {
      const req = route.request();
      calls.push({ headers: req.headers(), body: JSON.parse(req.postData() || '{}') });
      if (mode === 'offline') return route.abort();
      if (mode !== 'ok') return route.fulfill({ status: mode, contentType: 'application/json', body: JSON.stringify({ type: 'error', error: { type: 'x', message: 'detail from the server' } }) });
      const text = '<b>Привет!</b> Как дела?\n===\nשלום! מה נשמע?\n===\n✓';
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text }] }) });
    });
    await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('daber.v1')); st.settings.aiKey = 'sk-ant-test'; st.settings.audio = false; localStorage.setItem('daber.v1', JSON.stringify(st)); });
    await page.goto(base + '#/settings');
    await page.reload();
    await page.goto(base + '#/tutor');
    await page.locator('.chip').first().click();
    await page.locator('.bubble.them:not(.typing)').first().waitFor();
    const first = calls[0];
    if (!first) errors.push('tutor: no request was sent');
    else {
      const hd = first.headers, b = first.body;
      if (hd['x-api-key'] !== 'sk-ant-test' || !hd['anthropic-version'] || hd['anthropic-dangerous-direct-browser-access'] !== 'true') errors.push('tutor: request headers are wrong: ' + JSON.stringify(hd));
      if (!/^claude-/.test(b.model) || !(b.max_tokens >= 4000) || !b.system || !Array.isArray(b.messages) || b.messages[0].role !== 'user') errors.push('tutor: request body is wrong: ' + JSON.stringify(b).slice(0, 300));
      if ('temperature' in b || 'top_p' in b || 'thinking' in b) errors.push('tutor: the request sends a parameter the current models reject');
      // The spelling course: the partner corrects spelling, and the alphabet's keyboard is there.
      if (!/spelling mistake/.test(b.system)) errors.push('tutor: the Russian spelling course does not ask for spelling corrections');
    }
    if (!(await page.locator('.tutor-kb .kbd').count())) errors.push('tutor: no on-screen keyboard in the Russian spelling course');
    if (await page.locator('.bubble.them b').count()) errors.push('tutor: markup from the model was injected into the page');
    if (!(await page.locator('.bubble.them').first().innerText()).includes('<b>Привет!</b>')) errors.push('tutor: the reply text is not shown as written');
    await shot('18-tutor-he');
    expectFailures = true;
    for (const [m, want] of [[401, 'נדחה'], [429, 'בקשות'], [500, 'בעיה'], ['offline', 'חיבור']]) {
      mode = m;
      await page.locator('.chat-input input').fill('привет');
      await page.locator('.chat-input .btn.primary').click();
      await page.waitForFunction((w) => [...document.querySelectorAll('.bubble.error')].some((b) => b.textContent.includes(w)), want, { timeout: 5000 }).catch(() => errors.push(`tutor: no clear message for ${m}`));
      if (await page.locator('.chat-input input').inputValue() !== 'привет') errors.push(`tutor: the message typed before a failure (${m}) was lost`);
    }
    const saved = await page.evaluate(() => localStorage.getItem('daber.v1'));
    if (!saved.includes('sk-ant-test')) errors.push('tutor: key not kept on the device');
    await page.unroute('https://api.anthropic.com/**');
    expectFailures = false;
  }
  await browser.close();
  console.log('step kinds seen:', [...seen].join(', '));
  if (overflow) errors.push('horizontal overflow on progress page');
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('e2e OK');
})().catch((e) => { console.error(e); process.exit(1); });
