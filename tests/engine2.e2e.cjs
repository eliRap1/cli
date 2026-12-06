// Browser check of the engine's round-2 steps (W1-E, ROADMAP B2, B3, B8, B9, B10, B12), with a fake
// recogniser and voice: the contrast card before a leech (English and Hebrew), a receptive item heard and
// recalled, the spoken retry that names the slip, the last miss and the latency kept per card, the feminine
// Hebrew prompt, the words lane; then a transformation drill (written and said), a message to answer,
// Quick questions with the learner's own name, an own sentence marked as such, and the grader's one line
// under the verdict (why a wrong answer is wrong, a note on a right one); and the review fixes: the contrast
// card after a real mistake, a heard question and a gap, a number drill typed unchanged, a drill said
// unchanged, and Enter in the message box.
//   BASE=http://localhost:8093/ node tests/engine2.e2e.cjs [screenshot-folder]
const { chromium } = require('playwright');
const OUT = process.argv[2] || null;
const base = process.env.BASE || 'http://localhost:8093/';
const errors = [];
const DAY = 86400000;

const fakes = () => {
  window.__spoken = [];
  class Utt { constructor(text) { this.text = text; } }
  window.SpeechSynthesisUtterance = Utt;
  const voices = ['es-ES', 'de-DE', 'ru-RU', 'fr-FR', 'it-IT', 'pt-BR'].map((lang, i) => ({ name: 'V' + i, lang, localService: true, default: false, voiceURI: 'v' + i }));
  const synth = {
    cur: null, tm: 0, getVoices: () => voices,
    cancel() { const u = this.cur; this.cur = null; clearTimeout(this.tm); if (u) u.onend && u.onend(); },
    speak(u) { this.cur = u; window.__spoken.push(u.text); setTimeout(() => u.onstart && u.onstart(), 5); this.tm = setTimeout(() => { if (this.cur === u) { this.cur = null; u.onend && u.onend(); } }, 150); },
    addEventListener() {}, removeEventListener() {}, onvoiceschanged: null,
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  class Rec {
    start() {
      const say = window.__say;
      setTimeout(() => {
        if (say == null) { this.onerror && this.onerror({ error: 'no-speech' }); return; }
        const a = [{ transcript: say }]; a.isFinal = false;
        this.onresult && this.onresult({ results: [a] });
        setTimeout(() => { const f = [{ transcript: say }]; f.isFinal = true; this.onresult && this.onresult({ results: [f] }); this.onend && this.onend(); }, 60);
      }, 100);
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
  const shot = (n) => (OUT ? page.screenshot({ path: `${OUT}/${n}.png`, animations: 'disabled' }) : null);
  await page.goto(base);

  // A saved state: one course, the given cards, everything else as a returning learner has it. (An open
  // session saves itself when the page goes: leave it first, so it does not overwrite the new state.)
  const setup = async (opts) => { await page.goto('about:blank'); await page.goto(base); await page.locator('#app > *').first().waitFor(); return write(opts); };
  // ext: the course's package data (cs.ext); allDrills: every transformation drill already met, none due.
  // fresh: a unit whose drills (unless allDrills) and message are new today, every other unit's drills met and
  // messages answered, none due (the early units have both since they were back-filled, and would otherwise come
  // first in teaching order).
  const write = (opts) => page.evaluate(async ({ DAY, course, ui, theme, me, cards = {}, miss, intro, profile, forget = [], ext = {}, allDrills = false, fresh = '' }) => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const c = COURSES[course];
    const now = Date.now();
    const cs = { started: now - 60 * DAY, profile: profile || { ...c.defaultProfile }, cards: {}, intro: {}, units: {}, sk: {}, ext, miss: miss || {} };
    // the first units are learned and nothing is due, except the cards given
    for (const u of c.units.slice(0, intro || 3)) {
      cs.units[u.id] = now - 50 * DAY;
      for (const it of u.items) {
        cs.intro[it.id] = now - 50 * DAY;
        for (const ty of it.k === 'r' || it.k === 'l' ? ['c'] : ['c', 'p']) cs.cards[`${it.id}|${ty}`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 20 * DAY, reps: 5, lapses: 0 };
      }
      cs.stories = { ...(cs.stories || {}), [u.id]: { ts: now - 40 * DAY, ok: 3, n: 3 } };
    }
    if (allDrills || fresh) for (const it of c.drillItems) {
      if (!allDrills && it.id.split(':')[0] === fresh) continue;
      cs.intro[it.id] = now - 50 * DAY; cs.cards[`${it.id}|p`] = { s: 40, d: 5, due: now + 20 * DAY, last: now - 20 * DAY, reps: 5, lapses: 0 };
    }
    if (fresh) {
      const box = (cs.ext.reply ||= {});
      box.cards ||= {};
      if (!Number.isFinite(box.last)) box.last = now - 10 * DAY;
      for (const u of c.units) if (u.reply && u.id !== fresh) box.cards[u.id] ||= { s: 20, d: 5, due: now + 20 * DAY, last: now - 10 * DAY, reps: 2, lapses: 0 };
    }
    // (items not met yet: the answers of a heard question, so it is recalled rather than answered)
    for (const id of forget) { delete cs.intro[id]; delete cs.cards[id + '|c']; delete cs.cards[id + '|p']; }
    for (const [id, k] of Object.entries(cards)) { cs.cards[id] = { s: 5, d: 5, due: now - 3600e3, last: now - 6 * DAY, reps: 6, lapses: 0, ...k }; cs.intro[id.slice(0, -2)] = now - 50 * DAY; }
    const st = { v: 1, ui, onboarded: true, course, settings: { minutes: 10, theme, audio: true, mic: true }, courses: { [course]: cs }, days: {}, log: [], milestones: {}, plan: null, backupAt: now, ext: me ? { me } : {} };
    localStorage.setItem('daber.v1', JSON.stringify(st));
  }, { DAY, ui: 'en', theme: 'light', ...opts });
  const open = async (route) => {
    await page.reload();
    await page.locator('#app > *').first().waitFor();
    await page.evaluate((r) => { location.hash = '#/' + r; }, route);
    await page.locator('.s-body > *').first().waitFor();
  };
  const saved = (course) => page.evaluate((c) => JSON.parse(localStorage.getItem('daber.v1')).courses[c], course);

  // 1. The contrast card before a leech: last answer against the right one, the rule, "my answer was right".
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    await setup({ course: 'es', ui, theme, cards: { 'es02:me_llamo|p': { lapses: 4 } }, miss: { 'es02:me_llamo|p': { input: 'Me llamo Noa', ts: Date.now() - DAY, ex: 'produce' } } });
    await open('session');
    if (!(await page.locator('.card.contrast').count())) { errors.push(`${ui}: no contrast card before the leech`); await shot('c-fail-' + ui); continue; }
    const text = await page.locator('.card.contrast').innerText();
    if (!/Noa/.test(text) || !/Dani/.test(text)) errors.push(`${ui}: the contrast card lacks the last answer or the right one: ${text}`);
    if (!(await page.locator('.ct-yours .miss').count())) errors.push(`${ui}: the wrong word is not marked`);
    if (!(await page.locator('.ct-rule').count())) errors.push(`${ui}: no rule line`);
    if (!(await page.getByRole('button', { name: ui === 'he' ? 'התשובה שלי הייתה נכונה' : 'My answer was right' }).count())) errors.push(`${ui}: only the name differs, but "my answer was right" is missing`);
    const dir = await page.evaluate(() => document.documentElement.dir);
    if (dir !== (ui === 'he' ? 'rtl' : 'ltr')) errors.push(`${ui}: page direction ${dir}`);
    const ltr = await page.locator('.ct-answer').getAttribute('dir');
    if (ltr !== 'ltr') errors.push(`${ui}: the answer is not isolated left-to-right`);
    await shot(`c1-contrast-${ui}-${theme}`);
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.card.contrast').count()) errors.push(`${ui}: the contrast card stayed`);
    const cs = await saved('es');
    if (!cs.miss['es02:me_llamo|p'].c) errors.push(`${ui}: the miss is not marked as contrasted`);
  }
  // "My answer was right": the lapse is given back, the miss forgotten.
  await setup({ course: 'es', cards: { 'es02:me_llamo|p': { lapses: 4 } }, miss: { 'es02:me_llamo|p': { input: 'Me llamo Noa', ts: Date.now() - DAY, ex: 'produce' } } });
  await open('session');
  await page.getByRole('button', { name: 'My answer was right' }).click();
  await page.locator('.s-body > *').first().waitFor();
  {
    const cs = await saved('es');
    if (cs.miss?.['es02:me_llamo|p'] || cs.cards['es02:me_llamo|p'].lapses !== 3) errors.push('"my answer was right" did not forgive the lapse: ' + JSON.stringify(cs.cards['es02:me_llamo|p']));
  }

  // 2. What people say to you: heard (no text), recalled, then compared.
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    const found0 = await page.evaluate(async () => {
      const { COURSES } = await (await import('./js/courses.js')).loadAll();
      for (const c of Object.values(COURSES)) {
        if (c.script) continue;
        const it = c.items.find((i) => i.k === 'r');
        if (it) return { course: c.id, id: it.id, unit: c.units.findIndex((u) => u.id === it.unit), forget: (c.replies[it.id] || []).map((r) => r.id).filter(Boolean) };
      }
      return null;
    });
    if (!found0) { console.log('no receptive item in the course data yet: listen-recall not checked in the browser'); break; }
    const { id, course: rc } = found0;
    await setup({ course: rc, ui, theme, intro: found0.unit + 1, forget: found0.forget, cards: { [id + '|c']: { reps: 3, s: 4 } } });
    await open('session?mode=listen');
    let found = false;
    for (let i = 0; i < 25 && !found; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.summary').count()) break;
      if (await page.locator('.listen-recall').count()) {
        found = true;
        if (await page.locator('.listen-recall .big-tl').count()) errors.push('listen-recall shows the text before the answer');
        await shot(`c2-listen-recall-${ui}-${theme}`);
        await page.getByRole('button', { name: ui === 'he' ? 'הצגת התשובה' : 'Show answer' }).click();
        await page.locator('.fb.neutral').waitFor();
        const fb = await page.locator('.fb').innerText();
        if (!(ui === 'he' ? /הבנתם/ : /Did you understand it/).test(fb)) errors.push(`${ui}: listen-recall answer sheet title: ${fb.slice(0, 80)}`);
        await shot(`c3-listen-recall-answer-${ui}-${theme}`);
        await page.locator('.fb .btn.good').click();
        const cs = await saved(rc);
        if (!(cs.cards[id + '|c'].reps >= 4)) errors.push('listen-recall was not graded');
        if (cs.cards[id + '|p']) errors.push('a receptive item got a production card');
        break;
      }
      // anything else: answer and go on
      if (await page.locator('.choices').count()) await page.locator('.choice').first().click();
      else if (await page.locator('input.answer').count()) { await page.locator('input.answer').fill('x'); await page.locator('.s-foot .btn.primary').last().click(); }
      else { await page.locator('.s-foot .btn').last().click(); }
      await page.locator('.fb').waitFor();
      const good = page.locator('.fb .btn.good');
      if (await good.count()) await good.click(); else await page.locator('.fb .btn.primary').click();
    }
    if (!found) errors.push(`${ui}: the receptive item was not heard and recalled`);
  }

  // 3. Speaking: a close first try names the contrast; a right first answer keeps its latency; a wrong one its input.
  // (s 15: below SOLID, so it is asked as a sentence to say — a solid card of an item with rejoinders, as es03's
  // statements now have, may come as answer-it instead)
  await setup({ course: 'es', cards: { 'es03:estoy_cansada|p': { s: 15, reps: 6, last: Date.now() - 30 * DAY } }, intro: 4 });
  await open('session?mode=speak');
  {
    let done = false;
    // (the early units now bring drills and questions with answers too: more speaking steps come first)
    for (let i = 0; i < 40 && !done; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.summary').count()) break;
      const prompt = await page.locator('.prompt').innerText().catch(() => '');
      if (!(await page.locator('.mic').count())) { await page.locator('.s-foot .btn').first().click(); await page.locator('.fb .btn.good').click(); continue; }
      if (/woman speaking/.test(prompt)) {
        await page.evaluate(() => { window.__say = 'Soy cansada'; });
        await page.locator('.mic').click();
        await page.locator('.heard.retry').waitFor({ timeout: 4000 }).catch(() => {});
        const msg = await page.locator('.heard').innerText();
        if (!/ser \/ estar/.test(msg)) errors.push('the retry does not name the ser / estar contrast: ' + msg);
        await shot('c4-retry-contrast');
        await page.evaluate(() => { window.__say = 'Estoy cansada'; });
        await page.locator('.mic').click();
        await page.locator('.fb.ok').waitFor({ timeout: 4000 }).catch(() => errors.push('the second try was not marked right'));
        await page.locator('.fb .btn.primary').click();
        done = true;
      } else {
        // another sentence: say it right at once (its latency is kept)
        // (a grammar drill shows its cue and the sentence to change: the changed sentence is its target)
        const t = await page.evaluate(async (p) => {
          const { COURSES } = await (await import('./js/courses.js')).loadAll();
          const body = document.querySelector('.s-body')?.innerText || '';
          // (answer-it: the question was heard; any of its listed replies is right)
          if (/Answer in Spanish/.test(p)) {
            const heard = window.__spoken[window.__spoken.length - 1] || '';
            const q = COURSES.es.items.find((i) => i.t === heard);
            const r = q && (COURSES.es.replies[q.id] || [])[0];
            if (r) return r.t;
          }
          const drill = COURSES.es.drillItems.filter((d) => body.includes(d.from)).sort((a, b) => b.from.length - a.from.length)[0];
          if (drill) return drill.t;
          return COURSES.es.items.filter((i) => p.includes(i.en)).sort((a, b) => b.en.length - a.en.length)[0]?.t || 'hola';
        }, prompt);
        await page.evaluate((s) => { window.__say = s; }, t);
        await page.locator('.mic').click();
        await page.locator('.fb').waitFor();
        await page.locator('.fb .btn.primary').click();
      }
    }
    if (!done) errors.push('the speaking check never came');
    const cs = await saved('es');
    const c = cs.cards['es03:estoy_cansada|p'];
    if (!(c.reps === 7)) errors.push('the retried card was not graded once');
  }
  // a wrong typed answer is kept as the card's last miss; a right one keeps its latency
  await setup({ course: 'es', cards: { 'es01:hola|p': { s: 3 }, 'es01:adios|p': { s: 3 } }, intro: 2 });
  await open('session?mode=write');
  for (let i = 0; i < 6; i++) {
    await page.locator('.s-body > *').first().waitFor();
    if (await page.locator('.summary').count() || !(await page.locator('input.answer').count())) break;
    const meaningText = await page.locator('.prompt').innerText();
    const right = /Hello/i.test(meaningText);
    await page.locator('input.answer').pressSequentially(right ? 'Hola' : 'Zapato', { delay: 20 });
    await page.locator('.s-foot .btn.primary').last().click();
    await page.locator('.fb').waitFor();
    await page.locator('.fb .btn.primary').click();
  }
  {
    const cs = await saved('es');
    if (!cs.miss || cs.miss['es01:adios|p']?.input !== 'Zapato') errors.push('the wrong answer was not kept: ' + JSON.stringify(cs.miss));
    if (!(cs.ext?.lat?.['es01:hola|p'] > 0)) errors.push('no latency kept for a right answer: ' + JSON.stringify(cs.ext));
  }

  // 4. About me, gender f, Hebrew: the feminine prompt, and her own sentence (not the man's) to say.
  {
    const item = await page.evaluate(async () => { const { COURSES } = await (await import('./js/courses.js')).loadAll(); const it = COURSES.pt.items.find((i) => i.hf && i.k !== 'r'); return it ? { id: it.id, hf: it.hf } : null; });
    if (item) {
      await setup({ course: 'pt', ui: 'he', me: { gender: 'f' }, intro: 12, cards: { [item.id + '|p']: { s: 3 } } });
      await open('session?mode=write');
      let seen = false;
      for (let i = 0; i < 12 && !seen; i++) {
        await page.locator('.s-body > *').first().waitFor();
        if (await page.locator('.summary').count()) break;
        const prompt = await page.locator('.prompt').innerText().catch(() => '');
        if (prompt.includes(item.hf)) { seen = true; await shot('c5-feminine-prompt'); break; }
        if (await page.locator('input.answer').count()) { await page.locator('input.answer').fill('x'); await page.locator('.s-foot .btn.primary').last().click(); }
        else await page.locator('.s-foot .btn').last().click();
        await page.locator('.fb').waitFor();
        const good = page.locator('.fb .btn.good');
        if (await good.count()) await good.click(); else await page.locator('.fb .btn.primary').click();
      }
      if (!seen) errors.push('the feminine Hebrew prompt was not shown: ' + item.hf);
    }
  }

  // 5. The words lane: once the first checkpoint's units are finished (js/engine.js WORDS_FROM_UNITS) its next word
  // — the course's own, data/es-words.js — is met inside its known sentence after the unit items, and kept as a word
  // of its own. (Before then, none: the units of the first weeks keep their time.)
  for (const ui of ['en', 'he']) {
    const units = await page.evaluate(async () => (await import('./js/engine.js')).WORDS_FROM_UNITS);
    await setup({ course: 'es', ui, theme: ui === 'he' ? 'dark' : 'light', intro: units });
    await page.reload();
    await page.locator('#app > *').first().waitFor();
    const word = await page.evaluate(async () => {
      const { COURSES } = await (await import('./js/courses.js')).loadAll();
      const { nextWords, laneOpen } = await import('./js/engine.js');
      const cs = JSON.parse(localStorage.getItem('daber.v1')).courses.es;
      const shut = { ...cs, intro: Object.fromEntries(Object.entries(cs.intro).slice(0, 20)) };
      const w = nextWords(COURSES.es, cs, 1)[0];
      return w && { id: w.id, t: w.t, en: w.en, he: w.he, open: laneOpen(COURSES.es, cs), shut: nextWords(COURSES.es, shut, 1).length };
    });
    if (!word || !word.open) { errors.push(`${ui}: no words-lane word for a learner past the first checkpoint`); continue; }
    if (word.shut) errors.push(`${ui}: a words-lane word before the lane opens`);
    await page.evaluate(() => { location.hash = '#/session'; });
    // (new items come three at a time, each group practised before the next: with answers that are wrong, as
    // here, the word after the unit's items is some sixty steps in — js/engine.js INTRO_GROUP)
    let met = false;
    for (let i = 0; i < 120 && !met; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.summary').count()) break;
      if (await page.locator('.card.intro .word-frame').count()) {
        met = true;
        const txt = await page.locator('.card.intro').innerText();
        if (!txt.includes(word.t) || !txt.includes(ui === 'he' ? word.he : word.en)) errors.push(`${ui}: the word intro lacks the word or its meaning (${word.t}): ${txt}`);
        if (await page.locator('.card.pattern').count()) errors.push('a word came with an explanation card');
        await shot(`c6-word-intro-${ui}`);
        await page.locator('.s-foot .btn.primary').click();
        break;
      }
      if (await page.locator('.card.pattern, .card.intro').count()) { await page.locator('.s-foot .btn.primary').click(); continue; }
      if (await page.locator('.choice:enabled').count()) await page.locator('.choice:enabled').first().click();
      else if (await page.locator('input.answer:enabled').count()) { await page.locator('input.answer').fill('x'); await page.locator('.s-foot .btn.primary').last().click(); }
      else if (await page.locator('.s-foot .btn:enabled').count()) await page.locator('.s-foot .btn:enabled').last().click();
      else { await page.waitForTimeout(300); continue; }
      // (a step of another package — a story, a text to hear — has no answer sheet: it just moves on)
      if (!(await page.locator('.fb').waitFor({ timeout: 1500 }).then(() => true, () => false))) continue;
      const good = page.locator('.fb .btn.good');
      if (await good.count()) await good.click(); else await page.locator('.fb .btn.primary').click();
    }
    if (!met) { errors.push(`${ui}: the words-lane word was never met`); continue; }
    await page.locator('.s-body > *').first().waitFor();
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem('daber.v1')));
    const k = Object.keys(st.days)[0];
    if (!st.courses.es.cards[`${word.id}|c`] || st.courses.es.cards[`${word.id}|p`]) errors.push('the word did not get exactly one comprehension card');
    if (st.days[k]?.wordsBy?.es !== 1) errors.push('the word was not counted as a word: ' + JSON.stringify(st.days[k]));
  }

  // ════ Pass 2 ════════════════════════════════════════════════════════════════════════════════════════
  const flat = (x) => String(x || '').replace(/[\s  ]+/g, ' ').trim();
  const overflowNow = (label) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1).then((o) => { if (o) errors.push(`${label}: horizontal overflow`); });
  // Answers whatever comes until `until` is on screen (a pattern, an intro, an exercise of another kind).
  const reach = async (until, max = 30) => {
    for (let i = 0; i < max; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator(until).count()) return true;
      if (await page.locator('.summary').count()) return false;
      if (await page.locator('.card.pattern, .card.intro, .card.contrast').count()) { await page.locator('.s-foot .btn.primary').click(); continue; }
      if (await page.locator('.choice:enabled').count()) await page.locator('.choice:enabled').first().click();
      else if (await page.locator('input.answer:enabled').count()) { await page.locator('input.answer').fill('x'); await page.locator('.s-foot .btn.primary').last().click(); }
      else if (await page.locator('.s-foot .btn:enabled').count()) await page.locator('.s-foot .btn:enabled').last().click();
      if (!(await page.locator('.fb').waitFor({ timeout: 1500 }).then(() => true, () => false))) continue;
      const good = page.locator('.fb .btn.good');
      if (await good.count()) await good.click(); else await page.locator('.fb .btn.primary').click();
    }
    return false;
  };

  // 6. A transformation drill (B12), written: the sentence to start from and what to change; an answer that
  // changed nothing is told so, the unit's pattern is one tap away; a right one is graded.
  const fr = await page.evaluate(async () => {
    const { COURSES } = await (await import('./js/courses.js')).loadAll();
    const c = COURSES.fr;
    return { n9: c.units.findIndex((u) => u.id === 'fr09') + 1, all: c.units.length, drills: c.unitById.fr09.drillItems.map((d) => ({ id: d.id, from: d.from, t: d.t, cue: d.cue })), reply: c.unitById.fr09.reply };
  });
  const drillOnScreen = async () => { const from = flat(await page.locator('.drill-from').innerText()); return fr.drills.find((x) => from.includes(flat(x.from))); };
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    // (a learner who speaks well: drills are written; no message to answer today)
    await setup({ course: 'fr', ui, theme, intro: fr.n9, fresh: 'fr09', profile: { listen: 0, read: 0, speak: 2, write: 0 }, ext: { reply: { cards: {}, last: Date.now() } } });
    await open('session');
    if (!(await page.locator('.drill').count())) { errors.push(`${ui}: the day does not start with the released drills`); await shot('d-fail-' + ui); continue; }
    const d = await drillOnScreen();
    if (!d) { errors.push(`${ui}: a drill that is not fr09's: ${await page.locator('.drill').innerText()}`); continue; }
    if (!flat(await page.locator('.drill-cue').innerText()).includes(flat(d.cue[ui]))) errors.push(`${ui}: the cue is not in the interface language`);
    // (innerText follows the eyebrow's capitals)
    if (!(ui === 'he' ? /תרגול הכלל/ : /pattern practice/i).test(await page.locator('.s-body .eyebrow').first().innerText())) errors.push(`${ui}: no drill eyebrow`);
    if (await page.locator('.drill-from .tl').getAttribute('dir') !== 'ltr') errors.push(`${ui}: the sentence is not isolated left-to-right`);
    await shot(`d1-drill-${ui}-${theme}`);
    await page.locator('input.answer').fill(d.from);
    await page.locator('.s-foot .btn.primary').last().click();
    await page.locator('.fb.bad').waitFor({ timeout: 4000 }).catch(() => errors.push(`${ui}: an unchanged sentence was not marked wrong`));
    const fb = await page.locator('.fb').innerText();
    if (!(ui === 'he' ? /זה המשפט שהתחלתם ממנו/ : /That is the sentence you started from/).test(fb)) errors.push(`${ui}: no word on the unchanged sentence: ${fb.slice(0, 200)}`);
    if (!flat(fb).includes(flat(d.from)) || !flat(fb).includes(flat(d.t))) errors.push(`${ui}: the sheet lacks the sentence started from or the answer`);
    const ruleBtn = page.locator('.fb .btn.link', { hasText: ui === 'he' ? 'הצגת הכלל' : 'Show the rule' });
    if (!(await ruleBtn.count())) errors.push(`${ui}: the pattern is not one tap away after a missed drill`);
    else {
      await ruleBtn.click();
      if (!(await page.locator('.fb-rule:not([hidden])').count())) errors.push(`${ui}: the rule did not open`);
    }
    await shot(`d2-drill-miss-${ui}-${theme}`);
    await overflowNow(`drill ${ui}`);
    await page.locator('.fb .btn.primary').click();
    await page.locator('.s-body > *').first().waitFor();
    const d2 = (await page.locator('.drill').count()) ? await drillOnScreen() : null;
    if (!d2) errors.push(`${ui}: the second drill did not follow`);
    else {
      await page.locator('input.answer').fill(d2.t);
      await page.locator('.s-foot .btn.primary').last().click();
      await page.locator('.fb.ok, .fb.warn').waitFor({ timeout: 4000 }).catch(() => errors.push(`${ui}: the right drill answer was not accepted`));
      await page.locator('.fb .btn.primary').click();
    }
    const cs = await saved('fr');
    if (!(cs.cards[d.id + '|p']?.reps === 1) || cs.miss?.[d.id + '|p']?.input !== d.from) errors.push(`${ui}: the missed drill was not graded and kept: ${JSON.stringify([cs.cards[d.id + '|p'], cs.miss?.[d.id + '|p']])}`);
    if (d2 && !(cs.cards[d2.id + '|p']?.reps === 1 && cs.cards[d2.id + '|p'].due > Date.now())) errors.push(`${ui}: the right drill was not graded`);
  }
  // …and said: a learner who writes well gets the drill to say
  await setup({ course: 'fr', intro: fr.n9, fresh: 'fr09', profile: { listen: 0, read: 0, speak: 0, write: 2 }, ext: { reply: { cards: {}, last: Date.now() } } });
  await open('session');
  if (!(await page.locator('.drill .mic, .drill ~ * .mic').count()) && !(await page.locator('.mic').count())) errors.push('a drill for a learner who writes well is not said');
  else {
    const d = await drillOnScreen();
    await page.evaluate((x) => { window.__say = x; }, d.t.replace(/[?!.]/g, ''));
    await page.locator('.mic').click();
    await page.locator('.fb.ok').waitFor({ timeout: 4000 }).catch(() => errors.push('the spoken drill was not accepted'));
    await shot('d3-drill-spoken');
    await page.locator('.fb .btn.primary').click();
    const cs = await saved('fr');
    if (!(cs.cards[d.id + '|p']?.reps === 1)) errors.push('the spoken drill was not graded');
  }

  // 7. A message to answer in writing (B10): heard and shown, its meaning one tap away, the task in the
  // interface language; then the models and the learner's own comparison, which reschedules it.
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    await setup({ course: 'fr', ui, theme, intro: fr.all, allDrills: true, fresh: 'fr09' });
    await open('session');
    if (!(await reach('.card.reply', 10))) { errors.push(`${ui}: no message to answer`); await shot('r-fail-' + ui); continue; }
    const card = await page.locator('.card.reply').innerText();
    if (!flat(card).includes(flat(fr.reply.from.t)) || !flat(card).includes(flat(fr.reply.task[ui]))) errors.push(`${ui}: the message or the task is missing: ${card.slice(0, 200)}`);
    if (!(await page.locator('.rp-meaning[hidden]').count())) errors.push(`${ui}: the meaning is shown before it is asked for`);
    await page.locator('.rp-msg .btn.link').click();
    if (!flat(await page.locator('.rp-meaning').innerText()).includes(flat(fr.reply.from[ui]))) errors.push(`${ui}: the meaning is not in the interface language`);
    const attrs = await page.locator('textarea.rp-input').evaluate((el) => [el.lang, el.dir, el.getAttribute('spellcheck'), el.getAttribute('autocorrect')]);
    if (!/^fr\b/.test(attrs[0]) || attrs.slice(1).join() !== 'ltr,false,off') errors.push(`${ui}: the answer box: ${attrs}`);
    if (!(await page.locator('.s-foot .keys').count()) && !(await page.locator('.keys').count())) errors.push(`${ui}: no accent keys for the answer`);
    await page.locator('textarea.rp-input').fill('Une galette ? Je ne connais pas ce mot.');
    await shot(`r1-reply-${ui}-${theme}`);
    await overflowNow(`reply ${ui}`);
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.fb.neutral').waitFor({ timeout: 4000 }).catch(() => errors.push(`${ui}: no comparison sheet`));
    const fb = await page.locator('.fb').innerText();
    if (!fr.reply.models.every((m) => flat(fb).includes(flat(m.t)))) errors.push(`${ui}: the models are missing: ${fb.slice(0, 300)}`);
    if (!(ui === 'he' ? /כתבתם/ : /you wrote/i).test(fb)) errors.push(`${ui}: the answer written is not shown`);
    await shot(`r2-reply-compare-${ui}-${theme}`);
    await page.locator('.fb .btn.good').click();
    await page.locator('.s-body > *').first().waitFor();
    const cs = await saved('fr');
    const rc = cs.ext?.reply?.cards?.fr09;
    if (!(rc && rc.reps === 1 && rc.due >= Date.now() + 2 * DAY && cs.ext.reply.last > Date.now() - 60000)) errors.push(`${ui}: the message was not rescheduled: ${JSON.stringify(cs.ext?.reply)}`);
  }
  // nothing written: the models, and only "Continue"
  await setup({ course: 'fr', intro: fr.all, allDrills: true, fresh: 'fr09' });
  await open('session');
  if (await reach('.card.reply', 10)) {
    await page.locator('.s-foot .btn.primary').click();
    await page.locator('.fb.neutral').waitFor();
    if (await page.locator('.fb .btn.good').count()) errors.push('an empty answer can be rated as fitting');
    await page.locator('.fb .btn.primary').click();
    const cs = await saved('fr');
    if (!(cs.ext?.reply?.cards?.fr09?.reps === 1)) errors.push('the empty answer did not count');
  } else errors.push('no message to answer (empty answer)');

  // 8. Quick questions (#/session?mode=qa, B2): every step is a heard question answered; the learner's own
  // name in "You could answer" (B9).
  await setup({ course: 'es', intro: 3, me: { name: 'Noa' }, cards: { 'es02:como_te_llamas|c': { s: 2, reps: 4, due: Date.now() + 5 * DAY } } });
  await open('session?mode=qa');
  {
    const replies = await page.evaluate(async () => { const { COURSES } = await (await import('./js/courses.js')).loadAll(); return Object.fromEntries(Object.entries(COURSES.es.replies).map(([q, l]) => [COURSES.es.byId[q].t, l.map((r) => r.t)])); });
    let n = 0, named = false;
    for (let i = 0; i < 14; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.summary').count()) break;
      if (!(await page.locator('.answer-q').count())) { errors.push('Quick questions: a step that is not a heard question: ' + (await page.locator('.s-body').innerText()).slice(0, 80)); break; }
      n++;
      const q = flat(await page.locator('.answer-q .big-tl').textContent());
      if (/llamas/.test(q) && !named) {
        // an answer of the learner's own (real words, not listed): compared with what could be answered
        await page.evaluate(() => { window.__say = 'Hola'; });
        await page.locator('.mic').click();
        await page.locator('.fb').waitFor();
        const fb = await page.locator('.fb').innerText();
        if (!/Me llamo Noa/.test(fb) || /Dani/.test(fb) || !/My name is Noa/.test(fb)) errors.push('"You could answer" does not use the learner\'s name: ' + fb.slice(0, 300));
        named = true;
        await shot('q1-quick-name');
      } else {
        await page.evaluate((x) => { window.__say = x; }, (replies[q] || ['Hola'])[0].replace(/[¿?¡!.]/g, ''));
        await page.locator('.mic').click();
        await page.locator('.fb').waitFor();
      }
      const good = page.locator('.fb .btn.good');
      if (await good.count()) await good.click(); else await page.locator('.fb .btn.primary').click();
    }
    if (n < 2) errors.push(`Quick questions: ${n} questions`);
    if (!named) errors.push('Quick questions: the question about the name never came');
    const cs = await saved('es');
    if (!(cs.cards['es02:como_te_llamas|c'].reps === 5)) errors.push('Quick questions: a question that was not due was not reviewed');
  }

  // 9. An own sentence (B8): added through the contract, asked like any item, marked "yours, not checked".
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    await setup({ course: 'es', ui, theme, intro: 3, profile: { listen: 0, read: 0, speak: 2, write: 0 } });
    await page.reload();
    await page.locator('#app > *').first().waitFor();
    const id = await page.evaluate(async () => {
      const { addOwnItem } = await import('./js/engine.js');
      const it = addOwnItem('es', { t: 'Necesito un médico.', en: 'I need a doctor.', he: 'אני צריך/ה רופא.', from: 'kit' });
      // (due tomorrow: brought forward, so today's session asks it)
      const st = JSON.parse(localStorage.getItem('daber.v1'));
      for (const ty of ['c', 'p']) st.courses.es.cards[`${it.id}|${ty}`].due = Date.now() - 1000;
      localStorage.setItem('daber.v1', JSON.stringify(st));
      return it.id;
    });
    if (!/^es-own:[a-z0-9_]+$/.test(id || '')) { errors.push('addOwnItem did not return an own item: ' + id); continue; }
    await open('session');
    if (!(await reach('.own-tag', 6))) { errors.push(`${ui}: the own sentence is not marked`); await shot('o-fail-' + ui); continue; }
    if (!(ui === 'he' ? /שלכם, לא נבדק/ : /Yours, not checked/).test(await page.locator('.own-tag').innerText())) errors.push(`${ui}: the own-sentence label`);
    await shot(`o1-own-${ui}-${theme}`);
    if (await page.locator('input.answer').count()) {
      await page.locator('input.answer').fill('Necesito un médico.');
      await page.locator('.s-foot .btn.primary').last().click();
    } else if (await page.locator('.choice').count()) await page.locator('.choice').first().click();
    else await page.locator('.s-foot .btn').last().click();
    await page.locator('.fb').waitFor();
    if (!(await page.locator('.fb .own-note').count())) errors.push(`${ui}: the answer sheet does not say nobody checked it`);
    await shot(`o2-own-answer-${ui}-${theme}`);
    const cs = await saved('es');
    if (!(cs.ext?.own?.items?.[0]?.t === 'Necesito un médico.' && cs.ext.own.items[0].from === 'kit')) errors.push('the own sentence was not saved: ' + JSON.stringify(cs.ext?.own));
  }

  // 10. The grader's one line under the verdict: why a wrong answer is wrong (a sound the language tells
  // apart), and a note on a right one (a polite word added). English / light and Hebrew / dark.
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    await setup({ course: 'it', ui, theme, intro: 4, profile: { listen: 0, read: 0, speak: 2, write: 0 }, cards: { 'it04:vorrei_un_caffe|p': { s: 3 } } });
    await open('session?mode=write');
    let seen = false;
    for (let i = 0; i < 8 && !seen; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.summary').count() || !(await page.locator('input.answer').count())) break;
      const prompt = await page.locator('.prompt').innerText();
      const mine = ui === 'he' ? /קפה/.test(prompt) : /I'd like a coffee/.test(prompt);
      await page.locator('input.answer').fill(mine ? 'Vorei un caffè.' : 'x');
      await page.locator('.s-foot .btn.primary').last().click();
      await page.locator('.fb').waitFor();
      if (mine) {
        seen = true;
        const why = await page.locator('.fb-grader').innerText().catch(() => '');
        if (!(ui === 'he' ? /עיצור כפול/ : /double consonant/).test(why)) errors.push(`${ui}: no line on why vorei is wrong: ${why}`);
        if (!(await page.locator('.fb-grader .tl, .fb-grader b, .fb-grader bdi').count())) errors.push(`${ui}: the Italian in the line is not marked as Italian`);
        await shot(`g1-why-${ui}-${theme}`);
      }
      await page.locator('.fb .btn.primary').click();
    }
    if (!seen) errors.push(`${ui}: the Italian sound-slip check never came`);
    await setup({ course: 'es', ui, theme, intro: 3, profile: { listen: 0, read: 0, speak: 2, write: 0 }, cards: { 'es02:mas_despacio|p': { s: 3 } } });
    await open('session?mode=write');
    seen = false;
    for (let i = 0; i < 8 && !seen; i++) {
      await page.locator('.s-body > *').first().waitFor();
      if (await page.locator('.summary').count() || !(await page.locator('input.answer').count())) break;
      const prompt = await page.locator('.prompt').innerText();
      const mine = ui === 'he' ? /לאט/.test(prompt) : /slowly/i.test(prompt);
      await page.locator('input.answer').fill(mine ? 'Más despacio, por favor, gracias.' : 'x');
      await page.locator('.s-foot .btn.primary').last().click();
      await page.locator('.fb').waitFor();
      if (mine) {
        seen = true;
        if (!(await page.locator('.fb.ok').count())) errors.push(`${ui}: a polite word added made the answer wrong`);
        const note = await page.locator('.fb-note').innerText().catch(() => '');
        if (!/gracias/.test(note)) errors.push(`${ui}: no note on the polite word: ${note}`);
        await shot(`g2-note-${ui}-${theme}`);
      }
      await page.locator('.fb .btn.primary').click();
    }
    if (!seen) errors.push(`${ui}: the polite-word check never came`);
  }

  // ════ Review fixes ══════════════════════════════════════════════════════════════════════════════════
  // 11. The contrast card after a real mistake (Soy for Estoy): no "my answer was right", and nothing else in
  // the footer but "Got it" (a missing button was once written out as the text "null").
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    await setup({ course: 'es', ui, theme, intro: 4, cards: { 'es03:estoy_cansada|p': { lapses: 4 } }, miss: { 'es03:estoy_cansada|p': { input: 'Soy cansada', ts: Date.now() - DAY, ex: 'produce' } } });
    await open('session');
    if (!(await reach('.card.contrast', 6))) { errors.push(`${ui}: no contrast card after a real mistake`); await shot('x-fail-' + ui); continue; }
    const foot = await page.locator('.s-foot').innerText();
    if (/null/.test(foot)) errors.push(`${ui}: the contrast footer reads "null": ${foot}`);
    if (await page.locator('.s-foot .btn.link').count()) errors.push(`${ui}: "my answer was right" offered for a real mistake`);
    if ((await page.locator('.s-foot').evaluate((el) => [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).length)) > 0) errors.push(`${ui}: loose text in the contrast footer`);
    if (!/Soy/.test(await page.locator('.ct-yours').innerText()) || !/Estoy/.test(await page.locator('.ct-answer').innerText())) errors.push(`${ui}: the contrast does not compare Soy and Estoy`);
    await shot(`x1-contrast-mistake-${ui}-${theme}`);
    await overflowNow(`contrast ${ui}`);
  }
  // 12. After a heard question answered wrong: the question, and an answer that fits it — never the
  // question shown as the right answer. After a gap: the sentence with the word that was typed in it.
  for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
    await setup({ course: 'es', ui, theme, intro: 3, cards: { 'es02:como_te_llamas|c': { lapses: 5 } }, miss: { 'es02:como_te_llamas|c': { input: 'Tengo veinte años', ts: Date.now() - DAY, ex: 'answer-it' } } });
    await open('session');
    if (!(await reach('.card.contrast', 6))) { errors.push(`${ui}: no contrast card after a heard question`); continue; }
    const q = await page.locator('.ct-question').innerText().catch(() => '');
    const ans = await page.locator('.ct-answer').innerText();
    if (!/¿Cómo te llamas\?/.test(q) || !(ui === 'he' ? /השאלה/ : /the question/i).test(q)) errors.push(`${ui}: the question is not shown as the question: ${q}`);
    if (!/Me llamo/.test(ans) || /llamas/.test(ans)) errors.push(`${ui}: the answer compared is not one that fits: ${ans}`);
    if (!(ui === 'he' ? /אפשר לענות/ : /you could answer/i).test(await page.locator('.card.contrast').innerText())) errors.push(`${ui}: the answer row is not labelled as a possible answer`);
    await shot(`x2-contrast-answer-it-${ui}-${theme}`);
    await overflowNow(`contrast answer-it ${ui}`);
  }
  await setup({ course: 'es', intro: 3, cards: { 'es02:no_soy_de_aqui|p': { lapses: 4 } }, miss: { 'es02:no_soy_de_aqui|p': { input: 'estás', ts: Date.now() - DAY, ex: 'cloze', gap: 'soy' } } });
  await open('session');
  if (await reach('.card.contrast', 6)) {
    const yours = flat(await page.locator('.ct-yours').innerText());
    if (!/No estás de aquí/.test(yours)) errors.push('the gap contrast does not show the sentence with the word typed: ' + yours);
    if ((await page.locator('.ct-answer mark').count()) !== 1) errors.push('the gap contrast marks more than the gap word');
    await shot('x3-contrast-cloze');
  } else errors.push('no contrast card after a gap');

  // 13. A number drill: the digits typed again are the sentence started from — wrong, with that said.
  {
    const n10 = await page.evaluate(async () => { const { COURSES } = await (await import('./js/courses.js')).loadAll(); return COURSES.fr.units.findIndex((u) => u.id === 'fr10') + 1; });
    for (const [ui, theme] of [['en', 'light'], ['he', 'dark']]) {
      await setup({ course: 'fr', ui, theme, intro: n10, allDrills: true, profile: { listen: 0, read: 0, speak: 2, write: 0 }, ext: { reply: { cards: {}, last: Date.now() } }, cards: { 'fr10:d:age_32|p': { s: 6, lapses: 0 } } });
      await open('session');
      if (!(await reach('.drill', 12))) { errors.push(`${ui}: the number drill never came`); continue; }
      if (!/32/.test(await page.locator('.drill-from').innerText())) { errors.push(`${ui}: another drill came: ${await page.locator('.drill-from').innerText()}`); continue; }
      await page.locator('input.answer').fill("J'ai 32 ans.");
      await page.locator('.s-foot .btn.primary').last().click();
      await page.locator('.fb').waitFor();
      if (!(await page.locator('.fb.bad').count())) errors.push(`${ui}: the digits typed again were counted: ${(await page.locator('.fb').innerText()).slice(0, 120)}`);
      if (!(ui === 'he' ? /זה המשפט שהתחלתם ממנו/ : /That is the sentence you started from/).test(await page.locator('.fb').innerText())) errors.push(`${ui}: the sheet does not say the sentence is unchanged`);
      if (await page.locator('.fb .btn.link', { hasText: ui === 'he' ? 'התשובה שלי הייתה נכונה' : 'My answer was right' }).count()) errors.push(`${ui}: an unchanged drill can be overruled as right`);
      await shot(`x4-number-drill-${ui}-${theme}`);
      await page.locator('.fb .btn.primary').click();
      const cs = await saved('fr');
      if (!(cs.cards['fr10:d:age_32|p'].lapses === 1)) errors.push(`${ui}: the number drill was not counted as missed: ${JSON.stringify(cs.cards['fr10:d:age_32|p'])}`);
    }
  }

  // 14. A drill said unchanged: a free second try that says so, then the same line — not "You said: … =
  // its meaning", as for another known phrase.
  {
    const n9 = await page.evaluate(async () => { const { COURSES } = await (await import('./js/courses.js')).loadAll(); return COURSES.pt.units.findIndex((u) => u.id === 'pt09') + 1; });
    await setup({ course: 'pt', intro: n9, allDrills: true, profile: { listen: 0, read: 0, speak: 0, write: 2 }, ext: { reply: { cards: {}, last: Date.now() } }, cards: { 'pt09:d:pode_falar_devagar|p': { s: 6 } } });
    await open('session');
    if (!(await reach('.drill .mic, .drill ~ * .mic, .mic', 12)) || !(await page.locator('.drill').count())) errors.push('the spoken drill never came');
    else {
      await page.evaluate(() => { window.__say = 'Fala mais devagar, por favor'; });
      await page.locator('.mic').click();
      await page.locator('.heard.retry').waitFor({ timeout: 4000 }).catch(() => {});
      const msg = await page.locator('.heard').innerText();
      if (!/sentence you started from/.test(msg)) errors.push('the retry of a drill said unchanged does not say so: ' + msg);
      if (await page.locator('.fb').count()) errors.push('a drill said unchanged was marked at once, with no second try');
      await shot('x5-drill-said-unchanged-retry');
      await page.locator('.mic').click();
      await page.locator('.fb').waitFor({ timeout: 4000 });
      const fb = await page.locator('.fb').innerText();
      if (/you said:/i.test(fb)) errors.push('a drill said unchanged is shown as another known phrase: ' + fb.slice(0, 160));
      if (!/That is the sentence you started from/.test(fb)) errors.push('the sheet of a drill said unchanged does not say so: ' + fb.slice(0, 160));
      if (await page.locator('.fb .btn.link', { hasText: 'My answer was right' }).count()) errors.push('a drill said unchanged can be overruled as right');
      await shot('x6-drill-said-unchanged');
      await page.locator('.fb .btn.primary').click();
    }
  }

  // 15. The message to answer: Enter starts a new line in the answer box; Ctrl + Enter compares.
  await setup({ course: 'fr', intro: fr.all, allDrills: true });
  await open('session');
  if (await reach('.card.reply', 10)) {
    const box = page.locator('textarea.rp-input');
    await box.click();
    await box.pressSequentially('Bonjour Léa', { delay: 10 });
    await box.press('Enter');
    await box.pressSequentially('Je vais bien.', { delay: 10 });
    if (await page.locator('.fb').count()) errors.push('Enter in the answer box compared the answer');
    const v = await box.inputValue();
    if (v !== 'Bonjour Léa\nJe vais bien.' || (await box.isDisabled())) errors.push('Enter did not start a new line: ' + JSON.stringify(v));
    if (await box.getAttribute('enterkeyhint')) errors.push('the answer box still says Enter is "done"');
    await box.press('Control+Enter');
    await page.locator('.fb.neutral').waitFor({ timeout: 4000 }).catch(() => errors.push('Ctrl + Enter did not compare'));
    await shot('x7-reply-two-lines');
  } else errors.push('no message to answer (Enter)');

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  if (overflow) errors.push('horizontal overflow');
  await browser.close();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('engine2 e2e OK');
})().catch((e) => { console.error(e); process.exit(1); });
