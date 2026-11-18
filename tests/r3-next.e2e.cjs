// Browser check of round 3, package R3-C: "Learn this unit next" (DF-4) and the "Moving there" goal.
//   · the course map, in an open unit: the action, its one line (what moves, the units it builds on), done by keyboard;
//     then the unit tagged and the line at the top of the list, the focus on the way back, and the session's first
//     new item taken from the units moved; "Put it back" from the top of the list returns the course's order;
//   · the goal screen with a unit moved forward names it, whatever the goal; "Start again" without a goal leaves
//     no unit in front; past the most picks kept, the toast says which unit went back to its place;
//   · a travel goal saved by daber-41 (tests/fixtures/state-daber-41-trip.json): a unit moved in front of this
//     build's travel track, kept across a reload, the goal untouched, then put back;
//   · the onboarding of German (the course loaded only once picked): "Moving there" among the goals, chosen as a trip
//     is; its track saved and taught; Home and the goal screen name its units for living there;
//   · Hebrew in dark mode, French: the goal from Settings → About me → the goal, the map's action in Hebrew,
//     right-to-left, no sideways scrolling at phone width; the Russian reading course offers no such action.
//   BASE=http://localhost:8093/ node tests/r3-next.e2e.cjs [screenshot-folder]   (AXE=/path/to/axe.min.js: axe too)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const AXE = process.env.AXE ? fs.readFileSync(process.env.AXE, 'utf8') : null;
const DAY = 86400000;
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };
const TRIP41 = fs.readFileSync(path.join(__dirname, 'fixtures', 'state-daber-41-trip.json'), 'utf8');

const fakes = () => {
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [], cancel() {}, addEventListener() {}, removeEventListener() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 20); } },
  });
};

