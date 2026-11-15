// The Russian reading track on screen (W1-R, ROADMAP B10, B11): the reading screen (#/reading: your speed,
// texts to read, the word ladder), one timed read or a ladder (#/reading-run?id=… | ?ladder=1), and the card
// "Write on your own phone" (#/reading-phone). What to read and how a read is scored is in js/reading.js;
// the re-read schedule is the listening one (js/listen.js), so the daily slot and this screen agree.
//
// A read, in order: the text appears and the clock starts → read silently, tap Done → three questions →
// your speed, and the text again with each line a tap away from being heard.

import { h, icon, tl, leave, go, toast } from '../ui.js';
import { t, STRINGS } from '../i18n.js';
import { state, save, courseState, addTime } from '../store.js';
import { COURSES } from '../courses.js';
import { registerRoute } from '../registry.js';
import { speak, stopSpeaking, canRecognize, recognize } from '../tts.js';
import { checkSpoken } from '../grade.js';
import { DAY, dayStart } from '../srs.js';
import * as L from '../listen.js';
import * as R from '../reading.js';
import { castOf, stepRegion, stepFocus } from './story.js';

const pick = (o) => (o ? o[state.ui] || o.en : '');
const KINDS = ['dialogue', 'message', 'voicemail', 'notice', 'menu', 'monologue', 'story', 'news'];
const daysBetween = (a, b) => Math.round((dayStart(b) - dayStart(a)) / DAY);
const inDays = (n) => (n <= 1 ? t('lsIn1') : n === 2 ? t('lsIn2') : t('lsInN', { n }));
const BAND_KEYS = ['rdBand0', 'rdBand1', 'rdBand2', 'rdBand3'];
// Lines shown once their strings are there (js/strings/reading.js, the strings' owner): what reading again gains
// (RU-5), and why a read was not kept when its questions went wrong — meanwhile, the bands' note, which says
// that understanding comes first and the questions check it.
const GAIN = 'rdRereadGain', NOT_UNDERSTOOD = 'rdNotUnderstood';
const mmss = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// What a text is: "Level 1 · Dialogue · after unit 3", or a unit's own text.
function kindLine(course, src) {
  if (src.kind === 'story') return `${t('storyText')} · ${t('lsUnit', { n: src.unit.index + 1 })}`;
  return [t('rdLevel', { n: src.level || 1 }), t(KINDS.includes(src.type) ? 'lsKind_' + src.type : 'lsKind_story'), t('lsAfter', { n: src.unit.index + 1 })].join(' · ');
}

// Time spent here is reading, booked as the listen screens book theirs: capped per stretch, not while the app
// is in the background.
function clock(courseId, cap) {
  let since = Date.now();
  const book = () => {
    const now = Date.now();
    const ms = Math.min(cap, Math.max(0, now - since));
    since = now;
    if (ms > 0) { addTime(ms, courseId, now, 'reading'); save(); }
  };
  const onVis = () => { if (document.visibilityState === 'hidden') book(); else since = Date.now(); };
  document.addEventListener('visibilitychange', onVis);
  return { book, stop() { book(); document.removeEventListener('visibilitychange', onVis); } };
}

