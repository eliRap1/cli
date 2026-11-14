// Hearing the sounds on screen (W1-S, ROADMAP B5): the `pairs` step of a session, the Sounds screen
// (#/sounds: every contrast with how it went) and a round started from it (#/sounds-play?id=…).
// What to train and when is decided in js/sounds.js; record-and-compare comes from js/record.js.
//
// A trial: one word of a pair is heard, in one of the device's voices picked by chance, a little faster or
// slower each time; the two written words are shown; a tap says right or wrong at once, and both words can
// be heard one after the other. A miss plays both by itself — hearing the two side by side is the point.

import { h, icon, tl, leave, go, refresh } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime } from '../store.js';
import { COURSES } from '../courses.js';
import { registerStep, registerRoute } from '../registry.js';
import { speak, stopSpeaking, voicesFor, hasVoice, regionName, onVoices } from '../tts.js';
import { recordButton } from '../record.js';
import * as S from '../sounds.js';

const pick = (o) => (o ? o[state.ui] || o.en : '');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// The device's voices for a language: null while the list is not known yet (it loads late on some phones).
const deviceVoices = (lang) => (hasVoice(lang) === null ? null : voicesFor(lang));
const langName = (course) => course.name[state.ui] || course.name.en;
const regionOfContrast = (c) => (c.region ? regionName(String(c.region).toUpperCase(), state.ui) || c.region : '');
// "today", "yesterday", "2 days ago" (Hebrew has a dual: לפני יומיים); and ahead: "tomorrow", "in 2 days".
const agoText = (n) => (n <= 0 ? t('sndToday') : n === 1 ? t('sndAgo1') : n === 2 ? t('sndAgo2') : t('sndAgoN', { n }));
const inText = (n) => (n <= 1 ? t('sndIn1') : n === 2 ? t('sndIn2') : t('sndInN', { n }));
// When a contrast comes back, after a round: in N days, or after the two sounds learnt now (S.openIds).
const dueText = (due) => (due.phase === 'waiting' ? t('sndWaiting') : due.due ? t('sndDueNow') : t('sndDueIn', { when: inText(due.inDays) }));
// A tip or label mixes the interface language with words of the course. Plain text, on purpose: the Hebrew
// strings carry a right-to-left mark where a word of the course follows punctuation ("(pero); ‏rr"), so the
// browser's own bidi puts every word and mark in reading order (ui.js mixed() would join "(pero); rr"
// into one left-to-right run and read it backwards).
const tipOf = (c) => pick(c.tip);
// (not isolated: a <bdi> would take "r או rr" as left-to-right from its first letter, and read it backwards)
const labelOf = (c) => pick(c.label);
// A pair said in one go, to record yourself: "pero, perro"; two sentences one after the other.
const pairText = (a, b) => (/[.?!…]$/.test(a) ? `${a} ${b}` : `${a}, ${b}`);

// The word of a pair, tappable to hear it (in the learner's own voice). role: what the word was ("played",
// "your answer"), for a screen reader — on screen it heads the column.
function wordChip(word, course, role = null) {
  return h('button.snd-chip', {
    type: 'button',
    'aria-label': `${t('aPlay')}: ${word}${role ? ` (${role})` : ''}`,
    onclick: (e) => { e.stopPropagation(); speak(word, course.lang, { rate: state.settings.rate, voice: state.settings.voices[course.id] || '' }); },
  }, icon('play', 16), tl(word, course));
}

// The note about voices: none installed, or only one (more voices help the ear: Thomson 2018).
function voiceNote(course, contrast = null) {
  const list = deviceVoices(course.lang);
  if (list === null) return null;
  const usable = contrast ? S.voicesForContrast(list, course.lang, contrast) : S.voicesForContrast(list, course.lang, null);
  if (!list.length) return h('p.snd-note.warn', t('sndNoVoice', { lang: langName(course) }));
  if (contrast?.region && !usable.length) return h('p.snd-note.warn', t('sndNeedsRegion', { region: regionOfContrast(contrast) }));
  if (usable.length === 1) return h('p.snd-note', icon('info', 18), h('span', t('sndOneVoice', { lang: langName(course) })));
  return null;
}

