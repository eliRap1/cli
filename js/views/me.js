// About me (#/me, ROADMAP B9) and the goal with its teaching order (#/goal, B25), plus the pieces other screens
// show: the goal question and "about you" of the onboarding, the Settings card and the Home line.
// The logic is in js/kit.js; this file only draws it.

import { h, icon, go, leave, toast, tl } from '../ui.js';
import { t, STRINGS } from '../i18n.js';
import { state, save, courseState, pace, itemPace, todayMs, newToday } from '../store.js';
import { COURSES } from '../courses.js';
import { registerRoute } from '../registry.js';
import { learner, meaningWithName, promptOf } from '../engine.js';
import { segmented } from './parts.js';
import { aiReady } from '../ai.js';
import { genderSub } from '../strings/me.js';
import {
  GENDERS, ME_LEN, AGE_MIN, AGE_MAX, updateMe, nameExample, goalsFor, tracksOf, setGoal, goalUnits, trackProgress, activePick,
  unitMet, tripPlanLater, planKey, packPlan, unpackPlan, planVerdict, planAccuracy, planPace, dateTs, dateOf, PLAN_PACE,
} from '../kit.js';

const pick = (o) => (o ? o[state.ui] || o.en : '');
let fieldId = 0;

// A date as people say it: "26 Dec" (with the year when it is not this one).
export function fmtDate(ts, ui = state.ui, now = Date.now()) {
  const d = new Date(ts);
  const year = d.getFullYear() !== new Date(now).getFullYear();
  return d.toLocaleDateString(ui === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) });
}

// A labelled field: the label names the control, the line under it describes it.
function field(label, control, sub = null) {
  const id = `me-f${++fieldId}`;
  control.id = id;
  if (sub) control.setAttribute('aria-describedby', id + '-d');
  return h('div.me-field', h('label.me-k', { htmlFor: id }, label), control, sub ? h('div.sub', { id: id + '-d' }, sub) : null);
}
// The same for a group of buttons, named by its label.
function group(label, control, sub = null) {
  const id = `me-g${++fieldId}`;
  control.setAttribute('aria-labelledby', id);
  if (sub) control.setAttribute('aria-describedby', id + '-d');
  return h('div.me-field', h('span.me-k', { id }, label), control, sub ? h('div.sub', { id: id + '-d' }, sub) : null);
}

// The name's effect, shown as the learner types: a sentence of the course with their name in it — or why it
// is not there (a name in Hebrew letters goes into the Hebrew meanings, not into a Spanish sentence).
function namePreview(course) {
  const box = h('div.me-preview', { 'aria-live': 'polite' });
  const paint = () => {
    const me = learner();
    const ex = nameExample(course, me);
    const name = String(me.name || '').trim();
    box.replaceChildren();
    if (!ex || !name) return;
    if (ex.t === ex.item.t) {
      const cyr = /^ru/.test(course.lang || '');
      box.append(h('p.hint', t(cyr ? 'meNameCyr' : 'meNameLatin', { lang: course.name[state.ui] })));
      return;
    }
    box.append(h('span.me-preview-k', t('meNameEx', { lang: course.name[state.ui] })), ' ',
      h('bdi', tl(ex.t, course, 'b')), h('span.sub', meaningWithName(promptOf(ex.item, state.ui, me), state.ui, me, ex.item)));
  };
  paint();
  return { node: box, paint };
}

// Name and "talk to me as": the two details that change the course itself (the onboarding asks only these).
export function meQuick(course, { onChange = null } = {}) {
  const me = learner();
  const preview = namePreview(course);
  const name = h('input.me-input', {
    type: 'text', value: me.name || '', maxLength: ME_LEN.name, autocomplete: 'given-name', autocapitalize: 'words', spellcheck: false,
    oninput: (e) => { updateMe({ name: e.target.value }); save(); preview.paint(); onChange?.(); },
  });
  const gender = segmented(GENDERS.map((g) => [g, t('meGender_' + g)]), me.gender || null, (v) => { updateMe({ gender: v }); save(); preview.paint(); onChange?.(); }, '.me-seg');
  return h('div.me-quick',
    field(t('meName'), name, t('meNameSub')),
    preview.node,
    // (with the course's own "I'm tired" as a woman and as a man says it, where it has one: IP-m3)
    group(t('meGender'), gender, genderSub(t, course.id)));
}