// ── The speed chart ──────────────────────────────────────────────────────────
// Each kept read as a dot, in order, against the three bands (60 · 120 · 180 words a minute); the first reads
// of texts joined — the speed now — and a text read again a dot of its own, muted and not joined (RU-5: a text
// read again goes faster because it is known). Drawn left to right in both interfaces (time runs that way on
// every chart in the app); the colours are the :root tokens, so dark mode needs nothing of its own.
function speedChart(runs) {
  const W = 320, H = 150, padL = 8, padR = 42, padT = 14, padB = 12;
  const top = Math.max(200, ...runs.map((r) => r.wpm + 20));
  const x = (i) => padL + (runs.length < 2 ? (W - padL - padR) / 2 : (i * (W - padL - padR)) / (runs.length - 1));
  const y = (v) => padT + (1 - v / top) * (H - padT - padB);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs, text) => {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    if (text != null) n.textContent = text;
    return n;
  };
  // (the speed now: the first reads; their last one is the dot marked and labelled)
  const firsts = runs.map((r, i) => ({ r, i })).filter(({ r }) => !r.re);
  const lastAt = firsts.at(-1)?.i ?? -1;
  // (the label's last and best: of the first reads, or of the re-reads when there is no first read among them)
  const told = firsts.length ? firsts.map(({ r }) => r) : runs;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'rd-chart', role: 'img', 'aria-label': t('rdChartLabel', { n: runs.length, last: told.at(-1)?.wpm ?? 0, best: Math.max(0, ...told.map((r) => r.wpm)) }) });
  for (const b of R.BANDS) {
    svg.append(el('line', { x1: padL, x2: W - padR, y1: y(b), y2: y(b), class: 'rd-band' }));
    svg.append(el('text', { x: W - padR + 10, y: y(b) + 4, class: 'rd-band-label' }, String(b)));
  }
  svg.append(el('line', { x1: padL, x2: W - padR, y1: y(0), y2: y(0), class: 'rd-axis' }));
  if (firsts.length > 1) svg.append(el('polyline', { points: firsts.map(({ r, i }) => `${x(i)},${y(r.wpm)}`).join(' '), class: 'rd-line' }));
  runs.forEach((r, i) => svg.append(el('circle', r.re
    ? { cx: x(i), cy: y(r.wpm), r: 3, class: 'rd-dot re', style: 'stroke: var(--muted); stroke-width: 1.5' }
    : { cx: x(i), cy: y(r.wpm), r: i === lastAt ? 4.5 : 3, class: i === lastAt ? 'rd-dot last' : 'rd-dot' })));
  if (lastAt >= 0) svg.append(el('text', { x: Math.min(x(lastAt), W - padR - 6), y: Math.max(12, y(runs[lastAt].wpm) - 9), class: 'rd-last', 'text-anchor': 'middle' }, String(runs[lastAt].wpm)));
  return h('div.rd-chart-wrap', { dir: 'ltr' }, svg);
}

// ── #/reading ────────────────────────────────────────────────────────────────
function readingView() {
  const course = COURSES[state.course];
  const head = h('header.top', h('h1', t('rdTitle')), h('div.sub', course.name[state.ui]));
  if (!course.script) {
    return h('div.page.rd-page', head, h('div.card.rd-card', h('p', t('rdOnlyScript')), h('button.btn.ghost', { type: 'button', onclick: () => go('') }, t('back'))));
  }
  const cs = courseState(course.id, course.defaultProfile);
  L.syncCards(course, cs);
  const now = Date.now();
  const list = R.readingList(course, cs, now);
  // The speed now is first reads (RU-5): a text read again goes faster because it is known, so it is a dot of
  // its own on the chart, and what reading again gains a line of its own. (Until a first read is timed, each
  // text's earliest timed read stands in: R.currentWpm.)
  const runs = R.history(cs, 30);
  const current = R.currentWpm(cs);
  const gain = R.rereadGain(cs);

  const speed = h('section.card.rd-card.rd-speed',
    h('h2', t('rdSpeedTitle')),
    runs.length
      ? [current ? h('div.rd-now', h('span.rd-num', String(current)), h('span.rd-unit', t('rdWpm')), h('span.rd-band-name', t(BAND_KEYS[R.bandOf(current)]))) : null, speedChart(runs),
        gain.texts && gain.wpm > 0 && STRINGS[GAIN] ? h('p.rd-reread', t(GAIN, { n: gain.wpm, k: gain.texts })) : null,
        h('p.hint', t('rdBandsHint'))]
      : h('p.hint', t('rdSpeedEmpty')));

  const due = R.dueToReread(course, cs, now);
  const item = (row) => {
    const { src } = row;
    const dueTxt = row.due == null ? null : row.dueNow ? t('rdDueNow') : t('rdDueIn', { when: inDays(Math.max(1, daysBetween(now, row.due))) });
    const label = t(row.read ? 'rdReadAgain' : 'rdRead');
    return h('li.rd-item' + (row.dueNow ? '.due' : ''),
      h('div.rd-item-head', h('div.rd-item-title', h('bdi', pick(src.title))), h('div.rd-item-kind', kindLine(course, src))),
      h('div.rd-item-meta',
        h('span', t('rdWords', { n: row.words })),
        row.best ? h('span', t('rdBest', { n: row.best })) : h('span', t('rdNotTimed'))),
      dueTxt ? h('div.rd-item-due', dueTxt) : null,
      h('button.btn.ghost.small', { type: 'button', 'aria-label': `${label}: ${pick(src.title)}`, onclick: () => go('reading-run?id=' + encodeURIComponent(src.id)) }, icon('eye', 18), ' ', label));
  };
  const texts = list.filter((r) => r.level != null), units = list.filter((r) => r.level == null);

  return h('div.page.rd-page', head,
    h('p.lead', t('rdLead')),
    speed,
    due.length ? h('section.card.rd-card.rd-due', h('h2', t('rdDueTitle')), h('p.hint', t('rdDueHint')),
      h('div.row.wrap', due.slice(0, 3).map((src) => h('button.btn.primary.small', { type: 'button', onclick: () => go('reading-run?id=' + encodeURIComponent(src.id)) }, h('bdi', pick(src.title)))))) : null,
    h('section.rd-section', h('h2', t('rdTexts')),
      texts.length ? h('ul.rd-list', texts.map(item)) : h('p.hint', t('rdNoTexts'))),
    units.length ? h('section.rd-section', h('h2', t('rdUnitTexts')), h('ul.rd-list', units.map(item))) : null,
    h('section.card.rd-card.rd-ladder-card',
      h('h2', t('rdLadderTitle')), h('p', t('rdLadderLead')),
      h('p.rd-sample', { lang: course.lang, dir: 'ltr' }, 'пра-ви-тель-ство → правительство'),
      h('button.btn.primary', { type: 'button', onclick: () => go('reading-run?ladder=1') }, t('rdLadderStart'))),
    h('a.card.rd-card.rd-phone-link', { href: '#/reading-phone' },
      icon('kbd', 22), h('div', h('div.rd-link-title', t('rdPhoneTitle')), h('div.sub', t('rdPhoneLead'))), icon('chev', 20)));
}

