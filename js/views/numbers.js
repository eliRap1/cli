// The numbers drill on screen (W1-N, ROADMAP B7): the `numbers` step of a session (the filler when the day's
// plan has run out), and #/numbers — every level with how it went — with a round started from it
// (#/numbers?level=…&dir=…). What is trained, and how an answer is checked, is decided in js/numdrill.js.
//
// A trial, hearing: the number is spoken (words, never digits), and the learner keys the digits on a keypad
// that answers on touch-down (a phone keyboard would cover half the screen and add a tap for the digits). A
// level already passed is heard every other time in another voice, a little faster: real numbers come from
// many people at speed. Reading: the digits are shown and the learner says them (speech recognition) or
// types them in words. Right is said at once with the answer time; a miss shows the number both ways and is
// heard again. The round ends with the count, the typical answer time beside the last round's, and whether it
// moves the learner up (90%, full rounds only).

import { h, icon, tl, rich, leave, go, refresh } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime } from '../store.js';
import { COURSES } from '../courses.js';
import { registerStep, registerRoute } from '../registry.js';
import { speak, stopSpeaking, rotateVoice, canRecognize, recognize, hasVoice } from '../tts.js';
import { dayStart, DAY } from '../srs.js';
import { words as wordsOf } from '../grade.js';
import { explainSlips } from '../slips.js';
import { keyRow } from './parts.js';
import { stepRegion, stepFocus } from './story.js';
import * as N from '../numdrill.js';

const RANGE = { n20: '0–20', n100: '0–100', big: '100–9,999' };
// A level's name. A range of digits is isolated left-to-right: in a Hebrew line "0–20" would read "20–0".
export const levelLabel = (id) => (RANGE[id] ? h('bdi.num-range', { dir: 'ltr' }, RANGE[id]) : document.createTextNode(t('numLv_' + id)));
// The same as plain text (aria-labels, slots of t()): the range between first-strong isolate marks.
export const levelText = (id) => (RANGE[id] ? `⁨${RANGE[id]}⁩` : t('numLv_' + id));
const secs = (ms) => t('numSecs', { s: (Math.max(0, ms) / 1000).toFixed(1) });
const daysAgo = (ts, now = Date.now()) => Math.max(0, Math.round((dayStart(now) - dayStart(ts)) / DAY));
const agoText = (n) => (n <= 0 ? t('numToday') : n === 1 ? t('numAgo1') : n === 2 ? t('numAgo2') : t('numAgoN', { n }));
const unitNo = (unit) => unit.index + 1;
const unitTitle = (unit) => unit.title[state.ui] || unit.title.en;
// Digits as written in the country, kept left-to-right in the Hebrew interface.
const digits = (text, cls = '') => h('bdi.num-digits' + cls, { dir: 'ltr' }, text);
// What the keypad's separator key types, per kind of number; and how long an answer may get.
const SEP = { time: ':', price: ',', date: '/', int: '', phone: '' };
const MAXLEN = { int: 6, price: 7, time: 5, date: 5, phone: 15 };
const HINT = { time: '–:––', price: '0,00', date: '––/––', int: '', phone: '' };
// replaceChildren without the empty parts (it would write a null as the text "null").
const fill = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));
// After this many answers a stopped round is still recorded (and shown); fewer say nothing about the level.
const MIN_KEEP = 5;
// Can the device say the course's language? Unknown (voices still loading) counts as yes: a round that finds no
// voice shows the words instead. And can the learner answer by speaking (a recogniser, the microphone on)?
const voiceOn = (course) => hasVoice(course.lang) !== false;
const speechIn = (course, mic = state.settings.mic !== false) => !course.script && !!canRecognize && mic;
// What a direction is called, on the list and above a trial: reading is "say them" only where it can be said.
const dirName = (course, d, canSay) => (d === 'hear' && !course.script ? 'numDirHear' : canSay ? 'numDirRead' : 'numDirWrite');
// The unit after which the first level opens (for the screen and the tile before any is open).
const firstOpening = (course, cs) => N.levelsFor(course).map((lv) => N.opensAfter(course, cs, lv)).filter(Boolean).sort((a, b) => a.index - b.index)[0] || null;

