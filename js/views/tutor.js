// Optional AI conversation partner. Needs the learner's own API key (Settings); everything else works without it.

import { h, icon, tl, go, toast } from '../ui.js';
import { t, SCENARIOS } from '../i18n.js';
import { state, courseState, addTime, save } from '../store.js';
import { COURSES } from '../courses.js';
import { aiReady, ask, aiProblem, tutorSystem, parseTutor } from '../ai.js';
import { speak, canRecognize, recognize } from '../tts.js';
import { keyRow } from './parts.js';

const chats = {}; // per course, kept while the app stays open

// Model text, shown as text: markdown emphasis removed, and runs of Latin or Cyrillic script isolated so
// that their punctuation stays in place inside a Hebrew sentence.
function mixed(text, course) {
  const clean = String(text).replace(/\*\*(.+?)\*\*/g, '$1').replace(/(^|\s)\*(\S.*?)\*(?=\s|$)/g, '$1$2').replace(/^#+\s*/gm, '');
  if (state.ui !== 'he') return clean;
  return clean.split(/([A-Za-z\u00C0-\u024F\u0400-\u04FF¿¡"«»„“][^\u0590-\u05FF\n]*[A-Za-z\u00C0-\u024F\u0400-\u04FF.!?"»”]|[A-Za-z\u00C0-\u024F\u0400-\u04FF])/)
    .flatMap((part, i) => {
      if (!(i % 2)) return [part];
      // A single foreign word that ends a Hebrew sentence ("…על ה-ó.") keeps its full stop on the Hebrew side.
      const stop = /^\S*[^\s.]\.$/.test(part) ? '.' : '';
      return [h('bdi', { lang: course.lang, dir: 'ltr' }, stop ? part.slice(0, -1) : part), stop];
    });
}

export function tutorView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);

  if (!aiReady()) {
    return h('div.page',
      h('header.top', h('h1', t('navTutor'))),
      h('section.card.empty', icon('chat', 32), h('p', t('tutorOff')), h('p.hint', t('tutorOffHint')),
        h('button.btn.primary', { type: 'button', onclick: () => go('settings') }, t('openSettings'))));
  }

  const chat = (chats[course.id] ||= { scenario: 0, turns: [] });
  const known = course.items.filter((i) => cs.intro[i.id] && i.k !== 'l').map((i) => i.t);
  const list = h('div.chat');
  const input = h('input.answer', {
    type: 'text', lang: course.lang, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false,
    enterKeyHint: 'send', placeholder: t('tutorPlaceholder', { lang: course.name[ui] }),
  });
  let rec = null;
  const voice = () => ({ rate: state.settings.rate, voice: state.settings.voices[course.id] || '' });

  function paint() {
    list.replaceChildren(...chat.turns.filter((m) => !m.hidden).map((m) => {
      if (m.role === 'error') {
        return h('div.bubble.them.error', h('div', t(m.key), m.detail ? ' ' + m.detail : ''),
          m.key === 'aiBadKey' ? h('button.btn.link.small', { type: 'button', onclick: () => go('settings') }, t('openSettings')) : null);
      }
      if (m.role === 'user') {
        return h('div.bubble.me', h('bdi', m.text),
          m.feedback ? h('div.bubble-fb' + (m.feedback.trim() === '✓' ? '.fine' : ''), mixed(m.feedback, course)) : null);
      }
      const gloss = h('div.bubble-gloss', { hidden: true }, m.gloss);
      return h('div.bubble.them',
        h('div.row', tl(m.reply, course),
          h('button.icon-btn', { type: 'button', 'aria-label': t('aPlay'), onclick: () => speak(m.reply, course.lang, voice()) }, icon('play', 18))),
        m.gloss ? h('button.btn.link.small', { type: 'button', onclick: () => { gloss.hidden = !gloss.hidden; } }, t('translation')) : null,
        gloss);
    }), ...(chat.busy ? [h('div.bubble.them.typing', { role: 'status', 'aria-label': '…' }, h('i'), h('i'), h('i'))] : []));
    list.scrollTop = list.scrollHeight;
  }
  // A reply can arrive after the learner has left this screen and come back: it then redraws the screen
  // that is showing now, and it is only spoken while the tutor is on screen.
  const view = (chat.view = { paint, input, alive: true });
  const repaint = () => { if (chat.view.alive) chat.view.paint(); };

  async function send(text, hidden = false) {
    if (chat.busy || !text.trim()) return;
    chat.busy = true;
    const run = chat.run || 0;
    const mine = { role: 'user', text, hidden };
    chat.turns.push(mine);
    repaint();
    const t0 = Date.now();
    try {
      const raw = await ask({
        system: tutorSystem({ course, known, ui, scenario: SCENARIOS[chat.scenario].en }),
        messages: chat.turns.filter((m) => !m.local).map((m) => ({ role: m.role, content: m.role === 'user' ? m.text : m.raw })),
      });
      if ((chat.run || 0) !== run) return;
      const parsed = parseTutor(raw);
      if (!hidden && parsed.feedback) mine.feedback = parsed.feedback;
      chat.turns.push({ role: 'assistant', raw, ...parsed });
      // A conversation turn is practice: writing it, waiting and reading the reply (capped like a step).
      if (!hidden) { addTime(Math.min(60000, Date.now() - t0 + 15000), course.id); save(); }
      if (state.settings.audio && chat.view.alive) speak(parsed.reply, course.lang, voice());
    } catch (e) {
      if ((chat.run || 0) !== run) return;
      chat.turns.pop();
      if (!hidden && chat.view.alive) chat.view.input.value = text;
      const [key, detail] = aiProblem(e);
      // Shown in the conversation itself (a toast would cover the composer and vanish).
      chat.turns.push({ role: 'error', key, detail, local: true });
    }
    chat.busy = false;
    repaint();
  }

  function start(i) {
    chat.scenario = i;
    chat.turns = [];
    chat.run = (chat.run || 0) + 1;
    chat.busy = false;
    paint();
    send('(Begin the conversation.)', true);
  }

  const submit = () => {
    const text = input.value;
    input.value = '';
    send(text);
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  // A new alphabet gets the same on-screen keyboard as the exercises.
  const kb = h('div.tutor-kb');
  const drawKb = () => kb.replaceChildren(keyRow(input, course, (sys) => { state.settings.sysKb = sys; save(); drawKb(); input.focus(); }) || '');
  drawKb();

  // In the spelling course the learner already speaks: writing is the practice, so no microphone here.
  const micBtn = canRecognize && !course.script ? h('button.icon-btn', {
    type: 'button', 'aria-label': t('tapSpeak'),
    onclick: () => {
      if (rec) return rec.stop();
      micBtn.classList.add('live');
      rec = recognize(course.lang, (s) => { input.value = s; });
      rec.promise.then((g) => { if (g[0]) input.value = g[0]; }).catch(() => toast(t('micError')))
        .finally(() => { rec = null; micBtn.classList.remove('live'); });
    },
  }, icon('mic')) : null;

  const scen = h('div.chips', SCENARIOS.map((s, i) => h('button.chip' + (i === chat.scenario && chat.turns.length ? '.on' : ''), {
    type: 'button',
    onclick: () => {
      if (chat.turns.filter((m) => m.role === 'user' && !m.hidden).length && !confirm(t('newChat'))) return;
      [...scen.children].forEach((c, k) => c.classList.toggle('on', k === i));
      start(i);
    },
  }, s[ui])));

  const root = h('div.page.tutor',
    h('header.top', h('h1', t('navTutor')), h('div.sub', course.name[ui])),
    h('p.hint', t(course.script ? 'tutorPickScript' : 'tutorPick')), scen, list,
    h('div.chat-input', micBtn, input, h('button.btn.primary', { type: 'button', onclick: submit }, t('send'))), kb);
  root._cleanup = () => { view.alive = false; rec?.stop(); };
  paint();
  return root;
}
