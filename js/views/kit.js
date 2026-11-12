// The talk kit (#/kit, ROADMAP B8): a "Before you talk" card built from what the learner knows (shared or
// printed), the weekly "When do you talk?" time with its calendar file, the "After you talked" note whose words
// and corrections become the learner's own sentences, and one-tap logging of time with the language outside the
// app. Also the Talk tab's card that opens it, and the Settings row for the weekly time. Logic: js/kit.js.

import { h, icon, go, toast, tl } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState } from '../store.js';
import { COURSES } from '../courses.js';
import { registerRoute } from '../registry.js';
import { speak, stopSpeaking } from '../tts.js';
import { learner, syncOwn } from '../engine.js';
import { segmented } from './parts.js';
import {
  talkCard, lineOf, cardText, cleanTalkSlot, nextTalk, talkIcs, TALK_DEFAULT, TALK_MINUTES,
  logOutside, undoOutside, outsideMinutes, saveAfterTalk, fillWord, LOG_ROWS,
} from '../kit.js';

const pick = (o) => (o ? o[state.ui] || o.en : '');
const loc = () => (state.ui === 'he' ? 'he-IL' : 'en-GB');
const QUICK_MINUTES = [5, 10, 15, 30, 60];
const LOG_SHOWN = 5;
let uid = 0;

// "Thursday 19 Nov, 18:00"
export const fmtWhen = (ts) => new Date(ts).toLocaleString(loc(), { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const fmtDay = (ts) => new Date(ts).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short' });

function labelled(label, control, cls = '', sub = null) {
  const id = `kt-f${++uid}`;
  control.id = id;
  if (sub) control.setAttribute('aria-describedby', id + '-d');
  return h('div.kt-field' + cls, h('label.kt-k', { htmlFor: id }, label), control, sub ? h('div.sub', { id: id + '-d' }, sub) : null);
}
function named(label, control) {
  const id = `kt-g${++uid}`;
  control.setAttribute('aria-labelledby', id);
  return h('div.kt-field', h('span.kt-k', { id }, label), control);
}
function download(name, text, type) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a);
  a.click();
  a.remove();
}

// ── Before you talk ──
function beforeCard(course, cs, me) {
  const ui = state.ui;
  const card = talkCard(course, cs, { me });
  const audio = state.settings.audio !== false;
  const voice = { rate: state.settings.rate, voice: state.settings.voices[course.id] || '' };
  const line = (row, { solid = false, fresh = false } = {}) => {
    const l = lineOf(course, row.item, ui, me, row.t);
    return h('li.kt-line',
      audio ? h('button.icon-btn.kt-play', { type: 'button', 'aria-label': t('ktPlay', { t: l.t }), onclick: () => speak(l.t, course.lang, voice) }, icon('play', 20)) : null,
      h('div.kt-say', h('bdi', tl(l.t, course, 'b')), h('span.sub', l.m)),
      solid ? h('span.kt-solid', { title: t('ktSolid'), role: 'img', 'aria-label': t('ktSolid') }, icon('check', 18)) : null,
      fresh ? h('span.kt-tag', t('ktNotMet')) : null);
  };
  const block = (title, kids) => h('div.kt-block', h('h3', title), kids);
  const empty = !card.about.length && !card.questions.length;
  const text = () => cardText(card, {
    course, ui, me,
    labels: { title: t('ktShareTitle', { lang: course.name[ui] }), about: t('ktAbout'), questions: t('ktAsk'), repair: t('ktRepair'), newest: t('ktNewest'), notMet: t('ktNotMet') },
  });
  const copyBox = h('textarea.kt-copy', { readOnly: true, rows: 8, hidden: true, 'aria-label': t('ktBefore') });
  const share = async () => {
    const body = text();
    try {
      if (navigator.share) { await navigator.share({ title: t('ktShareTitle', { lang: course.name[ui] }), text: body }); return; }
    } catch (e) {
      if (e?.name === 'AbortError') return; // the learner closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(body);
      toast(t('ktCopied'));
    } catch {
      // no share sheet and no clipboard: the text, selected, to copy by hand
      copyBox.value = body;
      copyBox.hidden = false;
      copyBox.focus();
      copyBox.select();
    }
  };
  const print = () => {
    document.body.classList.add('kt-printing');
    const done = () => document.body.classList.remove('kt-printing');
    // (the class only matters to the print styles: if a browser never says printing ended, the screen is unchanged)
    window.addEventListener('afterprint', done, { once: true });
    window.print();
  };
  return h('section#kt-before.card.kt-before',
    h('h2', t('ktBefore')),
    h('p.kt-lead', t('ktBeforeLead')),
    empty ? h('p.sub', t('ktEmpty')) : null,
    card.about.length ? block(t('ktAbout'), card.about.map((g) => h('div.kt-group',
      h('div.label', pick(g.unit.title)),
      h('ul.kt-lines', g.items.map((r) => line(r, r))))) ) : null,
    card.questions.length ? block(t('ktAsk'), h('ul.kt-lines', card.questions.map((r) => line(r, r)))) : null,
    card.repair.length ? block(t('ktRepair'), h('ul.kt-lines', card.repair.map((r) => line(r, { solid: r.solid, fresh: !r.met })))) : null,
    card.newest ? h('div.kt-newest', icon('spark', 20), h('div',
      h('div', h('b', t('ktNewest')), ': ', pick(card.newest.title)),
      card.newest.talk ? h('div.sub', pick(card.newest.talk)) : null,
      h('div.sub', t('ktNewestTry')))) : null,
    empty && !card.repair.length ? null : h('div.kt-actions',
      h('button.btn.ghost.small', { type: 'button', onclick: share }, icon('send', 18), ' ', t('ktShare')),
      h('button.btn.ghost.small', { type: 'button', onclick: print }, icon('pen', 18), ' ', t('ktPrint'))),
    copyBox);
}

