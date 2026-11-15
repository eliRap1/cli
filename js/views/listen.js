// Connected listening on screen (W1-L, ROADMAP B1): the `listen` step (a story or text heard again), the
// `text` step (a library text's first round), the listen screen (#/listen) and its player (#/listen-play).
// Everything plugs in through js/registry.js; what to hear and when is decided in js/listen.js.
//
// From the listen screen two more things are one tap away: beside "Play all in a row", the hands-free walk
// (#/walk, js/views/walk.js); and at the end of a story or text heard again from here, its retelling
// (#/fluency-run?retell=…, js/views/fluency.js), where js/fluency.js would offer one (retellOffered).
//
// Order matters, as in a story: hear it with no text → answer gist questions → only then the text (with
// the answer lines marked after a miss). A library text is then heard once more while it is read, with
// the current line marked and its few new words a tap away.

import { h, icon, tl, toast, go, leave } from '../ui.js';
import { t, STRINGS } from '../i18n.js';
import { state, save, courseState, addTime, addKindTime, timeOf } from '../store.js';
import { COURSES } from '../courses.js';
import { registerStep, registerRoute } from '../registry.js';
import { speak, stopSpeaking, reviewVoice, regionName } from '../tts.js';
import { words } from '../grade.js';
import { DAY, dayStart } from '../srs.js';
import * as L from '../listen.js';
import * as R from '../reading.js';
import * as F from '../fluency.js';
import { walkReady } from '../walk.js';
import { outsideMinutes } from '../kit.js';
import { castOf, textRows, shadowBlock } from './story.js';

const pick = (o) => (o ? o[state.ui] || o.en : '');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const KINDS = ['dialogue', 'message', 'voicemail', 'notice', 'menu', 'monologue', 'story', 'news'];

// The literacy course reads its texts, so its screen and the browser tab say "Reading" (and its links show an
// eye). The registry takes a string key, read by t() at every render: this key is an object whose string
// value follows the course in use, so switching course switches it too.
const byCourse = (listen, read) => ({ toString: () => (COURSES[state.course]?.script ? read : listen) });
const TITLE = byCourse('lsTitle', 'lsTitleRead');

// Minutes of connected listening in the app in the last `days` days (today included): stories and texts
// heard in a session or from here, and "Play all in a row" — in the literacy course, texts read. Play all
// books its time as 'listen-extra' (store.addKindTime: extra listening, not practice time — CODE-2), the kind
// that also holds the listening a learner logs from outside the app (the kit's one tap "listened N min",
// js/kit.js): those logged minutes are taken out again, so the number is only what was heard here, as the
// screens that show it say. Shown here, on the Talk tab and in Progress, beside the bar for single taught
// sentences.
export function connectedMinutes(course, { days = 7, now = Date.now() } = {}) {
  const ms = (kind) => timeOf(course.id, { kind, days, now });
  if (course.script) return Math.round(ms('reading') / 60000);
  const outside = outsideMinutes(course.id, { days, now })['listen-extra'] || 0;
  return Math.max(0, Math.round((ms('listen') + ms('listen-extra')) / 60000 - outside));
}

// "Connected listening this week: N min" (reading texts, in the literacy course). Hebrew says one minute
// as "דקה אחת", not "1 דקות": a one-minute string (lsWeek1 / lsWeekRead1, js/strings/listen.js) is used once
// it is there.
export function weekLine(course, n) {
  const key = course.script ? 'lsWeekRead' : 'lsWeek';
  return t(n === 1 && STRINGS[key + '1'] ? key + '1' : key, { n });
}

// What a source is called: "Conversation · unit 3", "Voicemail · after unit 8".
function kindLabel(course, src) {
  if (src.kind === 'story') return `${t(course.script ? 'storyText' : 'storyTalk')} · ${t('lsUnit', { n: src.unit.index + 1 })}`;
  return `${t(KINDS.includes(src.type) ? 'lsKind_' + src.type : 'lsKind_story')} · ${t('lsAfter', { n: src.unit.index + 1 })}`;
}

// Days between two moments, by calendar day (04:00 rollover): 0 today, 1 yesterday.
const daysBetween = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY);
// "tomorrow", "in 2 days" (Hebrew has a dual: בעוד יומיים), "in 5 days"; and back: "yesterday", "2 days ago".
const inDays = (n) => (n <= 1 ? t('lsIn1') : n === 2 ? t('lsIn2') : t('lsInN', { n }));
const agoDays = (n) => (n <= 0 ? t('lsToday') : n === 1 ? t('lsYesterday') : n === 2 ? t('lsAgo2') : t('lsAgoN', { n }));