// The icon of the Home tile: a number sign, drawn like the app's own icons (ui.js has none for numbers).
function numIcon(size = 22) {
  const span = document.createElement('span');
  span.className = 'ico';
  span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4 8 20M16 4l-2 16M5 9h15M4 15h15"/></svg>`;
  return span;
}

// ── The keypad ───────────────────────────────────────────────────────────────
// Touch and mouse act on pointer-down (fast, and the focus stays where it was); a keyboard, a switch or a
// screen reader arrives as a click with no pointer behind it. A physical keyboard types digits directly.
function keypad(kind, put, back) {
  const on = (fn) => ({ onpointerdown: (e) => { e.preventDefault(); fn(); }, onclick: (e) => { if (e.detail === 0) fn(); } });
  const key = (ch) => h('button.num-key', { type: 'button', ...on(() => put(ch)) }, ch);
  const sep = SEP[kind];
  return h('div.num-pad', { dir: 'ltr' },
    '123456789'.split('').map(key),
    sep ? h('button.num-key.num-sep', { type: 'button', 'aria-label': t('numSep', { c: sep }), ...on(() => put(sep)) }, sep) : h('span.num-key.num-blank', { 'aria-hidden': 'true' }),
    key('0'),
    h('button.num-key.num-bk', { type: 'button', 'aria-label': t('keyBackspace'), ...on(back) }, icon('bksp', 24)));
}

