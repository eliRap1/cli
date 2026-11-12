// Optional AI conversation partner. Needs the learner's own API key (Settings); everything else works without it.
// Opened from the Talk tab (js/views/talk.js). Round 2 (W1-T, ROADMAP B18):
//   · Write or Call: in a call the reply is heard first and its words stay hidden until tapped; the learner
//     holds a button while speaking (push-to-talk); corrections of their turn appear once the reply has played.
//   · a formal way of address; "Practise unit N"; situations for a trip;
//   · a correction can be saved as one of the learner's own sentences, with its meaning (engine addOwnItem);
//   · "Make me a text": kept only when the learner knows at least 95% of its words (js/listen.js coverage);
//   · the model in use and what a conversation costs (the cheapest model is the default, js/ai.js).

import { h, icon, tl, go, toast, mixed } from '../ui.js';
import { t, SCENARIOS } from '../i18n.js';
import { state, courseState, addTime, save } from '../store.js';
import { COURSES } from '../courses.js';
import {
  aiReady, ask, aiProblem, tutorSystem, parseTutor, aiModel, modelName, money, estimateCost, costOf,
  addressOf, hasFormal, TRIPS, unitScenario, correctionParts, feedbackText, makeText,
} from '../ai.js';
import { speak, stopSpeaking, canRecognize, recognize } from '../tts.js';
import { addOwnItem, unitOrder } from '../engine.js';
import { keyRow } from './parts.js';

const chats = {}; // per course, kept while the app stays open

// The unit to practise: the newest one whose items have all been met (else the newest begun).
export function practiceUnit(course, cs) {
  const order = unitOrder(course, cs);
  const done = order.filter((u) => u.items.length && u.items.every((i) => cs.intro[i.id]));
  return done[done.length - 1] || order.filter((u) => u.items.some((i) => cs.intro[i.id])).pop() || null;
}
const talkBox = () => {
  const ext = (state.ext ||= {});
  return ext.talk && typeof ext.talk === 'object' && !Array.isArray(ext.talk) ? ext.talk : (ext.talk = {});
};
const back = () => h('a.btn.link.small.tu-back', { href: '#/talk' }, icon('back', 18), ' ', t('tuBack'));

