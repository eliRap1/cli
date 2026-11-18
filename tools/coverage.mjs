// How much language a course holds, unit by unit, and whether a text is readable where it is placed.
//
//   node tools/validate.mjs <course> --coverage      the report (this module does the work)
//
// Known after unit U (in teaching order): the words of every item target, alternative and homophone of the
// units up to and including U, and the words of the conversations of the units before U (heard and read
// already) — the same rule as tools/known.mjs. Numbers and names count as known. A graded library text
// also counts the library texts placed before it.
//
// The report compares that with what people say, from a subtitle frequency list (tools/freq/<id>.txt, see
// its README): the share of the 1,000 and 2,000 most frequent word forms known, and running-text coverage —
// the share of all the words heard in subtitles that are known forms. Lemmas are estimated by folding
// endings with a small table per language (judgement: crude, good enough for trends, not for claims).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { words } from '../js/grade.js';
import { numberWords } from '../js/numbers.js';
import { WORDS_FROM_UNITS } from '../js/engine.js';
import esForms from '../data/forms/es.js';
import deForms from '../data/forms/de.js';
import frForms from '../data/forms/fr.js';
import itForms from '../data/forms/it.js';
import ptForms from '../data/forms/pt.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// ── Known words ──────────────────────────────────────────────────────────────
const tokens = (s, lang) => words(s, lang).split(' ').filter(Boolean);

// Number words count as known (they are drilled apart from the units). Italian drops the last vowel of a
// tens word before a vowel (trent'anni, quarant'anni, cinquant'euro): those count too.
const numbersCache = {};
function numberSet(lang) {
  const id = lang.slice(0, 2);
  if (numbersCache[id]) return numbersCache[id];
  const set = new Set(Array.from({ length: 101 }, (_, n) => numberWords(n, lang)).flat().flatMap((w) => tokens(w, lang)));
  if (id === 'it') for (let n = 20; n <= 90; n += 10) for (const w of numberWords(n, lang)) set.add(w.slice(0, -1));
  return (numbersCache[id] = set);
}

// The word forms a learner knows after the unit at `index`: taught items up to and including it,
// conversations before it (or up to and including it, with stories: 'through'), and library texts placed
// before it (or those listed, for a text checked against the texts before it).
export function knownAfter(course, index, { stories = 'before', library = [] } = {}) {
  const known = new Set();
  const add = (s) => tokens(s, course.lang).forEach((w) => known.add(w));
  for (const u of course.units) {
    if (u.index > index) break;
    for (const it of u.items) if (it.k !== 'l') [it.t, ...it.alt, ...it.hom].forEach(add);
    const heard = stories === 'through' ? u.index <= index : stories === 'before' ? u.index < index : false;
    if (heard && u.story) u.story.lines.forEach((l) => add(l.t));
  }
  for (const text of library) text.lines.forEach((l) => add(l.t));
  return known;
}

// Every speaker of every conversation and text: names, not words to learn.
function speakers(course) {
  const out = new Set();
  for (const u of course.units) for (const l of u.story?.lines || []) if (l.who) tokens(l.who, course.lang).forEach((w) => out.add(w));
  for (const t of course.library || []) for (const l of t.lines || []) if (l.who) tokens(l.who, course.lang).forEach((w) => out.add(w));
  return out;
}

// The words of a text a learner would not know: not known, not a number, not a name. A capital after the
// first word of a sentence marks a name — except in German, where every noun has one: there a capitalised
// word is a name only when the subtitle list does not have it as a common word.
export function unknownIn(text, known, course, { names = speakers(course), freq = null } = {}) {
  const nums = numberSet(course.lang), common = freq ? new Set(freq.rows.map((r) => r.w)) : null;
  const out = [];
  let total = 0;
  for (const { w, name } of wordsOf(text, course.lang, common)) {
    total++;
    if (known.has(w) || /^\d/.test(w) || nums.has(w) || names.has(w) || name) continue;
    out.push(w);
  }
  return { unknown: out, total, pct: total ? (100 * (total - out.length)) / total : 100 };
}

// The words of a text, each with whether it is written as a name: capitalised after the first word of its
// sentence — in German only when the subtitle list (common) does not have it, since nouns are capitalised.
function wordsOf(text, lang, common = null) {
  const german = lang.startsWith('de'), out = [];
  for (const sentence of String(text).split(/(?<=[.!?…])\s+/)) {
    sentence.split(/\s+/).filter(Boolean).forEach((tok, i) => {
      const cap = i > 0 && /^\p{Lu}/u.test(tok.replace(/^[^\p{L}]+/u, ''));
      for (const w of tokens(tok, lang)) out.push({ w, name: cap && (!german || (!!common && !common.has(w))) });
    });
  }
  return out;
}

