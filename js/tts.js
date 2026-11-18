// Speech: text-to-speech for listening, speech recognition for speaking practice.
// Both use what the phone already has — no audio files, works offline when the device voice does.

const synth = globalThis.speechSynthesis || null;
let voices = [];

const listeners = new Set();
function refresh() {
  voices = synth ? synth.getVoices() : [];
}
if (synth) {
  refresh();
  // Some browsers fire this again on every getVoices() call: tell listeners only when the list really changed.
  synth.addEventListener?.('voiceschanged', () => {
    const before = voices.length;
    refresh();
    if (voices.length !== before) listeners.forEach((fn) => fn());
  });
}
// Calls fn whenever the device's voice list changes (it often arrives a moment after start). Returns an
// unsubscribe function.
export function onVoices(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const tag = (v) => v.lang.replace('_', '-').toLowerCase();

export function voicesFor(lang) {
  if (!voices.length) refresh();
  const prefix = lang.slice(0, 2).toLowerCase();
  return voices.filter((v) => tag(v).startsWith(prefix));
}

// null = unknown yet (voices load lazily on some phones), false = definitely none installed
export function hasVoice(lang) {
  if (!synth) return false;
  if (!voices.length) refresh();
  if (!voices.length) return null;
  return voicesFor(lang).length > 0;
}

function pickVoice(lang, preferred) {
  const list = voicesFor(lang);
  if (!list.length) return null;
  const score = (v) =>
    (v.name === preferred ? 100 : 0) + (tag(v) === lang.toLowerCase() ? 10 : 0) +
    (/natural|enhanced|premium|neural|google/i.test(v.name) ? 5 : 0) + (v.localService ? 1 : 0);
  return list.slice().sort((a, b) => score(b) - score(a))[0];
}

// voice: the name of the voice wanted (the learner's choice, or one given by speakerVoice / rotateVoice).
export function speak(text, lang, { rate = 1, voice = '', pitch = 1 } = {}) {
  return new Promise((resolve) => {
    if (!synth || !text) return resolve(false);
    synth.cancel();
    // (without the bidi isolates and marks a written line may hold — a learner's Latin name in a Hebrew meaning:
    // nothing to say, and not every voice skips them)
    const u = new SpeechSynthesisUtterance(String(text).replace(/[\u200e\u200f\u2066-\u2069]/g, ''));
    const v = pickVoice(lang, voice);
    if (v) u.voice = v;
    u.lang = v ? v.lang : lang;
    u.rate = rate;
    u.pitch = pitch;
    let started = false;
    u.onstart = () => { started = true; };
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    synth.speak(u);
    // No voice, or the phone is silent about it: give up quickly so callers can fall back to text.
    setTimeout(() => { if (!started) resolve(false); }, 2500);
    setTimeout(() => resolve(false), 20000);
  });
}

export function stopSpeaking() {
  synth && synth.cancel();
}

// ── Voices for connected listening (W1-L, ROADMAP B1) ───────────────────────────────────────────────
// One voice playing everyone makes a conversation hard to follow, and one voice for every review trains
// the ear to one speaker. Where the phone has several voices for a language, speakers get different ones;
// solid items are heard now and then in another voice, a little faster. New items keep the learner's
// chosen voice at normal speed. All pure on a given voice list, so it can be tested without a browser.

// Voices that are effects, not speakers (Apple's novelty voices).
const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox)\b/i;
const QUALITY = /natural|enhanced|premium|neural|google/i;
// An item whose memory has lasted this many days counts as solid (as on the Progress screen).
export const SOLID_DAYS = 21;
// Rates for a solid item's listening review in another voice (×, on top of the learner's own rate).
export const ROTATE_RATES = [1.15, 1.2, 1.25];