// ── A round ──────────────────────────────────────────────────────────────────
// n trials of one contrast. audio(): may sound be used (the session's switch). onDone({ xp, n, ok }) when it
// is over; n = 0 when skipped before enough was answered to say anything. Returns { stop, mute }.
export function runPairs({ contrast, course, cs, body, foot, setEnter, audio = () => true, n = S.TRIALS, rng = Math.random, onDone }) {
  const lang = course.lang;
  const trials = S.makeTrials(contrast, n, rng);
  let voices = S.voicesForContrast(voicesFor(lang), lang, contrast) || [];
  // result: the round as recorded, once the result is on screen. A round is recorded once: from then on
  // nothing may run a trial again or record it a second time (the sound switched off and on, a late tap).
  let i = 0, ok = 0, token = 0, auto = 0, prev = null, over = false, result = null;
  const missed = [];

  const primary = (label, fn) => {
    const b = h('button.btn.primary', { type: 'button', onclick: () => fn() }, label);
    setEnter(() => fn());
    return b;
  };
  const skipBtn = () => h('button.btn.link', { type: 'button', onclick: () => skip() }, t('sndSkip'));
  const show = (bodyKids, footKids) => {
    body.replaceChildren(...[bodyKids].flat().filter(Boolean));
    foot.replaceChildren(...[footKids].flat().filter(Boolean));
    body.scrollTop = 0;
  };
  const head = (eyebrow) => [h('div.eyebrow', eyebrow), h('h2', labelOf(contrast))];
  const stop = () => { token++; clearTimeout(auto); stopSpeaking(); };
  const end = (res) => { if (over) return; over = true; stop(); onDone?.(res); };

  // Skipped: what was answered counts only when it is enough to say something about the day (MIN_N).
  function skip() {
    stop();
    if (result) return end(result);
    if (i >= S.MIN_N) return summary(i);
    end({ xp: 0, n: 0, ok: 0 });
  }

  // Sound off (or switched off during the round): nothing to hear, so say so; it can go on when it is back.
  function silent() {
    if (result) return; // the result has nothing left to play
    stop();
    show(h('div.card.snd-card', head(t('sndEyebrow')), h('p.snd-note.warn', t('sndSoundOff'))),
      [skipBtn(), primary(t('sndTryAgain'), () => (audio() ? (i ? trial() : intro()) : silent()))]);
  }

  function intro() {
    if (!audio()) return silent();
    voices = S.voicesForContrast(voicesFor(lang), lang, contrast) || [];
    const region = contrast.region ? h('p.snd-note', icon('info', 18), h('span', t('sndRegion', { region: regionOfContrast(contrast) }))) : null;
    const p = contrast.pairs[0];
    show(h('div.card.snd-card', head(t('sndEyebrow')),
      h('p.snd-tip', tipOf(contrast)),
      h('div.snd-example', h('span.snd-k', t('sndExample')), wordChip(p[0], course), wordChip(p[1], course)),
      region, voiceNote(course, contrast),
      h('p.hint', t('sndIntro'))),
    [skipBtn(), primary(t('sndStart'), () => trial())]);
  }

  // Plays the trial's word in its voice and at its rate (the same on every replay of the trial).
  const play = (tr, word = S.heardWord(tr)) => speak(word, tr.voice?.lang || lang, { voice: tr.voice?.name || state.settings.voices[course.id] || '', rate: tr.rate });

  function trial() {
    if (result) return;
    if (i >= trials.length) return summary(trials.length);
    if (!audio()) return silent();
    const mine = ++token;
    clearTimeout(auto);
    const tr = trials[i];
    if (!tr.voice) { tr.voice = S.pickVoice(voices, rng, prev); tr.rate = S.trialRate(state.settings.rate || 1, rng); }
    prev = tr.voice?.name || null;
    const words = tr.flip ? [tr.b, tr.a] : [tr.a, tr.b];
    const status = h('div.snd-status', { role: 'status', 'aria-live': 'polite' });
    const playBtn = h('button.icon-btn.big', { type: 'button', 'aria-label': t('sndPlay'), onclick: () => { clearTimeout(auto); play(tr); } }, icon('play', 34));
    const both = h('button.btn.ghost.small.snd-both', { type: 'button', hidden: true, onclick: () => { clearTimeout(auto); hearBoth(); } }, icon('ear', 18), ' ', t('sndBoth'));
    const buttons = words.map((w) => h('button.snd-word', { type: 'button', lang, dir: 'ltr', onclick: () => choose(w) }, w));
    async function hearBoth() {
      const me = ++token;
      for (const w of [tr.a, tr.b]) {
        if (me !== token) return;
        buttons.forEach((b) => b.classList.toggle('playing', b.textContent === w));
        await play(tr, w);
        if (me !== token) return;
        await wait(350);
      }
      buttons.forEach((b) => b.classList.remove('playing'));
    }
    function choose(w) {
      if (buttons[0].disabled) return;
      buttons.forEach((b) => { b.disabled = true; });
      const right = w === S.heardWord(tr);
      const target = buttons.find((b) => b.textContent === S.heardWord(tr));
      target.classList.add('right');
      if (right) {
        ok++;
        status.replaceChildren(icon('check', 18), h('span', t('sndRight')));
      } else {
        buttons.find((b) => b.textContent === w).classList.add('wrong');
        missed.push({ tr, chosen: w });
        status.replaceChildren(h('span', t('sndWas')), ' ', h('bdi', tl(S.heardWord(tr), course, 'b')));
      }
      both.hidden = false;
      i++;
      foot.replaceChildren(skipBtn(), primary(t('sndNext'), () => trial()));
      // Right: on to the next by itself, unless the learner wants to hear them. Wrong: both are heard now.
      if (right) auto = setTimeout(() => { if (mine === token) trial(); }, 900);
      else setTimeout(() => { if (mine === token) hearBoth(); }, 250);
    }
    show(h('div.card.snd-card.snd-trial',
      h('div.eyebrow', t('sndTrial', { i: i + 1, n: trials.length })),
      h('div.prompt', h('div.label', t('sndWhich'))),
      h('div.row.center', playBtn),
      h('div.snd-words', buttons),
      h('div.snd-after', status, both)),
    skipBtn());
    setEnter(() => { clearTimeout(auto); play(tr); });
    // A word comes a moment after the screen, so the first sound is not lost to the change of screen.
    setTimeout(() => { if (mine === token) play(tr).then((heard) => { if (!heard && mine === token && i === 0 && !voices.length && hasVoice(lang) === false) silentVoice(); }); }, 200);
  }

  // No voice at all: nothing to hear here (the screen says how to get one).
  function silentVoice() {
    stop();
    show(h('div.card.snd-card', head(t('sndEyebrow')), voiceNote(course, contrast) || h('p.snd-note.warn', t('sndNoVoice', { lang: langName(course) }))),
      primary(t('continue'), () => end({ xp: 0, n: 0, ok: 0 })));
  }

  // The round's result: the count (no other score), what was mixed up, and saying a pair yourself.
  function summary(count) {
    if (result) return;
    stop();
    const res = S.finishPairs(cs, contrast.id, { n: count, ok }, Date.now());
    result = { xp: res.xp, n: count, ok };
    save();
    const due = S.dueOf(course, cs, contrast, Date.now(), { voices: deviceVoices(lang) });
    const seen = new Set();
    const mixedUp = missed.filter(({ tr }) => { const k = tr.a + '|' + tr.b; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
    const sayPair = mixedUp[0]?.tr || trials[Math.floor(rng() * trials.length)] || { a: contrast.pairs[0][0], b: contrast.pairs[0][1] };
    // (the contrast's own tip was on the first screen: the language's general one would repeat or stray)
    const rec = recordButton({ text: pairText(sayPair.a, sayPair.b), lang, rate: state.settings.rate, tip: false });
    show(h('div.card.snd-card.snd-sum', head(t('sndEyebrow')),
      h('div.snd-score', t('sndScore', { ok, n: count })),
      res.mastered ? h('p.snd-good', icon('award', 18), h('span', t('sndMasteredNow')))
        : h('p.hint', dueText(due)),
      // (two columns, headed once: a label inside each chip left the word too little room, and it broke)
      mixedUp.length ? h('div.snd-mixed', h('div.label', t('sndMixed')),
        h('div.snd-miss-head', { 'aria-hidden': 'true' }, h('span', t('sndPlayed')), h('span', t('sndChosen'))),
        mixedUp.map(({ tr, chosen }) => h('div.snd-miss', wordChip(S.heardWord(tr), course, t('sndPlayed')), wordChip(chosen, course, t('sndChosen'))))) : null,
      rec ? h('div.snd-say', h('div.label', t('sndSayIt')), h('div.snd-pair', h('bdi', tl(`${sayPair.a} · ${sayPair.b}`, course))), rec) : null),
    primary(t('continue'), () => end(result)));
  }

  intro();
  return { stop, mute: () => { if (!over && !result) silent(); } };
}

// ── In a session ─────────────────────────────────────────────────────────────
function sessionStep(ctx) {
  const { step, course, cs, body, foot, setEnter, done, audio } = ctx;
  const contrast = S.contrastById(course, step.id);
  // Content that is gone (a contrast renamed in the data) is passed over, never a blank screen.
  if (!contrast) { queueMicrotask(() => done({})); return null; }
  return runPairs({ contrast, course, cs, body, foot, setEnter, audio, n: step.n || S.TRIALS, onDone: (res) => done({ xp: res.xp }) });
}

// ── Time on the Sounds screens ───────────────────────────────────────────────
// Booked like a session step: capped per stretch, and not while the app is in the background.
function clock(courseId, cap) {
  let since = Date.now();
  const book = () => {
    const now = Date.now();
    const ms = Math.min(cap, Math.max(0, now - since));
    since = now;
    if (ms > 0) { addTime(ms, courseId, now); save(); }
  };
  const onVis = () => { if (document.visibilityState === 'hidden') book(); else since = Date.now(); };
  document.addEventListener('visibilitychange', onVis);
  return { book, stop() { book(); document.removeEventListener('visibilitychange', onVis); } };
}

// Enter runs the main action, unless a button or link has the focus (as in a session).
function enterKey() {
  let fn = null;
  const onKey = (e) => {
    if (e.key !== 'Enter' || !fn || e.repeat) return;
    if (e.target.closest && e.target.closest('button, a, select, summary')) return;
    e.preventDefault();
    fn();
  };
  document.addEventListener('keydown', onKey);
  return { set: (f) => { fn = f; }, off: () => document.removeEventListener('keydown', onKey) };
}

// ── #/sounds-play?id=…: one round, started from the Sounds screen ─────────────
function playView({ id = '' } = {}) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  // (a full screen's body scrolls under its footer: it is a named tab stop)
  const body = h('div.s-body', { tabIndex: 0, role: 'region', 'aria-label': t('sndTitle') });
  const foot = h('div.s-foot');
  const root = h('div.session.snd-play',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('sounds') }, icon('x'))),
    body, foot);
  const contrast = S.contrastById(course, id);
  if (!contrast) { queueMicrotask(() => location.replace('#/sounds')); return root; }
  const keys = enterKey();
  const time = clock(course.id, S.stepFor(contrast).maxMs);
  const ctl = runPairs({
    contrast, course, cs, body, foot, setEnter: keys.set, audio: () => state.settings.audio !== false,
    onDone: ({ xp = 0 } = {}) => {
      time.book();
      if (xp) cs.xp = (cs.xp || 0) + xp;
      save();
      leave('sounds');
    },
  });
  root._cleanup = () => { keys.off(); ctl.stop(); time.stop(); };
  return root;
}

