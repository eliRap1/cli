// Quick-fire and the 3-round retell on screen (W2-F, ROADMAP B15): the `quick` and `retell` steps of a daily
// session (planned by js/fluency.js, at most once a week each), the Fluency screen (#/fluency: both on demand,
// with the weekly trend), a round run from it (#/fluency-run?run=quick, #/fluency-run?retell=<story id>), the
// trend card for Progress (fluencyCard) and the Talk tab's card (fluencyTalkCard).
//
// Quick-fire: a cue (a question heard, or a meaning shown and said in the learner's language), then the
// microphone opens by itself and the clock starts; it stops when the phone hears the learner begin (F.startOf:
// the start of speech the recogniser reports, or its first word — approximate). Right within 3 s is good,
// right but slower is hard, never wrong. Rated through the engine's own Session.answer — the session's when it
// is a step, else a session of these cards alone — so FSRS, points, the attempt log and cs.ext.lat all follow
// the usual path. Without a recogniser (or with the microphone off) the learner says it aloud, taps as they
// start, and checks themselves.
//
// Retell: three rounds of 60, 45 and 30 s with continuous recognition; the transcript grows on screen with the
// story's phrases marked; after each round, words a minute, pauses over a second and phrases used. Then a
// recording of the last version against the voice (js/record.js, where recording is possible), up to three
// corrections with a key (js/ai.js), and a self-rating. Nothing here is a pronunciation score.

import { h, icon, tl, toast, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime, logAttempt } from '../store.js';
import { COURSES } from '../courses.js';
import { registerStep, registerRoute } from '../registry.js';
import { speak, stopSpeaking, canRecognize, hasVoice, speakerVoice } from '../tts.js';
import { Session, exSkills, learner, promptOf, meaningWithName, withName, addOwnItem } from '../engine.js';
import { checkSpoken, allKnown, nearMiss } from '../grade.js';
import { DAY, dayStart } from '../srs.js';
import { recordButton } from '../record.js';
import { aiReady, sayCorrections, aiProblem } from '../ai.js';
import { chunkMarks } from '../scenes.js';
import { sourceById, timesHeard, lastHeard } from '../listen.js';
import * as F from '../fluency.js';
import { stepRegion } from './story.js';

F.registerFluency();

const pick = (o) => (o ? o[state.ui] || o.en : '');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const langName = (course) => course.name[state.ui] || course.name.en;
// Seconds to one decimal, in the interface's numbers ("2.4 s").
const secs = (ms) => t('flSec', { s: (Math.round(ms / 100) / 10).toLocaleString(state.ui, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) });
// (a time that cannot be a date shows nothing rather than stopping the screen: the sanitizer drops those. Not
// F.realTs: a date to come — when the daily plan offers it next — is a week ahead.)
const dateText = (ts) => (ts > 0 && Number.isFinite(new Date(ts).getTime()) ? new Intl.DateTimeFormat(state.ui, { day: 'numeric', month: 'short' }).format(new Date(ts)) : '');
// The learner's language, for a meaning said aloud (said only where the phone has a voice for it).
const uiLang = () => (state.ui === 'he' ? 'he-IL' : 'en-US');
const voiceOf = (course) => ({ rate: state.settings.rate, voice: state.settings.voices?.[course.id] || '' });
// A microphone that is not there or not allowed stays so for the rest of the screen.
const MIC_GONE = ['not-allowed', 'service-not-allowed', 'audio-capture'];
const micLine = (err) => t(MIC_GONE.includes(err) ? 'micRefused' : err === 'network' ? 'micNetwork' : 'micError');

const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition || null;
const join = (a, b) => [a, b].map((x) => String(x || '').trim()).filter(Boolean).join(' ');

// Puts a screen in place: body and foot, and moves the focus to its heading (or to what is marked
// data-focus), so a screen reader reads each new cue or result.
function show(body, foot, kids, footKids = []) {
  body.replaceChildren(...[kids].flat().filter(Boolean));
  foot.replaceChildren(...[footKids].flat().filter(Boolean));
  body.scrollTop = 0;
  const target = body.querySelector('[data-focus]') || body.querySelector('h2');
  if (target) requestAnimationFrame(() => { if (target.isConnected) { target.tabIndex = -1; target.focus({ preventScroll: true }); } });
}
const stat = (v, k) => h('div.fl-stat', h('div.fl-stat-v', v), h('div.fl-stat-k', k));
// "Not now" on a step's intro (somewhere the learner cannot talk): the step is passed over, and the daily plan
// does not offer it again that day. Only in a session: on its own screen the X does the same.
const notNow = (onSkip, stop) => (onSkip ? h('button.btn.link.fl-skip', { type: 'button', onclick: () => { stop(); onSkip(); } }, t('flNotNow')) : null);

