// Fluency (W2-F, ROADMAP B15): quick-fire and the 3-round retell. Pure: no DOM, loads in Node.
//
// Nothing in a session is timed before a card is three weeks stable, and the fluency strand (Nation: about a
// quarter of the time) had nothing of its own. Two short exercises, each about once a week:
//   · Quick-fire, 60–90 s: sentences the learner has known for three weeks or more (s ≥ SOLID), cued by a
//     heard question (answer-it, with the course's replies) or by the meaning said aloud in the learner's own
//     language. The aim is to start within 3 s. Every answer is rated through the engine's own path
//     (Session.answer: FSRS, points, the attempt log, cs.ext.lat); a right answer that took longer than 3 s to
//     start is rated 2 (hard), never wrong — the session's slow-answer rule, with a tighter target.
//   · Retell 60 / 45 / 30 s (4/3/2 shortened; de Jong & Perfetti 2011): a story heard at least twice is told
//     three times in the learner's own words. Per round: words a minute, pauses over a second (approximate:
//     gaps between the recogniser's interim results) and the story's phrases used. Self-rated; with a key, up
//     to three corrections. Never an FSRS rating: the story's own listen card is rated by its questions.
//
// Stored per course: cs.ext.fluency = {
//   quick:  [{ ts, n, ok, fast, lat: [ms of right answers] }]                       (the newest QUICK_LOG)
//   retell: [{ ts, id, self, rounds: [{ ms, words, wpm, pauses, chunks }] }]      (the newest RETELL_LOG)
//   skip?:  when a step was last passed over with "Not now" (neither is offered again for a week)
// }  ts: when the round (or the retelling's first round) started; both are written as they go, so one left
// halfway is kept (self 0: not rated). words and wpm are null for a round with no recogniser (timed only).

import { DAY, dayStart, addDays } from './srs.js';
import { SOLID, STRETCH, cid, parseCid, activeCard, otherGender, quickQuestions, unitOrder } from './engine.js';
import { words, answerForms } from './grade.js';
import { chunkMarks } from './scenes.js';
import { sources, timesHeard, lastHeard } from './listen.js';
import { registerSlot, registerSanitizer, sanitizer } from './registry.js';

export const PKG = 'fluency';

// ── Quick-fire ───────────────────────────────────────────────────────────────
// Start speaking within this long after the cue (ROADMAP B15).
export const TARGET_MS = 3000;
// A round runs for at least a minute (no new cue after it) and stops at a minute and a half.
export const QUICK_MIN_MS = 60000, QUICK_MAX_MS = 90000;
// Cues dealt per round at most (about 5 s each: a minute and a bit), and fewer than this many solid
// sentences make no round (judgement: a "quick-fire" of three is a quiz).
export const QUICK_CUES = 15, QUICK_MIN = 5;
// No sound heard this long after the cue: the recogniser is stopped and the learner checks themselves.
export const SILENT_MS = 8000;
// A latency not measured yet counts as this, and a sentence of two words or more as this much slower (for the
// order of the cues only).
const LAT_UNKNOWN = 3000, WORDS_BONUS = 1500;

// ── Retell ───────────────────────────────────────────────────────────────────
export const ROUNDS = [60000, 45000, 30000];
// A gap between interim results longer than this counts as a pause.
export const PAUSE_MS = 1000;
// A story is retold once it has been heard this many times (the first hearing and a re-listen).
export const HEARD_MIN = 2;
// …and the daily plan offers a retelling only to a learner past the first steps: RETELL_UNITS units finished and
// RETELL_DAYS days of practice — or for a story of the RETELL_UNITS-th unit or later (a learner placed further on,
// or a fast one). Three rounds of telling a story in one's own words in the first week was a task for which
// beginners have no words yet (ES-m2, DF-m2, IP-m4). On demand (#/fluency) it is there at any time.
export const RETELL_UNITS = 5, RETELL_DAYS = 14;

