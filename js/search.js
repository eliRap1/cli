// Reference search and the mistake notebook (W2-G, ROADMAP B16, B17). Pure: no DOM, loads in Node.
//
// Reference (the Course screen, js/views/reference.js):
//   · search over what the learner has met — items, the lines of conversations finished, and unit titles (all
//     of them: a title is a way into the course map) — in the language and in both meanings, accent-folded;
//   · the phrasebook: the items met, unit by unit, filtered by a unit's `topic` (data/FORMAT.md);
//   · the grammar list: every unit's pattern, in teaching order;
//   · "Practise these": a custom session over a set of items (#/session?mode=custom&ids=…, engine customCards).
// Mistake notebook (#/mistakes, js/views/mistakes.js): the last wrong answer per card (cs.miss, written by the
// engine) of the last MISS_DAYS days, grouped by the rule behind them — a Russian spelling rule when the slip
// breaks one (js/slips.js), the commas and capitals of a written Russian answer when only they were wrong
// (js/punct.js), else the item's unit and its pattern.

import { fold, diffWords } from './grade.js';
import { parseCid, SOLID, MISS_DAYS, contrastOf, customCards, syncOwn, withName, PLACE_CAPITALS, drillModel, shownAs } from './engine.js';
import { explainSlips, boundarySlips } from './slips.js';
import { punctLevel, courseNames, missingMarks, punctNote, tokens } from './punct.js';
import { DAY } from './srs.js';