// One spoken answer, as tts.js recognize() (the guesses, best first), with the times quick-fire needs to tell
// when the learner started (F.startOf): `times` holds when speech started, the first word was written down and
// the final result came. null without a recogniser.
function listenOnce(lang, onInterim) {
  if (!Rec) return null;
  const times = { speech: null, word: null, final: null };
  let rec, finished = false;
  const promise = new Promise((resolve, reject) => {
    rec = new Rec();
    rec.lang = lang;
    rec.interimResults = true;
    rec.maxAlternatives = 4;
    const guesses = [];
    rec.onspeechstart = () => { times.speech ??= Date.now(); };
    rec.onresult = (e) => {
      const res = e.results[e.results.length - 1];
      if (res.isFinal) { times.final ??= Date.now(); for (let i = 0; i < res.length; i++) guesses.push(res[i].transcript); }
      else { times.word ??= Date.now(); onInterim?.(res[0].transcript); }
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
  return { promise, times, stop: () => { try { rec.stop(); } catch { /* already stopped */ } } };
}

// ── Quick-fire ───────────────────────────────────────────────────────────────
// session: the session this is a step of (its answer() rates the cards; its queue is not asked again here).
// onDone({ n, ok }) when the learner leaves the summary (n = 0: nothing was answered). Returns { stop, mute }.
// onSkip: in a session, "Not now" on the intro calls it (nothing is asked, nothing is logged).
export function runQuick({ course, cs, body, foot, setEnter, audio = () => true, mic = () => true, session = null, onDone, onSkip = null }) {
  const ui = state.ui;
  const me = learner();
  const skip = new Set();
  if (session) {
    for (const s of session.queue || []) if (s.cid) skip.add(s.cid);
    for (const id of session.graded || []) skip.add(id);
  }
  const cues = F.quickCues(course, cs, { me, now: Date.now(), skip, heard: audio() });
  // The engine's own rating path: this session's, or a session of these cards alone ("Practise these").
  const rater = session || new Session({
    course, cs, mode: 'custom', ids: cues.map((c) => c.cid), minutes: 2, me, retention: state.settings.retention,
    tog: { audio: audio(), mic: mic() },
    onLog: ({ step, correct, rating, review, now }) => logAttempt({ courseId: course.id, cardId: step.cid, ex: step.ex, skills: exSkills(step.ex, course), correct, rating, review, now }),
  });
  let token = 0, at = 0, startedAt = 0, over = false, listening = null, ticker = 0, micGone = false;
  const results = [];
  const useMic = () => canRecognize && mic() && !micGone;
  const bar = h('div.fl-bar', { 'aria-hidden': 'true' }, h('span'));

  const stopAll = () => {
    flush();
    token++;
    clearInterval(ticker);
    const l = listening;
    listening = null;
    l?.stop();
    stopSpeaking();
  };

  // A model answer of a cue, as shown and heard: the sentence, or for a question its first met answer.
  const targetsOf = (cue) => F.cueTargets(course, cs, cue);
  const shownText = (it) => withName(it.st || it.t, course, me, it);
  const answerRow = (cue) => {
    const { shown } = targetsOf(cue);
    const it = shown[0] || cue.item;
    // (what was asked above it: the question heard, or the meaning)
    return h('div.fl-answer',
      cue.kind === 'ask' ? h('div.fl-q', icon('ear', 16), h('bdi', tl(cue.item.t, course)))
        : h('div.fl-q', h('span', meaningWithName(promptOf(cue.item, ui, me), ui, me, cue.item))),
      h('div.fl-a', h('button.icon-btn', { type: 'button', 'aria-label': t('aPlay'), onclick: () => speak(withName(it.t, course, me, it), course.lang, voiceOf(course)) }, icon('play', 18)),
        h('bdi', tl(shownText(it), course, 'b'))));
  };

  function intro() {
    if (cues.length < F.QUICK_MIN) {
      show(body, foot, h('div.card.fl-card',
        h('div.eyebrow', t('flQuickEyebrow')), h('h2', t('flQuickTitle')),
        h('p', t('flQuickFew', { n: cues.length, min: F.QUICK_MIN }))),
      h('button.btn.primary', { type: 'button', onclick: () => finish() }, t('continue')));
      setEnter(() => finish());
      return;
    }
    const begin = () => { startedAt = Date.now(); ticker = setInterval(tick, 250); cue(0); };
    show(body, foot, h('div.card.fl-card.fl-intro',
      h('div.eyebrow', t('flQuickEyebrow')),
      h('h2', t('flQuickTitle')),
      h('p', t('flQuickHow', { lang: langName(course) })),
      h('ul.fl-points',
        h('li', icon('clock', 18), h('span', t('flQuickAim'))),
        h('li', icon('mic', 18), h('span', t(useMic() ? 'flQuickMic' : 'flQuickTap'))),
        h('li', icon('shield', 18), h('span', t('flQuickSolid', { n: cues.length }))))),
    [h('button.btn.primary', { type: 'button', onclick: begin }, t('flStart')), notNow(onSkip, () => { over = true; stopAll(); })]);
    setEnter(begin);
  }

  // The round's clock: the bar fills over the first minute; at a minute and a half the round stops, the cue
  // on screen unrated.
  function tick() {
    if (over || !startedAt) return;
    const el = Date.now() - startedAt;
    bar.firstChild.style.width = Math.min(100, (el / F.QUICK_MIN_MS) * 100) + '%';
    if (el >= F.QUICK_MAX_MS) summary();
  }

  function cue(i) {
    const mine = ++token;
    at = i;
    const c = cues[i];
    const prompt = c.kind === 'say' ? meaningWithName(promptOf(c.item, ui, me), ui, me, c.item) : '';
    const go1 = h('div.fl-go', { 'aria-live': 'polite' }, t('flReady'));
    const heard = h('div.heard.fl-heard', { 'aria-live': 'polite' });
    const label = h('div.label', { 'data-focus': '' }, t(c.kind === 'ask' ? 'flAsk' : 'flSay', { lang: langName(course) }));
    // (a heard question is shown in writing when the sound is off, or when no voice could say it)
    const written = h('div.big-tl', { hidden: audio() }, tl(c.item.t, course));
    const question = c.kind === 'ask'
      ? h('div.fl-ear', audio() ? icon('ear', 44) : null, written)
      : h('div.meaning.big', prompt);
    let readyAt = 0;
    const pass = h('button.btn.link', { type: 'button', onclick: () => { if (mine === token) { stopListen(); rate(c, { ok: false, ms: null, heard: '' }); } } }, t('flPass'));
    const tap = h('button.btn.primary.fl-tap', { type: 'button', disabled: true, onclick: () => tapped() }, icon('mic', 22), ' ', t('flTapStart'));
    show(body, foot, h('div.fl-run',
      h('div.fl-top', h('span.fl-count', t('flCueN', { i: i + 1 })), bar),
      h('div.fl-cue', { 'data-cid': c.cid, 'data-kind': c.kind }, label, question, go1, heard)),
    useMic() ? [pass] : [tap, pass]);
    setEnter(null);

    const stopListen = () => { const l = listening; listening = null; l?.stop(); };
    const ready = () => {
      if (mine !== token) return;
      readyAt = Date.now();
      go1.textContent = t('flNow');
      go1.classList.add('on');
      // (the microphone may have been switched off while the cue was said: the tap button comes in then)
      if (useMic()) listen(); else { if (!tap.isConnected) foot.prepend(tap); tap.disabled = false; setEnter(tapped); }
    };
    // Said aloud: a heard question in the course's voice; a meaning in the learner's language, where the
    // phone has a voice for it. The clock starts once the cue has been said (the microphone would hear it).
    (async () => {
      if (audio() && c.kind === 'ask') {
        if (!(await speak(c.item.t, course.lang, voiceOf(course))) && mine === token) { written.hidden = false; question.querySelector('.ico')?.remove(); }
      } else if (audio() && c.kind === 'say' && hasVoice(uiLang())) await speak(prompt, uiLang(), { rate: state.settings.rate });
      ready();
    })();

    function listen() {
      const handle = listenOnce(course.lang, (interim) => { if (mine === token) heard.textContent = interim; });
      if (!handle) return micFailed('');
      listening = handle;
      // (nothing heard for a while: the recogniser is stopped, and the learner checks themselves)
      const silent = setTimeout(() => { if (!handle.times.word && !handle.times.final && listening === handle) handle.stop(); }, F.SILENT_MS);
      handle.promise.then((guesses) => {
        clearTimeout(silent);
        if (mine !== token || listening !== handle) return;
        listening = null;
        // (when the learner started: approximate — see F.startOf)
        const start = guesses.length ? F.startOf(handle.times) : null;
        const ms = start ? Math.max(0, start - readyAt) : null;
        if (!guesses.length) return check(c, { heard: '', ms: null, why: 'flNothing' });
        const { answers, opts } = targetsOf(c);
        const r = checkSpoken(guesses, answers, course.lang, course.lexicon, opts);
        if (r.ok) return rate(c, { ok: true, ms, heard: r.heard });
        const known = allKnown(r.heard, course.lexicon, course.lang);
        // A question answered in the learner's own words (real words, not near a listed answer): it cannot be
        // checked here, so the learner compares. Real words that are not the sentence asked for: wrong.
        // Anything else may be the recogniser's mishearing: the learner checks.
        if (c.kind === 'ask' && known && !nearMiss(r.heard, answers, course.lang, { question: c.item.t })) return check(c, { heard: r.heard, ms, why: 'flOwn' });
        if (known) return rate(c, { ok: false, ms, heard: r.heard });
        return check(c, { heard: r.heard, ms, why: 'flUnclear' });
      }).catch((e) => {
        clearTimeout(silent);
        if (mine !== token || listening !== handle) return;
        listening = null;
        micFailed(e.message);
      });
    }
    // The microphone failed: the rest of the round is said aloud and checked by the learner, from this cue on.
    function micFailed(err) {
      micGone = true;
      toast(micLine(err));
      foot.replaceChildren(tap, pass);
      readyAt = Date.now();
      tap.disabled = false;
      setEnter(tapped);
    }

    function tapped() {
      if (mine !== token || tap.disabled) return;
      tap.disabled = true;
      check(c, { heard: '', ms: Date.now() - readyAt, why: 'flCheckSelf' });
    }
  }

  // The answer on screen, the learner says whether theirs was it. why: what to say above it.
  function check(c, { heard = '', ms = null, why = 'flCheckSelf' }) {
    const mine = ++token;
    const yes = () => { if (mine === token) rate(c, { ok: true, ms, heard, self: true }); };
    const no = () => { if (mine === token) rate(c, { ok: false, ms, heard, self: true }); };
    show(body, foot, h('div.fl-run',
      h('div.fl-top', h('span.fl-count', t('flCueN', { i: at + 1 })), bar),
      h('div.card.fl-card.fl-check',
        h('div.label', { 'data-focus': '' }, t(why)),
        heard ? h('div.fl-said', h('span.sub', t('flYouSaid')), ' ', h('bdi', tl(heard, course))) : null,
        answerRow(c))),
    h('div.row.fl-two',
      h('button.btn.bad', { type: 'button', onclick: no }, t('notYet')),
      h('button.btn.good', { type: 'button', onclick: yes }, t(why === 'flOwn' ? 'flItAnswers' : 'flSaidIt'))));
    // No Enter here: the learner's own verdict is a tap on one of the two (as in a session), never a key
    // pressed to move on — that would rate an answer right with nothing said.
    setEnter(null);
  }

  // Rates one answer through the engine and keeps it for the summary.
  function commit(c, { ok, ms = null, heard = '', self = false, rating = F.quickRating({ correct: ok, ms }) }) {
    rater.answer({ kind: 'ex', cid: c.cid, item: c.item, type: c.type, ex: c.kind === 'ask' ? 'answer-it' : 'speak', quick: true },
      { correct: ok, rating, self, input: heard, latency: ok && !self && Number.isFinite(ms) ? ms : null }, Date.now());
    results.push({ cid: c.cid, cue: c, ok, ms, rating, self });
    // (the round is logged as it goes: left halfway, it still counts for the week and the trend)
    F.logQuick(cs, F.quickSummary(results), startedAt || Date.now());
    save();
    return rating;
  }
  // A spoken answer marked wrong waits for the learner to move on: the recogniser may have misheard, and "My
  // answer was right" rates it as a right answer they checked themselves (as in a session). Leaving the screen
  // or the end of the round counts it as it stands.
  let pending = null;
  const flush = () => { const p = pending; pending = null; p?.(); };

  // One answer: rated by the engine, shown for a moment (right) or with the answer (wrong), then the next.
  function rate(c, { ok, ms = null, heard = '', self = false }) {
    const mine = ++token;
    const overrule = !ok && !self && !!heard;
    const rating = overrule ? 1 : commit(c, { ok, ms, heard, self });
    if (overrule) pending = () => commit(c, { ok, ms, heard });
    const fast = ok && rating === 3;
    const line = ok
      ? h('div.fl-res' + (fast ? '.good' : '.warn'), { role: 'status' }, icon('check', 22),
        h('span', Number.isFinite(ms) ? t(fast ? 'flFast' : 'flSlow', { s: secs(ms) }) : t('flRightUntimed')))
      : h('div.fl-res.bad', { role: 'status' }, icon('x', 22), h('span', t(heard ? 'notQuite' : 'flMissed')));
    const next = () => { if (mine === token) { flush(); advance(); } };
    const mineRight = overrule ? h('button.btn.link.small.fl-overrule', {
      type: 'button',
      // (rated 2, as the session rates an answer the learner overrules)
      onclick: () => { if (mine !== token) return; pending = null; commit(c, { ok: true, ms, heard, self: true, rating: 2 }); advance(); },
    }, t('wasRight')) : null;
    show(body, foot, h('div.fl-run',
      h('div.fl-top', h('span.fl-count', t('flCueN', { i: at + 1 })), bar),
      h('div.card.fl-card.fl-after', { 'data-focus': '' }, line,
        !ok && heard ? h('div.fl-said', h('span.sub', t('flYouSaid')), ' ', h('bdi', tl(heard, course))) : null,
        answerRow(c),
        ok && !fast && Number.isFinite(ms) ? h('p.hint', t('flSlowNote')) : null,
        mineRight)),
    h('button.btn.primary', { type: 'button', onclick: next }, t('flNext')));
    setEnter(next);
    // A right answer moves on by itself; after a miss the right one is heard, and the learner moves on.
    if (ok) wait(fast ? 900 : 1600).then(next);
    else if (audio()) {
      const it = targetsOf(c).shown[0] || c.item;
      speak(withName(it.t, course, me, it), course.lang, voiceOf(course));
    }
  }

  function advance() {
    stopSpeaking();
    const el = Date.now() - startedAt;
    if (at + 1 >= cues.length || el >= F.QUICK_MIN_MS) return summary();
    cue(at + 1);
  }

  function summary() {
    if (over) return;
    stopAll();
    over = true;
    const s = F.quickSummary(results);
    const work = results.filter((r) => !r.ok || r.rating < 3);
    show(body, foot, h('div.card.fl-card.fl-sum',
      h('div.eyebrow', t('flQuickEyebrow')),
      h('h2', s.n ? t('flSumTitle', { ok: s.ok, n: s.n }) : t('flSumNone')),
      s.n ? h('div.fl-stats',
        stat(String(s.fast), t('flSumFast')),
        stat(s.med == null ? '–' : secs(s.med), t('flSumMed'))) : null,
      work.length ? h('div.fl-work', h('div.label', t('flSumWork')),
        h('ul.fl-list', work.map((r) => h('li', answerRow(r.cue),
          h('span.fl-tag' + (r.ok ? '.warn' : '.bad'), r.ok ? (Number.isFinite(r.ms) ? secs(r.ms) : t('flChecked')) : t('flMissedTag')))))) : null,
      s.n ? h('p.hint', t('flSumNote')) : null),
    h('button.btn.primary', { type: 'button', onclick: () => finish(s) }, t(session ? 'continue' : 'done')));
    setEnter(() => finish(s));
  }

  let finished = false;
  function finish(s = { n: 0, ok: 0 }) {
    if (finished) return;
    finished = true;
    stopAll();
    over = true;
    onDone?.({ n: s.n, ok: s.ok });
  }

  intro();
  return {
    stop: () => { over = true; stopAll(); },
    // The sound switched off: what is being said stops; questions from now on are shown in writing.
    mute: () => stopSpeaking(),
  };
}

// ── Continuous recognition for a retelling round ─────────────────────────────
// The transcript grows while the learner talks, and each result is noted with its time and the number of
// words heard so far (pauses are read from those). Phones end recognition after a silence: it is started
// again while the round runs, but not when it ended at once (no loop) — then onStall, and resume().
function listenRound(lang, { onText, onError, onStall }) {
  if (!Rec) return null;
  let live = true, kept = '', fin = '', mid = '', rec = null, began = 0, restarts = 0, settle = null;
  const events = [];
  const all = () => join(join(kept, fin), mid);
  const open = () => {
    const r = new Rec();
    rec = r;
    r.lang = lang;
    r.continuous = true;
    r.interimResults = true;
    began = Date.now();
    fin = '';
    mid = '';
    r.onresult = (e) => {
      if (rec !== r) return;
      let f = '', m = '';
      for (let i = 0; i < e.results.length; i++) {
        const x = e.results[i];
        const s = x?.[0]?.transcript || '';
        if (x.isFinal) f = join(f, s); else m = join(m, s);
      }
      fin = f;
      mid = m;
      events.push({ at: Date.now(), words: F.wordCount(all(), lang) });
      onText?.(all());
    };
    r.onerror = (e) => {
      if (rec !== r || e.error === 'no-speech' || e.error === 'aborted') return;
      live = false;
      onError?.(e.error || 'speech');
    };
    r.onend = () => {
      if (rec !== r) return;
      // (an interim that never became final was still said)
      kept = join(kept, join(fin, mid));
      fin = '';
      mid = '';
      if (live && restarts < 40 && Date.now() - began > 1500) {
        restarts++;
        try { open(); return; } catch { /* could not start again: it stops here */ }
      }
      rec = null;
      if (live) { live = false; onStall?.(); }
      settle?.();
    };
    r.start();
  };
  try { open(); } catch { return null; }
  return {
    resume() {
      if (rec) return;
      live = true;
      try { open(); } catch { live = false; onStall?.(); }
    },
    // Stops, and resolves with everything heard once the recogniser has sent its last result (1.5 s at most).
    stop() {
      live = false;
      return new Promise((resolve) => {
        const finish = () => { settle = null; resolve({ text: all(), events: events.slice() }); };
        if (!rec) { finish(); return; }
        settle = finish;
        try { rec.stop(); } catch { /* already stopped */ }
        setTimeout(() => { if (settle === finish) { rec = null; finish(); } }, 1500);
      });
    },
  };
}

// ── Retell ───────────────────────────────────────────────────────────────────
// src: a story or text of js/listen.js sources(). onDone({ xp, rounds, self }) once rated. Returns { stop, mute }.
export function runRetell({ course, cs, src, body, foot, setEnter, audio = () => true, mic = () => true, onDone, onSkip = null }) {
  const ui = state.ui;
  const me = learner();
  const chunks = F.retellChunks(course, src);
  const cast = [...new Set(src.lines.map((l) => l.who || ''))];
  let token = 0, ticker = 0, live = null, micGone = false, over = false, playing = 0;
  // since: when the first round started — the retelling's time stamp in the log
  let since = 0;
  const rounds = [];
  const canHear = () => canRecognize && !!Rec && mic() && !micGone;
  // Why nothing is written down: the microphone switched off in Settings, or no recogniser in this browser.
  const noRecKey = () => (canRecognize && !!Rec && !mic() ? 'flRetellMicOff' : 'flRetellNoRec');
  const title = pick(src.title);

  const stopPlay = () => { playing++; stopSpeaking(); };
  const stopAll = () => {
    token++;
    clearInterval(ticker);
    stopPlay();
    const l = live;
    live = null;
    l?.stop();
  };

  // The story heard once more, each speaker in their own voice (a tap again stops it).
  const hearBtn = () => {
    const b = h('button.btn.ghost.fl-hear', { type: 'button', 'aria-pressed': 'false' }, icon('play', 18), ' ', t('flHearAgain'));
    b.onclick = async () => {
      if (b.getAttribute('aria-pressed') === 'true') { stopPlay(); b.setAttribute('aria-pressed', 'false'); return; }
      const mine = ++playing;
      b.setAttribute('aria-pressed', 'true');
      for (const l of src.lines) {
        const ok = await speak(l.t, course.lang, { rate: state.settings.rate, ...speakerVoice(course.lang, l.who || '', cast, { chosen: state.settings.voices?.[course.id] || '' }) });
        if (mine !== playing) return;
        if (!ok) { toast(t('noSound')); break; }
        await wait(300);
        if (mine !== playing) return;
      }
      b.setAttribute('aria-pressed', 'false');
    };
    return b;
  };
  // The transcript, the story's phrases marked.
  const marked = (text) => chunkMarks(text, chunks, course.lang).segs.map((s) => (s.id ? h('mark.fl-hit', s.t) : s.t));

  function intro() {
    const begin = () => round(0);
    show(body, foot, h('div.card.fl-card.fl-intro',
      h('div.eyebrow', t('flRetellEyebrow')),
      h('h2', h('bdi', title)),
      h('p', t('flRetellHow', { lang: langName(course) })),
      h('ol.fl-plan', F.ROUNDS.map((ms, k) => h('li', h('span.fl-plan-n', t('flRoundN', { k: k + 1, n: F.ROUNDS.length })), h('span.fl-plan-s', t('flSec', { s: ms / 1000 }))))),
      audio() ? hearBtn() : null,
      h('p.hint', t(canHear() ? 'flRetellMic' : noRecKey()))),
    [h('button.btn.primary', { type: 'button', onclick: begin }, t('flRoundStart', { s: F.ROUNDS[0] / 1000 })), notNow(onSkip, () => { over = true; stopAll(); })]);
    setEnter(begin);
  }

  function round(k) {
    stopPlay();
    const mine = ++token;
    const limit = F.ROUNDS[k];
    const startAt = Date.now();
    since ||= startAt;
    let text = '', ending = false;
    const clock = h('div.fl-clock', { role: 'timer', 'aria-label': t('flSecsLeft') }, String(limit / 1000));
    const fill = h('span');
    const tx = h('div.fl-tx', { lang: course.lang, dir: 'ltr', 'aria-live': 'polite' });
    const status = h('div.heard.fl-status', { 'aria-live': 'polite' });
    const resume = h('button.btn.ghost.small', { type: 'button', hidden: true, onclick: () => { resume.hidden = true; status.textContent = t('listening'); live?.resume(); } }, icon('mic', 18), ' ', t('flGoOn'));
    const paint = () => {
      tx.replaceChildren(...marked(text));
      tx.classList.toggle('empty', !text);
    };
    show(body, foot, h('div.fl-run.fl-round',
      h('div.fl-top', h('span.fl-count', { 'data-focus': '' }, t('flRoundN', { k: k + 1, n: F.ROUNDS.length })), h('div.fl-bar', { 'aria-hidden': 'true' }, fill)),
      h('div.fl-clock-wrap', clock, h('div.sub', t('flSecsLeft'))),
      h('div.card.fl-card.fl-tx-card', h('div.label', h('bdi', title)), tx, status, resume)),
    h('button.btn.primary', { type: 'button', onclick: () => end() }, t('flRoundDone')));
    setEnter(() => end());
    paint();

    if (canHear()) {
      live = listenRound(course.lang, {
        onText: (all) => { if (mine === token) { text = all; paint(); } },
        onError: (err) => {
          if (mine !== token) return;
          if (MIC_GONE.includes(err)) micGone = true;
          status.textContent = micLine(err);
          resume.hidden = MIC_GONE.includes(err);
        },
        onStall: () => { if (mine === token && !ending) { status.textContent = t('flMicStopped'); resume.hidden = false; } },
      });
      status.textContent = live ? t('listening') : t('micError');
    } else status.textContent = t('flSayAloud');
    const heardRound = !!live;

    ticker = setInterval(() => {
      if (mine !== token) return;
      const left = limit - (Date.now() - startAt);
      clock.textContent = String(Math.max(0, Math.ceil(left / 1000)));
      fill.style.width = Math.min(100, ((limit - Math.max(0, left)) / limit) * 100) + '%';
      if (left <= 0) end();
    }, 200);

    async function end() {
      if (ending || mine !== token) return;
      ending = true;
      clearInterval(ticker);
      const ms = Math.min(limit, Math.max(0, Date.now() - startAt));
      const l = live;
      live = null;
      const got = l ? await l.stop() : { text: '', events: [] };
      if (mine !== token) return;
      const m = F.roundMetrics({ text: got.text, events: got.events, ms, from: startAt, heard: heardRound || !!got.text }, { lang: course.lang, chunks });
      rounds.push({ ...m, text: got.text });
      // (logged after each round, not rated yet: a retelling left before the end keeps its measures)
      F.logRetell(cs, { id: src.id, rounds, self: 0 }, since);
      save();
      between(k);
    }
  }

  // One round's measures, and the next round (or the end).
  const measures = (m) => (m.words == null
    ? h('p', t('flRoundTimed', { s: Math.round(m.ms / 1000) }))
    : h('div.fl-stats',
      stat(String(m.wpm), t('flWpm')),
      stat(String(m.pauses), t('flPauses')),
      stat(String(m.used.length), t('flChunks'))));
  function between(k) {
    const m = rounds[k];
    const last = k + 1 >= F.ROUNDS.length;
    const nextFn = () => (last ? summary() : round(k + 1));
    show(body, foot, h('div.card.fl-card.fl-between',
      h('div.eyebrow', t('flRoundN', { k: k + 1, n: F.ROUNDS.length })),
      h('h2', t(m.words === 0 ? 'flRoundEmpty' : 'flRoundOver')),
      measures(m),
      m.text ? h('div.fl-tx', { lang: course.lang, dir: 'ltr' }, marked(m.text)) : null,
      !last ? h('p.hint', t(k === 0 ? 'flNextTip1' : 'flNextTip2')) : null),
    h('button.btn.primary', { type: 'button', onclick: nextFn }, last ? t('flSeeAll') : t('flRoundStart', { s: F.ROUNDS[k + 1] / 1000 })));
    setEnter(nextFn);
  }

  function summary() {
    const mine = ++token;
    const heardAny = rounds.some((r) => r.words != null);
    const used = [...new Set(rounds.flatMap((r) => r.used))];
    const lastText = [...rounds].reverse().find((r) => F.wordCount(r.text, course.lang) >= 3)?.text || '';
    const first = rounds[0], end = rounds[rounds.length - 1];
    // (said only when it is so: the shorter rounds are meant to make it faster, and often do)
    const faster = heardAny && first?.wpm != null && end?.wpm != null && end.wpm > first.wpm && first.words > 0;
    const table = h('table.fl-table',
      h('thead', h('tr', h('th', { scope: 'col' }, t('flRound')), h('th', { scope: 'col' }, t('flTime')),
        heardAny ? [h('th', { scope: 'col', title: t('flWpm') }, t('flColWpm')), h('th', { scope: 'col', title: t('flPauses') }, t('flColPauses')), h('th', { scope: 'col', title: t('flChunks') }, t('flColChunks'))] : null)),
      h('tbody', rounds.map((r, i) => h('tr',
        h('th', { scope: 'row' }, String(i + 1)),
        h('td', t('flSec', { s: Math.round(r.ms / 1000) })),
        heardAny ? [h('td', r.wpm == null ? '–' : String(r.wpm)), h('td', r.words == null ? '–' : String(r.pauses)), h('td', r.words == null ? '–' : String(r.used.length))] : null))));

    // Record the last version once more and hear it against the voice (or, without a transcript, against the
    // story); where recording is not possible recordButton gives null and nothing is shown.
    const storyText = src.lines.map((l) => l.t).join(' ');
    // (no pronunciation tip: this is about saying the story again, not one sound)
    const rec = recordButton({ text: lastText || storyText, lang: course.lang, rate: state.settings.rate, tip: false });

    // With a key: up to three corrections of the last version, each savable as an own sentence (B8).
    const fixes = h('div.fl-fixes', { 'aria-live': 'polite' });
    const fixBtn = aiReady() && lastText ? h('button.btn.ghost.small', {
      type: 'button',
      onclick: async () => {
        fixBtn.disabled = true;
        fixes.replaceChildren(h('p.hint', t('sayFixBusy')));
        try {
          const list = await sayCorrections({ course, ui, task: `Retell the story "${src.title?.en || ''}" in your own words.`, transcript: lastText });
          if (mine !== token) return;
          fixes.replaceChildren(...(list.length ? list.map((c) => {
            const keep = h('button.btn.link.small', {
              type: 'button',
              onclick: () => {
                const it = addOwnItem(course, { t: c.t, [ui === 'he' ? 'he' : 'en']: c.tr, from: 'retell' });
                if (it) { keep.disabled = true; keep.textContent = t('saySaved'); toast(t('saySaved')); save(); }
              },
            }, t('saySave'));
            return h('div.fl-fix', h('bdi', tl(c.t, course, 'b')), c.tr ? h('div.sub', c.tr) : null, c.why ? h('div.hint', c.why) : null, keep);
          }) : [h('p.hint', t('sayFixNone'))]));
        } catch (e) {
          if (mine !== token) return;
          fixes.replaceChildren(h('p.hint', t(aiProblem(e)[0])));
        }
        fixBtn.disabled = false;
      },
    }, t('sayFix')) : null;

    const rate = (self) => {
      if (over) return;
      over = true;
      stopAll();
      F.logRetell(cs, { id: src.id, rounds, self }, since || Date.now());
      save();
      onDone?.({ xp: F.retellXp(rounds), rounds, self });
    };
    show(body, foot, [
      h('div.card.fl-card.fl-sum',
        h('div.eyebrow', t('flRetellEyebrow')),
        h('h2', h('bdi', title)),
        table,
        faster ? h('p', t('flFaster', { a: first.wpm, b: end.wpm })) : null,
        heardAny ? h('p.hint', t('flMeasuresNote')) : h('p.hint', t(noRecKey())),
        used.length ? h('div.fl-used', h('div.label', t('flUsedList')), h('ul.fl-chips', used.map((u) => h('li', h('bdi', tl(u, course)))))) : null),
      rec ? h('div.card.fl-card.fl-rec', h('div.label', t(lastText ? 'flRecLast' : 'flRecStory')), rec) : null,
      fixBtn ? h('div.card.fl-card.fl-ai', fixBtn, fixes) : null,
    ],
    h('div.fl-rate', h('div.label', t('flHowWent')), h('div.fl-rate-btns',
      h('button.btn.ghost', { type: 'button', onclick: () => rate(1) }, t('flSelf1')),
      h('button.btn.ghost', { type: 'button', onclick: () => rate(2) }, t('flSelf2')),
      h('button.btn.good', { type: 'button', onclick: () => rate(3) }, t('flSelf3')))));
    setEnter(null);
  }

  intro();
  return {
    stop: () => { over = true; stopAll(); },
    mute: () => stopPlay(),
  };
}

// ── In a session ─────────────────────────────────────────────────────────────
const skipped = (cs, done) => { F.noteSkip(cs, Date.now()); save(); done({}); };
function quickStep(ctx) {
  const { course, cs, body, foot, setEnter, done, audio, mic, session } = ctx;
  // (fewer solid sentences than a round needs, now that today's session has used some: passed over)
  const skip = new Set([...(session?.queue || []).map((s) => s.cid).filter(Boolean), ...(session?.graded || [])]);
  if (!F.fits(course) || F.quickCues(course, cs, { me: learner(), skip, heard: audio() }).length < F.QUICK_MIN) { queueMicrotask(() => done({})); return null; }
  return runQuick({ course, cs, body, foot, setEnter, audio, mic, session, onDone: () => done({}), onSkip: () => skipped(cs, done) });
}

function retellStep(ctx) {
  const { step, course, cs, body, foot, setEnter, done, audio, mic } = ctx;
  const src = sourceById(course, step.id);
  // Only right after the story was heard again (a step that was skipped, or content that is gone: passed over).
  if (!src || !F.fits(course) || lastHeard(cs, src.id) < dayStart(Date.now())) { queueMicrotask(() => done({})); return null; }
  return runRetell({ course, cs, src, body, foot, setEnter, audio, mic, onDone: (r) => done({ xp: r.xp }), onSkip: () => skipped(cs, done) });
}

// ── Time on these screens ────────────────────────────────────────────────────
// Booked by kind (none for quick-fire: it is review practice; 'speak-open' for retelling), capped like the
// step in a session, and not while the app is in the background.
function clock(courseId, kind, cap) {
  let since = Date.now(), total = 0;
  const book = () => {
    const now = Date.now();
    const ms = Math.min(Math.max(0, cap - total), Math.max(0, now - since));
    since = now;
    total += ms;
    if (ms > 0) { addTime(ms, courseId, now, kind); save(); }
  };
  const onVis = () => { if (document.visibilityState === 'hidden') book(); else since = Date.now(); };
  document.addEventListener('visibilitychange', onVis);
  return { book, stop() { book(); document.removeEventListener('visibilitychange', onVis); } };
}
function enterKey() {
  let fn = null;
  const onKey = (e) => {
    if (e.key !== 'Enter' || !fn || e.repeat) return;
    if (e.target.closest && e.target.closest('button, a, select, summary, textarea')) return;
    e.preventDefault();
    fn();
  };
  document.addEventListener('keydown', onKey);
  return { set: (f) => { fn = f; }, off: () => document.removeEventListener('keydown', onKey) };
}

// ── #/fluency-run?run=quick | ?retell=<id>: a round started from the Fluency screen ─────────────────
function runView({ run = '', retell = '' } = {}) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const body = h('div.s-body');
  const foot = h('div.s-foot');
  const root = h('div.session.fl-screen',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('fluency') }, icon('x')),
      h('h1.fl-top-title', t('flTitle'))),
    body, foot);
  // (named by the cue or round on screen, which takes the focus: show())
  const region = stepRegion(root, body, foot, t('flTitle'));
  const src = retell ? sourceById(course, retell) : null;
  if (!F.fits(course) || (run !== 'quick' && !src)) { queueMicrotask(() => location.replace('#/fluency')); return root; }
  const keys = enterKey();
  const time = run === 'quick' ? clock(course.id, null, F.QUICK_CAP_MS) : clock(course.id, 'speak-open', F.RETELL_CAP_MS);
  const opts = { course, cs, body, foot, setEnter: keys.set, audio: () => state.settings.audio !== false, mic: () => state.settings.mic !== false };
  const ctl = run === 'quick'
    ? runQuick({ ...opts, onDone: () => { time.book(); save(); leave('fluency'); } })
    : runRetell({ ...opts, src, onDone: ({ xp = 0 } = {}) => { time.book(); if (xp) cs.xp = (cs.xp || 0) + xp; save(); leave('fluency'); } });
  root._cleanup = () => { keys.off(); ctl.stop(); time.stop(); region.stop(); };
  return root;
}