// ── Library checks ───────────────────────────────────────────────────────────
// Each text must be readable where it is placed: at least 95% known words for listening, 98% for a
// reading text (Russian), with the texts placed before it counted as read. A Russian level-1 text uses only
// letters taught by its unit.
export const LISTEN_MIN = 95, READ_MIN = 98;
export function lettersAfter(course, index) {
  const out = new Set();
  for (const u of course.units) {
    if (u.index > index) break;
    for (const it of u.items) if (it.k === 'l') [...it.t.toLowerCase()].filter((ch) => /\p{L}/u.test(ch)).forEach((ch) => out.add(ch));
  }
  return out;
}
export function checkLibrary(course, { freq = loadFreq(course.id) } = {}) {
  const errs = [];
  const at = (id) => course.unitById[id]?.index ?? -1;
  const texts = (course.library || []).filter((t) => course.unitById[t.after]);
  texts.forEach((text, k) => {
    const index = at(text.after);
    const before = texts.filter((o, j) => at(o.after) < index || (at(o.after) === index && j < k));
    const known = knownAfter(course, index, { library: before });
    const r = unknownIn(text.lines.map((l) => l.t).join(' '), known, course, { freq });
    const min = course.script ? READ_MIN : LISTEN_MIN;
    if (r.pct < min) errs.push(`library ${text.id}: ${r.pct.toFixed(1)}% known at ${text.after} (needs ${min}%); unknown: ${[...new Set(r.unknown)].join(', ')}`);
    if (course.script && text.level === 1) {
      const letters = lettersAfter(course, index);
      const extra = [...new Set([...text.lines.map((l) => l.t).join(' ').toLowerCase().replace(/́/g, '')].filter((ch) => /\p{L}/u.test(ch) && !letters.has(ch)))];
      if (extra.length) errs.push(`library ${text.id}: level 1 uses letters not taught by ${text.after}: ${extra.join(' ')}`);
    }
  });
  return errs;
}

// Words lane: every word of a frame other than the blank is known at the word's unit.
export function checkWords(course) {
  const errs = [];
  for (const w of course.words || []) {
    const u = course.unitById[w.after];
    if (!u || typeof w.frame !== 'string') continue;
    const r = unknownIn(w.frame.replace('___', ' '), knownAfter(course, u.index, { stories: 'through' }), course);
    if (r.unknown.length) errs.push(`words ${w.key}: frame words not known at ${w.after}: ${[...new Set(r.unknown)].join(', ')}`);
  }
  return errs;
}

// ── Words lane, strictly: what the learner has been shown ─────────────────────
// checkWords counts what the other checks count (every accepted wording, every word of a speaker's label). A
// lane word's frame is held to more: its words must have been shown to the learner by the time the word can
// come — when every item of its unit (after) has been met, and not before the lane opens (js/engine.js
// WORDS_FROM_UNITS: the first ten units finished — for a learner who takes them in order, the tenth in teaching
// order); the frame is judged at the later of the two:
//   · the item targets of the units up to and including it (not their alternatives or homophones: an accepted
//     answer is never shown unless the learner types it), with the international words (intl) and numbers;
//   · the conversations of the units before it (a unit's own conversation unlocks the day after its last item,
//     and the word may come first), and their culture notes (shown after the conversation);
//   · the target-language snippets ([[…]]) of the patterns and item notes of the units up to and including it;
//   · the lane's earlier words: those it surely brings first — a smaller rank (the order it brings them in: rank,
//     then file order, js/courses.js), able to come at the same unit or an earlier one (a word placed before the
//     lane opens comes from where it opens). Not a word placed earlier with a larger rank: the lane runs behind
//     the units (a word or so a day), and once both are open the smaller rank comes first;
//   · names: a capitalised word after the first of its sentence (not in German), and the name part of a speaker's
//     label — "Rossi" of "Signora Rossi", "Weber" of "Frau Weber", none of "Una signora", "L'employée" or
//     "Cameriere". Words, not names: a label's first word when it has more than one (L' too), a title, a word in
//     lower case, a word the course writes in lower case, and a one-word label that is a word of the language (a
//     common subtitle form, or in data/forms) the course does not write as a name: capitalised after the first word
//     of a sentence ("Gracias, Rosa."); in German, where nouns have capitals too, a word of data/forms, or a common
//     form the course writes after an article or a possessive ("das Radio"). (A rare role word in none of those
//     lists still passes for a name.)
// The check works on forms: a word shown earlier in another meaning ("mi dai", you give, before "Dai!", come on)
// or a set phrase taught as one later ("mi fa male", "ci vuole") passes it. SENSES lists those the editors have
// found, each with the unit that teaches it; a frame (the word in its place) that holds one earlier is a note too.
// A frame that fails is a note, not an error, with the earliest unit where it would pass (validate.mjs).
// [pattern, the unit that teaches it] per course: a meaning or a set phrase the word forms do not show (judgement;
// content editors add to it — data/FORMAT.md "Known words, strictly").
// (German: the verb forms that go with ihr, you to several friends — those that go with nothing else, and those that
// are also er / sie's: "Wo arbeitet ihr?" and "Wo arbeitet ihr Mann?", where her husband works; the adjectives and
// adverbs after zu, too; the determiners that keep a "zu den …" from reading as zu + a verb)
const DE_IHR_ONLY = 'habt|seid|wart|hattet|könnt|wollt|wisst|müsst|dürft|sollt|möchtet|esst|seht|sprecht|nehmt|fahrt';
const DE_IHR_SHARED = 'kommt|macht|trinkt|wohnt|arbeitet|spielt|lernt|braucht|bleibt|kennt|findet|wartet|sucht|kauft|bestellt|versteht';
// (either case on the first letter: the verb opens a question — "Habt ihr Zeit?")
const anyCase = (list) => list.split('|').map((v) => `[${v[0].toUpperCase()}${v[0]}]${v.slice(1)}`).join('|');
const DE_TOO = 'hoch|viel|wenig|klein|groß|spät|früh|teuer|billig|müde|lang|lange|kurz|alt|jung|kalt|warm|heiß|laut|leise|schnell|langsam|'
  + 'schwer|leicht|weit|nah|voll|leer|dunkel|hell|eng|dick|dünn|schwierig|einfach|gefährlich|oft|selten|stark|schwach|süß|scharf|hart|weich|'
  + 'nett|ernst|kompliziert|anstrengend|stressig|gut|schlecht|krank|nervös|neu|ruhig|wichtig|klar|sicher|trocken|offen';
