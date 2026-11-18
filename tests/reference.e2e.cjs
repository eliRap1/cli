// Browser check of the reference and the mistake notebook (W2-G, ROADMAP B16, B17), plus the hooks this package
// applied for others:
//   · the Course screen: a named search field, accent-folded, over items met, finished conversations and unit
//     titles — each result with play, slow, its meaning and a status dot; the count, or "nothing matches", in the
//     live region; "Practise these" counts every result, drawn or not; the address keeps the search; a unit
//     result opens the map at that unit; "Practise these" runs a custom session over those items' cards only
//     (and Back comes back to the search); the Phrasebook filtered by topic; Grammar lists every unit's pattern;
//     #/reference is the same screen;
//   · #/mistakes: the last 30 days of wrong answers, grouped (unit, the Russian spelling rule, or the Russian
//     commas and capitals), the answer over the right one with the differences marked (a comma or a capital left
//     out too), audio, "Practise these" (card ids), the empty state; the session summary links to it without Back
//     restarting the session;
//   · weak spots: missed in the last 30 days or lapsed twice;
//   · the hooks: the Talk tab shows the kit card between "Say it your way" and the tutor, and in the Russian
//     course its Listen card and the Course header lead to the reading track; a Russian typed answer is checked
//     for its commas (js/punct.js) and for words run together (boundarySlips);
//   · Hebrew in dark mode at 390 px: right to left, the language left to right, no sideways scrolling, every
//     control named, every topic named in Hebrew, nothing written as "null".
// Counts and titles are worked out from the course data in the page, so that content edits do not break this.
//   BASE=http://localhost:8093/ node tests/reference.e2e.cjs [screenshot-folder]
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
  const list = [['Lucia', 'es-ES'], ['Milena', 'ru-RU'], ['Samantha', 'en-US']].map(([name, lang], i) => ({ name, lang, localService: true, default: false, voiceURI: 'v' + i }));
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      getVoices: () => list, cancel() {}, addEventListener() {}, removeEventListener() {},
      speak(u) { window.__spoken.push({ text: u.text, rate: u.rate }); setTimeout(() => u.onstart && u.onstart(), 5); setTimeout(() => u.onend && u.onend(), 30); },
    },
  });
};

