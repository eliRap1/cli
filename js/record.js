// Record and compare, and shadowing (W1-S, ROADMAP B6).
//
// The microphone check in a session hears words, not an accent, and there is nothing that measures an
// accent honestly on a phone — so there is no score here. Instead the learner records a sentence and
// hears the voice, themselves, and the voice again: comparing your own recording with a model is what
// helped in mobile shadowing studies (Foote & McDonough 2017; shadowing and perception: Hamada 2016).
//
// Contracts (one line each for the owners of the screens):
//   recordButton({ text, lang, rate })  — session.js (W1-E), story.js (W1-L), the scene view (W1-T), the
//     Sounds screen (here). Returns null where recording is not possible (no MediaRecorder or no
//     getUserMedia), so `h('div', recordButton(…))` is always safe.
//   shadowLines(lines, lang, { rate, voiceOf })  — "Shadow the whole conversation" for the story reveal
//     (W1-L): every line at 0.9×, then the learner's turn for 1.2× the line's length plus 1 s, then the line
//     and the take. null where recording is not possible.
//
// Privacy: a take lives in memory only — the last one per text, until the screen is left (a change of
// route clears them all) — and is never written to storage or sent anywhere. The microphone is opened for
// a take and released right after it, so the speech
// recogniser of a session (which cannot share the microphone on some Android builds) can have it back,
// and the voice is never played while the microphone is open (iOS lowers it then). Recording never
// runs at the same time as recognition: this module only records.

import { h, icon } from './ui.js';
import { t, STRINGS } from './i18n.js';
import { state } from './store.js';
import { speak, stopSpeaking, speakerVoice } from './tts.js';

// ── Pure helpers (tested in Node) ────────────────────────────────────────────
// Recording is possible: MediaRecorder and getUserMedia are both there. g: the global object (tests).
export function canRecord(g = globalThis) {
  return typeof g?.MediaRecorder === 'function' && typeof g?.navigator?.mediaDevices?.getUserMedia === 'function';
}

// The first container the browser can record (Chrome and Firefox: webm/opus; Safari: mp4). '' lets the
// browser choose.
const MIMES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/aac'];
export function pickMime(MR = globalThis.MediaRecorder) {
  if (!MR || typeof MR.isTypeSupported !== 'function') return '';
  return MIMES.find((m) => { try { return MR.isTypeSupported(m); } catch { return false; } }) || '';
}

// What went wrong with the microphone, as the key of the line to show.
export function micError(e) {
  const name = e?.name || '';
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') return 'recNoMic';
  if (name === 'NotFoundError' || name === 'OverconstrainedError' || name === 'DevicesNotFoundError') return 'recNoDevice';
  if (name === 'NotReadableError' || name === 'AbortError' || name === 'TrackStartError') return 'recBusy';
  return 'recFailed';
}

// Device voices say about 2.5 words a second at rate 1. A take stops by itself after enough time for the
// sentence said slowly (the learner normally taps Stop first).
const WPS = 2.5;
const wordCount = (text) => String(text || '').split(/[\s\u00a0]+/).filter((w) => /\p{L}|\d/u.test(w)).length;
export const speechMs = (text, lang = '', rate = 1) => Math.round((Math.max(1, wordCount(text)) / WPS / Math.max(0.5, rate)) * 1000) + 400;
export const takeMaxMs = (text, lang = '', rate = 1) => Math.min(30000, Math.max(6000, 2.5 * speechMs(text, lang, rate) + 4000));

// Shadowing (ROADMAP B6): each line at 0.9× the learner's rate; the learner's turn lasts 1.2× the line as
// it was heard, plus a second.
export const SHADOW_RATE = 0.9;
export const shadowTurnMs = (lineMs) => Math.round(1.2 * Math.max(0, lineMs) + 1000);
// The plan of a whole conversation, for the button's "about N min": per line { speak, turn }, and the total
// (the line, the turn, the line again and the take, and the pauses between).
export function shadowPlan(lines, lang = '', rate = 1) {
  const rows = (lines || []).filter((l) => l && typeof l.t === 'string' && l.t.trim()).map((l) => {
    const speak = speechMs(l.t, lang, rate * SHADOW_RATE);
    return { speak, turn: shadowTurnMs(speak) };
  });
  const total = rows.reduce((a, r) => a + 2 * r.speak + 2 * r.turn + 1200, 0);
  return { lines: rows, total, minutes: Math.max(1, Math.round(total / 60000)) };
}