// ── #/sounds: every contrast, how it went, when it comes next ────────────────
function soundsView() {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const now = Date.now();
  const list = S.contrasts(course);
  const voices = deviceVoices(course.lang);
  const open = S.openIds(course, cs, voices);

  // A regional contrast: played only in voices of its region; none of them here; or the device has not
  // listed its voices yet (common for a moment after start) — then the screen is drawn again when it does.
  const regionNote = (c, canPlay) => (!c.region ? null
    : h('p.snd-note', icon('info', 18), h('span', t(voices === null ? 'sndRegionWait' : canPlay ? 'sndRegion' : 'sndNeedsRegion', { region: regionOfContrast(c) }))));

  const item = (c) => {
    const st = S.statsOf(cs, c.id, now);
    const due = S.dueOf(course, cs, c, now, { voices, open });
    const canPlay = S.playable(voices, course.lang, c);
    const p = c.pairs[0];
    // (one that cannot be heard here waits for a voice, not for its turn: its note says so)
    const when = st.mastered ? t('sndMastered')
      : due.phase === 'closed' || (due.phase === 'waiting' && !canPlay) ? null : dueText(due);
    const rec = recordButton({ text: pairText(p[0], p[1]), lang: course.lang, rate: state.settings.rate, tip: false });
    return h('li.snd-item' + (due.due && canPlay ? '.due' : '') + (st.mastered ? '.mastered' : '') + (due.phase === 'waiting' ? '.waiting' : ''),
      h('div.snd-head',
        h('h2.snd-name', labelOf(c)),
        st.mastered ? h('span.snd-badge', icon('check', 16)) : null),
      h('div.snd-example', wordChip(p[0], course), wordChip(p[1], course)),
      h('div.snd-meta',
        st.last ? h('span', t('sndLast', { ok: st.last.ok, n: st.last.n, when: agoText(st.ago) })) : h('span', t('sndNever')),
        st.month.n && st.month.n !== st.last?.n ? h('span', t('sndMonth', { pct: S.pct(st.month.ok, st.month.n), n: st.month.n })) : null),
      when ? h('div.snd-due', when) : null,
      regionNote(c, canPlay),
      h('details.snd-more', h('summary', t('sndHearIt')),
        h('p.snd-tip', tipOf(c)),
        rec ? h('div.snd-say', h('div.label', t('sndSayIt')), rec) : null),
      h('div.snd-btns', h('button.btn.ghost.small', {
        type: 'button', disabled: !canPlay,
        'aria-label': `${t('sndPractise')}: ${pick(c.label)}`,
        onclick: () => go('sounds-play?id=' + c.id),
      }, icon('ear', 18), ' ', t('sndPractise'))));
  };

  const root = h('div.page.snd-page',
    h('header.top', h('h1', t('sndTitle')), h('div.sub', langName(course))),
    list.length ? [
      h('p.lead', t('sndLead', { lang: langName(course) })),
      voiceNote(course),
      h('ul.snd-list', list.map(item)),
      h('p.hint.snd-how', t('sndHow')),
    ] : h('div.card.snd-empty', h('p', t(course.script ? 'sndNoneRead' : 'sndNone'))));
  // The voice list arrives a moment after start on many phones: draw the screen again once it has.
  const unsub = voices === null && list.length ? onVoices(() => { if (deviceVoices(course.lang) !== null) { unsub(); refresh(); } }) : null;
  root._cleanup = () => unsub?.();
  return root;
}