function meView() {
  const course = COURSES[state.course];
  const me = learner();
  const text = (key, len, extra = {}) => h('input.me-input', {
    type: 'text', value: me[key] || '', maxLength: len, spellcheck: false, ...extra,
    oninput: (e) => { updateMe({ [key]: e.target.value }); save(); },
  });
  const age = h('input.me-input.me-age', {
    type: 'number', inputMode: 'numeric', min: AGE_MIN, max: AGE_MAX, step: 1, value: me.age || '',
    oninput: (e) => { updateMe({ age: e.target.value === '' ? null : e.target.value }); save(); },
  });
  const ai = segmented([[false, t('off')], [true, t('on')]], me.aiOk === true, (v) => { updateMe({ aiOk: v }); save(); });
  const cs = courseState(course.id, course.defaultProfile);
  const goal = cs.ext.goal;
  return h('div.page.me-page',
    h('header.top',
      h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => leave('settings') }, icon('back')),
      h('h1', t('meTitle'))),
    h('p.lead', t('meLead')),
    h('section.card.me-card',
      meQuick(course),
      field(t('meCity'), text('city', ME_LEN.city, { autocomplete: 'address-level2' }), t('meCitySub')),
      field(t('meJob'), text('job', ME_LEN.job, { autocomplete: 'organization-title' }), t('meJobSub')),
      field(t('meAge'), age, t('meAgeSub')),
      field(t('meFamily'), text('family', ME_LEN.family), t('meFamilySub'))),
    h('section.card.me-card',
      group(t('meAi'), ai, t('meAiSub')),
      aiReady() ? null : h('p.hint.me-start', t('meAiNoKey'))),
    h('section.card.me-card',
      h('div.me-goal',
        h('div', h('div.me-k', t('glYourGoal')), h('div.sub', goal && goal.kind !== 'none' ? t('gl_' + goal.kind) + (goal.date ? ` · ${fmtDate(dateTs(goal.date))}` : '') : t('gl_none'))),
        h('button.btn.ghost.small', { type: 'button', onclick: () => go('goal') }, t('meEdit')))),
    h('p.hint', t('meDevice')),
    h('button.btn.link.danger.me-clear', {
      type: 'button',
      onclick: () => {
        if (!confirm(t('meClearConfirm'))) return;
        delete state.ext.me;
        save();
        toast(t('meCleared'));
        window.dispatchEvent(new Event('app:render'));
      },
    }, t('meClear')));
}

// ── goal ────────────────────────────────────────────────────────────────────────────────────────────────

// The goal question. compact: chips with the chosen one's line under them (the onboarding); otherwise one
// button per goal, with its line. A trip takes an optional date. onChange({ kind, date }).
export function goalPicker(course, { kind = null, date = '', onChange, compact = false, offer = goalsFor(course) } = {}) {
  let cur = kind, day = date || '';
  const wrap = h('div.gl-pick' + (compact ? '.compact' : ''));
  const tomorrow = dateOf(Date.now() + 86400000);
  const dateInput = h('input.me-input.gl-date', {
    type: 'date', min: tomorrow, value: day,
    onchange: (e) => { day = e.target.value || ''; onChange?.({ kind: cur, date: day }); },
  });
  const dateRow = h('div.gl-date-row', field(t('glDate'), dateInput),
    h('button.btn.link.small', { type: 'button', onclick: () => { day = ''; dateInput.value = ''; onChange?.({ kind: cur, date: '' }); } }, t('glDateClear')));
  const line = h('p.sub.gl-line', { 'aria-live': 'polite' });
  const paint = () => {
    for (const b of wrap.querySelectorAll('[data-goal]')) {
      const on = b.dataset.goal === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    }
    dateRow.hidden = cur !== 'travel';
    line.textContent = compact && cur ? t(`gl_${cur}Sub`) : '';
  };
  const choose = (g) => { cur = g; if (g !== 'travel') day = ''; paint(); onChange?.({ kind: cur, date: day }); };
  const buttons = offer.map((g) => (compact
    ? h('button.chip', { type: 'button', 'data-goal': g, onclick: () => choose(g) }, t('gl_' + g))
    : h('button.gl-opt', { type: 'button', 'data-goal': g, onclick: () => choose(g) },
      h('span.gl-opt-t', t('gl_' + g)), h('span.sub', t(`gl_${g}Sub`)), icon('check', 20))));
  wrap.append(h(compact ? 'div.chips' : 'div.gl-opts', { role: 'group', 'aria-label': t('glTitle') }, buttons), ...(compact ? [line] : []), dateRow);
  paint();
  return wrap;
}