// ── How often, and how long in a session ─────────────────────────────────────
// Each is offered by the daily plan at most once a week (on demand from #/fluency at any time).
export const WEEK_DAYS = 7;
// Estimates for the plan (ms): the round with its intro and summary; three rounds with theirs.
export const QUICK_MS = 100000, RETELL_MS = 180000;
// The most one step books as practice time: what is left idle on its screen beyond that is not practice.
export const QUICK_CAP_MS = 180000, RETELL_CAP_MS = 360000;
// Not in sessions shorter than this (a 90-second block in a 3-minute catch-up is too much).
export const MIN_SESSION = 5;
// Logs kept: about a year of weekly rounds, more for on-demand ones.
export const QUICK_LOG = 80, RETELL_LOG = 60;

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x) => (Number.isFinite(x) ? x : 0);

// Quick-fire and retelling train speaking: the literacy course (reading and writing a spoken language) has none.
export const fits = (course) => !!course && !course.script;

export function median(list) {
  const xs = (list || []).filter(Number.isFinite).slice().sort((a, b) => a - b);
  if (!xs.length) return null;
  const m = xs.length >> 1;
  return xs.length % 2 ? xs[m] : (xs[m - 1] + xs[m]) / 2;
}

// ── Stored state ─────────────────────────────────────────────────────────────
export function fluencyBox(cs) {
  const ext = (cs.ext ||= {});
  const box = isObj(ext[PKG]) ? ext[PKG] : (ext[PKG] = {});
  if (!Array.isArray(box.quick)) box.quick = [];
  if (!Array.isArray(box.retell)) box.retell = [];
  return box;
}
const quickLog = (cs) => (Array.isArray(cs?.ext?.[PKG]?.quick) ? cs.ext[PKG].quick : []);
const retellLog = (cs) => (Array.isArray(cs?.ext?.[PKG]?.retell) ? cs.ext[PKG].retell : []);

const ID = /^[A-Za-z0-9_-]{1,40}$/;
const ms5 = (v) => Number.isFinite(v) && v >= 0 && v < 3600000;
const count = (v, max = 100000) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
const orNull = (v, max) => (Number.isFinite(v) && v >= 0 && v <= max ? Math.round(v) : null);
// A time that can be read as one: after 1970 and no later than a day from now. A backup from a phone whose
// clock ran far ahead, or a damaged one, would otherwise break the dates on screen or keep the weekly slot
// (and a "Not now") closed for good.
export const realTs = (ts, now = Date.now()) => Number.isFinite(ts) && ts > 0 && ts <= now + DAY;
// The package's sanitizer: entries it cannot read are dropped one by one, never the whole log.
export function cleanFluency(raw, _where = {}, now = Date.now()) {
  if (!isObj(raw)) return undefined;
  const quick = (Array.isArray(raw.quick) ? raw.quick : [])
    .filter((q) => isObj(q) && realTs(q.ts, now))
    .slice(-QUICK_LOG)
    .map((q) => {
      const n = count(q.n, 100), ok = Math.min(count(q.ok, 100), n);
      return { ts: q.ts, n, ok, fast: Math.min(count(q.fast, 100), ok), lat: (Array.isArray(q.lat) ? q.lat : []).filter(ms5).map(Math.round).slice(0, 100) };
    });
  const retell = (Array.isArray(raw.retell) ? raw.retell : [])
    .filter((r) => isObj(r) && realTs(r.ts, now) && typeof r.id === 'string' && ID.test(r.id))
    .slice(-RETELL_LOG)
    .map((r) => ({
      ts: r.ts,
      id: r.id,
      self: [1, 2, 3].includes(r.self) ? r.self : 0,
      rounds: (Array.isArray(r.rounds) ? r.rounds : []).filter(isObj).slice(0, ROUNDS.length).map((x) => ({
        ms: orNull(x.ms, 600000) ?? 0,
        words: orNull(x.words, 5000),
        wpm: orNull(x.wpm, 1000),
        pauses: count(x.pauses, 1000),
        chunks: count(x.chunks, 1000),
      })),
    }));
  const out = { quick, retell };
  if (realTs(raw.skip, now)) out.skip = raw.skip;
  return out;
}

