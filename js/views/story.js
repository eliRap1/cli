// A unit's story: connected language made of words the learner already knows.
// Order matters: understand it cold (listen, or read for script courses) → answer questions about what
// happened → only then see the text with translations and say it along. Used inside a session and
// from the course map. The text rows of the reveal and the "Shadow 2 lines" block are shared with the
// re-listen and library steps (js/views/listen.js).
// From the Talk tab, #/story?unit=…&role=<name> starts straight with that part to play ("Be <name>").

import { h, icon, tl, toast, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime } from '../store.js';
import { COURSES, lineTargets } from '../courses.js';
import { completeStory, storyUnlocked } from '../engine.js';
import { speak, stopSpeaking, canRecognize, recognize, speakerVoice } from '../tts.js';
import { recordButton, shadowLines as shadowAll } from '../record.js';
import { heardStory, syncCards, shadowLines } from '../listen.js';
import { checkSpoken } from '../grade.js';
import { aiReady } from '../ai.js';

const pick = (o) => o[state.ui] || o.en;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// After a recording is stopped, the time its microphone takes to be let go (the recorder's last data, then
// its stop event) before anything is said: see away() in renderStory.
const MIC_GAP = 250;

// This view takes a part to play from the address (#/story?unit=…&role=…): the Talk tab shows its "Be <name>"
// buttons only while this is so (js/views/talk.js).
export const STORY_ROLES = true;

// ── The body of a full screen of steps (B22) ─────────────────────────────────────────────────────────────
// As in the practice session (js/views/session.js nameStep, syncBody): the step's container (div.s-body) is a
// region named by the question or heading of the step on screen (STEP_NAME: what is marked data-focus, a
// prompt's label, a heading), or by the screen's name (label) when it has none — or always (named: false: a
// list rather than steps). It is a tab stop while it scrolls with nothing in it the keyboard can reach (axe
// scrollable-region-focusable), and only then. Steps that draw their own phases replace its content without
// telling it, so its name and its tab stop are checked again on every change of what it holds, and of its size.
// And when what had the focus is taken away, disabled or hidden (a choice answered, a phase replaced, the button
// that was pressed), the focus comes back to the step rather than being left on <body>. Used by the full screens of
// the story, a scene, a fluency round, a reading round, the walk and the numbers (each moves the focus to its
// new step itself: stepFocus). stop() lets it go; it also lets itself go once the screen is gone.
export const STEP_NAME = '[data-focus], .prompt .label, .card h2, .big-tl, h1, h2';
const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex^="-"])';
let nameSeq = 0;
export function stepRegion(root, body, foot, label, { named = true } = {}) {
  body.setAttribute('role', 'region');
  body.setAttribute('aria-label', label);
  body.tabIndex = -1;
  let queued = false, lastFocus = null, seen = false, gone = false;
  const name = () => {
    if (!named) return;
    // (a whole card marked as the step, with controls in it — a quick-fire answer's card — is named by its own
    // status line or label, not by everything it holds, the names of its buttons included)
    const plain = (el) => !el.querySelector(TABBABLE);
    let target = body.querySelector(STEP_NAME);
    if (target && !plain(target)) {
      target = [...target.querySelectorAll('[role="status"], .label, h1, h2, h3')].find(plain)
        || [...body.querySelectorAll(STEP_NAME)].find((el) => plain(el) && !target.contains(el)) || null;
    }
    if (target) {
      target.id ||= `step-name-${++nameSeq}`;
      body.setAttribute('aria-labelledby', target.id);
    } else body.removeAttribute('aria-labelledby');
  };
  function sync() {
    queued = false;
    if (gone) return;
    if (!body.isConnected) { if (seen) stop(); return; }
    seen = true;
    const id = body.getAttribute('aria-labelledby');
    if (!id || !body.querySelector('#' + CSS.escape(id))) name();
    const scrolls = body.scrollHeight > body.clientHeight + 1;
    const reachable = scrolls && [...body.querySelectorAll(TABBABLE)].some((el) => el.getClientRects().length > 0);
    const tab = scrolls && !reachable ? 0 : -1;
    if (body.tabIndex !== tab) body.tabIndex = tab;
    // (a control disabled or hidden while it has the focus keeps it until the browser lets it go, after this
    // frame, to <body>: it is taken back now)
    const a = document.activeElement;
    if (lastFocus && (!a || a === document.body || a === lastFocus) && (!lastFocus.isConnected || lastFocus.disabled || !lastFocus.getClientRects().length)) {
      lastFocus = null;
      body.focus({ preventScroll: true });
    }
  }
  const queue = () => { if (!queued && !gone) { queued = true; requestAnimationFrame(sync); } };
  const watch = new MutationObserver(queue);
  for (const el of [body, foot].filter(Boolean)) watch.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden'] });
  const sized = globalThis.ResizeObserver ? new ResizeObserver(queue) : null;
  sized?.observe(body);
  // (a step's content rises into place: its height is final once that is over)
  body.addEventListener('animationend', queue);
  root.addEventListener('focusin', (e) => { lastFocus = body.contains(e.target) || foot?.contains(e.target) ? e.target : null; });
  // (and a focus let go to nowhere is looked at once more, should the browser let it go later than that)
  root.addEventListener('focusout', (e) => { if (!e.relatedTarget) queue(); });
  function stop() {
    gone = true;
    watch.disconnect();
    sized?.disconnect();
  }
  name();
  queue();
  return { stop };
}

