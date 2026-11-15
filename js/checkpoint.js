// Checkpoints, can-do lists, course end and the honest level line (W2-P, ROADMAP B13), the honest numbers of
// Progress and Home (B19), and per-course reset and remove (B21). Pure: no DOM, loads in Node. The screens are
// js/views/checkpoint.js, js/views/progress.js, js/views/home.js and js/views/settings.js.
//
// Why each part exists:
//   · Nothing used to map units to situations, and the end of a course passed silently. A unit's `cando`
//     (data/FORMAT.md) is ticked once the unit is solid in memory, not once it was merely met.
//   · README claimed A2 with no test behind it. The level line now only ever says "working toward A1" or
//     "toward A2", from three things a learner can check: words met, hours with the language (app and
//     logged time outside) and the last checkpoint, set against published course-hour benchmarks (§2).
//   · A checkpoint every 10 units is a self-check, not an exam: a text at normal speed (one not heard before:
//     a library text — every course has them now, placed along its units — or else a conversation not finished
//     yet; only when there is neither, the conversation of the tenth unit, and the screen says it was heard
//     before); a dictation; a minute of free speaking three times; the CEFR self-assessment.
//
// Stored per course: cs.ext.checkpoint = {
//   runs:  { '<n>': [run, …] }   checkpoint n (after 10·n units), the newest RUNS_KEPT runs
//          run = { ts, src, fresh, gist: [right, asked], detail: [right, asked], dict: [words right, words],
//                  speak: [0–3 …], cefr: { level: 'A1' | 'A2', a: [0–2 …] }, ms }
//          fresh: the text had not been heard (read) before the checkpoint
//   later: { n, until }          "Not now" on Home: the offer rests until `until`
//   seen:  { next?, done? }      when the course-end screen was opened at that stage (Home stops pointing to it)
// }
// Global: state.ext.display = { text: 100 | 115 | 130 | 150 }   the text size (B22), a percentage of the
// browser's own size (every size in css/app.css is in rem, so the whole interface follows).

import { registerSanitizer, sanitizer } from './registry.js';
import { DAY, dayKey, dayStart, addDays, cardR } from './srs.js';
import { itemStrength } from './motivation.js';
import { words } from './grade.js';
import * as L from './listen.js';
import { markRestart } from './store.js';

export const PKG = 'checkpoint';
// A checkpoint after every this many units met.
export const EVERY = 10;
// A unit's can-do statements are ticked when this share of its items is in long-term memory (and all are met):
// one stubborn item should not hide a situation the learner can otherwise handle (judgement).
export const SOLID_SHARE = 0.8;
// The "next stage" card shows from this share of the course's items met; the course-complete screen at all.
export const NEXT_STAGE = 0.8;
// What a checkpoint asks: gist questions (the text's own) and detail questions (which line was heard), a
// dictation line, open prompts of SPEAK_SECONDS each.
export const GIST_N = 3, DETAIL_N = 2, PROMPTS = 3, SPEAK_SECONDS = 60;
export const RUNS_KEPT = 3;
// "Not now" on Home rests the offer this long.
export const LATER_DAYS = 3;
// Word forms per lemma, per language: the distinct forms of the item targets (formsMet) over the lemmas that
// tools/validate.mjs <id> --coverage reports for them ("lemmas in the item targets alone"), measured on the
// whole of each course (late 2026). Spanish conjugates most, so its forms overstate its words most. The share
// grows as a course goes on (more forms of words already met), so a ratio taken at the end understates the
// words early in a course (Spanish by about a sixth at unit 15): the safe direction for a claim. Crude, so the
// screen says "about"; tests/progress2.test.mjs checks it against the coverage tool as the courses grow.
export const FORMS_PER_LEMMA = { es: 1.54, de: 1.31, fr: 1.23, it: 1.33, pt: 1.29, ru: 1.2, other: 1.35 };
// Benchmarks (ROADMAP §2): hours from zero (Goethe-Institut A1 60–150, A2 150–260; Cambridge guided hours
// A1 90–100, A2 180–200) and reachable lemmas (A1 ≈ 700–800, A2 ≈ 1,500: research-sla, judgement).
export const BENCH = {
  A1: { hours: [60, 150], words: '700–800' },
  A2: { hours: [150, 260], words: '1,500' },
};
// Text sizes offered in Settings (B22), in percent.
export const TEXT_SIZES = [100, 115, 130, 150];

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const nat = (x) => (Number.isInteger(x) && x >= 0 ? x : 0);
const tokens = (s, lang) => words(String(s || ''), lang).split(' ').filter(Boolean);

// ── Can-do lists (B13) ───────────────────────────────────────────────────────────────────────────────────
// 'solid': every item met and SOLID_SHARE of them in long-term memory · 'met': every item met · 'open'.
export function unitState(course, cs, unit) {
  const items = unit?.items || [];
  if (!items.length || !items.every((i) => cs.intro?.[i.id])) return 'open';
  const solid = items.filter((i) => itemStrength(cs, i) >= 1).length;
  return solid / items.length >= SOLID_SHARE ? 'solid' : 'met';
}

