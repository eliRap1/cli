// Settings: interface language, daily time and pace, text size, skill profile, voice, optional AI key, backup,
// and starting a language again or removing it (ROADMAP B20–B22).

import { h, go, refresh, toast, say } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, exportData, importData, resetAll } from '../store.js';
import { COURSES } from '../courses.js';
import { profileEditor, segmented } from './parts.js';
import { voicesFor, hasVoice, onVoices } from '../tts.js';
import { MODELS, aiModel, modelName, estimateCost, money } from '../ai.js';
import { reminderIcs } from '../motivation.js';
import { RETENTIONS } from '../srs.js';
import { talkSlotRow } from './kit.js';
import { meSettingsCard } from './me.js';
import { TEXT_SIZES, textSize, resetCourse, removeCourse } from '../checkpoint.js';

// ── Accessibility (B22) ──────────────────────────────────────────────────────────────────────────────────
// The text size: every size in css/app.css is in rem, so the root font size scales the whole interface. Set
// here when the app starts (app.js imports this module before the first screen) and whenever it changes.
export function applyTextSize(st = state) {
  const pct = textSize(st);
  if (globalThis.document) document.documentElement.style.fontSize = pct === 100 ? '' : pct + '%';
}
applyTextSize();
// A scrolling area must be reachable from the keyboard (axe: scrollable-region-focusable). A full-screen body
// (div.s-body) scrolls under its footer and may then hold nothing focusable. The practice session sets its own
// (js/views/session.js: a region that takes the focus on each step, and a tab stop while the answer sheet is
// up or while it scrolls with nothing focusable in it), as do the listening, sounds and "Say it your way"
// players and the checkpoint. The other full screens do not set theirs yet: the story (js/views/story.js), a
// scene (scene.js), the walk (walk.js), a fluency round (fluency.js), a numbers round (numbers.js) and a
// reading round (reading.js). Until they do (one attribute set each, as js/views/listen.js playView does), a
// body that has no tabindex of its own is given a tab stop and a name when it appears; a body that has one is
// left alone.
if (globalThis.document && globalThis.MutationObserver) {
  const mark = (root) => root.querySelectorAll?.('.s-body:not([tabindex])').forEach((el) => {
    el.tabIndex = 0;
    if (!el.hasAttribute('role')) el.setAttribute('role', 'region');
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', t('a11yExercise'));
  });
  const app = document.getElementById('app');
  if (app) new MutationObserver(() => mark(app)).observe(app, { childList: true, subtree: true });
}