// "Not now" on a step in a session (somewhere the learner cannot talk today): neither quick-fire nor a retelling
// is offered again for a week, as if one had been done — it used to come back the next day, and the day after
// (ES-m2, DF-m2, IP-m4). On demand (#/fluency) both are there at any time.
export function noteSkip(cs, now = Date.now()) {
  fluencyBox(cs).skip = now;
}
const skipTs = (cs) => (Number.isFinite(cs?.ext?.[PKG]?.skip) ? cs.ext[PKG].skip : 0);

// ── At most once a week ──────────────────────────────────────────────────────
const lastTs = (log) => log.reduce((a, x) => Math.max(a, num(x?.ts)), 0);
export const lastQuick = (cs) => lastTs(quickLog(cs));
export const lastRetell = (cs) => lastTs(retellLog(cs));
// The first day the daily plan may offer it again (0: at once). Counted in days (the app's days, which
// start at 4:00), so a round at 21:00 does not push the next one to 21:00 a week later.
export const nextDay = (last) => (last > 0 ? dayStart(addDays(dayStart(last), WEEK_DAYS) + 3600e3) : 0);
export const quickNext = (cs) => nextDay(Math.max(lastQuick(cs), skipTs(cs)));
export const retellNext = (cs) => nextDay(Math.max(lastRetell(cs), skipTs(cs)));
export const quickReady = (cs, now = Date.now()) => dayStart(now) >= quickNext(cs);
export const retellReady = (cs, now = Date.now()) => dayStart(now) >= retellNext(cs);


// ── A retelling for a learner past the first steps ───────────────────────────
// Days with practice in this course: the days on which an item was met, a story finished or a card reviewed
// (counted up to `enough`).
export function practiceDays(cs, enough = Infinity) {
  const days = new Set();
  const add = (ts) => { if (Number.isFinite(ts) && ts > 0) days.add(dayStart(ts)); return days.size >= enough; };
  for (const ts of Object.values(cs?.intro || {})) if (add(ts)) return days.size;
  for (const st of Object.values(cs?.stories || {})) if (add(st?.ts)) return days.size;
  for (const c of Object.values(cs?.cards || {})) if (add(c?.last)) return days.size;
  return days.size;
}
// Units whose items have all been met (without the course: the conversations finished, one per unit done).
export function unitsDone(course, cs) {
  if (!course) return Object.keys(cs?.stories || {}).length;
  return (course.units || []).filter((u) => u.items.length && u.items.every((i) => cs.intro?.[i.id])).length;
}
// Is a retelling (of src, when given) for this learner yet? (RETELL_UNITS, RETELL_DAYS)
export function retellOpen(course, cs, src = null) {
  if (src && course) {
    const at = unitOrder(course, cs).indexOf(src.unit);
    if (at >= RETELL_UNITS - 1) return true;
  }
  return unitsDone(course, cs) >= RETELL_UNITS && practiceDays(cs, RETELL_DAYS) >= RETELL_DAYS;
}

// ── Quick-fire: what is asked ────────────────────────────────────────────────
// A card the learner has known for three weeks or more.
export const solid = (card) => !!card && card.reps > 0 && card.s >= SOLID;

// A question and its answers (course.replies), linked both ways: itemId → the item ids one step away. After
// "Você tem filhos?" with "Tenho dois filhos." on screen as its answer, "I have two children." would be
// copied, not recalled, and the other way round the question's answer would be an echo. (Two questions with
// the same answer, "Sí", are not linked to each other: hearing another question is not seeing its answer.)
const linkCache = new WeakMap();
export function linkedItems(course, itemId) {
  let map = linkCache.get(course);
  if (!map) {
    map = new Map();
    const tie = (a, b) => { if (a !== b) (map.get(a) || map.set(a, new Set()).get(a)).add(b); };
    for (const [q, list] of Object.entries(course.replies || {})) {
      for (const r of Array.isArray(list) ? list : []) if (typeof r?.id === 'string') { tie(q, r.id); tie(r.id, q); }
    }
    linkCache.set(course, map);
  }
  return [...(map.get(itemId) || [])];
}

