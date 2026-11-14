// Fixes of review round 2, package 4 (logic, no browser): the session screen (About me graded, models in the
// learner's gender, reading aloud, Russian word order, overrule and spelling feedback, the -тся pairing, the
// pronunciation tip, the learner's name in the summary), the app shell (service worker, splash, focus under the tab
// bar, large text, tap targets) and the strings (hour figures, Hebrew slips, About me's gender line, the reading
// course's method card, speeds). The browser checks are in tests/e2e.cjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { COURSES } from '../js/courses.js';
import { checkTyped, checkSpoken, diffWords } from '../js/grade.js';
import { explainSlips } from '../js/slips.js';
import { STRINGS, METHOD, TIPS, t } from '../js/i18n.js';
import { state } from '../js/store.js';
import meStrings, { TIRED, genderSub } from '../js/strings/me.js';
import { tipFits, tipGate } from '../js/record.js';
import { cardFor } from '../js/views/method.js';
import * as S from '../js/views/session.js';

const read = (f) => fs.readFileSync(f, 'utf8');
const session = read('js/views/session.js');

// A written answer graded as the session grades one written from its meaning (session.js typed(): About me, and
// the word-order rule of the spelling course).
function typedAnswer(cid, input, me = {}, ex = 'produce') {
  const course = COURSES[cid.slice(0, 2)];
  const item = course.byId[cid];
  const about = ['produce', 'speak', 'answer-it'].includes(ex) ? S.aboutMe([item], course, me, [input]) : { slots: false, anyNumber: false, targets: [] };
  const opts = { lang: course.lang, strict: false, lexicon: course.lexicon, typos: !course.script, pronouns: ex !== 'dictation', prompt: item.en, anyNumber: about.anyNumber, ownName: !item.x, slots: about.slots, hyphens: true };
  const targets = [item.t, ...item.alt, ...about.targets];
  const punct = course.script ? { course, unit: item.unit } : null;
  let r = checkTyped(input, targets, { ...opts, punct });
  if (course.script && r.result === 'wrong') {
    const re = S.reordered(input, targets, course);
    const again = re ? checkTyped(input, [re.text], { ...opts, punct }) : null;
    if (again && again.result !== 'wrong') r = { ...again, note: S.orderNote(re.model) };
  }
  return r;
}
// …and said (session.js speakEx).
function spokenAnswer(cid, said, me = {}) {
  const course = COURSES[cid.slice(0, 2)];
  const item = course.byId[cid];
  const about = S.aboutMe([item], course, me, [said]);
  return checkSpoken([said], [item.t, ...item.alt, ...(item.hom || []), ...about.targets], course.lang, course.lexicon,
    { prompt: item.en, anyNumber: about.anyNumber, ownName: true, slots: about.slots });
}

// ── 1. About me is graded (ES-1) ─────────────────────────────────────────────

test('About me: any city in "I live in …", typed and spoken (it13, and es13 once it has me: city)', () => {
  assert.equal(COURSES.it.byId['it13:abito_a_tel_aviv'].me, 'city');
  assert.notEqual(typedAnswer('it13:abito_a_tel_aviv', 'Abito a Haifa.').result, 'wrong', 'it13 typed');
  assert.ok(spokenAnswer('it13:abito_a_tel_aviv', 'abito a haifa').ok, 'it13 spoken');
  assert.notEqual(typedAnswer('it19:sono_nata_a_tel_aviv', 'Sono nata a Gerusalemme.').result, 'wrong', 'it19 born in');
  if (COURSES.es.byId['es13:vivo'].me === 'city') {
    assert.notEqual(typedAnswer('es13:vivo', 'Vivo en Haifa.').result, 'wrong', 'es13 typed');
    assert.ok(spokenAnswer('es13:vivo', 'vivo en haifa').ok, 'es13 spoken');
  }
  // the item's own sentence and a typo in it are judged as before
  assert.equal(typedAnswer('it13:abito_a_tel_aviv', 'Abito a Tel Aviv.').result, 'ok');
  assert.equal(typedAnswer('it13:abito_a_tel_aviv', 'Abiti a Haifa.').result, 'wrong', 'a wrong verb is still wrong');
});

