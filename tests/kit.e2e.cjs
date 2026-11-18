// Browser check of the talk kit, About me and the goal (W1-K, ROADMAP B8, B9, B25):
//   · the onboarding's last step: "What for?" with a trip date and its estimate, "About you" behind a button —
//     saved as the course's track and goal, and state.ext.me; the plain flow is still one tap ("Start learning");
//   · #/me: the fields saved as typed (sanitised), the name shown in a sentence, the tutor switch off by default,
//     cleared on request;
//   · #/goal: travel puts the track in cs.track; with a trip date an estimate, one row per daily time, and when a
//     longer day is needed the button that sets it; another goal restores the course order; the estimate is
//     worked out at the learner's item pace (exercises a minute of the time on items, not of all the time:
//     MEAS-6) and says so; the course map marks and opens the track's next unit as the current one (IP-3);
//   · #/kit: the "Before you talk" card from known sentences (the learner's name and form), shared (share sheet,
//     else the clipboard) and printed on its own; the weekly slot and its .ics (RRULE weekly); "After you talked"
//     → own items, minutes as talk-real time, a missing word filled in later; one-tap outside time and undo;
//   · the pieces for other screens (Talk tab card, Settings rows, Home line) render and lead to the right screens;
//   · Hebrew in dark mode: right-to-left, Hebrew prompts in the learner's gender, target text left-to-right, no
//     sideways scrolling at phone width, every field named.
//   BASE=http://localhost:8093/ node tests/kit.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

const fakes = () => {
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const list = [['Lucia', 'es-ES'], ['Thomas', 'fr-FR'], ['Samantha', 'en-US']].map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      getVoices: () => list, cancel() {}, addEventListener() {}, removeEventListener() {},
      speak(u) { window.__spoken.push(u.text); setTimeout(() => u.onstart && u.onstart(), 5); setTimeout(() => u.onend && u.onend(), 30); },
    },
  });
};