// Every cue that could be dealt now, the slowest first (cs.ext.lat, the engine's rolling median of how long
// the learner takes to start; not measured yet counts as 3 s), sentences before single words (fluency is in
// the chunks: "Sí" for "Yes" is quick anyway), with some chance in the order, and one cue per item. A cue is { cid, item, type, kind: 'ask' | 'say', lat }:
//   ask — a question heard and answered (the engine's quickQuestions: one of its replies met), its card solid;
//   say — the meaning said aloud in the learner's language, the sentence said: its production card solid.
// Only what the learner has not just seen or heard is cued: rated from an echo, a card would be pushed weeks
// further without a real recall (the engine keeps an item's two traces apart for the same reason). So an item
// is left out when a card of it — or of a question or answer linked to it — is in `skip` (the rest of today's
// session, and what it has answered) or was reviewed today, and within the round a question and its answers
// are never both dealt.
// heard: false when the sound is off — a question cannot be asked then.
export function quickPool(course, cs, { me, now = Date.now(), rng = Math.random, skip = new Set(), heard = true } = {}) {
  if (!fits(course)) return [];
  const today = dayStart(now);
  const lat = isObj(cs.ext?.lat) ? cs.ext.lat : {};
  const touched = (itemId) => ['comp', 'prod'].some((ty) => { const id = cid(itemId, ty); return skip.has(id) || cs.cards[id]?.last >= today; });
  const near = (itemId) => [itemId, ...linkedItems(course, itemId)];
  const usable = (id) => solid(cs.cards[id]) && !near(parseCid(id).itemId).some(touched);
  const score = (id, item) => (Number.isFinite(lat[id]) ? lat[id] : LAT_UNKNOWN) + (/\s/.test(item.t.trim()) ? WORDS_BONUS : 0) + rng() * 2000;
  const asks = heard ? quickQuestions(course, cs, me, now)
    .filter((q) => usable(q.id))
    .map((q) => ({ cid: q.id, item: q.item, type: parseCid(q.id).type, kind: 'ask', s: score(q.id, q.item) })) : [];
  const says = [];
  for (const item of course.items) {
    if (!cs.intro[item.id] || ['l', 'r', 'd'].includes(item.k) || otherGender(item, me)) continue;
    const id = cid(item.id, 'prod');
    if (!usable(id) || !activeCard(course, cs, id, me)) continue;
    says.push({ cid: id, item, type: 'prod', kind: 'say', s: score(id, item) });
  }
  const bySpeed = (a, b) => b.s - a.s;
  asks.sort(bySpeed);
  says.sort(bySpeed);
  // Questions and meanings in turn (a question, then two meanings: there are fewer questions), each item once,
  // and none linked to an item already dealt.
  const out = [], dealt = new Set();
  const take = (c) => { if (c && !near(c.item.id).some((x) => dealt.has(x))) { dealt.add(c.item.id); out.push(c); } };
  let a = 0, s = 0;
  while (a < asks.length || s < says.length) {
    take(asks[a++]);
    take(says[s++]);
    take(says[s++]);
  }
  return out.map(({ s: _s, ...c }) => ({ ...c, lat: Number.isFinite(lat[c.cid]) ? lat[c.cid] : null }));
}
export const quickCues = (course, cs, opts = {}) => quickPool(course, cs, opts).slice(0, opts.n ?? QUICK_CUES);

// What counts as a right answer to a cue, and what is shown after it: for a heard question every listed
// answer (met or not, with a yes / no or "and you?" around it, as in the session), the met ones shown; for a
// meaning, the sentence and its alternatives (and spellings that sound the same: it is said, not written).
export function cueTargets(course, cs, cue) {
  const { item } = cue;
  if (cue.kind === 'ask') {
    const all = course.replies?.[item.id] || [];
    const shown = all.filter((r) => r.lit || cs.intro[r.id]);
    return {
      answers: answerForms(all.flatMap((r) => [r.t, ...(r.alt || []), ...(r.hom || [])]), course.lang),
      shown: shown.length ? shown : all,
      opts: { anyNumber: true, slots: true, prompt: '', ownName: !item.x },
    };
  }
  return { answers: [item.t, ...(item.alt || []), ...(item.hom || [])], shown: [item], opts: { prompt: item.en, ownName: !item.x } };
}