test('About me: a city the grader knows as no slot (fr29 "à Haïfa", "à Tel-Aviv") is replaced too', () => {
  assert.notEqual(typedAnswer('fr29:avant_je_travaillais_a_tel_aviv', 'Avant, je travaillais à Jérusalem.').result, 'wrong');
  assert.notEqual(typedAnswer('fr29:quand_j_etais_petite', "Quand j'étais petite, j'habitais à Netanya.").result, 'wrong');
  assert.ok(spokenAnswer('fr29:avant_je_travaillais_a_tel_aviv', 'avant je travaillais à haïfa').ok);
});

test('About me: any age; a job of the learner\'s own, never a word of the course or a misspelling', () => {
  assert.notEqual(typedAnswer('fr10:j_ai_trente_deux_ans', "J'ai quarante ans.").result, 'wrong', 'fr age');
  assert.notEqual(typedAnswer('pt11:tenho_32_anos', 'Tenho quarenta e cinco anos.').result, 'wrong', 'pt age');
  assert.notEqual(typedAnswer('de17:ich_bin_jahre_alt', 'Ich bin vierzig Jahre alt.').result, 'wrong', 'de age');
  assert.notEqual(typedAnswer('pt13:sou_estudante', 'Sou arquiteta.').result, 'wrong', 'a job the course does not teach');
  assert.notEqual(typedAnswer('de18:ich_bin_ingenieurin', 'Ich bin Architektin.').result, 'wrong');
  assert.equal(typedAnswer('pt13:sou_estudante', 'Sou estudanti.').result, 'wrong', 'a misspelling of the job is no job');
  assert.equal(typedAnswer('de18:ich_bin_ingenieur', 'Ich bin müde.').result, 'wrong', 'a word of the course is no job');
  // the job in About me, when written in the course's letters (in Hebrew letters it cannot be the job of a sentence)
  const course = COURSES.pt;
  const own = S.aboutMe([course.byId['pt13:sou_estudante']], course, { job: 'professora' }, ['Sou professora.']);
  assert.ok(own.targets.includes('Sou professora.'));
  assert.ok(!S.aboutMe([course.byId['pt13:sou_estudante']], course, { job: 'מורה' }, ['Sou מורה.']).targets.some((x) => /[א-ת]/.test(x)));
});

test('About me: a job the course teaches elsewhere is a job too ("Soy profesora."); a word that is no job is not', () => {
  // (Lehrerin, professora, profesora are words of their courses: before, every taught job was refused)
  assert.ok(COURSES.de.lexicon.has('lehrerin') && COURSES.pt.lexicon.has('professora'));
  assert.notEqual(typedAnswer('de18:ich_bin_ingenieur', 'Ich bin Lehrerin.').result, 'wrong', 'de: a taught job');
  assert.notEqual(typedAnswer('pt13:sou_estudante', 'Sou professora.').result, 'wrong', 'pt: a taught job');
  assert.notEqual(typedAnswer('pt13:sou_estudante', 'Sou médica.').result, 'wrong');
  assert.ok(spokenAnswer('pt13:sou_estudante', 'sou enfermeira').ok, 'spoken');
  // still wrong: a word of the course that is no job, a misspelt job
  assert.equal(typedAnswer('de18:ich_bin_ingenieur', 'Ich bin müde.').result, 'wrong');
  assert.equal(typedAnswer('pt13:sou_estudante', 'Sou professorra.').result, 'wrong');
  // only where the sentence is the learner's own: not in a dictation
  assert.equal(typedAnswer('pt13:sou_estudante', 'Sou professora.', {}, 'dictation').result, 'wrong');
  // Spanish, once es07 has me: 'job' (data, PKG-5)
  if (COURSES.es.byId['es07:soy_ingeniero'].me === 'job') {
    assert.ok(COURSES.es.lexicon.has('profesora'));
    assert.notEqual(typedAnswer('es07:soy_ingeniero', 'Soy profesora.').result, 'wrong', 'es: a taught job');
    assert.notEqual(typedAnswer('es07:soy_ingeniero', 'Soy médico.').result, 'wrong');
    assert.notEqual(typedAnswer('es07:soy_ingeniero', 'Soy arquitecta.').result, 'wrong', 'es: a job not taught');
    assert.ok(spokenAnswer('es07:soy_ingeniero', 'soy enfermera').ok, 'spoken');
    assert.equal(typedAnswer('es07:soy_ingeniero', 'Soy cansado.').result, 'wrong', 'ser for estar is no job');
    assert.equal(typedAnswer('es07:soy_ingeniero', 'Soy profesorra.').result, 'wrong');
  }
});