// ── A round ──────────────────────────────────────────────────────────────────
// n trials of a level in one direction. audio(), mic(): may sound / the microphone be used now (the session's
// switches). actions({ res, next, end }) gives the buttons under the result (default: Continue). onResult(res)
// as soon as the result is recorded (the #/numbers screen credits points and time then, so that closing the app on
// the result screen loses nothing). onDone({ xp, n, ok }) when it is over; n = 0 when it was stopped too early to
// say anything. Returns { stop, mute }.
export function runRound({ level, dir = 'hear', course, cs, body, foot, setEnter, audio = () => true, mic = () => true, n = N.TRIALS, rng = Math.random, actions = null, onResult = null, onDone }) {
  const lang = course.lang;
  const kind = N.KIND[level];
  const trials = N.makeRound(level, course, cs, { n, rng, dir });
  const prev = N.recordOf(cs, level);
  // A level passed before: every other number in another of the device's voices, a little faster.
  const varied = !!prev?.up;
  let mode = course.script ? 'read' : dir;
  let i = 0, ok = 0, token = 0, auto = 0, over = false, listening = null, unkey = null, draft = '';
  const times = [], missed = [];
  // Trials answered by ear, and by reading (digits shown, or the words shown for want of a voice): the round is
  // recorded under the direction most of it really was.
  let byEar = 0, byEye = 0;

  const own = () => state.settings.voices[course.id] || '';
  const base = () => state.settings.rate || 1;
  const voiceFor = (k) => {
    if (!varied || k % 2 === 0) return { voice: own(), lang, rate: base(), other: false };
    const v = rotateVoice(lang, { chosen: own(), base: base(), turn: k >> 1 });
    return { ...v, other: !!v.voice && v.voice !== own() };
  };
  const play = (tr, slow = false) => speak(tr.say, tr.v?.lang || lang, { voice: tr.v?.voice ?? own(), rate: slow ? 0.7 * base() : tr.v?.rate || base() });
  // A reading of the number in the learner's own voice (after an answer).
  const sayWords = (text) => speak(text, lang, { voice: own(), rate: base() });

  const primary = (label, fn) => {
    const b = h('button.btn.primary', { type: 'button', onclick: () => fn() }, label);
    setEnter(() => fn());
    return b;
  };
  const skipBtn = () => h('button.btn.link', { type: 'button', onclick: () => skip() }, t('numSkip'));
  // Under a trial: "I don't know", and a way out of the round (in a session, on to the rest of it).
  const links = (giveUp) => h('div.row.num-links', h('button.btn.link', { type: 'button', onclick: giveUp }, t('dontKnow')), skipBtn());
  const show = (bodyKids, footKids) => {
    body.replaceChildren(...[bodyKids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    body.scrollTop = 0;
  };
  // Whether the learner is already in the trial on screen: on something in it, not on the step's container (where
  // the focus goes back to when what had it is taken away — the button of the trial before).
  const inStep = () => { const a = document.activeElement; return !!a && a !== body && body.contains(a); };
  const keysOff = () => { unkey?.(); unkey = null; };
  const stopListening = () => { listening?.stop(); listening = null; };
  const stop = () => { token++; clearTimeout(auto); stopSpeaking(); stopListening(); keysOff(); };
  const end = (res) => { if (over) return; over = true; stop(); onDone?.(res); };
  const dirKey = () => dirName(course, mode, speechIn(course, mic())) + 'K';
  const eyebrow = () => h('div.eyebrow.num-eyebrow', levelLabel(level), ' · ', t(dirKey()), ' · ', t('numTrialOf', { i: i + 1, n: trials.length }));
  const playBtns = (again) => h('div.row.center.num-play',
    h('button.icon-btn.big', { type: 'button', 'aria-label': t('numReplay'), onclick: () => { clearTimeout(auto); again(false); } }, icon('play', 34)),
    h('button.icon-btn', { type: 'button', 'aria-label': t('aSlow'), onclick: () => { clearTimeout(auto); again(true); } }, h('bdi.slow', { dir: 'ltr' }, '0.7×')));
  const wordsRow = (text) => h('div.num-wordline',
    h('span.num-k', t('numInWords')), ' ', h('bdi', tl(text, course, 'b')),
    h('button.icon-btn.num-say', { type: 'button', 'aria-label': `${t('aPlay')}: ${text}`, onclick: () => sayWords(text) }, icon('play', 20)));

  function skip() {
    stop();
    if (i >= MIN_KEEP) return summary();
    end({ xp: 0, n: 0, ok: 0 });
  }

  function trial() {
    if (i >= trials.length) return summary();
    if (mode === 'hear' && !audio()) mode = 'read';
    return mode === 'hear' ? hearTrial() : readTrial();
  }
  const nextBtn = () => primary(t('numNextBtn'), () => trial());

  // Hear → digits.
  function hearTrial() {
    const tr = trials[i];
    const mine = ++token;
    clearTimeout(auto);
    tr.v ||= voiceFor(i);
    let typed = '', answered = false, readyAt = 0, plays = 0, noVoice = false;
    const shownAt = Date.now();
    const display = h('div.num-display.empty', { dir: 'ltr', 'aria-label': t('numTyped'), role: 'status', 'aria-live': 'polite' }, HINT[kind] || '');
    const shownWords = h('div.num-shown', { hidden: true }, tl(tr.say, course, 'b'));
    const note = h('p.num-note', { hidden: true });
    const status = h('div.num-status.num-keep', { role: 'status', 'aria-live': 'polite' });
    const okBtn = h('button.btn.primary', { type: 'button', disabled: true, onclick: () => submit() }, t('numOK'));
    const paint = () => {
      display.textContent = typed || HINT[kind] || '';
      display.classList.toggle('empty', !typed);
      okBtn.disabled = !typed;
    };
    const put = (ch) => {
      if (answered || typed.length >= MAXLEN[kind]) return;
      if (ch === SEP[kind] && (!typed || typed.includes(ch))) return; // one separator, after a digit
      typed += ch;
      paint();
    };
    const back = () => { if (!answered) { typed = typed.slice(0, -1); paint(); } };
    const pad = keypad(kind, put, back);
    const label = h('div.label', { tabIndex: -1, 'data-focus': '' }, t('numHearQ'));
    // Every play of the number goes through here. A play cut short by the next one (Hear it again, 0.7×, the
    // replay after a miss) ends as "not heard" on Chrome ('interrupted'), and a voice can take a while to start:
    // neither means there is no voice. So only the latest play, before the answer, on a device with no voice it
    // knows of for the language, shows the words instead — never after the verdict, which shows them anyway.
    const hear = async (slow = false) => {
      const k = ++plays;
      const heard = await play(tr, slow);
      if (mine !== token || answered) return;
      readyAt ||= Date.now();
      if (heard || k !== plays || hasVoice(tr.v?.lang || lang) === true) return;
      noVoice = true;
      shownWords.hidden = false;
      note.hidden = false;
      note.textContent = t('numNoVoice');
    };
    show(h('div.card.num-card.num-trial',
      eyebrow(),
      h('div.prompt.num-prompt', label, playBtns(hear), tr.v.other ? h('div.num-voice', t('numVoiceOther')) : null, shownWords, note),
      display, status, pad),
    [links(() => giveUp()), okBtn]);
    setEnter(() => submit());
    keysOff();
    const onKey = (e) => {
      if (answered || e.ctrlKey || e.metaKey || e.altKey || e.target?.closest?.('input, textarea')) return;
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); put(e.key); }
      else if (SEP[kind] && /^[:.,/h-]$/.test(e.key)) { e.preventDefault(); put(SEP[kind]); }
      else if (e.key === 'Backspace') { e.preventDefault(); back(); }
    };
    document.addEventListener('keydown', onKey);
    unkey = () => document.removeEventListener('keydown', onKey);
    requestAnimationFrame(() => { if (mine === token && !inStep()) label.focus({ preventScroll: true }); });
    // (a moment after the screen, so the first word is not lost to the change of screen)
    setTimeout(() => { if (mine === token) hear(); }, 200);

    function submit() {
      if (answered || !typed) return;
      answered = true;
      keysOff();
      verdict(N.checkDigits(tr, typed), Date.now() - (readyAt || shownAt));
    }
    function giveUp() {
      if (answered) return;
      answered = true;
      keysOff();
      verdict(false, 0);
    }
    function verdict(right, ms) {
      i++;
      if (noVoice) byEye++; else byEar++;
      pad.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      shownWords.hidden = true;
      if (right) {
        ok++;
        times.push(ms);
        display.classList.add('right');
        fill(status, h('div.num-verdict', icon('check', 18), h('span', `${t('numRight')} · ${secs(ms)}`)), wordsRow(tr.say));
      } else {
        if (typed) display.classList.add('wrong');
        missed.push(tr);
        fill(status, h('div.num-verdict.bad', h('span', t('numWas')), digits(tr.shown, '.b')), wordsRow(tr.say));
      }
      foot.replaceChildren(skipBtn(), nextBtn());
      // Right: on to the next by itself. Missed: heard again, with the digits on screen.
      if (right) auto = setTimeout(() => { if (mine === token) trial(); }, 1100);
      else setTimeout(() => { if (mine === token && audio()) hear(); }, 300);
    }
  }

  // Digits → words: said (speech recognition) or typed.
  function readTrial() {
    const tr = trials[i];
    const mine = ++token;
    clearTimeout(auto);
    keysOff();
    tr.shownAt ||= Date.now(); // (kept when the keyboard is switched: the clock is not reset)
    let answered = false;
    // (with no recogniser, or the microphone off, it is written: the wording says so)
    const speakIt = speechIn(course, mic());
    const ask = t(speakIt ? 'numReadQ' : 'numReadQType');
    const askLabel = h('div.label', { 'data-focus': '' }, ask);
    const input = h('input.answer.num-input', {
      type: 'text', lang, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false,
      enterKeyHint: 'done', 'aria-label': ask,
    });
    if (draft) { input.value = draft; draft = ''; }
    const status = h('div.num-status', { role: 'status', 'aria-live': 'polite' });
    const heard = h('div.heard.num-heard');
    const micBtn = speakIt ? h('button.mic.small.num-mic', { type: 'button', 'aria-label': t('numMicTap'), onclick: () => listen() }, icon('mic', 28)) : null;
    const keys = keyRow(input, course, (sys) => { draft = input.value; state.settings.sysKb = sys; save(); readTrial(); });
    show(h('div.card.num-card.num-trial',
      eyebrow(),
      h('div.prompt.num-prompt', askLabel, h('div.num-big', digits(tr.shown))),
      micBtn ? h('div.num-microw', micBtn, heard) : null,
      h('div.answer-wrap', input, keys),
      status),
    [links(() => giveUp()), primary(t('check'), () => submitTyped())]);
    // (a phone's own keyboard is wanted here, unless a microphone is the easier way in: then the trial starts at
    // its question, as a heard one does)
    if (!speakIt) setTimeout(() => { if (mine === token && !answered) input.focus(); }, 50);
    else requestAnimationFrame(() => { if (mine === token && !inStep()) stepFocus(body, askLabel); });

    async function listen() {
      if (answered) return;
      if (listening) { listening.stop(); return; }
      micBtn.classList.add('live');
      fill(status, t('listening'));
      heard.textContent = '';
      const rec = recognize(lang, (interim) => { if (mine === token) heard.textContent = interim; });
      listening = rec;
      let guesses = null;
      try { guesses = await rec.promise; } catch { guesses = null; }
      if (listening === rec) listening = null;
      if (mine !== token || answered) return;
      micBtn.classList.remove('live');
      if (guesses === null) { fill(status, t('numMicFail')); return; }
      if (!guesses.length) { fill(status, t('numMicNothing')); return; }
      heard.textContent = guesses[0];
      const r = N.checkSaid(tr, guesses, course);
      answered = true;
      input.disabled = true;
      verdict(r.ok, Date.now() - tr.shownAt, { said: r.heard || guesses[0], spoken: true });
    }
    function submitTyped() {
      if (answered) return;
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      const r = N.checkWords(tr, text, course);
      if (r.result === 'digits') { fill(status, t('numDigitsNo')); input.focus(); return; }
      answered = true;
      input.disabled = true;
      stopListening();
      verdict(r.ok, Date.now() - tr.shownAt, { said: text, result: r.result, best: r.best });
    }
    function giveUp() {
      if (answered) return;
      answered = true;
      input.disabled = true;
      stopListening();
      verdict(false, 0, {});
    }
    function verdict(right, ms, { said = '', result = 'ok', best = '', spoken = false }) {
      i++;
      byEye++;
      micBtn?.classList.remove('live');
      if (micBtn) micBtn.disabled = true;
      const main = tr.core[0] || '';
      const slip = right && ['typo', 'spelling', 'accent'].includes(result);
      const differs = said && wordsOf(said, lang) !== wordsOf(main, lang);
      if (right) {
        ok++;
        times.push(ms);
        input.classList.add('right');
        fill(status, h('div.num-verdict', icon('check', 18), h('span', `${t('numRight')} · ${secs(ms)}`)),
          slip ? h('div.num-wordline', h('span.num-k', t('numSlip')), ' ', h('bdi', tl(best || main, course, 'b'))) : null,
          !slip && differs && !spoken ? wordsRow(main) : null);
      } else {
        missed.push(tr);
        if (said) input.classList.add('wrong');
        const others = tr.kind === 'int' ? [] : tr.core.slice(1, 2);
        // In the literacy course a misspelt number word is explained by the rule it breaks (js/slips.js), as
        // in a session: пят → the soft sign, одинадцать → double letters.
        const why = course.script && said && !spoken ? explainSlips(course, N.slipPairs(tr, said, course)) : [];
        // (the digits are on screen already: the words are what was missing)
        fill(status, wordsRow(main),
          ...others.map((x) => h('div.num-alt', h('bdi', tl(x, course)))),
          ...why.map((w) => h('div.fb-why.num-why', ...rich(w.text[state.ui] || w.text.en, course))),
          said && spoken ? h('div.num-yours', t('numHeard', { t: '' }), h('bdi', tl(said, course))) : null);
        if (audio()) setTimeout(() => { if (mine === token) sayWords(main); }, 250);
      }
      foot.replaceChildren(skipBtn(), nextBtn());
      if (right && !slip) auto = setTimeout(() => { if (mine === token) trial(); }, 1400);
    }
  }

  // The round's result: the count, the typical answer time (the median of the right answers) beside the last
  // round's, whether it moves the learner up, and the numbers missed.
  function summary() {
    stop();
    const count = i;
    const typical = N.median(times);
    const used = byEar > byEye ? 'hear' : byEye > byEar ? 'read' : dir;
    const res = N.finishRound(cs, level, { n: count, ok, ms: typical, dir: used }, Date.now());
    save();
    onResult?.(res);
    const next = N.nextLevel(course, cs);
    const line = count < N.TRIALS ? t('numShort', { n: N.TRIALS })
      : res.up ? (next ? t('numUpNext') : t('numUpAll'))
        : res.passedRound ? t('numKept')
          : t('numPassAt', { k: Math.ceil(N.PASS * N.TRIALS - 1e-9), n: N.TRIALS });
    const seen = new Set();
    const again = missed.filter((tr) => !seen.has(tr.key) && seen.add(tr.key)).slice(0, 6);
    const done = () => end({ xp: res.xp, n: count, ok, up: res.up });
    const buttons = actions ? actions({ res, next, end: done }) : [primary(t('continue'), done)];
    show(h('div.card.num-card.num-sum',
      h('div.eyebrow.num-eyebrow', levelLabel(level), ' · ', t(dirKey())),
      h('h2.num-score', t('numScore', { ok, n: count })),
      typical ? h('p.num-time', icon('clock', 18), h('span', t('numTypical', { s: secs(typical) }), prev?.ms ? ` (${t('numBefore', { s: secs(prev.ms) })})` : '')) : null,
      h('p' + (res.up || res.passedRound ? '.num-up' : '.hint.num-pass'), res.up ? icon('award', 18) : null, h('span', line)),
      again.length ? h('div.num-missed', h('div.label', t('numMissed')),
        h('ul', again.map((tr) => h('li', digits(tr.shown), h('bdi', tl(tr.core[0] || '', course)),
          h('button.icon-btn.num-say', { type: 'button', 'aria-label': `${t('aPlay')}: ${tr.core[0] || ''}`, onclick: () => sayWords(tr.core[0] || '') }, icon('play', 20)))))) : null),
    buttons);
    // (the result starts at its score; moved up a level, at the button that goes on to the next one)
    if (res.up && foot.querySelector('.btn.primary')) foot.querySelector('.btn.primary').focus({ preventScroll: true });
    else stepFocus(body);
  }

  if (!trials.length) { queueMicrotask(() => end({ xp: 0, n: 0, ok: 0 })); return { stop, mute: () => {} }; }
  trial();
  // Sound switched off during the round: the rest of it is reading (the same numbers, shown).
  return {
    stop,
    mute: () => {
      if (over || mode !== 'hear') return;
      mode = 'read';
      trial();
      const st = body.querySelector('.num-status');
      if (st) fill(st, t('numSoundOff'));
    },
  };
}