// The pronunciation tip for a language ('es-ES' → recTip_es), or null where there is none.
export const tipKey = (lang) => {
  const k = 'recTip_' + String(lang || '').slice(0, 2).toLowerCase();
  return STRINGS[k] ? k : null;
};

// Does the language's tip concern this sentence (ES-m1)? The r / rr tip under "Adiós" is noise: a tip is shown
// only for a sentence that holds what it is about — an r in Spanish; a double consonant in Italian; u, ou or a
// nasal vowel in French; ü or ö in German; a nasal vowel in Portuguese (ão, ã, õ, a vowel before m or n that
// closes its syllable: sim, bom, tempo).
const TIP_FITS = {
  es: /r/i,
  it: /([bcdfglmnpqrstvz])\1/i,
  fr: /u|ou|on|an|in/i,
  de: /[üö]/i,
  pt: /[ãõ]|[aeiouáéíóúâêô][mn](?![aeiouáéíóúâêôãõh])/i,
};
export const tipFits = (lang, text) => {
  const re = TIP_FITS[String(lang || '').slice(0, 2).toLowerCase()];
  return !!re && !!tipKey(lang) && re.test(String(text || ''));
};
// At most once in a session (or on any screen that asks through one gate): the first sentence the tip fits.
// → (text) => true the one time the tip is to be shown.
export function tipGate(lang) {
  let shown = false;
  return (text) => {
    if (shown || !tipFits(lang, text)) return false;
    shown = true;
    return true;
  };
}

// ── Takes, in memory only ────────────────────────────────────────────────────
// The last take per text and language, while the learner is on the screen (a redraw of it keeps them). A
// few are kept, never more: a take is a few dozen kilobytes. Leaving the screen clears them, so what the
// button says ("until you leave this screen") is true.
const TAKES_MAX = 12;
const takes = new Map();
globalThis.addEventListener?.('hashchange', () => takes.clear());
const takeKey = (text, lang) => `${lang}\n${text}`;
function keepTake(key, blob) {
  takes.delete(key);
  takes.set(key, blob);
  while (takes.size > TAKES_MAX) takes.delete(takes.keys().next().value);
}
export const hasTake = (text, lang) => takes.has(takeKey(text, lang));

// ── The microphone and the player ────────────────────────────────────────────
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// One recording or comparison at a time, in the whole app: starting one stops the other.
let live = null;
function claim(stop) {
  if (live && live !== stop) live();
  live = stop;
}
function release(stop) { if (live === stop) live = null; }

// One take: opens the microphone, records until stop() or maxMs, releases the microphone.
// Returns { started: Promise (resolves when recording, rejects with the microphone's error), stop(),
// done: Promise<Blob | null> }.
function takeOnce(maxMs) {
  let rec = null, stream = null, timer = 0, stopped = false, resolveDone;
  const done = new Promise((r) => { resolveDone = r; });
  const releaseMic = () => { try { stream?.getTracks?.().forEach((tr) => tr.stop()); } catch { /* already stopped */ } stream = null; };
  const stop = () => {
    stopped = true;
    clearTimeout(timer);
    if (rec && rec.state !== 'inactive') { try { rec.stop(); } catch { releaseMic(); resolveDone(null); } } else { releaseMic(); resolveDone(null); }
  };
  const started = (async () => {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    if (stopped) { releaseMic(); resolveDone(null); return false; }
    const mime = pickMime();
    rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = () => { releaseMic(); resolveDone(chunks.length ? new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }) : null); };
    rec.onerror = () => { releaseMic(); resolveDone(null); };
    rec.start();
    timer = setTimeout(stop, maxMs);
    return true;
  })();
  started.catch(() => { releaseMic(); resolveDone(null); });
  return { started, stop, done };
}

