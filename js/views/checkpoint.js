// Checkpoints, the can-do list, the level line and the course end on screen (W2-P, ROADMAP B13). What to ask,
// what counts and what is stored is decided in js/checkpoint.js; this file draws it.
//
//   #/checkpoint?n=…   full screen: the text (heard at 1.0×, or read in the literacy course; one not heard before
//                      where there is one, else a conversation heard before, and it says so) → 3 gist and 2 detail
//                      questions → a dictation → three timed minutes of speaking (writing, in the literacy
//                      course), each self-rated → the CEFR self-assessment → the result, kept in cs.ext.checkpoint.
//   #/course-end       the next stage (from 80% of the course met) or the course complete (100%): the can-do
//                      list, a 5-minute maintenance mode, what is coming, and places to go on to. Opened earlier
//                      (the course map's last row links here), the whole course ahead: its can-do list and
//                      places to go on to.
//   for other screens: levelCard, candoCard, endCard (Progress) and homeCards (Home).

import { h, icon, tl, toast, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime } from '../store.js';
import { COURSES } from '../courses.js';
import { registerRoute } from '../registry.js';
import { unitOrder } from '../engine.js';
import { speak, stopSpeaking, speakerVoice } from '../tts.js';
import { diffWords } from '../grade.js';
import { segmented, keyRow } from './parts.js';
import { currentWpm } from '../reading.js';
import * as L from '../listen.js';
import * as CP from '../checkpoint.js';