// ── In a session ─────────────────────────────────────────────────────────────
function sessionStep(ctx) {
  const { step, course, cs, body, foot, setEnter, done, audio, mic } = ctx;
  // A level the course does not have (renamed, or a step from another course) is passed over.
  if (!N.levelsFor(course).includes(step.level)) { queueMicrotask(() => done({})); return null; }
  const dir = step.dir === 'hear' && audio() && !course.script && voiceOn(course) ? 'hear' : 'read';
  return runRound({ level: step.level, dir, course, cs, body, foot, setEnter, audio, mic, n: step.n || N.TRIALS, onDone: (res) => done({ xp: res.xp }) });
}

// ── Time on the numbers screen ───────────────────────────────────────────────
// Booked like a session step: capped per stretch, and not while the app is in the background.
function clock(courseId, cap) {
  let since = Date.now();
  const book = () => {
    const now = Date.now();
    const ms = Math.min(cap, Math.max(0, now - since));
    since = now;
    if (ms > 0) { addTime(ms, courseId, now); save(); }
  };
  const onVis = () => { if (document.visibilityState === 'hidden') book(); else since = Date.now(); };
  document.addEventListener('visibilitychange', onVis);
  return { book, stop() { book(); document.removeEventListener('visibilitychange', onVis); } };
}