// A learner of `course` who has met these units in full (their conversations heard, nothing due for days).
async function seed(page, { ui = 'en', theme = 'light', course = 'de', units = [], csExt = {} } = {}) {
  await page.evaluate(async ({ DAY, ui, theme, course, units, csExt }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const c = COURSES[course];
    const now = Date.now();
    const cs = { started: now - 30 * DAY, profile: { listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {}, stories: {}, ext: csExt };
    units.forEach((id, k) => {
      cs.units[id] = now - (30 - k) * DAY;
      for (const [i, it] of c.unitById[id].items.entries()) {
        cs.intro[it.id] = now - (30 - k) * DAY + i;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 30, d: 5, due: now + 9 * DAY, last: now - 3 * DAY, reps: 4, lapses: 0 };
      }
      if (c.unitById[id].story) cs.stories[id] = { ts: now - (29 - k) * DAY, ok: 3, n: 3 };
    });
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme, audio: false, mic: false, aiKey: '', aiModel: '' },
      courses: { [course]: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
    // (from Home: a session or another screen left open is not drawn again on the new state)
    history.replaceState(null, '', location.pathname);
  }, { DAY, ui, theme, course, units, csExt });
  await page.reload();
  await page.locator('.page').first().waitFor();
}
const stored = (page, id) => page.evaluate((id) => JSON.parse(localStorage.getItem('daber.v1')).courses[id], id);
const go = async (page, route) => { await page.evaluate((r) => { location.hash = '#/' + r; }, route); await page.waitForTimeout(200); };
const shot = (page, n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled' }) : null);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const focusIs = (page) => page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName}.${a.className}|${a.textContent.trim()}` : 'none'; });
const inView = (page) => page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
// Every "Learn this unit next" and "Put it back" control: named, described by a line on screen.
const described = (page) => page.evaluate(() => [...document.querySelectorAll('.nx-btn, .nx-undo, .nx-head-undo')].filter((b) => {
  const id = b.getAttribute('aria-describedby');
  return !b.textContent.trim() || !id || !document.getElementById(id)?.textContent.trim();
}).map((b) => b.outerHTML.slice(0, 80)));
async function axe(page, label) {
  if (!AXE) return;
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
  for (const v of r.violations.filter((x) => x.impact === 'critical' || x.impact === 'serious')) errors.push(`axe ${label}: ${v.id} (${v.nodes.length}) ${v.nodes[0]?.target}`);
}
// Through a session's steps until an introduction is on screen (answers whatever else comes, as engine2.e2e does).
async function reachIntro(page, max = 40) {
  for (let i = 0; i < max; i++) {
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.card.intro').count()) return true;
    if (await page.locator('.summary').count()) return false;
    if (await page.locator('.card.pattern, .card.contrast').count()) { await page.locator('.s-foot .btn.primary').click(); continue; }
    if (await page.locator('.choice:enabled').count()) await page.locator('.choice:enabled').first().click();
    else if (await page.locator('input.answer:enabled').count()) { await page.locator('input.answer').fill('x'); await page.locator('.s-foot .btn.primary').last().click(); }
    else if (await page.locator('.s-foot .btn:enabled').count()) await page.locator('.s-foot .btn:enabled').last().click();
    if (!(await page.locator('.fb').waitFor({ timeout: 1500 }).then(() => true, () => false))) continue;
    const good = page.locator('.fb .btn.good');
    if (await good.count()) await good.click(); else await page.locator('.fb .btn.primary').click();
  }
  return false;
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(fakes);
  await page.goto(base);

  // ── 1. German, ten units met: the doctor's unit asked for next ──
  const first10 = await page.evaluate(async () => (await (await import('./js/courses.js')).loadAll()).COURSES.de.units.slice(0, 10).map((u) => u.id));
  await seed(page, { course: 'de', units: first10 });
  const plan = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const K = await import('./js/kit.js');
    const { state } = await import('./js/store.js');
    const p = K.nextPlan(COURSES.de, state.courses.de, 'de30');
    return { needs: p.needs, units: p.units, list: K.unitNumbers(COURSES.de, p.needs), courseNext: COURSES.de.units[10].id };
  });
  check(plan.needs.length >= 1 && plan.units[0] !== plan.courseNext, `de30: the units it builds on (${plan.needs}) start elsewhere than the course's next unit (${plan.courseNext})`);
  await go(page, 'course?unit=de30');
  await page.locator('[data-unit="de30"] .nx-btn').waitFor();
  const btn = page.locator('[data-unit="de30"] .nx-btn');
  check(await btn.innerText() === 'Learn this unit next', 'the action: ' + await btn.innerText());
  const line = await page.locator('[data-unit="de30"] .nx-line').innerText();
  check(line.includes(`First the ${plan.needs.length} units it builds on (${plan.list}), then this one`), 'the line before: ' + line);
  check(!(await described(page)).length, 'the action is not described by its line: ' + (await described(page)).join(' | '));
  // (no action in a unit met in full, nor in the unit being taught now)
  await page.locator(`[data-unit="${first10[0]}"] summary`).click();
  await page.waitForTimeout(100);
  check(!(await page.locator(`[data-unit="${first10[0]}"] .nx-btn`).count()), 'a unit met offers to be learned next');
  check(!(await page.locator('.nx-head').count()), 'the top of the list names a unit before any was moved');
  await shot(page, 'r3c-1-before');
  await axe(page, 'course map');
  // by keyboard
  await btn.focus();
  await page.keyboard.press('Enter');
  await page.locator('[data-unit="de30"] .nx-undo').waitFor();
  check(/^BUTTON\..*nx-undo.*\|Put it back$/.test(await focusIs(page)), 'focus after moving the unit: ' + await focusIs(page));
  check(await inView(page), 'the focused "Put it back" is off screen');
  check(await page.locator('#toast').innerText() === 'Unit 30 moved to the front.', 'toast: ' + await page.locator('#toast').innerText());
  check(/Moved to the front of your order, after the \d+ units it builds on/.test(await page.locator('[data-unit="de30"] .nx-line').innerText()), 'the line after: ' + await page.locator('[data-unit="de30"] .nx-line').innerText());
  check(/moved forward/.test(await page.locator('[data-unit="de30"] summary').innerText()), 'the unit is not tagged in the list');
  check(await page.locator('[data-unit="de30"]').evaluate((d) => d.open), 'the unit closed after moving it');
  check(!(await described(page)).length, '"Put it back" is not described: ' + (await described(page)).join(' | '));
  let cs = await stored(page, 'de');
  check(cs.ext.next?.[0]?.u === 'de30' && JSON.stringify(cs.track) === JSON.stringify(plan.units), 'saved order: ' + JSON.stringify({ next: cs.ext.next, track: cs.track }));
  check(await page.locator(`[data-unit="${plan.units[0]}"]`).evaluate((d) => d.classList.contains('current')), `the first unit moved (${plan.units[0]}) is not the current one`);
  await page.evaluate(() => scrollTo(0, 0));
  const head = await page.locator('.nx-head').innerText();
  check(head.includes("Next up: unit 30, At the doctor") && head.includes(`after the ${plan.needs.length} units it builds on that are still to learn (${plan.list})`), 'the top of the list: ' + head);
  check(!(await overflow(page)), 'course map: sideways scrolling');
  await shot(page, 'r3c-2-after');
  await axe(page, 'course map, moved');
  // the session's new items come from the units moved
  await go(page, 'session');
  check(await reachIntro(page), 'the session met no new item');
  const met = await page.locator('.card.intro .big-tl').innerText();
  const unitOf = await page.evaluate(async (t) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const flat = (s) => s.replace(/\s+/g, ' ').trim();
    return COURSES.de.items.find((it) => flat(it.st || it.t) === flat(t))?.unit || null;
  }, met);
  check(unitOf === plan.units[0], `the session's first new item "${met}" is of ${unitOf}, not ${plan.units[0]}`);
  await shot(page, 'r3c-3-session');
  // put back from the top of the list: the course's order again, the focus on the action
  await seed(page, { course: 'de', units: first10, csExt: { next: cs.ext.next } });
  await go(page, 'course');
  await page.locator('.nx-head-undo').click();
  await page.waitForTimeout(150);
  cs = await stored(page, 'de');
  check(!cs.ext.next && !cs.track, 'put back: ' + JSON.stringify({ next: cs.ext.next, track: cs.track }));
  check(!(await page.locator('.nx-head').count()), 'the top of the list still names the unit');
  check(await page.locator('#toast').innerText() === 'Unit 30 is back in its place.', 'toast after putting back: ' + await page.locator('#toast').innerText());
  check(/nx-btn.*\|Learn this unit next$/.test(await focusIs(page)), 'focus after putting back: ' + await focusIs(page));

  // ── 1b. The goal screen names the unit moved forward, whatever the goal (never "nothing moves") ──
  const de30pick = { u: 'de30', units: plan.units, ts: Date.now() };
  await seed(page, { course: 'de', units: first10, csExt: { next: [de30pick] } });
  cs = await stored(page, 'de');
  check(JSON.stringify(cs.track) === JSON.stringify(plan.units), 'a saved pick without its order: the order is not made again on opening: ' + JSON.stringify(cs.track));
  await go(page, 'goal');
  await page.locator('.gl-page').waitFor();
  const usualNext = "The usual order of the course, after unit 30, At the doctor's, which you moved to the front.";
  for (const g of ['social', 'work', 'none']) {
    await page.locator(`.gl-opt[data-goal="${g}"]`).click();
    await page.waitForTimeout(120);
    const said = (await page.locator('.gl-body').innerText()).trim();
    check(said === usualNext, `#/goal ${g} with a unit moved: ` + JSON.stringify(said));
  }
  cs = await stored(page, 'de');
  check(cs.ext.goal?.kind === 'none' && cs.track?.[cs.track.length - 1] === 'de30', 'the goal changed: the moved units stay the order: ' + JSON.stringify(cs.track));
  await page.locator('.gl-opt[data-goal="travel"]').click();
  await page.locator('.gl-next').waitFor();
  check(await page.locator('.gl-next').innerText() === "Before the travel units: unit 30, At the doctor's, which you moved to the front.", '#/goal travel with a unit moved: ' + await page.locator('.gl-next').innerText());
  check(/^Travel units met: \d+ of \d+$/.test(await page.locator('.gl-track .me-k').innerText()), '#/goal travel: the track line: ' + await page.locator('.gl-track .me-k').innerText());
  await page.locator('.gl-opt[data-goal="live"]').click();
  await page.locator('.gl-next').waitFor();
  check(await page.locator('.gl-next').innerText() === "Before the units for living there: unit 30, At the doctor's, which you moved to the front.", '#/goal live with a unit moved: ' + await page.locator('.gl-next').innerText());
  await shot(page, 'r3c-1b-goal');
  await axe(page, 'goal screen, moved');

  // ── 1c. "Start again" without a goal: the units once moved do not stay in front ──
  await seed(page, { course: 'de', units: first10, csExt: { next: [de30pick] } });
  await go(page, 'settings');
  await page.locator('.cr-btns button', { hasText: 'Start again' }).click();
  await page.locator('.cr-confirm button', { hasText: 'Start German again' }).click();
  await page.waitForTimeout(200);
  cs = await stored(page, 'de');
  check(!Object.keys(cs.intro).length && !cs.ext.next && !('track' in cs), 'started again without a goal: the moved order stays: ' + JSON.stringify({ next: cs.ext.next, track: cs.track }));
  await go(page, 'course');
  await page.locator('details.unit.current').waitFor();
  check(!(await page.locator('.nx-head, .nx-tag, .nx-undo').count()), 'started again: the map still shows a unit moved');
  check(await page.locator('details.unit.current').getAttribute('data-unit') === 'de01', 'started again: the unit taught is not the first: ' + await page.locator('details.unit.current').getAttribute('data-unit'));

  // ── 1d. Past the most picks kept: the oldest unit still to learn goes back, and the toast says so ──
  const twelve = await page.evaluate(async () => (await (await import('./js/courses.js')).loadAll()).COURSES.de.units.slice(16, 28).map((u) => ({ id: u.id, n: u.index + 1 })));
  const now0 = Date.now();
  await seed(page, { course: 'de', units: first10, csExt: { next: twelve.map((u, k) => ({ u: u.id, units: [u.id], ts: now0 - k })) } }); // (the newest first)
  await go(page, 'course?unit=de30');
  await page.locator('[data-unit="de30"] .nx-btn').click();
  await page.locator('[data-unit="de30"] .nx-undo').waitFor();
  const oldest = twelve[twelve.length - 1];
  check(await page.locator('#toast').innerText() === `Unit 30 moved to the front. Unit ${oldest.n} is back in its place: at most 12 units you moved stay in front.`, 'toast past the most picks: ' + await page.locator('#toast').innerText());
  cs = await stored(page, 'de');
  check(cs.ext.next.length === 12 && cs.ext.next[0].u === 'de30' && !cs.ext.next.some((p) => p.u === oldest.id), 'past the most picks: ' + JSON.stringify(cs.ext.next.map((p) => p.u)));
  check(!(await page.locator(`[data-unit="${oldest.id}"] .nx-tag`).count()), 'the unit put back is still tagged');

  // ── 2. A travel goal saved by daber-41: a unit moved in front of this build's track ──
  await page.evaluate((s) => localStorage.setItem('daber.v1', s), TRIP41);
  await page.reload();
  await page.locator('.page').first().waitFor();
  const travel = await page.evaluate(async () => (await import('./data/tracks.js')).default.es.travel);
  await go(page, 'course?unit=es51');
  await page.locator('[data-unit="es51"] .nx-btn').click();
  await page.locator('[data-unit="es51"] .nx-undo').waitFor();
  cs = await stored(page, 'es');
  const pick = cs.ext.next?.[0];
  check(pick?.u === 'es51' && JSON.stringify(cs.track) === JSON.stringify([...pick.units, ...travel.filter((u) => !pick.units.includes(u))]), 'daber-41 trip: the order is not the unit moved, then this build\'s travel track: ' + JSON.stringify(cs.track));
  check(cs.ext.goal.kind === 'travel' && cs.ext.goal.date === '2027-09-01' && !cs.ext.goal.est, 'daber-41 trip: the goal: ' + JSON.stringify(cs.ext.goal));
  await page.reload();
  await page.locator('.page').first().waitFor();
  const again = await stored(page, 'es');
  check(JSON.stringify(again.track) === JSON.stringify(cs.track) && again.ext.next?.[0]?.u === 'es51', 'daber-41 trip: the order changed on reload: ' + JSON.stringify(again.track));
  await go(page, 'goal');
  await page.locator('.gl-track .me-k').waitFor();
  check(/^Travel units met: \d+ of 20$/.test(await page.locator('.gl-track .me-k').innerText()), 'daber-41 trip: the goal screen: ' + await page.locator('.gl-track .me-k').innerText());
  await go(page, 'course?unit=es51');
  await page.locator('[data-unit="es51"] .nx-undo').click();
  await page.waitForTimeout(150);
  cs = await stored(page, 'es');
  check(JSON.stringify(cs.track) === JSON.stringify(travel) && !cs.ext.next, 'daber-41 trip: put back: ' + JSON.stringify(cs.track));

  // ── 3. Onboarding: German, "Moving there" ──
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'English' }).click();
  await page.locator('.pick', { hasText: 'Deutsch' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.locator('.ob-goal').waitFor();
  const chips = (await page.locator('.ob-goal .chip').allInnerTexts()).join('|');
  check(chips === 'Travel|Moving there|Family and friends|Work', 'onboarding (German): goals offered: ' + chips);
  await page.locator('.ob-goal .chip', { hasText: 'Moving there' }).click();
  check(/Settling in: forms and appointments/.test(await page.locator('.gl-line').innerText()), 'onboarding: "Moving there" is not explained');
  check(await page.locator('.ob-goal .chip', { hasText: 'Moving there' }).getAttribute('aria-pressed') === 'true', 'onboarding: "Moving there" is not pressed');
  check(await page.locator('.ob-goal .gl-date-row').isHidden(), 'onboarding: a date asked for moving there');
  await shot(page, 'r3c-4-onboarding');
  await page.getByRole('button', { name: 'Start learning' }).click();
  await page.locator('.gl-home').waitFor();
  const live = await page.evaluate(async () => (await import('./data/tracks.js')).default.de.live);
  cs = await stored(page, 'de');
  check(cs.ext.goal?.kind === 'live' && JSON.stringify(cs.track) === JSON.stringify(live), 'onboarding: saved goal and order: ' + JSON.stringify({ goal: cs.ext.goal, track: cs.track }));
  check((await page.locator('.gl-home').innerText()).includes(`Units for living there met: 0 of ${live.length}`), 'Home: ' + await page.locator('.gl-home').innerText());
  await go(page, 'goal');
  await page.locator('.gl-track .me-k').waitFor();
  check(await page.locator('.gl-opt[data-goal="live"]').getAttribute('aria-pressed') === 'true', '#/goal: "Moving there" not chosen');
  check(await page.locator('.gl-track .me-k').innerText() === `Units for living there met: 0 of ${live.length}`, '#/goal: ' + await page.locator('.gl-track .me-k').innerText());
  await page.locator('.gl-est .gl-verdict').waitFor({ timeout: 20000 });
  check(/units for living there/.test(await page.locator('.gl-est .gl-verdict').innerText()), '#/goal: the estimate: ' + await page.locator('.gl-est .gl-verdict').innerText());
  check(!/travel/i.test(await page.locator('.gl-body').innerText()), '#/goal: "travel" said of moving there: ' + await page.locator('.gl-body').innerText());
  await shot(page, 'r3c-5-goal');
  // the course map follows the track: a living unit moved, the track after it
  await go(page, 'course?unit=de38');
  await page.locator('[data-unit="de38"] .nx-btn').click();
  await page.locator('[data-unit="de38"] .nx-undo').waitFor();
  cs = await stored(page, 'de');
  check(JSON.stringify(cs.track) === JSON.stringify([...cs.ext.next[0].units, ...live.filter((u) => !cs.ext.next[0].units.includes(u))]), 'moving there: the unit moved, then the track: ' + JSON.stringify(cs.track));

  // ── 4. Hebrew, dark: French, the goal from Settings, the map's action ──
  await seed(page, { course: 'fr', ui: 'he', theme: 'dark', units: [] });
  await go(page, 'settings');
  await page.locator('.me-entry button').click();
  await page.locator('.me-page').waitFor();
  await page.locator('.me-goal button').last().click();
  await page.locator('.gl-page').waitFor();
  const opts = (await page.locator('.gl-opt .gl-opt-t').allInnerTexts()).join('|');
  check(opts === 'טיול|מעבר לגור שם|משפחה וחברים|עבודה|בלי מטרה מסוימת', '#/goal (he, fr): ' + opts);
  await page.locator('.gl-opt[data-goal="live"]').click();
  await page.locator('.gl-track .me-k').waitFor();
  check(/^יחידות למגורים שם שפגשתם: 0 מתוך \d+$/.test(await page.locator('.gl-track .me-k').innerText()), '#/goal he: ' + await page.locator('.gl-track .me-k').innerText());
  cs = await stored(page, 'fr');
  check(cs.ext.goal?.kind === 'live' && cs.track?.length > 8, 'he: the goal from Settings: ' + JSON.stringify(cs.ext.goal));
  await go(page, 'course?unit=fr36');
  await page.locator('[data-unit="fr36"] .nx-btn').waitFor();
  check(await page.locator('[data-unit="fr36"] .nx-btn').innerText() === 'להקדים את היחידה הזאת', 'he: the action: ' + await page.locator('[data-unit="fr36"] .nx-btn').innerText());
  check(/^קודם \d+ היחידות שהיא נשענת עליהן \(/.test(await page.locator('[data-unit="fr36"] .nx-line').innerText()), 'he: the line: ' + await page.locator('[data-unit="fr36"] .nx-line').innerText());
  await page.locator('[data-unit="fr36"] .nx-btn').click();
  await page.locator('[data-unit="fr36"] .nx-undo').waitFor();
  check(await page.evaluate(() => document.documentElement.dir) === 'rtl', 'he: not right-to-left');
  check(/להחזיר למקומה/.test(await focusIs(page)), 'he: focus after moving: ' + await focusIs(page));
  await page.evaluate(() => scrollTo(0, 0));
  check(/^הבאה בתור: יחידה 36, /.test(await page.locator('.nx-head b').innerText()), 'he: the top of the list: ' + await page.locator('.nx-head b').innerText());
  check(!(await overflow(page)), 'he: sideways scrolling');
  check(!(await described(page)).length, 'he: controls not described: ' + (await described(page)).join(' | '));
  await shot(page, 'r3c-6-he');
  await axe(page, 'course map he');

  // ── 5. The Russian reading course keeps its order: no such action ──
  await seed(page, { course: 'ru', units: [] });
  await go(page, 'course?unit=ru10');
  await page.locator('[data-unit="ru10"]').waitFor();
  await page.waitForTimeout(150);
  check(!(await page.locator('.nx-btn, .nx-head').count()), 'ru: "Learn this unit next" offered in the reading course');

  await browser.close();
  if (errors.length) {
    console.error('r3-next.e2e: ' + errors.length + ' problem(s)\n  ' + errors.join('\n  '));
    process.exit(1);
  }
  console.log('r3-next.e2e: ok');
})().catch((e) => { console.error(e); process.exit(1); });