// Moves the focus to the step now on screen: to target, or to its question or heading (as STEP_NAME finds it),
// or to the step's container when it has neither — once the screen is in the page (a first step is drawn before
// it is), and only while that is still on screen.
export function stepFocus(body, target = null) {
  const go = () => {
    const el = target || body.querySelector(STEP_NAME) || body;
    if (!el.isConnected || !body.contains(el)) return;
    if (!el.hasAttribute('tabindex') && !el.matches(TABBABLE)) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  };
  if (body.isConnected) go();
  else requestAnimationFrame(go);
}

// The parts worth playing in a conversation: the speakers with two lines or more, when there are two such
// at least (someone to talk to). The reveal, the address and the Talk tab all offer these.
export function partsOf(lines = []) {
  const n = new Map();
  for (const l of lines) if (l.who) n.set(l.who, (n.get(l.who) || 0) + 1);
  const cast = [...n].filter(([, k]) => k >= 2).map(([who]) => who);
  return cast.length >= 2 ? cast : [];
}

// The speech options of each speaker of a text: a different installed voice per speaker where the phone has
// several of the course's variety (never a voice from another country, unlabelled), otherwise the learner's
// voice with a small pitch shift (tts.js speakerVoice). rate: × the learner's.
export function castOf(lines, course, rate = 1) {
  const cast = [...new Set(lines.map((l) => l.who || ''))];
  const chosen = state.settings.voices[course.id] || '';
  return (who) => ({ rate: state.settings.rate * rate, ...speakerVoice(course.lang, who || '', cast, { chosen }) });
}

// The text with its translation, one row per line, a tap on a line plays it (play(line)). missed: the lines
// that answer a question answered wrongly, marked "the answer is here".
export function textRows({ lines, course, missed = new Set(), play = null }) {
  return lines.map((l, n) => h('button.story-row.full' + (missed.has(n) ? '.missed' : ''), {
    type: 'button',
    onclick: () => play?.(l),
  }, l.who ? h('span.story-who', l.who) : null,
  h('span.story-text', h('bdi', tl(l.st || l.t, course, 'b')), h('span.sub', pick(l)),
    missed.has(n) ? h('span.story-tag', t('storyAnswerHere')) : null)));
}

// "Shadow 2 lines" (ROADMAP B6): two lines to say right after the voice, each with the record-and-compare
// button of js/record.js. Nothing is shown while recording is not possible (recordButton returns null).
export function shadowBlock({ lines, course, missed = new Set() }) {
  if (course.script) return null; // the literacy course trains reading and spelling, not pronunciation
  const rows = shadowLines(lines, missed, course.lang).map((i) => {
    const btn = recordButton({ text: lines[i].t, lang: course.lang, rate: state.settings.rate });
    return btn ? h('div.ls-shadow-row', h('bdi', tl(lines[i].st || lines[i].t, course)), btn) : null;
  }).filter(Boolean);
  if (!rows.length) return null;
  return h('details.ls-shadow', h('summary', t('lsShadow')), h('p.hint', t('lsShadowHint')), rows);
}

