// A scene on screen (W1-T, ROADMAP B2): as a screen of its own (#/scene?id=…, from the Talk tab) and as the
// `scene` step of a daily session (the slot is planned in js/scenes.js). Both run runScene() below.
//
// The order of a turn is that of a real exchange: the other person speaks (heard, not shown — a voice other
// than the learner's own where the phone has one), the task says what to do, and the learner answers aloud
// or by typing. Asking for the line again is always allowed; two misses show a model to say once.

import { h, icon, tl, rich, toast, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime } from '../store.js';
import { COURSES } from '../courses.js';
import { registerStep, registerRoute } from '../registry.js';
import { speak, stopSpeaking, canRecognize, recognize, rotateVoice, castPool, voicesFor, regionOf, regionName } from '../tts.js';
import { checkSpoken, diffWords } from '../grade.js';
import { withName, learner } from '../engine.js';
import { recordButton } from '../record.js';
import { keyRow } from './parts.js';
import { stepRegion, stepFocus } from './story.js';
import * as S from '../scenes.js';

const pick = (o) => (o ? o[state.ui] || o.en : '');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// "tomorrow", "in 2 days" (Hebrew has a dual), "in 5 days".
export const inDays = (n) => (n <= 1 ? t('tkIn1') : n === 2 ? t('tkIn2') : t('tkInN', { n }));
export const MIC_GONE = ['not-allowed', 'service-not-allowed', 'audio-capture'];
// replaceChildren() with what is there: a null or false part is left out (the DOM would write it as "null").
export const put = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));
// An answer accepted with a slip, as the session's feedback shows it: the words written right, the letters
// that were off marked (French: a narrow no-break space before ? ! : ;).
export function marked(input, best, course) {
  const d = diffWords(input, best, course.lang, { strict: true });
  const space = (w) => (course.id === 'fr' && /^[?!:;»]/.test(w.w) ? '\u202F' : ' ');
  const word = (w) => (w.ok ? w.w : w.letters ? h('span.near', w.letters.map((x) => (x.ok ? x.t : h('mark.ch', x.t)))) : h('mark', w.w));
  return h('bdi.tl', { lang: course.lang, dir: 'ltr' }, d.target.flatMap((w, i) => [i && !w.glue ? space(w) : '', word(w)]));
}
const SLIP = { accent: 'almostAccent', typo: 'almostTypo', spelling: 'almostSpelling' };