const hasCando = (u) => Array.isArray(u?.cando) && u.cando.length > 0;
// The units that say what they let the learner do, in the order given (the teaching order), with their state.
// With `titles`, every unit comes, those that list nothing yet with cando: [] (shown by their title), so a
// list of the whole course is never shown as complete when only some units list their situations.
export function candoRows(course, cs, order = course.units, { titles = false } = {}) {
  return order.filter((u) => titles || hasCando(u)).map((unit) => ({ unit, cando: hasCando(unit) ? unit.cando : [], state: unitState(course, cs, unit) }));
}
// How many of the course's units list their situations. Every unit of the Spanish, German, French, Italian and
// Portuguese courses does now; the Russian course from ru19 on (late 2026). Until all of a course's units do, the
// count of situations leaves out what the others teach, and the screen says so.
export const candoListed = (course) => ({ listed: course.units.filter(hasCando).length, of: course.units.length });

// Situations covered: the can-do statements of solid units, out of every statement in the course. Each
// statement is one situation ("I can order and pay in a café"); a per-course list of the CEFR A1 situations
// would need a person to map the units' statements onto it.
export function situations(rows) {
  let n = 0, of = 0;
  for (const r of rows) { of += r.cando.length; if (r.state === 'solid') n += r.cando.length; }
  return { n, of };
}

// ── Course end (B13) ─────────────────────────────────────────────────────────────────────────────────────
export function courseShare(course, cs) {
  const all = course.items.length;
  return all ? course.items.filter((i) => cs.intro?.[i.id]).length / all : 0;
}
// null, 'next' (from NEXT_STAGE of the items met) or 'done' (every item met).
export function endStage(course, cs) {
  const share = courseShare(course, cs);
  return share >= 1 ? 'done' : share >= NEXT_STAGE ? 'next' : null;
}

// Places to go on to, per language: names to search for, not links (a link that breaks is worse than a name).
// Drafted by the app's authors; nobody here could check that each is still available, free or suitable, and
// the screen says so (ROADMAP §D: a person checks them). name: a proper name, the same in every interface, or
// { en, he } for a description of a kind of thing (PROD-m3: the Hebrew screen showed "Russian subtitles").
// The screen shows it with pick().
const TUTOR = { name: 'italki · Preply · Tandem', en: 'A weekly conversation with a tutor or an exchange partner: these sites are a few of many.', he: 'שיחה שבועית עם מורה או עם שותף להחלפת שפות: האתרים האלה הם רק חלק מהאפשרויות.' };
export const RESOURCES = {
  es: [
    { name: 'Dreaming Spanish', en: 'Free videos sorted by level, from complete beginner up: understanding through lots of listening.', he: 'סרטונים חינמיים לפי רמות, ממתחילים גמורים: הבנה דרך הרבה האזנה.' },
    { name: 'Coffee Break Spanish', en: 'A podcast of short lessons for beginners, explained in English.', he: 'פודקאסט של שיעורים קצרים למתחילים, בהסבר באנגלית.' },
    { name: 'RTVE Play', en: 'Spanish public television online; turn on Spanish subtitles. Some programmes are limited outside Spain.', he: 'הטלוויזיה הציבורית של ספרד ברשת; הפעילו כתוביות בספרדית. חלק מהתוכניות מוגבלות מחוץ לספרד.' },
    TUTOR,
  ],
  de: [
    { name: 'DW Nicos Weg', en: 'A free video course from Deutsche Welle, from A1 to B1.', he: 'קורס וידאו חינמי של דויטשה ולה, מ-A1 עד B1.' },
    { name: 'Easy German', en: 'Street interviews with subtitles in German and English.', he: 'ראיונות רחוב עם כתוביות בגרמנית ובאנגלית.' },
    { name: 'DW Langsam gesprochene Nachrichten', en: 'The news read slowly. Pitched at B1: one for later.', he: 'החדשות בקריאה איטית. ברמת B1: לשלב מאוחר יותר.' },
    TUTOR,
  ],
  fr: [
    { name: 'TV5MONDE Apprendre le français', en: 'Free exercises on short videos, sorted by level from A1.', he: 'תרגילים חינמיים על סרטונים קצרים, לפי רמות החל מ-A1.' },
    { name: 'Coffee Break French', en: 'A podcast of short lessons for beginners, explained in English.', he: 'פודקאסט של שיעורים קצרים למתחילים, בהסבר באנגלית.' },
    { name: 'RFI Journal en français facile', en: 'The news in easy French, ten minutes a day. Pitched at A2–B1: one for later.', he: 'החדשות בצרפתית קלה, עשר דקות ביום. ברמת A2–B1: לשלב מאוחר יותר.' },
    TUTOR,
  ],
  it: [
    { name: 'Coffee Break Italian', en: 'A podcast of short lessons for beginners, explained in English.', he: 'פודקאסט של שיעורים קצרים למתחילים, בהסבר באנגלית.' },
    { name: 'Easy Italian', en: 'Street interviews with subtitles in Italian and English.', he: 'ראיונות רחוב עם כתוביות באיטלקית ובאנגלית.' },
    { name: 'RaiPlay', en: 'Italian public television online; turn on Italian subtitles. Some programmes are limited outside Italy.', he: 'הטלוויזיה הציבורית של איטליה ברשת; הפעילו כתוביות באיטלקית. חלק מהתוכניות מוגבלות מחוץ לאיטליה.' },
    TUTOR,
  ],
  pt: [
    { name: 'Easy Portuguese', en: 'Street interviews with subtitles; pick the episodes filmed in Brazil.', he: 'ראיונות רחוב עם כתוביות; בחרו את הפרקים שצולמו בברזיל.' },
    { name: 'Tá Falado', en: 'A University of Texas podcast on Brazilian Portuguese sounds and grammar, aimed at people who know some Spanish.', he: 'פודקאסט של אוניברסיטת טקסס על הצלילים והדקדוק של פורטוגזית ברזילאית, למי שיודעים קצת ספרדית.' },
    { name: { en: 'Brazilian series with Portuguese subtitles', he: 'סדרות ברזילאיות עם כתוביות בפורטוגזית' }, en: 'On the streaming service you already use: Brazilian audio with Portuguese subtitles.', he: 'בשירות הסטרימינג שכבר יש לכם: שמע ברזילאי עם כתוביות בפורטוגזית.' },
    TUTOR,
  ],
  ru: [
    { name: { en: 'Russian subtitles', he: 'כתוביות ברוסית' }, en: 'Shows and films you already watch in Russian, with Russian subtitles on: reading at the speed of speech.', he: 'סדרות וסרטים שאתם כבר רואים ברוסית, עם כתוביות ברוסית: קריאה במהירות של דיבור.' },
    { name: 'Чуковский, Носов, Драгунский', en: 'Children\'s books made to be read aloud: short, funny, and in words you already know.', he: 'ספרי ילדים שנכתבו כדי לקרוא אותם בקול: קצרים, מצחיקים, ובמילים שאתם כבר מכירים.' },
    { name: { en: 'Audiobooks with the text', he: 'ספרי שמע עם הטקסט' }, en: 'Listen and follow the printed text with your finger.', he: 'מקשיבים ועוקבים אחרי הטקסט המודפס עם האצבע.' },
    { name: { en: 'A weekly message', he: 'הודעה שבועית' }, en: 'Write to a relative or a friend in Russian every week, someone who will write back.', he: 'כתבו כל שבוע לקרוב משפחה או לחבר ברוסית, למישהו שיענה לכם.' },
  ],
};