// A goal's own wording where it has one (glUnits_live… for moving there), else the travel wording.
const tg = (key, kind, vars) => t(kind && STRINGS[`${key}_${kind}`] ? `${key}_${kind}` : key, vars);

// What the estimate says, in words, for the verdict of kit.js planVerdict (kind: the goal's).
function verdictText(v, plan, minutes, kind = 'travel') {
  const trip = plan.until ? fmtDate(plan.until) : '';
  const all = (r) => fmtDate(r.doneAt);
  switch (v.kind) {
    case 'met': return tg('glAllMet', kind);
    case 'past': return t('glPast', { date: trip });
    case 'mineDone': return t('glMineDone', { min: minutes, of: plan.of, date: all(v.mine), trip });
    case 'need': return `${t('glMineShort', { min: minutes, n: v.mine?.by ?? plan.doneNow, of: plan.of, trip })} ${t('glNeed', { min: v.need.min, of: plan.of, date: all(v.need) })}`;
    case 'none': return t('glNone', { min: v.best.min, n: v.best.by, of: plan.of, trip });
    case 'noDate': return tg('glNoDate', kind, { min: minutes, of: plan.of, date: all(v.mine) });
    default: return tg('glNoDateYear', kind, { min: minutes, n: v.mine?.by ?? plan.doneNow, of: plan.of });
  }
}

// What the learner's estimate depends on: their details, the measured pace and a smoothed accuracy (kit.js
// planPace, planAccuracy: so that one session does not move the trip date by weeks), the day, and today's
// practice so far (not in the onboarding: that course state is not the learner's yet). Two paces (MEAS-6): the
// engine plans with store.pace, exercises a minute of all the time practised, as the session screen gives it;
// one exercise costs what store.itemPace measures, the time on items alone — the packages' steps are charged at
// their own length (kit.js stepMs), and taking all the time for one exercise counted them twice. Until either is
// measured, what a typical learner settles at (kit.js PLAN_PACE, store.ITEM_PACE).
export function planArgs(course, cs, { minutes, now = Date.now(), keep = true }) {
  const me = learner();
  const p = planPace(pace(course.id, now, PLAN_PACE));
  const ip = planPace(itemPace(course.id, now));
  const accuracy = planAccuracy(course.id);
  const key = planKey(course, cs, { minutes, now, pace: p, itemPace: ip, accuracy, me });
  return { course, cs, minutes, now, pace: p, itemPace: ip, accuracy, me, key, usedMs: keep ? todayMs(now, course.id) : 0, newToday: keep ? newToday(course.id, now) : 0 };
}
// The kept estimate: { plan, pace } when nothing it depends on has changed (or, `stale`, whatever was kept
// last: yesterday's estimate is a fair thing to show while today's is worked out), else null.
function cachedPlan(course, cs, args, { stale = false } = {}) {
  const est = cs.ext?.goal?.est;
  if (!est || (!stale && est.key !== args.key)) return null;
  const plan = unpackPlan(course, cs, est, args.now);
  return plan ? { plan, pace: args.itemPace } : null;
}
// Worked out a slice at a time (kit.js tripPlanLater: the screen stays responsive), and kept — unless the goal
// changed meanwhile, or the course state is not saved yet (the onboarding's). → { plan, pace }, or null when the
// screen was left first.
async function workOut(course, cs, args, { keep = true, alive = () => true } = {}) {
  const plan = await tripPlanLater(args, { alive });
  if (!plan) return alive() ? { plan: null, pace: args.itemPace } : null;
  const still = planKey(course, cs, { minutes: args.minutes, now: args.now, pace: args.pace, itemPace: args.itemPace, accuracy: args.accuracy, me: args.me }) === args.key;
  if (keep && still && cs.ext.goal && !plan.past) { cs.ext.goal.est = packPlan(args.key, plan, args.now); save(); }
  // (the exercises a minute the estimate is shown with: the learner's own speed on an exercise)
  return { plan, pace: args.itemPace };
}