// Plays a take; resolves when it has ended (or failed, or after 35 s at most).
let playing = null;
function playTake(blob) {
  return new Promise((resolve) => {
    playing?.();
    let url = '';
    try { url = URL.createObjectURL(blob); } catch { resolve(false); return; }
    const a = new Audio(url);
    let over = false;
    const end = (ok) => {
      if (over) return;
      over = true;
      clearTimeout(cap);
      a.onended = a.onerror = null;
      try { a.pause(); } catch { /* not playing */ }
      URL.revokeObjectURL(url);
      if (playing === stopIt) playing = null;
      resolve(ok);
    };
    const stopIt = () => end(false);
    playing = stopIt;
    const cap = setTimeout(() => end(true), 35000);
    a.onended = () => end(true);
    a.onerror = () => end(false);
    try {
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => end(false));
    } catch { end(false); }
  });
}
const stopTake = () => playing?.();

// The voice the learner hears everywhere else for this language (the course's chosen voice).
const chosenVoice = (lang) => state.settings?.voices?.[String(lang).slice(0, 2).toLowerCase()] || '';

// One pronunciation tip per language on a screen: a story's reveal or a scene's transcript has a button on
// several lines, and the same tip under each would be a wall of repeats. Every button brings its tip; once
// the screen is in the document (the buttons are made before it is), only the first of each language stays.
let tipCheck = 0;
function oneTipEach() {
  tipCheck = 0;
  const seen = new Set();
  for (const el of document.querySelectorAll('.rec-tip[data-lang]')) {
    el.hidden = seen.has(el.dataset.lang);
    seen.add(el.dataset.lang);
  }
}
// (after the current task, when the new screen has been put in place; again a moment later for a screen
// that is put in after an await)
function checkTips() {
  if (tipCheck || typeof document === 'undefined') return;
  tipCheck = setTimeout(oneTipEach, 0);
  setTimeout(oneTipEach, 300);
}

// ── recordButton ─────────────────────────────────────────────────────────────
// text: what to say (in the course's language); lang: its BCP-47 tag; rate: the learner's speech rate.
// voice: the model's voice (default: the learner's chosen voice for the language); tip: false hides the
// language's pronunciation tip (the session passes true once, for the first sentence it fits: tipGate).
export function recordButton({ text, lang, rate = 1, voice = null, tip = true } = {}) {
  if (!text || !lang || !canRecord()) return null;
  const key = takeKey(text, lang);
  const opts = () => ({ rate: Number.isFinite(rate) && rate > 0 ? rate : 1, voice: voice ?? chosenVoice(lang) });
  let mode = 'idle', token = 0, take = null, watch = 0;

  const label = h('span.rec-label', t('recRecord'));
  const btn = h('button.btn.ghost.rec-btn', { type: 'button', 'aria-pressed': 'false' }, icon('mic', 20), label);
  const again = h('button.btn.link.small.rec-again', { type: 'button', hidden: true }, icon('play', 18), ' ', t('recReplay'));
  const parts = [t('recVoice'), t('recYou'), t('recVoice')].map((x) => h('span.rec-part', x));
  const steps = h('div.rec-steps', { hidden: true, 'aria-hidden': 'true' }, parts.flatMap((p, i) => (i ? [h('span.rec-sep', '·'), p] : [p])));
  const status = h('div.rec-status', { role: 'status', 'aria-live': 'polite' });
  const tipText = tip && tipKey(lang) ? t(tipKey(lang)) : '';
  // (rec-box, not rec: app.css already has .drill.rec, the recommended drill on Home)
  const root = h('div.rec-box', { role: 'group', 'aria-label': t('recRecord') },
    h('div.rec-row', btn, again), steps, status,
    tipText ? h('p.rec-tip', { 'data-lang': tipKey(lang) }, tipText) : null);
  if (tipText) checkTips();

  const paint = () => {
    btn.classList.toggle('live', mode === 'recording');
    btn.setAttribute('aria-pressed', String(mode === 'recording'));
    btn.replaceChildren(icon(mode === 'recording' ? 'x' : 'mic', 20), h('span.rec-label', t(mode === 'recording' ? 'recStop' : take ? 'recAgain' : 'recRecord')));
    again.hidden = !take || mode === 'recording' || mode === 'arming';
    steps.hidden = !take;
  };
  const mark = (k) => parts.forEach((p, i) => p.classList.toggle('on', i === k));
  const say = (k) => { status.textContent = k ? t(k) : ''; };

  // Stops whatever this button is doing (another button started, the screen changed).
  let current = null;
  const halt = () => {
    token++;
    clearInterval(watch);
    current?.stop();
    current = null;
    stopTake();
    if (mode !== 'idle') { mode = 'idle'; mark(-1); paint(); }
    release(halt);
  };
  // The screen was left or redrawn: nothing may go on recording or playing for it.
  const guard = () => { clearInterval(watch); watch = setInterval(() => { if (!root.isConnected) halt(); }, 400); };

  async function compare() {
    const mine = ++token;
    mode = 'comparing';
    paint();
    say('recCompare');
    const seq = [() => speak(text, lang, opts()), () => playTake(take), () => speak(text, lang, opts())];
    for (let k = 0; k < seq.length; k++) {
      if (mine !== token || !root.isConnected) return;
      mark(k);
      await seq[k]();
      if (mine !== token) return;
      await wait(250);
    }
    if (mine !== token) return;
    mark(-1);
    mode = 'idle';
    paint();
    say('recKept');
    clearInterval(watch);
    release(halt);
  }

  async function record() {
    claim(halt);
    const mine = ++token;
    stopSpeaking();
    stopTake();
    mode = 'arming';
    paint();
    say('');
    const one = takeOnce(takeMaxMs(text, lang, opts().rate));
    current = one;
    guard();
    try {
      if (!(await one.started)) return;
    } catch (e) {
      if (mine !== token) return;
      mode = 'idle';
      current = null;
      clearInterval(watch);
      paint();
      say(micError(e));
      release(halt);
      return;
    }
    if (mine !== token) { one.stop(); return; }
    mode = 'recording';
    paint();
    say('recRecording');
    const blob = await one.done;
    current = null;
    if (mine !== token) return;
    if (!blob || !blob.size) { mode = 'idle'; clearInterval(watch); paint(); say('recEmpty'); release(halt); return; }
    take = blob;
    keepTake(key, blob);
    if (!root.isConnected) return halt();
    compare();
  }

  btn.onclick = () => {
    if (mode === 'recording') { current?.stop(); return; }
    if (mode === 'arming') { halt(); return; }
    record();
  };
  again.onclick = () => { if (take) { claim(halt); stopSpeaking(); guard(); compare(); } };
  // A take of the same sentence from earlier on this screen (a redraw) is still there to compare with.
  if (takes.has(key)) take = takes.get(key);
  paint();
  return root;
}