// Enter runs the main action, unless a button or link has the focus (as in a session).
function enterKey() {
  let fn = null;
  const onKey = (e) => {
    if (e.key !== 'Enter' || !fn || e.repeat) return;
    if (e.target.closest && e.target.closest('button, a, select, summary')) return;
    e.preventDefault();
    fn();
  };
  document.addEventListener('keydown', onKey);
  return { set: (f) => { fn = f; }, off: () => document.removeEventListener('keydown', onKey) };
}

// ── #/numbers?level=…&dir=…: one round ───────────────────────────────────────
function playView(course, cs, level, dir) {
  const body = h('div.s-body');
  const foot = h('div.s-foot');
  const root = h('div.session.num-play',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('numbers') }, icon('x')),
      h('h1.num-top', t('numTitle'))),
    body, foot);
  // (named by the trial's question, which takes the focus; the result by its score)
  const region = stepRegion(root, body, foot, t('numTitle'));
  const keys = enterKey();
  const time = clock(course.id, 2 * N.estimateMs(level, dir));
  // Points and time are booked when the result is recorded; the result's buttons go on from there, and a round
  // stopped before anything was recorded goes back at once.
  const credit = (res) => {
    time.book();
    if (res.xp) cs.xp = (cs.xp || 0) + res.xp;
    save();
  };
  const finish = ({ n = 0 } = {}) => {
    time.book();
    save();
    if (!n) leave('numbers');
  };
  const ctl = runRound({
    level, dir, course, cs, body, foot, setEnter: keys.set,
    audio: () => state.settings.audio !== false, mic: () => state.settings.mic !== false,
    actions: ({ res, next, end }) => {
      const out = [h('button.btn.link', { type: 'button', onclick: () => { end(); leave('numbers'); } }, t('numAllLevels'))];
      // (the same address again: the screen is drawn anew, which starts a new round)
      const again = () => { end(); refresh(); };
      const againBtn = h('button.btn.ghost', { type: 'button', onclick: again }, t('numAgain'));
      if (res.up && next) {
        out.push(againBtn, h('button.btn.primary', { type: 'button', onclick: () => { end(); location.replace(`#/numbers?level=${next}&dir=${N.nextDir(course, cs, next, { audio: state.settings.audio !== false, voice: voiceOn(course) })}`); } }, t('numNextLevel')));
        keys.set(() => foot.querySelector('.btn.primary')?.click());
      } else {
        const b = h('button.btn.primary', { type: 'button', onclick: again }, t('numAgain'));
        out.push(b);
        keys.set(() => b.click());
      }
      return out;
    },
    onResult: credit,
    onDone: finish,
  });
  root._cleanup = () => { keys.off(); ctl.stop(); time.stop(); region.stop(); };
  return root;
}