// ── Checkpoints (B13) ────────────────────────────────────────────────────────────────────────────────────
export const unitMet = (course, cs, unit) => !!unit && unit.items.length > 0 && unit.items.every((i) => cs.intro?.[i.id]);
// Units met in full, in the order given (the learner's teaching order), whatever order they were met in.
export const unitsMetIn = (course, cs, order = course.units) => order.filter((u) => unitMet(course, cs, u));

// The checkpoints a course has: one after every EVERY units (a 36-unit course has three).
export const checkpointCount = (course) => Math.floor(course.units.length / EVERY);
// The checkpoints reached: one for every EVERY units met.
export const reached = (course, cs) => Math.min(checkpointCount(course), Math.floor(unitsMetIn(course, cs).length / EVERY));

export function box(cs) {
  const ext = (cs.ext ||= {});
  const b = isObj(ext[PKG]) ? ext[PKG] : (ext[PKG] = {});
  if (!isObj(b.runs)) b.runs = {};
  return b;
}
export const runsOf = (cs, n) => (Array.isArray(cs?.ext?.[PKG]?.runs?.[n]) ? cs.ext[PKG].runs[n] : []);
// The newest run of any checkpoint, with its number: { n, run } or null.
export function lastRun(cs) {
  let best = null;
  for (const [n, list] of Object.entries(cs?.ext?.[PKG]?.runs || {})) {
    for (const run of Array.isArray(list) ? list : []) if (!best || run.ts > best.run.ts) best = { n: Number(n), run };
  }
  return best;
}

// The checkpoint to offer: the highest one reached that has not been taken (0: none). A learner who went past
// 20 units without taking the first one is offered the second: the first would check less than they know.
export function dueCheckpoint(course, cs) {
  const n = reached(course, cs);
  return n > 0 && !runsOf(cs, n).length ? n : 0;
}
// Home offers it unless the learner said "Not now" in the last LATER_DAYS days.
export function offerOnHome(course, cs, now = Date.now()) {
  const n = dueCheckpoint(course, cs);
  const later = cs?.ext?.[PKG]?.later;
  return n && !(isObj(later) && later.n === n && later.until > now) ? n : 0;
}
export function snooze(cs, n, now = Date.now()) {
  box(cs).later = { n, until: dayStart(now) + LATER_DAYS * DAY };
}

// The text of checkpoint n, something not heard before where there is one: a library text the learner has not
// heard, open now (≥95% of its words known, 98% for reading), the one placed latest; else the conversation of
// a unit met whose story is not finished yet (often the unit just finished: its story comes the next day), the
// latest. Otherwise the conversation of the 10·n-th unit met: heard before, so the screen says so (fresh =
// false) and the level line asks more of it — the case of a learner who has heard every text open to them. A
// source an earlier checkpoint used is never offered as unheard again (a story heard in a checkpoint stays new
// for its own screen). → { src, fresh } (src: a source of js/listen.js), or null.
export function pickText(course, cs, n, order = course.units) {
  const latest = (list) => list.reduce((a, s) => (s.at >= a.at ? s : a));
  const used = new Set(Object.values(cs?.ext?.[PKG]?.runs || {}).flat().map((r) => r?.src));
  const unheard = (s) => !L.heard(cs, s) && !used.has(s.id) && L.isOpen(course, cs, s);
  const texts = L.sources(course).filter((s) => s.kind === 'text' && unheard(s));
  if (texts.length) return { src: latest(texts), fresh: true };
  const stories = L.sources(course).filter((s) => s.kind === 'story' && unheard(s));
  if (stories.length) return { src: latest(stories), fresh: true };
  const met = unitsMetIn(course, cs, order);
  const at = Math.min(met.length, EVERY * n) - 1;
  const withStory = (u) => u?.story && Array.isArray(u.story.lines) && u.story.lines.length;
  const unit = withStory(met[at]) ? met[at] : met.slice(0, at + 1).reverse().find(withStory);
  const src = unit ? L.sourceById(course, unit.id) : null;
  return src ? { src, fresh: false } : null;
}