// The voices of a language in a stable order: the learner's choice first, then the course's own region,
// then the better ones, then the device's own order — the order pickVoice() uses, so the first voice here
// is the one the learner hears everywhere else, and the same story gets the same voices every time.
export function rankVoices(list, lang, chosen = '') {
  const want = lang.replace('_', '-').toLowerCase();
  const prefix = want.slice(0, 2);
  const score = (v) => (v.name === chosen ? 1000 : 0) + (tag(v) === want ? 100 : 0) + (QUALITY.test(v.name) ? 10 : 0) + (v.localService ? 1 : 0);
  return list
    .filter((v) => v && typeof v.name === 'string' && typeof v.lang === 'string' && tag(v).startsWith(prefix) && !NOVELTY.test(v.name))
    .sort((a, b) => score(b) - score(a)); // (a stable sort: ties keep the device's order)
}

const hash = (s) => [...String(s).toLowerCase()].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) >>> 0, 7);

// The voices one conversation is cast from: those of a single variety — the region of the voice the learner
// hears everywhere else (their choice, else the course's own region, else the best voice there is). The
// characters of a story are neighbours: a Brazilian course must not put an unlabelled Lisbon voice into a
// São Paulo conversation, where the learner would copy its lines as Brazilian. Other regions are heard only
// in the labelled review voice (rotateVoice).
export function castPool(list, lang, chosen = '') {
  const ranked = rankVoices(list, lang, chosen);
  if (!ranked.length) return [];
  const region = tag(ranked[0]);
  return ranked.filter((v) => tag(v) === region);
}

// Speech options for each speaker of a conversation: { [who]: { voice, pitch } }. With two voices or more
// of the variety, each speaker gets a different one, from as many of the best voices as there are speakers;
// a name keeps its voice whenever the cast allows (Marta sounds like Marta). With one voice, a small pitch
// shift tells the speakers apart, as before. (Not by gender: a device voice says nothing about its gender,
// and the course data none about its characters'.)
export function castVoices(list, lang, cast, chosen = '') {
  const names = [...new Set(cast.map((w) => w || ''))];
  const ranked = castPool(list, lang, chosen);
  const out = {};
  if (ranked.length < 2) {
    names.forEach((who, i) => { out[who] = { voice: ranked[0]?.name || chosen, pitch: i % 2 ? 0.8 : 1.1 }; });
    return out;
  }
  const pool = ranked.slice(0, Math.max(2, Math.min(ranked.length, names.length)));
  const taken = new Set();
  names.forEach((who, i) => {
    const start = hash(who) % pool.length;
    let k = start;
    for (let j = 0; j < pool.length && taken.has(k); j++) k = (start + j + 1) % pool.length;
    // More speakers than voices: a voice is shared, with a pitch shift.
    const shared = taken.has(k);
    taken.add(k);
    out[who] = { voice: pool[k].name, pitch: shared ? (i % 2 ? 0.85 : 1.15) : 1 };
  });
  return out;
}

// The k-th speaker of a roster (in the order they were first heard): the k-th voice of the variety, so
// speakers never share a voice while there are enough, and a speaker's voice never changes when another
// joins. Beyond that, voices are reused with a pitch shift; with one voice, the pitch shift alone.
export function rosterVoice(list, lang, k, chosen = '') {
  const pool = castPool(list, lang, chosen);
  if (pool.length < 2) return { voice: pool[0]?.name || chosen, pitch: k % 2 ? 0.8 : 1.1 };
  const round = Math.floor(k / pool.length);
  return { voice: pool[k % pool.length].name, pitch: round === 0 ? 1 : round % 2 ? 0.85 : 1.15 };
}

// Speakers met so far, per language, in the order first asked for (for as long as the app runs).
const rosters = new Map();