const DE_DET = 'den|einen|meinen|deinen|seinen|ihren|unseren|euren|keinen|diesen|allen|vielen|anderen|beiden|guten|neuen|alten|netten';
export const SENSES = {
  it: [
    [/(^|[.!?…,;]\s*)(ma\s+)?dai\s*[,.!?…]/iu, 'it17'], // "Dai!", "Ma dai!", "…, dai!": come on (not "mi dai", you give)
    [/\bfa(nno)?\s+male\b/iu, 'it25'], // "mi fa male": it hurts (not "male", bad, nor "fa", makes)
    [/\bci\s+(vuole|vogliono)\b/iu, 'it38'], // "ci vuole un'ora": it takes (not "vuole", wants)
  ],
  // (German writes its nouns with capitals, so these spell the case out: with the i flag \p{Lu} matches any letter)
  de: [
    // ihr = you, to several friends: "Habt ihr Zeit?", "Wann habt ihr Zeit?", "Kommt ihr mit?", "Ihr seid nett", "Wohin
    // geht ihr?", "ihr zwei" — de28 (ihr → euch). Before it, Ihr is only "your" to a stranger (de16: "Wie ist Ihr
    // Name?"). A verb that is also er / sie's, or geht, only where no noun follows ("Wo arbeitet ihr Mann?", "Geht ihr
    // Sohn schon zur Schule?": her). Not "Es geht ihr gut", "Ihr geht's gut" (her, de29).
    [new RegExp(`(?:^|[^\\p{L}])(?:${anyCase(DE_IHR_ONLY)})\\s+ihr(?!\\p{L})`
      + `|(?:^|[^\\p{L}])(?:${anyCase(DE_IHR_SHARED)}|(?<![Ee]s\\s)[Gg]eht)\\s+ihr(?!\\p{L})(?!\\s+\\p{Lu})`
      + `|(?:^|[^\\p{L}])[Ii]hr\\s+(?:${DE_IHR_ONLY}|${DE_IHR_SHARED}|geht(?!['’]?s(?!\\p{L})|\\s+es(?!\\p{L}))|zwei|drei|beide|alle)(?!\\p{L})`, 'u'), 'de28'],
    // ihr = (to) her, the dative: "Es geht ihr nicht gut", "Ihr geht's gut", "Wie geht's ihr?", "Kannst du ihr helfen?",
    // "nett zu ihr", "mit ihr" — de29 (not "ihr Bruder", her brother; not "Ihr Name", your name).
    [/\b(?:[Zz]u|[Mm]it|[Bb]ei|[Vv]on|[Nn]ach|[Ss]eit|[Aa]us|[Gg]egenüber|es|du|[Hh]ilf|helfe|hilft|helfen|[Gg]ib|gebe|gibt|[Ss]ag|sage|sagt|[Zz]eig|zeige|zeigt|[Ss]chreib|schreibe|schreibt|danke|dankt|gefällt|schmeckt|passt|gehört)\s+ihr\b(?!\s+\p{Lu})|\b[Ee]s\s+geht\s+ihr\b|\bIhr\s+geht(?:\s+es\b|['’]?s\b)|\b[Gg]eht['’]s\s+ihr\b/u, 'de29'],
    // zu + an adjective = too: "zu hoch", "zu spät", "zu viel" — de24 (before it zu is only "to": zu Hause, zu mir).
    [new RegExp(`\\b[Zz]u\\s+(?:${DE_TOO})(?!\\p{L})`, 'u'), 'de24'],
    // zu + a verb at the end of its clause: "viele Dinge zu tun", "Lust, ins Kino zu gehen" — de39 (not "zu meinen
    // Eltern", "zu den Nachbarn": a determiner before a noun).
    [new RegExp(`\\b[Zz]u\\s+(?!(?:${DE_DET})\\b)(?:\\p{Ll}+(?:en|ern|eln)|tun|sein)(?=\\s*(?:[.,;:!?…—–)]|$|und\\b|oder\\b|aber\\b))`, 'u'), 'de39'],
    // doch inside a sentence, softening it: "Komm doch mit!", "Das weiß doch jeder" — de22. de14 teaches only "Doch!",
    // the yes to a negative question, which opens its sentence ("Doch, ich habe Zeit!").
    // (not after an interjection: "Ja doch!", "Ach doch")
    [/(?<=\p{L}\s+)(?<!(?:^|[^\p{L}])(?:[Jj]a|[Oo]h|[Aa]ch|[Nn]a)\s+)doch(?!\p{L})/u, 'de22'],
  ],
};
const SNIPPET = /\[\[([^\]]+)\]\]/g;
const snippets = (x) => [x?.en, x?.he].filter((s) => typeof s === 'string').flatMap((s) => [...s.matchAll(SNIPPET)].map((m) => m[1]));
const LABEL_TITLES = new Set(['frau', 'herr', 'dr', 'doktor', 'professor', 'professorin', 'señor', 'señora', 'señorita', 'don', 'doña', 'profesor',
  'profesora', 'madame', 'monsieur', 'mademoiselle', 'signor', 'signora', 'signore', 'signorina', 'senhor', 'senhora', 'dona', 'seu', 'professora']);
