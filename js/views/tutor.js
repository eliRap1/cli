// Optional AI conversation partner. Needs the learner's own API key (Settings); everything else works without it.

import { h, icon, tl, go, toast } from '../ui.js';
import { t, SCENARIOS } from '../i18n.js';
import { state, courseState } from '../store.js';
import { COURSES } from '../courses.js';
import { aiReady, ask, tutorSystem, parseTutor } from '../ai.js';
import { speak, canRecognize, recognize } from '../tts.js';

const chats = {}; // per course, kept while the app stays open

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
  const known = course.items.filter((i) => cs.intro[i.id] && i.k !== 'l').slice(-160).map((i) => i.t);
  const list = h('div.chat');
  const input = h('input.answer', {
    type: 'text', lang: course.lang, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', spellcheck: false,
    enterKeyHint: 'send', placeholder: t('tutorPlaceholder', { lang: course.name[ui] }),
  });
  let busy = false, rec = null;
  const voice = () => ({ rate: state.settings.rate, voice: state.settings.voices[course.id] || '' });

  function paint() {
    list.replaceChildren(...chat.turns.filter((m) => !m.hidden).map((m) => {
      if (m.role === 'user') {
        return h('div.bubble.me', h('bdi', m.text),
          m.feedback ? h('div.bubble-fb' + (m.feedback.trim() === '✓' ? '.fine' : ''), m.feedback) : null);
      }
      const gloss = h('div.bubble-gloss', { hidden: true }, m.gloss);
      return h('div.bubble.them',
        h('div.row', tl(m.reply, course),
          h('button.icon-btn', { type: 'button', 'aria-label': t('aPlay'), onclick: () => speak(m.reply, course.lang, voice()) }, icon('play', 18))),
        m.gloss ? h('button.btn.link.small', { type: 'button', onclick: () => { gloss.hidden = !gloss.hidden; } }, t('translation')) : null,
        gloss);
    }), ...(busy ? [h('div.bubble.them.typing', { role: 'status', 'aria-label': '…' }, h('i'), h('i'), h('i'))] : []));
    list.scrollTop = list.scrollHeight;
  }

  async function send(text, hidden = false) {
    if (busy || !text.trim()) return;
    busy = true;
    const run = chat.run || 0;
    const mine = { role: 'user', text, hidden };
    chat.turns.push(mine);
    paint();
    try {
      const raw = await ask({
        system: tutorSystem({ course, known, ui, scenario: SCENARIOS[chat.scenario].en }),
        messages: chat.turns.map((m) => ({ role: m.role, content: m.role === 'user' ? m.text : m.raw })),
      });
      if ((chat.run || 0) !== run) return;
      const parsed = parseTutor(raw);
      if (!hidden && parsed.feedback) mine.feedback = parsed.feedback;
      chat.turns.push({ role: 'assistant', raw, ...parsed });
      if (state.settings.audio) speak(parsed.reply, course.lang, voice());
    } catch (e) {
      if ((chat.run || 0) !== run) return;
      chat.turns.pop();
      if (!hidden) input.value = text;
      toast(e.status === 401 ? t('aiBadKey') : e.message === 'refusal' ? t('aiRefused') : t('aiError') + ' ' + e.message);
    }
    busy = false;
    paint();
  }

  function start(i) {
    chat.scenario = i;
    chat.turns = [];
    chat.run = (chat.run || 0) + 1;
    busy = false;
    paint();
    send('(Begin the conversation.)', true);
  }

  const submit = () => {
    const text = input.value;
    input.value = '';
    send(text);
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  const micBtn = canRecognize ? h('button.icon-btn', {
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
    onclick: () => { [...scen.children].forEach((c, k) => c.classList.toggle('on', k === i)); start(i); },
  }, s[ui])));

  const root = h('div.page.tutor',
    h('header.top', h('h1', t('navTutor')), h('div.sub', course.name[ui])),
    h('p.hint', t('tutorPick')), scen, list,
    h('div.chat-input', micBtn, input, h('button.btn.primary', { type: 'button', onclick: submit }, t('send'))));
  root._cleanup = () => rec?.stop();
  paint();
  return root;
}