// A learner of `course` who has met the first `units` units (solid), with About me details.
async function seed(page, { ui = 'en', theme = 'light', course = 'es', units = 10, me = { name: 'Noa', gender: 'f', city: 'Haifa' }, ext = {}, csExt = {} } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course, units, me, ext, csExt }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const c = COURSES[course];
    const now = Date.now();
    const cs = { started: now - 40 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: csExt };
    c.units.slice(0, units).forEach((u, k) => {
      cs.units[u.id] = now - (40 - k) * DAY;
      u.items.forEach((it, i) => {
        cs.intro[it.id] = now - (40 - k) * DAY + i;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: k < 6 ? 30 : 5, d: 5, due: now + 6 * DAY, last: now - 3 * DAY, reps: 4, lapses: 0 };
      });
    });
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: true, mic: false, aiKey: '', aiModel: '' },
      courses: { [course]: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: { ...(me ? { me } : {}), ...ext } };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, theme, course, units, me, ext, csExt });
  await page.reload();
  await page.locator('.page').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const nullText = (page) => page.evaluate(() => {
  const out = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (/^(null|undefined|NaN)$/.test(n.textContent.trim())) out.push(n.parentElement?.className || '?');
  return out;
});
// Fields without a name, chips without a pressed state, on the screen as it is.
const unnamed = (page) => page.evaluate(() => [
  ...[...document.querySelectorAll('.page input, .page select, .page textarea, .onboard input')].filter((el) => !el.hidden && el.type !== 'file' && !el.labels?.length && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')).map((el) => 'field ' + el.outerHTML.slice(0, 70)),
  ...[...document.querySelectorAll('.page .chip, .onboard .chip')].filter((el) => !el.hasAttribute('aria-pressed')).map((el) => 'chip ' + el.textContent),
  ...[...document.querySelectorAll('.page .seg, .onboard .seg')].filter((el) => !el.getAttribute('aria-labelledby') && !el.getAttribute('aria-label')).map((el) => 'switch ' + el.textContent),
]);
async function screen(page, where, { title = null } = {}) {
  await page.waitForTimeout(80);
  const found = await nullText(page);
  check(!found.length, `${where}: "null" written on screen in ${found.join(', ')}`);
  check(!(await overflow(page)), `${where}: horizontal scroll at phone width`);
  const bad = await unnamed(page);
  check(!bad.length, `${where}: unnamed controls: ${bad.join(' | ')}`);
  if (title) check(await page.title() === `${title} · Daber`, `${where}: title is ${await page.title()}`);
}
const go = async (page, route) => { await page.evaluate((r) => { location.hash = '#/' + r; }, route); await page.waitForTimeout(150); };
const dayKey = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(fakes);

  // ── 1. Onboarding: the goal with a trip date, and "about you" ──
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'English' }).click();
  await page.locator('.pick', { hasText: 'Español' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.locator('.ob-goal').waitFor();
  check(/What for\? \(optional\)/.test(await page.locator('.ob-goal h2').innerText()), 'onboarding: no "What for?"');
  check((await page.locator('.ob-goal .chip').allInnerTexts()).join('|') === 'Travel|Family and friends|Work', 'onboarding: goals offered: ' + (await page.locator('.ob-goal .chip').allInnerTexts()).join('|'));
  check(await page.locator('.ob-about').isHidden(), 'onboarding: "about you" is open before it is asked for');
  await page.locator('.ob-goal .chip', { hasText: 'Travel' }).click();
  check(/ordering, numbers/.test(await page.locator('.gl-line').innerText()), 'onboarding: the chosen goal is not explained');
  const trip = dayKey(Date.now() + 75 * DAY);
  await page.locator('.ob-goal input[type=date]').fill(trip);
  await page.locator('.ob-est .gl-verdict').waitFor({ timeout: 8000 });
  const obVerdict = await page.locator('.ob-est .gl-verdict').innerText();
  check(/travel units/.test(obVerdict), 'onboarding: the estimate says ' + obVerdict);
  check(await page.locator('.ob-est .gl-rows li').count() === 4, 'onboarding: not one row per daily time');
  await page.locator('.ob-about-btn').click();
  check(await page.locator('.ob-about-btn').getAttribute('aria-expanded') === 'true', 'onboarding: the "about you" button does not say it is open');
  await page.locator('.ob-about input[type=text]').fill('Noa');
  await page.locator('.ob-about .seg button', { hasText: 'A woman' }).click();
  check(/Noa/.test(await page.locator('.ob-about .me-preview').innerText()), 'onboarding: the name is not shown in a sentence');
  await screen(page, 'onboarding last step');
  await shot(page, 'k01-onboarding');
  await page.getByRole('button', { name: 'Start learning' }).click();
  await page.locator('.hero').waitFor();
  let st = await stored(page);
  const { travel } = await page.evaluate(async () => (await import('./data/tracks.js')).default.es);
  check(JSON.stringify(st.courses.es.track) === JSON.stringify(travel), 'onboarding: the travel track is not set: ' + JSON.stringify(st.courses.es.track));
  check(st.courses.es.ext.goal?.kind === 'travel' && st.courses.es.ext.goal.date === trip, 'onboarding: goal saved as ' + JSON.stringify(st.courses.es.ext.goal));
  check(st.ext.me?.name === 'Noa' && st.ext.me.gender === 'f' && !st.ext.me.aiOk, 'onboarding: about me saved as ' + JSON.stringify(st.ext.me));
  // the first new item comes from the track (es01), the session plan follows cs.track: es01–es06, then es61 (the
  // bar), which the track moves before es07
  const firstUnits = await page.evaluate(async (travel) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { nextNewItems } = await import('./js/engine.js');
    const { state } = await import('./js/store.js');
    const n = travel.slice(0, 6).reduce((a, u) => a + COURSES.es.unitById[u].items.length, 0) + 3;
    return [...new Set(nextNewItems(COURSES.es, state.courses.es, n).map((i) => i.unit))];
  }, travel);
  check(firstUnits.join(',') === 'es01,es02,es03,es04,es05,es06,es61', 'onboarding: new items come from ' + firstUnits.join(','));

  // ── 2. About me ──
  await seed(page, { me: null });
  await go(page, 'me');
  await page.locator('.me-page').waitFor();
  await screen(page, '#/me', { title: 'About me' });
  check(await page.evaluate(() => document.activeElement?.tagName) === 'H1', '#/me does not start at its heading');
  const fields = page.locator('.me-page input.me-input');
  check(await fields.count() === 5, '#/me: five text fields, found ' + await fields.count());
  await page.getByLabel('Your name').fill('Noa');
  await page.locator('.me-page .seg', { hasText: 'A woman' }).locator('button', { hasText: 'A woman' }).click();
  await page.getByLabel('City').fill('Haifa');
  await page.getByLabel('Work or studies').fill('nurse');
  await page.getByLabel('Age').fill('34');
  await page.getByLabel('Family').fill('married, two children');
  check(/Me llamo Noa|Soy Noa/.test(await page.locator('.me-preview').innerText()), '#/me: no sentence with the name: ' + await page.locator('.me-preview').innerText());
  st = await stored(page);
  check(JSON.stringify(st.ext.me) === JSON.stringify({ name: 'Noa', city: 'Haifa', job: 'nurse', family: 'married, two children', gender: 'f', age: 34 }), '#/me saved as ' + JSON.stringify(st.ext.me));
  check(/No key is set/.test(await page.locator('.me-page').innerText()), '#/me: without a key, nothing is sent: not said');
  check(await page.locator('.me-page .seg', { hasText: 'Off' }).locator('button.on').innerText() === 'Off', '#/me: the tutor switch is not off by default');
  // a Hebrew name: the meanings, not the Spanish sentence — and said so
  await page.getByLabel('Your name').fill('נועה');
  check(/Latin letters/.test(await page.locator('.me-preview').innerText()), '#/me: a Hebrew-letter name is not explained');
  await page.getByLabel('Your name').fill('Noa');
  await page.reload();
  await page.locator('.me-page').waitFor();
  check(await page.getByLabel('City').inputValue() === 'Haifa' && await page.getByLabel('Age').inputValue() === '34', '#/me: not kept after a reload');
  await shot(page, 'k02-me');
  page.once('dialog', (d) => d.accept());
  await page.locator('.me-clear').click();
  await page.waitForTimeout(150);
  st = await stored(page);
  check(!st.ext.me, '#/me: not cleared: ' + JSON.stringify(st.ext.me));
  check(await page.getByLabel('Your name').inputValue() === '', '#/me: the fields still show the cleared details');

  // ── 3. The goal ──
  await seed(page, { units: 2 });
  await go(page, 'goal');
  await page.locator('.gl-page').waitFor();
  await screen(page, '#/goal', { title: 'What for?' });
  check((await page.locator('.gl-opt .gl-opt-t').allInnerTexts()).join('|') === 'Travel|Family and friends|Work|No particular goal', '#/goal: the goals offered');
  await page.locator('.gl-opt[data-goal="travel"]').click();
  st = await stored(page);
  check(JSON.stringify(st.courses.es.track) === JSON.stringify(travel), '#/goal: travel does not set the track');
  await page.locator('.gl-units').waitFor({ state: 'attached' });
  check(new RegExp(`Travel units met: 2 of ${travel.length}`).test(await page.locator('.gl-track').innerText()), '#/goal: progress along the track: ' + await page.locator('.gl-track .me-k').innerText());
  await page.locator('.gl-verdict').waitFor({ timeout: 8000 });
  check(new RegExp(`At 10 minutes a day: all ${travel.length} travel units by about`).test(await page.locator('.gl-verdict').innerText()), '#/goal without a date says ' + await page.locator('.gl-verdict').innerText());
  // a trip in 25 days: 10 minutes is short of it — the honest line and the longer day that would do
  await page.locator('.gl-page input[type=date]').fill(dayKey(Date.now() + 25 * DAY));
  await page.locator('.gl-page input[type=date]').dispatchEvent('change');
  await page.waitForFunction(() => /by your trip|before your trip|Even/.test(document.querySelector('.gl-verdict')?.textContent || ''), null, { timeout: 8000 });
  const verdict = await page.locator('.gl-verdict').innerText();
  const rows = await page.locator('.gl-rows li').allInnerTexts();
  check(rows.length === 4 && /10 min a day \(your time now\)/.test(rows[1]), '#/goal: rows ' + rows.join(' / '));
  check(/An estimate, not a promise/.test(await page.locator('.gl-how').innerText()), '#/goal: the estimate is not called one');
  await shot(page, 'k03-goal');
  if (await page.locator('.gl-use').count()) {
    check(new RegExp(`At 10 minutes a day: \\d+ of ${travel.length} travel units by your trip`).test(verdict) && new RegExp(`minutes a day would cover all ${travel.length}`).test(verdict), '#/goal: the verdict ' + verdict);
    const want = Number(/(\d+)/.exec(await page.locator('.gl-use').innerText())[1]);
    await page.locator('.gl-use').click();
    await page.waitForTimeout(200);
    st = await stored(page);
    check(st.settings.minutes === want, `#/goal: "Practise ${want} minutes a day" set ${st.settings.minutes}`);
  } else check(/before your trip|Even \d+ minutes/.test(verdict), '#/goal: neither covered nor a longer day offered: ' + verdict);
  st = await stored(page);
  check(st.courses.es.ext.goal.est?.rows?.length === 4, '#/goal: the estimate is not kept for Home');
  // the course map follows the track: es01 and es02 met, the next unit taught is the track's (es04), not es03 (IP-3)
  await go(page, 'course');
  await page.locator('.units').waitFor();
  const cur = await page.evaluate(() => [...document.querySelectorAll('.units .unit.current')].map((u) => u.dataset.unit));
  const opened = await page.evaluate(() => [...document.querySelectorAll('.units details.unit[open]')].map((u) => u.dataset.unit));
  check(JSON.stringify(cur) === JSON.stringify([travel[2]]) && JSON.stringify(opened) === JSON.stringify([travel[2]]), `#/course: the current unit on the travel track is ${cur.join(',')} (open: ${opened.join(',')}), not ${travel[2]}`);
  await go(page, 'goal');
  await page.locator('.gl-page').waitFor();
  await page.locator('.gl-opt[data-goal="social"]').click();
  st = await stored(page);
  check(!st.courses.es.track && st.courses.es.ext.goal.kind === 'social' && !st.courses.es.ext.goal.date, '#/goal: another goal keeps the track or the date: ' + JSON.stringify(st.courses.es.ext.goal));
  await go(page, 'course');
  await page.locator('.units').waitFor();
  check(await page.evaluate(() => document.querySelector('.units .unit.current')?.dataset.unit) === 'es03', '#/course: with no track, the current unit is not the course order\'s next');
  await go(page, 'goal');
  await page.locator('.gl-page').waitFor();
  check(/usual order/.test(await page.locator('.gl-body').innerText()), '#/goal: the usual order is not said');
  // the estimate's pace (MEAS-6): a week of 10 minutes a day with 3 of them listening and 1 a scene, 30 answers a
  // day — 3 exercises a minute of all the time, 5 of the time on items: the estimate is worked out at 5
  await seed(page, { units: 2 });
  await page.evaluate(async ({ DAY }) => {
    const { dayKey } = await import('./js/srs.js');
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    const now = Date.now();
    for (let i = 1; i <= 7; i++) {
      const t = now - i * DAY;
      st.days[dayKey(t)] = { ms: 600000, n: 30, ok: 26, new: 2, by: { es: 600000 }, kinds: { es: { listen: 180000, 'speak-open': 60000 } } };
      for (let k = 0; k < 30; k++) st.log.push([t + k * 1000, 'es', 'es01:x|p', 'speak', 3, 1]);
    }
    st.courses.es.track = null;
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY });
  await page.reload();
  await go(page, 'goal');
  await page.locator('.gl-opt[data-goal="travel"]').click();
  await page.locator('.gl-how').waitFor({ timeout: 8000 });
  check(/about 5 exercises a minute/.test(await page.locator('.gl-how').innerText()), '#/goal: the estimate is not worked out at the item pace: ' + await page.locator('.gl-how').innerText());
  st = await stored(page);
  check(/\|3\.0\|5\.0\|/.test(st.courses.es.ext.goal.est?.key || ''), '#/goal: the kept estimate does not depend on both paces: ' + st.courses.es.ext.goal.est?.key);
  // a trip already past
  await seed(page, { units: 2, csExt: { goal: { kind: 'travel', ts: 1, date: dayKey(Date.now() - 3 * DAY) } } });
  await go(page, 'goal');
  await page.locator('.gl-verdict').waitFor({ timeout: 8000 });
  check(/has passed/.test(await page.locator('.gl-verdict').innerText()), '#/goal: a past trip says ' + await page.locator('.gl-verdict').innerText());

  // ── 4. The talk kit ──
  await seed(page);
  await go(page, 'kit');
  await page.locator('.kt-page').waitFor();
  await screen(page, '#/kit', { title: 'Talk kit' });
  check(await page.evaluate(() => document.activeElement?.tagName) === 'H1', '#/kit does not start at its heading');
  const about = await page.locator('.kt-before .kt-block').first().locator('.kt-line .tl').allInnerTexts();
  check(about.length >= 6 && about.length <= 8, '#/kit: sentences about me: ' + about.length);
  check(about.some((x) => /Noa/.test(x)) && !about.some((x) => /Dani/.test(x)), '#/kit: the learner\'s name: ' + about.join(' | '));
  // the card on screen is this week's card of kit.js talkCard; over the weeks her own form comes round, never his
  const model = await page.evaluate(async () => {
    const K = await import('./js/kit.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { state } = await import('./js/store.js');
    const { learner } = await import('./js/engine.js');
    const c = COURSES.es, me = learner(), cs = state.courses.es;
    const lines = (card) => card.about.flatMap((g) => g.items).map((r) => K.lineOf(c, r.item, 'en', me, r.t).t);
    const weeks = [0, 1, 2, 3, 4, 5].map((w) => lines(K.talkCard(c, cs, { me, now: Date.now() + w * 7 * 86400000 })));
    return { now: weeks[0], all: weeks.flat() };
  });
  check(JSON.stringify(about) === JSON.stringify(model.now), '#/kit: the card on screen is not this week\'s: ' + about.join(' | ') + ' ≠ ' + model.now.join(' | '));
  check(model.all.includes('Estoy cansada.') && !model.all.includes('Estoy cansado.') && !about.includes('Estoy cansado.'), '#/kit: not the learner\'s own form: ' + model.all.join(' | '));
  check(about.filter((x) => /Noa/.test(x)).length === 1, '#/kit: the name more than once: ' + about.join(' | '));
  check(await page.locator('.kt-before .kt-block', { hasText: 'Questions to ask' }).locator('.kt-line').count() === 5, '#/kit: five questions');
  check(await page.locator('.kt-before .kt-block', { hasText: 'When you get lost' }).locator('.kt-line').count() >= 2, '#/kit: repair phrases');
  check(/Newest topic/.test(await page.locator('.kt-newest').innerText()), '#/kit: the newest topic');
  check(await page.locator('.kt-solid').count() >= 3, '#/kit: the solid sentences are not marked');
  await page.locator('.kt-before .kt-play').first().click();
  check((await page.evaluate(() => window.__spoken)).length === 1, '#/kit: a sentence is not played');
  // share: the share sheet, with the card as text
  await page.evaluate(() => { navigator.share = (d) => { window.__shared = d; return Promise.resolve(); }; });
  await page.getByRole('button', { name: 'Share' }).click();
  const shared = await page.evaluate(() => window.__shared);
  check(shared && /Before you talk: Spanish/.test(shared.title) && /Me llamo Noa\. — My name is Noa\./.test(shared.text) && /Questions to ask/.test(shared.text), '#/kit: shared ' + JSON.stringify(shared).slice(0, 200));
  // no share sheet: the clipboard
  await page.evaluate(() => { delete navigator.share; Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: (x) => { window.__copied = x; return Promise.resolve(); } }, configurable: true }); });
  await page.getByRole('button', { name: 'Share' }).click();
  await page.waitForTimeout(100);
  check(/When you get lost/.test(await page.evaluate(() => window.__copied || '')), '#/kit: not copied without a share sheet');
  check(/Copied/.test(await page.locator('#toast').innerText()), '#/kit: the copy is not said');
  // print: only the card
  await page.evaluate(() => { window.print = () => { window.__printed = document.body.classList.contains('kt-printing'); }; });
  await page.getByRole('button', { name: 'Print' }).click();
  check(await page.evaluate(() => window.__printed) === true, '#/kit: the page is not marked for printing the card alone');
  await page.evaluate(() => document.body.classList.add('kt-printing'));
  await page.emulateMedia({ media: 'print' });
  const printed = await page.evaluate(() => ['.kt-when', '.kt-after', '#nav', '.kt-actions'].map((s) => getComputedStyle(document.querySelector(s)).display));
  check(printed.every((d) => d === 'none') && await page.locator('.kt-before').isVisible(), '#/kit: printing shows more than the card: ' + printed.join(','));
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => document.body.classList.remove('kt-printing'));

  // when do you talk: Thursday 19:30, 45 minutes, and the weekly calendar file
  await page.locator('.kt-days .chip', { hasText: 'Thu' }).click();
  await page.getByLabel('Time').fill('19:30');
  await page.getByLabel('Time').dispatchEvent('change');
  await page.locator('.kt-when .seg button', { hasText: '45 min' }).click();
  st = await stored(page);
  check(JSON.stringify(st.ext.kit?.talk) === JSON.stringify({ day: 4, time: '19:30', min: 45 }), '#/kit: the weekly slot saved as ' + JSON.stringify(st.ext.kit));
  check(/^Next: Thursday/.test(await page.locator('.kt-next').innerText()), '#/kit: next conversation: ' + await page.locator('.kt-next').innerText());
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Add to my calendar' }).click()]);
  const ics = fs.readFileSync(await dl.path(), 'utf8');
  check(/RRULE:FREQ=WEEKLY;BYDAY=TH/.test(ics) && /DTSTART:\d{8}T193000/.test(ics) && /SUMMARY:Conversation in Spanish/.test(ics), '#/kit: the calendar file ' + ics.slice(0, 300));
  check(dl.suggestedFilename() === 'daber-conversation.ics', '#/kit: file name ' + dl.suggestedFilename());

  // after you talked
  await page.locator('.kt-quick .chip', { hasText: '30 min' }).click();
  check(await page.getByRole('spinbutton', { name: 'Minutes talked' }).inputValue() === '30', '#/kit: the minute chip does not fill the field');
  await page.getByLabel('What you wanted to say').fill('frying pan');
  await page.getByLabel('What they said in Spanish (if they did)').fill('la sartén');
  await page.locator('.kt-after .kt-more').first().click();
  await page.getByLabel('What you wanted to say').nth(1).fill('fridge');
  await page.getByLabel('The right sentence, in Spanish').fill('Estuve en Madrid el año pasado.');
  await page.getByRole('button', { name: 'Save' }).click();
  check(/Saved: 2 new sentences to practise, from tomorrow\. Counted: talked 30 min\./.test(await page.locator('.kt-status').innerText()), '#/kit: saved says ' + await page.locator('.kt-status').innerText());
  check(/listened 0 min · talked 30 min/.test(await page.locator('.kt-week').innerText()), '#/kit: the week line is not repainted after saving: ' + await page.locator('.kt-week').innerText());
  check(/no need to tap “I talked”/.test(await page.locator('.kt-after .kt-field').first().innerText()), '#/kit: the minutes field does not say they are counted');
  st = await stored(page);
  const own = st.courses.es.ext.own?.items || [];
  check(own.length === 2 && own[0].t === 'la sartén' && own[0].en === 'frying pan' && own[0].from === 'kit', '#/kit: own items ' + JSON.stringify(own));
  check(own.every((o) => st.courses.es.cards[`es-own:${o.key}|p`]), '#/kit: the own items have no cards');
  check(JSON.stringify((st.ext.outside || []).map((e) => [e.kind, e.min])) === '[["talk-real",30]]', '#/kit: minutes outside ' + JSON.stringify(st.ext.outside));
  // (the app's own day key: its day runs 04:00 → 04:00, so between midnight and 4 a.m. it is not the calendar date)
  const today = await page.evaluate(async () => (await import('./js/srs.js')).dayKey(Date.now()));
  check(st.days[today]?.kinds?.es?.['talk-real'] === 30 * 60000, '#/kit: the conversation is not booked as talk-real time');
  check(!st.days[today].ms && !st.days[today].by?.es, '#/kit: the conversation is booked as practice in the app: ' + JSON.stringify(st.days[today]));
  check(await page.getByRole('spinbutton', { name: 'Minutes talked' }).inputValue() === '' && await page.getByLabel('What you wanted to say').count() === 1, '#/kit: the form is not cleared after saving');
  // the log: the entry, its own sentences marked, and the word still to find
  const entry = page.locator('.kt-history .kt-entry').first();
  check(await entry.locator('.kt-tag', { hasText: 'Yours, not checked' }).count() === 2, '#/kit: the log does not mark the own sentences');
  await entry.getByLabel('In Spanish: fridge').fill('la nevera');
  await entry.getByRole('button', { name: 'Add' }).click();
  await page.waitForTimeout(100);
  st = await stored(page);
  check(st.courses.es.ext.own.items.length === 3 && st.courses.es.ext.kit.log[0].words[1].t === 'la nevera', '#/kit: the missing word was not added');
  check(await page.locator('.kt-history .kt-entry').first().locator('.kt-fill').count() === 0, '#/kit: the word is still asked for');

  // time outside: one tap, the week's total, undo
  await page.locator('.kt-outside .seg button', { hasText: /^10$/ }).click();
  await page.getByRole('button', { name: 'I listened 10 min' }).click();
  check(/Counted: listened 10 min\./.test(await page.locator('.kt-logged').innerText()), '#/kit: the tap is not confirmed');
  check(/listened 10 min · talked 30 min/.test(await page.locator('.kt-week').innerText()), '#/kit: week: ' + await page.locator('.kt-week').innerText());
  st = await stored(page);
  check(st.days[today].kinds.es['listen-extra'] === 10 * 60000, '#/kit: listening not booked as listen-extra');
  check(!st.days[today].ms, '#/kit: the listening is booked as practice in the app');
  await page.getByRole('button', { name: 'Undo' }).click();
  st = await stored(page);
  check(st.ext.outside.length === 1 && !st.days[today].kinds.es['listen-extra'], '#/kit: undo did not take it back');
  check(/listened 0 min · talked 30 min/.test(await page.locator('.kt-week').innerText()), '#/kit: the week after undo: ' + await page.locator('.kt-week').innerText());
  await shot(page, 'k04-kit');

  // ── 5. The pieces other screens show ──
  await go(page, 'talk');
  await page.locator('.tk-page').waitFor();
  await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { state } = await import('./js/store.js');
    const kit = await import('./js/views/kit.js');
    const me = await import('./js/views/me.js');
    const page = document.querySelector('.page');
    // (the Talk tab renders its own kit card now; only the pieces other screens show are added here)
    page.append(kit.talkSlotRow(), me.meSettingsCard());
    const line = me.goalLine(COURSES.es, state.courses.es);
    if (line) page.append(line);
  });
  const tab = await page.locator('.kt-tab').innerText();
  check(/Talking with a person/.test(tab) && /Next: Thursday/.test(tab) && /talked 30 min/.test(tab), 'Talk card: ' + tab);
  check(/Weekly conversation/.test(await page.locator('.kt-set').innerText()), 'Settings row for the weekly conversation');
  check(await page.locator('.gl-home').count() === 1 && /Learning for a trip\?/.test(await page.locator('.gl-home').innerText()), 'Home: no goal yet: the question');
  check(/About me/.test(await page.locator('.me-entry').innerText()), 'Settings card for About me');
  await page.locator('.kt-tab .kt-open').click();
  await page.locator('.kt-page').waitFor();
  check(page.url().endsWith('#/kit'), 'the Talk card does not open the kit');
  await go(page, 'talk');
  await page.locator('.tk-page').waitFor();
  await page.evaluate(async () => { document.querySelector('.page').append((await import('./js/views/kit.js')).talkSlotRow()); });
  await page.locator('.kt-set .btn').click();
  await page.locator('#kt-when').waitFor();
  check(page.url().endsWith('#/kit?at=when'), 'the Settings row does not open the weekly slot');
  // Home with a trip goal: the estimate in one line (from the cache, or worked out a moment later)
  await seed(page, { units: 2, csExt: { goal: { kind: 'travel', ts: 1, date: dayKey(Date.now() + 40 * DAY) } } });
  await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { state } = await import('./js/store.js');
    const me = await import('./js/views/me.js');
    document.querySelector('.page').prepend(me.goalLine(COURSES.es, state.courses.es));
  });
  const homeLine = /Trip on [^:]+: (At 10 minutes a day|Even 20 minutes a day)/;
  await page.waitForFunction((re) => new RegExp(re).test(document.querySelector('.gl-home')?.textContent || ''), homeLine.source, { timeout: 8000 }).catch(() => {});
  check(homeLine.test(await page.locator('.gl-home').innerText()), 'Home line with a trip: ' + await page.locator('.gl-home').innerText());
  check(await page.locator('.gl-home .btn', { hasText: 'Your goal' }).count() === 1, 'Home line: no way to the goal');

  // ── 6. Hebrew, dark ──
  await seed(page, { ui: 'he', theme: 'dark', me: { name: 'Noa', gender: 'f' } });
  await go(page, 'kit');
  await page.locator('.kt-page').waitFor();
  await screen(page, '#/kit he', { title: 'ערכת שיחה' });
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', '#/kit he: not right-to-left');
  check(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', '#/kit he: not dark');
  const heLines = await page.locator('.kt-before .kt-line .sub').allInnerTexts();
  const heModel = await page.evaluate(async () => {
    const K = await import('./js/kit.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { state } = await import('./js/store.js');
    const { learner } = await import('./js/engine.js');
    const c = COURSES.es, me = learner(), cs = state.courses.es;
    const card = K.talkCard(c, cs, { me });
    const now = [...card.about.flatMap((g) => g.items), ...card.questions, ...card.repair].map((r) => K.lineOf(c, r.item, 'he', me, r.t).m);
    const all = [0, 1, 2, 3, 4, 5].flatMap((w) => K.talkCard(c, cs, { me, now: Date.now() + w * 7 * 86400000 }).about.flatMap((g) => g.items).map((r) => K.lineOf(c, r.item, 'he', me, r.t).m));
    return { now, all };
  });
  check(JSON.stringify(heLines) === JSON.stringify(heModel.now) && heLines.every((x) => /[א-ת]/.test(x)), '#/kit he: the Hebrew lines: ' + heLines.join(' | '));
  check(heModel.all.includes('אני עייפה.') && !heModel.all.includes('אני עייף.'), '#/kit he: the Hebrew prompt is not in her form: ' + heModel.all.join(' | '));
  // printed from the dark theme: dark ink on white paper, not the screen's light grey
  await page.evaluate(() => document.body.classList.add('kt-printing'));
  await page.emulateMedia({ media: 'print' });
  const ink = await page.evaluate(() => [document.querySelector('.kt-before .kt-say .tl'), document.querySelector('.kt-before h2'), document.querySelector('.kt-before .kt-say .sub')]
    .map((el) => getComputedStyle(el).color.match(/\d+/g).slice(0, 3).map(Number).reduce((a, b) => a + b, 0) / 3));
  check(ink.every((v) => v < 60), '#/kit he: printed from dark mode, the text is light: ' + ink.join(', '));
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => document.body.classList.remove('kt-printing'));
  check(await page.locator('.kt-before .kt-line .tl').first().getAttribute('dir') === 'ltr', '#/kit he: Spanish is not left-to-right');
  check(/לפני השיחה/.test(await page.locator('.kt-before h2').innerText()) && /מתי מדברים/.test(await page.locator('.kt-when h2').innerText()), '#/kit he: headings');
  await page.getByLabel('מה רציתם להגיד').fill('מחבת');
  await page.getByLabel('מה אמרו לכם בספרדית (אם אמרו)').fill('la sartén');
  await page.getByRole('button', { name: 'שמירה' }).click();
  check(/נשמר: משפט חדש אחד לתרגול, החל ממחר\./.test(await page.locator('.kt-status').innerText()), '#/kit he: saved says ' + await page.locator('.kt-status').innerText());
  st = await stored(page);
  check(st.courses.es.ext.own.items[0].he === 'מחבת', '#/kit he: the meaning is not kept in Hebrew');
  await page.getByRole('button', { name: 'דיברתי 15 דק׳' }).click();
  check(/נספר: שיחה 15 דק׳\./.test(await page.locator('.kt-logged').innerText()), '#/kit he: tap confirmed as ' + await page.locator('.kt-logged').innerText());
  await shot(page, 'k05-kit-he');
  await go(page, 'me');
  await page.locator('.me-page').waitFor();
  await screen(page, '#/me he', { title: 'קצת עליי' });
  check(await page.locator('.me-page .seg button.on', { hasText: 'אישה' }).count() === 1, '#/me he: her gender is not shown');
  await shot(page, 'k06-me-he');
  await go(page, 'goal');
  await page.locator('.gl-page').waitFor();
  await page.locator('.gl-opt[data-goal="travel"]').click();
  await page.locator('.gl-page input[type=date]').fill(dayKey(Date.now() + 60 * DAY));
  await page.locator('.gl-page input[type=date]').dispatchEvent('change');
  await page.waitForFunction(() => /יחידות הטיול/.test(document.querySelector('.gl-verdict')?.textContent || ''), null, { timeout: 8000 }).catch(() => {});
  check(/דקות ביום/.test(await page.locator('.gl-verdict').innerText()), '#/goal he: ' + await page.locator('.gl-verdict').innerText());
  await screen(page, '#/goal he', { title: 'בשביל מה?' });
  await shot(page, 'k07-goal-he');
  // the Russian (literacy) course: reading and writing, no trip
  await seed(page, { course: 'ru', units: 3, me: null });
  await go(page, 'goal');
  await page.locator('.gl-page').waitFor();
  check((await page.locator('.gl-opt .gl-opt-t').allInnerTexts()).join('|') === 'Reading and writing|Family and friends|Work|No particular goal', '#/goal ru: ' + (await page.locator('.gl-opt .gl-opt-t').allInnerTexts()).join('|'));
  await page.locator('.gl-opt[data-goal="read"]').click();
  st = await stored(page);
  check(st.courses.ru.ext.goal.kind === 'read' && !st.courses.ru.track, '#/goal ru: ' + JSON.stringify(st.courses.ru.ext.goal));
  await go(page, 'kit');
  await page.locator('.kt-page').waitFor();
  await screen(page, '#/kit ru');

  await browser.close();
  if (errors.length) {
    console.error('KIT E2E FAILED:\n- ' + errors.join('\n- '));
    process.exit(1);
  }
  console.log('kit e2e: ok');
})().catch((e) => { console.error(e); console.error(errors); process.exit(1); });