test('About me: an Italian age with its ten elided ("Ho quarant\'anni.") is any age too', () => {
  for (const s of ["Ho quarant'anni.", "Ho vent'anni.", "Ho cinquant'anni.", 'Ho quaranta anni.', 'Ho 41 anni.', "Io ho sessant'anni."]) {
    assert.notEqual(typedAnswer('it11:ho_trentanni', s).result, 'wrong', s);
  }
  assert.ok(spokenAnswer('it11:ho_trentanni', "ho quarant'anni").ok);
  assert.equal(typedAnswer('it11:ho_trentanni', "Ho quarant'ani.").result !== 'ok', true, 'a slip is still a slip');
});

test('About me: only where the sentence is the learner\'s own (written or said from its meaning, or an answer)', () => {
  // a dictation writes what was said: Tel Aviv
  assert.equal(typedAnswer('it13:abito_a_tel_aviv', 'Abito a Haifa.', {}, 'dictation').result, 'wrong');
  // the session passes About me to both its typed and spoken checks, for those exercises only
  assert.match(session, /const OWN_EX = \['produce', 'speak', 'answer-it'\]/);
  assert.equal((session.match(/aboutMe\(answerIt \?/g) || []).length, 2, 'typed() and speakEx() both use aboutMe');
  assert.match(session, /slots: answerIt \|\| !!about\?\.slots/);
  // an item without a me mark is not changed
  assert.deepEqual(S.aboutMe([{ t: 'Vivo en Tel Aviv.', alt: [] }], COURSES.es, {}, ['Vivo en Haifa.']), { slots: false, anyNumber: false, targets: [] });
});

// ── 2. Models in the learner's gender ───────────────────────────────────────

test('models in the learner\'s gender: g filters the reply models; no gender, all of them', () => {
  const models = [{ t: 'Soy Dani, amigo de Marta.', g: 'm' }, { t: 'Soy Dani, amiga de Marta.', g: 'f' }, { t: '¡Hola, Luis!' }];
  assert.deepEqual(S.modelsFor(models, { gender: 'f' }).map((m) => m.t), ['Soy Dani, amiga de Marta.', '¡Hola, Luis!']);
  assert.deepEqual(S.modelsFor(models, { gender: 'm' }).map((m) => m.t), ['Soy Dani, amigo de Marta.', '¡Hola, Luis!']);
  assert.equal(S.modelsFor(models, {}).length, 3);
  assert.equal(S.modelsFor(models, { gender: 'x' }).length, 3);
  assert.deepEqual(S.modelsFor(['Hola.'], { gender: 'f' }), ['Hola.'], 'plain strings are for everyone');
  assert.match(session, /modelsFor\(r\.models, session\.me\)/, 'the reply step shows the filtered models');
  assert.match(read('data/FORMAT.md'), /`talk\.modelF`/, 'the contract for talk models is documented');
});

// ── 3. Reading aloud takes the spoken form (RU-7) ───────────────────────────

test('read aloud: ru35 "г. Хайфа" read as "город Хайфа" is right, and every ru35 abbreviation read as words', () => {
  const ru = COURSES.ru;
  const it = ru.byId['ru35:g_hayfa'];
  assert.ok(checkSpoken(['город Хайфа'], S.readAloudTargets(it), 'ru', ru.lexicon, { pronouns: false }).ok);
  const read35 = ru.items.filter((i) => i.unit === 'ru35' && (i.say || (i.hom || []).length));
  assert.ok(read35.length >= 12);
  for (const i of read35) assert.ok(checkSpoken([i.say || i.hom[0]], S.readAloudTargets(i), 'ru', ru.lexicon, { pronouns: false }).ok, i.id);
  // a letter's say is an example word, not the letter read aloud
  assert.deepEqual(S.readAloudTargets({ t: 'Ж', k: 'l', say: 'жук', hom: [] }), ['Ж']);
  assert.match(session, /speakEx\(t\('readAloud'\), [^\n]*readAloudTargets\(item\)/);
});

// ── 4. Russian word order and overrule (RU-2) ───────────────────────────────

test('ru16: the model\'s words in another order are right, with a note naming the model\'s order', () => {
  const r = typedAnswer('ru16:chto_delaesh_vecherom', 'Что ты сегодня вечером делаешь?');
  assert.equal(r.result, 'ok');
  assert.equal(r.note.code, 'order');
  assert.ok(r.note.en.includes('[[Что ты делаешь сегодня вечером?]]') && /[א-ת]/.test(r.note.he));
  // a misspelling stays wrong, and so does a missing capital or mark (punctuation counts from ru16)
  assert.equal(typedAnswer('ru16:chto_delaesh_vecherom', 'Что ты сегодня вечером делаеш?').result, 'wrong');
  assert.equal(typedAnswer('ru16:chto_delaesh_vecherom', 'что ты сегодня вечером делаешь').result, 'wrong');
  // only the very words: one left out is not another order
  assert.equal(S.reordered('Что ты вечером делаешь?', ['Что ты делаешь сегодня вечером?'], COURSES.ru), null);
});

test('ru: an answer in words the course has may be overruled ("My answer was right"); a misspelled one may not', () => {
  const ru = COURSES.ru;
  const base = { course: ru, correct: false, typedAnswer: true };
  assert.equal(S.canOverrule({ ...base, input: 'Что ты делаешь вечером сегодня?' }), true);
  assert.equal(S.canOverrule({ ...base, input: 'Что ты делаеш сегодня вечером?' }), false);
  assert.equal(S.canOverrule({ ...base, input: 'Папа дома.', gaveUp: true }), false);
  // other courses as before
  assert.equal(S.canOverrule({ course: COURSES.es, correct: false, typedAnswer: true, input: 'Holla' }), true);
  assert.equal(S.canOverrule({ course: COURSES.es, correct: true, typedAnswer: true, input: 'Hola' }), false);
});

test('ru: the item\'s spelling note only when a word was misspelled', () => {
  const ru = COURSES.ru;
  const order = diffWords('Что ты сегодня вечером делаешь?', 'Что ты делаешь сегодня вечером?', 'ru', { strict: true });
  assert.equal(S.noteFits({ course: ru, correct: false, typedAnswer: true, diff: order, why: [] }), false, 'another order: no spelling note');
  const slip = diffWords('Папа дама, он спит.', 'Папа дома, он спит.', 'ru', { strict: true });
  assert.equal(S.noteFits({ course: ru, correct: false, typedAnswer: true, diff: slip, why: [] }), true);
  assert.equal(S.noteFits({ course: ru, correct: true, typedAnswer: true, diff: null }), true, 'a right answer keeps its note');
  assert.equal(S.noteFits({ course: COURSES.es, correct: false, typedAnswer: true, diff: order }), true, 'other courses: always');
});

// ── 5. Reply spelling feedback (RU-3) ───────────────────────────────────────

test('ru03 reply "Папа дама, он спит.": compared with the closest model, дама marked, "дама → дома?", the rule named', () => {
  const ru = COURSES.ru;
  const c = S.replyCheck('Папа дама, он спит.', ru.unitById.ru03.reply.models, ru, { unit: 'ru03' });
  assert.equal(c.model.t, 'Папа дома, он спит.');
  assert.deepEqual(c.diff.input.filter((w) => !w.ok).map((w) => w.w), ['дама,']);
  assert.ok(c.diff.input.find((w) => w.w === 'дама,').letters, 'the letter that differs is marked');
  assert.deepEqual(c.flags, [{ typed: 'дама', word: 'дома' }]);
  assert.ok(c.slips.length >= 1 && c.slips.every((s) => s.text.en && s.text.he), 'the rule the slip breaks');
  // an answer far from every model: no comparison, still the words to check
  const far = S.replyCheck('Не знаю, где папа. Может, в магазине?', ru.unitById.ru03.reply.models, ru, { unit: 'ru03' });
  assert.equal(far.model, null);
  assert.equal(S.replyCheck('', ru.unitById.ru03.reply.models, ru), null);
  // the learner still rates the answer (the self-rating buttons stay), and the step uses the check for script courses
  assert.match(session, /course\.script \? replyCheck\(text, models, course/);
  assert.match(session, /t\('freeNo'\)[\s\S]{0,120}t\('freeYes'\)/);
});

test('spelling flags: a name of the learner\'s own and words of the course are never flagged', () => {
  const ru = COURSES.ru;
  assert.deepEqual(S.spellingFlags('Папа дома, он спит.', ru), []);
  assert.deepEqual(S.spellingFlags('Папа дома, Яэль спит.', ru), []);
});

// ── 6. -тся pairing (RU-m3) ─────────────────────────────────────────────────

test('"Мне нравица." names the -тся rule of ru12', () => {
  const ru = COURSES.ru;
  const d = diffWords('Мне нравица.', 'Мне нравится.', 'ru', { strict: true });
  assert.equal(d.target.filter((w) => w.typed).length, 0, 'the letter comparison alone cannot pair them');
  const why = explainSlips(ru, S.slipPairs(d, ru.byId['ru12:mne_nravitsya'].st), { unit: 'ru12' });
  assert.ok(why.some((w) => w.unit === 'ru12'), JSON.stringify(why));
  // with a word more or less, only a -тся pair is made
  const d2 = diffWords('Мне очень нравица.', 'Мне нравится.', 'ru', { strict: true });
  assert.deepEqual(S.slipPairs(d2).map((p) => [p.typed, p.target]), [['нравица.', 'нравится.']]);
  assert.match(session, /explainSlips\(course, slipPairs\(d, item\.st\)/);
});

// ── 7. The pronunciation tip (ES-m1) ────────────────────────────────────────

test('the tip: none for "Adiós", one for "perro", once per session', () => {
  assert.equal(tipFits('es-ES', '¡Adiós!'), false);
  assert.equal(tipFits('es-ES', 'El perro.'), true);
  const gate = tipGate('es-ES');
  assert.equal(gate('¡Adiós!'), false);
  assert.equal(gate('El perro.'), true);
  assert.equal(gate('El carro.'), false, 'once per session');
  assert.equal(tipFits('it-IT', 'Ciao!'), false);
  assert.equal(tipFits('it-IT', 'Grazie mille!'), true);
  assert.equal(tipFits('fr-FR', 'Merci.'), false);
  assert.equal(tipFits('fr-FR', 'Bonjour.'), true);
  assert.equal(tipFits('de-DE', 'Danke.'), false);
  assert.equal(tipFits('de-DE', 'Ich bin müde.'), true);
  assert.equal(tipFits('pt-BR', 'Obrigado.'), false);
  assert.equal(tipFits('pt-BR', 'Sim, um pão.'), true);
  assert.equal(tipFits('ru-RU', 'Привет'), false, 'no tip for the reading course');
  assert.match(session, /const tipNow = tipGate\(course\.lang\)/);
  assert.match(session, /tip: canRecord\(\) && tipNow\(item\.t\)/);
});

// ── 8. Names in the summary (DF-m5) ─────────────────────────────────────────

test('the summary and Progress show the sentence with the learner\'s name, as its meaning does', () => {
  assert.match(session, /s\.mistakes\.map\(\(it\) => h\('li', playBtn\(it, course\), h\('div', tl\(named\(it\), course, 'b'\)/);
  const progress = read('js/views/progress.js');
  assert.match(progress, /tl\(withName\(it\.st \|\| it\.t, course, me, it\), course, 'b'\)/);
  assert.match(progress, /meaningWithName\(promptOf\(it, ui, me\), ui, me, it\)/);
});

// ── 9–11. The app shell ─────────────────────────────────────────────────────

test('service worker: cache first from this build; the page network first for at most a second', () => {
  const sw = read('sw.js');
  assert.match(sw, /const PAGE_WAIT = (\d+);/);
  assert.ok(Number(sw.match(/const PAGE_WAIT = (\d+);/)[1]) <= 1000);
  assert.match(sw, /e\.request\.mode === 'navigate'/);
  assert.match(sw, /fromCache\(e\.request\)\.then\(\(hit\) => hit \|\| fetch\(e\.request\)/, 'files: the cached copy first');
  assert.doesNotMatch(sw, /setTimeout\([^)]*4000\)/, 'no 4-second wait per file');
  assert.match(sw, /cache: 'reload'/, 'the build is cached from the server, not the HTTP cache');
});

test('splash: a mark and "Loading…" / "טוען…" while the app starts, hidden once it has drawn', () => {
  const html = read('index.html');
  assert.match(html, /<main id="app"><\/main>/, '#app stays empty until the app draws');
  assert.match(html, /class="splash" role="status"/);
  assert.match(html, /<span lang="en">Loading…<\/span>/);
  assert.match(html, /<span lang="he" dir="rtl">טוען…<\/span>/);
  assert.match(read('css/app.css'), /#app:not\(:empty\) ~ \.splash \{ display: none; \}/);
});

test('css: focus never under the tab bar; the bar grows with the text; 44 px targets', () => {
  const css = read('css/app.css');
  assert.match(css, /html \{ scroll-padding-bottom: calc\(var\(--nav-h\) \+ env\(safe-area-inset-bottom\) \+ 12px\); \}/);
  assert.match(css, /html:has\(body\.bare\) \{ scroll-padding-bottom: 0; \}/);
  assert.match(css, /--nav-h: calc\(46px \+ min\(1\.125rem, 22px\)\);/);
  assert.match(css, /#nav a \{[^}]*font-size: min\(\.6875rem, 15px\);/, 'the tab labels stop growing where five no longer fit');
  assert.match(css, /#nav a \{\n  flex: 1; max-width: 108px; height: auto; min-height: var\(--nav-h\); padding-block: 6px;/);
  assert.match(css, /\.seg\.wide button \{[^}]*white-space: normal; line-height: 1\.2; min-width: 0;/);
  const all = ['app', 'reference', 'listen', 'talk'].map((f) => read(`css/${f}.css`)).join('\n');
  for (const sel of ['.bubble .icon-btn', '.pl-row .pl-show', '.mk-q .icon-btn', '.ls-line .ls-say', '.sc-said .story-row .icon-btn']) {
    const rules = [...all.matchAll(new RegExp(`^${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`, 'gm'))].map((m) => m[1]);
    assert.ok(rules.length, sel);
    for (const r of rules) assert.doesNotMatch(r, /\b36px/, `${sel}: no 36 px target`);
  }
});

// ── 12. Strings ─────────────────────────────────────────────────────────────

test('hours: pHonest, p2Bench and the method card give the same 150–260 hours, in English and Hebrew', () => {
  const ten = METHOD.find((m) => m.title.en === 'What 10 minutes can do');
  const texts = [STRINGS.pHonest, STRINGS.p2Bench, [ten.body.en, ten.body.he], [ten.course.de.body.en, ten.course.de.body.he]];
  for (const [en, he] of texts) {
    assert.match(en, /150–260 hours/, en);
    assert.match(he, /150–260 שעות/, he);
    assert.doesNotMatch(en + he, /150–250|200 to 300|200 עד 300/);
  }
});

test('Hebrew: the daily practice is not a lesson; flNextTip1, sndMixed, setAudioSub; speeds isolated', () => {
  const he = Object.entries(STRINGS).map(([, row]) => row[1]).join('\n');
  assert.doesNotMatch(he, /השיעור היומי|בשיעור היומי|בשיעור הבא/);
  assert.match(STRINGS.flDailySoon[1], /התרגול היומי/);
  assert.match(STRINGS.flNextTip1[1], /וּותרו על מה שהאט אתכם/);
  assert.equal(STRINGS.sndMixed[1], 'התבלבלתם הפעם');
  assert.doesNotMatch(STRINGS.setAudioSub[1], /שכובה/);
  const settings = read('js/views/settings.js');
  assert.match(settings, /\[0\.8, '\\u20660\.8×\\u2069'\], \[1, '\\u20661×\\u2069'\], \[1\.15, '\\u20661\.15×\\u2069'\]/);
});

test('About me\'s gender line: no Spanish example on every course; the course\'s own pair, none for German', () => {
  assert.doesNotMatch(meStrings.meGenderSub[0] + meStrings.meGenderSub[1], /cansad/);
  const prev = state.ui;
  try {
    state.ui = 'en';
    assert.match(genderSub(t, 'it'), /stanca or stanco/);
    assert.match(genderSub(t, 'fr'), /fatiguée or fatigué/);
    assert.match(genderSub(t, 'es'), /cansada or cansado/);
    assert.match(genderSub(t, 'pt'), /cansada or cansado/);
    assert.match(genderSub(t, 'ru'), /устала or устал/);
    assert.equal(genderSub(t, 'de'), STRINGS.meGenderSub[0]);
    state.ui = 'he';
    assert.match(genderSub(t, 'it'), /stanca או stanco/);
  } finally { state.ui = prev; }
  assert.deepEqual(Object.keys(TIRED).sort(), ['es', 'fr', 'it', 'pt', 'ru']);
});

test('the reading course: its own "new sentences" card, and no say-it-aloud tip', () => {
  const card = METHOD.find((m) => m.title.en === 'New sentences from old words');
  const ru = cardFor(card, COURSES.ru);
  assert.notEqual(ru, card);
  assert.match(ru.body.en, /read it first, answer questions about it/);
  assert.match(ru.body.en, /sentences you have to write/);
  assert.doesNotMatch(ru.body.en, /listen|say/);
  assert.ok(/[א-ת]/.test(ru.body.he) && /[א-ת]/.test(ru.title.he));
  assert.equal(cardFor(card, COURSES.es), card);
  const aloud = TIPS.find((x) => /out loud/.test(x.en));
  assert.equal(aloud.spoken, true);
});

test('new session strings: both languages, the same placeholders', () => {
  for (const k of ['replyClosest', 'replyCheckWords', 'orderNote', 'meGenderSub', 'meGenderSubEx']) {
    const [en, he] = STRINGS[k];
    assert.ok(en.trim() && /[א-ת]/.test(he), k);
    const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(vars(he), vars(en), k);
  }
});