// ── For Home and Progress (one line each, by their owners) ───────────────────
// How many contrasts are ready to practise and can be heard here, and the soonest that comes back.
function readiness(course, cs, now = Date.now()) {
  const voices = deviceVoices(course.lang);
  const list = S.contrasts(course).filter((c) => S.playable(voices, course.lang, c));
  const open = S.openIds(course, cs, voices);
  const due = list.map((c) => S.dueOf(course, cs, c, now, { voices, open })).filter((d) => d.phase !== 'closed' && d.phase !== 'waiting');
  return { list, ready: due.filter((d) => d.due).length, soonest: Math.min(...due.map((d) => d.inDays)), mastered: list.filter((c) => S.recordOf(cs, c.id).mastered).length };
}

// The "Sounds" tile of the Home grid (ROADMAP B5): a .drill like the others, leading to #/sounds. null for a
// course without contrasts (the literacy course). In js/views/home.js, inside the grid:
//   const drillGrid = h('div.drills', drills.map(…), soundsDrill(course, cs));
export function soundsDrill(course, cs) {
  if (!S.contrasts(course).length) return null;
  const subText = () => {
    const r = readiness(course, cs);
    return r.ready ? t('sndDrillN', { n: r.ready })
      : r.list.length && r.mastered === r.list.length ? t('sndDrillAll')
        : Number.isFinite(r.soonest) ? t('sndDueIn', { when: inText(r.soonest) }) : t('sndDrillSub');
  };
  const sub = h('div.sub', subText());
  const tile = h('button.drill.snd-drill', { type: 'button', onclick: () => go('sounds') },
    icon('ear', 22), h('div.drill-k', t('sndTitle')), sub);
  // (the voice list may still be loading: a contrast heard only in voices of a region counts once it is in)
  if (deviceVoices(course.lang) === null) {
    const unsub = onVoices(() => { if (deviceVoices(course.lang) === null) return; unsub(); if (tile.isConnected) sub.textContent = subText(); });
  }
  return tile;
}

