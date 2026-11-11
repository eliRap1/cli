// Optional AI conversation partner. Needs the learner's own API key (Settings); everything else works without it.

import { h, icon, tl, go, toast, mixed } from '../ui.js';
import { t, SCENARIOS } from '../i18n.js';
import { state, courseState, addTime, save } from '../store.js';
import { COURSES } from '../courses.js';
import { aiReady, ask, aiProblem, tutorSystem, parseTutor } from '../ai.js';
import { speak, canRecognize, recognize } from '../tts.js';
import { keyRow } from './parts.js';

const chats = {}; // per course, kept while the app stays open

// reply: a unit id — answer that unit's reading text (a message) in writing, from the story view.
export function tutorView({ reply = '' } = {}) {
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
          ['aiBadKey', 'aiModel'].includes(m.key) ? h('button.btn.link.small', { type: 'button', onclick: () => go('settings') }, t(m.key === 'aiModel' ? 'goSettings' : 'openSettings')) : null);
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
    // A reply is read from its start; when the learner's message above it got corrections, those come first
    // (the reply follows right below them).
    const bubbles = [...list.querySelectorAll('.bubble')];
    const lastThem = bubbles.filter((b) => b.matches('.them')).pop();
    const before = lastThem && bubbles[bubbles.indexOf(lastThem) - 1];
    const from = before && before.matches('.me') && before.querySelector('.bubble-fb:not(.fine)') ? before : lastThem;
    list.scrollTop = from && !chat.busy ? Math.max(0, from.offsetTop - list.offsetTop - 8) : list.scrollHeight;
    // Nothing can be sent while a reply is on its way.
    if (chat.view?.send) chat.view.send.disabled = !!chat.busy;
    // Once the learner is talking, the situation picker folds away behind one link.
    if (chat.view?.picker) chat.view.picker.hidden = (chat.scenario < 0 || chat.turns.some((m) => m.role === 'user' && !m.hidden)) && !chat.picking;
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
        system: tutorSystem({ course, known, ui, scenario: chat.scenario < 0 ? chat.custom.en : (course.scenarios?.length ? course.scenarios : SCENARIOS)[chat.scenario].en }),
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
    chat.reply = '';
    chat.view?.quote?.remove();
    chat.turns = [];
    chat.run = (chat.run || 0) + 1;
    chat.busy = false;
    paint();
    send('(Begin the conversation.)', true);
  }

  const submit = () => {
    if (chat.busy) return; // the text stays in the box until it can be sent
    chat.view?.fold?.();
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

  // A course can bring its own situations (Russian: text messages with family).
  const situations = course.scenarios?.length ? course.scenarios : SCENARIOS;
  if (chat.scenario >= situations.length) chat.scenario = 0;
  // Writing back to a text just read: that text is the situation, and the learner writes first.
  const story = reply && course.script ? course.unitById[reply]?.story : null;
  if (story && chat.reply !== reply) {
    chat.reply = reply;
    chat.scenario = -1;
    // Whom the reply goes to: the writer of the last message (a diary has none: then its writer).
    const writer = [...story.lines].reverse().find((l) => l.who)?.who;
    chat.custom = { en: `The learner has just read this text: "${story.lines.map((l) => (l.who ? l.who + ': ' : '') + l.t).join(' ')}". They now write a reply to ${writer ? writer + ', who wrote the last message' : 'the person who wrote it'}, as if they had received it. Answer their reply as ${writer || 'that person'}.` };
    chat.turns = [];
    chat.run = (chat.run || 0) + 1;
    chat.busy = false;
  }
  const scen = h('div.chips', situations.map((s, i) => h('button.chip' + (i === chat.scenario && chat.turns.length ? '.on' : ''), {
    type: 'button',
    onclick: () => {
      if (chat.turns.filter((m) => m.role === 'user' && !m.hidden).length && !confirm(t('newChat'))) return;
      [...scen.children].forEach((c, k) => c.classList.toggle('on', k === i));
      chat.picking = false;
      start(i);
    },
  }, s[ui])));
  const picker = h('div.tutor-pick', h('p.hint', t(course.script ? 'tutorPickScript' : 'tutorPick')), scen);
  const again = h('button.btn.link.small.tutor-new', {
    type: 'button', onclick: () => { chat.picking = !chat.picking; paint(); },
  }, t('tutorNew'));
  const sendBtn = h('button.btn.primary', { type: 'button', onclick: submit }, t('send'));
  view.send = sendBtn;
  view.picker = picker;

  // The message being answered stays in view above the conversation.
  // Folded to its last line (the one to answer) so the keyboard and the conversation keep their room;
  // one tap shows the whole text.
  const quoteLines = chat.scenario < 0 && chat.reply ? course.unitById[chat.reply]?.story?.lines || [] : [];
  const toggle = h('button.btn.link.small', {
    type: 'button',
    onclick: () => { quote.classList.toggle('folded'); toggle.textContent = t(quote.classList.contains('folded') ? 'writeBackAll' : 'writeBackLess'); },
  }, t('writeBackAll'));
  const quote = quoteLines.length ? h('div.card.reply-to.folded',
    h('div.reply-head', h('div.label', t('writeBackTo')), toggle),
    h('div.reply-body', quoteLines.map((l) => h('div.reply-line', { dir: 'ltr', lang: course.lang }, l.who ? h('b', l.who + ': ') : null, tl(l.st || l.t, course))))) : null;
  if (quote) {
    // While answering a message the situation picker's link is not needed, and the quote folds again once
    // the learner has written, to leave the conversation its room.
    again.hidden = true;
    view.fold = () => { quote.classList.add('folded'); toggle.textContent = t('writeBackAll'); };
  }
  view.quote = quote;
  const root = h('div.page.tutor',
    h('header.top', h('h1', t('navTutor')), h('div.sub', course.name[ui])),
    picker, again, quote, list,
    h('div.chat-input', micBtn, input, sendBtn), kb);
  root._cleanup = () => { view.alive = false; rec?.stop(); };
  paint();
  return root;
}