// body / foot: containers to render into. audio: whether sound may be used — a value, or a function
// when the setting can change while the story is open. setEnter(fn): binds the Enter key to the current
// main action. done({ correct, total }) ends it. Returns { stop, mute }.
// writeBack(): offered after a reading text when it is set (the course map's story view, with the tutor on).
// role: a part to play at once, instead of listening first ("Be <name>" on the Talk tab); ignored in the
// literacy course and for a speaker who is not one of partsOf(). Such a run asks no questions: done() then
// gets total 0 and roleOnly: true, so that nothing is rated on comprehension that was not checked.
export function renderStory({ unit, course, body, foot, audio, setEnter, done, writeBack = null, role = null }) {
  const story = unit.story;
  const audioOn = () => (typeof audio === 'function' ? audio() : audio);
  let phase = '';
  let asked = false; // the questions were reached (not so in a run that starts with a part to play)
  const cast = course.script ? [] : partsOf(story.lines);
  // Each speaker in a voice of their own where the phone has several; otherwise a pitch shift tells them apart.
  const voice = castOf(story.lines, course);
  let token = 0;
  let correct = 0;
  const missed = new Set(); // lines that answer a question that was answered wrongly
  let listening = null;

  const primary = (label, fn, disabled = false) => {
    const b = h('button.btn.primary', { type: 'button', onclick: () => fn(), disabled }, label);
    setEnter(() => { if (!b.disabled) fn(); });
    return b;
  };
  const show = (bodyKids, footKids) => {
    body.replaceChildren(...[bodyKids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    body.scrollTop = 0;
    // Each phase starts at its question or heading, for a screen reader and the keyboard. The first phase
    // of the course map's story screen is drawn before that screen is in the page: it is focused once it is
    // (unless the learner has already moved into the story, or on to another phase).
    const head = body.querySelector('.prompt .label, h2');
    if (!head) return;
    head.tabIndex = -1;
    if (body.isConnected) head.focus({ preventScroll: true });
    else requestAnimationFrame(() => { if (head.isConnected && !body.contains(document.activeElement)) head.focus({ preventScroll: true }); });
  };
  const head = () => [
    h('div.eyebrow', t(course.script ? 'storyText' : 'storyTalk')),
    h('h2', pick(story.title)),
  ];

  function listen() {
    phase = 'listen';
    const rows = story.lines.map((l) => h('div.story-row', l.who ? h('span.story-who', l.who) : null, h('span.story-dots', '· · ·')));
    const next = primary(t('storyToQuestions'), () => { stop(); questions(); }, true);
    const playBtn = h('button.icon-btn.big', { type: 'button', 'aria-label': t('storyPlay') }, icon('play', 34));
    async function play() {
      const mine = ++token;
      stopSpeaking();
      for (let i = 0; i < story.lines.length; i++) {
        rows.forEach((r, k) => r.classList.toggle('on', k === i));
        const ok = await speak(story.lines[i].t, course.lang, voice(story.lines[i].who));
        if (mine !== token) return;
        // No voice: give up on sound altogether, including the utterance that may still be queued.
        if (!ok && i === 0) { stop(); toast(t('noSound')); return read(); }
        await wait(350);
        if (mine !== token) return;
      }
      rows.forEach((r) => r.classList.remove('on'));
      next.disabled = false;
    }
    playBtn.onclick = play;
    show(
      h('div.card.story', head(), h('p.hint', t('storyListen')), h('div.row.center', playBtn), h('div.story-rows', rows)),
      [next, h('button.btn.link', { type: 'button', onclick: () => { stop(); read(); } }, t('storyReadInstead'))]);
    play();
  }

  function read() {
    phase = 'read';
    show(
      h('div.card.story', head(), h('p.hint', t('storyReadHint')),
        h('div.story-rows', story.lines.map((l) => h('div.story-row.text', l.who ? h('span.story-who', l.who) : null, h('bdi', tl(l.t, course)))))),
      primary(t('storyToQuestions'), questions));
  }

  function questions(i = 0) {
    phase = 'questions';
    asked = true;
    if (i >= story.questions.length) return reveal();
    const q = story.questions[i];
    const next = primary(t('continue'), () => questions(i + 1), true);
    const grid = h('div.choices');
    q.options.forEach((o, k) => {
      const b = h('button.choice', { type: 'button' }, pick(o));
      b.onclick = () => {
        [...grid.children].forEach((c, n) => { c.disabled = true; if (n === q.answer) c.classList.add('right'); });
        if (k === q.answer) correct++;
        else { b.classList.add('wrong'); (q.lines || []).forEach((n) => missed.add(n)); }
        next.disabled = false;
        // (the choice that had the focus is disabled now: the keyboard goes on to Continue, not to <body>)
        next.focus({ preventScroll: true });
      };
      grid.append(b);
    });
    // The conversation can be heard again while answering: understanding is the point, not memory.
    const again = audioOn() && !course.script ? h('button.btn.link.small', { type: 'button', onclick: () => playAll() }, t('storyHearAgain')) : null;
    show(
      [h('div.prompt', h('div.label', t('storyQ', { i: i + 1, n: story.questions.length })), h('div.meaning.big', pick(q.q)), again), grid],
      next);
  }

  function reveal() {
    phase = 'reveal';
    const total = story.questions.length;
    const rows = textRows({ lines: story.lines, course, missed, play: (l) => { if (audioOn()) speak(l.t, course.lang, voice(l.who)); } });
    // Speaking the conversation: the device plays the others, the learner says one character's lines.
    const roles = cast.length ? h('div.story-roles', h('div.label', t('storyRolesLead')),
      h('div.row.wrap', cast.map((who) => h('button.btn.ghost', { type: 'button', onclick: () => away(() => roleplay(who)) }, t('storyBe', { who }))))) : null;
    show(
      h('div.card.story', head(),
        total ? h('div.story-score', t('storyScore', { ok: correct, n: total })) : null,
        // Playing a part is the closest thing to a real conversation here: offered before the text, in view.
        roles,
        // A text message read is one to answer: written to the tutor, which corrects the spelling.
        course.script && writeBack && !story.noReply ? h('div.story-roles.write-back', h('div.label', t('writeBackLead')),
          h('button.btn.ghost', { type: 'button', onclick: () => away(() => writeBack({ correct, total })) }, icon('pen', 18), ' ', t('writeBack'))) : null,
        h('p.hint', t('storyShadow')),
        h('div.story-rows', rows),
        // The whole conversation said after the voice, line by line (js/record.js; null without a recorder),
        // then two lines to work on.
        !course.script && audioOn() ? shadowAll(story.lines, course.lang, { rate: state.settings.rate, voiceOf: voice }) : null,
        shadowBlock({ lines: story.lines, course, missed })),
      // When the text scrolls to a missed line, the offer to play a part (or to write back) stays one tap away.
      (roles || (course.script && writeBack && !story.noReply)) && missed.size ? h('div.row',
        roles ? h('button.btn.link', { type: 'button', onclick: () => roles.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, t('storyPlayPart'))
          : h('button.btn.link', { type: 'button', onclick: () => away(() => writeBack({ correct, total })) }, t('writeBack')),
        primary(t('continue'), () => away(() => done({ correct, total }))))
        : primary(t('continue'), () => away(() => done({ correct, total }))));
    const first = rows.find((r, n) => missed.has(n));
    if (first) requestAnimationFrame(() => first.scrollIntoView({ block: 'center' }));
  }

  // Role-play: line by line, the other characters are spoken; for the learner's character the meaning is
  // shown and the line is said (checked by the recogniser when there is one), then the original is heard.
  async function roleplay(who) {
    phase = 'roleplay';
    const mine = ++token;
    setEnter(null); // (Enter was the reveal's Continue: it must not end the part half-way)
    const log = h('div.story-rows.roleplay');
    const status = h('div.heard', { 'aria-live': 'polite' });
    const foot2 = h('div.row.wrap');
    show(h('div.card.story', head(), h('p.hint', t('storyRoleHint', { who })), log, status), foot2);
    let said = 0, right = 0;
    for (let n = 0; n < story.lines.length; n++) {
      if (mine !== token) return;
      const l = story.lines[n];
      if (l.who !== who) {
        log.append(h('div.story-row.text', l.who ? h('span.story-who', l.who) : null, h('bdi', tl(l.t, course))));
        log.lastChild.scrollIntoView({ block: 'nearest' });
        if (audioOn()) await speak(l.t, course.lang, voice(l.who));
        continue;
      }
      const row = h('div.story-row.text.mine', h('span.story-who', who), h('span.story-text', h('span.sub', pick(l))));
      log.append(row);
      row.scrollIntoView({ block: 'nearest' });
      said++;
      const ok = await yourLine(l, n, status, foot2, mine);
      if (mine !== token) return;
      if (ok) right++;
      row.replaceChildren(h('span.story-who', who), h('span.story-text', h('bdi', tl(l.t, course)), h('span.sub', pick(l))));
      row.classList.add(ok ? 'good' : 'bad');
      if (audioOn()) await speak(l.t, course.lang, voice(l.who));
    }
    if (mine !== token) return;
    status.className = 'heard';
    status.textContent = t('storyRoleDone', { ok: right, n: said });
    foot2.replaceChildren(primary(t('continue'), () => {
      stop();
      done({ correct, total: asked ? story.questions.length : 0, roleplay: { right, said }, roleOnly: !asked });
    }));
  }

  // One line of the learner's: said into the microphone (one free retry), or said aloud and checked by the
  // learner against the line, which is shown first. A part played from the Talk tab starts before the text
  // has been on screen at all: a verdict on a line not seen would be a guess, and so would its score.
  // The line is right in every wording the course takes for it: its own listed ones (`alt`) and, where it is
  // practised as a sentence of the learner's own, the other wordings found for it (js/courses.js) — never
  // with the learner's name in it (the line is the character's). After the second miss the line is shown with
  // what was heard, and the learner says whether they had it: a recogniser that misheard twice must not fail it.
  function yourLine(l, n, status, foot2, mine) {
    const targets = lineTargets(course, unit, n);
    return new Promise((resolve) => {
      status.className = 'heard';
      status.textContent = '';
      let mic = null;
      const finish = (ok) => { listening?.stop(); listening = null; setEnter(null); foot2.replaceChildren(); resolve(ok); };
      // The line, then the learner's own verdict: after "Show answer", without a microphone, and when the
      // recogniser fails (offline, no permission) — a broken recogniser must not fail every line. note: why
      // the microphone did not check it, above the line (the learner has just said it). Enter gives no
      // verdict: that is the learner's to choose.
      const showLine = (note = '') => {
        listening?.stop();
        listening = null;
        mic?.classList.remove('live');
        status.className = 'heard';
        status.replaceChildren(note ? h('div.heard-note', note) : '', h('bdi', tl(l.st || l.t, course)));
        setEnter(null);
        foot2.replaceChildren(
          h('button.btn.bad', { type: 'button', onclick: () => finish(false) }, t('notYet')),
          h('button.btn.good', { type: 'button', onclick: () => finish(true) }, t('gotItSelf')));
      };
      // Without a recogniser: said aloud first, then the line on "Show answer".
      const sayAloud = () => {
        status.className = 'heard';
        status.textContent = t('storySayIt');
        const show = primary(t('showAnswer'), () => showLine());
        show.classList.add('rp-show');
        foot2.replaceChildren(show);
      };
      if (canRecognize && state.settings.mic !== false) {
        let tries = 0;
        mic = h('button.mic.small', { type: 'button', 'aria-label': t('tapSpeak') }, icon('mic', 30));
        mic.onclick = () => {
          if (listening) return listening.stop();
          stopSpeaking();
          mic.classList.add('live');
          status.textContent = t('listening');
          const rec = (listening = recognize(course.lang, (x) => { status.textContent = x; }));
          rec.promise.then((guesses) => {
            if (listening !== rec || mine !== token) return;
            listening = null;
            mic.classList.remove('live');
            if (!guesses.length) { status.textContent = t('heardNothing'); return; }
            const r = checkSpoken(guesses, targets, course.lang, course.lexicon, { prompt: l.en, ownName: false });
            if (r.ok) { status.textContent = ''; finish(true); return; }
            tries++;
            if (tries >= 2) { showLine(`${t('heard')} "${r.heard}"`); return; }
            status.className = 'heard retry';
            status.textContent = t('heardRetry', { heard: r.heard });
          }).catch((e) => {
            if (listening !== rec || mine !== token) return;
            listening = null;
            mic.classList.remove('live');
            showLine(t(e.message === 'network' ? 'micNetwork' : 'micError'));
          });
        };
        foot2.replaceChildren(mic, h('button.btn.link', { type: 'button', onclick: () => showLine() }, t('showAnswer')));
      } else {
        sayAloud();
      }
    });
  }

  // The whole conversation again, from the question screen.
  async function playAll() {
    const mine = ++token;
    stopSpeaking();
    for (const l of story.lines) {
      const ok = await speak(l.t, course.lang, voice(l.who));
      if (mine !== token || !ok) return;
    }
  }

  // Stops what plays, and what records: the reveal's "Shadow the whole conversation" and a take of one of
  // its "Record" buttons. Left to itself, js/record.js stops them only once their part of the screen is
  // gone, up to 400 ms later — the shadowing then silences the voice, by then the role-play's first line or
  // the next step's — and keeps the microphone open meanwhile. record.js has no stop for other screens to
  // call, so their own Stop buttons do it. A take stopped by its button goes on to be compared unless its
  // box has left the screen: it is taken off, as the screen is being left (takes: false, when sound is
  // switched off, leaves takes alone). Returns whether something was recording.
  function stop({ takes = true } = {}) {
    token++;
    listening?.stop();
    listening = null;
    const shadow = [...body.querySelectorAll('.rec-sh-stop:not([hidden])')];
    const live = takes ? [...body.querySelectorAll('.rec-btn.live')] : [];
    shadow.forEach((b) => b.click());
    live.forEach((b) => { b.click(); b.closest('.rec-box')?.remove(); });
    stopSpeaking();
    return shadow.length + live.length > 0;
  }

  // Leaves the reveal for what comes next (a part to play, the next step, the tutor). After a recording, a
  // moment later: its microphone is let go just after it stops, and record.js's rule is that nothing is
  // said while a microphone is open (iOS turns the voice down then). Leaving another way meanwhile (the
  // close button, another choice) cancels it.
  function away(fn) {
    if (!stop()) return fn();
    const mine = token;
    setTimeout(() => { if (mine === token) fn(); }, MIC_GAP);
  }

  // Sound was switched off: whatever is playing stops, and a story that was being listened to is read.
  function mute() {
    stop({ takes: false });
    if (phase === 'listen') read();
  }

  if (role && cast.includes(role)) roleplay(role);
  else if (audioOn() && !course.script) listen();
  else read();
  return { stop, mute };
}

// Where a story opened from another screen returns to: the Talk tab or the Listen screen (back in history,
// as they opened it), otherwise the course map at its unit.
const RETURNS = ['talk', 'listen'];

// Replaying a story from the course map, the Talk tab (role: a part to play at once) or the Listen screen.
export function storyView({ unit: unitId, role = null, from = null }) {
  const course = COURSES[state.course];
  const unit = course.unitById[unitId];
  const cs = courseState(course.id, course.defaultProfile);
  const back = RETURNS.includes(from) ? from : 'course?unit=' + unitId;
  const body = h('div.s-body');
  const foot = h('div.s-foot');
  const root = h('div.session',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave(back) }, icon('x'))),
    body, foot);
  // (named by the phase on screen; each phase starts at its heading or question: renderStory show())
  const region = stepRegion(root, body, foot, t(course.script ? 'storyText' : 'storyTalk'));
  // A story opens only once its unit has been learned — also when the address is typed by hand.
  if (!unit || !unit.story || !storyUnlocked(unit, cs)) { go('course'); return root; }
  let enter = null;
  const onKey = (e) => {
    if (e.key !== 'Enter' || !enter || e.repeat) return;
    // A focused button or link keeps its own Enter behaviour, as in a session.
    if (e.target.closest && e.target.closest('button, a, select, summary')) return;
    e.preventDefault();
    enter();
  };
  document.addEventListener('keydown', onKey);
  // Time spent with a story counts as practice (capped like a session step), also from the course map — as
  // connected listening (reading, in the literacy course). A part played from the start is speaking a
  // learned script: practice time, but neither connected listening nor open speaking.
  const playing = !!role && !course.script && partsOf(unit.story.lines).includes(role);
  const kind = playing ? null : course.script ? 'reading' : 'listen';
  let since = Date.now();
  const book = () => { const now = Date.now(); addTime(Math.min(240000, Math.max(0, now - since)), course.id, now, kind); since = now; save(); };
  // A story heard again from here is a re-listen: its card is rated from the questions (js/listen.js).
  syncCards(course, cs);
  const finish = ({ correct, total }) => {
    const first = !cs.stories?.[unit.id];
    completeStory(course, cs, unit, { correct, total });
    heardStory(course, cs, unit.id, { correct, total }, { first });
  };
  const ctl = renderStory({
    unit, course, body, foot, audio: state.settings.audio, role: playing ? role : null,
    setEnter: (fn) => { enter = fn; },
    done: ({ correct, total, roleOnly }) => {
      book();
      // A part played without the questions: the story is not marked heard, nor its re-listen rated.
      if (!roleOnly) finish({ correct, total });
      save();
      leave(back);
    },
    writeBack: aiReady() ? ({ correct, total }) => {
      book();
      finish({ correct, total });
      save();
      go('tutor?reply=' + unit.id);
    } : null,
  });
  root._cleanup = () => { document.removeEventListener('keydown', onKey); ctl.stop(); region.stop(); book(); };
  return root;
}