// ── #/fluency: both on demand, when the daily plan offers them next, and the trend ────────────────────
function lastQuickLine(cs) {
  const q = (cs.ext?.[F.PKG]?.quick || []).at(-1);
  if (!q) return null;
  const med = F.median(q.lat);
  return h('p.hint.fl-last', t('flQuickLast', { when: dateText(q.ts), ok: q.ok, n: q.n }), med == null ? '' : ' · ' + t('flMedStart', { s: secs(med) }));
}
function lastRetellLine(course, cs) {
  const r = (cs.ext?.[F.PKG]?.retell || []).at(-1);
  if (!r) return null;
  const src = sourceById(course, r.id);
  const wpm = F.median(r.rounds.filter((x) => x.words > 0).map((x) => x.wpm));
  return h('p.hint.fl-last', t('flRetellLast', { when: dateText(r.ts) }), src ? [' · ', h('bdi', pick(src.title))] : null, wpm == null ? '' : ' · ' + t('flWpmN', { n: Math.round(wpm) }));
}
// Whether and when the daily session offers it (F.dailyOffer: the plan's own rules, for this learner's session
// length, sound setting and course), said plainly. A retelling also needs a story heard again in that session (the
// listening plan decides when one comes back), so its line says so rather than promising the next session; and
// the plan offers one only to a learner past the first steps, or for a story of the fifth unit or later
// (F.retellOpen: of the stories listed, the first it allows).
const dailyLine = (kind, course, cs, now, src = null) => {
  const { why, next } = F.dailyOffer(kind, cs, { minutes: state.settings.minutes, audio: state.settings.audio !== false, now, course, src });
  if (why === 'strong') return h('p.hint', t('flDailyOff'));
  if (why === 'short') return h('p.hint', t('flDailyShort', { n: state.settings.minutes }));
  if (why === 'sound') return h('p.hint', t('flDailySound'));
  if (why === 'early') return h('p.hint', t('flDailyEarlyRetell'));
  const retell = kind === 'retell';
  if (next <= dayStart(now)) return h('p.hint', t(retell ? 'flDailySoonRetell' : 'flDailySoon'));
  return h('p.hint', t(retell ? 'flDailyFromRetell' : 'flDailyFrom', { when: dateText(next) }));
};

