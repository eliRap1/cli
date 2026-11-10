// A unit's story: connected language made of words the learner already knows.
// Order matters: understand it cold (listen, or read for script courses) → answer questions about what
// happened → only then see the text with translations and say it along. Used inside a session and
// from the course map.

import { h, icon, tl, toast, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState } from '../store.js';
import { COURSES } from '../courses.js';
import { completeStory, storyUnlocked } from '../engine.js';
import { speak, stopSpeaking } from '../tts.js';

const pick = (o) => o[state.ui] || o.en;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// body / foot: containers to render into. audio: whether sound may be used — a value, or a function
// when the setting can change while the story is open. setEnter(fn): binds the Enter key to the current
// main action. done({ correct, total }) ends it. Returns { stop, mute }.
export function renderStory({ unit, course, body, foot, audio, setEnter, done }) {
  const story = unit.story;
  const audioOn = () => (typeof audio === 'function' ? audio() : audio);
  let phase = '';
  const speakers = [...new Set(story.lines.map((l) => l.who).filter(Boolean))];
  const voice = (who) => ({
    rate: state.settings.rate,
    voice: state.settings.voices[course.id] || '',
    // One device voice has to play everyone: a small pitch shift is enough to tell speakers apart.
    pitch: speakers.indexOf(who) % 2 ? 0.8 : 1.1,
  });
  let token = 0;
  let correct = 0;

  const primary = (label, fn, disabled = false) => {
    const b = h('button.btn.primary', { type: 'button', onclick: () => fn(), disabled }, label);
    setEnter(() => { if (!b.disabled) fn(); });
    return b;
  };
  const show = (bodyKids, footKids) => {
    body.replaceChildren(...[bodyKids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    body.scrollTop = 0;
  };
  const head = () => [
    h('div.eyebrow', t(course.script ? 'storyText' : 'storyTalk'), ' · ', t('storyNew')),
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
    if (i >= story.questions.length) return reveal();
    const q = story.questions[i];
    const next = primary(t('continue'), () => questions(i + 1), true);
    const grid = h('div.choices');
    q.options.forEach((o, k) => {
      const b = h('button.choice', { type: 'button' }, pick(o));
      b.onclick = () => {
        [...grid.children].forEach((c, n) => { c.disabled = true; if (n === q.answer) c.classList.add('right'); });
        if (k === q.answer) correct++;
        else b.classList.add('wrong');
        next.disabled = false;
      };
      grid.append(b);
    });
    show(
      [h('div.prompt', h('div.label', t('storyQ', { i: i + 1, n: story.questions.length })), h('div.meaning.big', pick(q.q))), grid],
      next);
  }

  function reveal() {
    phase = 'reveal';
    const total = story.questions.length;
    show(
      h('div.card.story', head(),
        total ? h('div.story-score', t('storyScore', { ok: correct, n: total })) : null,
        h('p.hint', t('storyShadow')),
        h('div.story-rows', story.lines.map((l) => h('button.story-row.full', {
          type: 'button',
          onclick: () => { if (audioOn()) speak(l.t, course.lang, voice(l.who)); },
        }, l.who ? h('span.story-who', l.who) : null,
        h('span.story-text', h('bdi', tl(l.st || l.t, course, 'b')), h('span.sub', pick(l))))))),
      primary(t('continue'), () => { stop(); done({ correct, total }); }));
  }

  function stop() {
    token++;
    stopSpeaking();
  }

  // Sound was switched off: whatever is playing stops, and a story that was being listened to is read.
  function mute() {
    stop();
    if (phase === 'listen') read();
  }

  if (audioOn() && !course.script) listen();
  else read();
  return { stop, mute };
}

// Replaying a story from the course map.
export function storyView({ unit: unitId }) {
  const course = COURSES[state.course];
  const unit = course.unitById[unitId];
  const cs = courseState(course.id, course.defaultProfile);
  const body = h('div.s-body');
  const foot = h('div.s-foot');
  const root = h('div.session',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('course?unit=' + unitId) }, icon('x')), h('div.bar')),
    body, foot);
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
  const ctl = renderStory({
    unit, course, body, foot, audio: state.settings.audio,
    setEnter: (fn) => { enter = fn; },
    done: ({ correct, total }) => {
      completeStory(course, cs, unit, { correct, total });
      save();
      leave('course?unit=' + unit.id);
    },
  });
  root._cleanup = () => { document.removeEventListener('keydown', onKey); ctl.stop(); };
  return root;
}