// ── Folding ───────────────────────────────────────────────────────────────────────────────────────────
// A search forgives what an answer does not. Two keys per text: the grader's fold (fold(): German ä → ae,
// French œ → oe, Spanish accents off but ñ kept), and every mark stripped (ñ → n, ä → a, ё → е, й → и,
// Hebrew points). A query matches when one of its keys is in one of the text's: "manana" and "mañana" find
// mañana, "schon" and "schoen" find schön, "еще" finds ещё. Apostrophes go (m'appelle = mappelle), other
// punctuation becomes a space, so that a query can match at the start of a word.
const APOS = /['’‘`´]/g;
// (marks stay in the first key: Hebrew points and Cyrillic stress are \p{M}, not letters)
const tidy = (s) => s.replace(APOS, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
export function searchKeys(text, lang = '') {
  const low = String(text ?? '').normalize('NFC').toLowerCase().replace(/́/g, '');
  const a = tidy(fold(low, lang).normalize('NFC'));
  const b = tidy(low.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC'));
  return a === b ? [a] : [a, b];
}
// The keys of every text of an entry, each with a space in front, so that ' ' + query finds a word start.
const hayOf = (texts, lang) => texts.filter(Boolean).flatMap((x) => searchKeys(x, lang)).filter(Boolean).map((k) => ' ' + k);
// How well the query keys match a haystack: 2 at the start of a word, 1 inside one, 0 not at all.
function matchIn(hay, keys) {
  let best = 0;
  for (const k of keys) {
    for (const x of hay) {
      if (!x.includes(k)) continue;
      if (x.includes(' ' + k)) return 2;
      best = 1;
    }
  }
  return best;
}

// ── Status ────────────────────────────────────────────────────────────────────────────────────────────
// How strong an item's memory is, 0–1: the mean of its cards' stability against SOLID days (as Progress and
// the course map measure it). status: 'new' (not met), 'learning', 'solid' (in long-term memory).
export function strength(cs, item) {
  const cards = ['|c', '|p'].map((x) => cs.cards?.[item.id + x]).filter(Boolean);
  if (!cards.length) return 0;
  return cards.reduce((a, c) => a + Math.min(1, (c.s || 0) / SOLID), 0) / cards.length;
}
export const statusOf = (cs, item) => (!cs.intro?.[item.id] ? 'new' : strength(cs, item) >= 1 ? 'solid' : 'learning');
// A unit: nothing met yet, every item solid, or between.
export function unitStatus(cs, unit) {
  const met = unit.items.filter((i) => cs.intro?.[i.id]);
  if (!met.length) return 'new';
  return met.length === unit.items.length && unit.items.every((i) => strength(cs, i) >= 1) ? 'solid' : 'learning';
}

// ── The search index ──────────────────────────────────────────────────────────────────────────────────
// What the learner has met, as entries { kind, key, order, unit, t, st, en, he, hay, tHay, … }:
//   item  an item met (unit items, words of the words lane, the learner's own sentences; not the drills,
//         which are changes to make, not phrases): item;
//   line  a line of a conversation (a text, in the literacy course) the learner has finished: unit, i, who, and
//         item when the line also came back as a sentence to practise (a transfer item, engine completeStory);
//   unit  every unit's title: unit.
// order: the course order (units first, then items and lines by unit), for a stable list.
const metItems = (course, cs) => [...course.items, ...(course.wordItems || []), ...(course.ownItems || [])]
  .filter((it) => cs.intro?.[it.id] && it.k !== 'd');
export function buildIndex(course, cs) {
  syncOwn(course, cs);
  const lang = course.lang;
  const out = [];
  for (const unit of course.units) {
    out.push({ kind: 'unit', key: 'u:' + unit.id, order: unit.index, unit, hay: hayOf([unit.title?.en, unit.title?.he], lang), tHay: [] });
  }
  let n = 0;
  for (const it of metItems(course, cs)) {
    const unit = course.unitById[it.unit] || null;
    out.push({
      kind: 'item', key: 'i:' + it.id, order: 1e4 + (unit ? unit.index : 999) * 1e3 + n++, unit, item: it,
      t: it.t, st: it.st, en: it.en, he: it.he,
      hay: hayOf([it.t, ...(it.alt || []), it.en, it.he, it.hf, it.hm], lang), tHay: hayOf([it.t, ...(it.alt || [])], lang),
    });
  }
  for (const unit of course.units) {
    if (!unit.story || !cs.stories?.[unit.id]) continue;
    (unit.story.lines || []).forEach((l, i) => {
      if (!l || typeof l.t !== 'string' || !l.t.trim()) return;
      const x = course.byId[`${unit.id}:~${i}`];
      out.push({
        kind: 'line', key: `l:${unit.id}:${i}`, order: 1e7 + unit.index * 1e3 + i, unit, i, who: l.who || '',
        item: x && x.x ? x : null, t: l.t, st: l.st, en: l.en, he: l.he,
        hay: hayOf([l.t, l.en, l.he, l.hf, l.hm], lang), tHay: hayOf([l.t], lang),
      });
    });
  }
  return out;
}

const KIND_ORDER = { unit: 0, item: 1, line: 2 };
// The entries that match a query: scored by where it matched (the start of a word scores over the middle of
// one, the language over the meaning), then units, items, lines, then the course order. A query of one letter
// matches only at the start of a word (a whole alphabet of hits teaches nothing).
// Returns { total, results } — at most `limit` results.
export function search(index, query, { lang = '', limit = 60 } = {}) {
  const keys = searchKeys(query, lang).filter(Boolean);
  if (!keys.length) return { total: 0, results: [] };
  const short = keys.every((k) => [...k].length < 2);
  const hits = [];
  for (const e of index) {
    const m = matchIn(e.hay, keys);
    if (!m || (short && m < 2)) continue;
    const inTarget = matchIn(e.tHay, keys);
    hits.push({ e, score: m * 2 + (inTarget >= m ? 1 : 0) });
  }
  hits.sort((a, b) => b.score - a.score || KIND_ORDER[a.e.kind] - KIND_ORDER[b.e.kind] || a.e.order - b.e.order);
  return { total: hits.length, results: hits.slice(0, limit).map((x) => x.e) };
}

// ── "Practise these" ──────────────────────────────────────────────────────────────────────────────────
// The item ids a list of entries can be practised by: its items, and the lines that came back as sentences
// (each once). Units are not practised from here: a unit is opened in the course map.
export function practiseIds(entries) {
  const ids = [];
  for (const e of entries) {
    const it = e.kind === 'unit' ? null : e.item;
    if (it && !ids.includes(it.id)) ids.push(it.id);
  }
  return ids;
}
// The session's address. Ids hold ':' and '|' (a card): each is encoded, the list is joined by commas. At most
// MAX_IDS (an address has a length limit, and a session holds far fewer), the first ones: the newest misses,
// the best results.
export const MAX_IDS = 150;
export const practiseSet = (ids) => ids.slice(0, MAX_IDS);
export const customHref = (ids) => 'session?mode=custom&ids=' + practiseSet(ids).map(encodeURIComponent).join(',');
// How many items (or cards) of a set a custom session would really ask: those of the address (practiseSet)
// whose cards the learner has — so the number on the button is the number the session gets.
export const practiseCount = (course, cs, ids, me) => {
  const set = practiseSet(ids);
  const cards = customCards(course, cs, set, me);
  return new Set(cards.map((c) => (set.includes(c) ? c : parseCid(c).itemId))).size;
};

// ── Phrasebook ────────────────────────────────────────────────────────────────────────────────────────
// The topics of a course (unit `topic`), in teaching order, each with its units. Units without one are left
// to the "All" view.
export function topicsOf(course) {
  const out = new Map();
  for (const unit of course.units) {
    const tp = typeof unit.topic === 'string' ? unit.topic.trim() : '';
    if (!tp) continue;
    if (!out.has(tp)) out.set(tp, []);
    out.get(tp).push(unit);
  }
  return [...out].map(([topic, units]) => ({ topic, units }));
}
// The items met, unit by unit in teaching order: [{ unit, items }]; with a topic, only that topic's units. The
// words of the words lane and the learner's own sentences follow as groups of their own ({ lane: 'words' |
// 'own', items }), in the "All" view only — they belong to no topic.
export function phrasebook(course, cs, { topic = null } = {}) {
  syncOwn(course, cs);
  const groups = [];
  for (const unit of course.units) {
    if (topic && unit.topic !== topic) continue;
    const items = unit.items.filter((it) => cs.intro?.[it.id]);
    if (items.length) groups.push({ unit, items });
  }
  if (!topic) {
    const words = (course.wordItems || []).filter((it) => cs.intro?.[it.id]);
    if (words.length) groups.push({ lane: 'words', items: words });
    const own = (course.ownItems || []).filter((it) => cs.intro?.[it.id]);
    if (own.length) groups.push({ lane: 'own', items: own });
  }
  return groups;
}
// A topic's string key (js/strings/reference.js): rfT_ + the tag, lower case, anything but letters and digits as _.
export const topicKey = (topic) => 'rfT_' + String(topic).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
// The topics that have something met: the filter chips.
export const metTopics = (course, cs) => topicsOf(course).filter((x) => x.units.some((u) => u.items.some((it) => cs.intro?.[it.id])));

// ── Grammar ───────────────────────────────────────────────────────────────────────────────────────────
// Every unit's pattern, in teaching order, with how far the learner is in it.
export const grammarList = (course, cs) => course.units.filter((u) => u.pattern).map((unit) => ({ unit, status: unitStatus(cs, unit) }));

// ── Mistake notebook ──────────────────────────────────────────────────────────────────────────────────
// Exercises where the answer was a choice: what was "answered" is the option taken (its text in the language).
export const CHOICE_EX = ['listen-mc', 'read-mc', 'letter-mc', 'letter-rev'];
// Said aloud: what the recogniser heard.
export const SPOKEN_EX = ['speak', 'read-aloud'];
// Typed, and checked for commas and capitals in the literacy course (js/punct.js). Not a drill's: a drill can be
// said too, and what a recogniser writes has neither, so its miss is not held to them here.
export const TYPED_EX = ['produce', 'dictation', 'cloze'];

// The misses of the last `days` days, newest first: [{ id, item, type, miss }]. A card whose item is gone (an
// own sentence removed) is left out.
export function recentMisses(course, cs, { now = Date.now(), days = MISS_DAYS } = {}) {
  syncOwn(course, cs);
  const from = now - days * DAY;
  return Object.entries(cs.miss || {})
    .filter(([, m]) => m && Number.isFinite(m.ts) && m.ts >= from && m.ts <= now + DAY)
    .map(([id, miss]) => ({ id, miss, ...parseCid(id) }))
    .map((x) => ({ id: x.id, type: x.type, miss: x.miss, item: course.byId[x.itemId] }))
    .filter((x) => x.item)
    .sort((a, b) => b.miss.ts - a.miss.ts);
}

// ── Commas and capitals (the literacy course) ──
// From unit 16 on, a written Russian answer whose commas or capitals are left out is wrong (js/punct.js, B10)
// even when every word is right: diffWords, which compares words, shows nothing then. These say what was left
// out, and mark it in the right answer.
// (the unit the check counts from, as js/punct.js punctLevel has it)
export const PUNCT_FROM = 'ru16';
const COMMA_KINDS = ['comma', 'greeting', 'address', 'little'];
const isUp = (w) => { const ch = [...String(w)][0] || ''; return ch !== ch.toLowerCase(); };

// What an answer (said: what was written, a gap filled into its sentence) left out of target, when that costs
// the item: null, or { issues, note ({ en, he }, [[…]] in Russian), marks (punctMarks, over shown: the right
// answer as the screen writes it, with its stress marks) }. gap: only a gap was typed — the capital its place
// gives a word is not asked of it (engine gapPunct).
export function punctMiss(course, item, said, target, { gap = false, shown = target } = {}) {
  const p = punctLevel(course, item.unit);
  if (!p || p.level !== 'strict' || !said || !target) return null;
  const opts = { little: p.little, questions: p.questions, names: courseNames(course) };
  const issues = missingMarks(said, target, opts).filter((x) => !gap || !PLACE_CAPITALS.includes(x.kind));
  if (!issues.length) return null;
  return { issues, note: punctNote(issues), marks: punctMarks(said, shown, issues, opts, { gap }) };
}

// The right answer in pieces, what the answer left out marked: [{ t, mark }] — a comma alone, or the first
// letter of a word that takes a capital. Only what the check holds against the answer: a comma of a kind it
// does not ask for is not marked (each comma left out is tried alone: the target without it must miss a comma
// the check counts), nor, after a gap typed alone, a sentence's first capital. null when the two do not line
// up word for word (then the word comparison shows the answer, and the note says the rest).
export function punctMarks(said, target, issues, opts = {}, { gap = false } = {}) {
  const t = tokens(target), u = tokens(said);
  if (!issues?.length || !t.length || t.length !== u.length || t.some((x, k) => x.w !== u[k].w)) return null;
  const commas = issues.some((x) => COMMA_KINDS.includes(x.kind));
  const capitals = issues.some((x) => !COMMA_KINDS.includes(x.kind));
  const at = [];
  let pos = 0;
  for (const x of t) { at.push(pos + x.sep.length); pos += x.sep.length + x.raw.length; }
  const marked = [];
  t.forEach((x, k) => {
    if (commas && k > 0 && x.sep.includes(',') && !u[k].sep.includes(',')) {
      const c = at[k] - x.sep.length + x.sep.indexOf(',');
      const without = target.slice(0, c) + target.slice(c + 1);
      if (missingMarks(without, target, opts).some((y) => COMMA_KINDS.includes(y.kind))) marked.push([c, c + 1]);
    }
    if (capitals && isUp(x.raw) && !isUp(u[k].raw) && !(gap && (x.start || x.quote))) marked.push([at[k], at[k] + [...x.raw][0].length]);
  });
  if (!marked.length) return null;
  marked.sort((a, b) => a[0] - b[0]);
  const out = [];
  let from = 0;
  for (const [a, b] of marked) {
    if (a > from) out.push({ t: target.slice(from, a), mark: false });
    out.push({ t: target.slice(a, b), mark: true });
    from = b;
  }
  if (from < target.length) out.push({ t: target.slice(from), mark: false });
  return out;
}
// A word comparison with nothing wrong in it: the words were right, so something else was not.
const cleanDiff = (d) => !!d && d.target.every((w) => w.ok) && d.input.every((w) => w.ok);

// What one miss shows: the answer against the right one (engine contrastOf: a heard question's answer is
// compared with an answer that would have fitted, a gap's with the sentence it fills), or, for a choice, the
// item taken for this one. kind: 'diff' | 'picked' | 'said' (an answer with nothing to compare it with: a gap
// that cannot be found again, a heard question without listed answers) | 'none' (nothing typed or said: not
// remembered, or given up). A typed answer in the literacy course has punct too (punctMiss), when its commas
// or capitals cost it the item. shown: the item in the learner's own gender, where a drill or a line has both
// (engine drillModel, as the session's contrast card: a woman's "Je suis très contente.") — else absent; ui: the
// interface language (a line's Hebrew prompt may be a man's or a woman's).
export function missView(course, cs, entry, me, ui = 'en') {
  const { item, miss } = entry;
  const input = String(miss.input || '').trim();
  // (nothing given — "I don't know", or a spoken answer marked "not yet": the item in the learner's own gender
  // all the same, as the answer screen showed it)
  if (!input) {
    const own = drillModel(item, me, [], course.lang, { ex: miss.ex, ui });
    return own !== item.t ? { kind: 'none', shown: shownAs(item, own) } : { kind: 'none' };
  }
  if (CHOICE_EX.includes(miss.ex)) {
    const picked = [...course.items, ...(course.wordItems || [])].find((o) => o.id !== item.id && (o.t === input || o.st === input)) || null;
    return { kind: 'picked', input, picked };
  }
  const c = contrastOf(course, item, miss, me, { cs });
  const model = c.answer ? item.t : drillModel(item, me, [c.said], course.lang, { ex: miss.ex, ui });
  const shown = model !== item.t ? shownAs(item, model) : null;
  if (!c.diff) return { kind: 'said', input, ...(shown ? { shown } : {}) };
  if (shown && c.said) c.diff = diffWords(c.said, withName(model, course, me, item), course.lang);
  const punct = course.script && TYPED_EX.includes(miss.ex) && !c.answer
    ? punctMiss(course, item, c.said, withName(model, course, me, item), { gap: miss.ex === 'cloze' && c.said !== input, shown: withName((shown || item).st || model, course, me, item) })
    : null;
  return { kind: 'diff', input, said: c.said, diff: c.diff, answer: c.answer, punct, ...(shown ? { shown } : {}) };
}

// The spelling rule a miss breaks, in a literacy course (course.slips): the first of explainSlips (the words
// misspelled) and boundarySlips (words run together or split apart), from the item's unit on. null otherwise.
export function slipRule(course, entry, view) {
  if (!course.slips || !view || view.kind !== 'diff' || view.answer) return null;
  const { item } = entry;
  const stressed = new Map(String(item.st || '').split(/\s+/).map((w) => [w.replace(/́/g, '').toLowerCase().replace(/[^\p{L}]/gu, ''), w]));
  const pairs = view.diff.target.filter((w) => w.typed)
    .map((w) => ({ typed: w.typed, target: w.w, st: stressed.get(w.w.toLowerCase().replace(/[^\p{L}]/gu, '')) }));
  const rules = [...explainSlips(course, pairs, { unit: item.unit }), ...boundarySlips(course, view.said, item.t, { unit: item.unit })];
  return rules[0] || null;
}

// The notebook: the misses grouped, the group with the newest miss first, newest first inside a group.
// [{ key, kind: 'slip' | 'punct' | 'unit' | 'words' | 'own', unit, rule ({ en, he } for a spelling rule),
// punct ('comma' | 'capital': the commas and capitals check, when the words were right), entries }] — each
// entry { id, item, type, miss, view }.
export function notebook(course, cs, { now = Date.now(), me = null, days = MISS_DAYS, ui = 'en' } = {}) {
  const groups = new Map();
  for (const entry of recentMisses(course, cs, { now, days })) {
    const view = missView(course, cs, entry, me, ui);
    const rule = slipRule(course, entry, view);
    const { item } = entry;
    let g;
    if (rule) g = { key: `slip:${rule.unit}:${rule.text.en}`, kind: 'slip', unit: course.unitById[rule.unit] || null, rule: rule.text };
    else if (view.punct && cleanDiff(view.diff)) {
      // (the first thing left out names the group: a comma, or a capital letter)
      const cls = COMMA_KINDS.includes(view.punct.issues[0].kind) ? 'comma' : 'capital';
      g = { key: 'punct:' + cls, kind: 'punct', unit: course.unitById[PUNCT_FROM] || null, punct: cls };
    } else if (item.own) g = { key: 'own', kind: 'own', unit: null };
    else if (item.lane === 'words') g = { key: 'words', kind: 'words', unit: null };
    else g = { key: 'unit:' + item.unit, kind: 'unit', unit: course.unitById[item.unit] || null };
    if (!groups.has(g.key)) groups.set(g.key, { ...g, entries: [] });
    groups.get(g.key).entries.push({ ...entry, view });
  }
  return [...groups.values()];
}
