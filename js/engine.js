// Session engine: decides what to practise next and in which form.
// Pure logic (no DOM), so it can be tested in Node.

import { review, cardR, newCard, DAY, dayStart, dayKey, addDays, RETENTION, RETENTIONS } from './srs.js';
import { pointsFor, practised } from './motivation.js';
import { spellingTrap } from './slips.js';
import { slots, exerciseSkills } from './registry.js';
import { state, MISS_MAX, OWN_MAX, courseState, save } from './store.js';
import { diffWords, normalize, fold, distance, STAND_IN } from './grade.js';
import { withPunct, punctNote } from './punct.js';
import { COURSES, registerOwn } from './courses.js';
import { addPseudo, ratePseudo, duePseudo } from './pseudo.js';

export const SKILLS = ['listen', 'read', 'speak', 'write'];
// qa: Quick questions — only heard questions (and statements with rejoinders) answered in the language (B2).
// custom: "Practise these" from the reference search or the mistake notebook (B16, B17) — only the cards of
// the items (or the cards) asked for, due or not, rated as any review (customCards).
export const MODES = ['daily', 'listen', 'read', 'speak', 'write', 'weak', 'qa', 'custom'];
// How much practice a skill needs for each self-rated level: 0 = none yet, 1 = some, 2 = strong.
const NEED = [1, 0.55, 0];

export const cid = (itemId, type) => itemId + (type === 'comp' ? '|c' : '|p');
export const parseCid = (id) => ({ itemId: id.slice(0, -2), type: id.endsWith('|c') ? 'comp' : 'prod' });

// A production card this stable (days) is in long-term memory: its comprehension review is credited
// rather than asked (implied credit, ROADMAP B3). The same threshold as "solid" on the Progress screen.
export const SOLID = 21;
// A failed card comes back at most this often in one session: a third miss in a row teaches less than
// the same minute spent elsewhere, and the card is back tomorrow anyway.
export const MAX_RETRIES = 2;
// A card missed this often over its life is a leech: its next showing is preceded by a contrast card.
export const LEECH = 4;
// New words of the words lane a day (B24, judgement): on top of the unit items, never in their place — their
// reviews too take only the room the units' own leave in the plan (Session.build).
export const WORDS_CAP = 3;
// …of which the daily plan brings at most this many, while the recent answers are at least this often right
// (more come only when the plan has run out: Session.extend).
export const WORDS_A_SESSION = 1, WORDS_ACCURACY = 0.8;
// …while every review the lane has due fits in the plan beside the units' own (Session.build), and while the
// reviews due are at most this many times what the day holds (minutes × pace). A lane that brought its word
// whatever the reviews (MEAS-2) added more reviews than a ten-minute day can do: simulated with the filled lanes
// (seeds 3/5/7, a year), the cards left due at the end of a session went from about 10 to 30–45 in months 7–12 and
// kept growing. A lane whose reviews took the units' slots (sorted with them, weakest first: a fresh lane card is
// weak) left the units' reviews to the next day: their cards left due went from 8–12 to 14–18 at ten minutes.
// Behind the units' reviews, and with its word waiting while its own reviews are left out, the units' backlog is
// as without the lane (8–12), the lane's own stays at 4–7, and the lane brings about 0.2 words a day from month 3
// (0.35–0.5 at fifteen minutes). With that rule this ceiling only matters on a day with none of the lane's cards
// due: 1, 1.25 or no ceiling gave about the same year (lane words within 5).
export const WORDS_LOAD = 1.25;
// The lane opens once this many units are finished (every item met, in any order): the first checkpoint's
// (js/checkpoint.js EVERY). Open from the first day, its words and their first reviews took time from every
// ten-minute session from week 3 — slowing the units, so fewer texts and stories were there to hear — and
// Spanish's connected listening in weeks 3–8 fell from 20.2% to 19.6% (simulated, seeds 3/5/7: 20.0/19.4/19.3;
// ROADMAP §E: at least 20%). Opened at the first checkpoint (about day 50–70 at ten minutes), the share is as
// without the lane (20.2/20.3/20.1). (Opened after 6 units: 19.8, one seed 19.2; after 8: 20.0, one seed 19.7.)
export const WORDS_FROM_UNITS = 10;
export const unitsFinished = (course, cs) => (course.units || []).filter((u) => u.items.length && u.items.every((i) => cs.intro?.[i.id])).length;
export const laneOpen = (course, cs) => unitsFinished(course, cs) >= Math.min(WORDS_FROM_UNITS, (course.units || []).length);
// Is this card or item one of the words lane's? (Its reviews are the lane's own: they do not count against
// the unit items' budget, and take only the review slots the units' leave — on top of the unit items, never in
// their place.)
const laneItem = (course, itemId) => course.byId[itemId]?.lane === 'words';
// Transformation drills released a day once a unit's story is done (B12, judgement: "2–3 a day").
export const DRILLS_A_DAY = 3;
// Drills released per unit: their reviews add up (a simulation gave them over 2 of 10 minutes from month 2
// with every drill released, at the cost of new items). Five, spread over the unit's set, keep the pattern
// practised in varied sentences; the rest stay as data for later use.
export const DRILLS_PER_UNIT = 5;
// Days of stability after which a drill card is retired (see activeCard): about three right answers spread
// over two weeks. A drill is scaffolding for the pattern, not a sentence to keep for years; retiring it
// halves the drills' long tail (simulated, es/de month 3: drill time 15-17% -> ~12%, a little more time for
// new items and the unit's own sentences).
export const DRILL_DONE = 14;
// Days of stability after which a conversation line (transfer) is retired the same way: a line said right for a
// month and more is in long-term memory, and its reviews would only take time from new items (fix plan, MEAS-1:
// with the lines kept for years, new items fell to about 1.1 a day from month 3).
export const LINE_DONE = 30;
// Up to `max` of a unit's drills, evenly spread over the list (the first, the last and between).
export function drillsOf(unit, max = DRILLS_PER_UNIT) {
  const all = unit.drillItems || [];
  if (all.length <= max) return all;
  const picked = new Set(Array.from({ length: max }, (_, i) => Math.round((i * (all.length - 1)) / (max - 1))));
  return all.filter((_, i) => picked.has(i));
}
// A message to answer in writing comes back at most once in this many days per course (B10, judgement):
// about two minutes of a ten-minute day, every few days.
export const REPLY_EVERY = 3;
const REPLY_MS = 120000;
// Where the message to answer is planned among the packages' steps (their slot priorities, js/registry.js): after
// the day's scene (25) and sounds round (26), before the week's fluency (28) — once it has waited a day (replyLate),
// before the sounds round; after two, right after the steps that waited (LATE_PRIORITY); after three, the daily
// listening also gives way to it where needed. The steps that waited are still planned first, and a retelling tied
// to its re-listen does not give way, so on a crowded day it can wait longer (simulated at ten minutes, seeds 3/5/7:
// left out again on 6 of the 305 days it had waited three or more; at five minutes on 21 of 116). See planSlots.
export const REPLY_PRIORITY = 27, REPLY_WAITED_PRIORITY = 25.5;
// A package whose step has waited a day (its provider's `waited`, planSlots) is asked right after the daily
// listening (priority 10).
export const LATE_PRIORITY = 12;

// The learner's own details (state.ext.me, written by "About me"): { name?, gender?: 'f' | 'm' | 'x', … }.
// Every function that needs them takes them as an argument and falls back to the saved state.
export const learner = (me) => me || state.ext?.me || {};
// The pace setting (B20): the recall probability the schedule aims for.
export const retentionOf = (r) => (RETENTIONS.includes(r) ? r : RETENTIONS.includes(state.settings?.retention) ? state.settings.retention : RETENTION);

// The other gender's version of a first-person item ("Estou cansado." for a woman), when the course has
// both: understood, never practised as the learner's own sentence.
export function otherGender(item, me) {
  const g = learner(me).gender;
  return !!item.twin && (item.g === 'm' || item.g === 'f') && (g === 'm' || g === 'f') && item.g !== g;
}

// The prompt the learner translates from: in Hebrew, a woman is addressed and speaks as one (hf), where the
// item has that form. ui: 'en' | 'he'.
export function promptOf(item, ui = state.ui || 'en', me) {
  if (ui === 'he' && item.hf && learner(me).gender === 'f') return item.hf;
  // (a line a woman says, prompted to a man in his own gender; a learner who chose neither sees it as written)
  if (ui === 'he' && item.hm && learner(me).gender === 'm') return item.hm;
  return item[ui] || item.en;
}

// The exercises where a conversation line is said or written from its meaning, as the learner's own sentence; in the
// others (a dictation, reading aloud, a choice) it is the sentence heard or read, as written.
const LINE_OWN_EX = ['produce', 'speak'];
// The gender pair a drill or a line is shown in (gt { m, f }: js/courses.js drillGenders), for exercise ex. → gt or null
export function genderPair(item, ex = '') {
  const gt = item?.k === 'd' || (item?.x && LINE_OWN_EX.includes(ex)) ? item.gt : null;
  return gt && typeof gt.m === 'string' && typeof gt.f === 'string' ? gt : null;
}
// A drill's answer as this learner says it (R3-B): where the drill speaks of the speaker and is right in either gender
// (js/courses.js drillGenders: gt { m, f } — "Say it about yourself": "Je suis très content." / "…contente."), the
// form of the gender chosen in About me; with none chosen, the form the answer took (said: what was typed or heard,
// and the answer the grader matched), else the drill's own. A conversation line said from its meaning (ex: produce,
// speak) likewise — but in Hebrew its prompt may be a man's or a woman's ("אני עייף"), so the learner's own form only
// where the prompt shown was theirs (hf, hm: engine promptOf) or the line is in their gender already; elsewhere as
// with none chosen, never a model that contradicts the prompt. Any other item or exercise: its target. → the sentence
export function drillModel(item, me = {}, said = [], lang = '', { ex = '', ui = 'en' } = {}) {
  const gt = genderPair(item, ex);
  if (!gt) return item?.t;
  let g = me?.gender === 'm' || me?.gender === 'f' ? me.gender : null;
  if (g && item.x && ui === 'he' && gt[g] !== item.t && promptOf(item, ui, me) === item.he) g = null;
  if (g) return gt[g];
  // (an accent left out still tells which: "Je suis tres contente")
  const key = (x) => fold(normalize(x, lang), lang);
  const heard = (Array.isArray(said) ? said : [said]).filter((x) => typeof x === 'string' && x.trim()).map(key);
  return ['f', 'm'].map((k) => gt[k]).find((x) => heard.includes(key(x))) || item.t;
}
// An answer taken with a slip (an accent, a typo) is shown against the answer the grader matched — unless that is the
// other gender's form of the learner's own (a woman's "Je suis très contnt." matched "content"): then against the model,
// hers, the form played and recorded (drillModel). → the sentence to compare with, or null for the model
export function slipAgainst(item, ex, best, model) {
  const pair = genderPair(item, ex);
  return best && !(pair && best !== model && [pair.m, pair.f].includes(best)) ? best : null;
}
// The item as the answer screen shows, plays and records it: a drill or a line in the learner's own gender (drillModel).
// (a line shown with its stress marks, `st`: the words the two forms share keep theirs — "Сейча́с не могу́, я о́чень
// занята." — and the word that changed is shown bare, its stress not being in the data)
export const shownAs = (item, model) => (item && typeof model === 'string' && model !== item.t ? { ...item, t: model, st: restress(item.st, item.t, model), say: null } : item);
function restress(st, t, model) {
  const bare = (x) => x.normalize('NFD').replace(/\u0301/g, '').normalize('NFC');
  if (typeof st !== 'string' || !st || bare(st) !== t) return null;
  const a = st.split(' '), b = t.split(' '), c = model.split(' ');
  return a.length === c.length ? c.map((w, i) => (w === b[i] ? a[i] : w)).join(' ') : null;
}

// A sentence of the course that says "Dani" means the learner: shown with the learner's own name (About
// me) where it is written in the course's script — a name typed in Hebrew letters is not put into a
// Spanish sentence. Not for a conversation line (x), where Dani is a character.
export function withName(text, course, me, item = null) {
  const name = String(learner(me).name || '').trim();
  if (!text || !name || name.length > 30 || item?.x || !new RegExp(`\\b${STAND_IN}\\b`).test(text)) return text;
  const script = /^ru/.test(course?.lang || '') ? /^\p{Script=Cyrillic}[\p{Script=Cyrillic}'’ -]*$/u : /^\p{Script=Latin}[\p{Script=Latin}'’ -]*$/u;
  return script.test(name) ? text.replace(new RegExp(`\\b${STAND_IN}\\b`, 'g'), name) : text;
}