const pick = (o) => (o ? o[state.ui] || o.en : '');
// "Back to Progress" goes to Progress (ES-m5): back in history it led wherever the checkpoint was opened from
// (Home, the course map). In the checkpoint's place in the history, so that Back from Progress does not open it
// again — or back, when it was opened from Progress (no second Progress to step back over). (cameFrom: the
// address before the last change of screen, noted before the screen is drawn: this module loads before js/app.js
// adds its own listener.)
let lastNav = { from: '', to: '' };
globalThis.addEventListener?.('hashchange', (e) => { lastNav = { from: e.oldURL || '', to: e.newURL || '' }; });
const cameFrom = () => (lastNav.to === location.href ? lastNav.from : '');
const toProgress = (from = '') => {
  if (window.__daberNav && /#\/progress$/.test(from)) history.back();
  else location.replace('#/progress');
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (x) => Math.round(x * 100);
// "3 h 20 min", "45 min"
export function hoursText(min) {
  const m = Math.round(min);
  return m >= 60 ? t('hoursMin', { h: Math.floor(m / 60), m: m % 60 }) : t('nMin', { n: m });
}
// Total time with the language in one course: the app's own time plus the minutes logged outside it.
export function totalMinutes(course) {
  const out = CP.outsideMin(state.ext.outside, course.id);
  return CP.appMs(state.days, course.id) / 60000 + out['talk-real'] + out['listen-extra'];
}
const fmtDate = (ts) => new Date(ts).toLocaleDateString(state.ui, { day: 'numeric', month: 'short' });

// ── Progress: where you stand ───────────────────────────────────────────────────────────────────────────
// The honest level line: "working toward A1 / A2", what it rests on, the benchmark, and the last checkpoint.
export function levelCard(course, cs, now = Date.now()) {
  const order = unitOrder(course, cs);
  const due = CP.dueCheckpoint(course, cs);
  const last = CP.lastRun(cs);
  const min = totalMinutes(course);
  const line = CP.levelLine({ script: !!course.script, lemmas: CP.lemmasOf(CP.formsMet(course, cs), course.lang), hours: min / 60, last: last?.run });
  const rows = [];
  if (line.kind === 'script') {
    rows.push(h('p.cp-level.long', t('lvScript')),
      h('p', t('lvScriptSoFar', { u: CP.unitsMetIn(course, cs, order).length, n: course.units.length, x: CP.textsRead(course, cs), h: hoursText(min) })));
    const wpm = currentWpm(cs);
    if (wpm) rows.push(h('p', t('lvWpm', { n: wpm })));
  } else {
    rows.push(h('p.cp-level', t(line.kind === 'A2' ? 'lvA2' : 'lvA1')),
      h('p', t('lvSoFar', { w: line.lemmas.toLocaleString(state.ui), h: hoursText(min) })),
      h('p.sub', t('lvBench', { level: line.kind, h1: line.bench.hours[0], h2: line.bench.hours[1], w: line.bench.words })));
  }
  if (last) {
    const s = CP.scoreRun(last.run);
    rows.push(h('p.sub', t('cpLast', { date: fmtDate(last.run.ts), r: s.right, n: s.asked, d: s.dict == null ? '–' : pct(s.dict) })));
  }
  rows.push(h('p.hint', t('lvNotTest')));
  return h('section.card.cp-card',
    h('h2.ch', t('lvTitle')),
    rows,
    due ? h('button.btn.primary.cp-go', { type: 'button', onclick: () => go('checkpoint?n=' + due) }, t('cpTake'))
      : CP.reached(course, cs) ? h('button.btn.ghost.small', { type: 'button', onclick: () => go('checkpoint?n=' + CP.reached(course, cs)) }, t('cpAgain'))
        : h('p.hint', t('cpNone')));
}

// "What you can do": the units met that list their situations (ticked once solid), the units met that list none
// yet by title, then the ones ahead behind a disclosure. Since the back-fill every Spanish, German, French,
// Italian and Portuguese unit lists its situations (`cando`); in the Russian course only ru19 on do, so where a
// course has units without a list the count of situations says how much of the course it covers. With `all`
// (the course end): every unit in order, those without a list by their title, so the list is never presented as
// complete when it is not.
export function candoCard(course, cs, { all = false } = {}) {
  const rows = CP.candoRows(course, cs, unitOrder(course, cs), { titles: true });
  const listed = rows.filter((r) => r.cando.length);
  if (!listed.length) return null;
  const sit = CP.situations(listed);
  const cover = CP.candoListed(course);
  const row = (r) => h('li.cp-cando.' + r.state + (r.cando.length ? '' : '.bare'),
    h('span.cp-tick', { 'aria-hidden': 'true' }, r.state === 'solid' ? icon('check', 16) : null),
    h('div',
      h('div.cp-unit', t('cdUnit', { n: r.unit.index + 1, title: pick(r.unit.title) }),
        h('span.sub', ' · ', t(r.state === 'solid' ? 'pSolid' : r.state === 'met' ? 'cdMet' : 'cdOpen'))),
      r.cando.length ? h('ul', r.cando.map((c) => h('li', pick(c)))) : null));
  const met = listed.filter((r) => r.state !== 'open'), ahead = listed.filter((r) => r.state === 'open');
  const bare = rows.filter((r) => !r.cando.length && r.state !== 'open');
  return h('section.card.cp-card',
    h('h2.ch', t('cdTitle')),
    h('p.cp-sit', h('b', t('cdSituations', { n: sit.n, of: sit.of }))),
    cover.listed < cover.of ? h('p.sub.cp-partial', t('cdPartial', { u: cover.listed, all: cover.of })) : null,
    all ? h('ul.cp-list', rows.map(row)) : met.length ? h('ul.cp-list', met.map(row)) : h('p.sub', t('cdNone')),
    !all && bare.length ? h('details.cp-ahead.cp-bare', h('summary', t('cdUnlisted', { n: bare.length })), h('ul.cp-list', bare.map(row))) : null,
    !all && ahead.length ? h('details.cp-ahead', h('summary', t('cdAhead', { n: ahead.length })), h('ul.cp-list', ahead.map(row))) : null,
    all && cover.listed < cover.of ? h('p.hint', t('cdByTitle')) : null,
    h('p.hint', t('cdHint')));
}

// Progress: the next stage (80% met) or the course complete, with a way to the course-end screen.
export function endCard(course, cs) {
  const stage = CP.endStage(course, cs);
  if (!stage) return null;
  return h('section.card.callout.accent.cp-end', icon(stage === 'done' ? 'award' : 'trend'),
    h('div', h('h2.ch', t(stage === 'done' ? 'ceDoneTitle' : 'ceNextTitle')),
      h('div.sub', stage === 'done' ? t('ceDone') : t('ceNext', { p: pct(CP.courseShare(course, cs)) })),
      h('button.btn.link.small', { type: 'button', onclick: () => go('course-end') }, t('ceOpen'))));
}

// Home: a checkpoint to take (until "Not now"), and the course end once per stage.
export function homeCards(course, cs, now = Date.now()) {
  const out = [];
  const n = CP.offerOnHome(course, cs, now);
  if (n) {
    out.push(h('section.card.callout.accent.cp-offer', icon('target'),
      h('div', h('div', t('cpOffer', { n: n * CP.EVERY })),
        h('div.row.wrap',
          h('button.btn.link.small', { type: 'button', onclick: () => go('checkpoint?n=' + n) }, t('cpTake')),
          h('button.btn.link.small', { type: 'button', onclick: (e) => { CP.snooze(cs, n, Date.now()); save(); e.currentTarget.closest('.cp-offer')?.remove(); } }, t('cpLater'))))));
  }
  const stage = CP.endStage(course, cs);
  if (stage && !cs.ext?.[CP.PKG]?.seen?.[stage]) {
    out.push(h('section.card.callout.cp-end-home', icon(stage === 'done' ? 'award' : 'trend'),
      h('div', h('div', t(stage === 'done' ? 'ceHomeDone' : 'ceHomeNext', { p: pct(CP.courseShare(course, cs)), lang: course.name[state.ui] })),
        h('button.btn.link.small', { type: 'button', onclick: () => go('course-end') }, t('ceOpen')))));
  }
  return out;
}

// ── #/course-end ────────────────────────────────────────────────────────────────────────────────────────
function courseEndView() {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const stage = CP.endStage(course, cs);
  // Seen: Home stops pointing here for this stage.
  if (stage) { const b = CP.box(cs); (b.seen ||= {})[stage] = Date.now(); save(); }
  const minutes = state.settings.minutes;
  const keepMsg = h('p.sub', { 'aria-live': 'polite' }, minutes === 5 ? t('ceKeepIsSet') : '');
  const keep = h('section.card.cp-card',
    h('h2.ch', t('ceKeep')),
    h('p', t('ceKeepLead')),
    h('button.btn.primary', { type: 'button', onclick: () => go('session?mode=daily&min=5') }, t('ceKeepNow')),
    minutes !== 5 ? h('button.btn.ghost', {
      type: 'button',
      onclick: (e) => { state.settings.minutes = 5; save(); e.currentTarget.remove(); keepMsg.textContent = t('ceKeepIsSet'); },
    }, t('ceKeepSet')) : null,
    keepMsg);
  const res = CP.RESOURCES[course.id] || [];
  const outside = res.length ? h('section.card.cp-card',
    h('h2.ch', t('ceOutside')),
    h('p.cp-check', icon('info', 18), h('span', t('ceCheck'))),
    // (a proper name as it is; a kind of thing in the interface's language: PROD-m3)
    h('ul.cp-res', res.map((r) => h('li', h('b', { dir: 'auto' }, typeof r.name === 'string' ? r.name : pick(r.name)), h('div.sub', pick(r)))))) : null;
  const due = CP.dueCheckpoint(course, cs);
  return h('div.page.cp-page',
    h('header.top', h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => leave('progress') }, icon('back', 20)),
      h('h1', t(stage === 'done' ? 'ceDoneTitle' : stage ? 'ceNextTitle' : 'ceTitle'))),
    // (before the next stage — opened from the course map's last row — the whole course ahead)
    h('p.lead', stage === 'done' ? t('ceDone') : stage ? t('ceNext', { p: pct(CP.courseShare(course, cs)) }) : t('ceAhead', { p: pct(CP.courseShare(course, cs)) })),
    due ? h('button.btn.primary', { type: 'button', onclick: () => go('checkpoint?n=' + due) }, t('cpTake')) : null,
    candoCard(course, cs, { all: true }),
    stage === 'done' ? keep : null,
    stage ? h('section.card.cp-card', h('h2.ch', t('ceComing')), h('p', t('ceComingBody'))) : null,
    outside);
}

