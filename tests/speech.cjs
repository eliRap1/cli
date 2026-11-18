// Browser check of the speaking flows with a fake recogniser and a fake voice (there is no microphone
// in a test browser): answering a heard question, the slow-speech note, the role-play of a
// conversation, and conversation lines as speaking steps.
//   BASE=http://localhost:8080/ node tests/speech.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const errors = [];
const DAY = 86400000;

const fakes = () => {
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const voices = ['es-ES', 'de-DE', 'ru-RU', 'fr-FR', 'it-IT', 'pt-BR', 'en-US'].map((lang, i) => ({ name: 'V' + i, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    speaking: false, cur: null, tm: 0,
    getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push(u.text); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 150); },
    addEventListener() {}, removeEventListener() {}, onvoiceschanged: null,
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  class Rec {
    start() {
      window.__recStarts = (window.__recStarts || 0) + 1;
      const say = window.__say, delay = window.__sayDelay || 100, fail = window.__recErr;
      setTimeout(() => {
        // A recogniser that fails (offline: "network"; no permission: "not-allowed").
        if (fail) { this.onerror && this.onerror({ error: fail }); return; }
        if (say == null) { this.onerror && this.onerror({ error: 'no-speech' }); return; }
        const a = [{ transcript: say }]; a.isFinal = false;
        this.onresult && this.onresult({ results: [a] });
        setTimeout(() => { const f = [{ transcript: say }]; f.isFinal = true; this.onresult && this.onresult({ results: [f] }); this.onend && this.onend(); }, 80);
      }, delay);
    }
    stop() {} abort() {}
  }
  window.SpeechRecognition = Rec; window.webkitSpeechRecognition = Rec;
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(fakes);
  await page.goto(base);
  await page.evaluate(async (DAY) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const now = Date.now();
    const c = COURSES.es;
    const cs = { started: now - 30 * DAY, profile: { ...c.defaultProfile, listen: 0, read: 0, speak: 0, write: 0 }, cards: {}, intro: {}, units: {}, sk: {} };
    for (const u of c.units.slice(0, 6)) {
      cs.units[u.id] = now - 25 * DAY;
      for (const it of u.items) {
        cs.intro[it.id] = now - 25 * DAY;
        for (const ty of ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 30, d: 5, due: now - 3600e3, last: now - 30 * DAY, reps: 4, lapses: 0 };
      }
    }
    const st = { v: 1, ui: 'en', onboarded: true, course: 'es', settings: { minutes: 10, strictAccents: false, rate: 1, voices: {}, theme: 'light', audio: true, mic: true, aiKey: '', aiModel: 'claude-opus-5-5' },
      courses: { es: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, DAY);
  await page.reload();
  await page.locator('.page').first().waitFor();

  const shot = (n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled' }) : null);
  const itemByT = (t) => page.evaluate(async (t) => { const { COURSES } = await (await import('./js/courses.js')).loadAll(); const c = COURSES.es; const it = c.items.find((i) => i.t === t); return it ? { id: it.id, t: it.t, replies: (c.replies[it.id] || []).map((r) => r.t) } : null; }, t);
  const itemByMeaning = (txt) => page.evaluate(async (txt) => { const { COURSES } = await (await import('./js/courses.js')).loadAll(); const m = COURSES.es.items.filter((i) => txt.includes(i.en)).sort((a, b) => b.en.length - a.en.length)[0]; return m ? m.t : null; }, txt);

  // 1. Listening drill until a heard question comes up; answer it aloud with a known reply.
  await page.goto(base + '#/session?mode=listen');
  let answered = 0, wrongTried = 0;
  const kinds = [];
  for (let i = 0; i < 80 && answered < 3; i++) {
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.summary').count()) { kinds.push('SUMMARY'); break; }
    kinds.push(await page.evaluate(() => (document.querySelector('.prompt .label')?.textContent || document.querySelector('.s-body')?.firstElementChild?.className || '?') + ' :: ' + window.__spoken.slice(-1)[0]));
    if (await page.locator('.answer-q').count()) {
      const heard = await page.evaluate(() => window.__spoken[window.__spoken.length - 1]);
      const it = await itemByT(heard);
      if (!it || !it.replies.length) { errors.push('answer-it: question not found or no replies: ' + heard); break; }
      if (answered === 0) await shot('a1-answer-it');
      // First a reply that is wrong (the question itself), then (second try) a right one.
      if (!wrongTried) {
        wrongTried = 1;
        // Not words of the language (misheard): one free retry.
        await page.evaluate(() => { window.__say = 'blorp zzx qwv xyzzy'; });
        await page.locator('.mic').click();
        await page.locator('.heard.retry').waitFor({ timeout: 4000 }).catch(() => errors.push('answer-it: no free retry after a misheard answer'));
      } else if (answered === 1) {
        // An answer of the learner's own in real words: straight to the compare sheet, graded by the learner.
        await page.evaluate(() => { window.__say = 'zapato rojo'; });
        await page.locator('.mic').click();
        await page.locator('.fb.neutral').waitFor({ timeout: 4000 }).catch(() => errors.push('answer-it: an own answer did not reach the compare sheet'));
        if (!/own answer/i.test(await page.locator('.fb').innerText())) errors.push('answer-it: compare sheet not titled as the learner\'s own answer');
        await page.locator('.fb .btn.good').click();
        answered++;
        continue;
      }
      await page.evaluate((s) => { window.__say = s; }, it.replies[0]);
      await page.locator('.mic').click();
      await page.locator('.fb').waitFor({ timeout: 5000 });
      const fb = await page.locator('.fb').innerText();
      if (!/You could answer|Could answer|answer/i.test(fb)) errors.push('answer-it feedback lacks the possible answers: ' + fb.slice(0, 200));
      if (!(await page.locator('.fb.ok').count())) errors.push('answer-it: a right reply was not marked right: ' + fb.slice(0, 200));
      if (answered === 0) await shot('a2-answer-it-feedback');
      answered++;
      await page.locator('.fb .btn.primary').click();
      continue;
    }
    if (await page.locator('.choices').count()) await page.locator('.choice').first().click();
    else if (await page.locator('input.answer').count()) { await page.locator('input.answer').fill('hola'); await page.locator('.s-foot .btn.primary').last().click(); }
    else if (await page.locator('.mic').count()) { await page.evaluate(() => { window.__say = 'hola'; }); await page.locator('.mic').click(); await page.waitForTimeout(400); if (!(await page.locator('.fb').count())) await page.locator('.mic').click(); }
    else { await page.locator('.s-foot .btn').last().click(); continue; }
    await page.locator('.fb').waitFor({ timeout: 5000 });
    const sg = page.locator('.fb .btn.good');
    if (await sg.count()) await sg.click(); else await page.locator('.fb .btn.primary').click();
  }
  if (!answered) { errors.push('answer-it never came up'); console.log(kinds.join('\n')); }
  console.log('answer-it answered:', answered);

  // 2. Speaking drill: a sentence known for weeks, started after 9 s → right, counted hard, with a note.
  await page.goto(base + '#/');
  await page.goto(base + '#/session?mode=speak');
  let slowSeen = false, fastSeen = false;
  for (let i = 0; i < 30 && !(slowSeen && fastSeen); i++) {
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.summary').count()) break;
    if (await page.locator('.mic').count() && !(await page.locator('.answer-q').count())) {
      const prompt = await page.locator('.prompt').innerText();
      const t = await itemByMeaning(prompt);
      if (!t) { await page.locator('.s-foot .btn').first().click(); await page.locator('.fb .btn.good').click(); continue; }
      const slow = !slowSeen;
      if (slow) await page.waitForTimeout(8500);
      await page.evaluate((s) => { window.__say = s; window.__sayDelay = 100; }, t);
      await page.locator('.mic').click();
      await page.locator('.fb').waitFor({ timeout: 5000 });
      const fb = await page.locator('.fb').innerText();
      const note = /start sooner/.test(fb);
      if (await page.locator('.fb.ok').count()) {
        if (slow && !note) errors.push('slow right answer: no note');
        if (!slow && note) errors.push('fast right answer got the slow note');
        if (slow) { slowSeen = true; await shot('b1-slow-note'); } else fastSeen = true;
      }
      await page.locator('.fb .btn.primary').click();
      continue;
    }
    if (await page.locator('.choices').count()) await page.locator('.choice').first().click();
    else if (await page.locator('input.answer').count()) { await page.locator('input.answer').fill('hola'); await page.locator('.s-foot .btn.primary').last().click(); }
    else { await page.locator('.s-foot .btn').last().click(); continue; }
    await page.locator('.fb').waitFor({ timeout: 5000 });
    const sg = page.locator('.fb .btn.good');
    if (await sg.count()) await sg.click(); else await page.locator('.fb .btn.primary').click();
  }
  console.log('slow seen:', slowSeen, 'fast seen:', fastSeen);
  if (!slowSeen) errors.push('never reached a slow speaking check');

  // 3. Role-play of a learned unit's conversation.
  const story = await page.evaluate(async () => { const { COURSES } = await (await import('./js/courses.js')).loadAll(); const s = COURSES.es.unitById.es03.story; return s && { lines: s.lines.map((l) => ({ who: l.who, t: l.t })), q: s.questions.length }; });
  await page.goto(base + '#/');
  await page.evaluate(() => { location.hash = '#/story?unit=es03'; });
  await page.locator('.card.story').waitFor();
  await page.locator('.s-foot .btn.primary').click();
  for (let q = 0; q < story.q; q++) { await page.locator('.choice').first().click(); await page.locator('.s-foot .btn.primary').click(); }
  await page.locator('.story-roles').waitFor({ timeout: 5000 }).catch(() => errors.push('no role-play offer after the questions'));
  await shot('c1-story-text');
  const roleBtn = page.locator('.story-roles .btn').first();
  const roleName = (await roleBtn.innerText()).trim().split(/\s+/).pop();
  await roleBtn.click();
  const mine = story.lines.filter((l) => l.who === roleName);
  console.log('role:', roleName, 'lines:', mine.length);
  for (const [k, l] of mine.entries()) {
    await page.waitForFunction((k) => document.querySelectorAll('.story-row.mine.good, .story-row.mine.bad').length === k && document.querySelector('.story-row.mine:not(.good):not(.bad)'), k, { timeout: 8000 });
    await page.locator('.s-foot .mic').waitFor({ timeout: 8000 });
    if (k === 0) await shot('c2-roleplay');
    // A12: the recogniser fails (offline): the learner can still say they had it.
    if (k === 0) {
      await page.evaluate(() => { window.__recErr = 'network'; });
      await page.locator('.s-foot .mic').click();
      await page.locator('.s-foot .btn.good').waitFor({ timeout: 4000 }).catch(() => errors.push('A12: no "Yes, I had it" after a recogniser error'));
      if (!/internet/.test(await page.locator('.heard').innerText())) errors.push('A12: the recogniser error is not explained');
      await page.evaluate(() => { window.__recErr = null; });
      await page.locator('.s-foot .btn.good').click();
      continue;
    }
    // A12: "Show answer" shows the line, then asks — it is not a fail by itself.
    if (k === mine.length - 1 && k > 1) {
      await page.getByRole('button', { name: 'Show answer' }).click();
      await page.locator('.s-foot .btn.good').waitFor({ timeout: 4000 }).catch(() => errors.push('A12: no "Yes, I had it" after Show answer'));
      if (!(await page.locator('.heard .tl').innerText()).includes(l.t.split(' ')[0])) errors.push('A12: Show answer does not show the line');
      await page.locator('.s-foot .btn.good').click();
      continue;
    }
    await page.evaluate((s) => { window.__say = s; }, k === 1 ? 'algo distinto del todo' : l.t);
    await page.locator('.s-foot .mic').click();
    if (k === 1) {
      await page.locator('.heard.retry').waitFor({ timeout: 4000 }).catch(async () => { errors.push('role-play: no retry after a wrong line'); await shot('c-fail'); console.log('STATE:', await page.locator('.s-body').innerText(), '| FOOT:', await page.locator('.s-foot').innerHTML(), '| recStarts', await page.evaluate(() => window.__recStarts)); });
      await page.evaluate((s) => { window.__say = s; }, l.t);
      await page.locator('.s-foot .mic').click();
    }
  }
  await page.waitForFunction(() => /\d/.test(document.querySelector('.heard')?.textContent || ''), null, { timeout: 15000 }).catch(() => errors.push('role-play never finished'));
  const done = await page.locator('.heard').innerText();
  console.log('role-play end:', done);
  if (await page.locator('.story-row.bad').count()) errors.push('role-play: a right line was marked wrong');
  await shot('c3-roleplay-done');

  // 4. Conversation lines as speaking steps (they once crashed the session): a speaking drill with
  //    every released line due draws the microphone for each.
  await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const st = JSON.parse(localStorage.getItem('daber.v1'));
    const now = Date.now();
    for (const id of Object.keys(st.courses.es.cards)) st.courses.es.cards[id].due = now + 20 * 864e5;
    for (const u of COURSES.es.units.slice(0, 6)) {
      st.courses.es.stories = st.courses.es.stories || {};
      st.courses.es.stories[u.id] = { ts: now - 9e8, ok: 3, n: 3 };
      for (const it of u.transfer) { st.courses.es.intro[it.id] = now - 9e8; st.courses.es.cards[it.id + '|p'] = { s: 2, d: 5, due: now - 3600e3, last: now - 20 * 864e5, reps: 3, lapses: 0 }; }
    }
    localStorage.setItem('daber.v1', JSON.stringify(st));
  });
  await page.reload();
  await page.goto(base + '#/');
  await page.goto(base + '#/session?mode=speak');
  let lineSteps = 0;
  for (let i = 0; i < 25; i++) {
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.summary').count()) break;
    const isLine = await page.locator('.s-body .eyebrow').filter({ hasText: /conversation/ }).count();
    if (!(await page.locator('.mic').count())) { errors.push('speaking step without a microphone (step ' + i + ')'); break; }
    if (isLine) lineSteps++;
    await page.evaluate(() => { window.__say = 'xyz'; });
    await page.locator('.s-foot .btn').first().click();
    await page.locator('.fb').waitFor({ timeout: 5000 });
    const b = page.locator('.fb .btn.good'); if (await b.count()) await b.click(); else await page.locator('.fb .btn.primary').click();
  }
  console.log('conversation lines spoken:', lineSteps);
  if (!lineSteps) errors.push('no conversation line came up in the speaking drill');

  await browser.close();
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'speech OK');
  process.exitCode = errors.length ? 1 : 0;
})();