// The tab bar's icon set has no pause: drawn here in the same style (24px grid, 1.75 stroke).
function pauseIcon(size = 34) {
  const span = document.createElement('span');
  span.className = 'ico';
  span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/></svg>`;
  return span;
}

// A retelling offered after a story (or text) heard again, where js/fluency.js would offer one: a course that
// speaks (not the literacy course), a learner whose speaking still needs work, not passed over with "Not now"
// today, at most once a week (F.dailyOffer, the daily plan's own rules; the session's length does not matter
// here), and something heard at least twice with words to retell (F.retellSources). heard: this time it was
// heard, not read (sound off, or "Read it instead") — as in the daily plan, no retelling follows a reading.
export function retellOffered(course, cs, src, { now = Date.now(), heard = true } = {}) {
  if (!F.fits(course) || !src) return false;
  // (the course and the story: the plan's rule for a learner past the first steps counts the units done, and a
  // story of a later unit is open sooner — js/fluency.js retellOpen)
  const { why, next } = F.dailyOffer('retell', cs, { minutes: F.minMinutes(F.RETELL_MS), audio: heard, now, course, src });
  return !why && next <= dayStart(now) && F.retellSources(course, cs).some((s) => s.id === src.id);
}

// ── The flow: hear → questions → text ────────────────────────────────────────
// kind: 'listen' (heard again: two gist questions, rated), 'text' (a library text's first round: up to three
// questions, then heard while read, then on the schedule) or 'read' (the text to read along, nothing rated).
// onDone({ xp, correct, total }). onRead(): the learner reads it instead of hearing it (outside the literacy
// course), so its time is reading, not listening. retell: a re-listen's result may offer the retelling
// (onDone({ …, retell: true }) when it is taken); not in a session, whose plan has its own retell step.
// due: a re-listen that was due (or planned by the session); one heard again before it was due, from the listen
// screen, is not a review (relisten). In the literacy course the silent read before the questions is timed,
// and kept as a read (js/reading.js) when the questions show it was understood (RU-5).
// Returns { stop, mute }.
export function runListen({ src, course, cs, body, foot, audio, setEnter, kind = 'listen', onDone, onRead = () => {}, retell = false, due = true }) {
  const audioOn = () => (typeof audio === 'function' ? audio() : audio) !== false;
  // The literacy course reads its texts: the voice is a help there, never the test.
  const reads = !!course.script;
  const meta = L.metaOf(cs, src.id);
  // A re-listen is a little faster from the second one on (js/listen.js listenRate).
  const speed = kind === 'listen' ? L.listenRate(cs, src.id, 1) : 1;
  const voice = castOf(src.lines, course, speed);
  const qs = kind === 'listen' ? L.gistQuestions(src.questions, meta.q)
    : kind === 'text' ? src.questions.slice(0, L.TEXT_QS).map((_, i) => i) : [];
  let token = 0, phase = '', correct = 0, finished = null;
  // Read instead of heard (the learner's choice, sound switched off, or no voice): rated as weaker evidence.
  let readInstead = false;
  const missed = new Set();
  // The literacy course's silent read, timed (RU-5): from the text on screen to "To the questions", the time the
  // app was in the background left out; kept after the questions (readRun). A re-read step, or a text read before
  // (in a session, as a unit's story, or on the reading screen), is a re-read: it goes faster because the text is
  // known, so it is kept apart from the speed now. A library text's first round is a first read.
  const timed = reads && kind !== 'read';
  const again = kind === 'listen' || L.heard(cs, src) || R.runsOf(cs, src.id).length > 0;
  let readFrom = 0, readMs = 0, hiddenAt = 0, hiddenMs = 0;
  const onVis = () => {
    if (!readFrom || readMs) return;
    if (document.visibilityState === 'hidden') hiddenAt = Date.now();
    else if (hiddenAt) { hiddenMs += Date.now() - hiddenAt; hiddenAt = 0; }
  };
  if (timed) document.addEventListener('visibilitychange', onVis);
  // (a text with no questions: "Did you follow it?" is 1 of 1 — a "yes" keeps the read, as the reading screen's)
  const readRun = (total) => {
    if (timed && readMs) R.recordRun(cs, src.id, { words: R.wordCount(src.lines, course.lang), ms: readMs, re: again, level: R.levelOf(src), correct, total: qs.length ? total : 1 });
  };

  const primary = (label, fn, disabled = false) => {
    const b = h('button.btn.primary', { type: 'button', onclick: () => fn(), disabled }, label);
    setEnter(() => { if (!b.disabled) fn(); });
    return b;
  };
  // As in a story: each phase starts at its heading or question, for a screen reader and the keyboard.
  const show = (bodyKids, footKids) => {
    body.replaceChildren(...[bodyKids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    body.scrollTop = 0;
    const head = body.querySelector('.prompt .label, h2');
    if (!head) return;
    head.tabIndex = -1;
    if (body.isConnected) head.focus({ preventScroll: true });
    else requestAnimationFrame(() => { if (head.isConnected && !body.contains(document.activeElement)) head.focus({ preventScroll: true }); });
  };
  // (the literacy course reads its texts again: its words say so)
  const eyebrow = () => {
    if (kind === 'text') return t('lsNewText');
    if (kind === 'read') return kindLabel(course, src);
    return meta.n ? t(reads ? 'lsAgainReadN' : 'lsAgainN', { n: meta.n + 1 }) : t(reads ? 'lsAgainRead' : 'lsAgain');
  };
  const head = () => [h('div.eyebrow', eyebrow()), h('h2', h('bdi', pick(src.title)))];

  // Plays the lines one after another; onLine(i) marks the line being heard; voiceOf: the speech options of
  // each speaker (its own for this play: a play started over another must not inherit or reset its rate).
  // Resolves 'done', 'stopped' (another play or a stop took over) or 'silent' (no voice: nothing was heard).
  async function play(onLine = () => {}, voiceOf = voice) {
    const mine = ++token;
    stopSpeaking();
    for (let i = 0; i < src.lines.length; i++) {
      onLine(i);
      const l = src.lines[i];
      const ok = await speak(l.t, course.lang, voiceOf(l.who));
      if (mine !== token) return 'stopped';
      if (!ok && i === 0) { stop(); return 'silent'; }
      await wait(350);
      if (mine !== token) return 'stopped';
    }
    onLine(-1);
    return 'done';
  }

  // 1. Heard with no text (read, in the literacy course or with sound off).
  function hear() {
    if (reads || !audioOn()) return readCold();
    phase = 'hear';
    const rows = src.lines.map((l) => h('div.story-row', l.who ? h('span.story-who', l.who) : null, h('span.story-dots', '· · ·')));
    const next = primary(t('storyToQuestions'), () => { stop(); toQuestions(); }, true);
    const playBtn = h('button.icon-btn.big', { type: 'button', 'aria-label': t('storyPlay') }, icon('play', 34));
    const go1 = async () => {
      const r = await play((i) => rows.forEach((row, k) => row.classList.toggle('on', k === i)));
      if (r === 'silent') { toast(t('noSound')); readCold(); return; }
      if (r === 'done') next.disabled = false;
    };
    playBtn.onclick = go1;
    show(h('div.card.story.ls-card', head(),
      h('p.hint', t(kind === 'text' ? 'lsTextHint' : qs.length ? 'lsHint' : 'lsHintNoQ')),
      speed > 1 ? h('p.ls-rate', icon('trend', 18), h('span', t('lsFaster'), ' ', h('bdi', { dir: 'ltr' }, `${+speed.toFixed(2)}×`))) : null,
      h('div.row.center', playBtn), h('div.story-rows', rows)),
    [next, h('button.btn.link', { type: 'button', onclick: () => { stop(); readCold(); } }, t('storyReadInstead'))]);
    go1();
  }

  // 1b. Read first, without translation.
  function readCold() {
    phase = 'read-cold';
    if (!reads && !readInstead) { readInstead = true; onRead(); }
    show(h('div.card.story.ls-card', head(), h('p.hint', t('storyReadHint')),
      h('div.story-rows', src.lines.map((l) => h('div.story-row.text', l.who ? h('span.story-who', l.who) : null, h('bdi', tl(l.st || l.t, course)))))),
    primary(t('storyToQuestions'), toQuestions));
    if (timed && !readFrom) readFrom = Date.now();
  }

  const toQuestions = () => {
    if (timed && readFrom && !readMs) readMs = Math.max(1, Date.now() - readFrom - hiddenMs);
    return qs.length ? question(0) : selfCheck();
  };

  // 2. Gist questions (rotating through the story's questions on every re-listen).
  function question(i) {
    phase = 'questions';
    if (i >= qs.length) return afterQuestions();
    const q = src.questions[qs[i]];
    const next = primary(t('continue'), () => question(i + 1), true);
    const grid = h('div.choices');
    // Heard again, a question comes back often: its options are shuffled anew each time (js/listen.js).
    const order = kind === 'listen' ? L.optionOrder(q.options.length, L.optionSeed(src.id, qs[i], meta.n)) : q.options.map((_, k) => k);
    const buttons = order.map((k) => {
      const b = h('button.choice', { type: 'button' }, pick(q.options[k]));
      b.onclick = () => {
        buttons.forEach((c, n) => { c.disabled = true; if (order[n] === q.answer) c.classList.add('right'); });
        if (k === q.answer) correct++;
        else { b.classList.add('wrong'); (q.lines || []).forEach((n) => missed.add(n)); }
        next.disabled = false;
        // (the choice that had the focus is disabled now: the keyboard goes on to Continue, not to <body>)
        next.focus({ preventScroll: true });
      };
      return b;
    });
    grid.append(...buttons);
    const again = audioOn() && !reads ? h('button.btn.link.small', { type: 'button', onclick: () => play() }, t('lsHearAgain')) : null;
    show([h('div.prompt', h('div.label', t('storyQ', { i: i + 1, n: qs.length })), h('div.meaning.big', pick(q.q)), again), grid], next);
  }

  // A text without questions: the learner says whether they followed it.
  function selfCheck() {
    phase = 'questions';
    const answer = (ok) => { correct = ok ? 1 : 0; afterQuestions(ok ? 0 : 1); };
    show(h('div.prompt', h('div.label', t('lsFollowQ')), h('p.hint', t('lsFollowHint'))),
      [h('button.btn.bad', { type: 'button', onclick: () => answer(false) }, t('lsFollowNo')),
        h('button.btn.good', { type: 'button', onclick: () => answer(true) }, t('lsFollowYes'))]);
  }

  // After the questions: a re-listen is rated now (leaving later keeps the rating); a text goes on to be heard while read.
  function afterQuestions(selfTotal = 0) {
    const total = qs.length || selfTotal;
    readRun(total);
    if (kind === 'listen') {
      finished = relisten(course, cs, src.id, { correct, total, asked: qs.length, read: readInstead }, Date.now(), { due });
      save();
      return result(total);
    }
    save();
    return along(total);
  }

  // 3a. A re-listen's result: the score, when it comes back, and the text — with the answer lines marked after a miss.
  function result(total) {
    phase = 'result';
    const days = Math.max(1, daysBetween(Date.now(), finished.card.due));
    const rows = textRows({ lines: src.lines, course, missed, play: (l) => { if (audioOn()) speak(l.t, course.lang, voice(l.who)); } });
    const text = h('div.story-rows', rows);
    const allRight = correct >= total;
    if (allRight) text.hidden = true;
    const showText = allRight ? h('button.btn.link.small', { type: 'button', onclick: (e) => { text.hidden = false; e.currentTarget.remove(); } }, t('lsShowText')) : null;
    // Heard twice or more now: told again in the learner's own words, three short rounds (B15).
    const retellBox = retell && retellOffered(course, cs, src, { heard: audioOn() && !readInstead }) ? h('div.ls-retell',
      h('p', t('lsRetellLead', { lang: course.name[state.ui] })),
      h('button.btn.ghost', { type: 'button', onclick: () => end({ xp: finished.xp, correct, total, retell: true }) }, icon('mic', 18), ' ', t('lsRetellGo'))) : null;
    show(h('div.card.story.ls-card', head(),
      total ? h('div.story-score', t('storyScore', { ok: correct, n: total })) : null,
      h('p.ls-next', icon('calendar', 18), h('span', t(reads ? 'lsNextRead' : 'lsNext', { when: inDays(days) }))),
      h('p.hint', t(allRight ? (reads ? 'lsAllRightRead' : 'lsAllRight') : 'lsMissed')),
      // (above the text, so it is seen without scrolling)
      retellBox,
      showText, text,
      shadowBlock({ lines: src.lines, course, missed })),
    primary(t('continue'), () => end({ xp: finished.xp, correct, total })));
    const first = rows.find((r, n) => missed.has(n));
    if (first) requestAnimationFrame(() => first.scrollIntoView?.({ block: 'center' }));
  }

  // 3b. Heard while read: the line being heard is marked; a glossed word (or a one-word item) is a tap away;
  // the translation is one tap away too. Once more at 1.15× is offered.
  function along(total) {
    phase = 'along';
    const gloss = glossMap(src, course, cs);
    const out = h('div.ls-gloss', { 'aria-live': 'polite' });
    const showGloss = (w, g) => out.replaceChildren(h('bdi', tl(w, course, 'b')), ' — ', pick(g));
    const rows = src.lines.map((l, n) => h('div.story-row.text.ls-line' + (missed.has(n) ? '.missed' : ''),
      l.who ? h('span.story-who', l.who) : null,
      h('span.story-text', h('bdi', lineWithGloss(l.st || l.t, course, gloss, showGloss)), h('span.sub.ls-tr', { hidden: true }, pick(l)),
        missed.has(n) ? h('span.story-tag', t('storyAnswerHere')) : null),
      audioOn() ? h('button.icon-btn.ls-say', { type: 'button', 'aria-label': t('lsPlayLine'), onclick: () => speak(l.t, course.lang, voice(l.who)) }, icon('play', 20)) : null));
    const mark = (i) => rows.forEach((r, k) => r.classList.toggle('on', k === i));
    const playing = h('div.row.wrap.ls-along-btns');
    const playAlong = async (rate = 1) => {
      const r = await play(mark, castOf(src.lines, course, rate));
      if (r === 'silent') toast(t('noSound'));
    };
    if (audioOn()) {
      playing.append(
        h('button.btn.ghost', { type: 'button', onclick: () => playAlong(1) }, icon('play', 18), ' ', t('lsPlayAlong')),
        h('button.btn.ghost', { type: 'button', onclick: () => playAlong(L.FASTER) }, h('bdi', { dir: 'ltr' }, '1.15×'), ' ', t('lsOnceMore')));
    }
    const trBtn = h('button.btn.link.small', {
      type: 'button', 'aria-pressed': 'false',
      onclick: () => {
        const on = trBtn.getAttribute('aria-pressed') !== 'true';
        trBtn.setAttribute('aria-pressed', String(on));
        trBtn.textContent = t(on ? 'lsHideTr' : 'lsShowTr');
        rows.forEach((r) => { const tr = r.querySelector('.ls-tr'); if (tr) tr.hidden = !on; });
      },
    }, t('lsShowTr'));
    show(h('div.card.story.ls-card', head(),
      kind === 'text' && total ? h('div.story-score', t('storyScore', { ok: correct, n: total })) : null,
      h('p.hint', t(audioOn() ? (reads ? 'lsAlongRead' : 'lsAlong') : 'lsAlongSilent')),
      playing, trBtn,
      h('div.story-rows', rows), out,
      shadowBlock({ lines: src.lines, course, missed })),
    primary(t(kind === 'read' ? 'done' : 'continue'), () => {
      if (kind === 'read') return end({ xp: 0 });
      const r = L.finishText(course, cs, src.id, { correct, total }, Date.now());
      save();
      end({ xp: r.xp, correct, total });
    }));
    // The first round of a text goes straight on to being heard while read.
    if (kind === 'text' && audioOn() && !reads) playAlong(1);
  }

  function end(res) {
    stop();
    onDone(res);
  }

  function stop() {
    token++;
    stopSpeaking();
    if (timed) document.removeEventListener('visibilitychange', onVis);
  }

  // Sound switched off: what plays stops, and a text that was being heard is read instead.
  function mute() {
    stop();
    if (phase === 'hear') readCold();
  }

  if (kind === 'read') along(0);
  else hear();
  return { stop, mute };
}

// The glossary of a text, by word form: its own glosses, and a one-word item of the course for a word this
// learner has not met yet (skipped units). Words the learner knows are not marked: only the few new ones are.
function glossMap(src, course, cs) {
  const map = new Map();
  const norm = (w) => words(w, course.lang).trim();
  const unknown = new Set(L.coverage(course, cs, src).unknown);
  for (const it of course.items) if (it.k !== 'l' && it.words === 1 && unknown.has(norm(it.t))) map.set(norm(it.t), it);
  for (const [w, g] of Object.entries(src.gloss || {})) if (g) map.set(norm(w), g);
  return map;
}

// A line of the text with each glossed word a small button; the rest is plain text. Left to right in its language.
function lineWithGloss(text, course, gloss, onGloss) {
  const shown = course.id === 'fr' ? text.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ') : text;
  const parts = shown.split(/(\s+)/).map((chunk) => {
    const m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(chunk);
    const core = m ? m[2] : '';
    const key = core ? words(core, course.lang).trim() : '';
    const g = key ? gloss.get(key) : null;
    if (!g) return chunk;
    return [m[1], h('button.ls-word', { type: 'button', onclick: () => onGloss(core, g) }, core), m[3]];
  });
  return h('span.tl.b', { lang: course.lang, dir: 'ltr' }, parts.flat());
}

// ── A solid item heard in another voice (for the session, W1-E) ─────────────────
// A listening review of an item stable for three weeks or more is heard in another installed voice, at
// 1.15–1.25× (tts.js rotateVoice), labelled with where the voice is from. Returns null for anything else
// (new and learning items keep the learner's voice and speed), or { play(), button(big), label }.
// In session.js, for listen-mc, dictation and answer-it:
//   const rv = listenReview(step.item, course, cs.cards[step.cid]);
//   rv ? rv.play() : autoSay();   and   rv ? [rv.button(true), rv.label] : playBtn(item, course, { big: true })
export function listenReview(item, course, card) {
  const opts = reviewVoice(card, course.lang, { chosen: state.settings.voices[course.id] || '', base: state.settings.rate });
  if (!opts) return null;
  const text = item.say || item.t;
  const play = () => speak(text, course.lang, opts);
  const name = regionName(opts.region, state.ui);
  return {
    opts,
    play,
    button: (big = false) => h('button.icon-btn' + (big ? '.big' : ''), { type: 'button', 'aria-label': t('aPlay'), onclick: (e) => { e.stopPropagation(); play(); } }, icon('play', big ? 34 : 22)),
    label: h('div.ls-voice', icon('ear', 16), h('span', name ? t('lsVoiceFrom', { region: name }) : t('lsVoiceOther')), ' · ', h('bdi', { dir: 'ltr' }, `${opts.rate}×`)),
  };
}

// A re-listen is done: rated from its questions (js/listen.js finishListen). One heard again before it was due
// (due: false — from the listen screen) is not a review (CODE-m5): the card keeps its date and stability, and
// it earns at most 1 point, where a replay a minute later earned 2 and a point per right answer, again and
// again. It still counts as heard (when, how often, which questions come next). Returns finishListen's result.
// (The rule is js/reading.js notDue, which the reading screen's "Read again" follows too.)
export function relisten(course, cs, id, opts, now = Date.now(), { due = true } = {}) {
  const rate = () => L.finishListen(course, cs, id, opts, now);
  return due ? rate() : R.notDue(cs, id, rate);
}
// Due now (or never scheduled: a story with no card yet is rated as it always was).
export const dueNow = R.dueNow;

// ── In a session ─────────────────────────────────────────────────────────────
function sessionStep(ctx) {
  const { step, course, cs, body, foot, setEnter, done, audio } = ctx;
  const src = L.sourceById(course, step.id);
  // Content that is gone (a text renamed in the data) is passed over, never a blank screen.
  if (!src) { queueMicrotask(() => done({})); return null; }
  const kind = src.kind === 'text' && !L.heard(cs, src) ? 'text' : 'listen';
  // Read instead of heard: the session books this step's time as reading (it reads step.timeKind when it books).
  const onRead = () => { step.timeKind = 'reading'; };
  return runListen({ src, course, cs, body, foot, audio, setEnter, kind, onRead, onDone: (res) => done({ xp: res.xp }) });
}

// ── Time on the listen screens ───────────────────────────────────────────────
// Booked by kind ('listen', 'reading' in the literacy course or when read instead, 'listen-extra' for playing
// in a row), capped per stretch like a session step, and not while the app is in the background or paused.
// add: how it is booked — store.addTime (practice time) by default; Play all passes store.addKindTime (extra
// listening, not practice: CODE-2). pause() books what was heard and stops the clock; resume() starts it again
// from now, so a pause is never booked; stop() books what is left and nothing after it. now: the clock (tests).
export function clock(courseId, kind, cap, { add = addTime, now = () => Date.now() } = {}) {
  let since = now(), paused = false, stopped = false;
  const book = () => {
    if (paused || stopped) return;
    const at = now();
    const ms = Math.min(cap, Math.max(0, at - since));
    since = at;
    if (ms > 0) { add(ms, courseId, at, kind); save(); }
  };
  const onVis = () => { if (document.visibilityState === 'hidden') book(); else since = now(); };
  document.addEventListener('visibilitychange', onVis);
  return {
    book,
    pause() { book(); paused = true; },
    resume() { paused = false; since = now(); },
    stop() { book(); stopped = true; document.removeEventListener('visibilitychange', onVis); },
    setKind(k) { kind = k; },
  };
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

// ── #/listen-play: one text heard (or read) from the listen screen, or everything in a row ─────────
function playView({ id = '', read = '', all = '' } = {}) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  L.syncCards(course, cs);
  // (a full screen's body scrolls under its footer: it is a named tab stop, as in a session with the answer up)
  const body = h('div.s-body', { tabIndex: 0, role: 'region', 'aria-label': t(String(TITLE)) });
  const foot = h('div.s-foot');
  const root = h('div.session.ls-play',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('listen') }, icon('x'))),
    body, foot);
  if (all === '1') return playAll(root, body, foot, course, cs);
  const src = L.sourceById(course, id);
  if (!src || !L.isOpen(course, cs, src)) { queueMicrotask(() => location.replace('#/listen')); return root; }
  // A story not heard yet is met the first time as a story (questions, roles, its lines released).
  if (src.kind === 'story' && !L.heard(cs, src)) { queueMicrotask(() => location.replace('#/story?unit=' + src.id)); return root; }
  const kind = read === '1' ? 'read' : src.kind === 'text' && !L.heard(cs, src) ? 'text' : 'listen';
  const keys = enterKey();
  // Capped as the same step is in a session: time left idle on the screen is not listening.
  const time = clock(course.id, course.script ? 'reading' : 'listen', L.stepFor(course, cs, src).maxMs);
  // Heard again before it is due: not a review (relisten) — whether it was due when the player opened.
  const due = dueNow(cs, src.id);
  const ctl = runListen({
    src, course, cs, body, foot, audio: () => state.settings.audio, setEnter: keys.set, kind, retell: true, due,
    onRead: () => time.setKind('reading'),
    onDone: ({ xp = 0, retell = false } = {}) => {
      time.book();
      if (xp) cs.xp = (cs.xp || 0) + xp;
      save();
      // The retelling takes this player's place in the history: when it ends, Back leads to the listen screen.
      if (retell) location.replace('#/fluency-run?retell=' + encodeURIComponent(src.id));
      else leave('listen');
    },
  });
  root._cleanup = () => { keys.off(); ctl.stop(); time.stop(); };
  return root;
}

// Everything heard so far, one after another, audio only: the ones due soonest first. Nothing is rated (no
// questions, no evidence), so the time counts as extra listening (ROADMAP B14, of which this is the start):
// booked under its kind only (store.addKindTime), not as practice — it fills no daily goal, keeps no streak and
// does not lower the measured pace, and with it the new items of the next sessions (CODE-2). A pause books
// nothing; the clock stops at the end of the last text, not when the screen is left.
function playAll(root, body, foot, course, cs) {
  const list = L.openSources(course, cs).filter((s) => L.heard(cs, s))
    .sort((a, b) => (L.dueAt(cs, a.id) ?? Infinity) - (L.dueAt(cs, b.id) ?? Infinity));
  let time = null;
  let token = 0, at = 0, paused = false;
  const status = h('div.ls-now', { 'aria-live': 'polite' });
  const rowsBox = h('div.story-rows');
  const pauseBtn = h('button.icon-btn.big', { type: 'button' });
  const paint = () => {
    pauseBtn.replaceChildren(paused ? icon('play', 34) : pauseIcon(34));
    pauseBtn.setAttribute('aria-label', t(paused ? 'lsResume' : 'lsPause'));
  };
  async function run() {
    const mine = ++token;
    while (at < list.length && mine === token) {
      const src = list[at];
      status.replaceChildren(h('div.eyebrow', t('lsAllN', { i: at + 1, n: list.length })), h('h2', h('bdi', pick(src.title))), h('div.sub', kindLabel(course, src)));
      const rows = src.lines.map((l) => h('div.story-row', l.who ? h('span.story-who', l.who) : null, h('span.story-dots', '· · ·')));
      rowsBox.replaceChildren(...rows);
      const voice = castOf(src.lines, course);
      for (let i = 0; i < src.lines.length; i++) {
        rows.forEach((r, k) => r.classList.toggle('on', k === i));
        const ok = await speak(src.lines[i].t, course.lang, voice(src.lines[i].who));
        if (mine !== token) return;
        if (!ok && i === 0) { stopSpeaking(); toast(t('noSound')); paused = true; paint(); time.pause(); return; }
        await wait(350);
        if (mine !== token) return;
      }
      // (the last text heard: the clock stops here — the done screen left open is not listening)
      if (at === list.length - 1) time.stop();
      else time.book();
      await wait(1500);
      if (mine !== token) return;
      at++;
    }
    if (mine === token) {
      time.stop(); // (all heard, or the last one skipped: nothing more is listening)
      status.replaceChildren(h('h2', t('lsAllDone')));
      rowsBox.replaceChildren();
      foot.replaceChildren(h('button.btn.primary', { type: 'button', onclick: () => leave('listen') }, t('done')));
    }
  }
  pauseBtn.onclick = () => {
    paused = !paused;
    paint();
    if (paused) { token++; stopSpeaking(); time.pause(); } else { time.resume(); run(); }
  };
  // (skipped while paused: the clock starts again from now, the pause is not booked)
  const skip = h('button.btn.ghost', { type: 'button', onclick: () => { token++; stopSpeaking(); if (paused) time.resume(); else time.book(); at++; paused = false; paint(); run(); } }, t('lsSkip'));
  paint();
  if (!list.length || state.settings.audio === false || course.script) {
    body.append(h('div.card.story.ls-card', h('h2', t(String(TITLE))), h('p.hint', t(course.script ? 'lsAllRead' : list.length ? 'lsAllNoSound' : 'lsEmpty'))));
    foot.append(h('button.btn.primary', { type: 'button', onclick: () => leave('listen') }, t('continue')));
    return root;
  }
  time = clock(course.id, 'listen-extra', 240000, { add: addKindTime });
  body.append(h('div.card.story.ls-card.ls-all', status, h('div.row.center', pauseBtn), rowsBox, h('p.hint', t('lsAllHint'))));
  foot.append(skip);
  root._cleanup = () => { token++; stopSpeaking(); time.stop(); };
  run();
  return root;
}

// ── #/listen: every story and text that is open, with its coverage, when it was heard, Play / Read ──────
function listenView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  L.syncCards(course, cs);
  const now = Date.now();
  const open = L.openSources(course, cs);
  const locked = L.sources(course).length - open.length;
  const week = connectedMinutes(course, { days: 7, now });
  const anyHeard = open.some((s) => L.heard(cs, s));

  const item = (src) => {
    const isHeard = L.heard(cs, src);
    // (the button's name starts with the word it shows, then says which text it is for)
    const playWord = t(isHeard ? (course.script ? 'lsRead' : 'lsPlay') : 'lsStart');
    const pct = Math.floor(L.coverage(course, cs, src).share * 100);
    const last = L.lastHeard(cs, src.id);
    const ago = last ? daysBetween(last, now) : -1;
    const due = L.dueAt(cs, src.id);
    const heardTxt = ago < 0 ? t(course.script ? 'lsNotYetRead' : 'lsNotYet') : t(course.script ? 'lsLastRead' : 'lsLast', { when: agoDays(ago) });
    const dueTxt = due == null ? null : due <= now ? t(course.script ? 'lsDueNowRead' : 'lsDueNow') : t('lsDueIn', { when: inDays(Math.max(1, daysBetween(now, due))) });
    return h('li.ls-item' + (due != null && due <= now ? '.due' : ''),
      h('div.ls-head',
        h('div.ls-title', h('bdi', pick(src.title))),
        h('div.ls-kind', kindLabel(course, src))),
      h('div.ls-meta',
        h('span', t('lsKnown', { pct })),
        h('span', heardTxt)),
      dueTxt ? h('div.ls-due', dueTxt) : null,
      h('div.ls-btns',
        h('button.btn.ghost.small', {
          type: 'button',
          'aria-label': `${playWord}: ${pick(src.title)}`,
          // (a conversation not heard yet opens as a story does, and comes back here when it ends)
          onclick: () => go(src.kind === 'story' && !isHeard ? `story?unit=${src.id}&from=listen` : 'listen-play?id=' + src.id),
        }, icon(course.script ? 'eye' : 'play', 18), ' ', playWord),
        isHeard ? h('button.btn.ghost.small', {
          type: 'button',
          'aria-label': `${t('lsText')}: ${pick(src.title)}`,
          onclick: () => go('listen-play?read=1&id=' + src.id),
        }, icon('book', 18), ' ', t('lsText')) : null));
  };

  return h('div.page.ls-page',
    h('header.top', h('h1', t(String(TITLE))), h('div.sub', course.name[ui])),
    h('p.lead', t(course.script ? 'lsLeadRead' : 'lsLead')),
    h('div.ls-week', icon(course.script ? 'eye' : 'ear', 20), h('span', weekLine(course, week))),
    // Everything heard so far in a row; beside it, the hands-free walk (phrases heard and answered aloud, on the
    // way: js/views/walk.js), once something has been reviewed to play. Neither in the literacy course.
    anyHeard && !course.script ? h('button.btn.primary.ls-allbtn', { type: 'button', onclick: () => go('listen-play?all=1') }, icon('play', 20), ' ', t('lsPlayAll')) : null,
    // ("Or…" only when there is "Play all in a row" above it to be the other way)
    walkReady(course, cs) ? h('div.ls-walk',
      h('span.ls-walk-t', t(anyHeard && !course.script ? 'lsWalkLead' : 'lsWalkLeadOnly')),
      h('button.btn.ghost.small', { type: 'button', onclick: () => go('walk') }, icon('ear', 18), ' ', t('lsWalkGo'))) : null,
    open.length ? h('ul.ls-list', open.map(item)) : h('div.card.ls-empty', h('p', t(course.script ? 'lsEmptyRead' : 'lsEmpty'))),
    locked > 0 && open.length ? h('p.hint', locked === 1 ? t('lsLocked1') : t('lsLocked', { n: locked })) : null);
}

L.registerListening();
registerStep('listen', sessionStep);
registerStep('text', sessionStep);
// No tab of its own (five tabs fit a phone; six do not): the Course screen's header and a card on the Talk
// tab link here, and Progress from its listening line.
registerRoute('listen', listenView, { title: TITLE });
registerRoute('listen-play', playView, { bare: true, title: TITLE });