// ── #/checkpoint ────────────────────────────────────────────────────────────────────────────────────────
function checkpointView({ n: nParam = '' } = {}) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const body = h('div.s-body', { tabIndex: 0, role: 'region', 'aria-label': t('cpTitle') });
  const foot = h('div.s-foot');
  const reads = !!course.script;
  const root = h('div.session.cp-run',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => { book(); leave('progress'); } }, icon('x')),
      h('div.cp-top', t('cpTitle'))),
    body, foot);
  const from = cameFrom();
  const n = Math.max(1, Math.min(CP.reached(course, cs) || 1, Number(nParam) || CP.reached(course, cs) || 1));
  const order = unitOrder(course, cs);
  const picked = CP.reached(course, cs) ? CP.pickText(course, cs, n, order) : null;
  const src = picked?.src || null;
  // (heard before: the copy says so, and the run is kept as such for the level line)
  const fresh = !!picked?.fresh;

  // Enter runs the main action, unless a button or link has the focus.
  let enter = null;
  const onKey = (e) => {
    if (e.key !== 'Enter' || !enter || e.repeat) return;
    if (e.target.closest?.('button, a, select, summary, textarea')) return;
    e.preventDefault();
    enter();
  };
  document.addEventListener('keydown', onKey);
  let timer = null, token = 0;
  const stopAll = () => { token++; stopSpeaking(); clearInterval(timer); timer = null; };
  // Time is booked as it is spent, by kind: the text as connected listening (reading, in the literacy course),
  // the open minutes as speaking in your own words, the rest as plain practice. Each part is capped, so a
  // screen left open does not count as practice.
  let since = Date.now(), kind = null;
  const CAP = { listen: 6 * 60000, reading: 6 * 60000, 'speak-open': 4 * 60000, null: 4 * 60000 };
  function book(next = null) {
    const now = Date.now();
    const ms = Math.min(CAP[kind] || CAP.null, Math.max(0, now - since));
    if (ms > 1000) { addTime(ms, course.id, now, kind); save(); }
    since = now;
    kind = next;
  }
  root._cleanup = () => { stopAll(); book(); document.removeEventListener('keydown', onKey); };

  const show = (bodyKids, footKids) => {
    body.replaceChildren(...[bodyKids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    body.scrollTop = 0;
    const head = body.querySelector('h1, h2, .label');
    if (!head) return;
    head.tabIndex = -1;
    requestAnimationFrame(() => { if (head.isConnected) head.focus({ preventScroll: true }); });
  };
  const primary = (label, fn, disabled = false) => {
    const b = h('button.btn.primary', { type: 'button', onclick: () => fn(), disabled }, label);
    enter = () => { if (!b.disabled) fn(); };
    return b;
  };
  const step = (key) => h('div.eyebrow', t(key));

  if (!src) {
    show(h('div.prompt', h('h1', t('cpTitle')), h('p', t(CP.reached(course, cs) ? 'cpNoText' : 'cpNone'))),
      h('button.btn.primary', { type: 'button', onclick: () => toProgress(from) }, t('cpBack')));
    return root;
  }

  const rng = CP.rngFrom(`${course.id}#${n}#${new Date().toDateString()}`);
  const gist = src.questions.slice(0, CP.GIST_N).map((q) => CP.shuffleOptions(q, rng));
  const detail = CP.detailQuestions(course, src, { rng, cs });
  const dictAt = CP.dictationLine(course, src, detail.map((d) => d.line));
  const prompts = CP.openPrompts(course, cs, { order, rng });
  const level = reads ? (n >= 2 ? 'A2' : 'A1')
    : CP.levelLine({ lemmas: CP.lemmasOf(CP.formsMet(course, cs), course.lang), hours: totalMinutes(course) / 60, last: CP.lastRun(cs)?.run }).kind;
  const statements = CP.cefrFor(level, reads);
  const run = { ts: Date.now(), src: src.id, fresh, gist: [0, gist.length], detail: [0, detail.length], speak: [], cefr: { level, a: [] } };
  const started = Date.now();
  const cast = [...new Set(src.lines.map((l) => l.who || ''))];
  const chosen = state.settings.voices[course.id] || '';
  // At normal speed (1.0×), whatever the learner's own rate: this is what the checkpoint measures.
  const voice = (who) => ({ ...speakerVoice(course.lang, who || '', cast, { chosen }), rate: 1 });
  const audioOn = () => state.settings.audio !== false;

  // 0. What it is: what the text is, said plainly — one not heard before, or a conversation heard before.
  function whatText() {
    if (!fresh) return t(reads ? 'cpWhatAgainRead' : 'cpWhatAgain', { u: src.unit.index + 1 });
    return t(reads ? 'cpWhatTextRead' : src.kind === 'story' ? 'cpWhatTalk' : 'cpWhatText');
  }
  function intro() {
    show([h('div.prompt.cp-intro', h('div.eyebrow', t('cpAfter', { n: n * CP.EVERY })), h('h1', t('cpTitle')),
      h('p', t(reads ? 'cpLeadScript' : 'cpLead', { what: whatText() })))],
    [primary(t('cpStart'), () => { book('listen'); kind = reads ? 'reading' : 'listen'; (reads || !audioOn() ? readText : listenText)(); })]);
  }

  // 1. The text: heard (twice at most), or read in the literacy course and when there is no sound.
  let plays = 0, silent = false;
  function listenText() {
    const status = h('p.hint', { 'aria-live': 'polite' }, '');
    const playBtn = h('button.btn.ghost.wide.cp-play', { type: 'button' }, icon('play', 20), ' ', t('cpPlay'));
    const next = primary(t('cpToQuestions'), () => { stopAll(); question(0); }, true);
    playBtn.onclick = async () => {
      if (plays >= 2) return;
      plays++;
      playBtn.disabled = true;
      const mine = ++token;
      status.textContent = t('cpPlaying');
      for (let i = 0; i < src.lines.length; i++) {
        const ok = await speak(src.lines[i].t, course.lang, voice(src.lines[i].who));
        if (mine !== token) return;
        if (!ok && i === 0) { silent = true; return readText(); }
        await wait(350);
        if (mine !== token) return;
      }
      status.textContent = '';
      next.disabled = false;
      if (plays < 2) { playBtn.disabled = false; playBtn.lastChild.textContent = t('cpPlayAgain'); }
    };
    show(h('div.prompt', step('cp1'), h('h2', h('bdi', pick(src.title))), h('p', t('cpListenLead')), playBtn, status), next);
  }
  function readText() {
    if (!reads && kind !== 'reading') book('reading'); // read instead of heard: booked as reading
    const rows = src.lines.map((l) => h('div.story-row.text', l.who ? h('span.story-who', l.who) : null, h('bdi', tl(l.st || l.t, course))));
    show([h('div.prompt.cp-read', step(reads ? 'cp1Read' : 'cp1'), h('h2', h('bdi', pick(src.title))),
      h('p.hint', t(silent ? 'cpSilent' : reads ? 'cpReadLead' : 'cpSoundOff'))), h('div.card.story.cp-text', h('div.story-rows', rows))],
    primary(t('cpToQuestions'), () => question(0)));
  }

  // 2. Questions: the text's own (gist), then "which did you hear" (detail). No text on screen now.
  function question(i) {
    const all = gist.length + detail.length;
    if (i >= all) { book(null); return dictation(); }
    const isGist = i < gist.length;
    const q = isGist ? gist[i] : detail[i - gist.length];
    const next = primary(t('continue'), () => question(i + 1), true);
    const labels = isGist ? q.options.map((o) => pick(o)) : q.options;
    const buttons = labels.map((label, k) => {
      const b = h('button.choice', { type: 'button' }, isGist ? label : h('bdi', tl(label, course)));
      b.onclick = () => {
        buttons.forEach((c) => { c.disabled = true; });
        b.classList.add('picked');
        b.setAttribute('aria-pressed', 'true');
        if (k === q.answer) run[isGist ? 'gist' : 'detail'][0]++;
        next.disabled = false;
        // (the choice that had the focus is disabled now: the keyboard goes on to Continue, not to <body>)
        next.focus({ preventScroll: true });
      };
      return b;
    });
    show([h('div.prompt', step(reads ? 'cp1Read' : 'cp1'), h('div.label', t('cpQ', { i: i + 1, n: all })),
      h('div.meaning.big', isGist ? pick(q.q) : t(reads ? 'cpWhichRead' : 'cpWhichHeard'))), h('div.choices', buttons)], next);
  }

  // 3. Dictation: one line of the text, heard up to three times (read aloud by nobody in a silent phone:
  //    then it is skipped rather than turned into copying).
  function dictation() {
    const line = src.lines[dictAt];
    if (!line || !audioOn() || silent) return openMinute(0);
    let heard = 0;
    const input = h('input.answer', { type: 'text', lang: course.lang, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false, 'aria-label': t('typeHear') });
    const play = h('button.btn.ghost.cp-play', { type: 'button' }, icon('play', 20), ' ', t('cpPlay'));
    const sayIt = async () => {
      if (heard >= 3) return;
      heard++;
      play.disabled = heard >= 3;
      await speak(line.t, course.lang, voice(line.who));
      input.focus({ preventScroll: true });
    };
    play.onclick = sayIt;
    const check = () => {
      const d = diffWords(input.value, line.t, course.lang);
      const s = CP.dictationScore(d);
      run.dict = [s.right, s.of];
      // (a piece glued to the one before it, "l'" + "acqua", takes no space)
      const marked = d.target.flatMap((p, i) => [i && !p.glue ? ' ' : '', h('span' + (p.ok ? '' : '.cp-miss'), p.w)]);
      show([h('div.prompt', step('cp2'), h('div.label', t('cpDictScore', { r: s.right, n: s.of })),
        h('div.cp-dict', h('div.sub', t('cpTheLine')), h('bdi.tl', { lang: course.lang }, marked)),
        input.value.trim() ? h('div.cp-dict', h('div.sub', t('yourAnswer')), h('bdi.tl', { lang: course.lang }, input.value)) : null)],
      primary(t('continue'), () => openMinute(0)));
    };
    const keys = keyRow(input, course, (sys) => { state.settings.sysKb = sys; save(); dictationRedraw(); });
    function dictationRedraw() { heard = Math.max(0, heard - 1); dictation(); }
    show(h('div.prompt', step('cp2'), h('div.label', t('cpDictLead')), play, input, keys),
      primary(t('check'), check));
    setTimeout(sayIt, 300);
  }

  // 4. Three open minutes: the task, a minute on the clock (or less), then how it went.
  function openMinute(k) {
    if (k >= prompts.length) { book(null); return selfAssess(); }
    const p = prompts[k];
    const clock = h('div.cp-clock', { role: 'timer', 'aria-live': 'off' }, String(CP.SPEAK_SECONDS));
    const area = reads ? h('textarea.answer.cp-write', { lang: course.lang, dir: 'ltr', rows: 5, 'aria-label': t('cpWriteHere'), disabled: true }) : null;
    // (the literacy course's own keyboard, as in its exercises: a phone may have no Russian keyboard installed)
    const keys = h('div.cp-keys');
    const swap = (sys) => { state.settings.sysKb = sys; save(); keys.replaceChildren(keyRow(area, course, swap) || ''); area.focus(); };
    if (area) keys.append(keyRow(area, course, swap) || '');
    const done = h('button.btn.ghost', { type: 'button', hidden: true, onclick: () => rate() }, t('cpStop'));
    const go1 = primary(t('cpGo'), () => {
      book(reads ? null : 'speak-open');
      go1.hidden = true;
      done.hidden = false;
      if (area) { area.disabled = false; area.focus(); }
      let left = CP.SPEAK_SECONDS;
      enter = null;
      timer = setInterval(() => {
        left--;
        clock.textContent = String(Math.max(0, left));
        if (left <= 0) rate();
      }, 1000);
    });
    function rate() {
      clearInterval(timer);
      timer = null;
      book(null);
      const opts = [0, 1, 2, 3].map((v) => h('button.choice', {
        type: 'button',
        onclick: () => { run.speak.push(v); openMinute(k + 1); },
      }, t((reads ? 'cpW' : 'cpR') + v)));
      show([h('div.prompt', step(reads ? 'cp3Write' : 'cp3'), h('div.label', t('cpRate')), h('div.meaning', pick(p.task))), h('div.choices', opts)], []);
      enter = null;
    }
    show(h('div.prompt.cp-open', step(reads ? 'cp3Write' : 'cp3'),
      h('div.label', t('cpTask', { i: k + 1, n: prompts.length })),
      k === 0 ? h('p.hint', t(reads ? 'cpWriteLead' : 'cpSpeakLead', { lang: course.name[state.ui] })) : null,
      // (the task with every question of its card: together they fill the minute — ES-m3)
      h('div.meaning.big', pick(p.task)), ...(p.qs?.length ? p.qs : p.q ? [p.q] : []).map((q) => h('div.meaning', pick(q))),
      clock, area, area ? keys : null, h('p.hint', t('cpSeconds'))),
    [go1, done]);
  }

  // 5. The CEFR self-assessment: one statement per skill, answered for real life.
  function selfAssess() {
    const answers = new Array(statements.length).fill(null);
    const rows = statements.map((s, i) => {
      const id = `cp-st-${i}`;
      const seg = segmented([[0, t('notYet')], [1, t('cpA1')], [2, t('cpA2')]], null, (v) => { answers[i] = v; });
      seg.setAttribute('aria-labelledby', id);
      return h('li.cp-st', h('div.sub', t('cpSk_' + s.sk)), h('p', { id }, pick(s)), seg);
    });
    show([h('div.prompt', step('cp4'), h('h2', reads ? t('cpSelfTitleScript') : t('cpSelfTitle', { level })), h('p.hint', t('cpSelfLead')))], primary(t('cpFinish'), () => {
      run.cefr.a = answers.filter((v) => v != null);
      finish();
    }));
    body.append(h('ul.cp-sts', rows));
  }

  // 6. Kept, and shown. A library text goes on the re-listen schedule like any first hearing, a conversation
  //    heard before is a re-listen; a unit's conversation heard here for the first time stays new for its own
  //    screen, which tells it in full (the text, the parts, its lines as practice).
  function finish() {
    book(null);
    run.ms = Date.now() - started;
    if (!run.dict) delete run.dict;
    CP.saveRun(cs, n, CP.cleanRun(run));
    const right = run.gist[0] + run.detail[0], asked = run.gist[1] + run.detail[1];
    try {
      if (src.kind === 'text') L.finishText(course, cs, src.id, { correct: right, total: asked });
      else if (!fresh) { L.syncCards(course, cs); if (cs.ext?.listen?.cards?.[src.id]) L.finishListen(course, cs, src.id, { correct: run.gist[0], total: run.gist[1], asked: 0, read: reads || silent }); }
    } catch (e) { console.error('checkpoint: the text was not scheduled', e); }
    save();
    const s = CP.scoreRun(run);
    const sp = s.speak == null ? null : Math.round(s.speak);
    show([h('div.prompt.cp-result', icon('award', 40), h('h1', t('cpDone')),
      h('ul.cp-sum',
        h('li', t('cpUnderstood', { r: right, n: asked })),
        run.dict ? h('li', t('cpDict', { r: run.dict[0], n: run.dict[1] })) : null,
        sp == null ? null : h('li', t(reads ? 'cpWrote' : 'cpSpoke'), ' ', t((reads ? 'cpW' : 'cpR') + sp)),
        run.cefr.a.length ? h('li', t(reads ? 'cpSelfScript' : 'cpSelf', { level, yes: run.cefr.a.filter((v) => v === 2).length, n: run.cefr.a.length })) : null),
      h('p.hint', t(fresh ? 'cpHonest' : reads ? 'cpHonestAgainRead' : 'cpHonestAgain')))],
    primary(t('cpBack'), () => toProgress(from)));
    toast(t('saved'));
  }

  intro();
  return root;
}

registerRoute('checkpoint', checkpointView, { bare: true, title: 'cpTitle' });
registerRoute('course-end', courseEndView, { title: 'ceTitle' });
