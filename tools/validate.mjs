// Validates course data files: node tools/validate.mjs [es de ru …] [--coverage] [--write-keys] [--write-catalogue]
//
// Checks the shape of every field documented in data/FORMAT.md — units and items, stories, the graded
// library, scenes, sound contrasts and the words lane — that every id named resolves, that every prompt
// shown has its Hebrew, and that each library text and words-lane frame is readable where it is placed (and notes
// a frame that holds a word not yet shown to the learner there: tools/coverage.mjs checkWordsStrict).
// --coverage also prints the coverage report (tools/coverage.mjs): word forms, estimated lemmas and the
// share of everyday speech known after each unit, with and without the words lane.
// Keys are permanent: once data/keys.json exists, an item, conversation line, drill or words-lane word whose
// sentence changed under its key is a problem (keyProblems). --write-keys records the current keys there: the new
// ones, and the changes it prints (a correction of the same sentence, accepted on purpose).
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

// (run as a command; imported — tests/w3data.test.mjs — it only lends the checks it exports)
const main = !!process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const args = main ? process.argv.slice(2) : [];
const coverage = args.includes('--coverage');
const writeKeys = args.includes('--write-keys');
const named = args.filter((a) => !a.startsWith('--'));
const ids = !main ? [] : named.length ? named : ['es', 'de', 'ru', 'fr', 'it', 'pt'];
let failed = false;
const strip = (s) => s.toLowerCase().replace(/[¿¡?!.,;:"'«»—–()…]/g, ' ').replace(/\s+/g, ' ').trim();
const load = async (file) => (await import(pathToFileURL(path.resolve('data', file)).href)).default;
const exists = (file) => fs.existsSync(path.resolve('data', file));

const hebrew = (s) => typeof s === 'string' && /[֐-׿]/.test(s);
const text = (s) => typeof s === 'string' && s.trim().length > 0;
// An interface text: English and Hebrew.
const pair = (x) => !!x && text(x.en) && hebrew(x.he);
const strings = (a) => Array.isArray(a) && a.every(text);
const KEY = /^[a-z0-9_]+$/, SLUG = /^[a-z][a-z0-9-]*$/, TOPIC = /^[a-z][a-z0-9 -]*$/;
const ITEM_EXTRAS = ['n', 'alt', 'c', 'k', 'say', 'st', 'hom', 'g', 'hf', 'me'];
const LIBRARY_KINDS = ['dialogue', 'message', 'voicemail', 'notice', 'menu', 'monologue', 'story', 'news'];
const SLOTS = ['number', 'name', 'place', 'time'];
// Units that existed before every question item had to come with its replies: questions in later units
// need them (the answer-it step and Quick questions are built from replies). Russian has none yet (P3).
const REPLIES_FROM = { es: 41, de: 16, fr: 9, it: 9, pt: 9 };

// intl: international words a learner knows untaught (pizza, taxi), known from the first unit by tools/known.mjs.
// → [problems], [notes]
export function intlProblems(intl) {
  const ok = Array.isArray(intl) && intl.every((w) => typeof w === 'string' && /^\p{Ll}[\p{Ll}'’-]*$/u.test(w)) && new Set(intl).size === intl.length;
  return [ok ? [] : ['intl must be a list of distinct words in lower case, one word each (pizza, taxi)'],
    Array.isArray(intl) && intl.length > 30 ? [`intl lists ${intl.length} words: keep it to the few every learner knows`] : []];
}
// A story line's alt: other wordings of the line, right when it comes back as a sentence to say (a word order:
// "Chi è lei?" for "Lei chi è?"), each different from the line and from each other; never on a line wrong on
// purpose (nx). → [problems]
export function lineAltProblems(l, where = 'line') {
  if (l?.alt === undefined) return [];
  const out = [];
  if (!(strings(l.alt) && l.alt.length > 0 && new Set(l.alt.map((a) => strip(a))).size === l.alt.length && l.alt.every((a) => strip(a) !== strip(l.t || '')))) {
    out.push(`${where}: alt must be a list of other wordings of the line, each different from it`);
  }
  if (l.nx) out.push(`${where}: a line wrong on purpose (nx) has no alt`);
  return out;
}

// A story line's Hebrew prompts by the learner's gender, used when the line is practised as the learner's own (js/engine.js
// promptOf): hf for a woman, where `he` speaks as a man ("אני עייף" → "אני עייפה"), and hm for a man, where `he` is a
// woman's ("אני צמאה" → "אני צמא"). Each only where the Hebrew differs: Hebrew, different from `he` and from each
// other. → [problems]
export function linePromptProblems(l, where = 'line') {
  const out = [];
  for (const [k, who] of [['hf', 'a woman'], ['hm', 'a man']]) {
    if (l?.[k] === undefined) continue;
    if (!hebrew(l[k]) || !hebrew(l.he) || l[k].trim() === String(l.he).trim()) out.push(`${where}: ${k} must be the Hebrew prompt for ${who}, only where it differs from he`);
  }
  if (typeof l?.hf === 'string' && typeof l?.hm === 'string' && l.hf.trim() === l.hm.trim()) out.push(`${where}: hf and hm are the same: give he alone`);
  return out;
}

// A drill's answer in the speaker's other gender (data/FORMAT.md, drills): toF, the answer as a woman says it where
// `to` is a man's; toM, the other way round. One of them, a sentence other than `to` and `from`. → [problems]
export function drillGenderProblems(d, where = 'drill') {
  const out = [];
  for (const k of ['toF', 'toM']) {
    if (d?.[k] !== undefined && !(text(d[k]) && d[k].trim() !== String(d.to || '').trim() && d[k].trim() !== String(d.from || '').trim())) {
      out.push(`${where}: ${k} must be the answer as ${k === 'toF' ? 'a woman' : 'a man'} says it, a sentence other than to and from`);
    }
  }
  if (d?.toF !== undefined && d?.toM !== undefined) out.push(`${where}: give toF (to is a man's) or toM (to is a woman's), not both`);
  return out;
}

// A story line's alt speaks to the listener as the line does: never formally and as a friend in one breath ("Pardon,
// madame… Excuse-moi, …", "Perdona, señor") where the line keeps one register. registersOf: js/courses.js. → [notes]
export function lineAltRegisterNotes(l, lang, registersOf, where = 'line') {
  const lid = String(lang || '').slice(0, 2).toLowerCase();
  const mixed = (x) => { const r = registersOf(lid, x); return r.has('f') && r.has('i'); };
  if (!Array.isArray(l?.alt) || typeof l.t !== 'string' || mixed(l.t)) return [];
  return l.alt.filter((a) => typeof a === 'string' && mixed(a))
    .map((a) => `${where}: alt "${a}" speaks to someone both formally and as a friend, where the line keeps to one register`);
}

// Library texts a checkpoint could play without a line to dictate (dictationLine, js/checkpoint.js: 3–9 words, or
// 2–12, with no glossed word). → [notes]
export function dictationProblems(course, dictationLine) {
  return (course.library || []).filter((tx) => dictationLine(course, tx) < 0)
    .map((tx) => `library ${tx.id}: no line a checkpoint can dictate (3–9 words, or 2–12, with no glossed word): add one`);
}

// ── Permanent keys (fix plan: CODE-3, CODE-m4) ──
// Progress is stored under an item's id, a conversation line's (`es05:~3`, the line's place in its story:
// js/courses.js), a drill's (`es02:d:eres_de_aqui`, its answer) and a words-lane word's (`es-w:casa`): a key must
// keep its sentence, or a learner's memory of one sentence is asked as another (a learner's "¿Cómo vas a ir?" under
// es16:como_q would be asked as "¿Cómo?"; "¿Cómo?" alone got a key of its own, es16:como_solo). data/keys.json holds,
// per course, every such id published with its sentence, normalised (keyText: case, punctuation and apostrophes do
// not count).
export const KEYS_FILE = 'keys.json';
export const keyText = (s) => String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// { id: normalised sentence } for a built course (js/courses.js): its items, conversation lines, drills and words.
export function courseKeys(course, norm = keyText) {
  const out = {};
  for (const it of [...(course.items || []), ...(course.transfer || []), ...(course.drillItems || []), ...(course.wordItems || [])]) {
    if (typeof it?.id === 'string' && typeof it.t === 'string' && !it.own) out[it.id] = norm(it.t, course.lang);
  }
  return out;
}
// The keys of a built course against the saved ones (saved: { id: sentence } of this course) → { errs, notes }:
// a sentence changed under its key is a problem; a saved key that is gone is a note (progress stored under it
// is no longer asked — never reuse it).
export function keyProblems(course, saved, norm = keyText) {
  const errs = [], notes = [];
  if (!saved || typeof saved !== 'object') return { errs, notes };
  const now = courseKeys(course, norm);
  for (const [id, text] of Object.entries(now)) {
    if (typeof saved[id] !== 'string' || saved[id] === text) continue;
    errs.push(`${id}: a key keeps its sentence, but this one changed ("${saved[id]}" → "${text}"). Give the new sentence a new key `
      + `(a conversation line's key is its place in the story: add lines after the others, not between them); if it is the same `
      + `sentence corrected, accept it with --write-keys`);
  }
  const gone = Object.keys(saved).filter((id) => !(id in now));
  if (gone.length) notes.push(`${gone.length} key(s) of data/keys.json are gone (the progress stored under them is no longer asked; never reuse them): ${gone.slice(0, 12).join(', ')}${gone.length > 12 ? ' …' : ''}`);
  // (a key not recorded yet is not protected: the words lane's were left out until round 3 — record each once published)
  const fresh = Object.keys(now).filter((id) => typeof saved[id] !== 'string');
  if (fresh.length) notes.push(`${fresh.length} key(s) not in data/keys.json yet, so a change of their sentence goes unseen: ${fresh.slice(0, 12).join(', ')}${fresh.length > 12 ? ' …' : ''} — record them with --write-keys once they are published`);
  return { errs, notes };
}
// The saved keys merged with a course's current ones: new keys added, changed sentences taken as they are now, and
// keys that are gone kept (so that they are never reused for another sentence). → { keys, changed: [ids] }
export function mergeKeys(saved, current) {
  const keys = { ...(saved || {}) }, changed = [];
  for (const [id, text] of Object.entries(current)) {
    if (typeof keys[id] === 'string' && keys[id] !== text) changed.push(id);
    keys[id] = text;
  }
  return { keys: Object.fromEntries(Object.entries(keys).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))), changed };
}
// ── The catalogue (js/catalogue.js) ──
// What the app shows of every course before it loads one (the language picker, Home, Settings): its name, script,
// blurb and size, and the data files js/courses.js loadCourse imports for it, in this order (sw.js COURSE_FILES
// caches the same). Made from the course files: --write-catalogue writes it again after a course has grown, and
// tests/lazy.test.mjs checks that it matches them.
export const CATALOGUE_IDS = ['es', 'de', 'ru', 'fr', 'it', 'pt'];
const REPO = new URL('..', import.meta.url);
const repoFile = (f) => new URL(f, REPO);
export async function catalogueOf(ids = CATALOGUE_IDS) {
  const out = [];
  for (const id of ids) {
    const files = [`${id}.js`, `${id}2.js`, `${id}-stories.js`, `${id}-library.js`, `${id}-scenes.js`, `${id}-sounds.js`, `${id}-words.js`, `forms/${id}.js`]
      .map((f) => 'data/' + f).filter((f) => fs.existsSync(repoFile(f)));
    const raw = (await import(repoFile(`data/${id}.js`).href)).default;
    const more = files.includes(`data/${id}2.js`) ? (await import(repoFile(`data/${id}2.js`).href)).default.units : [];
    const units = [...raw.units, ...more];
    out.push({
      id, lang: raw.lang, native: raw.native, name: { en: raw.name.en, he: raw.name.he }, script: !!raw.script,
      blurb: { en: raw.blurb.en, he: raw.blurb.he }, units: units.length, items: units.reduce((a, u) => a + u.items.length, 0), files,
    });
  }
  return out;
}
export const catalogueSource = (list) => [
  '// The courses, without their data: what the language picker, Home and Settings show before a course is loaded, and',
  '// the files js/courses.js loadCourse imports for each (sw.js COURSE_FILES caches the same, per course).',
  '// Made from the course files by `node tools/validate.mjs --write-catalogue` (run it after a course has grown);',
  '// tests/lazy.test.mjs checks that it matches them.',
  'export default [',
  ...list.map((c) => `  ${JSON.stringify(c)},`),
  '];',
  '',
].join('\n');
const writeCatalogue = args.includes('--write-catalogue');
if (main && writeCatalogue) {
  fs.writeFileSync(repoFile('js/catalogue.js'), catalogueSource(await catalogueOf()));
  console.log('js/catalogue.js written');
}

const keysPath = () => path.resolve('data', KEYS_FILE);
const savedKeys = main && fs.existsSync(keysPath()) ? JSON.parse(fs.readFileSync(keysPath(), 'utf8')) : null;
const nextKeys = savedKeys ? { ...savedKeys } : {};

// A conversation's or text's comprehension questions (also used by stories).
function checkQuestions(qs, nLines, where, need) {
  need(Array.isArray(qs), `${where}: questions must be a list`);
  for (const [k, q] of (Array.isArray(qs) ? qs : []).entries()) {
    const at = `${where} question ${k + 1}`;
    need(pair(q?.q), `${at}: q needs en+he`);
    need(Array.isArray(q?.options) && q.options.length >= 2 && q.options.length <= 4 && q.options.every(pair), `${at}: 2–4 options, each en+he`);
    need(Number.isInteger(q?.answer) && q.answer >= 0 && q.answer < (q?.options?.length || 0), `${at}: answer must index an option`);
    if (q?.lines !== undefined) need(Array.isArray(q.lines) && q.lines.every((i) => Number.isInteger(i) && i >= 0 && i < nLines), `${at}: lines must be line numbers of the text`);
  }
}

for (const id of ids) {
  const errs = [], warns = [];
  const need = (cond, msg) => { if (!cond) errs.push(msg); };
  let c, stories = {}, library = [], scenes = [], sounds = [], words = [];
  try {
    c = await load(id + '.js');
    // Units in a second file (data/es2.js: es21 onward) belong to the same course, as in js/courses.js.
    if (exists(id + '2.js')) c = { ...c, units: [...c.units, ...(await load(id + '2.js')).units] };
    if (exists(`${id}-stories.js`)) stories = await load(`${id}-stories.js`);
    for (const [name, set] of [['library', (x) => (library = x)], ['scenes', (x) => (scenes = x)], ['sounds', (x) => (sounds = x)], ['words', (x) => (words = x)]]) {
      if (exists(`${id}-${name}.js`)) set(await load(`${id}-${name}.js`));
      else warns.push(`data/${id}-${name}.js is missing (an empty list is expected: export default [])`);
    }
  } catch (e) {
    console.error(`${id}: cannot load: ${e.message}`);
    failed = true;
    continue;
  }
  need(c.id === id, 'course id mismatch');
  for (const f of ['name', 'blurb']) need(c[f]?.en && c[f]?.he, `course.${f} needs en+he`);
  need(c.native && c.lang && Array.isArray(c.keys), 'course native/lang/keys');

  // ── Units and items ──
  const unitIds = new Set(), targets = new Map();
  let n = 0;
  for (const u of c.units || []) {
    need(/^[a-z]{2}\d{2}$/.test(u.id || ''), `unit id "${u.id}" must look like ${id}01`);
    need(!unitIds.has(u.id), `duplicate unit ${u.id}`); unitIds.add(u.id);
    need(u.title?.en && u.title?.he, `${u.id}: title en+he`);
    need(u.pattern?.en && u.pattern?.he, `${u.id}: pattern en+he`);
    const keys = new Set();
    for (const row of u.items || []) {
      n++;
      const [key, t, en, he, x = {}] = row;
      const where = `${u.id}:${key}`;
      need(/^[a-z0-9_]+$/.test(key || ''), `${where}: key must be [a-z0-9_]+`);
      need(!keys.has(key), `${where}: duplicate key`); keys.add(key);
      need(t && en && he, `${where}: needs t, en, he`);
      need(/[֐-׿]/.test(he || ''), `${where}: he must be Hebrew`);
      const nt = strip(t || '');
      if (targets.has(nt)) errs.push(`${where}: target duplicates ${targets.get(nt)} ("${t}")`);
      targets.set(nt, where);
      const extra = Object.keys(x).filter((k) => !ITEM_EXTRAS.includes(k));
      need(!extra.length, `${where}: unknown extra fields ${extra}`);
      if (x.c) need(strip(t).split(' ').includes(strip(x.c)), `${where}: cloze word "${x.c}" not a word of "${t}"`);
      if (x.n) need(x.n.en && x.n.he, `${where}: note needs en+he`);
      if (x.alt) need(Array.isArray(x.alt) && x.alt.every((a) => typeof a === 'string' && a && !/^\s*\[|", "/.test(a)), `${where}: alt must be string[] (no list written as a string)`);
      if (x.hom) need(Array.isArray(x.hom) && x.hom.every((a) => typeof a === 'string' && a), `${where}: hom must be string[]`);
      if (x.k) need(['l', 'w', 's', 'r'].includes(x.k), `${where}: k must be l|w|s|r`);
      if (x.g !== undefined) need(['m', 'f'].includes(x.g), `${where}: g must be m|f`);
      if (x.hf !== undefined) need(hebrew(x.hf) && x.hf !== he, `${where}: hf must be the Hebrew prompt for a woman, different from he`);
      if (x.me !== undefined) need(['city', 'job', 'age'].includes(x.me), `${where}: me must be city|job|age`);
    }
    need((u.items || []).length >= 6, `${u.id}: at least 6 items`);
  }
  const allIds = new Set((c.units || []).flatMap((u) => u.items.map((r) => `${u.id}:${r[0]}`)));

  // ── Unit extras ──
  for (const u of c.units || []) {
    if (u.cando !== undefined) need(Array.isArray(u.cando) && u.cando.length >= 2 && u.cando.length <= 3 && u.cando.every(pair), `${u.id}: cando must be 2–3 statements, each en+he`);
    if (u.culture !== undefined) need(pair(u.culture) && u.culture.en.split('\n').length <= 3 && u.culture.he.split('\n').length <= 3, `${u.id}: culture must be en+he, at most 3 lines`);
    if (u.talk !== undefined) {
      need(pair(u.talk) && Array.isArray(u.talk.q) && u.talk.q.length === 3 && u.talk.q.every(pair), `${u.id}: talk needs en+he and q: 3 questions, each en+he`);
      // (the model answer of "Say it your way": one per question, or one for the whole task; its words: below)
      const m = u.talk?.model;
      if (m !== undefined) need(text(m) || (Array.isArray(m) && m.length === (u.talk.q || []).length && m.every(text)), `${u.id}: talk.model must be one answer per question, or one string`);
    }
    if (u.topic !== undefined) need(typeof u.topic === 'string' && TOPIC.test(u.topic), `${u.id}: topic must be a short lower-case English tag ("food", "meeting people")`);
    if (u.reply !== undefined) {
      const r = u.reply || {};
      need(r.from && text(r.from.t) && text(r.from.en) && hebrew(r.from.he) && (r.from.who === undefined || text(r.from.who)), `${u.id}: reply.from needs t, en, he (who optional)`);
      need(pair(r.task), `${u.id}: reply.task needs en+he`);
      need(Array.isArray(r.models) && r.models.length > 0 && r.models.every((m) => text(m) || (m && text(m.t) && (m.en === undefined || text(m.en)) && (m.he === undefined || hebrew(m.he)))),
        `${u.id}: reply.models must be one or more model answers: "…" or { t, en, he }`);
    }
    if (u.drills !== undefined) {
      need(Array.isArray(u.drills), `${u.id}: drills must be a list`);
      const seen = new Set();
      for (const d of Array.isArray(u.drills) ? u.drills : []) {
        const at = `${u.id} drill ${d?.id}`;
        need(typeof d?.id === 'string' && KEY.test(d.id) && !seen.has(d.id), `${at}: id must be [a-z0-9_]+, unique in the unit`); seen.add(d?.id);
        need(pair(d?.cue), `${at}: cue needs en+he`);
        need(text(d?.from) && text(d?.to) && d.from !== d.to, `${at}: from and to must be two different sentences`);
        if (d?.alt !== undefined) need(strings(d.alt), `${at}: alt must be string[]`);
        errs.push(...drillGenderProblems(d, at));
      }
    }
  }

  // ── Course fields ──
  for (const g of c.similar || []) for (const x of g) need(allIds.has(x), `similar: unknown item ${x}`);
  for (const [u, x] of Object.entries(c.slips || {})) need(c.units.some((v) => v.id === u) && x.en && x.he, `slips: ${u} needs a real unit and en + he`);
  if (c.order) {
    need(Array.isArray(c.order) && c.order.length === unitIds.size && c.order.every((u) => unitIds.has(u)), 'order must list every unit id exactly once');
    need(new Set(c.order).size === c.order.length, 'order has a duplicate');
  }
  // replies: questions — and, as rejoinders, statements — with the items that answer them
  for (const [q, list] of Object.entries(c.replies || {})) {
    need(allIds.has(q), `replies: unknown item ${q}`);
    for (const r of list) {
      if (typeof r === 'string') need(allIds.has(r), `replies: unknown reply ${r} for ${q}`);
      else need(r && r.t && r.en && r.he && /[֐-׿]/.test(r.he), `replies: a short answer for ${q} needs t, en and he`);
    }
    need(list.some((r) => typeof r === 'string'), `replies: ${q} needs at least one item answer`);
  }
  if (c.repair !== undefined) need(Array.isArray(c.repair) && c.repair.every((x) => allIds.has(x)), 'repair must list existing item ids');
  if (c.tracks !== undefined) {
    need(c.tracks && typeof c.tracks === 'object' && !Array.isArray(c.tracks), 'tracks must be { name: [unitIds] }');
    for (const [name, list] of Object.entries(c.tracks || {})) {
      need(SLUG.test(name), `tracks: name "${name}" must be a lower-case tag`);
      need(Array.isArray(list) && list.length > 0 && list.every((u) => unitIds.has(u)) && new Set(list).size === list.length, `tracks.${name}: existing unit ids, each once`);
    }
  }
  if (c.look !== undefined) need(Array.isArray(c.look) && c.look.every((p) => strings(p) && p.length === 2 && p[0] !== p[1]), 'look must be [[a, b], …] pairs of two different words');
  if (c.intl !== undefined) {
    const [problems, notes] = intlProblems(c.intl);
    errs.push(...problems);
    warns.push(...notes);
  }
  if (c.verbs !== undefined) {
    for (const [verb, tenses] of Object.entries(c.verbs || {})) {
      for (const [tense, forms] of Object.entries(tenses || {})) need(strings(forms) && forms.length === 6, `verbs.${verb}.${tense}: 6 forms (I, you, he/she, we, you all, they)`);
    }
  }
  // Every question of a new unit can be answered aloud: it needs replies.
  if (REPLIES_FROM[id]) {
    for (const u of c.units || []) {
      if (Number(u.id.slice(2)) < REPLIES_FROM[id]) continue;
      for (const [key, t, , , x = {}] of u.items || []) {
        // (not a repair phrase — "Come, scusi?" asks for a repeat, not an answer — nor what is only understood)
        const qid = `${u.id}:${key}`;
        if (x.k !== 'l' && x.k !== 'r' && /\?\s*$/.test(t || '') && !(c.repair || []).includes(qid)) need(c.replies?.[qid], `${qid}: a question in a new unit needs replies ("${t}"), or a place in repair`);
      }
    }
  }

  // ── Stories ──
  for (const [u, st] of Object.entries(stories || {})) {
    need(unitIds.has(u), `stories: ${u} is not a unit`);
    for (const [i, l] of (st?.lines || []).entries()) {
      if (l.use !== undefined) need(l.use === true && !l.nx, `stories ${u} line ${i}: use must be true, and never with nx`);
      errs.push(...lineAltProblems(l, `stories ${u} line ${i}`));
      errs.push(...linePromptProblems(l, `stories ${u} line ${i}`));
    }
  }

  // ── Library ──
  need(Array.isArray(library), 'library must be a list');
  const textIds = new Set();
  for (const [k, tx] of (Array.isArray(library) ? library : []).entries()) {
    const at = `library ${tx?.id || '#' + (k + 1)}`;
    need(typeof tx?.id === 'string' && new RegExp(`^${id}L\\d{3}$`).test(tx.id) && !textIds.has(tx.id), `${at}: id must look like ${id}L001 and be unique`); textIds.add(tx?.id);
    need(unitIds.has(tx?.after), `${at}: after must be a unit id`);
    need(Number.isInteger(tx?.level) && tx.level >= 1 && tx.level <= 6, `${at}: level must be 1–6`);
    need(LIBRARY_KINDS.includes(tx?.kind), `${at}: kind must be one of ${LIBRARY_KINDS.join(', ')}`);
    need(pair(tx?.title), `${at}: title needs en+he`);
    need(Array.isArray(tx?.lines) && tx.lines.length > 0, `${at}: needs lines`);
    for (const [i, l] of (Array.isArray(tx?.lines) ? tx.lines : []).entries()) {
      need(text(l?.t) && text(l?.en) && hebrew(l?.he), `${at} line ${i}: needs t, en and he`);
      if (l?.who !== undefined) need(text(l.who), `${at} line ${i}: who must be a name`);
    }
    if (tx?.gloss !== undefined) need(tx.gloss && typeof tx.gloss === 'object' && Object.values(tx.gloss).every(pair), `${at}: gloss must be { word: {en, he} }`);
    if (tx?.questions !== undefined) checkQuestions(tx.questions, tx.lines?.length || 0, at, need);
    if (tx?.source !== undefined) need(text(tx.source), `${at}: source must be a text`);
  }

  // ── Scenes ──
  need(Array.isArray(scenes), 'scenes must be a list');
  const sceneIds = new Set();
  for (const [k, sc] of (Array.isArray(scenes) ? scenes : []).entries()) {
    const at = `scene ${sc?.id || '#' + (k + 1)}`;
    need(typeof sc?.id === 'string' && /^[a-z0-9_-]+$/i.test(sc.id) && !sceneIds.has(sc.id), `${at}: id must be unique ([a-z0-9_-])`); sceneIds.add(sc?.id);
    need(Array.isArray(sc?.unlock) && sc.unlock.length > 0 && sc.unlock.every((u) => unitIds.has(u)), `${at}: unlock must list unit ids`);
    need(pair(sc?.title) && pair(sc?.role), `${at}: title and role need en+he`);
    const turns = Array.isArray(sc?.turns) ? sc.turns : [];
    need(turns.length > 0, `${at}: needs turns`);
    for (const [i, tu] of turns.entries()) {
      const tat = `${at} turn ${i}`;
      need(strings(tu?.app) && tu.app.length > 0, `${tat}: app must be one or more lines`);
      need(pair(tu?.task), `${tat}: task needs en+he`);
      const groups = Array.isArray(tu?.accept) ? tu.accept : [];
      need(groups.length > 0, `${tat}: accept needs at least one answer`);
      for (const a of groups) {
        if (typeof a === 'string') need(allIds.has(a), `${tat}: accept names an unknown item ${a}`);
        else if (a && a.slot !== undefined) need(SLOTS.includes(a.slot), `${tat}: slot must be ${SLOTS.join('|')}`);
        else need(a && text(a.t) && (a.alt === undefined || strings(a.alt)), `${tat}: an accepted answer is an item id, { t, alt? } or { slot }`);
      }
      if (tu?.next !== undefined) {
        need(tu.next && typeof tu.next === 'object' && Object.entries(tu.next).every(([g, to]) => /^\d+$/.test(g) && +g < groups.length && Number.isInteger(to) && to >= 0 && to < turns.length),
          `${tat}: next maps an accept group's index to a turn index`);
      }
      if (tu?.repair !== undefined) need(typeof tu.repair === 'boolean', `${tat}: repair must be true or false`);
      need(text(tu?.model), `${tat}: model needs one good answer`);
    }
  }

  // ── Sounds ──
  need(Array.isArray(sounds), 'sounds must be a list');
  const soundIds = new Set();
  for (const [k, so] of (Array.isArray(sounds) ? sounds : []).entries()) {
    const at = `sounds ${so?.id || '#' + (k + 1)}`;
    need(typeof so?.id === 'string' && /^[a-z0-9_-]+$/i.test(so.id) && !soundIds.has(so.id), `${at}: id must be unique ([a-z0-9_-])`); soundIds.add(so?.id);
    need(pair(so?.label) && pair(so?.tip), `${at}: label and tip need en+he`);
    need(Array.isArray(so?.pairs) && so.pairs.length >= 10 && so.pairs.length <= 20 && so.pairs.every((p) => strings(p) && p.length === 2 && p[0] !== p[1]),
      `${at}: pairs must be 10–20 pairs of two different words`);
    need(unitIds.has(so?.until), `${at}: until must be a unit id`);
    // (a contrast only one country's voices make: z / s in voices from Spain)
    if (so?.region !== undefined) need(typeof so.region === 'string' && /^[A-Z]{2}$/.test(so.region), `${at}: region must be a country code of two capital letters ('ES')`);
  }

  // ── Words lane ──
  need(Array.isArray(words), 'words must be a list');
  const wordKeys = new Set();
  for (const [k, w] of (Array.isArray(words) ? words : []).entries()) {
    const at = `words ${w?.key || '#' + (k + 1)}`;
    need(typeof w?.key === 'string' && KEY.test(w.key) && !wordKeys.has(w.key), `${at}: key must be [a-z0-9_]+ and unique`); wordKeys.add(w?.key);
    need(text(w?.t) && text(w?.en) && hebrew(w?.he), `${at}: needs t, en and he`);
    need(typeof w?.frame === 'string' && w.frame.split('___').length === 2, `${at}: frame must hold one ___ where the word goes`);
    need(Number.isInteger(w?.rank) && w.rank > 0, `${at}: rank must be its place in the frequency list`);
    need(unitIds.has(w?.after), `${at}: after must be a unit id`);
  }

  // ── What the built course can tell: readable texts and frames, known words in drills ──
  if (!errs.length) {
    try {
      const { loadCourse, courseInfo } = await import('../js/courses.js');
      const cov = await import('./coverage.mjs');
      // (a course of the app's catalogue: js/courses.js builds it from the repository's data/)
      const built = courseInfo(id) ? await loadCourse(id) : null;
      if (built) {
        errs.push(...cov.checkLibrary(built), ...cov.checkWords(built));
        // (and, strictly, only with words the learner has been shown by then: notes, each with the earliest unit
        // where the frame would pass — data/FORMAT.md "Words lane")
        warns.push(...cov.checkWordsStrict(built));
        const d = cov.checkDrills(built);
        errs.push(...d.errs);
        warns.push(...d.warns);
        // A unit's model answer is said by the learner: every word of it taught by the end of the unit. The
        // Russian course teaches spelling to people who speak Russian, so there it is only a note.
        // "Dani" stands for the learner's name as a whole word only, as the app reads it (grade.js, engine.js):
        // "Daniel" is a name of its own, to be taught like any other word.
        const { STAND_IN } = await import('../js/grade.js');
        const standIn = new RegExp(`(?<![\\p{L}\\p{N}])${STAND_IN}(?![\\p{L}\\p{N}])`, 'gu');
        for (const u of built.units) {
          const m = u.talk?.model;
          if (!m) continue;
          const known = cov.knownAfter(built, u.index, { stories: 'through' });
          const said = (Array.isArray(m) ? m : [m]).map((x) => String(x).replace(standIn, ' '));
          const unknown = [...new Set(said.flatMap((x) => cov.unknownIn(x, known, built).unknown))];
          if (unknown.length) (id === 'ru' ? warns : errs).push(`${u.id}: talk.model words not taught by the end of the unit: ${unknown.join(', ')}`);
        }
        // A checkpoint dictates a line of the text it plays, never one with a glossed word (js/checkpoint.js): a text
        // with none gives a checkpoint without its dictation.
        const { dictationLine } = await import('../js/checkpoint.js');
        warns.push(...dictationProblems(built, dictationLine));
        // A line's own wordings keep to its register (the wordings the app finds for it do: js/courses.js altsOf).
        const { registersOf } = await import('../js/courses.js');
        for (const u of built.units) for (const [i, l] of (u.story?.lines || []).entries()) warns.push(...lineAltRegisterNotes(l, built.lang, registersOf, `stories ${u.id} line ${i}`));
        // Keys keep their sentences (data/keys.json; checked once it exists).
        if (writeKeys) {
          const { keys, changed } = mergeKeys(savedKeys?.[id], courseKeys(built));
          for (const k of changed) warns.push(`${k}: the changed sentence is accepted under its key ("${savedKeys[id][k]}" → "${keys[k]}")`);
          nextKeys[id] = keys;
        } else if (savedKeys) {
          const k = keyProblems(built, savedKeys[id]);
          errs.push(...k.errs);
          warns.push(...k.notes);
          if (!savedKeys[id]) warns.push(`data/keys.json has no keys for ${id} yet: node tools/validate.mjs ${id} --write-keys`);
        }
      }
    } catch (e) {
      errs.push(`cannot build the course: ${e.message}`);
    }
  }

  // The catalogue shows the course before it is loaded (the language picker's size line, Home, Settings): a note when
  // it no longer says what the course files do; its files must all be there.
  try {
    const listed = (await import(repoFile('js/catalogue.js').href)).default.find((x) => x.id === id);
    const [now] = CATALOGUE_IDS.includes(id) ? await catalogueOf([id]) : [null];
    if (!now) {
      if (fs.existsSync(repoFile(`data/${id}.js`))) warns.push(`${id} is not in js/catalogue.js, so the app does not offer it: add it to CATALOGUE_IDS (tools/validate.mjs), run --write-catalogue, and list its files in sw.js COURSE_FILES`);
    } else if (!listed) errs.push(`js/catalogue.js has no ${id}: node tools/validate.mjs --write-catalogue`);
    else {
      const differ = Object.keys(now).filter((k) => JSON.stringify(listed[k]) !== JSON.stringify(now[k]));
      if (differ.includes('files')) errs.push(`js/catalogue.js lists other files for ${id} than data/ has: node tools/validate.mjs --write-catalogue (and sw.js COURSE_FILES)`);
      else if (differ.length) warns.push(`js/catalogue.js is out of date (${differ.map((k) => (typeof now[k] === 'number' ? `${k} ${listed[k]} → ${now[k]}` : k)).join(', ')}): node tools/validate.mjs --write-catalogue`);
    }
  } catch (e) {
    errs.push(`cannot read js/catalogue.js: ${e.message}`);
  }

  for (const w of warns) console.warn(`${id}: note: ${w}`);
  if (errs.length) { failed = true; console.error(`${id}: ${errs.length} problem(s)\n  ` + errs.join('\n  ')); }
  else {
    const extras = [library.length && `${library.length} texts`, scenes.length && `${scenes.length} scenes`, sounds.length && `${sounds.length} sound contrasts`, words.length && `${words.length} lane words`].filter(Boolean);
    console.log(`${id}: OK — ${c.units.length} units, ${n} items${extras.length ? ', ' + extras.join(', ') : ''}`);
  }
  if (coverage) {
    const { COURSES } = await import('../js/courses.js');
    const { printReport } = await import('./coverage.mjs');
    // (built above, unless the course has problems that stop it from loading)
    if (COURSES[id]) { console.log(''); printReport(COURSES[id]); console.log(''); }
  }
}
if (main && writeKeys) {
  if (failed) console.error('data/keys.json not written: fix the problems first');
  else {
    fs.writeFileSync(keysPath(), JSON.stringify(nextKeys, null, 1) + '\n');
    console.log(`data/keys.json: ${Object.values(nextKeys).reduce((a, k) => a + Object.keys(k).length, 0)} keys of ${Object.keys(nextKeys).length} course(s)`);
  }
}
if (main) process.exit(failed ? 1 : 0);
