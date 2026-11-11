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

export function speak(text, lang, { rate = 1, voice = '', pitch = 1 } = {}) {
  return new Promise((resolve) => {
    if (!synth || !text) return resolve(false);
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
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