// ── When do you talk? ──
// The week's days in the order the learner's calendar shows them: Sunday first in Hebrew, Monday in English.
const weekOrder = () => (state.ui === 'he' ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 0]);
function dayName(day, style = 'short') {
  const ref = new Date(2026, 0, 4 + day); // 4 January 2026 was a Sunday
  return ref.toLocaleDateString(loc(), { weekday: style });
}

function whenCard(course) {
  const ui = state.ui;
  const saved = cleanTalkSlot(state.ext.kit?.talk);
  const slot = { ...(saved || TALK_DEFAULT) };
  const next = h('p.kt-next', { 'aria-live': 'polite' });
  const keep = () => {
    state.ext.kit = { ...(state.ext.kit || {}), talk: cleanTalkSlot(slot) };
    save();
    next.textContent = t('ktNext', { when: fmtWhen(nextTalk(slot)) });
  };
  if (saved) next.textContent = t('ktNext', { when: fmtWhen(nextTalk(slot)) });
  const days = h('div.chips.kt-days', { role: 'group' }, weekOrder().map((d) => h('button.chip', {
    // (the suggested day and length show as chosen; nothing is saved until one is changed or the calendar file made)
    type: 'button', 'aria-pressed': String(slot.day === d), class: slot.day === d ? 'on' : '',
    'aria-label': dayName(d, 'long'),
    onclick: (e) => {
      slot.day = d;
      for (const b of days.children) { const on = b === e.currentTarget; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
      keep();
    },
  }, dayName(d))));
  const time = h('input.kt-time', { type: 'time', value: slot.time, onchange: (e) => { if (/^\d\d:\d\d$/.test(e.target.value)) { slot.time = e.target.value; keep(); } else e.target.value = slot.time; } });
  const length = segmented(TALK_MINUTES.map((m) => [m, t('nMin', { n: m })]), slot.min, (v) => { slot.min = v; keep(); }, '.kt-seg');
  const addCal = () => {
    keep();
    download('daber-conversation.ics', talkIcs({ talk: slot, title: t('ktCalTitle', { lang: course.name[ui] }), note: t('ktCalNote') }), 'text/calendar');
    toast(t('ktCalAdded'));
  };
  return h('section#kt-when.card.kt-when',
    h('h2', t('ktWhen')),
    h('p.kt-lead', t('ktWhenLead')),
    named(t('ktDay'), days),
    h('div.kt-row', labelled(t('ktTime'), time), named(t('ktLength'), length)),
    next,
    h('button.btn.ghost.small.kt-cal', { type: 'button', onclick: addCal }, icon('calendar', 18), ' ', t('ktAddCal')));
}

// ── After you talked ──
function afterCard(course, cs, onSaved) {
  const ui = state.ui;
  const lang = course.name[ui];
  const minutes = h('input.kt-input.kt-min', { type: 'number', inputMode: 'numeric', min: 1, max: 600, step: 1 });
  const quick = h('div.chips.kt-quick', { role: 'group', 'aria-label': t('ktMinutes') }, [15, 30, 45, 60].map((m) => h('button.chip', {
    type: 'button', 'aria-pressed': 'false',
    onclick: (e) => {
      minutes.value = String(m);
      for (const b of quick.children) { const on = b === e.currentTarget; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
    },
  }, t('nMin', { n: m }))));
  minutes.addEventListener('input', () => { for (const b of quick.children) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); } });
  const target = (label) => h('input.kt-input.kt-tl', { type: 'text', lang: course.lang, dir: 'ltr', maxLength: 200, autocapitalize: 'off', autocorrect: 'off', spellcheck: false, placeholder: label, 'aria-label': label });
  const words = h('div.kt-rows');
  const fixes = h('div.kt-rows');
  const wordRow = () => {
    const l1 = h('input.kt-input', { type: 'text', maxLength: 200, dir: 'auto', placeholder: t('ktWordL1'), 'aria-label': t('ktWordL1') });
    return h('div.kt-pair', l1, target(t('ktWordT', { lang })));
  };
  const fixRow = () => h('div.kt-pair.one', target(t('ktFixT', { lang })));
  const more = (box, make) => h('button.btn.link.small.kt-more', {
    type: 'button',
    onclick: () => {
      if (box.children.length >= LOG_ROWS) return;
      const row = make();
      box.append(row);
      row.querySelector('input').focus();
    },
  }, icon('plus', 16), ' ', t('ktAddRow'));
  const reset = () => {
    minutes.value = '';
    for (const b of quick.children) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
    words.replaceChildren(wordRow());
    fixes.replaceChildren(fixRow());
  };
  reset();
  const status = h('p.kt-status', { role: 'status' });
  const submit = () => {
    const ws = [...words.children].map((r) => { const [a, b] = r.querySelectorAll('input'); return { l1: a.value, t: b.value }; });
    const fs = [...fixes.children].map((r) => r.querySelector('input').value);
    const res = saveAfterTalk(course, cs, { min: Number(minutes.value) || 0, words: ws, fixes: fs, ui });
    if (!res) { status.textContent = t('ktNothing'); return; }
    save();
    const n = res.items.length;
    // (the minutes are counted here, as time outside the app: said, so that "I talked" below is not tapped too)
    const msg = [n === 0 ? t('ktSaved0') : n === 1 ? t('ktSaved1') : t('ktSavedN', { n }), res.entry.min ? t('ktLogged_talk', { n: res.entry.min }) : ''].filter(Boolean).join(' ');
    status.textContent = msg;
    toast(msg);
    reset();
    onSaved?.();
  };
  return h('section#kt-after.card.kt-after',
    h('h2', t('ktAfter')),
    h('p.kt-lead', t('ktAfterLead')),
    labelled(t('ktMinutes'), minutes, '', t('ktMinutesSub')), quick,
    h('div.kt-block', h('h3', t('ktWords')), words, more(words, wordRow)),
    h('div.kt-block', h('h3', t('ktFixes')), fixes, more(fixes, fixRow)),
    h('p.hint.kt-start', t('ktOwnHint')),
    h('button.btn.primary.kt-save', { type: 'button', onclick: submit }, t('ktSave')),
    status);
}