// When the learner started answering, from the recogniser's events (Date.now() times; null when it sent
// none): the start of speech it reports, when a word followed within WORD_LAG (otherwise it was a noise, a
// cough or an "ehm", not the answer); else the first word it wrote down (an interim result, which carries the
// recogniser's own delay: a little late); else the final result (a recogniser that sends no interim results:
// the end of the answer). Approximate either way, and never earlier than the evidence: a start measured late
// can rate a fast answer 2, but noise can never rate a slow one 3.
export const WORD_LAG = 1500;
export function startOf({ speech = null, word = null, final = null } = {}) {
  const ok = (x) => Number.isFinite(x) && x > 0;
  if (ok(speech) && ok(word) && word >= speech && word - speech <= WORD_LAG) return speech;
  if (ok(word)) return word;
  return ok(final) ? final : null;
}

// The rating of one answer: wrong 1; right and started within the target 3; right but slower — or with a
// start that could not be measured — 2 (it comes back a little sooner, as a slow answer does in a session).
export function quickRating({ correct, ms = null, target = TARGET_MS } = {}) {
  if (!correct) return 1;
  return Number.isFinite(ms) && ms >= 0 && ms <= target ? 3 : 2;
}

// A round's results [{ ok, ms }] → { n, ok, fast, slow, missed, med, lat }: med and lat are of the right
// answers only (the start of a wrong answer is not fluency).
export function quickSummary(results, { target = TARGET_MS } = {}) {
  const list = (results || []).filter(isObj);
  const right = list.filter((r) => r.ok);
  const lat = right.map((r) => r.ms).filter((x) => Number.isFinite(x) && x >= 0).map(Math.round);
  const fast = right.filter((r) => Number.isFinite(r.ms) && r.ms <= target).length;
  return { n: list.length, ok: right.length, fast, slow: right.length - fast, missed: list.length - right.length, med: median(lat), lat };
}

// A round is logged from its first answer and the entry updated after each one (same ts: the round's start),
// so a round left halfway — or a phone that closes the app — still counts for the week and the trend: its
// answers were rated all the same.
const putLast = (list, entry, same) => {
  if (list.length && same(list[list.length - 1])) list[list.length - 1] = entry;
  else list.push(entry);
};
export function logQuick(cs, summary, ts = Date.now()) {
  const box = fluencyBox(cs);
  const s = summary || {};
  putLast(box.quick, { ts, n: count(s.n, 100), ok: count(s.ok, 100), fast: count(s.fast, 100), lat: (s.lat || []).filter(ms5).map(Math.round) }, (q) => q.ts === ts);
  if (box.quick.length > QUICK_LOG) box.quick.splice(0, box.quick.length - QUICK_LOG);
  return box.quick[box.quick.length - 1];
}

// ── Retell ───────────────────────────────────────────────────────────────────
// Stories (and library texts) heard at least twice, the one heard last first: what can be retold.
export function retellSources(course, cs) {
  if (!fits(course)) return [];
  return sources(course)
    .filter((s) => timesHeard(cs, s) >= HEARD_MIN && s.lines.some((l) => words(l.t || '', course.lang)))
    .sort((a, b) => lastHeard(cs, b.id) - lastHeard(cs, a.id));
}

// The phrases of a story to look for in a retelling, as items for scenes.js chunkMarks: the unit's items
// (whole items; one word only when it is a word item of four letters or more) and the story's own lines cut
// at punctuation into stretches of two words or more. A stretch that is an item already is not repeated.
export function retellChunks(course, src) {
  const out = [], seen = new Set();
  const key = (s) => words(s, course.lang);
  for (const it of src?.unit?.items || []) {
    if (it.k === 'l' || it.k === 'd') continue;
    out.push(it);
    for (const s of [it.t, ...(it.alt || [])]) seen.add(key(s));
  }
  (src?.lines || []).forEach((l, i) => {
    if (l.nx) return; // a line that is wrong on purpose is not a phrase to reuse
    String(l.t || '').split(/[.,;:!?¿¡…—–"«»“”()]+/u).forEach((seg, j) => {
      const k = key(seg);
      if (k.split(' ').filter(Boolean).length < 2 || seen.has(k)) return;
      seen.add(k);
      out.push({ id: `${src.id}#${i}.${j}`, t: seg.trim(), alt: [], k: 's' });
    });
  });
  return out;
}