// ── #/numbers: every level, how it went, what opens it ───────────────────────
function listView(course, cs) {
  const now = Date.now();
  const audio = state.settings.audio !== false;
  const list = N.levels(course, cs);
  const next = N.nextLevel(course, cs);
  const dirs = N.dirsFor(course, { audio, voice: voiceOn(course) });
  const canSay = speechIn(course);
  const item = (lv) => {
    const rec = lv.rec;
    const meta = rec
      ? t(rec.ms ? 'numLast' : 'numLastNoTime', { ok: rec.ok, n: rec.n, s: secs(rec.ms), when: agoText(daysAgo(rec.ts, now)) })
      : lv.open ? t('numNever') : null;
    const after = lv.open ? null : N.opensAfter(course, cs, lv.id);
    const closed = lv.open ? null : after ? t('numOpensWith', { n: unitNo(after), title: unitTitle(after) }) : t('numNotYet');
    const start = (d) => h('button.btn.ghost.small.num-start', {
      type: 'button', 'aria-label': `${levelText(lv.id)}: ${t(dirName(course, d, canSay))}`,
      onclick: () => go(`numbers?level=${lv.id}&dir=${d}`),
    }, icon(d === 'hear' && !course.script ? 'ear' : canSay ? 'eye' : 'pen', 18), h('span', t(dirName(course, d, canSay))));
    return h('li.num-level' + (lv.open ? '.open' : '.closed') + (lv.passed ? '.passed' : '') + (lv.id === next ? '.next' : ''),
      h('div.num-lv-head',
        h('h2.num-lv-name', levelLabel(lv.id)),
        lv.passed ? h('span.num-badge.done', icon('check', 16), h('span', t('numPassed')))
          : lv.id === next ? h('span.num-badge', t('numNext')) : !lv.open ? h('span.num-lock', icon('lock', 16)) : null),
      meta ? h('div.num-meta', meta) : null,
      closed ? h('div.num-meta', closed) : null,
      lv.open ? h('div.num-btns', dirs.map(start)) : null);
  };
  const anyOpen = list.some((l) => l.open);
  const firstUnit = firstOpening(course, cs);
  const body = h('div.s-body.num-body',
    h('p.lead', t(course.script ? 'numLeadWrite' : 'numLead')),
    !list.some((l) => l.unit) ? h('div.card.num-empty', h('p', t('numNoneHere')))
      : !anyOpen && firstUnit ? h('div.card.num-empty', h('p', t('numNoneOpen', { n: unitNo(firstUnit), title: unitTitle(firstUnit) }))) : null,
    h('ul.num-levels', list.map(item)),
    h('p.hint.num-how', t('numHow')));
  const root = h('div.session.num-screen',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('') }, icon('x')),
      h('h1.num-top', t('numTitle'))),
    body);
  // (a list, not steps: named by the screen; it starts at the screen's heading, as a page does)
  const region = stepRegion(root, body, null, t('numTitle'), { named: false });
  root._cleanup = () => region.stop();
  return root;
}

