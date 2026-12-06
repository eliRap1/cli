// Home: today's goal, the one big button, and single-skill drills. Its headline is what the learner could say
// today (ROADMAP B19); what is in long-term memory is on Progress.

import { h, icon, mark, go, refresh, ring } from '../ui.js';
import { t, TIPS } from '../i18n.js';
import { state, save, courseState, streak, todayMs, storage, pace, recentAccuracy, newPerDay } from '../store.js';
import { downloadBackup } from './settings.js';
import { COURSES, CATALOGUE, courseInfo } from '../courses.js';
import { dueCards, drillCount, newBudget, daysAway, offerCatchUp, unitOrder } from '../engine.js';
import { hasVoice } from '../tts.js';
import { dayKey, addDays, DAY } from '../srs.js';
import { streakInfo, practised } from '../motivation.js';
import { weekStrip, weakestSkill } from './motiv.js';
import { soundsDrill } from './sounds.js';
import { numbersDrill } from './numbers.js';
import { readingDrill } from './reading.js';
import { walkDrill } from './walk.js';
import { goalLine } from './me.js';
import { homeCards } from './checkpoint.js';
import { phrasesYouCanSay, slowWeeks } from '../checkpoint.js';

// "3 Mar": a day and a month, in the interface's language.
const shortDate = (ts) => new Date(ts).toLocaleDateString(state.ui, { day: 'numeric', month: 'short' });