// ── #/reading-run?id=… : one timed read ─────────────────────────────────────
function runRead(root, body, foot, course, cs, src, setEnter) {
  const words = R.wordCount(src.lines, course.lang);
  const meta = L.metaOf(cs, src.id);
  const first = !L.heard(cs, src);
  // (read before: on this screen, in a session or as a unit's story — a re-read, kept apart from the speed now)
  const again = !first || R.runsOf(cs, src.id).length > 0;
  // "Read again" before the text is due is not a review (CODE-m5, R.notDue): it keeps its date, and earns at
  // most a point — whether it was due when the read opened.
  const due = R.dueNow(cs, src.id);
  const qs = L.gistQuestions(src.questions, first ? 0 : meta.q, L.TEXT_QS);
  const voice = castOf(src.lines, course, 1);
  const time = clock(course.id, L.capMs('text', L.estimateMs(course, src, 'text')));
  let started = 0, hiddenAt = 0, hidden = 0, ticker = 0, run = null, readMs = 0, correct = 0;
  const missed = new Set();

  const show = (kids, footKids) => {
    body.replaceChildren(...[kids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    body.scrollTop = 0;
    // (each phase starts at its heading or question; the silent reading, which has neither, at the text: the body)
    stepFocus(body);
  };
  const primary = (label, fn) => { const b = h('button.btn.primary', { type: 'button', onclick: fn }, label); setEnter(fn); return b; };
  const title = () => [h('div.eyebrow', kindLine(course, src)), h('h2', h('bdi', pick(src.title)))];
  const textRows = (opts = {}) => src.lines.map((l, n) => h('div.rd-line' + (opts.missed?.has(n) ? '.missed' : ''),
    l.who ? h('span.rd-who', l.who) : null,
    opts.tap ? h('button.rd-say', { type: 'button', 'aria-label': `${t('lsPlayLine')}: ${l.t}`, onclick: () => { if (state.settings.audio !== false) speak(l.t, course.lang, voice(l.who)); } }, icon('play', 18), h('span.rd-t', tl(l.st || l.t, course)))
      : h('span.rd-t', tl(l.st || l.t, course)),
    opts.tap ? h('span.sub.rd-tr', { hidden: true }, pick(l)) : null,
    opts.missed?.has(n) ? h('span.story-tag', t('storyAnswerHere')) : null));

  // The app in the background is not reading: that time is left out of the clock.
  const onVis = () => {
    if (!started || readMs) return;
    if (document.visibilityState === 'hidden') hiddenAt = Date.now();
    else if (hiddenAt) { hidden += Date.now() - hiddenAt; hiddenAt = 0; }
  };
  document.addEventListener('visibilitychange', onVis);

  // 1. What is coming, and the start button: the clock starts with the text.
  function intro() {
    const best = R.bestWpm(cs, src.id);
    show(h('div.card.rd-card.rd-read', title(),
      h('p.rd-count', t('rdWords', { n: words }), best ? ` · ${t('rdBest', { n: best })}` : ''),
      h('p.hint', t('rdIntroHint'))),
    primary(t('rdStart'), reading));
  }
  // 2. Silent reading, the clock running.
  function reading() {
    started = Date.now();
    const timer = h('span.rd-timer', { role: 'timer', 'aria-live': 'off' }, '0:00');
    ticker = setInterval(() => { timer.textContent = mmss(Date.now() - started - hidden); }, 500);
    show(h('div.card.rd-card.rd-read', h('div.rd-read-top', h('div.eyebrow', t('rdReading')), timer), h('div.rd-text', { lang: course.lang, dir: 'ltr' }, textRows())),
      primary(t('rdDoneReading'), stopReading));
  }
  // The time is taken here; the run is kept only after the questions, if they show the text was understood (RU-5).
  function stopReading() {
    clearInterval(ticker);
    readMs = Math.max(1, Date.now() - started - hidden);
    return qs.length ? question(0) : selfCheck();
  }
  // 3. The questions (as the listen screens ask them, in a stable shuffle on a text read again).
  function question(i) {
    if (i >= qs.length) return result(qs.length);
    const q = src.questions[qs[i]];
    let next;
    const order = first ? q.options.map((_, k) => k) : L.optionOrder(q.options.length, L.optionSeed(src.id, qs[i], meta.n));
    const buttons = order.map((k) => {
      const b = h('button.choice', { type: 'button' }, pick(q.options[k]));
      b.onclick = () => {
        buttons.forEach((c, n) => { c.disabled = true; if (order[n] === q.answer) c.classList.add('right'); });
        if (k === q.answer) correct++;
        else { b.classList.add('wrong'); (q.lines || []).forEach((n) => missed.add(n)); }
        next.disabled = false;
        // (the choice that had the focus is disabled now: the keyboard goes on to Continue, not to <body>)
        next.focus({ preventScroll: true });
      };
      return b;
    });
    next = primary(t('continue'), () => { if (!next.disabled) question(i + 1); });
    next.disabled = true;
    show([h('div.prompt', h('div.label', t('storyQ', { i: i + 1, n: qs.length })), h('div.meaning.big', pick(q.q))), h('div.choices', buttons)], next);
  }
  function selfCheck() {
    const answer = (ok) => { correct = ok ? 1 : 0; result(1); };
    show(h('div.prompt', h('div.label', t('lsFollowQ')), h('p.hint', t('lsFollowHint'))),
      [h('button.btn.bad', { type: 'button', onclick: () => answer(false) }, t('lsFollowNo')), h('button.btn.good', { type: 'button', onclick: () => answer(true) }, t('lsFollowYes'))]);
  }
  // 4. The speed, the score, and the text to hear line by line. Leaving rates the text on the schedule.
  function result(total) {
    run = R.recordRun(cs, src.id, { words, ms: readMs, re: again, level: R.levelOf(src), correct, total });
    save();
    const change = run.kept && run.prev ? run.wpm - run.prev.wpm : null;
    // Not kept: too quick to be a read (a level-1 text: over 250 words a minute), or not understood.
    const speedLine = !run.kept ? h('p.rd-note.warn', run.why === 'understood' ? t(STRINGS[NOT_UNDERSTOOD] ? NOT_UNDERSTOOD : 'rdBandsHint') : t('rdNotCounted'))
      : h('div.rd-now', h('span.rd-num', String(run.wpm)), h('span.rd-unit', t('rdWpm')), h('span.rd-band-name', t(BAND_KEYS[run.band])));
    const changeLine = change == null ? (run.kept ? h('p.hint', t('rdFirstTime')) : null)
      : h('p.rd-change' + (change >= 0 ? '.up' : ''), change >= 0 ? t('rdFaster', { n: change }) : t('rdSlower', { n: -change }));
    const rows = textRows({ tap: true, missed });
    const trBtn = h('button.btn.link.small', {
      type: 'button', 'aria-pressed': 'false',
      onclick: () => {
        const on = trBtn.getAttribute('aria-pressed') !== 'true';
        trBtn.setAttribute('aria-pressed', String(on));
        trBtn.textContent = t(on ? 'lsHideTr' : 'lsShowTr');
        rows.forEach((r) => { const tr = r.querySelector('.rd-tr'); if (tr) tr.hidden = !on; });
      },
    }, t('lsShowTr'));
    const finish = () => {
      const r = R.finishRead(course, cs, src, { correct, total, due }, Date.now());
      cs.xp = (cs.xp || 0) + (r?.xp || 0);
      save();
      end();
    };
    // (the screen opens at the top, on the speed — the headline of a read; the lines that hold a missed answer
    // are marked, and one tap away)
    const firstMiss = rows.find((_, n) => missed.has(n));
    const missBtn = firstMiss ? h('button.btn.link.small', { type: 'button', onclick: () => firstMiss.scrollIntoView?.({ block: 'center', behavior: 'smooth' }) }, t('rdShowMissed')) : null;
    show(h('div.card.rd-card.rd-result', title(),
      speedLine, changeLine,
      total ? h('div.story-score', t('storyScore', { ok: correct, n: total })) : null,
      h('p.hint', t(state.settings.audio === false ? 'rdTapLineSilent' : 'rdTapLine')),
      h('div.row.wrap.rd-result-btns', trBtn, missBtn),
      h('div.rd-text', { lang: course.lang, dir: 'ltr' }, rows)),
    primary(t('done'), finish));
  }
  function end() {
    cleanup();
    leave('reading');
  }
  function cleanup() {
    clearInterval(ticker);
    stopSpeaking();
    time.stop();
    document.removeEventListener('visibilitychange', onVis);
  }
  root._cleanup = cleanup;
  intro();
}

// ── #/reading-run?ladder=1 : the word ladder ─────────────────────────────────
function runLadder(root, body, foot, course, cs, setEnter) {
  const list = R.ladderWords(course, cs);
  const time = clock(course.id, 240000);
  let i = 0, smooth = 0, listening = null;
  const show = (kids, footKids) => {
    body.replaceChildren(...[kids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    stepFocus(body);
  };
  const stopMic = () => { listening?.stop(); listening = null; };
  if (!list.length) {
    show(h('div.card.rd-card', h('p', t('rdLadderEmpty'))), h('button.btn.primary', { type: 'button', onclick: () => leave('reading') }, t('continue')));
    root._cleanup = () => time.stop();
    return;
  }
  // Read aloud: the microphone when there is one and it is on in Settings (the word heard is checked), and
  // always "I read it" / "Not yet".
  const micBtn = (word, onOk, status) => {
    if (!canRecognize || state.settings.mic === false) return null;
    const b = h('button.btn.ghost', { type: 'button' }, icon('mic', 18), ' ', t('rdReadAloud'));
    b.onclick = () => {
      stopMic();
      status.textContent = t('listening');
      const mine = (listening = recognize(course.lang));
      mine.promise.then((guesses) => {
        if (listening !== mine) return;
        listening = null;
        if (!guesses.length) { status.textContent = t('heardNothing'); return; }
        const ok = checkSpoken(guesses, [word], course.lang, course.lexicon, { pronouns: false, ownName: false }).ok;
        status.textContent = ok ? t('rdHeardRight', { w: guesses[0] }) : t('rdHeardOther', { w: guesses[0] });
        if (ok) onOk();
      }).catch(() => { if (listening === mine) listening = null; status.textContent = t('rdMicFailed'); });
    };
    return b;
  };
  function step(phase) {
    stopMic();
    if (i >= list.length) return finish();
    const x = list[i];
    const status = h('p.rd-heard', { 'aria-live': 'polite' });
    // (with sound off in Settings there is nothing to hear: no button)
    const hear = state.settings.audio === false ? null
      : h('button.btn.link.small', { type: 'button', onclick: () => speak(x.w, course.lang, { rate: state.settings.rate }) }, icon('play', 18), ' ', t('rdHearIt'));
    const label = h('div.label', { 'data-focus': '' }, t('rdLadderN', { i: i + 1, n: list.length }));
    if (phase === 'syl') {
      const next = () => step('whole');
      show(h('div.card.rd-card.rd-ladder', label, h('p.hint', t('rdSylHint')),
        h('div.rd-word.syl', { lang: course.lang, dir: 'ltr' }, x.syl.map((s, k) => [k ? h('span.rd-dash', { 'aria-hidden': 'true' }, '-') : null, h('span', s)])),
        h('div.row.center', micBtn(x.w, next, status), hear), status),
      primary(t('rdNextWhole'), next));
      return;
    }
    const answer = (ok) => { if (ok) smooth++; i++; step('syl'); };
    show(h('div.card.rd-card.rd-ladder', label, h('p.hint', t('rdWholeHint')),
      h('div.rd-word', { lang: course.lang, dir: 'ltr' }, x.st),
      h('div.row.center', micBtn(x.w, () => answer(true), status), hear), status),
    [h('button.btn.bad', { type: 'button', onclick: () => answer(false) }, t('rdNotYet')), primary(t('rdReadIt'), () => answer(true))]);
  }
  const primary = (label, fn) => { const b = h('button.btn.primary', { type: 'button', onclick: fn }, label); setEnter(fn); return b; };
  function finish() {
    R.ladderDone(cs);
    save();
    show(h('div.card.rd-card.rd-ladder', h('div.label', { 'data-focus': '' }, t('rdLadderDone')), h('p', t('rdLadderScore', { ok: smooth, n: list.length })), h('p.hint', t('rdLadderAfter'))),
      primary(t('done'), () => { cleanup(); leave('reading'); }));
  }
  function cleanup() { stopMic(); stopSpeaking(); time.stop(); }
  root._cleanup = cleanup;
  step('syl');
}

function runView({ id = '', ladder = '' } = {}) {
  const course = COURSES[state.course];
  const body = h('div.s-body');
  const foot = h('div.s-foot');
  const root = h('div.session.rd-run',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('reading') }, icon('x'))),
    body, foot);
  // (named by the phase on screen, which starts at its heading or question: show() in runRead and runLadder; the
  // silent reading has neither, and starts at the text: the body, a tab stop while it scrolls)
  const region = stepRegion(root, body, foot, t('rdTitle'));
  if (!course.script) { queueMicrotask(() => location.replace('#/reading')); return root; }
  const cs = courseState(course.id, course.defaultProfile);
  L.syncCards(course, cs);
  // Enter runs the main action, unless a button has the focus.
  let enter = null;
  const onKey = (e) => {
    if (e.key !== 'Enter' || !enter || e.repeat) return;
    if (e.target.closest?.('button, a, select, summary')) return;
    e.preventDefault();
    enter();
  };
  document.addEventListener('keydown', onKey);
  const setEnter = (fn) => { enter = fn; };
  if (ladder === '1') runLadder(root, body, foot, course, cs, setEnter);
  else {
    const src = L.sourceById(course, id);
    if (!src || !L.isOpen(course, cs, src)) { document.removeEventListener('keydown', onKey); queueMicrotask(() => location.replace('#/reading')); return root; }
    runRead(root, body, foot, course, cs, src, setEnter);
  }
  const inner = root._cleanup;
  root._cleanup = () => { document.removeEventListener('keydown', onKey); inner?.(); region.stop(); };
  return root;
}

// ── #/reading-phone : writing Russian on your own phone ──────────────────────
// Menu names move between phone models and system versions: every path is marked "check on your phone",
// and nothing here claims more than the usual way (ROADMAP §D: to be verified on real devices).
function phoneView() {
  const course = COURSES[state.course];
  const ru = course.script ? course : COURSES.ru;
  const steps = (keys) => h('ol.rd-steps', keys.map((k) => h('li', t(k))));
  const check = h('p.rd-check', icon('info', 18), h('span', t('rdPhoneCheck')));
  const sys = !!state.settings.sysKb;
  const toggle = h('button.btn' + (sys ? '.ghost' : '.primary'), {
    type: 'button', 'aria-pressed': String(sys),
    onclick: () => {
      state.settings.sysKb = !state.settings.sysKb;
      save();
      toast(t(state.settings.sysKb ? 'rdPhoneUsingOwn' : 'rdPhoneUsingApp'));
      toggle.setAttribute('aria-pressed', String(state.settings.sysKb));
      toggle.className = 'btn ' + (state.settings.sysKb ? 'ghost' : 'primary');
      toggle.textContent = t(state.settings.sysKb ? 'rdPhoneBackToApp' : 'rdPhoneUseOwn');
    },
  }, t(sys ? 'rdPhoneBackToApp' : 'rdPhoneUseOwn'));
  return h('div.page.rd-page.rd-phone',
    h('header.top', h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => leave('reading') }, icon('back')), h('h1', t('rdPhoneTitle'))),
    h('p.lead', t('rdPhoneIntro')),
    check,
    h('section.card.rd-card', h('h2', t('rdAndroid')), steps(['rdAndroid1', 'rdAndroid2', 'rdAndroid3'])),
    h('section.card.rd-card', h('h2', t('rdIos')), steps(['rdIos1', 'rdIos2', 'rdIos3'])),
    h('section.card.rd-card', h('h2', t('rdLetters')),
      h('p', t('rdLettersLead')),
      // (the keys left to right, as on the keyboard, whatever the interface; the note in the interface's direction)
      h('ul.rd-keys',
        [['е', 'ё'], ['ь', 'ъ']].map(([a, b]) => h('li',
          h('span.rd-pair', { dir: 'ltr', lang: ru.lang }, h('span.rd-key', a), h('span', { 'aria-hidden': 'true' }, '→'), h('span.rd-key', b)),
          h('span.sub', t('rdLongPress'))))),
      h('p.hint', t('rdLettersHint'))),
    h('section.card.rd-card', h('h2', t('rdAutocorrect')), h('p', t('rdAutocorrectWhy')), steps(['rdAutocorrect1', 'rdAutocorrect2'])),
    h('section.card.rd-card', h('h2', t('rdInApp')), h('p', t('rdInAppLead')), toggle));
}