// The estimate block: the verdict, a row per daily time, the button to take the time that covers the trip,
// and how it was worked out. From the cache at once when it is current; otherwise worked out after the screen
// is drawn (it runs the engine for weeks ahead).
export function planBlock(course, cs, { minutes = state.settings.minutes, keep = true, onUse = null } = {}) {
  const box = h('div.gl-est', { 'aria-live': 'polite' }, h('p.sub', t('glWorking')));
  const units = goalUnits(course, cs);
  if (!units.length) return null;
  let gone = false;
  const draw = (res) => {
    const { plan, pace: p } = res;
    if (!plan) { box.replaceChildren(); return; }
    const v = planVerdict(plan, minutes);
    const kids = [h('p.gl-verdict', verdictText(v, plan, minutes, cs.ext?.goal?.kind))];
    if (v.kind === 'need' && onUse !== false) {
      // (in the onboarding a quiet button: "Start learning" stays the one main action there)
      kids.push(h(keep ? 'button.btn.primary.small.gl-use' : 'button.btn.ghost.small.gl-use', {
        type: 'button',
        onclick: () => { state.settings.minutes = v.need.min; save(); toast(t('glUsed', { min: v.need.min })); (onUse || (() => window.dispatchEvent(new Event('app:render'))))(v.need.min); },
      }, t('glUse', { min: v.need.min })));
    }
    if (plan.rows.length && !['met', 'past'].includes(v.kind)) {
      const reach = (r) => (r.doneAt ? t('glRowAll', { date: fmtDate(r.doneAt) }) : plan.until ? t('glRowSome', { n: r.by, of: plan.of }) : t('glRowYear', { n: r.by, of: plan.of }));
      const row = (r) => h('li' + (r.min === minutes ? '.mine' : ''),
        h('span.gl-row-min', t('glRow', { min: r.min }), r.min === minutes ? h('span.sub', ` (${t('glYours')})`) : null),
        h('span.gl-row-v', reach(r)));
      kids.push(
        h('div.label.gl-rows-k', t('glRows')),
        h('ul.gl-rows', plan.rows.map(row)),
        h('p.hint.gl-how', t('glHow', { pace: Math.round(p * 10) / 10 })));
    }
    box.replaceChildren(...kids);
  };
  const args = planArgs(course, cs, { minutes, keep });
  const kept = keep ? cachedPlan(course, cs, args) : null;
  if (kept) draw(kept);
  else {
    // (a moment after the screen is drawn; nothing more once it is gone)
    const alive = () => !gone && box.isConnected;
    setTimeout(() => {
      if (!alive()) return;
      workOut(course, cs, args, { keep, alive })
        .then((res) => { if (res && alive()) draw(res); })
        .catch((e) => { console.error('goal estimate failed:', e); if (alive()) box.replaceChildren(); });
    }, 30);
  }
  box._cleanup = () => { gone = true; };
  return box;
}

// The goal's units, with the ones met ticked (behind a button: twelve titles are a lot to scroll past).
function unitsList(course, cs) {
  const units = goalUnits(course, cs);
  if (!units.length) return null;
  const prog = trackProgress(course, cs, units);
  const list = h('ol.gl-units', { hidden: true }, units.map((id) => {
    const u = course.unitById[id];
    const met = unitMet(course, cs, id);
    return h('li' + (met ? '.met' : ''), met ? icon('check', 18) : h('span.gl-dot', { 'aria-hidden': 'true' }), h('span', pick(u.title)), met ? h('span.gl-sr', ` (${t('glUnitMet')})`) : null);
  }));
  const btn = h('button.btn.link.small', { type: 'button', 'aria-expanded': 'false', onclick: () => { list.hidden = !list.hidden; btn.setAttribute('aria-expanded', String(!list.hidden)); } }, t('glShowUnits'));
  return h('div.gl-track', h('div.me-k', tg('glUnits', cs.ext?.goal?.kind, { n: prog.done, of: prog.of })), btn, list);
}