// Per-contrast accuracy for Progress (ROADMAP B5, B19): one row per contrast that has been practised — the
// last 30 days, or the last round when that is older — and a link to #/sounds. null when nothing was
// practised yet. In js/views/progress.js, one line where the skill cards are: soundsCard(course, cs),
export function soundsCard(course, cs) {
  const now = Date.now();
  const rows = S.contrasts(course).map((c) => ({ c, st: S.statsOf(cs, c.id, now) })).filter((x) => x.st.n > 0);
  if (!rows.length) return null;
  return h('section.card.snd-progress',
    // (a card of the Progress screen: an h2 under its h1, styled as the cards' headings are)
    h('h2.ch', t('sndTitle')),
    h('ul.snd-plist', rows.map(({ c, st }) => {
      const span = st.month.n ? st.month : st.last;
      return h('li',
        h('span.snd-pname', labelOf(c)),
        h('span.snd-pval', st.mastered ? icon('check', 16) : null,
          st.month.n ? t('sndMonth', { pct: S.pct(span.ok, span.n), n: span.n }) : t('sndLast', { ok: span.ok, n: span.n, when: agoText(st.ago) })),
        h('span.snd-pbar', { 'aria-hidden': 'true' }, h('span', { style: `width:${S.pct(span.ok, span.n)}%` })));
    })),
    h('a.btn.link.small', { href: '#/sounds' }, t('sndOpen'), icon('chev', 16)));
}

// The browser's slot: the same rules as in Node (js/sounds.js), with the device's voices, so that a contrast
// that cannot be heard here (no voice from Spain for z or s) is never planned.
S.registerSounds({ provide: (ctx) => S.provideSounds({ ...ctx, voices: deviceVoices(ctx.course.lang) }) });
registerStep('pairs', sessionStep);
// No tab of its own: Home and Progress link to #/sounds (one line each, by their owners).
registerRoute('sounds', soundsView, { title: 'sndTitle' });
registerRoute('sounds-play', playView, { bare: true, title: 'sndTitle' });
