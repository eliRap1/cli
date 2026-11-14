// The hands-free audio walk on screen (W2-H, ROADMAP B14): #/walk, a full screen without the tab bar.
// What is played, the pauses, the speed and what an answer may change are decided in js/walk.js; this file
// plays it — the voices, the waits, the microphone, three big buttons (repeat, pause, skip), the headset keys
// (Media Session API), the screen kept on (Screen Wake Lock API) — and books the time: extra listening apart
// from the daily practice (js/walk.js bookExtra), practice only for an answer that counted as a review.
//
// Home links here with walkDrill(course, cs): one tile, null where the walk is not offered (the literacy course).

import { h, icon, tl, toast, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime, logAttempt } from '../store.js';
import { COURSES } from '../courses.js';
import { registerRoute } from '../registry.js';
import { speak, stopSpeaking, hasVoice, onVoices, speakerVoice, canRecognize, recognize } from '../tts.js';
import { learner } from '../engine.js';
import { segmented } from './parts.js';
import { stepRegion } from './story.js';
import * as W from '../walk.js';

W.registerWalk();

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (o) => (o ? o[state.ui] || o.en : '');

// Glyphs the app's icon set has no use for elsewhere, drawn in its style (24px grid, 1.75 stroke). Media keys
// are not mirrored in a right-to-left interface: they follow the direction of time, not of the text.
const GLYPHS = {
  pause: '<rect x="6.5" y="5" width="3.5" height="14" rx="1"/><rect x="14" y="5" width="3.5" height="14" rx="1"/>',
  repeat: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5V9H9"/>',
  skip: '<path d="M6 5.5 15 12l-9 6.5z"/><path d="M18.5 5.5v13"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M10.5 21l2-6.5 2.5 2.5V21M8 11.5l2.5-3.5 3 1 2 3 2.5.5M12.5 8.5l-1.5 6"/>',
};
function glyph(name, size = 22) {
  const span = document.createElement('span');
  span.className = 'ico';
  span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[name]}</svg>`;
  return span;
}

// The screen's choices (length, microphone), kept globally: the same walk tomorrow. The microphone starts off:
// outdoors a recogniser mishears more and its beep interrupts the flow, and listening is what the walk is for;
// the switch says what turning it on changes.
const choices = () => W.choicesOf(state.ext);
function choose(patch) {
  state.ext[W.PKG] = { ...W.choicesOf(state.ext), ...patch };
  save();
}

// ── Home's tile (contract: js/views/home.js puts walkDrill(course, cs) in its grid of drills) ─────────
export function walkDrill(course, cs) {
  if (!W.walkOffered(course)) return null;
  const ready = W.walkReady(course, cs);
  return h('button.drill.wk-drill', { type: 'button', disabled: !ready, onclick: () => go('walk') },
    glyph('walk', 22), h('div.drill-k', t('wkHome')), h('div.sub', t(ready ? 'wkHomeSub' : 'drillEmpty')));
}

// ── Sound plumbing: a silent loop for the headset keys, the screen kept on ──────────────────────────────

// Headset and lock-screen keys reach a web page only while it plays media: speech synthesis does not count.
// One second of silence on a loop (an 8 kHz WAV built here: no file to fetch) keeps the media session.
function silentLoop() {
  if (!globalThis.navigator?.mediaSession || typeof Audio !== 'function' || typeof Blob !== 'function') return null;
  const n = 8000;
  const buf = new ArrayBuffer(44 + n);
  const v = new DataView(buf);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  let url = '';
  try { url = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })); } catch { return null; }
  const a = new Audio(url);
  a.loop = true;
  // (the system may pause it — the recogniser or a voice taking the audio for a moment — so it is started again
  // at every step while the walk plays; a pause from outside never pauses the walk itself: a call stops the
  // voice too, and a voice that does not start pauses the walk)
  return {
    play() { if (a.paused) a.play().catch(() => {}); },
    pause() { a.pause(); },
    stop() { a.pause(); a.removeAttribute('src'); try { URL.revokeObjectURL(url); } catch { /* gone */ } },
  };
}

// The screen kept on while the walk plays. A lock is let go by the browser whenever the page is hidden; it is
// asked for again when the page comes back. onState('on' | 'off' | 'lost' (hidden, asked again on return) |
// 'none' (no such API) | 'fail' (refused)).
function wakeLock(onState) {
  let lock = null, want = false;
  const ask = async () => {
    if (!globalThis.navigator?.wakeLock?.request) { onState('none'); return; }
    try {
      const l = await navigator.wakeLock.request('screen');
      if (!want) { l.release?.().catch?.(() => {}); return; }
      lock = l;
      onState('on');
      l.addEventListener?.('release', () => { if (lock === l) { lock = null; onState(want ? 'lost' : 'off'); } });
    } catch { onState('fail'); }
  };
  return {
    on() { want = true; if (!lock) ask(); },
    off() { want = false; const l = lock; lock = null; l?.release?.().catch?.(() => {}); onState('off'); },
    again() { if (want && !lock && document.visibilityState === 'visible') ask(); },
  };
}

// ── #/walk ───────────────────────────────────────────────────────────────────────────────────────────
function walkView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const body = h('div.s-body');
  const foot = h('div.s-foot');
  const fill = h('div.bar-fill');
  const bar = h('div.bar', { role: 'progressbar', 'aria-label': t('wkProgress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, fill);
  const speedTag = h('span.wk-speed');
  const root = h('div.session.wk',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('') }, icon('x')), bar, speedTag),
    body, foot);
  // (named by the screen's heading; a tab stop while it scrolls with nothing to tab to)
  const region = stepRegion(root, body, foot, t('wkTitle'));
  // A new screen starts at its heading; the same screen drawn again (a choice changed, the voices arrived) leaves
  // the scroll position and the focus to ready().
  const show = (kids, footKids = [], keep = false) => {
    body.replaceChildren(...[kids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    if (keep) return;
    body.scrollTop = 0;
    const head = body.querySelector('h1, h2');
    if (head) {
      head.tabIndex = -1;
      if (body.isConnected) head.focus({ preventScroll: true });
      else requestAnimationFrame(() => { if (head.isConnected && !body.contains(document.activeElement)) head.focus({ preventScroll: true }); });
    }
  };
  const setBar = (k, n) => {
    const pct = n ? Math.round((100 * k) / n) : 0;
    fill.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', String(pct));
  };

  if (!W.walkOffered(course)) {
    show([h('h1', t('wkTitle')), h('div.card.wk-card', h('p', t('wkNotOffered')))],
      h('button.btn.primary', { type: 'button', onclick: () => leave('') }, t('back')));
    return root;
  }

  const me = learner();
  const now0 = Date.now();
  const box = W.walkBox(cs);
  const speed = W.walkSpeed(box, now0);
  // (a speed is written left to right, also in a Hebrew line: "1.05×")
  const speedText = `${+speed.toFixed(2)}×`;
  const speedNode = () => h('bdi', { dir: 'ltr' }, speedText);
  speedTag.replaceChildren(speedNode());
  speedTag.setAttribute('aria-label', t('wkSpeedIs', { x: speedText }));
  const chosen = state.settings.voices[course.id] || '';
  const base = state.settings.rate || 1;

  // ── the plan, before it starts ──────────────────────────────────────────────
  let phase = 'ready';
  let list = null;
  const voiceOf = () => W.promptVoice(ui, (lang) => hasVoice(lang));
  const micWanted = () => canRecognize && choices().mic;
  const plan = () => W.buildPlaylist(course, cs, {
    now: Date.now(), minutes: choices().min, ui, prompt: voiceOf(), me, speed, rate: base, mic: micWanted(), last: box.story || '',
  });
  const countLine = (n, key) => (n === 1 ? t(key + '1') : t(key, { n }));

  // Where the focus is on the plan, as a way to find the same place once the plan is drawn again: its heading, a
  // toggle (by its group and its place in it), Start. null: anywhere else (the step's container, the top bar),
  // which a redraw does not take away.
  const focusSpot = () => {
    const a = document.activeElement;
    if (!a || a === body || !(body.contains(a) || foot.contains(a))) return null;
    if (a.matches('h1')) return () => body.querySelector('h1');
    if (a.matches('.wk-start')) return () => foot.querySelector('.wk-start');
    const seg = a.closest('.seg[aria-labelledby]');
    if (!seg) return null;
    const g = seg.getAttribute('aria-labelledby'), k = [...seg.children].indexOf(a);
    return () => body.querySelector(`.seg[aria-labelledby="${g}"]`)?.children[k] || null;
  };

  // keep: the same plan drawn again, at the same scroll position. After a choice (group: the id that names its
  // toggles), the focus goes to the toggle now pressed, also when a tap did not move it there (Safari, VoiceOver);
  // when the voices arrive, it stays where it was.
  function ready(keep = false, group = null) {
    const back = !keep ? null
      : group ? () => body.querySelector(`.seg[aria-labelledby="${group}"] [aria-pressed="true"]`)
        : focusSpot();
    const top = body.scrollTop;
    phase = 'ready';
    setBar(0, 1);
    list = plan();
    const c = list.counts;
    const pv = voiceOf();
    const silent = hasVoice(course.lang) === false;
    const story = list.entries.find((e) => e.kind === 'story');
    const rows = [
      c.prod ? h('li', icon('mic', 20), h('span', countLine(c.prod, 'wkPlanProd'))) : null,
      c.comp ? h('li', icon('ear', 20), h('span', countLine(c.comp, 'wkPlanComp'))) : null,
      c.qa ? h('li', icon('chat', 20), h('span', countLine(c.qa, 'wkPlanQa'))) : null,
      story ? h('li', icon('book', 20), h('span', t('wkPlanStory'), ' ', h('bdi', pick(story.title)))) : null,
    ].filter(Boolean);
    const mins = W.playlistMinutes(list);
    const planCard = list.entries.length ? h('section.card.wk-card.wk-plan',
      h('ul.wk-rows', rows),
      h('p.wk-len', icon('clock', 18), h('span', mins === 1 ? t('wkPlanLen1') : t('wkPlanLen', { n: mins }), ' · ', t('wkSpeed'), ' ', speedNode())),
      list.due ? h('p.hint', countLine(list.due, 'wkPlanDue')) : h('p.hint', t('wkPlanNoDue')),
      // (shorter than asked for: everything known is in it — said, not padded with repeats)
      list.ms < 0.8 * choices().min * 60000 ? h('p.hint', t('wkPlanShort')) : null,
      h('p.hint', t('wkSpeedRule')))
      : h('section.card.wk-card', h('p', t('wkEmpty')));
    const lengths = segmented(W.MINUTES.map((m) => [m, t('wkMinN', { n: m })]), choices().min, (v) => { choose({ min: v }); ready(true, 'wk-len'); }, '.wide');
    lengths.setAttribute('aria-labelledby', 'wk-len');
    let micPart;
    if (canRecognize) {
      const seg = segmented([[true, t('on')], [false, t('off')]], choices().mic, (v) => { choose({ mic: v }); ready(true, 'wk-mic'); }, '.wide');
      seg.setAttribute('aria-labelledby', 'wk-mic');
      micPart = [h('h2.ch', { id: 'wk-mic' }, t('wkMic')), seg, h('p.hint', t(choices().mic ? 'wkMicOnSub' : 'wkMicOffSub'))];
    } else micPart = [h('h2.ch', { id: 'wk-mic' }, t('wkMic')), h('p.hint', t('wkNoRec'))];
    const notes = [
      silent ? h('section.card.warn', h('p', t('wkNoVoice', { lang: course.name[ui] }))) : null,
      !silent && pv.fallback && pv.lang ? h('section.card.callout.accent.wk-note', icon('info'), h('div', t('wkNoHebrew'))) : null,
      !silent && !pv.lang ? h('section.card.callout.accent.wk-note', icon('info'), h('div', t('wkNoPromptVoice'))) : null,
    ];
    show([
      h('h1', t('wkTitle')),
      h('p.lead.wk-lead', t('wkLead')),
      ...notes,
      planCard,
      h('section.card.wk-card', h('h2.ch', { id: 'wk-len' }, t('wkLength')), lengths, ...micPart),
      h('section.card.wk-card.wk-tips',
        h('p', icon('lock', 18), h('span', t('wkIos'))),
        h('p', glyph('skip', 18), h('span', t('wkKeys')))),
    ], h('button.btn.primary.wk-start', { type: 'button', disabled: silent || !list.entries.length, onclick: () => start() }, glyph('walk', 20), ' ', t('wkStart')), keep);
    if (keep) {
      body.scrollTop = top;
      const el = back?.();
      if (el) {
        if (el.matches('h1')) el.tabIndex = -1;
        el.focus({ preventScroll: true });
      }
    }
  }

  // ── playing ─────────────────────────────────────────────────────────────────
  let at = 0, token = 0, playing = false, rec = null;
  let micOn = false;
  // The entry being played (or just finished, in the gap before the next): when it (re)started, for booking
  // its time, what its answer changed, and whether it played to its end.
  let cur = null;
  let run = null;
  let silence = null;
  let awakeNote = 'off';
  const lock = wakeLock((s) => { awakeNote = s; paintNotes(); });

  const now = () => Date.now();
  const entry = () => list?.entries[at] || null;

  // Screen parts while playing.
  const eyebrow = h('div.eyebrow');
  const heading = h('h2.wk-kind');
  const meaningBox = h('div.meaning.big.wk-meaning');
  const targetBox = h('div.big-tl.wk-target');
  const status = h('div.wk-status', { 'aria-live': 'polite' });
  const rowsBox = h('div.story-rows.wk-lines');
  const playBtn = h('button.icon-btn.big.wk-play', { type: 'button' });
  const repeatBtn = h('button.icon-btn.wk-btn', { type: 'button', 'aria-label': t('wkRepeat') }, glyph('repeat', 26));
  const skipBtn = h('button.icon-btn.wk-btn', { type: 'button', 'aria-label': t('wkSkip') }, glyph('skip', 26));
  const notesBox = h('div.wk-live');
  const nowCard = h('section.card.wk-card.wk-now', eyebrow, heading, meaningBox, targetBox, rowsBox, status);
  const controls = h('div.wk-controls',
    // (the words under the buttons repeat their names: hidden from a screen reader, which reads the buttons)
    h('div.wk-ctl', repeatBtn, h('span', { 'aria-hidden': 'true' }, t('wkRepeat'))),
    h('div.wk-ctl', playBtn, h('span.wk-play-k', { 'aria-hidden': 'true' })),
    h('div.wk-ctl', skipBtn, h('span', { 'aria-hidden': 'true' }, t('wkSkip'))));

  function paintControls() {
    playBtn.replaceChildren(playing ? glyph('pause', 36) : icon('play', 36));
    playBtn.setAttribute('aria-label', t(playing ? 'wkPause' : 'wkPlay'));
    controls.querySelector('.wk-play-k').textContent = t(playing ? 'wkPause' : 'wkPlay');
  }
  function paintNotes() {
    if (phase !== 'play') return;
    // (while the lock is being asked for, or asked again after the page was hidden, nothing is said about it)
    const awake = awakeNote === 'on' ? 'wkAwakeOn' : awakeNote === 'none' || awakeNote === 'fail' ? 'wkAwakeNo' : awakeNote === 'off' && !playing ? 'wkAwakeOff' : null;
    notesBox.replaceChildren(...[
      awake ? h('p', icon(awakeNote === 'on' ? 'eye' : 'info', 16), h('span', t(awake))) : null,
      h('p', icon(micOn ? 'mic' : 'micoff', 16), h('span', t(micOn ? 'wkMicLive' : 'wkMicOffLive')))].filter(Boolean));
  }
  const say = (text) => tl(text, course);
  const kindLabel = (e) => (e.kind === 'prod' ? t('wkKindProd', { lang: course.name[ui] }) : t({ comp: 'wkKindComp', qa: 'wkKindQa', story: 'wkKindStory' }[e.kind]));

  // What the screen shows at each moment of an entry: never the answer before its turn has passed.
  function paintStep(e, s) {
    const after = (steps) => steps.includes(s.step);
    if (e.kind === 'story') {
      [...rowsBox.children].forEach((r, k) => r.classList.toggle('on', k === s.line));
      return;
    }
    // (the status line is set at the start of a turn and left alone after it: a verdict stays until the next entry)
    const line = (text) => { status.className = 'wk-status'; status.textContent = text; };
    // (once the turn is over, "your turn" goes; a verdict on the answer stays)
    const turnOver = () => { if (status.className === 'wk-status') line(''); };
    if (e.kind === 'prod') {
      meaningBox.textContent = e.meaning;
      targetBox.replaceChildren(after(['model', 'gap', 'again']) ? say(e.target) : '');
      if (s.step === 'answer') line(t(micOn && !run.graded.has(e.cid) ? 'listening' : 'wkYourTurn'));
      else if (s.step === 'model') turnOver();
    } else if (e.kind === 'comp') {
      targetBox.replaceChildren(after(['meaning']) ? say(e.target) : h('span.story-dots', '· · ·'));
      meaningBox.textContent = after(['meaning']) ? e.meaning : '';
      if (s.step === 'gap') line(t('wkThink'));
      else if (s.step === 'meaning') line('');
    } else if (e.kind === 'qa') {
      targetBox.replaceChildren(after(['model']) ? say(e.target) : h('span.story-dots', '· · ·'));
      meaningBox.replaceChildren(after(['model']) ? h('span.wk-model', h('span.wk-model-k', t('wkModel')), ' ', say(e.model)) : '');
      if (s.step === 'question') line(t('wkListenQ'));
      else if (s.step === 'answer') line(t(micOn && !run.graded.has(e.cid) ? 'listening' : 'wkYourAnswer'));
      else if (s.step === 'model') turnOver();
    }
  }
  function paintEntry(e) {
    setBar(at, list.entries.length);
    eyebrow.textContent = t('wkOf', { i: at + 1, n: list.entries.length });
    heading.textContent = e.kind === 'story' ? `${kindLabel(e)}: ` : kindLabel(e);
    if (e.kind === 'story') heading.append(h('bdi', pick(e.title)));
    meaningBox.replaceChildren();
    targetBox.replaceChildren();
    status.replaceChildren();
    status.className = 'wk-status';
    rowsBox.replaceChildren(...(e.kind === 'story' ? e.src.lines.map((l) => h('div.story-row', l.who ? h('span.story-who', l.who) : null, h('span.story-dots', '· · ·'))) : []));
    rowsBox.hidden = e.kind !== 'story';
    meaningBox.hidden = targetBox.hidden = e.kind === 'story';
    media('playing', e);
  }
  // A recognised answer, on screen: right; wrong (with what was heard, and while it waits for the end of its
  // entry, "My answer was right"); a second try; or not checked (nothing, noise, or only part of an answer).
  function paintVerdict(v, res, e, waiting = false) {
    status.className = 'wk-status ' + (!v.graded ? 'open' : v.ok ? 'ok' : 'bad');
    const heard = v.heard ? h('bdi.wk-heard', tl(v.heard, course)) : null;
    const line = v.retry ? t('wkOnceMore') : !v.heard ? t('wkHeardNothing') : !v.graded ? t(v.part ? 'wkHeardPart' : 'wkHeardOpen')
      : v.self ? t('wkOverruled') : v.ok ? t('wkRight') : t('wkHeardWrong');
    // (waiting: a wrong verdict of a due card, its review when the entry ends)
    const counted = !v.graded ? null : waiting || res?.rescheduled ? t('wkCounted') : t('wkNotDue');
    const undo = waiting ? h('button.btn.link.wk-overrule', { type: 'button', onclick: () => overrule(e) }, t('wasRight')) : null;
    status.replaceChildren(...[h('span', line), heard && !v.ok ? heard : null, counted ? h('span.wk-counted', counted) : null, undo].filter(Boolean));
  }
  const dueNow = (e) => { const c = cs.cards[e.cid]; return !!c && c.reps > 0 && c.due <= now(); };

  // Speaks one segment: the meanings in the interface's voice (or English), the language in the learner's
  // voice — a conversation's speakers each in their own — at the learner's rate times the segment's.
  function sayIt(e, s) {
    if (s.voice === 'prompt') {
      const pv = voiceOf();
      if (!pv.lang) return wait(W.GAP).then(() => true);
      return speak(s.say, pv.lang, { rate: 1 });
    }
    const rate = Math.round(base * (s.rate || 1) * 100) / 100;
    if (e.kind === 'story') return speak(s.say, course.lang, { rate, ...speakerVoice(course.lang, s.who || '', e.cast, { chosen }) });
    return speak(s.say, course.lang, { rate, voice: chosen });
  }

  // The learner's turn with the microphone on: the recogniser listens for the pause and a little more — longer
  // while words are still arriving (js/walk.js stopListening) — and its guesses are judged (judgeAnswer). A
  // recogniser that fails, or never finishes, is let go and the walk goes on without it, keeping the learner's
  // pause all the same. Returns the verdict, or null. again: the second try.
  async function listenAnswer(e, s, mine, again = false) {
    const started = now();
    const rest = () => wait(Math.max(0, s.pause - (now() - started)));
    if (again) { status.className = 'wk-status'; status.textContent = t('listening'); }
    let heardAt = 0;
    let handle;
    try {
      handle = recognize(course.lang, (interim) => {
        heardAt = now();
        if (mine === token) status.replaceChildren(h('span', t('listening')), ' ', h('bdi.wk-heard', tl(interim, course)));
      });
    } catch { micGone('wkMicFailed'); await rest(); return null; }
    rec = handle;
    const out = await new Promise((resolve) => {
      let tick = 0, hang = 0;
      const end = (o) => { clearTimeout(tick); clearTimeout(hang); resolve(o); };
      const check = () => {
        const t1 = now();
        if (W.stopListening({ elapsed: t1 - started, sinceSound: heardAt ? t1 - heardAt : Infinity, pause: s.pause })) handle.stop();
        else tick = setTimeout(check, 250);
      };
      tick = setTimeout(check, s.pause + W.MIC_EXTRA);
      hang = setTimeout(() => { handle.stop(); end({ hung: true }); }, W.listenLimit(s.pause));
      handle.promise.then((guesses) => end({ guesses }), (err) => end({ err }));
    });
    if (rec === handle) rec = null;
    if (mine !== token) return null;
    if (!out.guesses) {
      micGone(out.hung ? 'wkMicHung' : ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(out.err?.message) ? 'wkMicRefused' : 'wkMicFailed');
      await rest();
      return null;
    }
    const v = W.judgeAnswer(e, out.guesses, course, { again });
    // (nothing heard: the recogniser gave up early — the learner still gets the whole pause)
    if (!v.heard) await rest();
    if (mine !== token) return null;
    if (v.graded) {
      run.graded.add(e.cid);
      run.checked++;
      // Right: its review now. Wrong, of a due card: when its entry ends, so that a glance at the screen can still
      // overrule it. (Wrong, of a card not due: nothing to overrule — it changes nothing.)
      if (!v.ok && cur?.e === e && dueNow(e)) { cur.pending = { e, v, at: now() }; paintVerdict(v, null, e, true); return v; }
      paintVerdict(v, settle(e, v), e);
      return v;
    }
    paintVerdict(v, null, e);
    return v;
  }
  // What a graded answer changes (js/walk.js applyAnswer): the review of a due card, logged as in a session.
  function settle(e, v, at = now()) {
    const res = W.applyAnswer(cs, e, v, { mic: true, now: at });
    if (v.ok) run.right++;
    if (res.rescheduled) {
      if (cur?.e === e) cur.result = res;
      run.rescheduled++;
      logAttempt({ courseId: course.id, cardId: e.cid, ex: res.ex, skills: res.skills, correct: v.ok, rating: res.rating, review: true, now: at });
      save();
    }
    return res;
  }
  // A wrong verdict stands once its entry ends (or is left): settled then.
  function settlePending() {
    const p = cur?.pending;
    if (!p) return;
    cur.pending = null;
    paintVerdict(p.v, settle(p.e, p.v, p.at), p.e);
  }
  // "My answer was right" (as in a session): remembered, with an effort — rating 2.
  function overrule(e) {
    const p = cur?.pending;
    if (!p || p.e !== e) return;
    cur.pending = null;
    const v = { ...p.v, ok: true, rating: 2, self: true };
    paintVerdict(v, settle(e, v, p.at), e);
  }
  // The recogniser cannot be used (refused, or it needs a connection here): the walk goes on without it.
  function micGone(key) {
    micOn = false;
    toast(t(key));
    paintNotes();
  }

  // Plays one entry from its start. 'done', 'stopped' (a pause, skip or repeat took over) or 'silent' (speech
  // did not start: no voice, or the screen locked and the phone stopped speaking).
  async function playEntry(e, mine) {
    for (let i = 0; i < e.segs.length; i++) {
      const s = e.segs[i];
      if (mine !== token) return 'stopped';
      silence?.play();
      paintStep(e, s);
      if (s.say) {
        const ok = await sayIt(e, s);
        if (mine !== token) return 'stopped';
        if (!ok) return 'silent';
      } else if (s.answer && micOn && !run.graded.has(e.cid)) {
        const v = await listenAnswer(e, s, mine);
        // A first answer that sounded wrong gets a second try, as in a session: the prompt again, then the pause.
        if (v?.retry && mine === token && micOn) {
          silence?.play();
          const ok = await sayIt(e, e.segs[i - 1]);
          if (mine !== token) return 'stopped';
          if (!ok) return 'silent';
          await listenAnswer(e, s, mine, true);
        }
      } else {
        await wait(s.pause);
      }
    }
    return mine === token ? 'done' : 'stopped';
  }

  // The current entry's time, booked by kind: practice when its answer counted as a review, otherwise extra
  // listening, kept apart from the daily practice (js/walk.js bookExtra: it does not fill the daily goal, keep
  // the streak or slow the session's pace). Capped (a phone left playing on a table is not hours of
  // listening), and never while paused. The walk counts for the speed rule as soon as enough of it was heard.
  function book() {
    settlePending();
    if (!cur?.since) return;
    const t1 = now();
    const ms = Math.min((cur.e.ms || 30000) * 2 + 15000, Math.max(0, t1 - cur.since));
    cur.since = 0;
    if (ms <= 0) return;
    const kind = W.timeKindOf(cur.result);
    if (kind) W.bookExtra(state.days, course.id, ms, t1);
    else addTime(ms, course.id, t1, null);
    run.ms += ms;
    if (kind) run.extra += ms; else run.practice += ms;
    if (!run.noted && run.ms >= W.MIN_WALK_MS) { run.noted = true; W.noteWalk(cs, run.ms, t1); }
    save();
  }

  async function playFrom() {
    const mine = ++token;
    playing = true;
    paintControls();
    paintNotes();
    lock.on();
    silence?.play();
    while (at < list.entries.length) {
      const e = list.entries[at];
      cur = { e, since: now(), result: null, done: false };
      paintEntry(e);
      const r = await playEntry(e, mine);
      if (mine !== token) return;
      if (r === 'silent') { pause(); status.className = 'wk-status bad'; status.textContent = t('wkSilent'); return; }
      run.played++;
      // (a conversation played to its end: the next walk plays another)
      if (e.kind === 'story') { W.noteStory(cs, e.id); save(); }
      // (from here a pause resumes with the next entry, and the gap is booked with this one)
      cur.done = true;
      at++;
      await wait(W.BETWEEN);
      if (mine !== token) return;
      book();
    }
    finish();
  }
  // Stops what is being said or heard; whatever was waiting finds itself outdated (token) and returns.
  function halt() {
    token++;
    stopSpeaking();
    const r = rec;
    rec = null;
    r?.stop();
  }
  function pause() {
    if (!playing) return;
    book();
    halt();
    playing = false;
    lock.off();
    silence?.pause();
    media('paused');
    paintControls();
  }
  const resume = () => { if (phase === 'play' && !playing) playFrom(); };
  const toggle = () => (playing ? pause() : resume());
  // Repeat: the entry on screen again from its start. Skip: the next one. Both play, also from a pause. (In the
  // gap after an entry, the one on screen is the one that just ended.)
  function repeat() {
    if (phase !== 'play') return;
    book();
    halt();
    if (cur?.done) { at = Math.max(0, at - 1); cur.done = false; }
    playFrom();
  }
  function skip() {
    if (phase !== 'play') return;
    book();
    halt();
    if (!cur?.done) at++;
    if (cur) cur.done = false;
    if (at >= list.entries.length) finish();
    else playFrom();
  }
  playBtn.onclick = toggle;
  repeatBtn.onclick = repeat;
  skipBtn.onclick = skip;

  // Headset and lock-screen keys: play / pause, next = skip, previous = repeat.
  const ACTIONS = { play: resume, pause, stop: pause, nexttrack: skip, previoustrack: repeat };
  function media(st, e = entry()) {
    const ms = globalThis.navigator?.mediaSession;
    if (!ms) return;
    try {
      if (st === 'none') {
        for (const a of Object.keys(ACTIONS)) { try { ms.setActionHandler(a, null); } catch { /* not supported */ } }
        ms.playbackState = 'none';
        ms.metadata = null;
        return;
      }
      for (const [a, fn] of Object.entries(ACTIONS)) { try { ms.setActionHandler(a, fn); } catch { /* not supported */ } }
      if (typeof MediaMetadata === 'function' && e) {
        ms.metadata = new MediaMetadata({ title: e.kind === 'story' ? pick(e.title) : kindLabel(e), artist: `${t('wkTitle')} · ${course.name[ui]}`, album: t('wkOf', { i: at + 1, n: list.entries.length }) });
      }
      ms.playbackState = st;
    } catch { /* an older browser: the buttons on screen still work */ }
  }

  function start() {
    list = plan();
    if (!list.entries.length) return;
    phase = 'play';
    at = 0;
    cur = null;
    micOn = micWanted();
    run = { ms: 0, extra: 0, practice: 0, played: 0, checked: 0, right: 0, rescheduled: 0, graded: new Set(), noted: false };
    silence ||= silentLoop();
    show([h('h1.wk-h1', t('wkTitle')), nowCard, controls, notesBox],
      h('button.btn.ghost', { type: 'button', onclick: () => finish() }, t('wkEnd')));
    playFrom();
  }

  function finish() {
    if (phase !== 'play') return;
    book();
    halt();
    playing = false;
    lock.off();
    silence?.pause();
    media('none');
    phase = 'done';
    setBar(1, 1);
    const min = Math.round(run.ms / 60000);
    const played = t('wkPlayedN', { k: run.played });
    const lines = [
      h('p.wk-sum', icon('clock', 18), h('span', (run.ms < 60000 ? t('wkDoneLess') : min === 1 ? t('wkDoneMin1') : t('wkDoneMin', { n: min })) + ' · ' + played)),
      run.rescheduled ? h('p', t('wkDoneChecked', { c: run.checked, r: run.rescheduled, ok: run.right }))
        : run.checked ? h('p', t('wkDoneCheckedNone', { c: run.checked })) : null,
      // (the time line: "the rest" beside reviews; after checked answers none of which was due, only the time)
      run.extra >= 1000 ? h('p.hint', t(run.rescheduled ? 'wkDoneExtraSome' : run.checked ? 'wkDoneExtraAll' : 'wkDoneNothing')) : null,
    ];
    show([h('h1', t('wkDone')), h('section.card.wk-card.wk-done', lines)],
      [h('button.btn.primary', { type: 'button', onclick: () => leave('') }, t('done')),
        h('button.btn.ghost', { type: 'button', onclick: () => ready() }, t('wkAgain'))]);
  }

  // Put away or closed mid-walk: the time so far is booked at once (and the walk counted, once enough was
  // heard) — a closed tab runs no cleanup. Back on screen while playing: the screen is asked to stay on again
  // (the browser let it go when hidden).
  const onHide = () => { if (phase === 'play' && cur) { book(); if (playing && !cur.since) cur.since = now(); } };
  const onVis = () => { if (document.visibilityState === 'visible') lock.again(); else onHide(); };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pagehide', onHide);
  // Voices often arrive a moment after the page: the plan is drawn again once they are known.
  const unVoices = onVoices(() => { if (phase === 'ready' && root.isConnected) ready(true); });

  root._cleanup = () => {
    if (phase === 'play') { book(); halt(); playing = false; lock.off(); }
    media('none');
    silence?.stop();
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pagehide', onHide);
    unVoices();
    region.stop();
  };
  ready();
  return root;
}

registerRoute('walk', walkView, { bare: true, title: 'wkTitle' });
