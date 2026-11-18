// Browser smoke test: node tests/e2e.cjs [screenshot-dir]   (needs Playwright + a server on :8080)
// AXE=/path/to/axe.min.js also runs axe-core on the main screens (no critical violations allowed).
const { chromium, devices } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8080/';
const AXE = process.env.AXE && fs.existsSync(process.env.AXE) ? fs.readFileSync(process.env.AXE, 'utf8') : null;
const DAY = 86400000;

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
  let checkMeaning = false; // the Russian spelling course shows the meaning under a dictation (A14)
  // Accessibility (A11): axe-core when it is available (AXE=…), on the screen as it is.
  const axe = async (label) => {
    if (!AXE) return;
    await page.addScriptTag({ content: AXE });
    const r = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
    for (const v of r.violations.filter((x) => x.impact === 'critical')) errors.push(`axe ${label}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`);
  };
  // A11: the verdict is announced and focused; the step's question is focused when there is no answer box.
  const focusName = () => page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + '.' + a.className + (a.getAttribute('role') ? '[' + a.getAttribute('role') + ']' : '') : 'none'; });

  // A text step (a library text's first round: "New text") or a story or text heard again (js/views/listen.js):
  // heard (or read, in the literacy course or with "Read it instead") → its questions → read along, or the
  // re-listen's result → Continue. Its phases are told apart by what is on screen, not by its words, so it
  // reads the same in Hebrew. Records 'text' (a first round, read along at the end) or 'relisten'.
  async function readText() {
    const foot = page.locator('.s-foot');
    if (!seen.has('text-shot')) { seen.add('text-shot'); await shot('s-text'); }
    for (let k = 0; k < 16; k++) {
      await page.waitForTimeout(80);
      const card = page.locator('.s-body .ls-card');
      if (await card.count()) {
        // The last phase: read along (a first round) or the re-listen's result; its Continue ends the step.
        if (await card.locator('.ls-line').count()) { seen.add('text'); await foot.locator('.btn.primary').click(); return true; }
        if (await card.locator('.ls-next').count()) { seen.add('relisten'); await foot.locator('.btn.primary').click(); return true; }
        // Heard with no text: "Read it instead" (the fake-less browser may never finish speaking); then on.
        const go = foot.locator('.btn.primary');
        if (await go.isDisabled()) { await foot.locator('.btn.link').first().click(); continue; }
        await go.click();
        continue;
      }
      // A question about it: an answer, then Continue (enabled once answered).
      if (await page.locator('.s-body .choices .choice').count()) {
        await page.locator('.s-body .choice').first().click();
        await foot.locator('.btn.primary:not([disabled])').click();
        continue;
      }
      // A text without questions: "Did you follow it?"
      if (await foot.locator('.btn.good').count()) { await foot.locator('.btn.good').click(); continue; }
      break;
    }
    errors.push('a text step could not be read through: ' + (await page.locator('.session').innerText()).slice(0, 300));
    return false;
  }

  // One pass through whatever step is on screen. Answers right about 3 times out of 4.
  async function playStep(i) {
    const foot = page.locator('.s-foot');
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.summary').count()) return false;
    if (await page.locator('.card.pattern').count()) { seen.add('pattern'); if (i < 3) await shot('s-pattern'); await foot.locator('.btn.primary').click(); return true; }
    // (before the checks below: a text step has a hint, and its questions are choices, but no answer sheet)
    if (await page.locator('.s-body .ls-card').count()) return readText();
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
      if (kind === 'dictation' && checkMeaning) {
        if (!(await page.locator('.prompt .meaning').count())) errors.push('A14: a Russian dictation without its meaning');
        seen.add('dictation-meaning');
      }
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
    if (!seen.has('fb-focus')) {
      seen.add('fb-focus');
      const f = await focusName();
      if (!/fb-title\[status\]/.test(f)) errors.push('A11: the verdict does not take the focus: ' + f);
      // B22: with the answer sheet up the body may scroll under it: it is a tab stop then.
      const tab = await page.locator('.s-body').getAttribute('tabindex');
      if (tab !== '0') errors.push('B22: the session body is not a tab stop while the answer sheet is up: tabindex ' + tab);
    }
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
  // A11: each screen has its own title, starts at its heading, and the tip is a real link.
  if (await page.title() !== 'Today · Daber') errors.push('A11: home title is ' + await page.title());
  if (!(await page.locator('a.card.tip[href="#/method"]').count())) errors.push('A11: the home tip is not a link');
  await axe('home');

  // Shorten the session so the run reaches the summary quickly.
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('daber.v1')); s.settings.minutes = 5; localStorage.setItem('daber.v1', JSON.stringify(s)); });
  await page.reload();
  await page.locator('.hero .btn.primary').click();
  await page.locator('.s-body > *').first().waitFor();
  if (await page.title() !== 'Practice · Daber') errors.push('A11: session title is ' + await page.title());
  if (await page.locator('.bar[role="progressbar"][aria-valuenow]').count() !== 1) errors.push('A11: the session bar is not a progress bar');
  await page.waitForTimeout(100);
  if (!/^(H2|DIV)\./.test(await focusName())) errors.push('A11: the first step is not focused: ' + await focusName());
  // The step's container is a region named by its question, with the focus (or its answer box has it).
  {
    const b = await page.evaluate(() => {
      const el = document.querySelector('.s-body');
      const by = el.getAttribute('aria-labelledby');
      // (a tab stop only when it scrolls with nothing in it to tab to: no answer sheet is up yet)
      const bare = el.scrollHeight > el.clientHeight + 1 && !el.querySelector('a[href], button:not([disabled]), input:not([disabled]), textarea, select');
      return { role: el.getAttribute('role'), tab: el.getAttribute('tabindex'), want: bare ? '0' : '-1', name: ((by && document.getElementById(by)?.textContent) || el.getAttribute('aria-label') || '').trim(), here: document.activeElement === el || el.contains(document.activeElement) };
    });
    if (b.role !== 'region' || b.tab !== b.want || !b.name || !b.here) errors.push('A11: the session body is not a named region with the focus: ' + JSON.stringify(b));
  }
  await axe('session');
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

  for (const [route, name, title] of [['course', '08-course', 'Course'], ['progress', '09-progress', 'Progress'], ['settings', '10-settings', 'Settings'], ['method', '11-method', 'How this app teaches'], ['tutor', '12-tutor', 'Tutor']]) {
    await page.evaluate((r) => { location.hash = '#/' + r; }, route);
    await page.locator('.page h1').first().waitFor();
    if (await page.title() !== `${title} · Daber`) errors.push(`A11: ${route} title is ${await page.title()}`);
    if (!/^H1\./.test(await focusName())) errors.push(`A11: ${route} does not start at its heading: ${await focusName()}`);
    if (out) await page.screenshot({ path: `${out}/${name}.png`, fullPage: true, animations: 'disabled' });
    await axe(route);
  }
  // A11: every settings control has a name.
  await page.evaluate(() => { location.hash = '#/settings'; });
  await page.locator('.set-row').first().waitFor();
  const unnamed = await page.evaluate(() => [...document.querySelectorAll('.page select, .page input:not([type=file])')]
    .filter((el) => !el.labels?.length && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')).map((el) => el.outerHTML.slice(0, 60)));
  if (unnamed.length) errors.push('A11: settings controls without a label: ' + unnamed.join(' | '));
  if (await page.locator('.seg:not([aria-labelledby])').count()) errors.push('A11: a settings switch without a name');
  if (await page.locator('.chip:not([aria-pressed])').count()) errors.push('A11: a choice chip without aria-pressed');
  // A11: a setting that redraws the screen (the theme) leaves the keyboard on the button that was pressed.
  {
    const was = page.locator('.seg button[aria-pressed="true"]', { hasText: /^(Auto|Light|Dark)$/ });
    const before = await was.innerText();
    await page.locator('.seg button', { hasText: /^Dark$/ }).focus();
    await page.keyboard.press('Enter');
    const f = await page.evaluate(() => { const a = document.activeElement; return a.tagName + ' ' + a.textContent + ' ' + a.getAttribute('aria-pressed'); });
    if (f !== 'BUTTON Dark true') errors.push('A11: focus after choosing a theme is on ' + f);
    await page.locator('.seg button', { hasText: new RegExp('^' + before + '$') }).click();
  }

  // Hebrew interface + Russian literacy track.
  await page.goto(base + '#/settings');
  await click('עברית');
  await page.goto(base + '#/add');
  await shot('13-add-he');
  await page.locator('.pick', { hasText: 'Русский' }).click();
  await shot('14-profile-ru-he');
  // (the real Continue button: a partial match on המשך can hit a course card whose Hebrew blurb says בהמשך while
  // Russian is still loading, and the reading check then never comes)
  await page.locator('.ob-foot .btn.primary', { hasText: 'המשך' }).click();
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
  if (await page.locator('#nav').getAttribute('aria-label') !== 'ראשי') errors.push('A11: the tab bar is not named in Hebrew');
  await page.locator('.hero .btn.primary').click();
  checkMeaning = true;
  // Until the kinds this session is here for have come (a keyboard dictation with its meaning, a typed answer):
  // three alphabet units of introductions and a text step come first, and a wrong choice comes back again, so
  // they may come late. (The ten-minute session has room for about 120 quick steps.)
  const ruKinds = ['kbd', 'dictation-meaning', 'produce'];
  for (let i = 0; i < 120 && !ruKinds.every((k) => seen.has(k)) && await playStep(i + 1); i++);
  checkMeaning = false;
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
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    for (const it of COURSES.ru.unitById.ru07.items) st.courses.ru.intro[it.id] = Date.now() - 2 * 86400000;
    localStorage.setItem('daber.v1', JSON.stringify(st));
  });
  await page.reload();
  await page.locator('.page').first().waitFor();
  await page.evaluate(() => { location.hash = '#/story?unit=ru07'; });
  await page.locator('.card.story').waitFor();
  // A11: the story screen starts at its heading too (it is drawn before it is in the page).
  await page.waitForTimeout(100);
  if (!/^(H2|DIV|P|SPAN)\./.test(await focusName()) || !(await page.evaluate(() => document.querySelector('.card.story').contains(document.activeElement)))) errors.push('A11: the story screen does not start at its heading: ' + await focusName());
  await shot('16b-story-read');
  await page.locator('.s-foot .btn.primary').click();
  for (let q = 0; q < 3; q++) {
    await page.locator('.choice').first().click();
    if (q === 0) await shot('16c-story-question');
    await page.locator('.s-foot .btn.primary').click();
  }
  await page.locator('.story-score').waitFor();
  await shot('16d-story-text');
  // A13: a line in the language is one left-to-right, left-aligned block in the Hebrew interface.
  const align = await page.evaluate(() => [...document.querySelectorAll('.story-row .tl')].map((el) => getComputedStyle(el)).map((c) => c.direction + ' ' + c.textAlign + ' ' + c.display));
  if (!align.length || align.some((a) => a !== 'ltr left block')) errors.push('A13: story text in the Hebrew interface: ' + [...new Set(align)].join(', '));
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.units, .page').first().waitFor();
  seen.add('story');

  await page.goto(base + '#/progress');
  await page.locator('.page').waitFor();
  if (out) await page.screenshot({ path: `${out}/17-progress-he.png`, fullPage: true, animations: 'disabled' });

  for (const k of ['pattern', 'intro', 'mc', 'produce', 'kbd', 'story', 'dictation-meaning']) if (!seen.has(k)) errors.push('never saw step kind: ' + k);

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
  // A13: in Hebrew, "0.6×" keeps its order, and a colon after a snippet stays on the snippet's line.
  {
    const r = await page.evaluate(async () => {
      const { playBtn, rich } = await import('./js/ui.js');
      const { COURSES } = await (await import('./js/courses.js')).loadAll();
      const es = COURSES.es;
      const slow = playBtn(es.items[0], es, { slow: true }).querySelector('.slow');
      const box = document.createElement('div');
      box.style.cssText = 'width:230px;font-size:16px';
      document.querySelector('.page, main').append(box);
      // A long Hebrew line in which the snippet ends near the right edge.
      box.append(...rich('כאן יש עוד כמה מילים בעברית ואז [[buenas noches]]: וזה ממשיך', es));
      const nw = box.querySelector('.nw');
      const res = { slow: slow && slow.tagName + ' ' + slow.getAttribute('dir') + ' ' + slow.textContent, glued: !!nw && nw.textContent.endsWith(':') };
      if (nw) {
        const range = document.createRange();
        const colon = nw.lastChild;
        range.setStart(colon, 0); range.setEnd(colon, 1);
        const c = range.getBoundingClientRect(), w = nw.querySelector('.tl').getClientRects();
        res.sameLine = Math.abs(c.top - w[w.length - 1].top) < 4;
      }
      box.remove();
      return res;
    });
    if (r.slow !== 'BDI ltr 0.6×') errors.push('A13: the slow button is ' + r.slow);
    if (!r.glued || !r.sameLine) errors.push('A13: a colon after a snippet can wrap away from it: ' + JSON.stringify(r));
  }

  // A1: the goal ring counts each language on its own; A9: "Practise a bit more" brings new items.
  {
    await page.evaluate((DAY) => {
      const st = JSON.parse(localStorage.getItem('daber.v1'));
      const now = Date.now();
      const k = (t) => { const d = new Date(t - 4 * 3600000); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
      st.ui = 'en';
      st.courses.es = { started: now - 3 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {} };
      st.courses.de = { started: now - 3 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {} };
      st.course = 'de';
      st.days[k(now)] = { ms: 9 * 60000, n: 30, ok: 25, new: 9, by: { es: 9 * 60000 }, newBy: { es: 9 } };
      st.settings.minutes = 10;
      localStorage.setItem('daber.v1', JSON.stringify(st));
    }, DAY);
    await page.goto(base + '#/');
    await page.reload();
    await page.locator('.hero').waitFor();
    const ring = await page.locator('.ring-text b').innerText();
    if (ring !== '0') errors.push('A1: German shows ' + ring + ' minutes after nine minutes of Spanish');
    const line = await page.locator('.per-course').innerText().catch(() => '');
    if (!/9 min Spanish/.test(line) || !/0 min German/.test(line)) errors.push('A1: no per-language line: ' + line);
    // (by keyboard: the redrawn Home keeps the focus on the chip that was pressed — A11)
    await page.locator('.chip', { hasText: 'Spanish' }).focus();
    await page.keyboard.press('Enter');
    await page.locator('.hero').waitFor();
    if (await page.evaluate(() => document.activeElement.className + ' ' + document.activeElement.textContent) !== 'chip on Spanish') errors.push('A11: focus after choosing a language chip is on ' + await focusName());
    if (await page.locator('.ring-text b').innerText() !== '9') errors.push('A1: Spanish does not show its nine minutes');
    if (await page.locator('.chip[aria-pressed="true"]').innerText() !== 'Spanish') errors.push('A11: the chosen language chip is not pressed');
    // Spanish: goal met (and the day's new items used up): "Practise a bit more" still brings something new.
    await page.evaluate(() => {
      const st = JSON.parse(localStorage.getItem('daber.v1'));
      const day = Object.keys(st.days).sort().pop();
      st.days[day].by.es = 11 * 60000; st.days[day].newBy.es = 99;
      localStorage.setItem('daber.v1', JSON.stringify(st));
    });
    await page.reload();
    await page.locator('.hero').waitFor();
    await click('Practise a bit more');
    await page.waitForFunction(() => location.hash.includes('more=1'));
    let fresh = false;
    for (let i = 0; i < 6 && !fresh; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.card.intro, .card.pattern').count()) fresh = true;
      else if (!(await playStep(i))) break;
    }
    if (!fresh) errors.push('A9: "Practise a bit more" brought nothing new');
    await page.locator('.s-top .icon-btn').first().click();
    await page.locator('.hero').waitFor();
  }

  // A2: one missed day is a normal day; several days away with a backlog offer the short way back.
  {
    const setAway = (missed, due) => page.evaluate(({ missed, due, DAY }) => {
      const st = JSON.parse(localStorage.getItem('daber.v1'));
      const now = Date.now();
      const k = (t) => { const d = new Date(t - 4 * 3600000); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
      st.days = { [k(now - (missed + 1) * DAY)]: { ms: 600000, n: 50, ok: 40, new: 5, by: { es: 600000 } }, [k(now - (missed + 2) * DAY)]: { ms: 600000, n: 50, ok: 40, new: 5, by: { es: 600000 } } };
      st.courses.es.cards = {};
      st.log = [];
      return import('./js/courses.js').then((m) => m.loadAll()).then(({ COURSES }) => {
        for (const it of COURSES.es.items.slice(0, due)) {
          st.courses.es.intro[it.id] = now - 9 * DAY;
          st.courses.es.cards[it.id + '|p'] = { s: 3, d: 5, due: now - DAY, last: now - 9 * DAY, reps: 2, lapses: 0 };
        }
        localStorage.setItem('daber.v1', JSON.stringify(st));
      });
    }, { missed, due, DAY });
    await setAway(1, 80);
    await page.reload();
    await page.locator('.hero').waitFor();
    if (await page.locator('.callout.accent', { hasText: 'Welcome back' }).count()) errors.push('A2: one missed day greeted as a comeback');
    if (!/Start today/.test(await page.locator('.hero .btn.primary').innerText())) errors.push('A2: one missed day does not start the normal session');
    await setAway(3, 80);
    await page.reload();
    await page.locator('.hero').waitFor();
    if (!(await page.locator('.callout.accent', { hasText: 'Welcome back' }).count())) errors.push('A2: three days away with 80 due: no way back offered');
    await setAway(3, 20);
    await page.reload();
    await page.locator('.hero').waitFor();
    if (await page.locator('.callout.accent', { hasText: 'Welcome back' }).count()) errors.push('A2: a catch-up offered although one session holds what is due');
    // After a 3-minute catch-up, "Continue to 10 minutes" runs the 7 minutes left, not 10 more: 42 s of it is
    // a tenth of the bar (of a fresh 10-minute session it would be 7 %).
    await setAway(3, 80);
    await page.evaluate(() => {
      const st = JSON.parse(localStorage.getItem('daber.v1'));
      const d = new Date(Date.now() - 4 * 3600000); const p = (n) => String(n).padStart(2, '0');
      st.days[`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`] = { ms: 180000, n: 20, ok: 18, new: 0, by: { es: 180000 } };
      localStorage.setItem('daber.v1', JSON.stringify(st));
    });
    await page.reload();
    await page.locator('.hero').waitFor();
    const cont = await page.locator('.hero .btn.primary').innerText();
    if (cont !== 'Continue to 10 minutes') errors.push('A2: after a catch-up the button reads ' + cont);
    await page.locator('.hero .btn.primary').click();
    await page.locator('.s-body > *').first().waitFor();
    await page.evaluate(() => { window.__skew += 42000; });
    await playStep(1);
    await page.waitForFunction(() => document.querySelector('.bar')?.getAttribute('aria-valuenow') !== '0', null, { timeout: 5000 }).catch(() => {});
    const pct = Number(await page.locator('.bar').getAttribute('aria-valuenow'));
    if (pct < 9 || pct > 11) errors.push(`A2: "Continue to 10 minutes" after 3 minutes is not a 7-minute session (42 s = ${pct} %)`);
    await page.locator('.s-top .icon-btn').first().click();
    await page.locator('.hero').waitFor();
  }

  // ── Review round 2, package 4: the app shell, the strings, the summary ──
  const editState = (fn, arg) => page.evaluate(({ src, arg }) => {
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    new Function('st', 'arg', src)(st, arg);
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { src: `(${fn})(st, arg)`, arg });

  // The splash (index.html): "Loading…" while the app starts, hidden once it has drawn.
  {
    await page.reload();
    await page.locator('.hero').waitFor();
    const sp = await page.evaluate(() => { const s = document.querySelector('.splash'); return s ? { text: s.textContent, display: getComputedStyle(s).display } : null; });
    if (!sp || !/Loading…/.test(sp.text) || !/טוען…/.test(sp.text)) errors.push('PKG-4: no splash with "Loading…" / "טוען…": ' + JSON.stringify(sp));
    else if (sp.display !== 'none') errors.push('PKG-4: the splash is still shown over the app');
  }

  // The learner's own name in the summary's sentences, as in their meanings (DF-m5): "Soy Dani." missed by Noa.
  {
    await editState((st) => { st.ext = st.ext || {}; st.ext.me = { ...(st.ext.me || {}), name: 'Noa' }; st.settings.audio = false; st.settings.mic = false; });
    await page.reload();
    await page.locator('.hero').waitFor();
    await page.evaluate(() => { location.hash = '#/session?mode=custom&ids=es02:soy'; });
    const foot = page.locator('.s-foot');
    for (let i = 0; i < 16 && !(await page.locator('.summary').count()); i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.summary').count()) break;
      if (await page.locator('.card.intro, .card.pattern, .card.contrast').count()) await foot.locator('.btn.primary').click();
      else if (await page.locator('input.answer').count()) { await page.locator('input.answer').fill('xx yy'); await foot.locator('.btn.primary').click(); }
      else if (await page.locator('.choices').count()) await page.locator('.choice').first().click();
      else if (await foot.locator('.btn.primary').count()) await foot.locator('.btn.primary').first().click();
      if (await foot.locator('.fb .btn.bad').count()) await foot.locator('.fb .btn.bad').click();
      else if (await foot.locator('.fb .btn.primary').count()) await foot.locator('.fb .btn.primary').click();
      await page.waitForTimeout(60);
    }
    const list = await page.locator('.summary ul.items').innerText().catch(() => '');
    if (!/Soy Noa/.test(list) || /Dani/.test(list)) errors.push('DF-m5: the summary does not show the learner\'s name in the sentence: ' + JSON.stringify(list));
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.hero').waitFor();
    await editState((st) => { st.settings.audio = true; st.settings.mic = true; });
  }

  // The three hour figures agree (PROD-m1): Progress, its benchmark line, and the method page, in both languages.
  {
    const hours = await page.evaluate(async () => {
      const { STRINGS, METHOD } = await import('./js/i18n.js');
      const ten = METHOD.find((m) => m.title.en === 'What 10 minutes can do');
      return [STRINGS.pHonest, STRINGS.p2Bench, [ten.body.en, ten.body.he]].map(([en, he]) => [(en.match(/\d+–\d+ hours/) || [''])[0], (he.match(/\d+–\d+ שעות/) || [''])[0]]);
    });
    if (new Set(hours.map((x) => x[0])).size !== 1 || new Set(hours.map((x) => x[1])).size !== 1 || hours[0][0] !== '150–260 hours') errors.push('PROD-m1: the hour figures differ: ' + JSON.stringify(hours));
    await page.evaluate(() => { location.hash = '#/method'; });
    await page.locator('.page h1').first().waitFor();
    if (!/150–260 hours/.test(await page.locator('.page').innerText())) errors.push('PROD-m1: the method page does not say 150–260 hours');
  }

  // Hebrew Settings show the speeds as "0.8×", not "×0.8" (PROD-m8): the × is on the right of the number.
  {
    await editState((st) => { st.ui = 'he'; });
    await page.reload();
    await page.evaluate(() => { location.hash = '#/settings'; });
    await page.locator('.set-row').first().waitFor();
    const order = await page.evaluate(() => {
      const b = [...document.querySelectorAll('.seg button')].find((x) => x.textContent.replace(/[⁦-⁩]/g, '') === '0.8×');
      if (!b) return null;
      const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      let node = walk.nextNode();
      while (node && !node.textContent.includes('×')) node = walk.nextNode();
      if (!node) return null;
      const text = node.textContent;
      const rect = (ch) => { const r = document.createRange(); const k = text.indexOf(ch); r.setStart(node, k); r.setEnd(node, k + 1); return r.getBoundingClientRect(); };
      return { zero: rect('0').left, times: rect('×').left, dir: document.documentElement.dir };
    });
    if (!order || order.dir !== 'rtl' || !(order.times > order.zero)) errors.push('PROD-m8: Hebrew settings do not show "0.8×": ' + JSON.stringify(order));
    await editState((st) => { st.ui = 'en'; });
    await page.reload();
    await page.locator('.page h1').first().waitFor();
  }

  // Keyboard focus is never hidden behind the tab bar (PROD-4), on the eight tab screens, with a learner who has
  // met twenty units (so the screens are full), at 390 px.
  {
    await page.evaluate(async () => {
      const { save, courseState } = await import('./js/store.js');
      const { COURSES } = await (await import('./js/courses.js')).loadAll();
      const { markKnown, completeStory } = await import('./js/engine.js');
      const course = COURSES.es;
      const cs = courseState('es', course.defaultProfile);
      const units = course.units.slice(0, 20);
      markKnown(course, cs, units.flatMap((u) => u.items), Date.now() - 40 * 86400000);
      for (const u of units) if (u.story && !cs.stories?.[u.id]) completeStory(course, cs, u, { correct: 3, total: 3 }, Date.now() - 30 * 86400000);
      save();
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { location.hash = '#/'; });
    await page.reload();
    await page.locator('.hero').waitFor();
    for (const r of ['', 'course', 'settings', 'listen', 'kit', 'talk', 'fluency', 'progress']) {
      await page.evaluate((r) => { location.hash = '#/' + r; }, r);
      await page.waitForTimeout(500);
      await page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); });
      const hidden = [];
      for (let k = 0; k < 70; k++) {
        await page.keyboard.press('Tab');
        const x = await page.evaluate(() => {
          const a = document.activeElement, nav = document.getElementById('nav');
          if (!a || a === document.body || nav.contains(a)) return null;
          const b = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
          return b.top >= n.top - 1 && b.bottom <= n.bottom + 1 ? (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 30) : null;
        });
        if (x) hidden.push(x);
      }
      if (hidden.length) errors.push(`PROD-4: ${r || 'home'}: ${hidden.length} focus stops behind the tab bar: ${[...new Set(hidden)].slice(0, 4).join(' | ')}`);
    }
    await page.setViewportSize(devices['Pixel 7'].viewport);
  }

  // The installed app on a stalled network ("lie-fi", PROD-3): every request hangs 20 s, Home shows in under 4 s.
  {
    const st = await page.evaluate(() => localStorage.getItem('daber.v1'));
    const lie = await browser.newContext({ ...devices['Pixel 7'] });
    await lie.addInitScript((s) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('daber.v1', s); sessionStorage.setItem('seeded', '1'); } }, st);
    const p2 = await lie.newPage();
    await p2.goto(base);
    await p2.evaluate(async () => { await navigator.serviceWorker.ready; await new Promise((r) => { if (navigator.serviceWorker.controller) r(); else navigator.serviceWorker.addEventListener('controllerchange', r); }); });
    await p2.locator('.hero').waitFor();
    await lie.route('**/*', async (route) => { await new Promise((r) => setTimeout(r, 20000)); route.continue().catch(() => {}); });
    const t0 = Date.now();
    await p2.reload({ waitUntil: 'commit', timeout: 0 });
    const ok = await p2.locator('.hero').waitFor({ timeout: 8000 }).then(() => true, () => false);
    const ms = Date.now() - t0;
    if (!ok || ms > 4000) errors.push(`PROD-3: on a stalled network Home took ${ok ? ms + ' ms' : 'more than 8 s'} (at most 4 s)`);
    else console.log(`stalled network: Home in ${ms} ms`);
    await lie.close().catch(() => {});
  }

  await browser.close();
  console.log('step kinds seen:', [...seen].join(', '));
  if (overflow) errors.push('horizontal overflow on progress page');
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('e2e OK');
})().catch((e) => { console.error(e); process.exit(1); });