// Saves a backup file and remembers when, so Home can remind the learner now and then.
export function downloadBackup() {
  state.backupAt = Date.now();
  save();
  const a = h('a', { href: URL.createObjectURL(new Blob([exportData()], { type: 'application/json' })), download: `daber-backup-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a);
  a.click();
  a.remove();
}

export function settingsView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const set = (k, v) => { state.settings[k] = v; save(); };
  // Every control is named by its row: a <label for> for a field, aria-labelledby for a group of buttons;
  // the line under it describes it.
  let rowId = 0;
  const row = (label, control, sub) => {
    const id = `set-${++rowId}`;
    const field = /^(INPUT|SELECT)$/.test(control.tagName);
    if (field) control.id = id;
    else control.setAttribute('aria-labelledby', id);
    if (sub) control.setAttribute('aria-describedby', id + '-d');
    return h('div.set-row', h('div.set-k', field ? h('label', { htmlFor: id }, label) : h('span', { id }, label), sub ? h('div.sub', { id: id + '-d' }, sub) : null), control);
  };

  const voices = voicesFor(course.lang);
  const voiceSel = h('select', {
    onchange: (e) => { state.settings.voices[course.id] = e.target.value; save(); say(course.items.find((i) => i.k !== 'l'), course); },
  }, h('option', { value: '' }, t('voiceAuto')), voices.map((v) =>
    h('option', { value: v.name, selected: state.settings.voices[course.id] === v.name }, `${v.name} (${v.lang})`)));

  const key = h('input.answer', {
    type: 'password', dir: 'ltr', autocomplete: 'off', placeholder: 'sk-ant-…', value: state.settings.aiKey, 'aria-label': t('setAi'),
    onchange: (e) => { set('aiKey', e.target.value.trim()); toast(t('saved')); },
  });
  // Each model with what ten minutes of chat cost at list prices (js/ai.js); the one requests use is selected,
  // the cheapest when nothing was chosen. The line under it spells the estimate out.
  const inUse = aiModel();
  const costLine = (id) => t('tkCost', { model: modelName(id), cost: money(estimateCost(id)) });
  const model = h('select', {
    onchange: (e) => {
      set('aiModel', e.target.value);
      const line = document.getElementById(e.target.getAttribute('aria-describedby'));
      if (line) line.textContent = costLine(e.target.value);
    },
  }, MODELS.map(([id, name]) => h('option', { value: id, selected: inUse === id },
    // (the name and price isolated left to right, so that in Hebrew the "10" stays with its minutes)
    `\u2066${name} · ${money(estimateCost(id))}\u2069 / ${t('nMin', { n: 10 })}`)));

  const file = h('input', {
    type: 'file', accept: 'application/json,.json', hidden: true,
    onchange: async (e) => {
      const picked = e.target.files[0];
      e.target.value = '';
      if (!picked || !confirm(t('importConfirm'))) return;
      try {
        importData(await picked.text());
        toast(t('imported'));
        refresh();
      } catch {
        toast(t('importBad'));
      }
    },
  });
  const download = downloadBackup;

  const CUES = ['coffee', 'commute', 'lunch', 'evening', 'bed'];
  const plan = state.plan || { cue: null, time: '08:00' };
  const cueRow = h('div.chips', { role: 'group', 'aria-label': t('planTitle') }, CUES.map((c) => h('button.chip' + (plan.cue === c ? '.on' : ''), {
    type: 'button', 'aria-pressed': String(plan.cue === c),
    onclick: (e) => {
      plan.cue = c;
      state.plan = plan;
      save();
      [...cueRow.children].forEach((b) => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
    },
  }, t('cue_' + c))));
  const timeInput = h('input.time', { type: 'time', value: plan.time, onchange: (e) => { plan.time = e.target.value || plan.time || '08:00'; e.target.value = plan.time; state.plan = plan; save(); } });
  const addReminder = () => {
    const ics = reminderIcs({
      time: plan.time, minutes: state.settings.minutes,
      title: t('reminderTitle', { n: state.settings.minutes, lang: course.name[ui] }),
      note: plan.cue ? t('cue_' + plan.cue) : '',
    });
    const a = h('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'daber-reminder.ics' });
    document.body.append(a);
    a.click();
    a.remove();
    toast(t('planAdded'));
  };
  const planCard = h('section.card',
    h('h2.ch', t('planTitle')),
    h('p.hint', t('planSub')),
    cueRow,
    row(t('planTime'), timeInput),
    h('button.btn.ghost', { type: 'button', onclick: addReminder }, t('planAdd')),
    talkSlotRow());

  // The pace (B20): what the engine schedules reviews for. The line under it says what the choice costs.
  const paceLine = (r) => t(r === 0.85 ? 'setPaceFaster' : 'setPaceSteady');
  const paceSeg = segmented(RETENTIONS.map((r) => [r, t(r === 0.85 ? 'paceFaster' : 'paceSteady')]), state.settings.retention, (v) => {
    set('retention', v);
    const line = document.getElementById(paceSeg.getAttribute('aria-describedby'));
    if (line) line.textContent = paceLine(v);
  });
  const paceRow = row(t('setPace'), paceSeg, paceLine(state.settings.retention));

  // Each language: start it again or remove it (B21). Both are confirmed in place, with a backup offered first.
  const courseRows = Object.keys(state.courses).filter((id) => COURSES[id]).map((id) => courseRow(id));

  // The phone's voice list often arrives a moment after the page: redraw once it does.
  const stop = voices.length ? null : onVoices(() => { if (voicesFor(course.lang).length) { stop?.(); refresh(); } });
  const root = h('div.page',
    h('header.top', h('h1', t('navSettings'))),
    h('section.card',
      row(t('setUi'), segmented([['en', 'English'], ['he', 'עברית']], ui, (v) => { state.ui = v; save(); refresh(); })),
      row(t('setMinutes'), segmented([5, 10, 15, 20].map((m) => [m, String(m)]), state.settings.minutes, (v) => set('minutes', v)), t('setMinutesSub')),
      paceRow,
      row(t('setTheme'), segmented([['auto', t('thAuto')], ['light', t('thLight')], ['dark', t('thDark')]], state.settings.theme, (v) => { set('theme', v); refresh(); })),
      row(t('setText'), segmented(TEXT_SIZES.map((p) => [p, p + '%']), textSize(state), (v) => {
        state.ext.display = { text: v };
        save();
        applyTextSize();
      }), t('setTextSub'))),
    planCard,
    meSettingsCard(),
    h('section.card',
      h('h2.ch', t('setProfile', { lang: course.name[ui] })),
      h('p.hint', t('setProfileSub')),
      profileEditor(cs.profile, save)),
    h('section.card',
      h('h2.ch', t('setSound')),
      row(t('setVoice', { lang: course.name[ui] }), voiceSel, voices.length ? null : t(hasVoice(course.lang) === null ? 'setVoiceLoading' : 'setVoiceNone')),
      row(t('setRate'), segmented([[0.8, '0.8×'], [1, '1×'], [1.15, '1.15×']], state.settings.rate, (v) => set('rate', v))),
      row(t('setAudio'), segmented([[true, t('on')], [false, t('off')]], state.settings.audio, (v) => { set('audio', v); set('audioOff', ''); }), t('setAudioSub')),
      row(t('setMic'), segmented([[true, t('on')], [false, t('off')]], state.settings.mic, (v) => { set('mic', v); set('micOff', ''); }), t('setMicSub')),
      // Only courses written with accent marks have something for this switch to change.
      Object.keys(state.courses).some((id) => ['es', 'fr', 'it', 'pt'].includes(id))
        ? row(t('setStrict'), segmented([[false, t('off')], [true, t('on')]], state.settings.strictAccents, (v) => set('strictAccents', v)), t('setStrictSub')) : null),
    h('section.card',
      h('h2.ch', t('setAi')),
      h('p.hint', t('setAiSub')),
      key, row(t('setModel'), model, costLine(inUse))),
    h('section.card.cr-card',
      h('h2.ch', t('setCourses')),
      h('p.hint', t('setCoursesSub')),
      courseRows),
    h('section.card',
      h('h2.ch', t('setData')),
      h('p.hint', t('setDataSub')),
      h('p.hint', state.backupAt ? t('lastBackup', { date: new Date(state.backupAt).toLocaleDateString(ui) }) : t('noBackup')),
      h('div.row.wrap',
        h('button.btn.ghost', { type: 'button', onclick: download }, t('export')),
        h('button.btn.ghost', { type: 'button', onclick: () => file.click() }, t('import')), file,
        h('button.btn.ghost.danger', { type: 'button', onclick: () => { if (confirm(t('resetConfirm'))) { resetAll(); location.hash = ''; location.reload(); } } }, t('reset')))),
    h('button.btn.link', { type: 'button', onclick: () => go('method') }, t('howWorks')));
  root._cleanup = () => stop?.();
  applyTextSize(); // (a backup just imported may carry another size)
  return root;
}

// One language in "Your languages": its name and how far it is, two buttons, and the confirmation that opens
// under them — what goes and what stays, a backup first, then the button that does it.
function courseRow(id) {
  const ui = state.ui;
  const course = COURSES[id];
  const lang = course.name[ui];
  const met = course.items.filter((i) => state.courses[id]?.intro?.[i.id]).length;
  const panel = h('div.cr-confirm', { hidden: true, role: 'group', 'aria-label': lang });
  const ask = (kind) => {
    const doIt = () => {
      if (kind === 'reset') resetCourse(state, id);
      else removeCourse(state, id);
      save();
      toast(t(kind === 'reset' ? 'crResetDone' : 'crRemoveDone', { lang }));
      // With no language left, the app starts its first-run setup.
      if (!state.onboarded) { location.hash = ''; location.reload(); return; }
      refresh();
    };
    panel.replaceChildren(
      h('p', t(kind === 'reset' ? 'crResetQ' : 'crRemoveQ', { lang })),
      h('p.hint', t('crBackupHint')),
      h('div.row.wrap',
        h('button.btn.ghost', { type: 'button', onclick: () => { downloadBackup(); toast(t('crBackupSaved')); } }, t('crBackupFirst')),
        h('button.btn.ghost.danger', { type: 'button', onclick: doIt }, t(kind === 'reset' ? 'crResetGo' : 'crRemoveGo', { lang })),
        h('button.btn.link', { type: 'button', onclick: () => { panel.hidden = true; } }, t('cancel'))));
    panel.hidden = false;
    panel.querySelector('p').tabIndex = -1;
    panel.querySelector('p').focus();
  };
  return h('div.cr-row',
    h('div.set-row',
      h('div.set-k', h('span', lang), h('div.sub', t('crItems', { n: met, of: course.items.length }))),
      h('div.row.wrap.cr-btns',
        h('button.btn.ghost.small', { type: 'button', onclick: () => ask('reset') }, t('crReset')),
        h('button.btn.ghost.small.danger', { type: 'button', onclick: () => ask('remove') }, t('crRemove')))),
    panel);
}