// Contract (ROADMAP B1; the story views, the Audio walk W2-H): the voice of one speaker, as speak() options
// { voice, pitch }. Different speakers get different installed voices of the course's variety, stable:
//   speakerVoice(lang, who, cast) — cast: the conversation's speakers. Stable for that cast, and a name keeps
//     its voice across conversations where the cast allows. The story views pass it.
//   speakerVoice(lang, who) — no cast: speakers get voices in the order they are first asked for, per
//     language, so a caller that asks line by line still gives every speaker of a conversation their own.
export function speakerVoice(lang, who, cast = null, { chosen = '', list = null } = {}) {
  const name = who || '';
  const voices = list || voicesFor(lang);
  if (Array.isArray(cast)) {
    const all = cast.includes(name) ? cast : [...cast, name];
    return castVoices(voices, lang, all, chosen)[name];
  }
  const key = String(lang).toLowerCase();
  if (!rosters.has(key)) rosters.set(key, []);
  const roster = rosters.get(key);
  if (!roster.includes(name)) roster.push(name);
  return rosterVoice(voices, lang, roster.indexOf(name), chosen);
}

// 'es-MX' → 'MX'; '' when the voice names no region.
export const regionOf = (langTag) => (/^[a-z]{2,3}[-_]([a-z]{2}|\d{3})\b/i.exec(String(langTag || ''))?.[1] || '').toUpperCase();

// The region in the interface language ("Mexico", "מקסיקו"), or '' when it cannot be named.
export function regionName(code, ui = 'en') {
  if (!code) return '';
  try { return new Intl.DisplayNames([ui], { type: 'region' }).of(code) || ''; } catch { return ''; }
}

// The next voice in turn for a solid item's listening review, other than the learner's own where there is
// another, at 1.15–1.25× the learner's rate. turn: which one (default: the next on every call).
// Returns { voice, lang, region, rate } — region names where the voice is from, for its label.
let turns = 0;
export function rotateVoice(lang, { chosen = '', base = 1, turn = turns++, list = voicesFor(lang) } = {}) {
  const ranked = rankVoices(list, lang, chosen);
  const others = ranked.filter((v) => v.name !== chosen && (chosen || v !== ranked[0]));
  const pool = others.length ? others : ranked;
  const v = pool.length ? pool[turn % pool.length] : null;
  return {
    voice: v ? v.name : chosen,
    lang: v ? v.lang : lang,
    region: regionOf(v ? v.lang : lang),
    rate: Math.round(base * ROTATE_RATES[turn % ROTATE_RATES.length] * 100) / 100,
  };
}

// For the session (W1-E): the voice for a listening review of an item. A solid item (stable for three
// weeks) is heard in another voice, faster; anything else returns null — the learner's own voice and rate.
export function reviewVoice(card, lang, { chosen = '', base = 1, turn, list } = {}) {
  if (!card || !(card.reps > 0) || !(card.s >= SOLID_DAYS)) return null;
  const opts = { chosen, base, ...(turn !== undefined ? { turn } : {}), ...(list ? { list } : {}) };
  return rotateVoice(lang, opts);
}

const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition || null;
export const canRecognize = !!Rec;

// Resolves with the recogniser's guesses (best first). `stop()` on the returned handle ends it early.
export function recognize(lang, onInterim) {
  let rec, finished = false;
  const promise = new Promise((resolve, reject) => {
    rec = new Rec();
    rec.lang = lang;
    rec.interimResults = true;
    rec.maxAlternatives = 4;
    const guesses = [];
    rec.onresult = (e) => {
      const res = e.results[e.results.length - 1];
      if (res.isFinal) for (let i = 0; i < res.length; i++) guesses.push(res[i].transcript);
      else onInterim?.(res[0].transcript);
    };
    rec.onerror = (e) => {
      finished = true;
      // Hearing nothing (or being stopped) is an empty answer, not a broken microphone.
      if (e.error === 'no-speech' || e.error === 'aborted') resolve(guesses);
      else reject(new Error(e.error || 'speech'));
    };
    rec.onend = () => { if (!finished) { finished = true; resolve(guesses); } };
    rec.start();
  });
  return { promise, stop: () => { try { rec.stop(); } catch { /* already stopped */ } } };
}