// course, cs, scene: what to run. body / foot: where. audio(), mic(): whether sound and the microphone may
// be used now. setEnter(fn): Enter's action. onDone({ xp, rating }) when the learner leaves the summary.
// again(): offered on the summary (the Talk tab's screen). Returns { stop, mute }.
export function runScene({ course, cs, scene, body, foot, audio = () => true, mic = () => true, setEnter = () => {}, onDone, again = null }) {
  const ui = state.ui;
  const me = learner();
  const audioOn = () => (typeof audio === 'function' ? audio() : audio) !== false;
  const micOn = () => (typeof mic === 'function' ? mic() : mic) !== false;
  let st = S.startScene(scene);
  let token = 0, listening = null, micRefused = false, typing = false, bubble = null, ended = false, alive = true;
  // One voice for the other person, kept for the whole scene; another scene, or another run, gets the next
  // one. A voice of the course's own variety other than the learner's comes first (a Madrid café in a Spain
  // voice); with none, another variety's voice, labelled by where it is from (tts.js rotateVoice).
  const chosen = state.settings.voices[course.id] || '';
  const k = Math.max(0, S.scenesOf(course).findIndex((s) => s.id === scene.id)) + (cs.ext?.[S.PKG]?.meta?.[scene.id]?.n || 0);
  const same = castPool(voicesFor(course.lang), course.lang, chosen).slice(1);
  const voice = same.length ? { voice: same[k % same.length].name, region: '' } : rotateVoice(course.lang, { chosen, base: 1, turn: k });
  const away = voice.region && voice.region !== regionOf(course.lang) ? regionName(voice.region, ui) : '';
  const named = (text) => withName(text, course, me);

  const primary = (label, fn) => {
    const b = h('button.btn.primary', { type: 'button', onclick: () => fn() }, label);
    setEnter(() => { if (!b.disabled) fn(); });
    return b;
  };
  const log = h('div.sc-log', { role: 'log', 'aria-label': t('scTranscript') });
  const task = h('div.sc-task');
  const ans = h('div.sc-ans');
  const status = h('div.heard', { 'aria-live': 'polite' });

  // ── hearing the other person ──
  async function say(text, pace) {
    if (!audioOn()) return false;
    stopSpeaking();
    return speak(text, course.lang, { rate: state.settings.rate * pace, voice: voice.voice });
  }
  // Their line: a bubble with play / slower; the words only when they cannot be heard.
  function theirBubble(text) {
    const words = h('span.sc-words', { hidden: true }, tl(text, course));
    const show = () => { words.hidden = false; b.querySelector('.sc-hid')?.remove(); };
    const b = h('div.sc-bubble.them',
      h('div.sc-who', t('scThey'), away ? h('span.sc-from', ' · ', t('scVoiceFrom', { where: away })) : null),
      h('div.sc-line', h('span.sc-hid', t('scHidden')), words),
      h('div.sc-acts',
        h('button.btn.link.small', { type: 'button', onclick: () => play(text, 1) }, icon('play', 18), ' ', t('scAgain')),
        h('button.btn.link.small', { type: 'button', onclick: () => play(text, S.SLOW) }, t('scSlower'))));
    b._show = show;
    if (!audioOn()) show();
    log.append(b);
    b.scrollIntoView?.({ block: 'nearest' });
    return b;
  }
  async function play(text, pace) {
    const mine = ++token;
    listening?.stop();
    const ok = await say(text, pace);
    // No voice on this phone (or sound off): the line is shown instead of being lost.
    if (!ok && mine === token) bubble?._show();
  }
  function myBubble(text, cls = '', tag = '', extra = null) {
    const b = h('div.sc-bubble.me' + (cls ? '.' + cls : ''), h('div.sc-who', t('scYou'), tag ? h('span.sc-tag', ' · ', tag) : null), h('div.sc-line', h('bdi', tl(text, course))), extra);
    log.append(b);
    b.scrollIntoView?.({ block: 'nearest' });
  }

  // ── a turn ──
  function intro() {
    put(body, h('div.card.sc-card',
      h('div.eyebrow', t('scTitle')),
      h('h2', pick(scene.title)),
      h('p.sc-role', pick(scene.role)),
      h('p.hint', t('scHow')),
      !audioOn() ? h('p.hint', t('scHowNoSound')) : null,
      !(canRecognize && micOn()) ? h('p.hint', t('scHowType')) : null));
    put(foot, primary(t('scStart'), begin));
    stepFocus(body);
  }
  function begin() {
    body.replaceChildren(h('div.card.sc-card.sc-run', h('div.sc-head', h('span.sc-title', pick(scene.title))), log, task, ans, status));
    turn(true);
  }
  // fresh: a new turn (a new line from them); otherwise the same turn drawn again (typing ↔ speaking).
  function turn(fresh) {
    const tu = scene.turns[st.at];
    if (fresh) {
      const line = S.lineOf(scene, st);
      bubble = theirBubble(line);
      play(line, S.paceOf(scene, st));
      // While the line is said, the turn's answers are made ready (S.prepareTurn), so the answer is checked at once.
      const at = st.at;
      setTimeout(() => { if (!ended && st.at === at) S.prepareTurn(course, scene, at); }, 0);
    }
    const cue = h('div.sc-cue', { 'data-focus': '' }, pick(tu.task));
    task.replaceChildren(h('div.label', t('scYourTurn')), cue);
    status.className = 'heard';
    if (fresh) status.textContent = '';
    controls();
    // Each new turn starts at what to do (a turn answered by typing: at its answer box, which takes the focus).
    if (fresh && useMic()) stepFocus(body, cue);
  }
  const useMic = () => canRecognize && micOn() && !micRefused && !typing;
  function controls() {
    const swap = canRecognize && micOn() && !micRefused
      ? h('button.btn.link.small', { type: 'button', onclick: () => { typing = !typing; stopListen(); controls(); } }, t(typing ? 'scSpeakInstead' : 'scTypeInstead')) : null;
    const show = h('button.btn.ghost', { type: 'button', onclick: () => { stopListen(); st = S.giveUp(st); modelShown(); } }, t('scShowMe'));
    if (useMic()) {
      const btn = micButton((guesses) => answer(S.gradeTurn(course, scene, st.at, guesses)));
      put(ans, h('div.mic-wrap', btn, h('div.hint', t('tapSpeak'))), swap);
      put(foot, show);
      setEnter(null);
    } else {
      const input = h('input.answer', {
        type: 'text', lang: course.lang, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false,
        enterKeyHint: 'send', maxLength: 300, 'aria-label': t('scAnswerLabel'),
      });
      const check = () => {
        if (!input.value.trim()) { input.focus(); return; }
        const v = S.gradeTurn(course, scene, st.at, input.value, { typed: true });
        if (v.ok || v.repeat) input.value = '';
        answer(v);
        if (!st.done && st.phase === 'turn') input.focus();
      };
      put(ans, h('div.answer-wrap', input, keyRow(input, course, (sys) => { state.settings.sysKb = sys; save(); controls(); })), swap);
      put(foot, show, primary(t('check'), check));
      setTimeout(() => input.focus({ preventScroll: true }), 50);
    }
  }
  // The microphone: one tap to speak; onHeard(guesses) when something was heard.
  function micButton(onHeard) {
    const btn = h('button.mic', { type: 'button', 'aria-label': t('tapSpeak') }, icon('mic', 40));
    btn.onclick = () => {
      if (listening) { listening.stop(); return; }
      token++;
      stopSpeaking();
      btn.classList.add('live');
      status.className = 'heard';
      status.textContent = t('listening');
      const rec = (listening = recognize(course.lang, (x) => { status.textContent = x; }));
      rec.promise.then((guesses) => {
        if (listening !== rec || ended) return;
        listening = null;
        btn.classList.remove('live');
        if (!guesses.length) { status.textContent = t('heardNothing'); return; }
        onHeard(guesses);
      }).catch((e) => {
        if (listening !== rec || ended) return;
        listening = null;
        btn.classList.remove('live');
        // No microphone (or offline recognition): the scene goes on by typing.
        if (MIC_GONE.includes(e.message)) { micRefused = true; toast(t('micRefused')); }
        else { typing = true; status.textContent = t(e.message === 'network' ? 'micNetwork' : 'micError'); }
        if (st.phase === 'model') modelShown(); else controls();
      });
    };
    return btn;
  }
  function stopListen() {
    const l = listening;
    listening = null;
    l?.stop();
  }

  // A verdict of gradeTurn.
  function answer(v) {
    const before = st;
    st = S.answerScene(scene, st, v);
    if (v.ok) {
      myBubble(v.heard, 'good', '', slipLine(v));
      status.textContent = '';
      return next();
    }
    if (v.empty) { status.textContent = t('heardNothing'); return; }
    if (v.repeat && st.repeats > before.repeats) {
      // Asking again is the right move: the line comes again, slowly, and nothing is counted.
      myBubble(v.heard);
      status.className = 'heard';
      status.textContent = t('scRepeated');
      play(S.lineOf(scene, st), S.paceOf(scene, st));
      return;
    }
    if (st.phase === 'model') return modelShown();
    status.className = 'heard retry';
    // A near miss (js/scenes.js gradeTurn: the turn's answer but for a French elision or one letter in a word): not
    // counted yet, as the session shows such an answer — "almost", why, and the answer written right with the
    // letters to put right marked; then once more (a typed answer stays in the box, to be put right).
    if (v.near && v.best) {
      put(status, h('div.sc-fix.sc-near',
        h('div.sc-fix-k', t('scAlmost')),
        v.why && pick(v.why) ? h('div.sc-fix-note', rich(pick(v.why), course)) : null,
        h('div.sc-fix-t', marked(v.heard, v.best, course))));
    } else {
      status.textContent = v.heard && !typingNow() ? t('scRetry', { heard: v.heard }) : t('scRetryTyped');
    }
    // (under the answer box and its letter keys: brought into view, so it is seen as well as announced)
    status.scrollIntoView?.({ block: 'nearest' });
  }
  const typingNow = () => !useMic();
  // Typed and taken with a slip (an accent, a typo, spelled as it sounds), or with a note from the grader
  // ("a warmer word for…"): said under the answer, with the words written right — the correction is the point.
  function slipLine(v) {
    const ui = state.ui;
    const key = SLIP[v.verdict];
    const note = v.note && (v.note[ui] || v.note.en);
    if (!key && !note) return null;
    return h('div.sc-fix',
      note ? h('div.sc-fix-note', rich(note, course)) : null,
      key && v.best ? h('div.sc-fix-k', t(key)) : null,
      key && v.best ? h('div.sc-fix-t', marked(v.heard, v.best, course)) : null);
  }

  // Two misses (or "Show me"): the model, heard, to be said once.
  function modelShown() {
    const tu = scene.turns[st.at];
    const model = named(tu.model);
    const hear = h('button.icon-btn', { type: 'button', 'aria-label': t('aPlay'), onclick: () => play(model, 1) }, icon('play', 20));
    task.replaceChildren(h('div.label', t('scYourTurn')), h('div.sc-cue', pick(tu.task)),
      h('div.sc-model', h('div.label', { 'data-focus': '' }, t('scModel')), h('div.row', h('bdi', tl(model, course, 'b')), hear)));
    status.className = 'heard';
    status.textContent = t('scSayModel');
    const done = (said = '') => {
      stopListen();
      st = S.modelSaid(scene, st, { group: S.modelGroup(course, scene, st.at), said });
      myBubble(model, 'shown', t('scModelTag'));
      next();
    };
    if (canRecognize && micOn() && !micRefused) {
      const btn = micButton((guesses) => {
        if (checkSpoken(guesses, [model, tu.model], course.lang, course.lexicon, { ownName: true }).ok) { done(guesses[0]); return; }
        status.className = 'heard retry';
        status.textContent = t('heardRetry', { heard: guesses[0] });
      });
      put(ans, h('div.mic-wrap', btn, h('div.hint', t('tapSpeak'))));
    } else {
      put(ans);
    }
    put(foot, primary(t('scSaidIt'), () => done('')));
    stepFocus(body, task.querySelector('[data-focus]'));
    play(model, 1);
  }

  async function next() {
    if (st.done) return finish();
    put(task);
    put(ans);
    put(foot);
    // (a breath between their turn and the next line; nothing more once the scene was left)
    await wait(450);
    if (alive && !ended) turn(true);
  }

  // ── the summary ──
  function finish() {
    if (ended) return;
    ended = true;
    halt();
    const o = S.outcome(st);
    const res = S.finishScene(cs, scene, st, Date.now());
    save();
    const days = Math.max(1, Math.round((res.card.due - Date.now()) / 86400000));
    const rows = [];
    for (const r of st.log) {
      const line = S.lineOf(scene, st, r.at);
      rows.push(h('div.story-row.text', h('span.story-who', t('scThey')), h('span.story-text', h('bdi', tl(line, course))),
        h('button.icon-btn', { type: 'button', 'aria-label': t('aPlay'), onclick: () => say(line, 1) }, icon('play', 18))));
      const mine = r.model ? named(scene.turns[r.at].model) : r.said;
      // record-and-compare (W1-S) on a model the learner was shown: it is the line to own next time — on a
      // line of its own under the sentence, so the sentence keeps its width
      const rec = r.model ? recordButton({ text: mine, lang: course.lang, rate: state.settings.rate }) : null;
      rows.push(h('div.story-row.text.mine' + (r.model ? '.bad' : '.good') + (rec ? '.sc-has-rec' : ''), h('span.story-who', t('scYou')),
        h('span.story-text', h('bdi', tl(mine, course)), r.model ? h('span.sub', t('scModelTag')) : null,
          r.fix ? h('span.sub.sc-fixed', t('scWritten'), ' ', h('bdi', tl(r.fix, course))) : null),
        rec ? h('div.sc-rec', rec) : null));
    }
    body.replaceChildren(h('div.card.sc-card.sc-sum',
      h('div.eyebrow', pick(scene.title)),
      h('h2', { 'data-focus': '' }, t('scDone')),
      h('p.sc-out', o.models === 0 ? t('scAll') : o.models === 1 ? t('scOne') : t('scSome', { n: o.models })),
      h('p.hint', t('scNext', { when: inDays(days) })),
      h('details.sc-said', h('summary', t('scTranscript')), h('div.story-rows', rows))));
    const xp = S.sceneXp(st);
    put(foot,
      again ? h('button.btn.ghost', { type: 'button', onclick: () => again() }, t('scRunAgain')) : null,
      primary(t('continue'), () => onDone?.({ xp, rating: res.rating })));
    stepFocus(body);
  }

  function halt() {
    token++;
    stopListen();
    stopSpeaking();
  }
  // Left (the screen closed, the session moved on): nothing more is said or heard.
  function stop() {
    alive = false;
    halt();
  }
  // Sound switched off mid-scene: the line on screen is shown as text.
  function mute() {
    halt();
    bubble?._show();
  }

  intro();
  return { stop, mute, state: () => st };
}