// A learner of `course` who has met the first `units` units (and `extra` ones), the conversations of those units
// finished; misses: [[cardId, input, daysAgo, ex]]; lapses: { cardId: n }.
async function seed(page, { ui = 'en', theme = 'light', course = 'es', units = 12, extra = [], misses = [], lapses = {}, audio = true, sysKb = false } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course, units, extra, misses, lapses, audio, sysKb }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const c = COURSES[course];
    const now = Date.now();
    const cs = { started: now - 60 * DAY, profile: { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: {}, miss: {} };
    const met = [...c.units.slice(0, units), ...extra.map((id) => c.unitById[id])];
    met.forEach((u, k) => {
      cs.units[u.id] = now - (50 - k) * DAY;
      u.items.forEach((it, i) => {
        cs.intro[it.id] = now - (50 - k) * DAY + i;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: k < 6 ? 30 : 5, d: 5, due: now + 6 * DAY, last: now - 3 * DAY, reps: 4, lapses: 0 };
      });
      if (u.story) cs.stories[u.id] = { ts: now - 10 * DAY, ok: 3, n: 3 };
    });
    for (const [id, n] of Object.entries(lapses)) if (cs.cards[id]) cs.cards[id].lapses = n;
    for (const [id, input, ago, ex] of misses) cs.miss[id] = { input, ts: now - ago * DAY, ex };
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio, mic: false, aiKey: '', aiModel: '', sysKb },
      courses: { [course]: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui, theme, course, units, extra, misses, lapses, audio, sysKb });
  await page.reload();
  await page.locator('.page, .session').first().waitFor();
}
const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled', fullPage: true }) : null);
const nav = async (page, hash) => { await page.evaluate((x) => { location.hash = x; }, hash); await page.waitForTimeout(60); };
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const nullText = (page) => page.evaluate(() => {
  const out = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (/^(null|undefined|NaN)$/.test(n.textContent.trim())) out.push(n.parentElement?.className || '?');
  return out;
});
const unnamed = (page) => page.evaluate(() => [
  ...[...document.querySelectorAll('.page input, .page select, .page textarea')].filter((el) => !el.hidden && !el.labels?.length && !el.getAttribute('aria-label')).map((el) => 'field ' + el.outerHTML.slice(0, 70)),
  ...[...document.querySelectorAll('.page .chip')].filter((el) => !el.hasAttribute('aria-pressed')).map((el) => 'chip ' + el.textContent),
  ...[...document.querySelectorAll('.page .seg')].filter((el) => !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')).map((el) => 'switch ' + el.textContent),
  ...[...document.querySelectorAll('.page button')].filter((el) => !el.textContent.trim() && !el.getAttribute('aria-label')).map((el) => 'button ' + el.outerHTML.slice(0, 70)),
]);
async function screen(page, where) {
  await page.waitForTimeout(80);
  const found = await nullText(page);
  check(!found.length, `${where}: "null" written on screen in ${found.join(', ')}`);
  check(!(await overflow(page)), `${where}: horizontal scroll at phone width`);
  const bad = await unnamed(page);
  check(!bad.length, `${where}: unnamed controls: ${bad.join(' | ')}`);
}

// Plays a session to its summary answering everything wrong (typed: a wrong word; a choice: a wrong option;
// self-graded: "Not yet"). Returns the number of steps.
async function playWrong(page, max = 40) {
  let n = 0;
  for (; n < max; n++) {
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.summary').count()) return n;
    const foot = page.locator('.s-foot');
    if (await page.locator('.card.contrast, .card.pattern, .card.intro').count()) { await foot.locator('.btn.primary').click(); continue; }
    if (await page.locator('.choices').count()) {
      // (which option is right is not on screen before the answer: the first, right or wrong)
      await page.locator('.choice').first().click();
    } else if (await page.locator('input.answer').count()) {
      await page.locator('input.answer').fill('zzz qqq');
      await foot.locator('.btn.primary').click();
    } else {
      // read-recall / listen-recall / speaking without a microphone: reveal, then "Not yet"
      await foot.locator('.btn').last().click();
      await page.locator('.fb').waitFor();
      await page.locator('.fb .btn.bad').click();
      continue;
    }
    await page.locator('.fb').waitFor();
    const bad = page.locator('.fb .btn.bad');
    if (await bad.count()) await bad.click();
    else await page.locator('.fb .btn.primary').click();
  }
  return n;
}

async function english(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`en pageerror: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  const learnerOf = {
    extra: ['es61', 'es41'],
    misses: [
      ['es01:gracias|p', 'Grasias', 1, 'produce'],
      ['es01:hola|c', 'Adiós', 2, 'read-mc'],
      ['es03:estoy_bien|p', '', 3, 'speak'],
      ['es02:me_llamo|p', 'Me llama Dani.', 4, 'produce'],
      ['es01:si|p', 'Si si', 45, 'produce'], // older than 30 days: not shown, not a weak spot
    ],
    lapses: { 'es01:adios|p': 2, 'es01:no|p': 1 },
  };
  await seed(page, learnerOf);

  // ── the Course screen: the search field and the three views ──
  await nav(page, '#/course');
  await page.locator('.rf-input').waitFor();
  check(await page.title() === 'Course · Daber', 'title: ' + await page.title());
  check(await page.locator('.rf-input').getAttribute('aria-label') === 'Search', 'the search field is not named');
  check(await page.locator('.rf-seg').getAttribute('aria-label') === 'Show', 'the views are not named');
  check(JSON.stringify(await page.locator('.rf-seg button').allInnerTexts()) === JSON.stringify(['Units', 'Phrasebook', 'Grammar']), 'views: ' + await page.locator('.rf-seg button').allInnerTexts());
  check(await page.locator('.units details.unit').count() > 12, 'the Units view is not the course map');
  check(await page.locator('header.top a.course-listen[href="#/listen"]').count() === 1, 'Spanish: the Listen link is gone');
  await screen(page, 'en course');
  await shot(page, 'r1-course');

  // a search: accent-folded, in the language and the meaning; the address keeps it
  await page.locator('.rf-input').fill('gracias');
  await page.locator('.rf-list').waitFor();
  check(/#\/course\?q=gracias$/.test(page.url()), 'the address does not keep the search: ' + page.url());
  check(/^\d+ results?$/.test(await page.locator('.rf-status').innerText()), 'count: ' + await page.locator('.rf-status').innerText());
  check(await page.locator('.rf-seg button[aria-pressed="true"]').count() === 0, 'a view is marked while the search is on screen');
  check(await page.locator('.units').count() === 0, 'the map is still on screen during a search');
  const first = page.locator('.rf-list .rf-row').first();
  check((await first.locator('.tl').innerText()).trim() === 'Gracias', 'first result: ' + await first.innerText());
  check(/Thank you/.test(await first.innerText()) && /Unit 1/.test(await first.innerText()), 'first result: no meaning or unit: ' + await first.innerText());
  check(await first.locator('.icon-btn').count() === 2 && await first.locator('.dot.solid').count() === 1, 'first result: play, slow, dot');
  const lines = await page.locator('.rf-row', { has: page.locator('.rf-heard') }).count() + await page.locator('.rf-row', { hasText: 'Conversation' }).count();
  check(lines > 0, 'no line of a finished conversation found');
  await page.evaluate(() => { window.__spoken.length = 0; });
  await first.locator('.icon-btn').nth(1).click();
  await page.waitForTimeout(80);
  const said = await page.evaluate(() => window.__spoken.slice(-1)[0]);
  check(said && said.text === 'Gracias' && Math.abs(said.rate - 0.6) < 1e-9, 'slow: ' + JSON.stringify(said));
  await shot(page, 'r2-search');
  for (const [q, want] of [['manana', /mañana/i], ['thank you', /Gracias/], ['GRACÍAS', /Gracias/]]) {
    await page.locator('.rf-input').fill(q);
    await page.waitForTimeout(50);
    check(want.test(await page.locator('.rf-list').innerText().catch(() => '')), `search "${q}" did not find ${want}`);
  }
  // "Practise these" counts every result, not only the ones drawn: "Show all" does not change it
  await page.locator('.rf-input').fill('a');
  await page.locator('.rf-practise .btn').waitFor();
  const practiseN = async () => Number((await page.locator('.rf-practise .btn').innerText()).match(/\((\d+)\)/)[1]);
  const before1 = await practiseN();
  if (await page.locator('.rf-more').count()) {
    await page.locator('.rf-more').click();
    check(await practiseN() === before1, `"Practise these" changed with "Show all": ${before1} → ${await practiseN()}`);
  }
  // nothing found: said in the live region (a screen reader hears it), not only shown
  await page.locator('.rf-input').fill('qwxz');
  const none = page.locator('.rf-status[role="status"][aria-live="polite"]');
  check(await none.isVisible() && /Nothing you have met matches “qwxz”/.test(await none.innerText()), 'the live region does not say that nothing matches: ' + await none.innerText());
  check(await page.locator('.rf-list').count() === 0, 'results are listed for a search that found nothing');
  await page.locator('.rf-clear').click();
  check(await page.locator('.units').count() === 1 && /#\/course$/.test(page.url()), 'clearing the search does not bring the map back: ' + page.url());

  // a unit title opens the map at that unit
  await page.locator('.rf-input').fill('hello');
  await page.locator('a.rf-unit[href="#/course?unit=es01"]').click();
  await page.locator('details.unit[data-unit="es01"][open]').waitFor();
  check(await page.locator('.rf-input').inputValue() === '', 'the search is still in the field after a unit was opened');

  // "Practise these": a custom session over those items' cards only; Back comes back to the search
  await nav(page, '#/course');
  await page.locator('.rf-input').fill('gracias');
  await page.locator('.rf-practise .btn').waitFor();
  const before = (await stored(page)).courses.es.cards;
  await page.locator('.rf-practise .btn').click();
  await page.waitForFunction(() => location.hash.startsWith('#/session?mode=custom&ids='));
  const ids = decodeURIComponent(new URL(page.url()).hash.split('ids=')[1]).split(',');
  check(ids.includes('es01:gracias') && ids.every((x) => /^es\d\d:[a-z0-9_~]+$/.test(x)), 'ids: ' + ids.join(' '));
  const steps = await playWrong(page);
  const after = (await stored(page)).courses.es.cards;
  const touched = Object.keys(after).filter((k) => JSON.stringify(after[k]) !== JSON.stringify(before[k]));
  check(steps > 0 && touched.length > 0, `the custom session asked nothing (${steps} steps)`);
  check(touched.every((k) => ids.includes(k.slice(0, -2))), 'a card outside the set was asked: ' + touched.filter((k) => !ids.includes(k.slice(0, -2))).join(' '));
  check(touched.every((k) => after[k].due < Date.now() + 2 * DAY), 'a missed card was not rescheduled as any review');
  check(await page.locator('.mk-from-summary').count() === 1, 'the summary does not link to the mistakes');
  await shot(page, 'r3-custom-summary');
  await page.locator('.s-foot .btn.primary').click();
  await page.locator('.rf-input').waitFor();
  check(/#\/course\?q=gracias$/.test(page.url()) && await page.locator('.rf-input').inputValue() === 'gracias' && await page.locator('.rf-list').count() === 1,
    'Back from the session does not bring the search back: ' + page.url());

  // the summary's link takes the session's place: Back from the notebook does not start another session
  await page.locator('.rf-practise .btn').click();
  await playWrong(page);
  await page.locator('.mk-from-summary').click();
  await page.locator('.mk-page h1').waitFor();
  await page.locator('.mk-page header .icon-btn').click();
  await page.waitForTimeout(150);
  check(/#\/course\?q=gracias$/.test(page.url()), 'Back from the notebook (opened from a summary) went to ' + page.url());

  // the Phrasebook, by topic (what to expect, from the course data: the topic of a unit met, its units met and
  // their items; "All": one group per unit met)
  await nav(page, '#/course');
  await page.locator('.rf-seg button', { hasText: 'Phrasebook' }).click();
  check(/#\/course\?tab=phrases$/.test(page.url()), 'phrasebook address: ' + page.url());
  const pb = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const { topicName } = await import('./js/views/reference.js');
    const c = COURSES.es, s = JSON.parse(localStorage.getItem('daber.v1')).courses.es;
    const metIn = (u) => u.items.filter((it) => s.intro[it.id]).length;
    const met = c.units.filter(metIn);
    const topic = c.unitById.es61?.topic || met.find((u) => u.topic)?.topic;
    const units = met.filter((u) => u.topic === topic);
    const lanes = [c.wordItems || [], c.ownItems || []].filter((l) => l.some((it) => s.intro[it.id])).length;
    return { topic, name: topicName(topic), groups: units.length, rows: units.length === 1 ? metIn(units[0]) : null, title: units[0]?.title.en,
      all: met.length + lanes, first: metIn(met[0]), topics: new Set(met.map((u) => u.topic).filter(Boolean)).size };
  });
  const chips = page.locator('.rf-topics .chip');
  check(await chips.count() === pb.topics + 1 && await chips.first().getAttribute('aria-pressed') === 'true', `topic chips: ${await chips.count()}, topics met ${pb.topics}`);
  check(await page.locator('.rf-topics').getAttribute('aria-label') === 'Topic', 'the topic chips are not named');
  await page.locator('.rf-topics').getByRole('button', { name: pb.name, exact: true }).click();
  check(new URL(page.url()).hash === '#/course?' + new URLSearchParams({ tab: 'phrases', topic: pb.topic }), 'topic address: ' + page.url());
  check(await page.locator('.rf-group').count() === pb.groups && (await page.locator('.rf-group summary').first().innerText()).includes(pb.title), `the topic "${pb.topic}" shows other units`);
  if (pb.rows != null) check(await page.locator('.rf-group[open] .rf-row').count() === pb.rows, `the topic group is not open with its ${pb.rows} items: ` + await page.locator('.rf-group[open] .rf-row').count());
  check(await page.locator('.rf-practise .btn').count() === 1, 'no "Practise these" for a topic');
  await screen(page, 'en phrasebook');
  await shot(page, 'r4-phrasebook');
  await page.locator('.rf-topics').getByRole('button', { name: 'All', exact: true }).click();
  check(await page.locator('.rf-group').count() === pb.all, `All: one group per unit met: ${await page.locator('.rf-group').count()} of ${pb.all}`);
  await page.locator('.rf-group summary').first().click();
  await page.locator('.rf-group[open] .rf-row').first().waitFor({ timeout: 3000 }).catch(() => {});
  check(await page.locator('.rf-group[open] .rf-row').count() === pb.first, 'a unit opened in the phrasebook is empty');

  // Grammar: every unit's pattern, opened on a tap
  await page.locator('.rf-seg button', { hasText: 'Grammar' }).click();
  const nUnits = await page.evaluate(async () => (await (await import('./js/courses.js')).loadAll()).COURSES.es.units.length);
  check(await page.locator('.rf-grammar').count() === nUnits, `grammar lists ${await page.locator('.rf-grammar').count()} of ${nUnits} units`);
  await page.locator('.rf-grammar summary').first().click();
  await page.locator('.rf-grammar[open] .rf-pattern p').first().waitFor({ timeout: 3000 }).catch(() => {});
  check(await page.locator('.rf-grammar[open] .rf-pattern p').count() > 0 && await page.locator('.rf-grammar[open] a.rf-open[href="#/course?unit=es01"]').count() === 1, 'a pattern opened empty');
  check(await page.locator('.rf-grammar[open] .say-chip, .rf-grammar[open] .tl.b').count() > 0, 'the pattern is not rendered with its snippets');
  await shot(page, 'r5-grammar');
  await page.reload();
  await page.locator('.rf-grammar').first().waitFor();
  check(await page.locator('.rf-seg button[aria-pressed="true"]').innerText() === 'Grammar', 'a reload loses the view');
  await nav(page, '#/reference');
  await page.waitForFunction(() => location.hash === '#/course?tab=phrases');
  await page.locator('.rf-topics').waitFor();

  // ── the notebook (the learner as seeded: the sessions above have added misses of their own) ──
  await nav(page, '#/');
  await seed(page, learnerOf);
  await nav(page, '#/mistakes');
  await page.locator('.mk-page h1').waitFor();
  check(await page.title() === 'My mistakes · Daber', 'notebook title: ' + await page.title());
  const st = (await stored(page)).courses.es.miss;
  const recent = Object.values(st).filter((m) => m.ts >= Date.now() - 30 * DAY).length;
  check(await page.locator('.mk-entry').count() === recent, `entries ${await page.locator('.mk-entry').count()}, misses in 30 days ${recent}`);
  check(!(await page.locator('.mk-page').innerText()).includes('Si si'), 'a miss older than 30 days is shown');
  const unit1 = page.locator('.mk-group[data-group="unit:es01"]');
  check(/unit 1/i.test(await unit1.locator('.eyebrow').innerText()) && await unit1.locator('.mk-rule').count() === 1, 'unit 1 group: no unit or rule line');
  const typo = unit1.locator('.mk-entry', { hasText: 'Grasias' }).first();
  check(await typo.locator('.mk-yours .miss').count() > 0 && await typo.locator('.mk-answer mark').count() > 0, 'the answer over the right one, without marks');
  check(await typo.locator('.mk-answer .icon-btn').count() === 2, 'no audio (play, slow) on an entry');
  check(await page.locator('.mk-entry', { hasText: 'You took it for:' }).count() >= 1, 'a wrong choice does not say what it was taken for');
  check(await page.locator('.mk-entry .mk-none').count() >= 1, 'nothing said: not "Not remembered"');
  check(await page.locator('.mk-entry .mk-when', { hasText: 'yesterday' }).count() >= 1, 'no "yesterday"');
  await screen(page, 'en notebook');
  await shot(page, 'r6-mistakes');
  await page.locator('.mk-all').click();
  await page.waitForFunction(() => location.hash.startsWith('#/session?mode=custom&ids='));
  check(/%7C[pc]/.test(page.url()), 'the notebook does not practise the cards that were missed: ' + page.url());

  // weak spots: missed in 30 days, or lapsed twice
  const weak = await page.evaluate(async () => {
    const E = await import('./js/engine.js');
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const s = JSON.parse(localStorage.getItem('daber.v1'));
    return { n: E.drillCount(COURSES.es, s.courses.es, 'weak', {}), ids: E.weakCards(COURSES.es, s.courses.es, Date.now(), {}).map((x) => x.id) };
  });
  check(weak.ids.includes('es01:adios|p') && !weak.ids.includes('es01:no|p') && !weak.ids.includes('es01:si|p') && weak.ids.includes('es01:gracias|p'), 'weak spots: ' + weak.ids.join(' '));

  // nothing missed: the empty notebook (seeded from Home: a session saves its own state when it is left)
  await nav(page, '#/');
  await seed(page, {});
  await nav(page, '#/mistakes');
  await page.locator('.mk-empty').waitFor();
  check(await page.locator('.mk-all, .mk-group').count() === 0, 'an empty notebook offers practice');

  // the Talk tab: the kit card between "Say it your way" and the tutor
  await nav(page, '#/talk');
  await page.locator('.tk-page').waitFor();
  const order = await page.evaluate(() => [...document.querySelectorAll('.tk-page > section')].map((s) => s.className));
  const say = order.findIndex((c) => /tk-say/.test(c)), kit = order.findIndex((c) => /kt-tab/.test(c)), ai = order.findIndex((c) => /tk-ai/.test(c));
  check(say >= 0 && kit === say + 1 && ai === kit + 1, 'Talk tab order: ' + order.join(' | '));
  await page.locator('.tk-listen .btn').click();
  await page.waitForFunction(() => location.hash === '#/listen');
  await ctx.close();
}

async function hebrewDark(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`he pageerror: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  await seed(page, { ui: 'he', theme: 'auto', extra: ['es61'], misses: [['es01:gracias|p', 'Grasias', 1, 'produce'], ['es01:hola|c', 'Adiós', 0, 'read-mc'], ['es02:me_llamo|p', 'Me llama Dani.', 2, 'produce']] });
  await nav(page, '#/course');
  await page.locator('.rf-input').waitFor();
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'Hebrew is not right to left');
  check(await page.locator('.rf-input').getAttribute('aria-label') === 'חיפוש', 'Hebrew: the search field is not named');
  check(JSON.stringify(await page.locator('.rf-seg button').allInnerTexts()) === JSON.stringify(['יחידות', 'שיחון', 'דקדוק']), 'Hebrew views');
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check(bg !== 'rgb(246, 243, 236)', 'dark mode: the page is light: ' + bg);
  await page.locator('.rf-input').fill('תודה');
  await page.locator('.rf-list').waitFor();
  check(/Gracias/.test(await page.locator('.rf-list').innerText()), 'Hebrew meaning search');
  check(/תוצאות|תוצאה/.test(await page.locator('.rf-status').innerText()), 'Hebrew count: ' + await page.locator('.rf-status').innerText());
  const dirs = await page.evaluate(() => [...document.querySelectorAll('.rf-list .tl')].map((el) => getComputedStyle(el).direction));
  check(dirs.length && dirs.every((d) => d === 'ltr'), 'the language is not left to right in the Hebrew results');
  await screen(page, 'he search');
  await shot(page, 'h1-search');
  await page.locator('.rf-seg button', { hasText: 'שיחון' }).click();
  const chipNames = await page.locator('.rf-topics .chip').allInnerTexts();
  check(chipNames.length > 1 && chipNames.every((x) => /[\u0590-\u05FF]/.test(x)), 'a topic not named in Hebrew: ' + chipNames.join(' | '));
  await screen(page, 'he phrasebook');
  await shot(page, 'h2-phrasebook');
  await page.locator('.rf-seg button', { hasText: 'דקדוק' }).click();
  await page.locator('.rf-grammar summary').first().click();
  await screen(page, 'he grammar');
  await shot(page, 'h3-grammar');
  await nav(page, '#/mistakes');
  await page.locator('.mk-page h1').waitFor();
  check(await page.locator('.mk-page h1').innerText() === 'הטעויות שלי', 'Hebrew notebook heading');
  check(await page.locator('.mk-entry .mk-when', { hasText: 'היום' }).count() === 1 && await page.locator('.mk-entry .mk-when', { hasText: 'אתמול' }).count() === 1
    && await page.locator('.mk-entry .mk-when', { hasText: 'לפני יומיים' }).count() === 1, 'Hebrew days: ' + await page.locator('.mk-when').allInnerTexts());
  check(/לתרגל את כולן \(3\)/.test(await page.locator('.mk-all').innerText()), 'Hebrew practise all: ' + await page.locator('.mk-all').innerText());
  await screen(page, 'he notebook');
  await shot(page, 'h4-mistakes');
  await ctx.close();
}