// The phrases of a story found in what was said (each once, in the order of the chunks).
export function chunksUsed(text, chunks, lang = '') {
  const { used } = chunkMarks(text, chunks, lang);
  const byId = new Map((chunks || []).map((c) => [c.id, c]));
  return used.map((id) => byId.get(id)?.t).filter(Boolean);
}

export const wordCount = (text, lang = '') => words(String(text || ''), lang).split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// Pauses from the recogniser's results: events [{ at: ms, words: how many words had been heard by then }].
// Each time the count grows, the gap since it last grew is a pause when it is longer than `gap`. Before the
// first word is the start, not a pause; after the last word, the learner has stopped. Approximate: a
// recogniser sends its interim results in bursts, so a short pause can hide and a slow phone can add one.
export function pausesOf(events, { gap = PAUSE_MS, from = null } = {}) {
  const list = (events || []).filter((e) => isObj(e) && Number.isFinite(e.at) && Number.isFinite(e.words)).slice().sort((a, b) => a.at - b.at);
  let max = 0, last = null, n = 0, ms = 0, first = null;
  for (const e of list) {
    if (e.words <= max) continue;
    if (last == null) first = e.at;
    else if (e.at - last > gap) { n++; ms += e.at - last; }
    last = e.at;
    max = e.words;
  }
  return { n, ms: Math.round(ms), startMs: first == null || from == null ? null : Math.max(0, Math.round(first - from)) };
}

// One round's measures. text: what was heard (final, with any interim that never became final); events: as
// for pausesOf; ms: how long the round ran (to its end, or to "Done"); from: when it started (same clock as
// the events). Without a recogniser (heard: false) only the time is known: words, wpm and the rest are null.
export function roundMetrics({ text = '', events = [], ms = 0, from = null, heard = true } = {}, { lang = '', chunks = [] } = {}) {
  const time = Math.max(0, Math.round(num(ms)));
  if (!heard) return { ms: time, words: null, wpm: null, pauses: 0, pauseMs: 0, startMs: null, used: [] };
  const n = wordCount(text, lang);
  const p = pausesOf(events, { from });
  return {
    ms: time,
    words: n,
    // (over the time the round ran, pauses included: speech rate, the usual measure in 4/3/2 studies)
    wpm: Math.round(n / (Math.max(1000, time) / 60000)),
    pauses: p.n,
    pauseMs: p.ms,
    startMs: p.startMs,
    used: n ? chunksUsed(text, chunks, lang) : [],
  };
}

// Points for a retelling: two for each round spoken (or timed, without a recogniser), whatever the
// self-rating says, so that an honest rating costs nothing.
export const retellXp = (rounds) => 2 * (rounds || []).filter((r) => isObj(r) && (r.words == null ? r.ms >= 5000 : r.words > 0)).length;

// Logged after each round and again at the self-rating (same ts and story: the same retelling), so the
// measures of a retelling left before its rating are kept, with self 0 (not rated).
export function logRetell(cs, { id, rounds = [], self = 0 } = {}, ts = Date.now()) {
  const box = fluencyBox(cs);
  const key = String(id || '').slice(0, 40);
  putLast(box.retell, {
    ts,
    id: key,
    self: [1, 2, 3].includes(self) ? self : 0,
    rounds: rounds.slice(0, ROUNDS.length).map((r) => ({ ms: Math.round(num(r.ms)), words: r.words ?? null, wpm: r.wpm ?? null, pauses: count(r.pauses, 1000), chunks: Array.isArray(r.used) ? r.used.length : count(r.chunks, 1000) })),
  }, (r) => r.ts === ts && r.id === key);
  if (box.retell.length > RETELL_LOG) box.retell.splice(0, box.retell.length - RETELL_LOG);
  return box.retell[box.retell.length - 1];
}