// ── Links from other screens (one line each, added by their owners) ──────────
// In the literacy course this screen is where texts are read: it lists what the listen screen lists, timed,
// on the same schedule. So it takes the place of the listen screen's links there rather than standing beside
// them — two screens with the same texts would leave the learner to guess which one to use.
// The Home tile, beside Sounds and Numbers: texts due again, else the speed now. Null outside the literacy course.
//   js/views/home.js drillGrid: soundsDrill(course, cs), numbersDrill(course, cs), readingDrill(course, cs),
export function readingDrill(course, cs) {
  if (!course?.script) return null;
  const due = R.dueToReread(course, cs, Date.now()).length, wpm = R.currentWpm(cs);
  return h('button.drill.rd-drill', { type: 'button', onclick: () => go('reading') },
    icon('book', 22), h('div.drill-k', t('rdTitle')),
    h('div.sub', due ? t('rdDrillDue', { n: due }) : wpm ? t('rdDrillWpm', { n: wpm }) : t('rdDrillSub')));
}
// The course header's link in the literacy course, in place of the one to the listen screen ("Reading"), with
// the same name: js/views/course.js header.top — course.script ? readingLink(course) : the .course-listen link.
export const readingLink = (course) => (course?.script
  ? h('a.btn.ghost.small.course-reading', { href: '#/reading' }, icon('book', 18), h('span', t('navListenRead'))) : null);

R.registerReading();
// No tab of its own: the course header and Home link here (a line each, js/views/course.js and home.js).
registerRoute('reading', readingView, { title: 'rdTitle' });
registerRoute('reading-run', runView, { bare: true, title: 'rdTitle' });
registerRoute('reading-phone', phoneView, { title: 'rdPhoneTitle' });