function fluencyView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const now = Date.now();
  const head = h('header.top',
    h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => leave('talk') }, icon('back')),
    h('h1', t('flTitle')), h('div.sub', course.name[ui]));
  if (!F.fits(course)) return h('div.page.fl-page', head, h('section.card.fl-card', h('p', t('flScript'))));

  const n = F.quickPool(course, cs, { me: learner(), now, heard: state.settings.audio !== false }).length;
  const quick = h('section.card.fl-card.fl-hub',
    h('h2', t('flQuickTitle')),
    h('p.fl-lead', t('flQuickLead', { lang: langName(course) })),
    h('div.fl-row',
      h('span.fl-count', n >= F.QUICK_MIN ? t('flReadyN', { n }) : t('flQuickFew', { n, min: F.QUICK_MIN })),
      h('button.btn.primary.small', { type: 'button', disabled: n < F.QUICK_MIN, onclick: () => go('fluency-run?run=quick') }, icon('clock', 18), ' ', t('flStart'))),
    lastQuickLine(cs),
    n >= F.QUICK_MIN ? dailyLine('quick', course, cs, now) : null);

  const list = F.retellSources(course, cs);
  const retell = h('section.card.fl-card.fl-hub',
    h('h2', t('flRetellTitle')),
    h('p.fl-lead', t('flRetellLead', { lang: langName(course) })),
    list.length ? h('ul.fl-stories', list.slice(0, 5).map((s) => h('li.fl-story',
      h('div.fl-story-t', h('bdi', pick(s.title)), h('div.sub', timesHeard(cs, s) === 2 ? t('flHeard2') : t('flHeardN', { n: timesHeard(cs, s) }))),
      h('button.btn.ghost.small', { type: 'button', 'aria-label': `${t('flRetellGo')}: ${pick(s.title)}`, onclick: () => go('fluency-run?retell=' + encodeURIComponent(s.id)) },
        icon('mic', 18), ' ', t('flRetellGo')))))
      : [h('p.hint.fl-left', t('flRetellNone')), h('a.btn.link.small', { href: '#/listen' }, t('flToListen'), icon('chev', 16))],
    lastRetellLine(course, cs),
    list.length ? dailyLine('retell', course, cs, now, list.find((s) => F.retellOpen(course, cs, s)) || null) : null);

  return h('div.page.fl-page', head,
    h('p.lead', t('flLead')),
    quick, retell,
    fluencyCard(course, cs, now) || h('section.card.fl-card', h('h2', t('flTrendTitle')), h('p.hint.fl-left', t('flTrendNone'))));
}