const DE_ARTICLES = new Set(('der die das den dem des ein eine einen einem einer eines mein meine meinen meinem meiner meines dein deine ' +
  'deinen deinem deiner sein seine seinen seinem seiner ihr ihre ihren ihrem ihrer unser unsere unseren unserem euer eure').split(' '));
// How a course writes its words (items, conversation lines, library texts): in lower case somewhere ("camarero");
// capitalised after the first word of a sentence ("Gracias, Marta."); after an article or a possessive (German).
function writtenAs(course) {
  const lower = new Set(), named = new Set(), noun = new Set();
  const add = (s) => {
    for (const sentence of String(s || '').split(/(?<=[.!?…])\s+/)) {
      const toks = sentence.split(/\s+/).filter(Boolean).map((tok) => tok.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''));
      toks.forEach((w, i) => {
        const set = /^\p{Ll}/u.test(w) ? lower : i > 0 && /^\p{Lu}/u.test(w) ? named : null;
        for (const x of tokens(w, course.lang)) {
          if (set) set.add(x);
          if (i > 0 && DE_ARTICLES.has(toks[i - 1].toLowerCase())) noun.add(x);
        }
      });
    }
  };
  for (const u of course.units) {
    for (const it of u.items) if (it.k !== 'l') add(it.t);
    for (const l of u.story?.lines || []) add(l.t);
  }
  for (const t of course.library || []) for (const l of t.lines || []) add(l.t);
  return { lower, named, noun };
}
const FORMS = { es: esForms, de: deForms, fr: frForms, it: itForms, pt: ptForms };
const formsCache = {};
const formsOf = (course) => (formsCache[course.id] ||= new Set(tokens(FORMS[String(course.id)] || '', course.lang)));
// The name part of every speaker's label (above). freq: the subtitle list (its common forms), when there is one.
export function speakerNames(course, { freq = loadFreq(course.id) } = {}) {
  const { lower, named, noun } = writtenAs(course), out = new Set(), forms = formsOf(course);
  const common = new Set((freq?.rows || []).map((r) => r.w)), german = String(course.lang).startsWith('de');
  const word = (w) => (german ? forms.has(w) || (common.has(w) && noun.has(w)) : (common.has(w) || forms.has(w)) && !named.has(w));
  const labels = [...course.units.flatMap((u) => u.story?.lines || []), ...(course.library || []).flatMap((t) => t.lines || [])].map((l) => l.who).filter(Boolean);
  for (const who of new Set(labels)) {
    const toks = String(who).split(/[\s'’]+/).map((tok) => tok.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '')).filter(Boolean);
    toks.forEach((tok, i) => {
      if ((toks.length > 1 && i === 0) || !/^\p{Lu}/u.test(tok)) return;
      for (const w of tokens(tok, course.lang)) if (!LABEL_TITLES.has(w) && !(toks.length === 1 && (lower.has(w) || word(w)))) out.add(w);
    });
  }
  return out;
}
// The word forms shown to a learner when every item of the unit at `index` is met; `lane`: the lane's words
// shown before then (by default, those placed at an earlier unit; checkWordsStrict passes those the lane surely
// brings before the word it checks).
export function shownAfter(course, index, { lane = null } = {}) {
  const known = new Set();
  const add = (s) => tokens(s, course.lang).forEach((w) => known.add(w));
  (Array.isArray(course.intl) ? course.intl : []).forEach(add);
  for (const u of course.units) {
    if (u.index > index) break;
    for (const it of u.items) {
      if (it.k === 'l') continue;
      add(it.t);
      snippets(it.n).forEach(add);
    }
    snippets(u.pattern).forEach(add);
    if (u.index < index) {
      for (const l of u.story?.lines || []) add(l.t);
      snippets(u.culture).forEach(add);
    }
  }
  const at = (w) => course.unitById[w?.after]?.index ?? Infinity;
  for (const w of lane || (course.words || []).filter((w) => at(w) < index)) if (typeof w?.t === 'string') add(w.t);
  return known;
}
// → [notes]: each lane word whose frame holds a word not shown when it can come (or a meaning or set phrase of
// SENSES taught later), with the earliest unit it would pass at. from: the units finished when the lane opens.
export function checkWordsStrict(course, { from = WORDS_FROM_UNITS } = {}) {
  const notes = [], names = speakerNames(course), words = (course.words || []).filter((w) => w && typeof w.frame === 'string');
  // (the lane opens with `from` units finished: for a learner in order, at the from-th in teaching order)
  const open = course.units[Math.min(from, course.units.length) - 1]?.index ?? -1;
  // (a word without after comes from the start; one whose unit is not in the course never comes: js/engine.js
  // nextWords — and none before the lane opens)
  const at = (w) => Math.max(open, w.after ? course.unitById[w.after]?.index ?? Infinity : -1);
  // (the lane's order, as js/courses.js builds it: rank, then file order)
  const rankOf = (w) => (Number.isFinite(w.rank) ? w.rank : 1e9);
  const pos = new Map(words.map((w, i) => ({ w, i })).sort((a, b) => rankOf(a.w) - rankOf(b.w) || a.i - b.i).map(({ w }, k) => [w, k]));
  const senses = (SENSES[course.id] || []).map(([re, unit]) => ({ re, unit: course.unitById[unit] })).filter((x) => x.unit);
  const fails = (w, index) => {
    const before = words.filter((o) => o !== w && at(o) <= index && pos.get(o) < pos.get(w));
    const missing = [...new Set(unknownIn(w.frame.replace('___', ' '), shownAfter(course, index, { lane: before }), course, { names }).unknown)];
    const said = w.frame.replace('___', String(w.t));
    const later = senses.filter((x) => x.unit.index > index && x.re.test(said)).map((x) => `"${said.match(x.re)[0].replace(/^[\s.!?…,;]+|[\s.!?…,;]+$/gu, '')}" in this sense is taught at ${x.unit.id}`);
    return { missing, later, n: missing.length + later.length };
  };
  for (const w of words) {
    const u = course.unitById[w.after];
    if (!u) continue;
    const index = at(w), { missing, later, n } = fails(w, index);
    if (!n) continue;
    const pass = course.units.find((v) => v.index > index && !fails(w, v.index).n);
    const by = course.units.find((v) => v.index === index)?.id, opens = index > u.index ? 'where the lane opens; ' : '';
    const parts = [...(missing.length ? [`frame words not shown by ${by} (${opens}only in an accepted answer, a speaker's label or later): ${missing.join(', ')}`] : []), ...later];
    notes.push(`words ${w.key}: ${parts.join('; ')} — ${pass ? `passes from ${pass.id}` : 'passes at no unit: change the frame'}`);
  }
  return notes;
}

// Drills: the sentence to change uses known words only; what it becomes may hold the changed words
// (warnings, not errors: the drill teaches the new form).
export function checkDrills(course) {
  const errs = [], warns = [];
  for (const u of course.units) {
    const known = knownAfter(course, u.index, { stories: 'through' });
    for (const d of u.drills || []) {
      if (typeof d.from !== 'string' || typeof d.to !== 'string') continue;
      const from = unknownIn(d.from, known, course);
      if (from.unknown.length) errs.push(`${u.id} drill ${d.id}: "from" words not known: ${[...new Set(from.unknown)].join(', ')}`);
      const fromWords = new Set(tokens(d.from, course.lang));
      const to = unknownIn(d.to, known, course).unknown.filter((w) => !fromWords.has(w));
      if (to.length) warns.push(`${u.id} drill ${d.id}: "to" holds words not taught yet: ${[...new Set(to)].join(', ')}`);
    }
  }
  return { errs, warns };
}

// ── Lemmas (estimated) ───────────────────────────────────────────────────────
// Endings folded per language, longest first, keeping a stem of at least three letters. It merges quiero /
// quieres / quiere but not quiero / queremos, and the odd unrelated pair: a trend measure only.
const SUFFIXES = {
  es: ['aciones', 'iéndose', 'ándose', 'amente', 'ación', 'ábamos', 'íamos', 'asteis', 'isteis', 'aron', 'ieron', 'iendo', 'yendo', 'ando', 'mente',
    'aban', 'ados', 'adas', 'idos', 'idas', 'amos', 'emos', 'imos', 'aste', 'iste', 'aba', 'ían', 'ado', 'ada', 'ido', 'ida', 'ía', 'ar', 'er', 'ir',
    'as', 'es', 'os', 'an', 'en', 'é', 'ó', 'í', 'a', 'e', 'o', 's'],
  pt: ['ávamos', 'íamos', 'aram', 'eram', 'iram', 'ando', 'endo', 'indo', 'ados', 'adas', 'idos', 'idas', 'amos', 'emos', 'imos', 'ões', 'ado', 'ada',
    'ido', 'ida', 'ava', 'ia', 'ão', 'ar', 'er', 'ir', 'am', 'em', 'as', 'es', 'os', 'ou', 'eu', 'iu', 'a', 'e', 'o', 's'],
  it: ['iamo', 'ando', 'endo', 'ammo', 'emmo', 'immo', 'are', 'ere', 'ire', 'ate', 'ete', 'ite', 'ano', 'ono', 'ato', 'ata', 'ati', 'uto', 'uta', 'iti',
    'ito', 'ita', 'avo', 'evo', 'ivo', 'ò', 'à', 'ì', 'a', 'e', 'i', 'o'],
  fr: ['issons', 'issez', 'issent', 'aient', 'erons', 'erez', 'eront', 'ions', 'iez', 'ais', 'ait', 'ant', 'ent', 'ons', 'ées', 'és', 'ée', 'ez',
    'er', 'ir', 're', 'es', 'é', 'e', 's', 'x', 't'],
  de: ['ungen', 'heiten', 'keiten', 'lichen', 'ung', 'heit', 'keit', 'lich', 'isch', 'test', 'ten', 'ern', 'est', 'en', 'er', 'es', 'em', 'st', 'te',
    'e', 'n', 's', 't'],
  ru: ['ться', 'тся', 'ами', 'ями', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ешь', 'ишь', 'ете', 'ите', 'ешься', 'ют', 'ят', 'ут', 'ат', 'ет', 'ит',
    'ем', 'им', 'ой', 'ей', 'ий', 'ый', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ам', 'ям', 'ах', 'ях', 'ом', 'ов', 'ев', 'ть', 'сь', 'ся', 'ла', 'ло',
    'ли', 'л', 'а', 'я', 'о', 'е', 'у', 'ю', 'ы', 'и', 'ь', 'й'],
};
// The most frequent irregular verbs and the articles, whose forms no ending table can fold (soy / eres / es,
// bin / ist / sind, der / die / das). Each line: lemma, then its forms.
const IRREGULAR = {
  es: `ser soy eres es somos sois son era eras éramos eran fui fuiste fue fuimos fueron sea seas sean sido siendo
    estar estoy estás está estamos estáis están estaba estaban estuve estuvo esté estés
    ir voy vas va vamos vais van iba ibas íbamos iban vaya vayas vayamos ido yendo
    tener tengo tienes tiene tenemos tienen tenía tuve tuvo tenga tengas tenido
    haber he has ha hemos han había hay haya habido
    hacer hago haces hace hacemos hacen hacía hice hizo hecho haga hagas haz
    poder puedo puedes puede podemos pueden podía pude pudo pueda podido
    querer quiero quieres quiere queremos quieren quería quise quiso quiera
    decir digo dices dice decimos dicen dije dijo dicho diga dime
    venir vengo vienes viene venimos vienen vine vino venga ven
    saber sé sabes sabe sabemos saben sabía supe supo sepa
    el el la los las lo
    un un una unos unas uno`,
  pt: `ser sou és é somos são era eras éramos eram fui foi fomos foram seja sido
    estar estou estás está estamos estão estava estavam estive esteve esteja tô tá
    ir vou vais vai vamos vão ia íamos iam
    ter tenho tens tem temos têm tinha tive teve tenha tido
    fazer faço fazes faz fazemos fazem fazia fiz fez feito faça
    poder posso podes pode podemos podem podia pude pôde possa
    querer quero queres quer queremos querem queria quis
    o o a os as
    um um uma uns umas`,
  it: `essere sono sei è siamo siete era eri eravamo erano fui fu stato stata stati sia
    avere ho hai ha abbiamo avete hanno aveva avevo ebbi ebbe avuto abbia
    andare vado vai va andiamo andate vanno andava andato andata vada
    fare faccio fai fa facciamo fate fanno faceva fatto fatta faccia
    potere posso puoi può possiamo potete possono poteva potuto possa
    volere voglio vuoi vuole vogliamo volete vogliono voleva voluto voglia
    stare sto stai sta stiamo state stanno stava stato
    il il lo la i gli le l
    un un uno una`,
  fr: `être suis es est sommes êtes sont étais était étions étiez étaient été sois soit soyez
    avoir ai as a avons avez ont avais avait avions aviez avaient eu aie ait ayez
    aller vais vas va allons allez vont allais allait allé allée aille
    faire fais fait faisons faites font faisais faisait
    pouvoir peux peut pouvons pouvez peuvent pouvais pouvait pu puisse
    vouloir veux veut voulons voulez veulent voulais voulait voulu veuille
    le le la les l
    un un une des`,
  de: `sein bin bist ist sind seid war warst waren wart gewesen sei
    haben habe hab hast hat habt hatte hattest hatten gehabt hätte
    werden werde wirst wird werdet wurde wurden geworden würde würdest würden
    können kann kannst könnt konnte konnten könnte
    müssen muss musst müsst musste mussten müsste
    wollen will willst wollt wollte wollten
    der der die das den dem des
    ein ein eine einen einem einer eines`,
  ru: `быть был была было были буду будешь будет будем будете будут есть
    я я меня мне мной
    ты ты тебя тебе тобой
    он он его ему им нём она её ей ею ней
    мы мы нас нам нами
    вы вы вас вам вами
    они они их им ими них`,
};
const IRREGULAR_MAP = Object.fromEntries(Object.entries(IRREGULAR).map(([id, text]) => [id, new Map(text.trim().split(/\n\s*/).flatMap((line) => {
  const [head, ...forms] = line.trim().split(/\s+/);
  return forms.map((f) => [f, head]);
}))]));

export function lemma(form, lang) {
  const id = lang.slice(0, 2);
  const irregular = IRREGULAR_MAP[id]?.get(form);
  if (irregular) return `${irregular}*`;
  let w = form;
  // (German participles: gemacht → mach)
  if (id === 'de' && /^ge\p{L}{4,}t$/u.test(w)) w = w.slice(2);
  for (const s of SUFFIXES[id] || []) if (w.length - s.length >= 3 && w.endsWith(s)) return w.slice(0, -s.length);
  return w;
}

// ── Frequency lists ──────────────────────────────────────────────────────────
// tools/freq/<id>.txt: "form count" lines, the first 5,000 forms, and a "# tokens N" header giving the
// occurrences of the first 20,000 (the denominator for running-text coverage). null when the file is missing.
export function loadFreq(id, dir = path.join(HERE, 'freq')) {
  const file = path.join(dir, `${id}.txt`);
  if (!fs.existsSync(file)) return null;
  const rows = [];
  let total = 0;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const t = /^#\s*tokens\s+(\d+)/.exec(line);
    if (t) total = Number(t[1]);
    if (!line.trim() || line.startsWith('#')) continue;
    const [w, n] = line.trim().split(/\s+/);
    rows.push({ w: w.toLowerCase(), n: Number(n) });
  }
  return { rows, total: total || rows.reduce((a, r) => a + r.n, 0) };
}

// ── The report ───────────────────────────────────────────────────────────────
// Per unit (teaching order), cumulative: forms taught, new forms, estimated lemmas, share of the top 1,000
// and 2,000 subtitle forms known, running-text coverage, conversation words; and the frequent forms missing.
// The same again with the words lane (data/<id>-words.js): the lane's words placed at or before the unit count
// as known too (lane*: words, forms, lemmas, top1k, top2k, text) — receptive words, met in a sentence and
// understood, never said. The units-only figures stay the course's size (README.md); the lane's are beside them.
// gaps: the frequent forms the units do not teach; laneGaps: those the lane does not hold either (where the
// lane's next words come from).
export function report(course, { freq = loadFreq(course.id), missing = 300 } = {}) {
  const lang = course.lang, names = speakers(course), nums = numberSet(lang);
  // (a subtitle form is known when each of its pieces is: c'est → c + est)
  const covered = (known, w) => tokens(w, lang).every((p) => known.has(p) || nums.has(p));
  const taughtOf = (u) => u.items.filter((it) => it.k !== 'l').flatMap((it) => [it.t, ...it.alt, ...it.hom]).flatMap((s) => tokens(s, lang));
  // (the item targets alone, without alternatives, homophones, numbers and names: how course sizes are
  // given elsewhere — lemmas of the target sentences — so the two can be compared)
  const common = freq ? new Set(freq.rows.map((r) => r.w)) : null;
  const targetsOf = (u) => u.items.filter((it) => it.k !== 'l').flatMap((it) => wordsOf(it.t, lang, common))
    .filter(({ w, name }) => !name && !names.has(w) && !/\d/.test(w)).map(({ w }) => w);
  const taught = new Set(), targets = new Set();
  // (the words lane, by the unit each word waits for: its word only — the rest of its frame is known there)
  const laneAt = new Map();
  for (const w of course.words || []) {
    const u = course.unitById[w?.after];
    if (!u || typeof w.t !== 'string') continue;
    if (!laneAt.has(u.id)) laneAt.set(u.id, []);
    laneAt.get(u.id).push(w);
  }
  const lane = new Set();
  let laneWords = 0;
  const rows = [];
  let storyTotal = 0;
  for (const u of course.units) {
    const before = taught.size;
    for (const w of taughtOf(u)) if (!names.has(w) && !/^\d/.test(w)) taught.add(w);
    for (const w of targetsOf(u)) targets.add(w);
    for (const w of laneAt.get(u.id) || []) { laneWords++; for (const f of tokens(w.t, lang)) lane.add(f); }
    const known = knownAfter(course, u.index, { stories: 'through' });
    const withLane = new Set([...known, ...lane]);
    const storyWords = u.story ? u.story.lines.reduce((n, l) => n + tokens(l.t, lang).length, 0) : 0;
    storyTotal += storyWords;
    const both = new Set([...taught, ...lane]);
    const row = { unit: u.id, newForms: taught.size - before, forms: taught.size, lemmas: new Set([...taught].map((w) => lemma(w, lang))).size,
      targetLemmas: new Set([...targets].map((w) => lemma(w, lang))).size, storyWords, storyTotal,
      laneWords, laneForms: both.size, laneLemmas: new Set([...both].map((w) => lemma(w, lang))).size,
      laneTargetLemmas: new Set([...targets, ...lane].map((w) => lemma(w, lang))).size };
    if (freq) {
      const share = (set, n) => (100 * freq.rows.slice(0, n).filter((r) => covered(set, r.w)).length) / Math.min(n, freq.rows.length);
      const text = (set) => (100 * freq.rows.filter((r) => covered(set, r.w)).reduce((a, r) => a + r.n, 0)) / freq.total;
      row.top1k = share(known, 1000);
      row.top2k = share(known, 2000);
      row.text = text(known);
      row.laneTop1k = share(withLane, 1000);
      row.laneTop2k = share(withLane, 2000);
      row.laneText = text(withLane);
    }
    rows.push(row);
  }
  const last = course.units.length ? knownAfter(course, course.units[course.units.length - 1].index, { stories: 'through' }) : new Set();
  const lastLane = new Set([...last, ...lane]);
  const gaps = freq ? freq.rows.filter((r) => !covered(last, r.w)).slice(0, missing).map((r) => r.w) : [];
  const laneGaps = freq ? freq.rows.filter((r) => !covered(lastLane, r.w)).slice(0, missing).map((r) => r.w) : [];
  return { rows, gaps, laneGaps, lane: laneWords, freq: !!freq };
}

const pad = (x, n) => String(x).padStart(n);
const pct = (x) => (x === undefined ? '    —' : `${x.toFixed(1)}%`.padStart(6));
export function printReport(course, out = console.log) {
  const r = report(course);
  out(`${course.id} — word forms known after each unit (items with their alternatives; conversations count once heard)`);
  out(`${r.lane ? 'with the words lane: its words placed by then (lane), and the forms, lemmas and coverage with them (+)' : '(no words lane yet)'}`);
  out(`unit   new  forms  lemmas~   top1k   top2k    text   conversation words (unit / so far)${r.lane ? '    lane  forms+ lemmas+  top1k+  top2k+   text+' : ''}`);
  for (const x of r.rows) {
    const plus = r.lane ? `   ${pad(x.laneWords, 5)} ${pad(x.laneForms, 7)} ${pad(x.laneLemmas, 7)}  ${pct(x.laneTop1k)}  ${pct(x.laneTop2k)}  ${pct(x.laneText)}` : '';
    out(`${x.unit.padEnd(5)} ${pad(x.newForms, 4)} ${pad(x.forms, 6)} ${pad(x.lemmas, 8)}  ${pct(x.top1k)}  ${pct(x.top2k)}  ${pct(x.text)}   ${pad(x.storyWords, 5)} / ${String(x.storyTotal).padEnd(6)}${plus}`);
  }
  const end = r.rows[r.rows.length - 1];
  if (end) {
    out(`total: ${end.forms} forms, about ${end.lemmas} lemmas with the alternatives (A1 ≈ 700–800 reachable lemmas, A2 ≈ 1,500: judgement, research-sla);`);
    out(`       about ${end.targetLemmas} lemmas in the item targets alone (no alternatives, no names: the measure behind the word counts in README.md);`);
    out(`       ${end.storyTotal} words of conversation${r.freq ? `; ${end.text.toFixed(1)}% of running subtitle text known (comfortable listening needs ~95%)` : ''}.`);
    if (r.lane) {
      const share = r.freq ? `; top 1,000 forms ${end.top1k.toFixed(1)}% → ${end.laneTop1k.toFixed(1)}%, top 2,000 ${end.top2k.toFixed(1)}% → ${end.laneTop2k.toFixed(1)}%, running subtitle text ${end.text.toFixed(1)}% → ${end.laneText.toFixed(1)}%` : '';
      out(`with the words lane (${end.laneWords} words, understood in a known sentence, never said): ${end.laneForms} forms, about ${end.laneLemmas} lemmas with the alternatives,`);
      out(`       about ${end.laneTargetLemmas} in the item targets and the lane's words${share}.`);
      out('       (the units-only figures above stay the course\'s size: the lane adds words to understand, not to say)');
    }
  }
  if (!r.freq) {
    out(`(no frequency list: tools/freq/${course.id}.txt is missing — see tools/freq/README.md for how to fetch it)`);
    return r;
  }
  if (r.lane) {
    out(`the ${r.laneGaps.length} most frequent subtitle forms not known yet, the words lane's counted (the lane's next words come from here; most frequent first):`);
    for (let i = 0; i < r.laneGaps.length; i += 15) out('  ' + r.laneGaps.slice(i, i + 15).join(' '));
  } else {
    out(`the ${r.gaps.length} most frequent subtitle forms not known yet (most frequent first):`);
    for (let i = 0; i < r.gaps.length; i += 15) out('  ' + r.gaps.slice(i, i + 15).join(' '));
  }
  return r;
}