// The same in a meaning shown in the interface language ("My name is Dani.", "קוראים לי דני."): the learner's
// name where it is written in that language's script — Latin letters for English, Hebrew letters for Hebrew
// (with a joined "and", "to", "in", "that", "as" in front: ודני → ונועה; not הדני, "the Dane").
// In Hebrew a name in Latin letters goes in too (IP-m6), as the sentence of the course shows it (withName: "Mi
// chiamo Noa." beside "קוראים לי Noa."): isolated, FSI … PDI — the plain-text <bdi>, which the meaning needs as a
// string (it is also spoken and printed) — so that the Latin run neither flips the punctuation around it nor turns
// a line that starts with it left to right; a joined prefix takes a hyphen before it, as Hebrew writes it (ל-Noa).
const ISOLATE = (x) => `\u2068${x}\u2069`;
export function meaningWithName(text, ui, me, item = null) {
  const name = String(learner(me).name || '').trim();
  if (!text || !name || name.length > 30 || item?.x) return text;
  const latin = /^\p{Script=Latin}[\p{Script=Latin}'’ -]*$/u.test(name);
  if (ui === 'he') {
    const dani = /(^|[^\p{Script=Hebrew}])([ובלשכ]?)דני(?![\p{Script=Hebrew}])/gu;
    if (/^\p{Script=Hebrew}[\p{Script=Hebrew}'’" -]*$/u.test(name)) return text.replace(dani, `$1$2${name}`);
    return latin ? text.replace(dani, (all, pre, joined) => `${pre}${joined ? joined + '-' : ''}${ISOLATE(name)}`) : text;
  }
  return latin ? text.replace(new RegExp(`\\b${STAND_IN}\\b`, 'g'), name) : text;
}

// An own sentence saved without a meaning (a correction typed in the language): it cannot be asked from
// the meaning, only heard and written down, or read aloud.
const bare = (item) => !!item.own && !item.en && !item.he;

// Every item has up to two memory traces: understanding it (comp) and producing it (prod).
// A trace is dropped when the learner already has both of its skills.
export function cardTypes(profile) {
  const comp = NEED[profile.listen] + NEED[profile.read] > 0;
  const prod = NEED[profile.speak] + NEED[profile.write] > 0;
  if (!comp && !prod) return ['comp', 'prod'];
  return [comp && 'comp', prod && 'prod'].filter(Boolean);
}

// A letter is one fact (shape ↔ sound), so it gets one trace, not two. What people say to the learner
// (k: 'r', the words lane too) is understood, never produced: one comprehension trace, whatever the profile.
export function typesFor(item, profile, course, me) {
  if (item.k === 'r' || bare(item)) return ['comp'];
  // A transformation drill is one production: the sentence changed as asked (B12) — none when the learner
  // switched production off (speaking and writing both marked "Well"): its card stays stored, unserved.
  if (item.k === 'd') return cardTypes(profile).includes('prod') ? ['prod'] : [];
  const types = cardTypes(profile);
  // A conversation line comes back to be said or written (spelled, in a literacy course) — one card: the
  // conversation itself was the listening, and producing the line shows it is understood.
  if (item.x && course) return [types.includes('prod') ? 'prod' : 'comp'];
  if (item.k === 'l') return [types.includes('comp') ? 'comp' : 'prod'];
  // The other gender's sentence about the speaker: understood, not said (B9).
  if (otherGender(item, me)) return types.filter((x) => x !== 'prod');
  return types;
}

// Should this stored card still be asked? Decided per item, not per profile: a letter is reviewed through
// whichever single card it has, everything else through the traces its profile calls for. Cards of a
// trace the learner switched off stay stored but are neither served nor counted.
export function activeCard(course, cs, id, me) {
  const { itemId, type } = parseCid(id);
  const item = course.byId[itemId];
  if (!item) return false;
  const want = typesFor(item, cs.profile, course, me);
  if (item.k === 'l') return type === want[0] || !cs.cards[cid(itemId, want[0])];
  // A drill has done its work once it is solid: the pattern lives on in the unit's own sentences, so the
  // drill card is kept but no longer asked or counted (DRILL_DONE days of stability).
  if (item.k === 'd' && (cs.cards[id]?.s || 0) >= DRILL_DONE) return false;
  // So is a conversation line once it is solid (LINE_DONE days): the unit's own items keep its words practised.
  if (item.x && (cs.cards[id]?.s || 0) >= LINE_DONE) return false;
  return want.includes(type);
}

export function pickModality(type, profile, tog, rng) {
  if (type === 'comp') {
    // Understanding by ear is trained by ear: a success at reading says little about listening,
    // so comprehension reviews are mostly audio while listening still needs work.
    let l = NEED[profile.listen] * 3, r = NEED[profile.read];
    if (!tog.audio) l = 0;
    if (l + r === 0) return tog.audio && profile.listen <= profile.read ? 'listen' : 'read';
    return rng() < l / (l + r) ? 'listen' : 'read';
  }
  // Speaking is the goal of most learners: with the microphone on it comes at least as often as writing.
  let w = NEED[profile.write], s = NEED[profile.speak] * 1.25;
  if (!tog.mic) s = 0;
  if (w + s === 0) return 'write';
  return rng() < s / (w + s) ? 'speak' : 'write';
}

// Exercise ladder. Recognition (multiple choice) is only for the first meeting or after a lapse;
// from then on every step asks for recall: write down what you hear, read it aloud, fill the gap,
// produce the whole thing.
// replies: the items that answer this item when it is a question, already met by the learner.
// dictations: right dictations of this card so far (the literacy course moves on from them, B3).
export function pickExercise(item, type, card, { course, profile, tog, rng, force, replies = [], dictations = 0 }) {
  if (item.k === 'l') return type === 'comp' ? 'letter-mc' : 'letter-rev';
  // From one sentence to another (said or written: Session.pick decides, as for any production).
  if (item.k === 'd') return 'transform';
  if (bare(item)) return tog.audio && force !== 'read' && force !== 'speak' ? 'dictation' : 'read-aloud';
  if (item.k === 'r' && !course.script) {
    // What people say to you is recognised by ear the first time, then recalled from the sound alone;
    // a question of that kind, once an answer to it is known, is answered.
    const fresh = card.reps < 1 || card.s < 1;
    const ear = tog.audio && force !== 'read';
    if (!fresh && ear && replies.length) return 'answer-it';
    if (ear) return fresh ? 'listen-mc' : 'listen-recall';
    return fresh ? 'read-mc' : 'read-recall';
  }
  const mod = force || pickModality(type, profile, tog, rng);
  if (item.x) {
    // Transfer sentences are never shown first: straight to recall. A single-skill drill (force) still
    // gets an exercise of that skill.
    if (course.script) {
      if (type === 'comp') {
        if (force === 'listen' && tog.audio) return 'dictation';
        return tog.mic && profile.listen === 2 ? 'read-aloud' : 'read-mc';
      }
      if (force === 'speak' && tog.mic) return 'read-aloud';
      if (!force) return literacyWriting(card, tog, dictations);
      return tog.audio ? 'dictation' : 'produce';
    }
    if (type === 'comp') return tog.audio && force !== 'read' ? 'dictation' : 'read-mc';
    return mod === 'speak' ? 'speak' : 'produce';
  }
  const fresh = card.reps < 1 || card.s < 1;
  if (type === 'comp') {
    // A known question, heard and answered in the language: understanding shown the way a conversation
    // needs it. Every listening review of it, once one of its answers has been met.
    if (!fresh && replies.length && tog.audio && mod === 'listen' && force !== 'read') return 'answer-it';
    if (mod === 'listen' && tog.audio) return fresh ? 'listen-mc' : 'dictation';
    // A learner who already speaks the language proves they can read by reading aloud.
    if (!fresh && course.script && tog.mic && profile.listen === 2) return 'read-aloud';
    // Once an item is known, its meaning is recalled, not picked out of four.
    if (!fresh && !course.script) return 'read-recall';
    return 'read-mc';
  }
  if (course.script) {
    // Literacy track: the skill is spelling what you can already say.
    if (mod === 'speak' && force && tog.mic) return 'read-aloud';
    if (!force) return literacyWriting(card, tog, dictations);
    return tog.audio ? 'dictation' : 'produce';
  }
  // A sentence said for three weeks and more, that has an answer the learner has met: every other speaking
  // review is the heard sentence, answered (B2) — saying it from the meaning again adds little by now, and
  // a conversation needs the answer. By the card's own count, so it alternates.
  if (mod === 'speak' && card.s >= SOLID && replies.length && tog.audio && force !== 'write' && (card.reps + card.lapses) % 2 === 0) return 'answer-it';
  // A short new word may be said the first time it is recalled, so day one already has a spoken answer.
  if (mod === 'speak' && (card.reps >= 1 || profile.write === 2 || force || item.words <= 2)) return 'speak';
  if (fresh && item.c && item.words >= 3) return 'cloze';
  return 'produce';
}

// Literacy course, the spelling card: dictation first. From the third review on, writing from the meaning
// (produce) alternates with it — a learner who only ever takes dictation never composes (sim-russian: 320
// dictations, nothing written from the meaning in three weeks). Once a sentence was taken down right three
// times, more dictation adds little: it is reviewed by reading it (aloud, or for its meaning) or by
// writing it from the meaning.
export function literacyWriting(card, tog, dictations = 0) {
  if (!tog.audio) return 'produce';
  if (!(card.reps >= 2)) return 'dictation';
  const turn = (card.reps + card.lapses) % 2 === 0;
  if (dictations >= 3) return turn ? 'produce' : tog.mic ? 'read-aloud' : 'read-recall';
  return turn ? 'produce' : 'dictation';
}

// Which word to blank: the unit's pattern word first, then a different one each time the item
// comes back in this form, so the sentence is not learned as "the one where Eres is missing".
export function clozeGap(item, card) {
  // A name that also stands in the meaning shown (Me llamo ____ — "My name is Dani") is just copied.
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const isName = (w) => /^\p{Lu}/u.test(w) && new RegExp('(^|[^\\p{L}])' + esc(w) + '($|[^\\p{L}])', 'u').test(item.en);
  const words = [...new Set(item.t.split(/[\s'’]+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter((w) => w.length >= 2 && !isName(w)))];
  const order = [item.c, ...words.filter((w) => w.toLowerCase() !== String(item.c).toLowerCase())].filter(Boolean);
  return order[(card.reps + card.lapses) % order.length] || item.c;
}

// how: for a transformation drill, whether it was said ('speak') or written.
export function exSkills(ex, course, how) {
  switch (ex) {
    case 'transform': return [how === 'speak' ? 'speak' : 'write'];
    case 'listen-mc': case 'listen-recall': return ['listen'];
    case 'read-mc': case 'read-recall': case 'letter-mc': case 'letter-rev': case 'read-aloud': return ['read'];
    case 'dictation': return course.script ? ['write'] : ['listen', 'write'];
    case 'speak': return ['speak'];
    case 'answer-it': return ['listen', 'speak'];
    // An exercise form a package registered says which skills it trains (js/registry.js).
    default: return exerciseSkills(ex) || ['write'];
  }
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const isQuestion = (s) => /\?\s*$/.test(s);
const contentWords = (item) => new Set(item.t.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length >= 3));
// Cyrillic letters that beginners confuse with each other.
const CONFUSABLE = ['ВБ', 'НХ', 'РП', 'ИЙ', 'ШЩ', 'ЬЪ', 'ЕЭ', 'ЦЧ', 'ЗЭ', 'ГТ', 'УЮ', 'АЯ', 'ЕЁ'];

// Four options for a multiple-choice step. Distractors are things the learner has already met, of the
// same kind (question vs statement) and preferably sharing a word with the answer — so the choice is a
// real discrimination and cannot be made from punctuation or a name alone.
export function buildChoices(item, { course, cs, ui, rng, reverse = false, me: learnerMe }) {
  const field = reverse ? 't' : ui;
  const text = (o) => (reverse ? o.t : promptOf(o, ui, learnerMe));
  const letter = item.k === 'l';
  const similar = course.similar?.[item.id];
  const words = contentWords(item);
  const me = item.t[0];
  const seen = new Set([item[field], text(item)]);
  const taught = [], untaught = [];
  // A word of the words lane is told apart from other words: the lane's own and the units' short items.
  const candidates = item.lane === 'words' ? [...(course.wordItems || []), ...course.items.filter((o) => o.words <= 2)] : course.items;
  for (const o of shuffle(candidates, rng)) {
    if (o.id === item.id || (o.k === 'l') !== letter || seen.has(o[field]) || seen.has(text(o)) || similar?.has(o.id)) continue;
    seen.add(o[field]);
    seen.add(text(o));
    let score = (o.unit === item.unit ? 1 : 0) + (o.k === item.k ? 1 : 0) + (Math.abs(o.words - item.words) <= 1 ? 1 : 0);
    if (letter) score += CONFUSABLE.some((p) => p.includes(me) && p.includes(o.t[0])) ? 4 : 0;
    else {
      score += isQuestion(o.t) === isQuestion(item.t) ? 3 : 0;
      for (const w of contentWords(o)) if (words.has(w)) { score += 2; break; }
    }
    (cs.intro[o.id] ? taught : untaught).push({ o, score });
  }
  const byScore = (a, b) => b.score - a.score;
  taught.sort(byScore);
  untaught.sort(byScore);
  // Untaught material is used only while fewer than three taught candidates exist.
  const pool = taught.length >= 3 ? taught.slice(0, 6) : [...taught, ...untaught.slice(0, 6 - taught.length)];
  // A letter's look-alike (Ц / Ч, Ш / Щ), or a word's (course.look: брат / брать), once taught, is always one
  // of the options: that is the distinction the exercise is for.
  const looks = letter ? null : lookAlikes(course, item);
  const twin = letter ? taught.find((p) => CONFUSABLE.some((pair) => pair.includes(me) && pair.includes(p.o.t[0])))
    : looks ? taught.find((p) => looks.has(normalize(p.o.t, course.lang))) : null;
  const rest = shuffle(pool.filter((p) => p !== twin), rng);
  const wrong = (twin ? [twin, ...rest] : rest).slice(0, 3).map((p) => p.o);
  return shuffle([item, ...wrong], rng).map((o) => ({ text: text(o), correct: o.id === item.id, item: o }));
}

// The words that look like this item's (course.look pairs, data/FORMAT.md), normalised — or null.
export function lookAlikes(course, item) {
  if (!course.look?.length) return null;
  const w = normalize(item.t, course.lang);
  const out = new Set();
  for (const pair of course.look) if (Array.isArray(pair) && pair.some((x) => normalize(String(x), course.lang) === w)) for (const x of pair) if (normalize(String(x), course.lang) !== w) out.add(normalize(String(x), course.lang));
  return out.size ? out : null;
}

// The order units are taught in: the learner's track first when they chose a goal (cs.track, unit ids,
// B25), then every other unit in the course's order.
export function unitOrder(course, cs) {
  const track = Array.isArray(cs.track) ? cs.track.filter((id) => course.unitById[id]) : [];
  if (!track.length) return course.units;
  const first = [...new Set(track)];
  const set = new Set(first);
  return [...first.map((id) => course.unitById[id]), ...course.units.filter((u) => !set.has(u.id))];
}

// n items, in teaching order. free(item): an item that does not count (freeItem: a letter, a trap-free word
// of the literacy course) — up to maxFree of those come on top, listed in out.free; past that they count
// like any other. The order is never skipped: the list stops at the first item that does not fit.
export function nextNewItems(course, cs, n, { free = null, maxFree = 0 } = {}) {
  const out = [];
  out.free = new Set();
  let counted = 0, extra = 0;
  for (const unit of unitOrder(course, cs)) {
    for (const item of unit.items) {
      if (cs.intro[item.id]) continue;
      if (free && free(item) && extra < maxFree) { out.push(item); out.free.add(item.id); extra++; continue; }
      if (counted >= n) return out;
      out.push(item);
      counted++;
    }
  }
  return out;
}

// The next words of the words lane (B24): most frequent first, each once its frame is known — the unit
// it waits for (after) has been met in full — and none before the lane opens (WORDS_FROM_UNITS).
export function nextWords(course, cs, n) {
  const out = [];
  if (n <= 0 || !course.wordItems?.length || !laneOpen(course, cs)) return out;
  for (const item of course.wordItems || []) {
    if (cs.intro[item.id]) continue;
    const after = item.after && course.unitById[item.after];
    if (item.after && (!after || !after.items.every((i) => cs.intro[i.id]))) continue;
    out.push(item);
    if (out.length >= n) break;
  }
  return out;
}

// Marks items as already known (placement, "skip this unit"): introduced, with a long first interval.
export function markKnown(course, cs, items, now = Date.now(), rng = Math.random) {
  for (const item of items) {
    if (cs.intro[item.id]) continue;
    cs.intro[item.id] = now;
    cs.units[item.unit] ||= now;
    for (const type of typesFor(item, cs.profile, course)) cs.cards[cid(item.id, type)] = { ...review(newCard(now), 4, now, rng, { retention: retentionOf() }), k: 1 };
  }
}

// Placement: the rows a learner can be asked about — units from which nothing has been learned yet.
// A literacy course lists its own check words per unit (course.placement.rows); any other course is
// checked with the last two sentences of each unit, which are its fullest.
export function placementRows(course, cs) {
  const fresh = (u) => !!u && !u.items.some((i) => cs && cs.intro[i.id]);
  if (course.placement) {
    return course.placement.rows
      .map((r) => ({ unit: course.unitById[r.unit], texts: r.words.map((w) => ({ t: w })) }))
      .filter((r) => fresh(r.unit));
  }
  return course.units.filter(fresh).map((unit) => {
    const sentences = unit.items.filter((i) => i.k === 's');
    const pool = sentences.length >= 2 ? sentences : unit.items.filter((i) => i.k !== 'l');
    return { unit, texts: pool.slice(-2).map((i) => ({ t: i.t, st: i.st, item: i })) };
  });
}

// Marks the chosen units as known: introduced, and due again only after a long first interval —
// so a too-generous answer corrects itself when the material comes back and is missed.
// A placed unit's message to answer (a unit without a story: the Russian alphabet units) is not the next thing to
// do either: like the unit's items it is known (rated easy once, so a good answer then gives a long interval, not
// a new card's first short one) and comes back after a long first interval (KNOWN #4: placed past ru15, a reader
// got the messages of ru01–ru06 one after another, and again 18 days later).
export const PLACED_REPLY_DAYS = 60;
export function applyPlacement(course, cs, units, now = Date.now(), rng = Math.random) {
  for (const unit of units) {
    markKnown(course, cs, unit.items, now, rng);
    cs.units[unit.id] ||= now;
    if (unit.reply && !unit.story && !cs.ext?.reply?.cards?.[unit.id]) {
      Object.assign(addPseudo(cs, 'reply', unit.id, now), review(newCard(now), 4, now, rng), { due: dayStart(now) + PLACED_REPLY_DAYS * DAY });
    }
  }
}

// A unit's story unlocks the day after its last item was introduced, so it is met cold: known words,
// new sentences, no warm-up. Returns the first unit whose story is waiting, or null.
export function nextStory(course, cs, now) {
  const today = dayStart(now);
  for (const unit of course.units) {
    if (!unit.story || cs.stories?.[unit.id]) continue;
    if (!unit.items.every((i) => cs.intro[i.id])) continue;
    if (Math.max(...unit.items.map((i) => cs.intro[i.id])) >= today) continue;
    return unit;
  }
  return null;
}

export const storyUnlocked = (unit, cs) => !!unit.story && unit.items.every((i) => cs.intro[i.id]);

// Conversation lines met for the first time come at most this many a day (completeStory, syncTransfer).
export const LINES_A_DAY = 2;

// The days on which conversation lines not yet practised will first come up: a map day start → how many.
function lineDays(course, cs, now) {
  const per = new Map();
  for (const [id, card] of Object.entries(cs.cards)) {
    if (card.reps > 0 || !(card.due > now) || !course.byId[parseCid(id).itemId]?.x) continue;
    const d = dayStart(card.due);
    per.set(d, (per.get(d) || 0) + 1);
  }
  return per;
}

// Introduces conversation lines as practice: each on the first day from tomorrow that has fewer than
// LINES_A_DAY lines coming up for the first time (so two stories finished on one day, or lines found after an
// update, never pile up on one day). Returns how many were introduced.
function releaseLines(course, cs, items, now) {
  let per = null, n = 0;
  for (const item of items) {
    if (cs.intro[item.id]) continue;
    per ||= lineDays(course, cs, now);
    let day = dayStart(dayStart(now) + DAY + 3600e3);
    while ((per.get(day) || 0) >= LINES_A_DAY) day = dayStart(day + DAY + 3600e3);
    cs.intro[item.id] = now;
    for (const type of typesFor(item, cs.profile, course)) {
      const id = cid(item.id, type);
      if (!cs.cards[id]) cs.cards[id] = { ...newCard(now), due: day };
    }
    per.set(day, (per.get(day) || 0) + 1);
    n++;
  }
  return n;
}

// Records a finished story. The first time, its lines are released as transfer practice, two new
// sentences a day starting tomorrow. Returns the points earned.
export function completeStory(course, cs, unit, { correct = 0, total = 0 } = {}, now = Date.now()) {
  const first = !(cs.stories ||= {})[unit.id];
  cs.stories[unit.id] = { ts: now, ok: correct, n: total };
  if (first) releaseLines(course, cs, unit.transfer || [], now);
  const xp = first ? 4 + 4 * correct : 2;
  cs.xp = (cs.xp || 0) + xp;
  return xp;
}

// Conversation lines after a content update (CODE-3): the lines of a unit are chosen from its story (js/courses.js
// pickLines), so new items, an edited story or a line's new wording can give a story finished long ago lines the
// learner has never met — and completeStory releases them only on the first finish. Each such line is introduced
// now as it would have been then: at most LINES_A_DAY first meetings a day, from tomorrow, in teaching order.
// Lines that are gone keep their cards (an id is never reused: tools/validate.mjs keys), which are no longer asked.
// Only for a story that did release lines when it was finished (some line of its unit was met, under any id): a
// story marked as heard some other way has given no practice to complete. Returns how many lines were introduced.
export function syncTransfer(course, cs, now = Date.now()) {
  if (!cs?.stories || !course?.transfer?.length) return 0;
  const released = new Set();
  for (const id of Object.keys(cs.intro || {})) {
    const k = id.indexOf(':~');
    if (k > 0) released.add(id.slice(0, k));
  }
  const missing = [];
  for (const unit of unitOrder(course, cs)) {
    if (!cs.stories[unit.id] || !released.has(unit.id)) continue;
    for (const item of unit.transfer || []) if (!cs.intro[item.id]) missing.push(item);
  }
  return missing.length ? releaseLines(course, cs, missing, now) : 0;
}

export function dueCards(course, cs, now, me) {
  syncOwn(course, cs);
  const due = [];
  for (const [id, card] of Object.entries(cs.cards)) {
    if (card.due <= now && activeCard(course, cs, id, me)) due.push({ id, card, r: cardR(card, now) });
  }
  return due.sort((a, b) => a.r - b.r);
}

// ── Spending review time better (ROADMAP B3) ─────────────────────────────────────────────────────────

// A question the learner can already answer: its comprehension review is the heard question, answered —
// practice of its own, never credited.
export const answerable = (course, cs, item) => (course.replies?.[item.id] || []).some((r) => !r.lit && cs.intro[r.id]);
// A real question (not a statement that only has rejoinders: "Estoy cansada." → "¿Por qué?").
export const isAsked = (item) => /[?¿]/.test(item?.t || '');

// Implied credit: a comprehension card that falls due while its item's production card is solid (SOLID
// days or more) and not due itself is credited without being asked — whoever can say a sentence after
// three weeks understands it. (A production card that is due too is asked, and a right answer credits
// the comprehension card in the session itself: Session.answer.) A question the learner can answer is never
// credited: hearing it and answering is its review. A statement with rejoinders is (MEAS-1: 327 of the 525
// Spanish items with replies are statements, and keeping all of them out of the credit cost about 30% of
// the new items from month 3); every second of its credits is kept as a heard answer (Session.creditDue).
export function creditable(course, cs, id, now, me) {
  const { itemId, type } = parseCid(id);
  if (type !== 'comp') return false;
  const item = course.byId[itemId];
  if (!item || item.k === 'l' || item.k === 'r' || item.x || (answerable(course, cs, item) && isAsked(item))) return false;
  const p = cs.cards[cid(itemId, 'prod')];
  return !!p && p.reps > 0 && p.s >= SOLID && p.due > now && activeCard(course, cs, cid(itemId, 'prod'), me);
}

// The credited review: rated good at its due time (no bonus for having waited), and the next interval
// starts today, so a card credited late is not due again at once.
export function creditCard(card, now, rng = Math.random, retention) {
  const at = Math.max(Math.min(card.due, now), card.last || 0);
  const r = review(card, 3, at, rng, { retention: retentionOf(retention) });
  return { ...r, due: dayStart(now) + Math.max(DAY, r.due - dayStart(at)), last: now };
}

// cs.miss[cardId] = { input, ts, ex }: the last wrong answer per card (contract with the mistakes notebook,
// B16), the newest MISS_MAX kept. A new miss clears the mark that its contrast was shown (c). gap: in a gap
// exercise, the word the gap stood for (input is only what was typed in it), so the sentence can be rebuilt.
export function recordMiss(cs, id, { input = '', ex = '', gap = '' } = {}, now = Date.now()) {
  const box = (cs.miss ||= {});
  box[id] = { input: String(input || '').slice(0, 300), ts: now, ex: String(ex || '') };
  if (ex === 'cloze' && gap) box[id].gap = String(gap).slice(0, 60);
  const ids = Object.keys(box);
  if (ids.length > MISS_MAX) {
    ids.sort((a, b) => box[a].ts - box[b].ts).slice(0, ids.length - MISS_MAX).forEach((k) => delete box[k]);
  }
  return box[id];
}

// How long a wrong answer counts: the mistake notebook shows this many days of cs.miss, and a card missed
// in them is a weak spot (B16).
export const MISS_DAYS = 30;
// Weak spots (B16): a card missed in the last MISS_DAYS days, or one that has lapsed twice or more. Not every
// card that ever lapsed once — after a few months that was nearly everything (363 of 476 items at day 150),
// and a drill of everything is no drill. A first answer that was wrong is a miss without a lapse: it counts
// while it is recent.
export function isWeak(cs, id, card = cs?.cards?.[id], now = Date.now()) {
  if (!card) return false;
  const at = cs.miss?.[id]?.ts;
  return (Number.isFinite(at) && at >= now - MISS_DAYS * DAY) || (card.lapses || 0) >= 2;
}
// The weak cards of a course that are still practised, the most lapsed first, then the most recently missed:
// [{ id, card, item }]. For Progress (its weak-spots card) and the weak-spots drill alike.
export function weakCards(course, cs, now = Date.now(), me) {
  syncOwn(course, cs);
  return Object.entries(cs.cards)
    .filter(([id, card]) => drillable(course, cs, id, card, 'weak', me, { now }))
    .map(([id, card]) => ({ id, card, item: course.byId[parseCid(id).itemId] }))
    .sort((a, b) => (b.card.lapses || 0) - (a.card.lapses || 0) || (cs.miss?.[b.id]?.ts || 0) - (cs.miss?.[a.id]?.ts || 0));
}

// The cards a "Practise these" session asks (mode custom): ids are item ids (both of the item's cards) or card
// ids (`<item>|p`, `<item>|c`: that card alone, as the mistake notebook passes them). Only cards the learner has
// and still practises (activeCard: not a switched-off skill, not the other gender's sentence to say); an id
// that is not one of this course's is left out. Each card once, in the order asked.
export function customCards(course, cs, ids = [], me) {
  syncOwn(course, cs);
  const out = new Set();
  for (const raw of Array.isArray(ids) ? ids : []) {
    const id = String(raw || '').trim();
    if (!id) continue;
    const one = /\|[pc]$/.test(id);
    const list = one ? [id] : [cid(id, 'prod'), cid(id, 'comp')];
    for (const c of list) if (cs.cards[c] && course.byId[parseCid(c).itemId] && activeCard(course, cs, c, me)) out.add(c);
  }
  return [...out];
}

// A leech's next showing is preceded by a contrast card: once per miss.
export function needsContrast(cs, id) {
  const card = cs.cards[id], miss = cs.miss?.[id];
  return !!card && card.lapses >= LEECH && !!miss && !miss.c;
}

// What the contrast card shows: the last wrong answer against what was asked for, word by word, and whether
// the only difference is a name (the learner's own put for Dani's, or for a place) or one of the item's
// alternatives — then the learner may say their answer was right. What the answer is compared with depends
// on the exercise it was given in (miss.ex):
//   answer-it: a reply to a heard question — compared with the closest answer that would have fitted
//     (course.replies, the met ones first), never with the question itself (returned as answer);
//   cloze: only the gap was typed — the sentence with that word in the gap (miss.gap, else item.c) is
//     compared (returned as said), unless the whole sentence was typed;
//   anything else: the answer against the item's sentence.
// me: the learner's details — their own name stands in the target where it says Dani (withName); cs: the
// learner's state, to prefer replies already met.
// Returns { input, said, diff, right, answer }: diff null when there is nothing to compare (nothing typed,
// or the gap or the replies cannot be found).
export function contrastOf(course, item, miss, me, { cs = null } = {}) {
  const input = String(miss?.input || '').trim();
  const out = { input, said: input, diff: null, right: false, answer: null };
  if (!input) return out;
  const lang = course.lang;
  let target = item;
  if (miss.ex === 'answer-it') {
    const all = course.replies?.[item.id] || [];
    const met = cs ? all.filter((r) => r.lit || cs.intro?.[r.id]) : [];
    let best = null;
    for (const r of met.length ? met : all) {
      for (const t of [r.t, ...(r.alt || [])]) {
        const d = diffWords(input, withName(t, course, me, r), lang);
        // (the most words in common, a misspelt one as half: the answer the learner was nearest to; on a tie
        // the first listed, the answer the course teaches for it)
        const score = d.matched + 0.5 * d.target.filter((w) => !w.ok && w.letters).length;
        if (!best || score > best.score) best = { r, t, d, score };
      }
    }
    if (!best) return out;
    target = { ...best.r, t: best.t };
    out.answer = target;
    out.diff = best.d;
  } else {
    if (miss.ex === 'cloze') {
      const filled = filledGap(item.t, miss.gap || item.c, input, lang);
      if (!filled) return out;
      out.said = filled;
    }
    out.diff = diffWords(out.said, withName(item.t, course, me, item), lang);
  }
  // (in a dictation only what was said is right: neither another name nor another wording)
  if (miss.ex === 'dictation') return out;
  const { diff } = out;
  const first = diff.target.findIndex((w) => bareWord(w.w));
  const own = ownWords(me, lang);
  // The words that differ, in runs (a place may be two words: Tel Aviv for Haifa), paired in order: each
  // run of the target a name, each run typed in its place a name too.
  const tRuns = wrongRuns(diff.target), uRuns = wrongRuns(diff.input);
  const onlyNames = tRuns.length > 0 && tRuns.length === uRuns.length && tRuns.every((r, n) =>
    r.ws.every((w, j) => nameAt(course, target, w, r.start + j === first, own))
    && uRuns[n].ws.every((w) => nameTyped(course, r.ws.join(' '), w, own)));
  const same = (a) => fold(normalize(a, lang), lang) === fold(normalize(out.said, lang), lang);
  const asAlt = [target.t, withName(target.t, course, me, target), ...(target.alt || []), ...(target.hom || [])].some(same);
  out.right = onlyNames || asAlt;
  return out;
}

// The sentence a gap answer stands for: the word typed put into the gap, found as the gap step finds it
// (also after an elision: m'____), or the whole sentence when that was typed. null: the gap is not there.
export function filledGap(text, gap, input, lang = '') {
  const typed = String(input || '').trim();
  const g = normalize(gap || '', lang);
  if (!typed || !g || !text) return null;
  const count = (s) => normalize(s, lang).split(' ').filter(Boolean).length;
  // (more words than the gap holds, and about as many as the sentence has, or far more than the gap: the
  // whole sentence was typed — "no soy" in the gap of "No ____ de aquí." was typed in the gap)
  const n = count(typed), ng = count(gap);
  if (n > ng && (n >= count(text) - 1 || n > ng + 2)) return typed;
  const toks = String(text).split(/(\s+)/);
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i];
    if (!w.trim()) continue;
    if (normalize(w, lang) === g) {
      const m = w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
      toks[i] = m[1] + typed + m[3];
      return toks.join('');
    }
    if (/['’]/.test(w)) {
      const parts = w.split(/(['’])/);
      const k = parts.findIndex((part) => normalize(part, lang) === g);
      if (k >= 0) {
        parts[k] = typed + parts[k].match(/[^\p{L}\p{N}]*$/u)[0];
        toks[i] = parts.join('');
        return toks.join('');
      }
    }
  }
  return null;
}

// A gap typed on its own, in the literacy course (js/punct.js, B10): its commas and capitals are checked in the
// sentence it fills, so that a name keeps its capital wherever the gap stands — but the capital that only its
// place gives a word (the first of a sentence, or of quoted speech) is not asked of it: the screen writes the
// sentence, the learner one word of it, and "обычно" in "____ пью чай." is the word, rightly spelt.
export const PLACE_CAPITALS = ['capital', 'quote'];
// plain: checkTyped's verdict on the gap without punct; sentence: the item's; filled: that sentence with the gap
// filled (filledGap); punct: as checkTyped takes it ({ course, unit }). Returns plain, or withPunct's verdict on
// what the gap can hold (best stays the gap's).
export function gapPunct(plain, sentence, filled, punct) {
  if (!plain || plain.result === 'wrong' || !punct || !filled || !sentence) return plain;
  const r = withPunct({ ...plain, best: sentence }, filled, punct);
  const rest = (r.punct || []).filter((x) => !PLACE_CAPITALS.includes(x.kind));
  if (!rest.length) return plain;
  const note = punctNote(rest);
  // (from unit 16 on a slip makes the answer wrong, with the reason; before, it is a note on a right one)
  return { ...r, best: plain.best, punct: rest, ...(r.result === 'wrong' ? { why: note } : { note }) };
}

// The wrong words of one side of a word diff, in runs of neighbours (at most three words: a name or a
// place, not a sentence). { start, ws }.
function wrongRuns(pieces) {
  const runs = [];
  pieces.forEach((p, k) => {
    if (p.ok) return;
    const last = runs[runs.length - 1];
    if (last && last.end === k - 1 && last.ws.length < 3) { last.ws.push(p.w); last.end = k; } else runs.push({ start: k, end: k, ws: [p.w] });
  });
  return runs;
}

// Formal "you" is written with a capital inside a sentence (Sie, Lei, Usted, Вы): a word of the language
// that the learner must get right, never a name.
const FORMAL = new Set(['sie', 'ihnen', 'ihr', 'ihre', 'ihren', 'ihrem', 'ihrer', 'lei', 'la', 'le', 'loro', 'usted', 'ustedes', 'vous',
  'você', 'vocês', 'вы', 'вас', 'вам', 'вами', 'ваш', 'ваша', 'ваше', 'ваши']);
const bareWord = (w) => String(w).replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// The learner's own name and city, word by word (About me): what they may put for Dani or for a place.
function ownWords(me, lang) {
  const m = learner(me);
  return new Set([m.name, m.city].filter((x) => typeof x === 'string').flatMap((x) => normalize(x, lang).split(' ')).filter(Boolean));
}
// Is this word of the target a name the learner may put their own in place of? Dani (the stand-in), the
// learner's own name or city, someone who speaks in the course's conversations (Luis, Giulia), or a
// capitalised word inside the sentence that its meaning also has as it is (Israel in "I come from
// Israel", Madrid) — not just any capitalised word: every German noun has a capital, and so has the
// formal Sie or Lei.
function nameAt(course, item, w, first, own) {
  const c = bareWord(w), n = normalize(c, course.lang);
  if (!c) return false;
  if (c === STAND_IN) return true;
  // (the learner's own name where the sentence says Dani, whatever its capitals; elsewhere with a capital —
  // "¿Qué tal?" has no name in it for a learner called Tal)
  if (own.has(n) && (/^\p{Lu}/u.test(c) || new RegExp(`\\b${STAND_IN}\\b`).test(item.t))) return true;
  if (!/^\p{Lu}/u.test(c) || FORMAL.has(n)) return false;
  if (course.people?.has(n)) return true;
  if (first) return false;
  return new RegExp(`(^|[^\\p{L}])${escRe(c)}($|[^\\p{L}])`, 'u').test(item.en || '');
}
// Is the word typed in its place a name too? The learner's own, or a word that is no word of the course
// (Noa, Haifa) and no misspelling of the target's (Isreal for Israel): "der Tee" for "der Kaffee" is a
// mistake, whatever the capitals.
function nameTyped(course, target, typed, own) {
  const c = bareWord(typed), n = normalize(c, course.lang);
  if (c.length < 2 || !/^\p{L}+(['’-]\p{L}+)*$/u.test(c)) return false;
  if (own.has(n)) return true;
  if (course.lexicon?.has(n)) return false;
  const a = fold(n, course.lang), b = fold(normalize(bareWord(target), course.lang), course.lang);
  return distance(a, b) > Math.max(1, Math.floor(b.length / 3));
}

// A spoken first attempt that was real words and close (one word off): the retry names the contrast rather
// than a neutral "try again" (sim-romance: "Sou cansada" for "Estou cansada"). Returns null, or
// { kind: 'verb' | 'ending' | 'word', said, want, pair } — pair: the two verbs, as "ser / estar".
const BE_HAVE = {
  es: { ser: 'soy eres es somos sois son', estar: 'estoy estás está estamos estáis están', tener: 'tengo tienes tiene tenemos tenéis tienen' },
  pt: { ser: 'sou és é somos são', estar: 'estou está estás estamos estão tô tá', ter: 'tenho tem tens temos têm' },
  fr: { être: 'suis es est sommes êtes sont', avoir: 'ai as a avons avez ont' },
  it: { essere: 'sono sei è siamo siete', avere: 'ho hai ha abbiamo avete hanno', stare: 'sto stai sta stiamo state stanno' },
  de: { sein: 'bin bist ist sind seid', haben: 'habe hab hast hat haben habt' },
};
const VERB_OF = Object.fromEntries(Object.entries(BE_HAVE).map(([id, v]) => [id, new Map(Object.entries(v).flatMap(([verb, forms]) => forms.split(' ').map((f) => [f, verb])))]));
export function retryHint(heard, targets, course) {
  const said = String(heard || '').trim();
  if (!said) return null;
  const lang = course.lang, id = course.id;
  const bare = (w) => normalize(w, lang);
  // only real words of the language: a mishearing is not a near miss
  if (!bare(said).split(' ').every((w) => w && course.lexicon?.has(w))) return null;
  let best = null;
  for (const t of targets) {
    const d = diffWords(said, t, lang);
    const wt = d.target.filter((w) => !w.ok), wu = d.input.filter((w) => !w.ok);
    if (wt.length !== 1 || wu.length !== 1 || d.target.length !== d.input.length) continue;
    const a = bare(wu[0].w), b = bare(wt[0].w);
    const verbs = VERB_OF[id];
    let hint;
    if (verbs && verbs.has(a) && verbs.has(b) && verbs.get(a) !== verbs.get(b)) hint = { kind: 'verb', said: wu[0].w, want: wt[0].w, pair: `${verbs.get(a)} / ${verbs.get(b)}` };
    else if (a.length >= 4 && b.length >= 4 && a.slice(0, -2) === b.slice(0, -2) && fold(a, lang) !== fold(b, lang)) hint = { kind: 'ending', said: wu[0].w, want: wt[0].w };
    else hint = { kind: 'word', said: wu[0].w, want: wt[0].w };
    if (!best || (best.kind === 'word' && hint.kind !== 'word')) best = hint;
  }
  return best;
}

// Latency (B3, for fluency B15): ms from a prompt being ready to the first keystroke or sound of a right
// first answer, kept per card as the median of the last five (cs.ext.lat; the samples in cs.ext.sched.lat5).
export function noteLatency(cs, id, ms) {
  if (!(Number.isFinite(ms) && ms > 0 && ms < 3600000)) return null;
  const ext = (cs.ext ||= {});
  const sched = (ext.sched ||= { dict: {}, lat5: {} });
  const list = ((sched.lat5 ||= {})[id] ||= []);
  list.push(Math.round(ms));
  if (list.length > 5) list.splice(0, list.length - 5);
  const sorted = list.slice().sort((a, b) => a - b);
  const m = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
  (ext.lat ||= {})[id] = Math.round(m);
  return ext.lat[id];
}

// The literacy course is behind when the reviews it plans against (load: today's, or the average of the next three
// days if heavier) fill the session's capacity: then nothing new comes that day (Session.build). Other courses keep
// their one new item a day (newBudget), and so does a session shorter than BEHIND_MINUTES: in five minutes the
// Russian reviews fill the session on most days from the third month, and the rule stopped the course on a third
// of them — 1.09 → 0.72 new items a day in months 3–12, 441 → 323 items met in the year (simulated, seeds 3/5/7);
// the rule was measured, and is needed, at ten minutes (fix plan R3-D).
export const BEHIND_MINUTES = 10;
export const behindOn = (course, load, capacity, minutes) => !!course?.script && minutes >= BEHIND_MINUTES && load >= capacity;

// How many new items today's session can afford. Reviews come first: the more that are due,
// the fewer new items — this keeps a 10-minute habit sustainable instead of building a backlog.
// pace: exercises a minute this learner really does (about 5 by default; measured from their sessions).
export function newBudget(minutes, dueCount, recentAccuracy, pace = 5) {
  const capacity = minutes * pace;
  const load = Math.min(1, dueCount / capacity);
  // Reviews may slow new material down but never stop it: one new item a day keeps the course moving,
  // unless accuracy says the learner is already overloaded.
  if (load >= 1) return recentAccuracy != null && recentAccuracy < 0.7 ? 0 : 1;
  let n = Math.max(1, Math.round(minutes * 0.7 * (1 - load)));
  if (recentAccuracy != null && recentAccuracy < 0.7) n = Math.max(1, Math.ceil(n / 2));
  return n;
}

const FORCE = {
  listen: { type: 'comp', mod: 'listen' },
  read: { type: 'comp', mod: 'read' },
  speak: { type: 'prod', mod: 'speak' },
  write: { type: 'prod', mod: 'write' },
};

// Can this card be used in a single-skill or weak-spots drill? Letters belong only to reading
// (through whichever card they have); weak spots are drawn from the traces that are still active.
// now: the clock a recent miss is measured against (isWeak); custom: the cards a "Practise these" session asks.
function drillable(course, cs, id, card, mode, me, { now = Date.now(), custom = null } = {}) {
  const { itemId, type } = parseCid(id);
  const item = course.byId[itemId];
  if (!item) return false;
  if (mode === 'weak') return isWeak(cs, id, card, now) && activeCard(course, cs, id, me);
  if (mode === 'custom') return !!custom && custom.has(id) && activeCard(course, cs, id, me);
  const f = FORCE[mode];
  if (!f || !(card.reps > 0)) return false;
  if (item.k === 'l') return mode === 'read' && activeCard(course, cs, id, me);
  // never said: what people say to you, and the other gender's sentence about the speaker
  if (type === 'prod' && (item.k === 'r' || otherGender(item, me))) return false;
  return type === f.type;
}

// Whole days without practice before today (yesterday first), across all languages: today does not count
// as missed while it is still going on. 0 when nothing was practised before today; 60 at most.
export function daysAway(days, now = Date.now()) {
  const today = dayKey(now);
  if (!Object.keys(days).some((k) => k < today && practised(days[k]))) return 0;
  let n = 0;
  while (n < 60 && !practised(days[dayKey(addDays(now, -(n + 1)))])) n++;
  return n;
}

// The short way back (three minutes of the most overdue reviews, nothing new) is offered only after at
// least two whole days away, and only when more is due than one session can hold: after a single missed
// day the normal session, new items included, is still the right size.
export function offerCatchUp({ missed, due, minutes, pace = 5 }) {
  return missed >= 2 && due > minutes * pace;
}

// ── The learner's own sentences (B3, B8) ─────────────────────────────────────────────────────────────

// The course object knows this learner's own items (courses.js registerOwn): called wherever cards are
// counted or planned, since a screen may count cards before any session has run. Cheap when nothing changed.
export function syncOwn(course, cs) {
  if (course && cs) registerOwn(course, cs.ext?.own?.items || []);
}

// Contract (ROADMAP §5.3, B8): addOwnItem(courseId, { t, en?, he?, from }) saves a sentence of the learner's
// own — a correction from a real conversation, a "word I needed" — as an item of unit `<course>-own`, with
// both its cards in cs.cards, due from tomorrow (today it would be copied from what was just typed). Returns
// the item, or null when there is no text. The same sentence twice is one item (a meaning given the second
// time fills in a missing one). Saved on the device at once.
// (opts.cs and opts.now for tests and callers that hold the course state; the Wave 0 stub's argument order,
// (course, cs, fields, now), is accepted too.)
export function addOwnItem(courseOrId, fields = {}, opts = {}, stubNow = undefined) {
  // (course, cs, fields, now): the stub's order
  if (fields && fields.cards && typeof fields.cards === 'object' && !Array.isArray(fields.cards)) return addOwnItem(courseOrId, opts, { cs: fields, now: stubNow });
  const course = typeof courseOrId === 'string' ? COURSES[courseOrId] : courseOrId;
  if (!course || !fields || typeof fields !== 'object') return null;
  const t = String(fields.t || '').trim().replace(/\s+/g, ' ').slice(0, 200);
  if (!t) return null;
  const clip = (x) => (typeof x === 'string' ? x.trim().replace(/\s+/g, ' ').slice(0, 200) : '');
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const cs = opts.cs || courseState(course.id, course.defaultProfile);
  const own = ((cs.ext ||= {}).own ||= {});
  const items = Array.isArray(own.items) ? own.items : (own.items = []);
  const same = items.find((o) => normalize(o.t, course.lang) === normalize(t, course.lang));
  let row = same;
  if (same) {
    if (!same.en && clip(fields.en)) same.en = clip(fields.en);
    if (!same.he && clip(fields.he)) same.he = clip(fields.he);
  } else {
    // a key of its own, never reused: progress is stored under it
    let key = 'o' + Math.max(0, Math.floor(now)).toString(36);
    while (items.some((o) => o.key === key) || course.byId[`${course.id}-own:${key}`]) key += 'x';
    row = { key, t, en: clip(fields.en), he: clip(fields.he), from: clip(fields.from || fields.src).slice(0, 32), ts: now };
    items.push(row);
    // the oldest go first when the list is full
    while (items.length > OWN_MAX) removeOwnItem(course, items[0].key, { cs, save: false });
  }
  syncOwn(course, cs);
  const item = course.byId[`${course.id}-own:${row.key}`];
  if (!item) return null;
  cs.intro[item.id] ??= now;
  for (const type of ['comp', 'prod']) cs.cards[cid(item.id, type)] ??= { ...newCard(now), due: dayStart(now) + DAY };
  if (!opts.cs) save();
  return item;
}

// Takes an own sentence away again, with its cards and its last miss.
export function removeOwnItem(courseOrId, key, opts = {}) {
  const course = typeof courseOrId === 'string' ? COURSES[courseOrId] : courseOrId;
  if (!course) return false;
  const cs = opts.cs || state.courses[course.id];
  const items = cs?.ext?.own?.items;
  const k = Array.isArray(items) ? items.findIndex((o) => o.key === key) : -1;
  if (k < 0) return false;
  items.splice(k, 1);
  const id = `${course.id}-own:${key}`;
  delete cs.intro[id];
  for (const type of ['comp', 'prod']) { delete cs.cards[cid(id, type)]; if (cs.miss) delete cs.miss[cid(id, type)]; }
  syncOwn(course, cs);
  if (!opts.cs && opts.save !== false) save();
  return true;
}

export function drillCount(course, cs, mode, me, now = Date.now()) {
  syncOwn(course, cs);
  if (mode === 'qa') return quickQuestions(course, cs, me).length;
  return Object.entries(cs.cards).filter(([id, c]) => drillable(course, cs, id, c, mode, me, { now })).length;
}

// ── Transformation drills (B12) ──────────────────────────────────────────────────────────────────────

// A drill answered with the sentence it started from changed nothing: wrong, whatever the grader would
// forgive in it (J'ai 32 ans. for J'ai trente-deux ans. reads right to a grader that takes digits).
export const drillUnchanged = (item, input, lang = '') => item.k === 'd' && !!item.from && normalize(input, lang) === normalize(item.from, lang);
// What a drill changes the grader's rules on: one that starts from a number in digits asks for it in
// words, so digits typed again do not count as the words (checkTyped's digits rule is off).
export const drillGrading = (item) => (item.k === 'd' && /\d/.test(item.from || '') ? { digits: false } : {});

// A unit's drills are released once its story is done (the day after its last item, like the story
// itself, when the unit has no story): the pattern has been met in use by then.
export function drillsReady(unit, cs, now) {
  if (!unit.drillItems?.length) return false;
  if (unit.story) return !!cs.stories?.[unit.id];
  if (!unit.items.length || !unit.items.every((i) => cs.intro[i.id])) return false;
  return Math.max(...unit.items.map((i) => cs.intro[i.id])) < dayStart(now);
}

// Releases up to `room` drills — DRILLS_A_DAY a day in all, in teaching order — as production cards due
// now. Returns the items released. (Released, not introduced: a drill is its own prompt.)
export function releaseDrills(course, cs, now, room = DRILLS_A_DAY) {
  const today = dayStart(now);
  const done = (course.drillItems || []).filter((it) => cs.intro[it.id] >= today).length;
  let n = Math.min(room, DRILLS_A_DAY - done);
  const out = [];
  // (production switched off: no drills are released — they would be neither served nor counted)
  if (n <= 0 || !cardTypes(cs.profile).includes('prod')) return out;
  for (const unit of unitOrder(course, cs)) {
    if (!drillsReady(unit, cs, now)) continue;
    for (const item of drillsOf(unit)) {
      if (cs.intro[item.id]) continue;
      cs.intro[item.id] = now;
      cs.cards[cid(item.id, 'prod')] ||= newCard(now);
      out.push(item);
      if (--n <= 0) return out;
    }
  }
  return out;
}

// ── Quick questions (B2, mode qa) ────────────────────────────────────────────────────────────────────

// Every met item that is a question — or a statement with rejoinders — the learner can already answer
// (an answer of it met), due or not, with the card its heard answer reviews: the comprehension card when it
// is active, else the production card. Most forgotten first.
export function quickQuestions(course, cs, me, now = Date.now()) {
  const out = [];
  for (const q of Object.keys(course.replies || {})) {
    const item = course.byId[q];
    if (!item || !cs.intro[item.id] || !answerable(course, cs, item)) continue;
    const id = ['comp', 'prod'].map((ty) => cid(item.id, ty)).find((x) => cs.cards[x] && cs.cards[x].reps > 0 && activeCard(course, cs, x, me));
    if (id) out.push({ id, item, r: cardR(cs.cards[id], now) });
  }
  return out.sort((a, b) => a.r - b.r);
}

// Quick questions as exercise steps, for another screen's plan (a Talk tab filler): each is answered by
// ear, whatever the card's usual exercise would be (step.qa).
export function quickSteps(course, cs, { me, now = Date.now(), n = 6 } = {}) {
  return quickQuestions(course, cs, me, now).slice(0, n).map(({ id, item }) => ({ kind: 'ex', cid: id, item, type: parseCid(id).type, qa: true }));
}

// ── Reply to a message (B10) ─────────────────────────────────────────────────────────────────────────

// A unit's message (unit.reply) is answered in writing the day after its story (or after its last item,
// without a story), then again every few days: a pseudo-card per unit in cs.ext.reply.cards, the last
// one answered in cs.ext.reply.last.
export function syncReplies(course, cs, now) {
  for (const unit of course.units) {
    if (!unit.reply) continue;
    const ready = unit.story ? cs.stories?.[unit.id]?.ts : unit.items.length && unit.items.every((i) => cs.intro[i.id]) ? Math.max(...unit.items.map((i) => cs.intro[i.id])) : null;
    if (!Number.isFinite(ready)) continue;
    if (!cs.ext?.reply?.cards?.[unit.id]) addPseudo(cs, 'reply', unit.id, now, { due: dayStart(ready) + DAY });
  }
}

// The unit whose message is to be answered now, or null: one every REPLY_EVERY days at most, the most
// forgotten first, and only for a learner who practises producing the language.
export function nextReply(course, cs, now) {
  if (!(NEED[cs.profile.write] + NEED[cs.profile.speak] > 0)) return null;
  syncReplies(course, cs, now);
  const last = cs.ext?.reply?.last;
  if (Number.isFinite(last) && dayStart(now) - dayStart(last) < REPLY_EVERY * DAY) return null;
  // (the most forgotten first; among new ones, in teaching order)
  const at = (id) => course.unitById[id]?.index ?? 1e9;
  const due = duePseudo(cs, 'reply', now).filter(({ id }) => course.unitById[id]?.reply).sort((a, b) => a.r - b.r || at(a.id) - at(b.id));
  return due.length ? course.unitById[due[0].id] : null;
}

// Was a message already waiting yesterday — its REPLY_EVERY days up and one due before today began — and left
// out? Then it comes earlier in the plan, the more so the longer it has waited (Session.build counts the days,
// planSlots places it).
export function replyLate(course, cs, now) {
  const last = cs.ext?.reply?.last;
  if (Number.isFinite(last) && dayStart(now) - DAY - dayStart(last) < REPLY_EVERY * DAY) return false;
  return duePseudo(cs, 'reply', dayStart(now) - 1).some(({ id }) => course.unitById[id]?.reply);
}

// Literacy course: a letter, or a word whose spelling holds no trap (мама, кот), costs next to nothing to
// learn — it does not count against the day's ceiling on new items (B3).
export const freeItem = (course, item) => !!course.script && !item.x && item.k !== 'r' && (item.k === 'l' || !spellingTrap(item.t, item.st || ''));

// How many exercises should be waiting before a new item's first retrievals are slotted in, so that
// they are separated from the introduction and from each other by other work.
const SPACING = 8;
// A new item's first recall comes at least this many other steps and this long after its introduction:
// straight after it, the answer is still in short-term memory and the recall is an echo, not a retrieval.
const FIRST_GAP_STEPS = 2, FIRST_GAP_MS = 90000;
// New items come in small groups: after this many introductions in a row, each of them is practised once before
// the next one is shown. On a day with nothing to review (the first days) the plan is all introductions: eight
// cards to read one after another, then eight exercises — by the first exercise the first word had gone. Picking
// a word out a moment after meeting it is the easy first step and needs no wait; the first recall (typing or
// saying it) still comes later, after other work.
export const INTRO_GROUP = 3;
// The first days have no reviews to fill a session: the ceiling on new items is higher then, while it goes
// well, so day one is a full session rather than five minutes.
const START_DAYS = 3, START_CAP = 1.4, DAILY_CAP = 0.9;
// What the day's story is taken to cost when the plan shares out the session (its listening, questions, the text
// and one side said: about two and a half minutes; js/kit.js plans with the same figure).
export const STORY_MS = 150000;
// The share of a daily session that the packages' steps, the day's story and the message to answer take at most
// together (fix plan, DF-2): the reviews and new items keep the other half. The literacy course reads its texts:
// they are its connected practice, so more. At 45% the daily listening, the scenes, the sounds rounds, the week's
// fluency and the message to answer did not all fit in the second month: a year had 15–22% fewer sounds rounds
// than before the cap, fewer scene turns in weeks 5–8 and quick-fire nine days apart (fix plan R3-D, simulated at
// 10 minutes, seeds 3/5/7 and 1–12). Half the session, with the order planSlots gives, brings each back to its
// level before the cap, with as many new items a day as at 45% (12 seeds: 1.10–1.14 in months 3–12 in each course).
export const PACKAGE_SHARE = 0.5, LITERACY_SHARE = 0.65;
export const packageShare = (course) => (course?.script ? LITERACY_SHARE : PACKAGE_SHARE);
// How far a package's only step may run over its room (a long text: js/listen.js LONG_STEP; the week's retelling
// beside its re-listen: js/fluency.js provideFluency).
export const STRETCH = 1.4;
// A room for the packages smaller than this (a session under ten minutes: 2½ minutes in five) holds one step a
// day. There a step marked `giveWay` (the daily listening) makes way for another package's step that does not
// fit beside it — a scene, the week's quick-fire — and comes back the next day. Without it a five-minute learner
// got the listening every day and never a scene or a quick-fire round (simulated, es/fr: 0 a year, from about
// 25 scene days and 50 rounds; with it 23–27 and 50, the listening about 0.7 of 1.0 minute a day).
export const ONE_STEP_ROOM_MS = 180000;

// Where a step from a package's slot goes in the plan (js/registry.js): after the warm-up (beside the
// day's story, which comes first), after the first new item, at the end, or at a given index.
function slotIndex(steps, at) {
  let i;
  if (Number.isInteger(at)) i = Math.max(0, Math.min(steps.length, at));
  else if (at === 'end') i = steps.length;
  else if (at === 'afterNew') {
    const k = steps.findIndex((s) => s.kind === 'intro');
    i = k < 0 ? steps.length : k + 1;
  } else {
    i = Math.min(steps.length, 6);
    const story = steps.findIndex((s) => s.kind === 'story');
    if (story >= 0 && story <= i) i = story + 1;
  }
  // Never between a unit's explanation and its first item; after other slots' steps at the same place.
  while (i > 0 && i < steps.length && steps[i - 1].kind === 'pattern') i++;
  while (i < steps.length && steps[i].slot) i++;
  return i;
}
const slotSteps = (got) => [got].flat().filter((x) => x && typeof x === 'object' && typeof x.kind === 'string');

export class Session {
  // catchUp: the short way back after days away — the most overdue reviews only, nothing new, no story.
  // me: the learner's details (state.ext.me by default); retention: the pace setting (state.settings by
  // default); wordsToday: words of the words lane already met today in this course.
  // freeToday: letters and trap-free words of the literacy course already met today (freeItem).
  // ids: for mode custom, the items or cards to practise (customCards).
  constructor({ course, cs, minutes = 10, mode = 'daily', tog = { audio: true, mic: true }, now = Date.now(), rng = Math.random, recentAccuracy = null, newToday = 0, onLog = null, catchUp = false, pace = 5, me = null, retention = null, wordsToday = 0, freeToday = 0, ids = null }) {
    if (!MODES.includes(mode)) mode = 'daily';
    Object.assign(this, { course, cs, minutes, mode, tog, rng, onLog, recentAccuracy, newToday, catchUp, pace, wordsToday, freeToday });
    this.me = learner(me);
    // (decided once: a card answered in this session stays asked for, whatever its schedule becomes)
    this.custom = mode === 'custom' ? new Set(customCards(course, cs, ids || [], this.me)) : null;
    this.retention = retentionOf(retention);
    // Ceiling on new items per day, across all of the day's sessions, so a keen day doesn't bury the
    // following days in reviews.
    this.newCap = Math.max(1, Math.round(minutes * (this.startDay(now) ? START_CAP : DAILY_CAP)));
    this.queue = [];
    this.served = 0;
    // (introductions served in a row, and whether their group is being practised now: INTRO_GROUP)
    this.introRun = 0;
    this.practising = false;
    this.filled = new Set();
    this.graded = new Set();
    this.retries = new Map();
    this.patterns = new Set();
    this.contrasted = new Set();
    // implied: comprehension credited after a right recall in this session; credited: credited at the start
    // without being asked (solid production); kept: of those, kept as a real listening check instead.
    // drills: transformation drills released today (this session and earlier ones); replies: messages answered.
    this.stats = { n: 0, ok: 0, newItems: 0, freeNew: 0, newWords: 0, mistakes: [], elapsed: 0, xp: 0, implied: 0, credited: 0, kept: 0, contrasts: 0, drills: 0, replies: 0 };
    syncOwn(course, cs);
    this.started = now;
    this.build(now, recentAccuracy);
  }

  // One of the first days of the course, nothing due and going well (or too early to tell)?
  startDay(now) {
    const { cs, course } = this;
    if (this.mode !== 'daily' || this.catchUp) return false;
    if (this.recentAccuracy != null && this.recentAccuracy < 0.9) return false;
    const stamps = Object.values(cs.intro || {}).filter(Number.isFinite);
    const began = Number.isFinite(cs.started) ? cs.started : stamps.length ? Math.min(...stamps) : now;
    if (Math.round((dayStart(now) - dayStart(began)) / DAY) >= START_DAYS) return false;
    return dueCards(course, cs, now, this.me).length === 0;
  }

  get newRoom() {
    return Math.max(0, this.newCap - this.newToday - this.stats.newItems);
  }

  get wordRoom() {
    return Math.max(0, WORDS_CAP - this.wordsToday - this.stats.newWords);
  }

  // Letters and trap-free words (literacy course) come on top of the day's ceiling, but not without end:
  // at most as many again. (While a first recall waits, more work is brought in — without this bound,
  // a fast learner would meet the whole alphabet before the first question.)
  get freeRoom() {
    const queued = this.queue.filter((s) => s.kind === 'intro' && s.free).length;
    return Math.max(0, this.newCap - this.freeToday - this.stats.freeNew - queued);
  }

  // After a profile change, items learned earlier may lack the trace that is now needed.
  // Add a few per session rather than flooding one day.
  backfill(now) {
    let added = 0;
    for (const item of [...this.course.items, ...this.course.transfer]) {
      if (!this.cs.intro[item.id]) continue;
      for (const type of typesFor(item, this.cs.profile, this.course, this.me)) {
        const id = cid(item.id, type);
        // (A letter keeps being reviewed through the one card it already has.)
        if (this.cs.cards[id] || (item.k === 'l' && this.cs.cards[cid(item.id, type === 'comp' ? 'prod' : 'comp')])) continue;
        if (added++ >= 8) return;
        this.cs.cards[id] = newCard(now);
      }
    }
  }

  // Implied credit (B3): the comprehension cards due now whose production is solid are credited without
  // being asked. While listening still needs work, every third review of such a card is kept as a real
  // listening check (a heard question answered, or a dictation) — by the card's own count, so a check that
  // did not fit in today's session is still a check tomorrow. A statement with rejoinders keeps every second
  // review as its heard answer (answer-it: "Estoy cansada." → "¿Por qué?"), with the sound on: the answers in
  // the language that a conversation needs (every third cost German and Portuguese a quarter of them, fix
  // plan §6). Returns the ids kept.
  creditDue(now) {
    const { course, cs } = this;
    const ear = NEED[cs.profile.listen] > 0 && !!this.tog.audio;
    const kept = new Set();
    const ids = Object.keys(cs.cards).filter((id) => cs.cards[id].due <= now && creditable(course, cs, id, now, this.me) && activeCard(course, cs, id, this.me));
    for (const id of ids) {
      const card = cs.cards[id];
      const rejoined = !!this.tog.audio && answerable(course, cs, course.byId[parseCid(id).itemId]);
      if ((ear && card.reps % 3 === 0) || (rejoined && card.reps % 2 === 0)) { kept.add(id); this.stats.kept++; continue; }
      cs.cards[id] = creditCard(card, now, this.rng, this.retention);
      this.graded.add(id);
      this.stats.credited++;
    }
    return kept;
  }

  build(now, recentAccuracy) {
    const { course, cs, minutes, mode } = this;
    const capacity = Math.round(minutes * this.pace);
    let picks = [];
    let fresh = [];
    let kept = new Set();
    let freeIds = new Set();

    let reply = null;
    if (mode === 'daily') {
      this.backfill(now);
      // (conversation lines of stories finished before a content update: introduced as the story would have)
      syncTransfer(course, cs, now);
      kept = this.creditDue(now);
      let due = dueCards(course, cs, now, this.me);
      // (the units' own reviews: the words lane's are not counted against the units' work — data/FORMAT.md)
      const unitDue = () => due.filter((d) => !laneItem(course, parseCid(d.id).itemId)).length;
      const overloaded = unitDue() >= capacity || (recentAccuracy != null && recentAccuracy < 0.7);
      // Transformation drills of the units whose story is done, a few a day, while the reviews fit.
      if (!this.catchUp && !overloaded && releaseDrills(course, cs, now, capacity - unitDue()).length) {
        this.stats.drills = (course.drillItems || []).filter((it) => cs.intro[it.id] >= dayStart(now)).length;
        due = dueCards(course, cs, now, this.me);
      }
      // A message to answer in writing, every few days: about two minutes, so not in a short session.
      if (!this.catchUp && !overloaded && minutes >= 5) reply = nextReply(course, cs, now);
      // The units' own reviews first: the words lane's take only the room they leave (on top of the unit items'
      // work, never in its place — a fresh lane card, weak, would sort before them and push them to tomorrow),
      // kept in the due order (weakest first) when everything fits.
      const laneDue = due.filter((d) => laneItem(course, parseCid(d.id).itemId));
      const laneRoom = Math.max(0, capacity - (due.length - laneDue.length));
      const laneOut = new Set(laneDue.slice(laneRoom));
      picks = due.filter((d) => !laneOut.has(d)).slice(0, capacity);
      // A drill met for the first time is not the first thing of the day: after a warm-up, one in four.
      const newDrills = picks.filter((p) => p.card.reps === 0 && course.byId[parseCid(p.id).itemId]?.k === 'd');
      if (newDrills.length) {
        picks = picks.filter((p) => !newDrills.includes(p));
        newDrills.forEach((p, i) => picks.splice(Math.min(picks.length, 3 + 4 * i), 0, p));
      }
      // Plan against the heavier of today and the average of the next three days — counting only the
      // reviews the learner will actually get (not the comprehension that will be credited).
      // (the words lane's reviews left out here too: they do not take the place of unit items)
      const soon = Object.entries(cs.cards).filter(([id, c]) => c.due <= now + 3 * DAY && activeCard(course, cs, id, this.me)
        && !laneItem(course, parseCid(id).itemId) && !(c.due > now && creditable(course, cs, id, c.due, this.me))).length;
      const load = Math.max(unitDue(), Math.round(soon / 3));
      const budget = newBudget(minutes, load, recentAccuracy, this.pace);
      // The literacy course: on a day whose reviews already fill the session (behindOn), nothing new — not even a
      // free letter or word. Elsewhere one new item a day keeps a course moving (newBudget); this course is met
      // in full in about eight months, and each new item there brings its reviews into a day already full: with
      // one a day the reviews left at the session's end in months 7–12 rose from 1.4 to 2.9 a day once the
      // library's texts took their reading time (simulated, seeds 3/5/7); with none on such days 1.7, every item
      // still met in the year and new items a day as many as before (fix plan R3-D). Not in a session under ten
      // minutes, whose reviews fill it most days: there it would stop the course (behindOn).
      const behind = behindOn(course, load, capacity, minutes);
      const n = behind ? 0 : Math.min(budget, this.newRoom);
      fresh = this.catchUp || behind ? [] : nextNewItems(course, cs, n, { free: (it) => freeItem(course, it), maxFree: Math.min(n, this.freeRoom) });
      freeIds = fresh.free || new Set();
      // The words lane: after the unit items, never in their place — one word a day while answers go well, while
      // every review the lane has due fits in the plan beside the units' own (a new word whose reviews would be
      // left out is soon forgotten), and while the reviews due are not piling up: up to WORDS_LOAD times what the
      // day holds, so a day full of the units' reviews still gets its word (MEAS-2).
      if (!this.catchUp && (recentAccuracy == null || recentAccuracy >= WORDS_ACCURACY) && laneDue.length <= laneRoom
        && due.length <= WORDS_LOAD * capacity) {
        fresh = [...fresh, ...nextWords(course, cs, Math.min(this.wordRoom, WORDS_A_SESSION))];
      }
    } else if (mode === 'qa') {
      // Quick questions: every question the learner can answer, heard and answered, due or not (FSRS
      // takes an early review in its stride). Nothing new, no story.
      picks = quickQuestions(course, cs, this.me, now).slice(0, capacity).map((q) => ({ id: q.id, card: cs.cards[q.id], r: q.r }));
    } else {
      // (custom: the cards asked for, due or not, the weakest memory first — FSRS takes an early review in its
      // stride; what does not fit the session's minutes is added as it runs, by pad)
      picks = Object.entries(cs.cards)
        .filter(([id, c]) => drillable(course, cs, id, c, mode, this.me, { now, custom: this.custom }))
        .map(([id, card]) => ({ id, card, r: cardR(card, now) }))
        .sort((a, b) => (mode === 'weak' ? b.card.lapses - a.card.lapses : 0) || a.r - b.r)
        .slice(0, capacity);
    }
    // When both traces of an item are in the plan, recall comes first and recognition much later —
    // otherwise seeing the answer seconds earlier turns recall into copying.
    const prodIn = new Set(picks.filter((p) => parseCid(p.id).type === 'prod').map((p) => parseCid(p.id).itemId));
    const late = picks.filter((p) => parseCid(p.id).type === 'comp' && prodIn.has(parseCid(p.id).itemId));
    picks = [...picks.filter((p) => !late.includes(p)), ...late];

    // Interleave: three reviews, then one new item.
    const steps = [];
    let f = 0;
    const intro = (item) => this.introSteps(item, freeIds.has(item.id));
    picks.forEach((p, i) => {
      steps.push(...this.showing(p.id, kept.has(p.id) ? { check: 'listen' } : {}));
      if ((i + 1) % 3 === 0 && f < fresh.length) steps.push(...intro(fresh[f++]));
    });
    while (f < fresh.length) steps.push(...intro(fresh[f++]));
    // One piece of connected language per session, after a short warm-up of reviews.
    const story = mode === 'daily' && !this.catchUp ? nextStory(course, cs, now) : null;
    // (its minutes are connected listening — reading, in the literacy course: ROADMAP B19)
    if (story) steps.splice(Math.min(steps.length, 6), 0, { kind: 'story', unit: story, timeKind: course.script ? 'reading' : 'listen' });
    // The message to answer goes in the middle of the plan, where the time will not have run out — planned with the
    // packages' steps, in the shared room (planSlots).
    // (waited: the days it has waited — 0 to 3, and 3 for longer)
    let waited = 0;
    while (reply && waited < 3 && replyLate(course, cs, now - waited * DAY)) waited++;
    this.planSlots(steps, now, story, reply ? { kind: 'reply', unit: reply, ms: REPLY_MS, waited } : null);
    this.queue = steps;
    this.planned = steps.length;
  }

  // Feature packages add their own steps to the plan (js/registry.js), each within its share of the session's
  // minutes, and all of them together — with the day's story and the message to answer — within one shared cap
  // (PACKAGE_SHARE), so that the reviews and new items always keep half of the session (DF-2: each within its own
  // share, the packages reserved 8–10 of 10 minutes from week 3). The packages are asked in priority order; a
  // package's second and later steps wait until the next package has planned its first, so a second re-listen
  // never takes the room of the day's scene (fix plan, step 2). A step over either limit is dropped — except a step
  // marked `stretch` that is its package's only one, which may run over by up to STRETCH (a long text would
  // otherwise never be heard, nor a retelling beside a long re-listen). In a room that holds one step
  // (ONE_STEP_ROOM_MS) a step marked `giveWay` is taken out again for another package's first step that does not
  // fit beside it — never one that a later step goes with (a retelling and the story it follows share an id). A
  // later step marked `spare` waits until every package has planned: it takes only room that no package asked for
  // (js/listen.js: a third short re-listen, while the listening is under a fifth of the session). A provider is
  // asked even when no room is left (it may still have work to do on the plan; it then returns nothing that fits).
  // A provider that fails is skipped.
  // A package whose step today has waited — it was due on an earlier day and left out for want of room — does not
  // wait again: its provider says so beforehand (a function `provide.waited(ctx)` on the provider, true) and it is
  // asked right after the daily listening, at LATE_PRIORITY, before everything else (js/fluency.js: the week's
  // quick-fire or retelling, so it is never two days late). Each provider is asked once.
  // The message to answer (`reply`, with `waited`: the days it has waited) is planned among the packages' steps at
  // REPLY_PRIORITY — after the day's scene and sounds round — or, once it has waited a day, at
  // REPLY_WAITED_PRIORITY, after two at LATE_PRIORITY (after three the daily listening also gives way to it where
  // needed); it waits for the next day when no room is left — after three days too, when the steps that waited
  // (planned first) or a retelling beside its re-listen (which does not give way) have taken the room.
  // Planned before the packages every time, as it was, a message every third day left no room on its day for a
  // scene or a sounds round (fix plan R3-D).
  planSlots(steps, now, story, reply = null) {
    const total = this.minutes * 60000;
    let shared = packageShare(this.course) * total - (story ? STORY_MS : 0);
    const put = (name, st, ms) => {
      shared -= ms;
      steps.splice(slotIndex(steps, st.at), 0, name ? { ...st, ms, slot: name } : { ...st, ms });
    };
    // (giving way: the planned steps another package's step may take the place of, and taking them out)
    const owns = {};
    const oneStep = packageShare(this.course) * total < ONE_STEP_ROOM_MS;
    const tied = (s) => steps.some((o) => o !== s && o.slot && o.slot !== s.slot && o.id != null && o.id === s.id);
    // (any: in any room — for a message that has waited three days)
    const giving = (name, any = false) => (oneStep || any ? steps.filter((s) => s.giveWay && s.slot && s.slot !== name && !tied(s)) : []);
    const makeRoom = (name, need, any = false) => {
      for (const s of giving(name, any).reverse()) {
        if (shared >= need) break;
        steps.splice(steps.indexOf(s), 1);
        shared += s.ms;
        if (owns[s.slot]) owns[s.slot].left += s.ms;
      }
    };
    let held = [];
    const spareSteps = [];
    const flush = () => {
      for (const { own, st, ms } of held) {
        if (ms > own.left || ms > shared) continue;
        own.left -= ms;
        put(own.name, st, ms);
      }
      held = [];
    };
    const ask = (slot) => {
      const spare = giving(slot.name).reduce((a, s) => a + s.ms, 0);
      const budgetMs = Math.max(0, Math.min(slot.maxShare * total, shared + spare));
      try {
        return { list: slotSteps(slot.provide(this.slotContext(now, { story, steps: steps.slice(), budgetMs }))), spare };
      } catch (e) {
        console.error(`slot ${slot.name} failed:`, e);
        return null;
      }
    };
    // late: a package asked early because its step has waited (below) — its later steps still wait for the next
    // package's first step
    const plan = (slot, { list, spare }, late = false) => {
      const own = owns[slot.name] = { name: slot.name, left: slot.maxShare * total };
      const later = [];
      list.forEach((st, k) => {
        const ms = Number.isFinite(st.ms) && st.ms > 0 ? st.ms : 60000;
        if (k > 0) { (st.spare ? spareSteps : later).push({ own, st, ms }); return; }
        const stretch = st.stretch === true && list.length === 1 ? STRETCH : 1;
        if (ms > stretch * Math.min(own.left, Math.max(0, shared))) {
          // over the slot's share or the shared cap: dropped — unless a step that gives way makes the room
          if (st.giveWay || !spare || ms > Math.min(own.left, Math.max(0, shared) + spare)) return;
          makeRoom(slot.name, ms);
        }
        own.left -= ms;
        put(slot.name, st, ms);
      });
      if (late) { held.push(...later); return; }
      // (the steps the package before this one held back, now that this one has had its first)
      flush();
      held = later;
    };
    // (the order the packages are asked in: their priority — or LATE_PRIORITY for one whose step today has waited a
    // day, as its provider says beforehand: provide.waited(ctx))
    const head = this.slotContext(now, { story, steps: steps.slice() });
    const waited = (slot) => {
      try { return slot.priority > LATE_PRIORITY && typeof slot.provide.waited === 'function' && slot.provide.waited(head) === true; } catch { return false; }
    };
    const order = slots().filter((slot) => slot.provide && slot.modes.includes(this.mode) && (!this.catchUp || slot.catchUp))
      .map((slot) => ({ slot, late: waited(slot) }))
      .map((x) => ({ ...x, at: x.late ? LATE_PRIORITY : x.slot.priority }))
      .sort((a, b) => a.at - b.at);
    // (a message that has waited two days comes right after the package steps that waited, and for one that has
    // waited three the daily listening gives way where there is no room — a long text heard first could leave none
    // day after day; in a room for one step — a session under ten minutes — one that has waited a day comes right
    // after the steps that waited, the daily listening giving way to it as to them: after the packages it never
    // fitted there, and a five-minute learner answered a third as many)
    const replyAt = !reply?.waited ? REPLY_PRIORITY : reply.waited > 1 || oneStep ? LATE_PRIORITY : REPLY_WAITED_PRIORITY;
    const planReply = () => {
      if (reply.ms > shared && reply.waited) makeRoom('reply', reply.ms, reply.waited > 2);
      if (reply.ms <= shared) put(null, { kind: 'reply', unit: reply.unit, at: Math.min(steps.length, 9) }, reply.ms);
      reply = null;
      // (planned with the steps that waited, it lets the listening's later step wait for the next package, as they do)
      if (replyAt > LATE_PRIORITY) flush();
    };
    for (const { slot, late, at } of order) {
      if (reply && at > replyAt) planReply();
      const got = ask(slot);
      if (got) plan(slot, got, late);
    }
    if (reply) planReply();
    flush();
    // (the spare steps, last: in the room every package has left)
    held = spareSteps;
    flush();
  }

  slotContext(now, extra = {}) {
    const { course, cs, mode, minutes, pace, rng, catchUp, tog } = this;
    return { course, cs, mode, minutes, pace, rng, catchUp, tog, now, session: this, ...extra };
  }

  // When the day's plan has run out: the next package filler (a story heard again, a numbers round…) in
  // priority order, each at most once per session. Returns how many steps were added.
  fillFromSlots(now) {
    for (const slot of slots()) {
      if (!slot.fill || this.filled.has(slot.name) || !slot.modes.includes(this.mode) || (this.catchUp && !slot.catchUp)) continue;
      this.filled.add(slot.name);
      let got;
      try {
        got = slot.fill(this.slotContext(now, { steps: this.queue.slice() }));
      } catch (e) {
        console.error(`slot ${slot.name} failed:`, e);
        continue;
      }
      const list = slotSteps(got);
      if (!list.length) continue;
      for (const st of list) this.queue.push({ ...st, slot: slot.name });
      return list.length;
    }
    return 0;
  }

  // A package's step (js/registry.js) is done. result.xp: points it earned.
  finishStep(step, result = {}) {
    const xp = Number.isFinite(result?.xp) ? Math.max(0, Math.round(result.xp)) : 0;
    if (xp) {
      this.cs.xp = (this.cs.xp || 0) + xp;
      this.stats.xp += xp;
    }
    const done = (this.stats.steps ||= {});
    done[step.kind] = (done[step.kind] || 0) + 1;
    return xp;
  }

  exStep(id, retry = false) {
    const { itemId, type } = parseCid(id);
    return { kind: 'ex', cid: id, item: this.course.byId[itemId], type, retry };
  }

  // A card's step, preceded by a contrast card when the card is a leech with a miss not yet contrasted
  // (needsContrast) — once per card and session. extra: fields of the exercise step (retry, check…).
  showing(id, extra = {}) {
    const step = { ...this.exStep(id), ...extra };
    if (!step.item || this.contrasted.has(id) || !needsContrast(this.cs, id)) return [step];
    this.contrasted.add(id);
    return [{ kind: 'contrast', cid: id, item: step.item, type: step.type, miss: { ...this.cs.miss[id] } }, step];
  }

  // free: a letter or trap-free word taken on top of the day's ceiling (freeRoom).
  introSteps(item, free = false) {
    // A word of the words lane belongs to no unit: no explanation, just the word in its sentence.
    if (item.lane === 'words') return [{ kind: 'intro', item }];
    const unit = this.course.unitById[item.unit];
    const steps = [];
    // The explanation comes with the unit's first item — again, if it was read on a day when no item
    // of the unit followed it.
    const read = this.cs.units[unit.id];
    const met = unit.items.filter((i) => this.cs.intro[i.id]).length;
    // Read, and either several of its items followed or it was read today with at least one: otherwise
    // the explanation has gone cold (read at the very end of a session, items days later) and comes again.
    // Read within the last three days with an item of it met since: no need to show the whole card again
    // when new items of the unit trickle in one a day.
    const explained = read && (met >= 3 || met === unit.items.length || (met > 0 && dayStart(read) >= dayStart(this.started) - 2 * DAY));
    if (!explained && !this.patterns.has(unit.id)) {
      this.patterns.add(unit.id);
      steps.push({ kind: 'pattern', unit });
    }
    steps.push(free ? { kind: 'intro', item, free: true } : { kind: 'intro', item });
    return steps;
  }

  // Adds more work when the queue runs dry before the time is up: a couple of new items while the
  // daily ceiling allows and things are going well, otherwise extra practice of the weakest memories.
  extend(now = Date.now(), { force = false, allowNew = true } = {}) {
    if (this.mode === 'daily' && allowNew && (!this.catchUp || force)) {
      const calm = !(this.recentAccuracy != null && this.recentAccuracy < 0.7);
      // Asked for by the learner ("5 more minutes"): two more. Otherwise never past the day's ceiling — a
      // letter or a trap-free word of the literacy course does not count against it.
      const n = force ? 2 : Math.min(2, this.newRoom);
      const free = (it) => !this.queue.some((s) => s.item === it);
      const next = force || calm ? nextNewItems(this.course, this.cs, n, { free: (it) => freeItem(this.course, it), maxFree: Math.min(2, this.freeRoom) }) : [];
      const fresh = next.filter(free);
      if (fresh.length) {
        for (const it of fresh) this.queue.push(...this.introSteps(it, !!next.free?.has(it.id)));
        return true;
      }
    }
    if (this.mode !== 'daily') return this.pad(now, 10, { broad: true }) > 0;
    // Extra practice once today's plan is done: what is nearly due when the time runs on by itself; then the
    // packages' fillers (connected listening first); then the words lane, on top of all of it; and anything
    // learned when the learner asked for more.
    if (!force && this.pad(now, 10, { broad: false }) > 0) return true;
    if ((!this.catchUp || force) && this.fillFromSlots(now) > 0) return true;
    if (this.extendWords({ force, allowNew })) return true;
    return force && this.pad(now, 10, { broad: true }) > 0;
  }

  // The words lane once the day's own work is done — the unit items of today, the plan and the packages'
  // fillers (a re-listen first: connected listening is the day's, a word not met today comes tomorrow):
  // up to two more words, within the lane's own small ceiling. Returns whether any were added.
  extendWords({ force = false, allowNew = true } = {}) {
    if (this.mode !== 'daily' || !allowNew || (this.catchUp && !force)) return false;
    if (!force && this.recentAccuracy != null && this.recentAccuracy < 0.7) return false;
    const fresh = nextWords(this.course, this.cs, Math.min(2, this.wordRoom)).filter((it) => !this.queue.some((s) => s.item === it));
    for (const it of fresh) this.queue.push(...this.introSteps(it));
    return fresh.length > 0;
  }

  // Extra practice: up to n of the weakest memories that are not part of this session yet.
  // Returns how many were added to the end of the queue.
  // broad: any learned card (spacing filler, "keep going"); otherwise only what is due within two days —
  // reviewing what is far from being forgotten teaches little, so a day with nothing left ends early.
  pad(now, n, { broad = true } = {}) {
    const inQueue = new Set(this.queue.map((s) => s.cid));
    const free = (id) => !inQueue.has(id) && !this.graded.has(id);
    const usable = ([id, c]) => {
      if (!free(id)) return false;
      if (this.mode !== 'daily') return drillable(this.course, this.cs, id, c, this.mode, this.me, { now, custom: this.custom });
      if (!(c.reps > 0) || !activeCard(this.course, this.cs, id, this.me)) return false;
      if (!broad && c.due > now + 2 * DAY) return false;
      // Marked as known at placement: not used as filler before it is due (in a literacy course its
      // spelling still is — placement only checked reading — when the word holds a spelling trap).
      if (c.k && c.due > now) {
        const it = this.course.byId[parseCid(id).itemId];
        if (!(this.course.script && parseCid(id).type === 'prod' && it && spellingTrap(it.t, it.st))) return false;
      }
      // A comprehension card that would be credited when it falls due is not worth extra practice either.
      if (c.due > now && creditable(this.course, this.cs, id, c.due, this.me)) return false;
      // Recall before recognition here too, so the answer is never on screen shortly before it has to
      // be produced: a recognition card waits while the item's production card could still come up,
      // and a production card is left alone once the item's recognition is part of this session.
      const { itemId, type } = parseCid(id);
      if (type === 'prod') return free(cid(itemId, 'comp'));
      const sibling = cid(itemId, 'prod');
      const p = this.cs.cards[sibling];
      return !(p && p.reps > 0 && free(sibling) && activeCard(this.course, this.cs, sibling, this.me));
    };
    const more = Object.entries(this.cs.cards).filter(usable)
      .map(([id, card]) => ({ id, r: cardR(card, now) }))
      .sort((a, b) => a.r - b.r)
      .slice(0, n);
    more.forEach((m) => this.queue.push(...this.showing(m.id)));
    return more.length;
  }

  // Chooses (or re-chooses, e.g. after sound is switched off) the form of an exercise step.
  pick(step) {
    const f = FORCE[this.mode];
    const card = this.cs.cards[step.cid];
    // A heard question comes up once one of its item answers has been met. Shown: what the learner can say
    // (met items and short answers); accepted: every listed answer, met or not.
    const all = this.course.replies?.[step.item.id] || [];
    const replies = all.some((r) => !r.lit && this.cs.intro[r.id]) ? all.filter((r) => r.lit || this.cs.intro[r.id]) : [];
    const force = (f && f.mod) || step.check || undefined;
    // Quick questions: always the heard question, answered (with the sound off, it is read).
    step.ex = (this.mode === 'qa' || step.qa) && replies.length ? 'answer-it' : pickExercise(step.item, step.type, card, {
      course: this.course, profile: this.cs.profile, tog: this.tog, rng: this.rng, replies,
      // (a comprehension review kept from implied credit is a listening check: step.check)
      force,
      dictations: this.cs.ext?.sched?.dict?.[step.cid] || 0,
    });
    // A drill is said or written, as any production is (the speaking / writing balance of the profile).
    step.how = step.ex === 'transform' ? ((force || pickModality('prod', this.cs.profile, this.tog, this.rng)) === 'speak' && this.tog.mic ? 'speak' : 'write') : null;
    step.replies = step.ex === 'answer-it' ? replies : null;
    step.accept = step.ex === 'answer-it' ? all : null;
    // A retry of a gap asks for the same word again: the point is to recall what was missed.
    step.gap = step.ex === 'cloze' ? (step.keepGap || clozeGap(step.item, card)) : null;
    return step;
  }

  // allowNew = false near the end of the time: nothing new is introduced that could not be practised.
  next({ allowNew = true, now = Date.now() } = {}) {
    if (!allowNew) {
      // Everything new that was planned is dropped together, so that it is planned again in course
      // order (pattern card first) if the learner carries on.
      for (const s of this.queue) if (s.kind === 'pattern') this.patterns.delete(s.unit.id);
      this.queue = this.queue.filter((s) => s.kind !== 'intro' && s.kind !== 'pattern');
    }
    // A first recall that would come too soon after its introduction waits while other work goes first;
    // with nothing else waiting, more work is brought in, and only then does it come early.
    let k = this.readyIndex(now);
    if (k < 0 && this.queue.length) {
      this.extend(now, { allowNew });
      k = this.readyIndex(now);
      if (k < 0) k = Math.max(0, this.readyIndex(now, false));
    }
    const step = this.queue.length ? this.queue.splice(k, 1)[0] : null;
    if (!step) return null;
    this.served++;
    this.lastItem = step.item?.id ?? null;
    this.lastKind = step.kind;
    if (step.kind === 'intro') { if (++this.introRun >= INTRO_GROUP) this.practising = true; } else if (step.kind !== 'pattern') this.introRun = 0;
    if (step.kind === 'ex' && !step.ex) this.pick(step);
    return step;
  }

  // The first step that may be served now: not a first recall that is still too close to its introduction,
  // not a step of an item whose earlier step is waiting (recall still comes before recognition), and — while
  // anything else can go first — not the item that was just asked (its answer is still on screen).
  // strict = false: the best step even if it has to come early.
  readyIndex(now, strict = true) {
    // A unit's explanation is followed by its first item, whatever else has become ready meanwhile.
    if (this.lastKind === 'pattern') {
      const k = this.queue.findIndex((s) => s.kind === 'intro');
      if (k >= 0) return k;
    }
    // A group of new items is practised before the next introduction (INTRO_GROUP): each item's first exercise,
    // recognition where it has one, in the order the items were met — without the wait a first recall has, and
    // not the item whose card is still on screen while another can go first.
    if (this.practising) {
      const firsts = this.queue.map((s, i) => [s, i]).filter(([s]) => s.kind === 'ex' && s.first && s.wait);
      const once = firsts.filter(([s], n) => firsts.findIndex(([o]) => o.item?.id === s.item?.id) === n);
      const pick = once.find(([s]) => s.item?.id !== this.lastItem) || once[0];
      if (pick) return pick[1];
      this.practising = false;
    }
    let early = -1;
    const held = new Set();
    for (let i = 0; i < this.queue.length; i++) {
      const s = this.queue[i];
      const waits = s.wait && (this.served < s.wait.steps || now < s.wait.until || s.item?.id === this.lastItem);
      if (waits) { if (early < 0) early = i; if (s.item) held.add(s.item.id); continue; }
      if (s.item && held.has(s.item.id)) continue;
      return i;
    }
    return strict ? -1 : early;
  }

  finishPattern(step, now = Date.now()) {
    this.cs.units[step.unit.id] = now;
  }

  // Understanding connected speech is the goal everything else serves, so it is worth real points.
  finishStory(step, { correct = 0, total = 0 } = {}, now = Date.now()) {
    const xp = completeStory(this.course, this.cs, step.unit, { correct, total }, now);
    this.stats.xp += xp;
    this.stats.story = { unit: step.unit, correct, total };
    return xp;
  }

  // A message answered in writing (B10), and the learner's honest comparison with the model answers:
  // rating 3 it fits, 1 it does not (or nothing was written). The message comes back in REPLY_EVERY days
  // at the earliest, and within two months. Points as for any self-checked answer.
  finishReply(step, { rating = 1 } = {}, now = Date.now()) {
    ratePseudo(this.cs, 'reply', step.unit.id, rating >= 3 ? 3 : 1, now, { rng: this.rng, minDays: REPLY_EVERY, maxDays: 60 });
    this.cs.ext.reply.last = now;
    this.stats.replies++;
    return this.finishStep(step, { xp: pointsFor({ ex: 'reply', correct: rating >= 3, selfGraded: true }) });
  }

  // The contrast card before a leech was read. right: the learner says their answer was right after all
  // (offered only when just a name or an alternative differs): the miss is forgotten and the lapse it cost
  // given back. Either way the exercise it introduces now waits a little: straight after the answer was
  // on screen it would be copied, not recalled.
  finishContrast(step, { right = false } = {}, now = Date.now()) {
    const id = step.cid;
    const miss = this.cs.miss?.[id];
    if (right) {
      if (miss) delete this.cs.miss[id];
      const c = this.cs.cards[id];
      if (c && c.lapses > 0) this.cs.cards[id] = { ...c, lapses: c.lapses - 1 };
    } else if (miss) miss.c = now;
    this.stats.contrasts++;
    const next = this.queue.find((s) => s.kind === 'ex' && s.cid === id);
    if (next) next.wait = { steps: this.served + FIRST_GAP_STEPS, until: now + FIRST_GAP_MS };
  }

  // After meeting a new item, its first retrievals follow in the same session — but far enough apart
  // that they come from memory rather than from the echo of having just seen it.
  // Returns how the item counts: 'known' (already known), 'word' (words lane: its own ceiling), 'free' (a
  // letter or a trap-free word of the literacy course: not against the day's ceiling) or 'new'.
  finishIntro(step, { known = false } = {}, now = Date.now()) {
    const { item } = step;
    this.cs.intro[item.id] = now;
    const ids = typesFor(item, this.cs.profile, this.course, this.me).map((type) => cid(item.id, type));
    for (const id of ids) if (!this.cs.cards[id]) this.cs.cards[id] = newCard(now);
    // Something already known costs no learning effort, so it does not use up the day's new items:
    // the session moves on to the next thing that is really new.
    let kind = 'new';
    if (known) { kind = 'known'; this.stats.knownSkips = (this.stats.knownSkips || 0) + 1; }
    else if (item.lane === 'words') { kind = 'word'; this.stats.newWords++; }
    else if (step.free && freeItem(this.course, item)) { kind = 'free'; this.stats.freeNew++; }
    else this.stats.newItems++;
    if (known) {
      for (const id of ids) {
        // In a literacy course "known" means "I can read it": spelling it is still to learn, from
        // tomorrow (today it would be copied from the screen).
        if (this.course.script && item.k !== 'l' && parseCid(id).type === 'prod') {
          this.cs.cards[id] = { ...this.cs.cards[id], due: dayStart(now) + DAY };
          continue;
        }
        this.cs.cards[id] = review(this.cs.cards[id], 4, now, this.rng, { retention: this.retention });
        this.graded.add(id);
      }
      return kind;
    }
    // When little else is waiting (the usual case for items added once the plan is done), older
    // material is brought in as filler; without it the two exercises would follow the introduction
    // and each other directly, and the second would be copied from the first one's feedback.
    const waiting = this.queue.filter((s) => s.kind === 'ex').length;
    if (waiting < SPACING) this.pad(now, SPACING - waiting);
    ids.forEach((id, i) => {
      if (this.queue.some((s) => s.cid === id)) return;
      let at = Math.min(this.queue.length, i === 0 ? 3 : 10);
      if (parseCid(id).type === 'comp' && ids.length > 1 && this.queue.length <= 3) {
        // No filler was available (the first day): recognition of this item goes before the waiting
        // production step of the previous new item, giving c(a) c(b) p(a) p(b) rather than c(b) p(b).
        const k = this.queue.findIndex((s) => s.first && s.type === 'prod');
        if (k >= 0) at = Math.min(at, k);
      }
      this.queue.splice(this.slot(at), 0, { ...this.exStep(id), first: true, wait: { steps: this.served + FIRST_GAP_STEPS, until: now + FIRST_GAP_MS } });
    });
    return kind;
  }

  // Nothing is slotted in between a unit's explanation and its first item.
  slot(at) {
    while (at > 0 && at < this.queue.length && this.queue[at - 1].kind === 'pattern') at++;
    return at;
  }

  // rating: 1 forgot · 2 hard (hint, typo, self-corrected) · 3 good
  // input: what was typed, heard or picked (kept as the card's last miss when wrong, cs.miss); latency: ms
  // from the prompt being ready to the first keystroke or sound (kept for a right first answer, cs.ext.lat).
  answer(step, { correct, rating, self = false, input = '', latency = null }, now = Date.now()) {
    const id = step.cid;
    // (only a card's exercise is graded: a step of another kind has its own finish)
    if (!id || !this.cs.cards[id]) return;
    const first = !this.graded.has(id);
    if (first) {
      this.graded.add(id);
      const card = this.cs.cards[id];
      const wasNew = !card.reps;
      // One success right after the introduction is weak evidence: see it again tomorrow. A spoken answer
      // that was right only at the second try was remembered, but not easily: never rated good (B3).
      const g = correct ? (wasNew || step.spokenOnce ? Math.min(rating, 2) : rating) : 1;
      this.cs.cards[id] = review(card, g, now, this.rng, { retention: this.retention });
      const xp = pointsFor({
        ex: step.ex, correct, rating: g, review: !wasNew, gapDays: wasNew ? 0 : (now - card.last) / DAY,
        due: wasNew || card.due <= now, selfGraded: self,
      });
      this.cs.xp = (this.cs.xp || 0) + xp;
      this.stats.xp += xp;
      this.stats.n++;
      if (correct) this.stats.ok++;
      else if (!this.stats.mistakes.includes(step.item)) this.stats.mistakes.push(step.item);
      this.onLog?.({ step, correct, rating: g, review: !wasNew, now, xp });
      if (correct && !self) noteLatency(this.cs, id, latency);
      // Literacy course: right dictations are counted — after three, the sentence is reviewed otherwise.
      if (correct && step.ex === 'dictation' && this.course.script) {
        const dict = (((this.cs.ext ||= {}).sched ||= { dict: {}, lat5: {} }).dict ||= {});
        dict[id] = (dict[id] || 0) + 1;
      }

      // Producing a sentence from memory proves it is understood: the recognition review that was
      // also due today is credited without spending time on it. Not for a question the learner can
      // already answer: its recognition review is the heard question to answer, practice of its own.
      if (correct && step.type === 'prod' && !answerable(this.course, this.cs, step.item)) {
        const other = cid(step.item.id, 'comp');
        const k = this.queue.findIndex((s) => s.kind === 'ex' && s.cid === other && !s.retry);
        const oc = this.cs.cards[other];
        // (For a transfer sentence this holds even on its first day: it was never shown as an item.)
        if (k >= 0 && !this.graded.has(other) && oc && (oc.reps > 0 || step.item.x)) {
          this.queue.splice(k, 1);
          // (a contrast card that was to introduce it goes with it)
          const c = this.queue.findIndex((s) => s.kind === 'contrast' && s.cid === other);
          if (c >= 0) this.queue.splice(c, 1);
          this.graded.add(other);
          // Only a review that was due is credited. Extra practice of it is just no longer needed,
          // and its schedule stays as it was.
          if (oc.due <= now) {
            this.cs.cards[other] = review(oc, 3, now, this.rng, { retention: this.retention });
            this.stats.implied++;
          }
        }
      }
    }
    if (!correct) {
      recordMiss(this.cs, id, { input, ex: step.ex, gap: step.gap }, now);
      const tries = (this.retries.get(id) || 0) + 1;
      this.retries.set(id, tries);
      // Far enough away that the correction has left short-term memory. At most MAX_RETRIES times.
      if (tries <= MAX_RETRIES) {
        const at = this.slot(Math.min(this.queue.length, 8));
        const added = this.showing(id, { retry: true, keepGap: step.ex === 'cloze' ? step.gap : null });
        this.queue.splice(at, 0, ...added);
        if (step.type === 'prod') {
          // Recognition of the same item must not come between a failed recall and the next attempt:
          // it would hand over the answer. It moves to just after the retry.
          const other = cid(step.item.id, 'comp');
          const k = this.queue.findIndex((s, n) => n < at && s.kind === 'ex' && s.cid === other);
          if (k >= 0) this.queue.splice(at + added.length - 1, 0, ...this.queue.splice(k, 1));
        }
      }
    }
  }
}