// ── For Progress: the weekly trend ───────────────────────────────────────────
// Median start of the right quick-fire answers and median words a minute of the retelling rounds, a row per
// week that has either (the last six weeks). null while there is nothing to show.
export function fluencyCard(course, cs, now = Date.now()) {
  if (!F.fits(course)) return null;
  const rows = F.weeklyTrend(cs, now, 6);
  if (!rows.length) return null;
  const fmt = new Intl.DateTimeFormat(state.ui, { day: 'numeric', month: 'short' });
  const span = (r) => {
    const a = new Date(r.from), b = new Date(r.to - DAY);
    try { return fmt.formatRange(a, b); } catch { return `${fmt.format(a)} – ${fmt.format(b)}`; }
  };
  return h('section.card.fl-trend',
    h('h2.ch', t('flTrendTitle')),
    h('table.fl-table',
      h('thead', h('tr', h('th', { scope: 'col' }, t('flWeek')), h('th', { scope: 'col' }, t('flStartCol')), h('th', { scope: 'col' }, t('flWpmCol')))),
      h('tbody', rows.map((r) => h('tr',
        h('th', { scope: 'row' }, h('bdi', span(r))),
        h('td', r.lat == null ? '–' : secs(r.lat)),
        h('td', r.wpm == null ? '–' : String(Math.round(r.wpm))))))),
    h('p.hint.fl-left', t('flTrendHint')),
    h('a.btn.link.small', { href: '#/fluency' }, t('flOpen'), icon('chev', 16)));
}