// reply: a unit id — answer that unit's reading text (a message) in writing, from the story view.
export function tutorView({ reply = '' } = {}) {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);

  if (!aiReady()) {
    return h('div.page',
      h('header.top', h('h1', t('navTutor'))),
      back(),
      h('section.card.empty', icon('chat', 32), h('p', t('tutorOff')), h('p.hint', t('tutorOffHint')),
        h('button.btn.primary', { type: 'button', onclick: () => go('settings') }, t('openSettings'))));
  }

  const chat = (chats[course.id] ||= { kind: 'sit', scenario: 0, turns: [], cost: 0 });
  const known = course.items.filter((i) => cs.intro[i.id] && i.k !== 'l').map((i) => i.t);
  const list = h('div.chat');
  const input = h('input.answer', {
    type: 'text', lang: course.lang, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false,
    enterKeyHint: 'send', placeholder: t('tutorPlaceholder', { lang: course.name[ui] }), 'aria-label': t('tutorPlaceholder', { lang: course.name[ui] }),
  });
  let rec = null;
  const voice = () => ({ rate: state.settings.rate, voice: state.settings.voices[course.id] || '' });
  const box = talkBox();
  // A call needs speech recognition, and is for the spoken courses (the spelling course writes).
  const callable = canRecognize && !course.script;
  const isCall = () => callable && !!box.call;
  const model = aiModel();
  const spent = h('p.hint.tu-spent', { 'aria-live': 'polite' });
  const onUsage = (usage, m) => { chat.cost = (chat.cost || 0) + costOf(usage, m); };

  function paint() {
    list.replaceChildren(...chat.turns.filter((m) => !m.hidden).map((m) => {
      if (m.role === 'error') {
        return h('div.bubble.them.error', h('div', t(m.key, m.vars), m.detail ? ' ' + m.detail : ''),
          ['aiBadKey', 'aiModel'].includes(m.key) ? h('button.btn.link.small', { type: 'button', onclick: () => go('settings') }, t(m.key === 'aiModel' ? 'goSettings' : 'openSettings')) : null);
      }
      if (m.role === 'text') return textCard(m);
      if (m.role === 'user') {
        // In a call, the corrections of a turn come after the reply has been heard.
        const fb = m.feedback && !m.fbHold ? m.feedback : '';
        const fix = fb && fb.trim() !== '✓' ? correctionParts(fb) : null;
        return h('div.bubble.me', h('bdi', m.text),
          fb ? h('div.bubble-fb' + (fb.trim() === '✓' ? '.fine' : ''), mixed(feedbackText(fb), course)) : null,
          fix ? h('button.btn.link.small.tu-save', {
            type: 'button', disabled: !!m.saved,
            onclick: () => {
              // (with its meaning, so it is asked from its meaning like any sentence; without one it would
              // only be heard and read back)
              const it = addOwnItem(course, { t: fix.t, ...(fix.tr ? { [ui === 'he' ? 'he' : 'en']: fix.tr } : {}), from: 'tutor' });
              if (it) { m.saved = true; toast(t('saySaved')); paint(); }
            },
          }, t(m.saved ? 'saySaved' : 'tuSaveFix')) : null);
      }
      const gloss = h('div.bubble-gloss', { hidden: true }, m.gloss);
      const hear = h('button.icon-btn', { type: 'button', 'aria-label': t('aPlay'), onclick: () => speak(m.reply, course.lang, voice()) }, icon('play', 18));
      if (m.call && !m.shown) {
        return h('div.bubble.them.tu-hidden', h('div.row', hear,
          h('button.btn.link.small', { type: 'button', onclick: () => { m.shown = true; paint(); } }, t('tuShowText'))));
      }
      return h('div.bubble.them',
        h('div.row', tl(m.reply, course), hear),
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
    if (chat.view?.talk) chat.view.talk.disabled = !!chat.busy;
    // Once the learner is talking, the situation picker folds away behind one link.
    if (chat.view?.picker) chat.view.picker.hidden = (chat.kind === 'reply' || chat.turns.some((m) => m.role === 'user' && !m.hidden)) && !chat.picking;
    if (chat.view?.callHint) chat.view.callHint.hidden = chat.turns.some((m) => m.role === 'user' && !m.hidden);
    spent.textContent = chat.cost > 0 ? t('tuSpent', { cost: chat.cost < 0.005 ? t('tuUnderCent') : t('tuAbout', { cost: money(chat.cost) }) }) : '';
  }
  // A reply can arrive after the learner has left this screen and come back: it then redraws the screen
  // that is showing now, and it is only spoken while the tutor is on screen.
  const view = (chat.view = { paint, input, alive: true });
  const repaint = () => { if (chat.view.alive) chat.view.paint(); };

  // "Make me a text": the text, its translation a tap away, played line by line.
  function textCard(m) {
    const rows = m.lines.map((l) => {
      const tr = h('span.sub', { hidden: true }, l.tr);
      return h('button.story-row.full', { type: 'button', onclick: () => { tr.hidden = !tr.hidden; speak(l.t, course.lang, voice()); } },
        l.who ? h('span.story-who', l.who) : null, h('span.story-text', h('bdi', tl(l.t, course, 'b')), tr));
    });
    const playAll = async () => { for (const l of m.lines) { if (!chat.view.alive) return; if (!(await speak(l.t, course.lang, voice()))) return; } };
    return h('div.card.tu-text',
      h('div.label', t('tuTextTitle')),
      h('p.hint', t('tuTextKnown', { pct: Math.floor(m.share * 100) })),
      h('button.btn.ghost.small', { type: 'button', onclick: playAll }, icon('play', 18), ' ', t('tuPlayText')),
      h('div.story-rows', rows));
  }

  function scenarioText() {
    if (chat.kind === 'reply' || chat.kind === 'unit' || chat.kind === 'trip') return chat.custom?.en || '';
    return situations[chat.scenario]?.en || situations[0].en;
  }

  async function send(text, hidden = false) {
    if (chat.busy || !text.trim()) return;
    chat.busy = true;
    const run = chat.run || 0;
    const call = isCall();
    const mine = { role: 'user', text, hidden };
    chat.turns.push(mine);
    repaint();
    const t0 = Date.now();
    try {
      const raw = await ask({
        system: tutorSystem({ course, known, ui, scenario: scenarioText(), formal: !!box.formal && hasFormal(course.id), me: state.ext.me || null }),
        messages: chat.turns.filter((m) => !m.local).map((m) => ({ role: m.role, content: m.role === 'user' ? m.text : m.raw })),
        onUsage,
      });
      if ((chat.run || 0) !== run) return;
      const parsed = parseTutor(raw);
      const them = { role: 'assistant', raw, ...parsed };
      if (!hidden && parsed.feedback) mine.feedback = parsed.feedback;
      chat.turns.push(them);
      // A conversation turn is practice: writing it, waiting and reading the reply (capped like a step) —
      // in a call, open speaking (ROADMAP B19).
      if (!hidden) { addTime(Math.min(60000, Date.now() - t0 + 15000), course.id, Date.now(), call ? 'speak-open' : null); save(); }
      if (call) {
        // Heard first, the words hidden; the corrections once it has been heard. With no sound (or no voice
        // on the phone), the words are shown at once.
        them.call = true;
        mine.fbHold = !hidden;
        if (state.settings.audio !== false && chat.view.alive) {
          speak(parsed.reply, course.lang, voice()).then((ok) => { if (!ok) them.shown = true; mine.fbHold = false; repaint(); });
        } else {
          them.shown = true;
          mine.fbHold = false;
        }
      } else if (state.settings.audio && chat.view.alive) speak(parsed.reply, course.lang, voice());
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

  // kind: 'sit' (situation i), 'unit', 'trip' (TRIPS[i]); the custom text for the last two.
  function start(kind, i = 0) {
    chat.kind = kind;
    chat.scenario = kind === 'sit' ? i : -1;
    chat.pick = kind + i;
    if (kind === 'unit') { const u = practiceUnit(course, cs); chat.custom = { en: u ? unitScenario(course, u) : situations[0].en }; }
    if (kind === 'trip') chat.custom = { en: TRIPS[i].en };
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

  // ── a call: hold to talk ──
  const callStatus = h('div.heard', { 'aria-live': 'polite' });
  const talk = h('button.mic.small.tu-talk', { type: 'button', 'aria-label': t('tuHold') }, icon('mic', 30));
  view.talk = talk;
  let callRec = null;
  const hold = () => {
    if (callRec || chat.busy) return;
    stopSpeaking();
    talk.classList.add('live');
    callStatus.className = 'heard';
    callStatus.textContent = t('listening');
    const r = (callRec = recognize(course.lang, (s) => { callStatus.textContent = s; }));
    r.promise.then((g) => {
      const said = (g[0] || '').trim();
      if (!chat.view.alive) return;
      callStatus.textContent = said ? '' : t('heardNothing');
      if (said) { chat.view?.fold?.(); send(said); }
    }).catch((e) => { if (chat.view.alive) callStatus.textContent = t(e.message === 'network' ? 'micNetwork' : 'micError'); })
      .finally(() => { if (callRec === r) callRec = null; talk.classList.remove('live'); });
  };
  const release = () => callRec?.stop();
  // Touch and mouse: held down while speaking. A keyboard or switch (a click with no pointer): one press
  // starts, the next ends.
  talk.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    // (kept while the finger slides off the button)
    try { talk.setPointerCapture(e.pointerId); } catch { /* no pointer to capture */ }
    hold();
  });
  for (const ev of ['pointerup', 'pointercancel']) talk.addEventListener(ev, release);
  talk.addEventListener('click', (e) => { if (e.detail === 0) { if (callRec) release(); else hold(); } });
  talk.addEventListener('contextmenu', (e) => e.preventDefault());
  // (how a call works is said until the learner has spoken)
  const callHint = h('p.hint', t('tuCallHint'));
  view.callHint = callHint;
  const callArea = h('div.tu-call', h('div.tu-hold', talk, h('div.tu-hold-txt', h('div.tu-hold-label', t('tuHold')), callStatus)),
    callHint, state.settings.audio === false ? h('p.hint', t('tuCallNoSound')) : null);

  // A course can bring its own situations (Russian: text messages with family).
  const situations = course.scenarios?.length ? course.scenarios : SCENARIOS;
  if (chat.scenario >= situations.length) chat.scenario = 0;
  // Writing back to a text just read: that text is the situation, and the learner writes first.
  const story = reply && course.script ? course.unitById[reply]?.story : null;
  if (story && chat.reply !== reply) {
    chat.reply = reply;
    chat.kind = 'reply';
    chat.scenario = -1;
    // Whom the reply goes to: the writer of the last message (a diary has none: then its writer).
    const writer = [...story.lines].reverse().find((l) => l.who)?.who;
    chat.custom = { en: `The learner has just read this text: "${story.lines.map((l) => (l.who ? l.who + ': ' : '') + l.t).join(' ')}". They now write a reply to ${writer ? writer + ', who wrote the last message' : 'the person who wrote it'}, as if they had received it. Answer their reply as ${writer || 'that person'}.` };
    chat.turns = [];
    chat.run = (chat.run || 0) + 1;
    chat.busy = false;
  }
  const started = () => chat.turns.filter((m) => m.role === 'user' && !m.hidden).length;
  const chip = (label, key, go1, cls = '') => h('button.chip' + cls + (key === chat.pick && chat.turns.length ? '.on' : ''), {
    type: 'button', 'aria-pressed': String(key === chat.pick && chat.turns.length > 0),
    onclick: (e) => {
      if (started() && !confirm(t('newChat'))) return;
      picker.querySelectorAll('.chip').forEach((c) => { c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); });
      e.currentTarget.classList.add('on');
      e.currentTarget.setAttribute('aria-pressed', 'true');
      chat.picking = false;
      go1();
    },
  }, label);
  if (chat.kind === 'sit' && chat.pick == null) chat.pick = 'sit' + chat.scenario;
  const scen = h('div.chips', situations.map((s, i) => chip(s[ui], 'sit' + i, () => start('sit', i))));
  const unit = practiceUnit(course, cs);
  const more = h('div.chips.tu-more',
    unit ? chip(t('tuUnit', { n: unit.index + 1 }), 'unit0', () => start('unit'), '.tu-unit') : null,
    course.script ? null : TRIPS.map((tr, i) => chip(t(tr.key), 'trip' + i, () => start('trip', i), '.tu-trip')));
  const formal = hasFormal(course.id) && !course.script ? h('button.chip.tu-formal' + (box.formal ? '.on' : ''), {
    type: 'button', 'aria-pressed': String(!!box.formal),
    onclick: (e) => {
      box.formal = !box.formal;
      if (!box.formal) delete box.formal;
      save();
      e.currentTarget.classList.toggle('on', !!box.formal);
      e.currentTarget.setAttribute('aria-pressed', String(!!box.formal));
    },
  }, t('tuFormal', { you: addressOf(course.id, true) })) : null;
  const picker = h('div.tutor-pick',
    h('p.hint', t(course.script ? 'tutorPickScript' : 'tutorPick')), scen,
    !course.script ? h('div.label.tu-trips', t('tuTrips')) : null, more,
    formal ? h('div.chips', formal) : null,
    h('p.hint.tu-model', t('tuModelNote', { model: modelName(model), cost: money(estimateCost(model)) })));
  const again = h('button.btn.link.small.tutor-new', {
    type: 'button', onclick: () => { chat.picking = !chat.picking; paint(); },
  }, t('tutorNew'));
  const sendBtn = h('button.btn.primary', { type: 'button', onclick: submit }, t('send'));
  view.send = sendBtn;
  view.picker = picker;

  // "Make me a text" (not in the spelling course, whose texts are in the course).
  const textBtn = course.script ? null : h('button.btn.link.small.tu-make', {
    type: 'button',
    onclick: async () => {
      if (chat.busy) return;
      chat.busy = true;
      const run = chat.run || 0;
      textBtn.disabled = true;
      toast(t('tuTextBusy'));
      repaint();
      try {
        const r = await makeText({ course, cs, known, ui, onUsage });
        if ((chat.run || 0) === run) {
          chat.turns.push(r.lines ? { role: 'text', lines: r.lines, share: r.share, local: true }
            : { role: 'error', key: 'tuTextHard', detail: '', local: true, vars: { pct: Math.floor(r.share * 100) } });
        }
      } catch (e) {
        if ((chat.run || 0) === run) chat.turns.push({ role: 'error', key: aiProblem(e)[0], detail: '', local: true });
      }
      chat.busy = false;
      textBtn.disabled = false;
      repaint();
    },
  }, icon('book', 18), ' ', t('tuMakeText'));

  // Write or Call.
  const composer = h('div.tu-compose');
  const drawComposer = () => composer.replaceChildren(...(isCall() ? [callArea] : [h('div.chat-input', micBtn, input, sendBtn), kb]));
  const modeBtn = (on, key) => h('button.seg-btn' + (isCall() === on ? '.on' : ''), {
    type: 'button', 'aria-pressed': String(isCall() === on),
    onclick: () => {
      box.call = on;
      if (!on) delete box.call;
      save();
      modes.querySelectorAll('.seg-btn').forEach((b, k) => { const pressed = (k === 1) === on; b.classList.toggle('on', pressed); b.setAttribute('aria-pressed', String(pressed)); });
      drawComposer();
    },
  }, t(key));
  const modes = callable ? h('div.seg.tu-modes', { role: 'group', 'aria-label': t('tuMode') }, modeBtn(false, 'tuChat'), modeBtn(true, 'tuCall')) : null;
  drawComposer();

  // The message being answered stays in view above the conversation.
  // Folded to its last line (the one to answer) so the keyboard and the conversation keep their room;
  // one tap shows the whole text.
  const quoteLines = chat.kind === 'reply' && chat.reply ? course.unitById[chat.reply]?.story?.lines || [] : [];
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
    h('div.tu-bar', back(), modes, textBtn),
    picker, again, quote, list, spent, composer);
  root._cleanup = () => { view.alive = false; rec?.stop(); callRec?.stop(); };
  paint();
  return root;
}