// ── The weekly trend (Progress) ──────────────────────────────────────────────
// Week 0 is the last seven days (today included), week 1 the seven before, and so on. Per week: the median
// start of the right quick-fire answers (over every answer, not a median of medians) and the median words a
// minute of the retelling rounds in which something was heard. Only weeks that have something; newest first.
export function weeklyTrend(cs, now = Date.now(), weeks = 6) {
  const end = dayStart(now) + DAY;
  const out = [];
  for (let w = 0; w < weeks; w++) {
    const to = end - w * WEEK_DAYS * DAY, from = to - WEEK_DAYS * DAY;
    const inWeek = (x) => num(x?.ts) >= from && num(x?.ts) < to;
    const q = quickLog(cs).filter(inWeek);
    const r = retellLog(cs).filter(inWeek);
    if (!q.length && !r.length) continue;
    // (a round in which nothing was heard measures the microphone more than the learner: left out)
    const wpm = r.flatMap((x) => (x.rounds || []).filter((y) => y.words > 0).map((y) => y.wpm)).filter(Number.isFinite);
    out.push({ from, to, quick: q.length, lat: median(q.flatMap((x) => x.lat || [])), retell: r.length, wpm: median(wpm) });
  }
  return out;
}

// ── The daily slot ───────────────────────────────────────────────────────────
// In a daily session of five minutes or more, for a learner whose speaking still needs work, at most one of the
// two, each at most once a week (and neither for a week after "Not now"): a retelling right after a story heard
// again in this session (its second hearing at least: a re-listen step is only planned for what was heard
// before), for a learner past the first steps (retellOpen), else quick-fire, about two-thirds of the way through
// the plan, when there are enough solid sentences that are not part of it.
// The retelling is the slot's only step: in a session long enough for one (minMinutes: what the Fluency screen
// promises) it may run over the room left beside its re-listen by up to the engine's STRETCH. Without it, whether
// it fitted was chance: with 270 s shared in ten minutes, once a later unit's re-listen ran over 90 s the 180 s
// retelling no longer fitted beside it (simulated, pt: 15 days between two retellings; with it 11 at most).
export function provideFluency(ctx) {
  const { course, cs, now = Date.now(), mode = 'daily', catchUp = false, minutes = 10, tog = null, budgetMs = Infinity } = ctx;
  const steps = Array.isArray(ctx.steps) ? ctx.steps : [];
  if (mode !== 'daily' || catchUp || !fits(course) || minutes < MIN_SESSION) return null;
  if ((cs.profile?.speak ?? 0) >= 2) return null;
  const heard = !tog || tog.audio !== false;
  const room = (minutes >= minMinutes(RETELL_MS) ? STRETCH : 1) * budgetMs;
  const retell = () => {
    if (!heard || RETELL_MS > room || !retellReady(cs, now)) return null;
    // (a 'listen' step is a hearing again — js/listen.js plans a first hearing as a story or a 'text' step)
    const k = steps.findIndex((s) => isObj(s) && s.kind === 'listen' && sources(course).some((src) => src.id === s.id));
    const src = k >= 0 ? sources(course).find((x) => x.id === steps[k].id) : null;
    if (!src || !retellOpen(course, cs, src)) return null;
    return { kind: 'retell', id: src.id, at: k + 1, ms: RETELL_MS, maxMs: RETELL_CAP_MS, timeKind: 'speak-open', stretch: RETELL_MS > budgetMs };
  };
  const quick = () => {
    if (QUICK_MS > budgetMs || !quickReady(cs, now)) return null;
    const skip = new Set(steps.map((s) => s?.cid).filter(Boolean));
    const n = quickPool(course, cs, { me: ctx.session?.me, now, rng: ctx.rng || Math.random, skip, heard }).length;
    return n >= QUICK_MIN ? { kind: 'quick', at: Math.round(steps.length * 0.65), ms: QUICK_MS, maxMs: QUICK_CAP_MS } : null;
  };
  // (both ready: quick-fire first when a round is waiting since an earlier day or became ready first, the retelling
  // the day after — quick-fire held back by a retelling two days running made a nine-day gap, fix plan R3-D; the
  // retelling on a tie, and before the very first round)
  const quickFirst = quickReady(cs, now) && ((quickNext(cs) > 0 && quickReady(cs, now - DAY)) || quickNext(cs) < retellNext(cs));
  return quickFirst ? quick() || retell() : retell() || quick();
}