// ── For the Talk tab: one card ───────────────────────────────────────────────
// Same look as the Talk tab's own cards (tk-card, css/talk.css). null in the literacy course.
export function fluencyTalkCard(course, cs, now = Date.now()) {
  if (!F.fits(course)) return null;
  const n = F.quickPool(course, cs, { me: learner(), now, heard: state.settings.audio !== false }).length;
  const stories = F.retellSources(course, cs).length;
  const parts = [n >= F.QUICK_MIN ? t('flTalkQuick', { n }) : null, stories === 1 ? t('flTalkRetell1') : stories ? t('flTalkRetell', { n: stories }) : null].filter(Boolean);
  return h('section.card.tk-card.fl-talk',
    h('h2', t('flTitle')),
    h('p.tk-lead', t('flTalkLead')),
    h('div.tk-row',
      h('span.tk-count', parts.length ? parts.join(' · ') : t('flTalkNone')),
      h('button.btn.primary.small', { type: 'button', onclick: () => go('fluency') }, icon('clock', 18), ' ', t('flOpenShort'))));
}

registerStep('quick', quickStep);
registerStep('retell', retellStep);
// No tab of its own: the Talk tab and Progress link to #/fluency (one line each, by their owners).
registerRoute('fluency', fluencyView, { title: 'flTitle' });
registerRoute('fluency-run', runView, { bare: true, title: 'flTitle' });