function numbersView({ level = '', dir = '' } = {}) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const audio = state.settings.audio !== false;
  if (level) {
    // An address for a level that is closed, or a direction not on offer, falls back to the list.
    if (!N.isOpen(course, cs, level) || !N.dirsFor(course, { audio, voice: voiceOn(course) }).includes(dir)) { queueMicrotask(() => location.replace('#/numbers')); return h('div.session'); }
    return playView(course, cs, level, dir);
  }
  return listView(course, cs);
}

// ── For Home (one line, by its owner) ────────────────────────────────────────
// The "Numbers" tile of the Home grid: a .drill like the others, leading to #/numbers. null for a course with no
// number levels at all; disabled (with the unit that opens it) before the first one opens. In js/views/home.js,
// inside the grid:
//   const drillGrid = h('div.drills', drills.map(…), numbersDrill(course, cs));
export function numbersDrill(course, cs) {
  const list = N.levels(course, cs);
  if (!list.some((l) => l.unit)) return null;
  const open = list.filter((l) => l.open);
  const next = N.nextLevel(course, cs);
  const first = firstOpening(course, cs);
  const sub = !open.length ? (first ? t('numDrillOpens', { n: unitNo(first) }) : t('numNotYet')) : next ? t('numDrillNext', { level: levelText(next) }) : t('numDrillAll');
  return h('button.drill.num-drill', { type: 'button', disabled: !open.length, onclick: () => go('numbers') },
    numIcon(22), h('div.drill-k', t('numTitle')), h('div.sub', sub));
}

N.registerNumbers();
registerStep('numbers', sessionStep);
// Full screen, like a session: the list of levels, and a round started from it. No tab of its own: Home links
// to it (one line, by its owner).
registerRoute('numbers', numbersView, { bare: true, title: 'numTitle' });