export function homeView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const now = Date.now();
  const due = dueCards(course, cs, now).length;
  const fresh = course.items.filter((i) => !cs.intro[i.id]).length;
  const goal = state.settings.minutes * 60000;
  // The daily goal is per language: minutes of Spanish do not complete German. The streak stays global.
  const done = todayMs(now, course.id);
  const days = streak(now);
  // (the learner's languages from the catalogue: only the one on screen is loaded; a chip loads the one it picks)
  const mine = Object.keys(state.courses).filter((id) => courseInfo(id));

  const chips = h('div.chips',
    mine.map((id) => h('button.chip' + (id === course.id ? '.on' : ''), {
      type: 'button', 'aria-pressed': String(id === course.id),
      onclick: () => { state.course = id; save(); refresh(); },
    }, courseInfo(id).name[ui])),
    mine.length < CATALOGUE.length
      // (with one or two languages the button says what it does; with more, the plus alone keeps the row short)
      ? h('button.chip.add' + (mine.length <= 2 ? '.wide' : ''), { type: 'button', 'aria-label': t('addLang'), onclick: () => go('add') },
        icon('plus', 18), mine.length <= 2 ? h('span', t('addLang')) : null) : null);

  // The session can end before the time is up when nothing is left to practise: that day is done too.
  const allDone = !!state.days[dayKey(now)]?.doneBy?.[course.id];
  const met = done >= goal || allDone;
  const info = streakInfo(state.days, now);
  // Whole days missed before today. The short way back is offered after two or more, and only when more is
  // due than one session holds; once some of today's time is done, the button leads on to the full goal.
  const missed = daysAway(state.days, now);
  const back = !met && done <= 30000 && offerCatchUp({ missed, due, minutes: state.settings.minutes, pace: pace(course.id) });
  const label = met ? t('startExtra')
    : done > 30000 ? (missed >= 2 ? t('continueTo', { n: state.settings.minutes }) : t('startContinue'))
      : t('startSession', { n: state.settings.minutes });
  // With more than one language, today's minutes in each, so that one is never taken for the other.
  const perCourse = mine.length > 1 ? h('p.hint.per-course', t('todayBy', {
    list: mine.map((id) => t('minLang', { n: Math.floor(todayMs(now, id) / 60000), lang: courseInfo(id).name[ui] })).join(' · '),
  })) : null;
  const heroFor = (back) => h('section.card.hero',
    h('div.hero-ring', ring(done / goal),
      h('div.ring-text', h('b', Math.floor(done / 60000)), h('span', t('ofMin', { n: state.settings.minutes })))),
    h('div.hero-side',
      h('div.streak' + (days ? '.on' : ''), icon('flame', 20), ' ', t(days === 0 ? 'streak0' : days === 1 ? 'streak1' : 'streakN', { n: days })),
      h('div.kv', h('b', due), ' ', t('dueNow')),
      // (what today brings, not all that is left: "585 new items left" on day one was a wall, not a plan)
      h('div.kv', h('b', Math.min(fresh, newBudget(state.settings.minutes, due, null, pace(course.id)))), ' ', t('newToday'))),
    // After days away the main button is the short way back; the full session is one tap further.
    back
      ? [h('button.btn.primary.wide', { type: 'button', onclick: () => go('session?mode=daily&min=3') }, t('startShort')),
        h('button.btn.link', { type: 'button', onclick: () => go('session?mode=daily') }, t('fullSession', { n: state.settings.minutes }))]
      // Goal met: "Practise a bit more" brings new items too, as the summary's "5 more minutes" does. Some of
      // today's time done: "Continue" runs what is left of the goal, not a whole new session on top of it.
      : h('button.btn.primary.wide', { type: 'button', onclick: () => go(met ? 'session?mode=daily&more=1' : done > 30000 ? 'session?mode=daily&rest=1' : 'session?mode=daily') }, label),
    met ? h('p.hint', t(done >= goal ? 'goalMet' : 'allDone')) : null,
    perCourse);

  // A reading-and-spelling course has no listening drill of its own (it would be the writing one again).
  const drills = [['listen', 'ear'], ['read', 'eye'], ['speak', 'mic'], ['write', 'pen'], ['weak', 'target']].filter(([m]) => !(course.script && m === 'listen'))
    .map(([m, ico]) => [m, ico, drillCount(course, cs, m)]);
  // A reading-and-spelling course trains reading and writing; its "speaking" drill is reading aloud.
  const weak = weakestSkill(cs, { mic: state.settings.mic !== false, skills: course.script ? ['read', 'write'] : undefined });
  const weakest = weak && weak.sk;
  // Listening with the sound off would quietly turn into reading: say so, and let one tap fix it.
  const mute = state.settings.audio === false;
  const tile = ([mode, ico, n]) =>
    h('button.drill' + (n && mode === weakest ? '.rec' : ''), {
      type: 'button', disabled: !n,
      onclick: () => {
        if (mode === 'listen' && mute) { state.settings.audio = true; state.settings.audioOff = ''; save(); }
        go('session?mode=' + mode);
      },
    },
    icon(ico, 22), h('div.drill-k', t(course.script && mode === 'speak' ? 'drill_readAloud' : 'drill_' + mode)),
    h('div.sub', mode === 'listen' && mute && n ? t('soundIsOff')
      : n && mode === weakest ? t(weak.why === 'unused' ? 'recUnused' : 'recDrill') : n ? t('nItems', { n }) : t('drillEmpty')));
  // The skills, then the Sounds, Numbers and (in the literacy course) Reading screens (none where a course has
  // no contrasts, number levels or texts), the hands-free walk (not in the literacy course: js/views/walk.js),
  // and Weak spots last: an odd tile at the end takes the whole row.
  const drillGrid = h('div.drills',
    drills.filter(([m]) => m !== 'weak').map(tile),
    soundsDrill(course, cs), numbersDrill(course, cs), readingDrill(course, cs), walkDrill(course, cs),
    drills.filter(([m]) => m === 'weak').map(tile));
  // Everything lives on this phone: say so when saving fails, and suggest a backup once a month.
  const unsaved = !storage.ok || storage.failed ? h('section.card.warn', h('p', t('unsaved')),
    h('button.btn.ghost', { type: 'button', onclick: downloadBackup }, t('backupNow'))) : null;
  // Speaking switched off for the day (on a bus, say): say so, with a way back.
  const micNote = state.settings.mic === false && state.settings.micOff && (cs.profile?.speak ?? 0) < 2
    ? h('section.card.callout.accent', icon('micoff'),
      h('div', h('div', t('homeMicOff')),
        h('button.btn.link.small', { type: 'button', onclick: () => { state.settings.mic = true; state.settings.micOff = ''; save(); refresh(); } }, t('homeMicOn'))))
    : null;

  const backupDue = !unsaved && info.total >= 10 && now - (state.backupAt || 0) > 30 * 86400000
    ? h('section.card.callout', icon('shield'), h('div', h('div', t('backupNudge')),
      h('button.btn.link.small', { type: 'button', onclick: () => { downloadBackup(); refresh(); } }, t('backupNow')))) : null;
  // The headline: what could be said today without help (production cards recalled now with R ≥ 0.9 whose last
  // answer was right) — in the literacy course, written.
  const phrases = phrasesYouCanSay(course, cs, { log: state.log, now });
  let weekMs = 0;
  for (let i = 0; i < 7; i++) weekMs += state.days[dayKey(addDays(now, -i))]?.by?.[course.id] || 0;
  const comeback = back ? h('section.card.callout.accent',
    h('div', h('b', t(missed >= 60 ? 'comebackLong' : 'comebackTitle')), h('div.sub', t('comebackBody')))) : null;
  const hero = heroFor(back);
  // Later weeks: when reviews fill the day and only one new item a day gets in, say so honestly, with what
  // a longer session would bring (a practised day with no new item at all counts too).
  // (only the days since the course was started: one started again today — "Start again" — has no slow days)
  let slowDays = 0;
  for (let i = 1; i <= 5; i++) {
    if (dayKey(addDays(now, -i)) < dayKey(cs.started)) break;
    const d = state.days[dayKey(addDays(now, -i))];
    if (d && practised(d) && (d.newBy?.[course.id] ?? 0) <= 1) slowDays++;
  }
  const longer = 15;
  const slow = fresh && !met && !back && slowDays >= 3;
  const acc = recentAccuracy(course.id), speed = pace(course.id);
  const more = slow && state.settings.minutes < longer ? newBudget(longer, due, acc, speed) : 0;
  // In weeks, not today (ROADMAP §2): when a unit a little way ahead comes at today's time and at the longer one.
  // The rate now is what the learner really met a day over the last week (DF-3), not the engine's budget for
  // today, which today's reviews move; the longer time adds what its budget adds to today's, on as many of the
  // days as were practised.
  const recent = more > 1 ? newPerDay(course.id, { now, started: cs.started }) : null;
  const rateNow = recent ? recent.perDay : 0;
  const rateLonger = recent ? rateNow + Math.max(0, more - newBudget(state.settings.minutes, due, acc, speed)) * (recent.practised / Math.max(1, recent.days)) : 0;
  const weeks = more > 1 ? slowWeeks({ course, cs, order: unitOrder(course, cs), rateNow, rateLonger }) : null;
  const slowText = weeks ? t('slowWeeks', {
    min: state.settings.minutes, longer, n: weeks.unit.index + 1, unit: weeks.unit.title[ui],
    soon: shortDate(now + weeks.daysLonger * DAY), late: shortDate(now + weeks.days * DAY),
  }) : more > 1 ? t('slowNew', { min: state.settings.minutes, n: more, longer }) : t('slowPile');
  const slowNote = slow ? h('section.card.callout', icon('trend'),
    h('div', h('div', slowText),
      more > 1 ? h('button.btn.link.small', { type: 'button', onclick: () => go(`session?mode=daily&min=${longer}`) }, t('slowTry', { longer })) : null)) : null;
  // The week, the habit and what is in long-term memory — only once there is something to show.
  const motiv = info.total ? h('section.card.motiv',
    h('div.kv.hm-phrases', h('b', phrases), ' ', t(course.script ? 'hmPhrasesScript' : 'hmPhrases'), ' · ', t('weekMin', { n: Math.floor(weekMs / 60000), goal: state.settings.minutes * 7 })),
    weekStrip(now),
    info.current > 0 ? h('p.hint', t(!info.doneToday ? 'streakSave' : info.restUsed ? 'restUsed' : 'restLeft')) : null,
    h('button.btn.link.small', { type: 'button', onclick: () => go('settings') },
      state.plan && state.plan.cue ? t('planHome', { cue: t('cue_' + state.plan.cue) }) : t('planSet'))) : null;
  // A missing voice changes every listening exercise: say so first, with a way out.
  const noVoice = hasVoice(course.lang) === false ? h('section.card.warn', h('p', t('noVoice', { lang: course.name[ui] })),
    state.settings.audio !== false ? h('button.btn.link.small', { type: 'button', onclick: () => { state.settings.audio = false; save(); refresh(); } }, t('soundOffNow')) : null) : null;
  // Single-skill drills need something learned first.
  const anyDrill = drills.some(([, , n]) => n > 0);

  // Tips about listening to a language you are learning to speak do not fit a reading-and-spelling course.
  const tips = TIPS.filter((x) => !(x.spoken && course.script));
  const tip = tips[Math.abs(dayKey(now).split('-').reduce((a, b) => a + Number(b), 0)) % tips.length];

  return h('div.page',
    h('header.top', h('h1.logo.small', mark(30), 'Daber'), chips),
    unsaved,
    noVoice,
    comeback,
    hero,
    homeCards(course, cs, now),
    slowNote,
    goalLine(course, cs, now),
    micNote,
    motiv,
    h('h2.section', t('trainOne')),
    anyDrill ? drillGrid : h('p.hint', t('drillsLater')),
    backupDue,
    h('a.card.tip', { href: '#/method' },
      h('div.eyebrow', t('whyTitle')), h('p', tip[ui]), h('span.link', t('howWorks'), icon('chev', 16))));
}