function goalView() {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const goal = cs.ext.goal || null;
  const body = h('div.gl-body');
  const paint = () => {
    const g = cs.ext.goal;
    body.querySelectorAll('.gl-est').forEach((b) => b._cleanup?.());
    const hasTrack = !!(g && tracksOf(course)[g.kind]);
    // (a unit moved to the front on the course map, still to learn, stays first whatever the goal: js/kit.js orderOf)
    const a = activePick(course, cs);
    const moved = a ? h('p.sub.gl-next', hasTrack
      ? tg('glTrackNext', g.kind, { n: a.unit.index + 1, title: pick(a.unit.title) })
      : t('glUsualNext', { n: a.unit.index + 1, title: pick(a.unit.title) })) : null;
    body.replaceChildren(...(g && (g.kind !== 'none' || moved) ? [h('section.card.gl-card',
      hasTrack ? unitsList(course, cs) : moved || h('p.sub', t('glUsual')),
      hasTrack ? moved : null,
      hasTrack ? planBlock(course, cs) : null)] : []));
  };
  const picker = goalPicker(course, {
    kind: goal?.kind || null, date: goal?.date || '', offer: [...goalsFor(course), 'none'],
    onChange: ({ kind, date }) => { setGoal(course, cs, kind, { date }); save(); paint(); },
  });
  paint();
  const root = h('div.page.gl-page',
    h('header.top',
      h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => leave('') }, icon('back')),
      h('h1', t('glTitle'))),
    h('p.lead', t('glLead')),
    h('section.card.gl-card', picker),
    body);
  root._cleanup = () => body.querySelectorAll('.gl-est').forEach((b) => b._cleanup?.());
  return root;
}

// ── for other screens ───────────────────────────────────────────────────────────────────────────────────

// Settings: one card that opens About me (js/views/settings.js).
export function meSettingsCard() {
  const me = learner();
  const bits = [me.name, me.gender && me.gender !== 'x' ? t('meGender_' + me.gender) : null, me.city].filter(Boolean);
  return h('section.card.me-entry',
    h('div.me-goal',
      // (a card of the Settings screen: an h2 under its h1, styled as the cards' headings are)
      h('div', h('h2.ch', t('meTitle')), h('div.sub', bits.length ? bits.join(' · ') : t('meSettingsSub'))),
      h('button.btn.ghost.small', { type: 'button', onclick: () => go('me') }, t('meEdit'))));
}

// Home: one line about the goal (js/views/home.js), or null. A trip with a date: how the daily time compares
// with the trip (worked out after the screen is drawn, kept until something changes); a track without a
// date: how far along it is; no goal yet in a course with a travel track: the question, once a link.
export function goalLine(course, cs, now = Date.now()) {
  const goal = cs.ext?.goal;
  const units = goalUnits(course, cs);
  const link = (label) => h('button.btn.link.small', { type: 'button', onclick: () => go('goal') }, label);
  if (!goal) {
    if (course.script || !tracksOf(course).travel) return null;
    return h('section.card.callout.gl-home', icon('target'), h('div', h('div', t('glHomeAsk')), link(t('glHomeSet'))));
  }
  if (!units.length) return null;
  const prog = trackProgress(course, cs, units);
  if (prog.done === prog.of) return null;
  const until = goal.kind === 'travel' ? dateTs(goal.date) : null;
  if (until && until < now - 14 * 86400000) return null; // a trip long past: nothing to say on Home
  const text = h('div.gl-home-t', until ? t('glHomeTrip', { trip: fmtDate(until) }) : tg('glUnits', goal.kind, { n: prog.done, of: prog.of }));
  const box = h('section.card.callout.gl-home', icon(until ? 'calendar' : 'target'), h('div', text, link(t('glYourGoal'))));
  if (until) {
    const minutes = state.settings.minutes;
    const fill = (res) => {
      if (!res?.plan) return;
      text.textContent = `${t('glHomeTrip', { trip: fmtDate(until) })}: ${verdictText(planVerdict(res.plan, minutes), res.plan, minutes)}`;
    };
    // The kept estimate at once, even one kept yesterday or before the last session; a current one is worked
    // out in the background, a slice at a time, and replaces it (Home must not freeze for it).
    const args = planArgs(course, cs, { minutes, now });
    const kept = cachedPlan(course, cs, args, { stale: true });
    if (kept) fill(kept);
    if (!kept || cs.ext.goal.est.key !== args.key) {
      setTimeout(() => {
        if (!box.isConnected) return;
        workOut(course, cs, args, { alive: () => box.isConnected })
          .then((res) => { if (box.isConnected) fill(res); })
          .catch((e) => console.error('goal estimate failed:', e));
      }, 60);
    }
  }
  return box;
}

registerRoute('me', meView, { title: 'meTitle' });
registerRoute('goal', goalView, { title: 'glTitle' });