// Has today's step waited — quick-fire or a retelling ready since yesterday or before (left out for want of room)?
// Then the engine asks the slot before the other packages, right after the daily listening (js/engine.js
// LATE_PRIORITY, planSlots), so that neither comes more than a day late.
provideFluency.waited = (ctx) => {
  const { course, cs, now = Date.now(), mode = 'daily', catchUp = false, minutes = 10 } = ctx || {};
  if (!cs || mode !== 'daily' || catchUp || !fits(course) || minutes < MIN_SESSION || (cs.profile?.speak ?? 0) >= 2) return false;
  // (one never done counts as ready since its first day: the first round is not crowded out day after day either;
  // the provider returns nothing while there is not enough to ask)
  return quickReady(cs, now - DAY) || retellReady(cs, now - DAY);
};

// Priority 28: after the day's scene, the sounds round and the message to answer — but once a step has waited a
// day (provideFluency.waited) the slot is asked before all of them, right after the daily listening (js/engine.js
// LATE_PRIORITY). All the packages share one cap (js/engine.js PACKAGE_SHARE). Asked after the others without that,
// the week's quick-fire or retelling rarely found room (fix plan, step 2: none in weeks 5–8 of a simulated year);
// asked before them (priority 15), it took the room of the scenes in weeks 5–8 (es 28.7 → 24.7 turns, fr 22 →
// 19.3) and quick-fire still came nine days apart (fix plan R3-D). Now each comes once a week, a day late at most.
export const SLOT_SHARE = 0.35;
export const SLOT_PRIORITY = 28;
export const FLUENCY_SLOT = { priority: SLOT_PRIORITY, maxShare: SLOT_SHARE, provide: provideFluency };

// The shortest daily session that has room for a step of this length (the plan gives the slot SLOT_SHARE of
// the session's minutes): 5 minutes for quick-fire, 9 for a retelling.
export const minMinutes = (ms) => Math.max(MIN_SESSION, Math.ceil(ms / (SLOT_SHARE * 60000)));
// Whether the daily session can offer it, and from when — the rules of provideFluency, so the Fluency screen
// says only what is so. kind 'quick' | 'retell'; minutes: the learner's session length; audio: the sound on;
// course (and src, the story to retell), for the retelling's first-steps rule (retellOpen; without the course,
// units done are counted by the conversations finished).
// → { why: 'strong' (speaking marked strong) | 'short' (the session has no room for it) | 'sound' (a
// retelling follows a story heard again: not with the sound off) | 'early' (a retelling, before the learner is
// past the first steps; next: the first day the RETELL_DAYS could be reached) | null, next: the first day it may
// come }.
export function dailyOffer(kind, cs, { minutes = 10, audio = true, now = Date.now(), course = null, src = null } = {}) {
  const retell = kind === 'retell';
  if ((cs.profile?.speak ?? 0) >= 2) return { why: 'strong', next: 0 };
  if (!(minutes >= minMinutes(retell ? RETELL_MS : QUICK_MS))) return { why: 'short', next: 0 };
  if (retell && !audio) return { why: 'sound', next: 0 };
  // (a week after the last one, or after "Not now")
  const next = nextDay(Math.max(retell ? lastRetell(cs) : lastQuick(cs), skipTs(cs)));
  if (retell && !retellOpen(course, cs, src)) {
    const days = practiceDays(cs, RETELL_DAYS);
    const first = days >= RETELL_DAYS ? 0 : dayStart(addDays(dayStart(now), RETELL_DAYS - days) + 3600e3);
    return { why: 'early', next: Math.max(next, first) };
  }
  return { why: null, next };
}

// Registers the slot and the sanitizer once (js/views/fluency.js at app start; tests and simulations).
let registered = false;
export function registerFluency() {
  if (registered) return;
  registered = true;
  registerSlot(PKG, FLUENCY_SLOT);
  if (!sanitizer(PKG)) registerSanitizer(PKG, cleanFluency);
}