async function russian(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`ru pageerror: ${e.message}`));
  await page.addInitScript(fakes);
  await page.goto(base);
  // Items from the course data, up to unit 22: one with a comma the check asks for (unit 16 on), one with не and a
  // verb that the rule of unit 22 keeps apart.
  const pick = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const R = await import('./js/search.js');
    const { boundarySlips } = await import('./js/slips.js');
    const ru = COURSES.ru, n = ru.unitById.ru22.index + 1;
    const items = ru.units.slice(ru.unitById[R.PUNCT_FROM].index, n).flatMap((u) => u.items).filter((it) => it.k !== 'l' && it.k !== 'd');
    const comma = items.find((it) => {
      const k = it.t.indexOf(',');
      return k > 0 && R.punctMiss(ru, it, it.t.slice(0, k) + it.t.slice(k + 1), it.t)?.issues.every((x) => x.kind !== 'capital');
    });
    const ne = items.filter((it) => ru.unitById[it.unit].index >= ru.unitById.ru22.index).map((it) => ({ it, joined: it.t.replace(/(^|\s)(не) ([а-яё]{3,})/i, '$1$2$3') }))
      .find(({ it, joined }) => joined !== it.t && boundarySlips(ru, joined, it.t, { unit: it.unit }).length);
    const k = comma.t.indexOf(',');
    return { n, comma: comma.id, noComma: comma.t.slice(0, k) + comma.t.slice(k + 1), lower: comma.t[0].toLowerCase() + comma.t.slice(1), ne: ne.it.id, joined: ne.joined };
  });
  // (the sound off: a spelling card is written from the meaning, not taken down; a capital left out, a day ago)
  await seed(page, { ui: 'he', course: 'ru', units: pick.n, audio: false, sysKb: true, misses: [[pick.comma + '|c', pick.lower, 1, 'dictation']] });
  // the course header leads to the reading track, the Talk tab's card too
  await nav(page, '#/course');
  await page.locator('.rf-input').waitFor();
  check(await page.locator('header.top a.course-reading[href="#/reading"]').count() === 1 && await page.locator('header.top .course-listen').count() === 0, 'Russian: the Course header does not lead to the reading track');
  check((await page.locator('header.top a.course-reading').innerText()).trim() === 'קריאה', 'Russian: the reading link is not "קריאה"');
  await page.locator('.rf-input').fill('привет');
  check(await page.locator('.rf-list .rf-row').count() > 0, 'Russian search');
  await page.locator('.rf-input').fill('ПРИВЕ́Т');
  check(await page.locator('.rf-list .rf-row').count() > 0, 'Russian search with capitals and a stress mark');
  await nav(page, '#/talk');
  await page.locator('.tk-listen .btn').click();
  await page.waitForFunction(() => location.hash === '#/reading');

  // a typed answer without its comma (unit 16 on): wrong, and the reason given
  const answer = async (id, typed) => {
    await nav(page, '#/session?mode=custom&ids=' + encodeURIComponent(id + '|p'));
    await page.locator('input.answer').waitFor();
    await page.locator('input.answer').fill(typed);
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.fb').waitFor();
    return { cls: await page.locator('.fb').getAttribute('class'), why: await page.locator('.fb .fb-why').allInnerTexts() };
  };
  const comma = await answer(pick.comma, pick.noComma);
  check(/bad/.test(comma.cls) && comma.why.some((x) => /פסיק/.test(x)), 'a missing comma: ' + JSON.stringify(comma));
  await shot(page, 'ru1-comma');
  await nav(page, '#/');
  const ne = await answer(pick.ne, pick.joined);
  const rule = await page.evaluate(async () => (await (await import('./js/courses.js')).loadAll()).COURSES.ru.slips.ru22.he);
  const plain = (s) => s.replace(/\[\[|\]\]/g, '').replace(/́/g, '').slice(0, 12);
  check(/bad/.test(ne.cls) && ne.why.some((x) => x.replace(/́/g, '').includes(plain(rule))), 'words run together: ' + JSON.stringify(ne) + ' / ' + plain(rule));
  check(ne.why.length === new Set(ne.why).size, 'a rule shown twice: ' + JSON.stringify(ne.why));
  await shot(page, 'ru2-ne');
  // …and the notebook files it under unit 22's rule
  await nav(page, '#/');
  await nav(page, '#/mistakes');
  await page.locator('.mk-page h1').waitFor();
  const groups = await page.evaluate(() => [...document.querySelectorAll('.mk-group')].map((g) => g.dataset.group).join(' '));
  check(await page.locator('.mk-group[data-group^="slip:ru22"]').count() === 1, `the notebook does not file "${pick.joined}" under the rule of unit 22: ` + groups);
  // …and the comma and the capital left out under the commas and capitals, each marked in the right answer, with
  // the reason
  for (const [cls, he] of [['comma', /פסיק/], ['capital', /אות גדולה/]]) {
    const g = page.locator(`.mk-group[data-group="punct:${cls}"]`);
    check(await g.count() === 1, `no ${cls} group in the notebook: ` + groups);
    if (!(await g.count())) continue;
    check(/יחידה \d+/.test(await g.locator('.eyebrow').innerText()) && await g.locator('.mk-rule').count() === 1, `the ${cls} group: no unit or rule line`);
    const marks = await g.locator('.mk-answer mark.mk-punct').allInnerTexts();
    check(marks.length === 1 && (cls === 'comma' ? marks[0] === ',' : /^\p{Lu}$/u.test(marks[0])), `the ${cls} left out is not marked: ` + JSON.stringify(marks));
    check(he.test(await g.locator('.mk-why').innerText()), `the ${cls} entry does not say why: ` + await g.locator('.mk-why').innerText());
  }
  await screen(page, 'ru notebook');
  await shot(page, 'ru3-mistakes');
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await english(browser);
    await hebrewDark(browser);
    await russian(browser);
  } finally {
    await browser.close();
  }
  if (errors.length) { console.error('reference e2e FAILED:\n  ' + errors.join('\n  ')); process.exit(1); }
  console.log('reference e2e OK');
})().catch((e) => { console.error(e); console.error(errors); process.exit(1); });