// ── Time outside the app ──
function outsideCard(course) {
  let n = 15, last = null;
  const week = h('p.sub.kt-week');
  const paintWeek = () => {
    const w = outsideMinutes(course.id);
    week.textContent = t('ktWeek', { l: w['listen-extra'], t: w['talk-real'] });
  };
  const status = h('div.kt-logged', { role: 'status' });
  const listen = h('button.btn.ghost.kt-log', { type: 'button', onclick: () => log('listen-extra') });
  const talk = h('button.btn.ghost.kt-log', { type: 'button', onclick: () => log('talk-real') });
  const label = () => {
    listen.replaceChildren(icon('ear', 20), ' ', t('ktListened', { n }));
    talk.replaceChildren(icon('chat', 20), ' ', t('ktTalked', { n }));
  };
  function log(kind) {
    const entry = logOutside(course.id, kind, n);
    if (!entry) return;
    save();
    last = entry;
    paintWeek();
    status.replaceChildren(h('span', t(kind === 'talk-real' ? 'ktLogged_talk' : 'ktLogged_listen', { n })), ' ',
      h('button.btn.link.small', {
        type: 'button',
        onclick: () => { if (last && undoOutside(last)) { save(); last = null; paintWeek(); status.textContent = t('ktUndone'); } },
      }, t('ktUndo')));
  }
  const seg = segmented(QUICK_MINUTES.map((m) => [m, String(m)]), n, (v) => { n = v; label(); }, '.kt-seg');
  label();
  paintWeek();
  const card = h('section#kt-outside.card.kt-outside',
    h('h2', t('ktOutside')),
    h('p.kt-lead', t('ktOutsideLead')),
    named(t('ktOutMinutes'), seg),
    h('div.kt-logs', listen, talk),
    status, week);
  card._paint = paintWeek; // (a conversation saved above adds its minutes to the week)
  return card;
}