// ── shadowLines: "Shadow the whole conversation" ─────────────────────────────
// lines: [{ who?, t, st? }] (a story's lines; st: the text as shown); lang: the course's tag.
// rate: the learner's speech rate; voiceOf(who): speech options of a speaker — the story's own (its castOf),
// so each speaker keeps their voice; without it, tts.js speakerVoice. Every line is played at 0.9× of it.
// The literacy course trains reading, not pronunciation: its caller does not offer this.
export function shadowLines(lines, lang, { rate = 1, voiceOf = null, chosen = null } = {}) {
  const rows = (Array.isArray(lines) ? lines : []).filter((l) => l && typeof l.t === 'string' && l.t.trim());
  if (!rows.length || !lang || !canRecord()) return null;
  const base = Number.isFinite(rate) && rate > 0 ? rate : 1;
  const cast = [...new Set(rows.map((l) => l.who || ''))];
  const optsOf = (who) => {
    const o = voiceOf ? voiceOf(who || '') || {} : { rate: base, ...speakerVoice(lang, who || '', cast, { chosen: chosen ?? chosenVoice(lang) }) };
    return { ...o, rate: Math.round((Number.isFinite(o.rate) ? o.rate : base) * SHADOW_RATE * 100) / 100 };
  };
  const plan = shadowPlan(rows, lang, base);
  const lineTakes = new Array(rows.length).fill(null);
  let token = 0, watch = 0, current = null, running = false;

  const items = rows.map((l, i) => h('li.rec-sh-row', h('button.rec-sh-line', {
    type: 'button', disabled: true, onclick: () => replayLine(i),
  }, l.who ? h('span.rec-sh-who', l.who) : null, h('span.tl', { lang, dir: 'ltr' }, l.st || l.t))));
  const list = h('ol.rec-sh-rows', { hidden: true }, items);
  const phase = h('div.rec-sh-phase', { role: 'status', 'aria-live': 'polite' });
  const meter = h('div.rec-sh-meter', { hidden: true, 'aria-hidden': 'true' }, h('span'));
  const goBtn = h('button.btn.ghost.rec-sh-go', { type: 'button' }, icon('mic', 20),
    h('span', t('recShadow'), ' ', h('span.rec-sh-len', `(${t('recShadowLen', { n: plan.minutes })})`)));
  const stopBtn = h('button.btn.link.small.rec-sh-stop', { type: 'button', hidden: true, onclick: () => halt(true) }, icon('x', 18), ' ', t('recStop'));
  const root = h('section.rec-shadow', goBtn, h('p.rec-tip', t('recShadowHint')), phase, meter, list, stopBtn);

  const mark = (i, cls = 'on') => items.forEach((li, k) => li.classList.toggle(cls, k === i));
  const say = (k) => { phase.textContent = k ? t(k) : ''; };
  const turn = (ms) => {
    const bar = meter.firstChild;
    meter.hidden = !ms;
    bar.style.transition = 'none';
    bar.style.width = '0%';
    if (!ms) return;
    void bar.offsetWidth;
    bar.style.transition = `width ${ms}ms linear`;
    bar.style.width = '100%';
  };
  function halt(byUser = false) {
    token++;
    clearInterval(watch);
    current?.stop();
    current = null;
    stopTake();
    stopSpeaking();
    turn(0);
    running = false;
    stopBtn.hidden = true;
    goBtn.disabled = false;
    if (byUser) finish();
    release(halt);
  }
  // Once done (or stopped), the lines with a take can be heard again: the line, then you.
  function finish() {
    mark(-1);
    items.forEach((li, i) => { li.firstChild.disabled = !lineTakes[i]; li.classList.toggle('done', !!lineTakes[i]); });
    if (lineTakes.some(Boolean)) say('recShadowDone');
    goBtn.replaceChildren(icon('mic', 20), h('span', t('recShadowAgain')));
  }
  async function replayLine(i) {
    if (running || !lineTakes[i]) return;
    claim(halt);
    const mine = ++token;
    mark(i);
    await speak(rows[i].t, lang, optsOf(rows[i].who));
    if (mine !== token) return;
    await wait(250);
    if (mine !== token) return;
    await playTake(lineTakes[i]);
    if (mine === token) { mark(-1); release(halt); }
  }

  async function run() {
    claim(halt);
    const mine = ++token;
    running = true;
    goBtn.disabled = true;
    stopBtn.hidden = false;
    list.hidden = false;
    items.forEach((li) => { li.firstChild.disabled = true; li.classList.remove('done'); });
    clearInterval(watch);
    watch = setInterval(() => { if (!root.isConnected) halt(); }, 400);
    for (let i = 0; i < rows.length; i++) {
      if (mine !== token) return;
      const l = rows[i];
      mark(i);
      items[i].scrollIntoView?.({ block: 'nearest' });
      // 1. The line, a little slower: how long it took is the measure of the turn.
      say('recShadowListen');
      const t0 = Date.now();
      const heard = await speak(l.t, lang, optsOf(l.who));
      if (mine !== token) return;
      if (!heard && i === 0) { say('recNoVoice'); halt(); return; }
      const lineMs = Math.max(800, Date.now() - t0);
      // 2. The learner's turn: 1.2× the line plus a second, recorded.
      const one = takeOnce(shadowTurnMs(lineMs));
      current = one;
      try {
        if (!(await one.started)) return;
      } catch (e) {
        if (mine !== token) return;
        say(micError(e));
        halt();
        return;
      }
      if (mine !== token) { one.stop(); return; }
      say('recShadowSay');
      turn(shadowTurnMs(lineMs));
      const blob = await one.done;
      current = null;
      turn(0);
      if (mine !== token) return;
      if (blob && blob.size) lineTakes[i] = blob;
      // 3. The line again, then the take.
      say('recShadowBoth');
      await speak(l.t, lang, optsOf(l.who));
      if (mine !== token) return;
      await wait(200);
      if (lineTakes[i]) await playTake(lineTakes[i]);
      if (mine !== token) return;
      items[i].classList.add('done');
      await wait(400);
    }
    if (mine !== token) return;
    running = false;
    clearInterval(watch);
    stopBtn.hidden = true;
    goBtn.disabled = false;
    finish();
    release(halt);
  }
  goBtn.onclick = () => { if (!running) run(); };
  return root;
}