// ── the session step ──
function sessionStep(ctx) {
  const scene = S.sceneById(ctx.course, ctx.step.id);
  if (!scene || !S.sceneOpen(ctx.course, ctx.cs, scene)) { queueMicrotask(() => ctx.done({})); return null; }
  return runScene({
    course: ctx.course, cs: ctx.cs, scene, body: ctx.body, foot: ctx.foot,
    audio: ctx.audio, mic: ctx.mic, setEnter: ctx.setEnter,
    onDone: ({ xp }) => ctx.done({ xp }),
  });
}

// ── the screen (#/scene?id=…) ──
function sceneScreen({ id = '' } = {}) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const scene = S.sceneById(course, id);
  const body = h('div.s-body');
  const foot = h('div.s-foot');
  const root = h('div.session.sc-screen',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('talk') }, icon('x')),
      h('h1.sc-top-title', scene ? pick(scene.title) : t('scTitle'))),
    body, foot);
  const region = stepRegion(root, body, foot, t('scTitle'));
  // Open once its units are learned — also when the address is typed by hand.
  if (!scene || !S.sceneOpen(course, cs, scene)) { toast(t('scMissing')); go('talk'); return root; }
  let enter = null;
  const onKey = (e) => {
    if (e.key !== 'Enter' || !enter || e.repeat) return;
    // (a focused button or link keeps its own Enter; in the answer box, Enter checks the answer)
    if (e.target.closest && e.target.closest('button, a, select, summary')) return;
    e.preventDefault();
    enter();
  };
  document.addEventListener('keydown', onKey);
  // Time in a scene is open speaking (ROADMAP B19), capped like a session step.
  let since = Date.now();
  const book = () => { const now = Date.now(); addTime(Math.min(S.SCENE_MAX_MS, Math.max(0, now - since)), course.id, now, 'speak-open'); since = now; save(); };
  let ctl = null;
  const run = () => {
    ctl?.stop();
    ctl = runScene({
      course, cs, scene, body, foot,
      audio: () => state.settings.audio !== false, mic: () => state.settings.mic !== false,
      setEnter: (fn) => { enter = fn; },
      onDone: () => { book(); leave('talk'); },
      again: () => { book(); run(); },
    });
  };
  run();
  root._cleanup = () => { document.removeEventListener('keydown', onKey); ctl?.stop(); region.stop(); book(); };
  return root;
}

S.registerScenes();
registerStep('scene', sessionStep);
registerRoute('scene', sceneScreen, { bare: true, title: 'scTitle' });