// A gist question with its options in a new order: a conversation heard before had them in the data's order
// on the checkpoint, and a remembered position is not understanding. → { q, options, answer }
export function shuffleOptions(question, rng = Math.random) {
  const order = shuffle(question.options.map((o, i) => i), rng);
  return { ...question, options: order.map((i) => question.options[i]), answer: order.indexOf(question.answer) };
}

// A small seeded generator: the same checkpoint asks the same questions when it is opened again the same day.
export function rngFrom(seed) {
  let s = [...String(seed)].reduce((a, ch) => (Math.imul(a, 31) + ch.codePointAt(0)) >>> 0, 17) % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const lineWords = (l, lang) => tokens(l?.t, lang).length;
const usable = (l, lang, min = 3, max = 10) => { const n = lineWords(l, lang); return n >= min && n <= max && !l.nx; };

// Detail questions: "Which of these did you hear?" — a line of the text against two lines of similar length
// from other conversations and texts of the course (never one that appears in this text). Recognising the
// exact wording checks what the gist questions cannot: whether the details were heard. With the learner's
// state (cs), the other lines come only from what they have met — conversations and texts open to them, and
// sentences introduced — so a wrong option cannot be spotted by a word never seen; the whole course is the
// fallback only when that leaves fewer than two.
// → [{ line, options: [text, text, text], answer }]
export function detailQuestions(course, src, { rng = Math.random, n = DETAIL_N, skip = [], cs = null } = {}) {
  const lang = course.lang;
  const own = new Set(src.lines.map((l) => words(l.t, lang)));
  const lines = src.lines.map((l, i) => i).filter((i) => !skip.includes(i) && usable(src.lines[i], lang));
  // spread over the text: one from each part
  const picks = [];
  for (let k = 0; k < n && lines.length; k++) picks.push(lines[Math.min(lines.length - 1, Math.floor(((k + 0.5) * lines.length) / n))]);
  const poolOf = (met) => {
    const pool = [];
    for (const s of L.sources(course)) {
      if (s.id === src.id || (met && !L.isOpen(course, cs, s))) continue;
      for (const l of s.lines) if (usable(l, lang) && !own.has(words(l.t, lang))) pool.push(l.t);
    }
    for (const it of course.items) if (it.k === 's' && (!met || cs.intro?.[it.id]) && !own.has(words(it.t, lang)) && usable(it, lang)) pool.push(it.t);
    return [...new Set(pool)];
  };
  const metPool = cs ? poolOf(true) : [];
  const pool = metPool.length >= 2 ? metPool : poolOf(false);
  const out = [];
  for (const i of [...new Set(picks)]) {
    const right = src.lines[i].t;
    const len = lineWords(src.lines[i], lang);
    const near = pool.filter((t) => Math.abs(tokens(t, lang).length - len) <= 2 && words(t, lang) !== words(right, lang));
    const wrong = shuffle(near.length >= 2 ? near : pool.filter((t) => words(t, lang) !== words(right, lang)), rng).slice(0, 2);
    if (wrong.length < 2) continue;
    const options = shuffle([right, ...wrong], rng);
    out.push({ line: i, options, answer: options.indexOf(right) });
  }
  return out;
}

// The line to write from dictation: 3–9 words, not one of the detail questions', nearest the middle of the text —
// and never a line with a glossed word in it (esL013's "acueducto", esL030's "puerta"): that word was never
// taught, so writing it from the sound tests nothing the learner could know. With no such line, any of 2–12
// words without a glossed one; else none (-1: the screen goes on without a dictation).
export function dictationLine(course, src, skip = []) {
  const lang = course.lang;
  const mid = (src.lines.length - 1) / 2;
  const glossed = Object.keys(src.gloss || {}).map((g) => tokens(g, lang)).filter((g) => g.length);
  const plain = (l) => { const ws = tokens(l?.t, lang); return !glossed.some((g) => ws.some((_, k) => g.every((w, j) => ws[k + j] === w))); };
  const ok = src.lines.map((l, i) => i).filter((i) => !skip.includes(i) && usable(src.lines[i], lang, 3, 9) && plain(src.lines[i]));
  const pool = ok.length ? ok : src.lines.map((l, i) => i).filter((i) => usable(src.lines[i], lang, 2, 12) && plain(src.lines[i]));
  return pool.length ? pool.reduce((a, i) => (Math.abs(i - mid) < Math.abs(a - mid) ? i : a)) : -1;
}
// Words of the line written right (the session's word diff, accents forgiven): { right, of }.
export function dictationScore(diff) {
  return { right: nat(diff?.matched), of: Math.max(nat(diff?.matched), nat(diff?.total)) };
}

// Open prompts when the units met have no "Say it your way" task to borrow (and for the literacy course,
// where the minute is spent writing).
const GENERIC = [
  { en: 'Introduce yourself: your name, where you live, what you do.', he: 'הציגו את עצמכם: איך קוראים לכם, איפה אתם גרים, במה אתם עוסקים.' },
  { en: 'Tell what you did yesterday, from the morning to the evening.', he: 'ספרו מה עשיתם אתמול, מהבוקר ועד הערב.' },
  { en: 'Say what you like to eat and drink, and what you do not.', he: 'אמרו מה אתם אוהבים לאכול ולשתות, ומה לא.' },
  { en: 'Describe someone in your family or a friend.', he: 'תארו מישהו מהמשפחה או חבר.' },
  { en: 'Plan a meeting with a friend: when, where, and what you will do.', he: 'תכננו פגישה עם חבר: מתי, איפה ומה תעשו.' },
];
const GENERIC_WRITE = [
  { en: 'Write a message to a friend: where you are and what you are doing.', he: 'כתבו הודעה לחבר: איפה אתם ומה אתם עושים.' },
  { en: 'Write three sentences about your family.', he: 'כתבו שלושה משפטים על המשפחה שלכם.' },
  { en: 'Write what you did yesterday.', he: 'כתבו מה עשיתם אתמול.' },
  { en: 'Write a short note: ask someone to buy three things on the way home.', he: 'כתבו פתק קצר: בקשו ממישהו לקנות שלושה דברים בדרך הביתה.' },
];
// Three prompts: the task of the "Say it your way" card of the latest units met with all its questions (ES-m3:
// one question picked at random made a minute out of a single answer; the card's questions together are what
// fills it), then general ones. q: one of them, for a screen that shows only one. → [{ task: {en, he},
// q: {en, he} | null, qs: [{en, he}] }]
export function openPrompts(course, cs, { order = course.units, n = PROMPTS, rng = Math.random } = {}) {
  const out = [];
  if (!course.script) {
    for (const u of unitsMetIn(course, cs, order).reverse()) {
      if (out.length >= n) break;
      if (!u.talk || !(u.talk.en || u.talk.he)) continue;
      const qs = Array.isArray(u.talk.q) ? u.talk.q.filter((q) => q && q.en) : [];
      out.push({ task: { en: u.talk.en, he: u.talk.he || u.talk.en }, q: qs.length ? qs[Math.floor(rng() * qs.length)] : null, qs });
    }
  }
  for (const g of shuffle(course.script ? GENERIC_WRITE : GENERIC, rng)) {
    if (out.length >= n) break;
    out.push({ task: g, q: null, qs: [] });
  }
  return out;
}

// The CEFR self-assessment, in our own short words after the Council of Europe's self-assessment grid (one
// statement per skill and level). The literacy course asks about reading and writing only.
export const CEFR = {
  A1: [
    { sk: 'listen', en: 'When people speak slowly and clearly, I understand familiar words and very simple phrases about me, my family and what is around me.', he: 'כשמדברים לאט וברור, אני מבין/ה מילים מוכרות וביטויים פשוטים מאוד עליי, על המשפחה שלי ועל מה שסביבי.' },
    { sk: 'read', en: 'I understand familiar names, words and very simple sentences, for example on signs and posters.', he: 'אני מבין/ה שמות, מילים מוכרות ומשפטים פשוטים מאוד, למשל על שלטים ומודעות.' },
    { sk: 'talk', en: 'I can ask and answer simple questions on very familiar topics, if the other person speaks slowly and helps me.', he: 'אני יכול/ה לשאול ולענות על שאלות פשוטות בנושאים מוכרים מאוד, אם הצד השני מדבר לאט ועוזר לי.' },
    { sk: 'speak', en: 'I can use simple phrases and sentences to say where I live and describe people I know.', he: 'אני יכול/ה להשתמש בביטויים ובמשפטים פשוטים כדי לומר איפה אני גר/ה ולתאר אנשים שאני מכיר/ה.' },
    { sk: 'write', en: 'I can write a short, simple message and fill in a form with my details.', he: 'אני יכול/ה לכתוב הודעה קצרה ופשוטה ולמלא טופס עם הפרטים שלי.' },
  ],
  A2: [
    { sk: 'listen', en: 'I understand common words and phrases about everyday things (family, shopping, work) and the main point of short, clear messages.', he: 'אני מבין/ה מילים וביטויים נפוצים על דברים יומיומיים (משפחה, קניות, עבודה) ואת העיקר בהודעות קצרות וברורות.' },
    { sk: 'read', en: 'I can find what I need in simple everyday texts such as menus, timetables and adverts, and understand short personal messages.', he: 'אני מוצא/ת את מה שאני צריך/ה בטקסטים יומיומיים פשוטים כמו תפריטים, לוחות זמנים ומודעות, ומבין/ה הודעות אישיות קצרות.' },
    { sk: 'talk', en: 'I can manage short everyday exchanges and simple tasks on familiar topics, though I cannot usually keep the conversation going myself.', he: 'אני מסתדר/ת בשיחות יומיומיות קצרות ובמשימות פשוטות בנושאים מוכרים, גם אם בדרך כלל אני לא מצליח/ה להמשיך את השיחה בעצמי.' },
    { sk: 'speak', en: 'I can describe my family, other people, where I live and my work or studies in a few connected sentences.', he: 'אני יכול/ה לתאר את המשפחה שלי, אנשים אחרים, איפה אני גר/ה ואת העבודה או הלימודים שלי בכמה משפטים מחוברים.' },
    { sk: 'write', en: 'I can write short notes and messages, and a very simple personal letter, for example to say thank you.', he: 'אני יכול/ה לכתוב פתקים והודעות קצרים, ומכתב אישי פשוט מאוד, למשל כדי להודות.' },
  ],
};
export const cefrFor = (level, script = false) => (CEFR[level] || CEFR.A1).filter((s) => !script || s.sk === 'read' || s.sk === 'write');

// One run, in numbers: understood (gist and detail together), dictation, speaking (0–3, the mean of the
// self-ratings) and the self-assessment (share of "yes", "with help" counting half). Each null when not asked.
export function scoreRun(run) {
  const pair = (p) => (Array.isArray(p) && p[1] > 0 ? p : null);
  const g = pair(run?.gist), d = pair(run?.detail), x = pair(run?.dict);
  const asked = (g?.[1] || 0) + (d?.[1] || 0);
  const sp = Array.isArray(run?.speak) && run.speak.length ? run.speak.reduce((a, b) => a + b, 0) / run.speak.length : null;
  const a = Array.isArray(run?.cefr?.a) && run.cefr.a.length ? run.cefr.a.reduce((s, v) => s + v / 2, 0) / run.cefr.a.length : null;
  return {
    understood: asked ? ((g?.[0] || 0) + (d?.[0] || 0)) / asked : null,
    right: (g?.[0] || 0) + (d?.[0] || 0), asked,
    dict: x ? x[0] / x[1] : null,
    speak: sp,
    self: a,
  };
}

// Keeps a finished run: the newest RUNS_KEPT of each checkpoint. Clears a "Not now" for it.
export function saveRun(cs, n, run) {
  const b = box(cs);
  const list = (b.runs[n] ||= []);
  list.push(run);
  if (list.length > RUNS_KEPT) list.splice(0, list.length - RUNS_KEPT);
  if (b.later?.n === n) delete b.later;
  return run;
}

// ── The honest level line (B13) ──────────────────────────────────────────────────────────────────────────
// Distinct word forms in the targets of the items met (numbers written as digits left out). A runtime stand-in
// for tools/coverage.mjs, which needs the file system: it counts "estoy" and "estar" twice, so it is divided by
// FORMS_PER_LEMMA for the estimate the screen shows.
// Names are left out, as tools/coverage.mjs leaves them out: the speakers of the conversations and texts, and a
// word written with a capital after the first word of its sentence (not in German, where every noun has one).
const namesCache = new WeakMap();
function speakerNames(course) {
  let set = namesCache.get(course);
  if (set) return set;
  set = new Set();
  for (const s of L.sources(course)) for (const l of s.lines) if (l.who) for (const w of tokens(l.who, course.lang)) set.add(w);
  namesCache.set(course, set);
  return set;
}
function targetWords(text, lang) {
  const german = String(lang).startsWith('de'), out = [];
  for (const sentence of String(text || '').split(/(?<=[.!?…])\s+/)) {
    sentence.split(/\s+/).filter(Boolean).forEach((tok, i) => {
      const name = !german && i > 0 && /^\p{Lu}/u.test(tok.replace(/^[^\p{L}]+/u, ''));
      if (!name) out.push(...tokens(tok, lang));
    });
  }
  return out;
}
export function formsMet(course, cs) {
  const set = new Set(), names = speakerNames(course);
  for (const it of course.items) {
    if (!cs.intro?.[it.id] || it.k === 'l') continue;
    for (const w of targetWords(it.t, course.lang)) if (!/^\d/.test(w) && !names.has(w)) set.add(w);
  }
  return set.size;
}
// Texts read in the literacy course: every unit text (a story, in js/listen.js) and library text finished
// at least once. The unit texts are its main reading, not only the library.
export const textsRead = (course, cs) => L.sources(course).filter((s) => L.heard(cs, s)).length;
export const formsPerLemma = (lang = '') => FORMS_PER_LEMMA[String(lang).slice(0, 2)] || FORMS_PER_LEMMA.other;
export const lemmasOf = (forms, lang = '') => Math.round(forms / formsPerLemma(lang));

// What the line says. Never "you are A1/A2": a level is something a test measures, and this is not one.
//   { kind: 'script' } — a literacy course claims no CEFR level
//   { kind: 'A1' | 'A2', lemmas, hours, bench }  — working toward that level
// "Toward A2" only once all three agree that A1 is in reach: about 700 words, 60 hours (the bottom of the
// Goethe range for A1) and a last checkpoint understood well enough: 70% of a text not heard before, but 90%
// of a conversation heard before (in practice every question), since knowing it already is weaker evidence
// (judgement). A run kept without `fresh` counts as heard before.
export const UNDERSTOOD_MIN = { fresh: 0.7, heard: 0.9 };
export function levelLine({ script = false, lemmas = 0, hours = 0, last = null } = {}) {
  if (script) return { kind: 'script' };
  const und = last ? scoreRun(last).understood : null;
  const bar = last?.fresh === true ? UNDERSTOOD_MIN.fresh : UNDERSTOOD_MIN.heard;
  const a2 = lemmas >= 700 && hours >= BENCH.A1.hours[0] && und != null && und >= bar;
  const kind = a2 ? 'A2' : 'A1';
  return { kind, lemmas, hours, bench: BENCH[kind] };
}

// ── Time: where it goes, and how much (B19) ─────────────────────────────────────────────────────────────
// Time with the language in the app in one course, in the last `span` days (today included; Infinity: all of
// it): the practice time, and the listening of "Play all in a row", which is not practice (no goal, streak or
// pace: store.addKindTime, CODE-2) but is listening — Progress shows it as such and counts it in the hours.
const inApp = (d, courseId) => (d?.by?.[courseId] || 0) + (d?.extraBy?.[courseId] || 0);
export function appMs(days, courseId, { span = Infinity, now = Date.now() } = {}) {
  if (span === Infinity) return Object.values(days || {}).reduce((a, d) => a + inApp(d, courseId), 0);
  let ms = 0;
  for (let i = 0; i < span; i++) ms += inApp(days?.[dayKey(addDays(now, -i))], courseId);
  return ms;
}
export function kindMs(days, courseId, kind, { span = 7, now = Date.now() } = {}) {
  let ms = 0;
  for (let i = 0; i < span; i++) ms += days?.[dayKey(addDays(now, -i))]?.kinds?.[courseId]?.[kind] || 0;
  return ms;
}
// Minutes logged outside the app (state.ext.outside), by kind, in the last `span` days (Infinity: all).
export function outsideMin(list, courseId, { span = Infinity, now = Date.now() } = {}) {
  const since = span === Infinity ? -Infinity : dayStart(now) - (span - 1) * DAY;
  const out = { 'talk-real': 0, 'listen-extra': 0 };
  for (const e of Array.isArray(list) ? list : []) if (e?.course === courseId && e.ts >= since && e.kind in out) out[e.kind] += e.min || 0;
  return out;
}

// Where the time went, in minutes: connected listening (or reading, in the literacy course; the minutes the
// listen screen counts, passed in), speaking in your own words (scenes, a free minute, the tutor by voice),
// the rest of the app (reviews and new items), and logged time outside: real conversations, extra listening.
export function timeSplit({ appMin = 0, connected = 0, open = 0, outside = { 'talk-real': 0, 'listen-extra': 0 } }) {
  const rows = [
    { key: 'connected', min: connected },
    { key: 'open', min: open },
    { key: 'practice', min: Math.max(0, appMin - connected - open) },
    { key: 'talk', min: outside['talk-real'] || 0 },
    { key: 'extra', min: outside['listen-extra'] || 0 },
  ];
  return { rows, total: rows.reduce((a, r) => a + r.min, 0) };
}
// A week's minutes, kept up for a year, in hours.
export const yearHours = (weekMin) => Math.round((weekMin * 52) / 60);

// ── Phrases you can say (B19, the Home headline) ────────────────────────────────────────────────────────
// Production cards the learner would recall now with probability ≥ min, whose last answer was right: what
// they could say today without help. A card marked known at placement and never answered here does not count.
// The last answer comes from the log; one older than the log falls back on the last wrong answer kept
// (cs.miss): a wrong answer at the card's last review means the last answer was wrong.
export function phrasesYouCanSay(course, cs, { log = [], now = Date.now(), min = 0.9 } = {}) {
  const last = new Map();
  for (const r of log) if (Array.isArray(r) && r[1] === course.id) last.set(r[2], r[4]);
  let n = 0;
  for (const it of course.items) {
    const id = it.id + '|p';
    const c = cs.cards?.[id];
    if (!c || !(c.reps > 0) || c.k === 1) continue;
    if (cardR(c, now) < min) continue;
    const ok = last.has(id) ? last.get(id) > 1 : !(cs.miss?.[id] && cs.miss[id].ts >= c.last - 1000);
    if (ok) n++;
  }
  return n;
}

// ── The slow-down hint in weeks (B19, §2) ───────────────────────────────────────────────────────────────
// When reviews fill the day: the date a unit a little way ahead is reached at today's daily time and at a
// longer one, from the new items a day the engine plans for each (engine.newBudget, passed in). Rough: it
// assumes daily practice and today's review load, which grows — so only a gap of a week or more is shown.
// → null | { unit, days, daysLonger }
export function slowWeeks({ course, cs, order = course.units, rateNow, rateLonger, ahead = 3 }) {
  if (!(rateNow > 0) || !(rateLonger > rateNow)) return null;
  const open = order.filter((u) => u.items.some((i) => !cs.intro?.[i.id]));
  if (!open.length) return null;
  const target = open[Math.min(open.length, ahead) - 1];
  let left = 0;
  for (const u of open.slice(0, open.indexOf(target) + 1)) left += u.items.filter((i) => !cs.intro?.[i.id]).length;
  const days = Math.ceil(left / rateNow), daysLonger = Math.ceil(left / rateLonger);
  return days - daysLonger >= 7 ? { unit: target, days, daysLonger } : null;
}

// ── Per-course reset and remove (B21) ───────────────────────────────────────────────────────────────────
// What a course's progress is made of beyond its own state: its attempts in the log (accuracy, pace and
// retention are measured from them) and its milestones ("es:met50"). The days stay: the time was practised,
// and the streak counts every language.
function dropTraces(st, id) {
  st.log = (st.log || []).filter((r) => r[1] !== id);
  for (const m of Object.keys(st.milestones || {})) if (m.startsWith(id + ':')) delete st.milestones[m];
}
// Today's counts of the course go too (CODE-m2): the new items met today (the day's ceiling on them), the
// letters and words met, and "nothing left today" — kept, they made a course started again begin with a day
// already met (Home: "all done") and a ceiling already used up. Its practice time of the last week stays, as
// time practised (the streak, the hours), but is marked as before the restart (store.markRestart): the fresh
// course's daily goal starts at 0 and its pace is measured on its own answers.
function dropToday(st, id, now) {
  markRestart(st.days, id, now);
  const d = st.days?.[dayKey(now)];
  if (!d) return;
  for (const key of ['newBy', 'freeBy', 'wordsBy', 'doneBy']) {
    if (!d[key] || !(id in d[key])) continue;
    if (key === 'newBy') d.new = Math.max(0, (d.new || 0) - (d.newBy[id] || 0));
    delete d[key][id];
    if (!Object.keys(d[key]).length) delete d[key];
  }
}
// Start a course again from its first unit. The skill profile and the goal (what it is learnt for, and the
// track that goes with it) are the learner's, not progress: they stay.
export function resetCourse(st, id, now = Date.now()) {
  const old = st.courses?.[id];
  if (!old) return false;
  const ext = {};
  if (old.ext?.goal) ext.goal = old.ext.goal;
  st.courses[id] = { started: now, profile: { ...old.profile }, cards: {}, intro: {}, units: {}, sk: {}, xp: 0, stories: {}, ext };
  if (Array.isArray(old.track)) st.courses[id].track = old.track.slice();
  dropTraces(st, id);
  dropToday(st, id, now);
  return true;
}
// Remove a course and its progress; the time logged outside the app for it goes too. With no course left,
// the app opens on the first-run setup.
export function removeCourse(st, id, now = Date.now()) {
  if (!st.courses?.[id]) return false;
  delete st.courses[id];
  dropTraces(st, id);
  dropToday(st, id, now);
  if (Array.isArray(st.ext?.outside)) st.ext.outside = st.ext.outside.filter((e) => e.course !== id);
  if (st.course === id) st.course = Object.keys(st.courses)[0] || null;
  if (!st.course) st.onboarded = false;
  return true;
}

// ── Saved data ──────────────────────────────────────────────────────────────────────────────────────────
const pairOk = (p) => Array.isArray(p) && p.length === 2 && p.every((x) => Number.isInteger(x) && x >= 0 && x <= 1000) && p[0] <= p[1];
export function cleanRun(raw) {
  if (!isObj(raw) || !Number.isFinite(raw.ts)) return null;
  const run = { ts: raw.ts, src: typeof raw.src === 'string' ? raw.src.slice(0, 40) : '' };
  if (typeof raw.fresh === 'boolean') run.fresh = raw.fresh;
  for (const k of ['gist', 'detail', 'dict']) if (pairOk(raw[k])) run[k] = raw[k].slice();
  if (Array.isArray(raw.speak)) run.speak = raw.speak.filter((v) => [0, 1, 2, 3].includes(v)).slice(0, 5);
  if (isObj(raw.cefr) && CEFR[raw.cefr.level] && Array.isArray(raw.cefr.a)) run.cefr = { level: raw.cefr.level, a: raw.cefr.a.filter((v) => [0, 1, 2].includes(v)).slice(0, 5) };
  if (Number.isFinite(raw.ms) && raw.ms >= 0) run.ms = Math.min(raw.ms, 3600000);
  return run;
}
export function cleanCheckpoint(raw, { scope = 'course' } = {}) {
  if (scope !== 'course' || !isObj(raw)) return undefined;
  const runs = {};
  for (const [n, list] of Object.entries(isObj(raw.runs) ? raw.runs : {})) {
    if (!/^[1-9]\d?$/.test(n) || !Array.isArray(list)) continue;
    const clean = list.map(cleanRun).filter(Boolean).sort((a, b) => a.ts - b.ts).slice(-RUNS_KEPT);
    if (clean.length) runs[n] = clean;
  }
  const out = { runs };
  const l = raw.later;
  if (isObj(l) && Number.isInteger(l.n) && l.n > 0 && Number.isFinite(l.until)) out.later = { n: l.n, until: l.until };
  const seen = Object.fromEntries(['next', 'done'].filter((k) => Number.isFinite(raw.seen?.[k])).map((k) => [k, raw.seen[k]]));
  if (Object.keys(seen).length) out.seen = seen;
  return out;
}
export function cleanDisplay(raw, { scope = 'global' } = {}) {
  if (scope !== 'global' || !isObj(raw)) return undefined;
  return { text: TEXT_SIZES.includes(raw.text) ? raw.text : 100 };
}
export const textSize = (st) => (TEXT_SIZES.includes(st?.ext?.display?.text) ? st.ext.display.text : 100);

// (registered once, whichever module loads this first)
if (!sanitizer(PKG)) registerSanitizer(PKG, cleanCheckpoint);
if (!sanitizer('display')) registerSanitizer('display', cleanDisplay);