// ── The log of real conversations: the newest few, with a word still to find filled in later ──
function logCard(course, cs) {
  const box = h('section#kt-log.card.kt-history');
  const paint = () => {
    syncOwn(course, cs);
    const log = (cs.ext.kit?.log || []).slice(-LOG_SHOWN).reverse();
    box.hidden = !log.length;
    box.replaceChildren(h('h2', t('ktLog')), h('ul.kt-entries', log.map((e) => h('li.kt-entry',
      h('div.kt-entry-head', h('b', fmtDay(e.ts)), e.min ? h('span.sub', ' · ', t('ktLogMin', { n: e.min })) : null),
      e.words.length ? h('ul.kt-sub', e.words.map((w, i) => h('li',
        w.l1 ? h('span', w.l1) : null,
        w.t ? [w.l1 ? ' → ' : '', h('bdi', tl(w.t, course, 'b')), h('span.kt-tag', t('ownItem'))] : fillIn(e, i, w)))) : null,
      e.fixes.length ? h('ul.kt-sub', e.fixes.map((f) => h('li', h('bdi', tl(f, course, 'b')), h('span.kt-tag', t('ownItem'))))) : null))));
  };
  const fillIn = (e, i, w) => {
    const label = t('ktFillLabel', { lang: course.name[state.ui], l1: w.l1 });
    const input = h('input.kt-input.kt-tl', { type: 'text', lang: course.lang, dir: 'ltr', maxLength: 200, spellcheck: false, autocorrect: 'off', autocapitalize: 'off', placeholder: t('ktLookUp', { lang: course.name[state.ui] }), 'aria-label': label });
    const add = () => { if (fillWord(course, cs, e.ts, i, input.value, { ui: state.ui })) { save(); toast(t('ktSaved1')); paint(); } };
    input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') add(); });
    return h('div.kt-fill', input, h('button.btn.ghost.small', { type: 'button', onclick: add }, t('ktFill')));
  };
  paint();
  box._paint = paint;
  return box;
}

function kitView({ at = '' } = {}) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const me = learner();
  const log = logCard(course, cs);
  const outside = outsideCard(course);
  const root = h('div.page.kt-page',
    h('header.top',
      h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => { if (window.__daberNav) history.back(); else go('talk'); } }, icon('back')),
      h('h1', t('ktTitle')), h('div.sub', course.name[state.ui])),
    h('p.lead', t('ktLead')),
    beforeCard(course, cs, me),
    whenCard(course),
    afterCard(course, cs, () => { log._paint(); outside._paint(); }),
    outside,
    log);
  // (#/kit?at=when from Settings: straight to that card)
  if (/^(when|after|outside|before)$/.test(at)) setTimeout(() => root.querySelector('#kt-' + at)?.scrollIntoView({ block: 'start' }), 0);
  root._cleanup = () => stopSpeaking();
  return root;
}

// ── for other screens ──

// The Talk tab's card (js/views/talk.js): what the kit is, the next conversation, this week's time outside.
export function kitCard(course) {
  const slot = cleanTalkSlot(state.ext.kit?.talk);
  const w = outsideMinutes(course.id);
  return h('section.card.kt-tab',
    h('h2', t('ktEntry')),
    h('p.kt-lead', t('ktEntryLead')),
    slot ? h('p.sub', t('ktNext', { when: fmtWhen(nextTalk(slot)) })) : null,
    w['talk-real'] || w['listen-extra'] ? h('p.sub', t('ktWeek', { l: w['listen-extra'], t: w['talk-real'] })) : null,
    h('button.btn.primary.small.kt-open', { type: 'button', onclick: () => go('kit') }, icon('chat', 18), ' ', t('ktOpen')));
}

// Settings, in the practice plan (js/views/settings.js): the weekly conversation, set in the kit.
export function talkSlotRow() {
  const slot = cleanTalkSlot(state.ext.kit?.talk);
  return h('div.set-row.kt-set',
    h('div.set-k', h('span', t('ktWeekly')), h('div.sub', slot ? fmtWhen(nextTalk(slot)) : t('ktWeeklySub'))),
    h('button.btn.ghost.small', { type: 'button', onclick: () => go('kit?at=when') }, slot ? t('meEdit') : t('ktSet')));
}

registerRoute('kit', kitView, { title: 'ktTitle' });
