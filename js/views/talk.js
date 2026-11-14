// The Talk tab (W1-T, ROADMAP B2), in place of the Tutor tab: everything for speaking, with or without a key,
// each one tap away — scenes, the conversations learned so far (heard again, or one part played), the Listen
// screen (connected listening has no tab of its own), quick questions (the engine's `qa` mode), quick-fire and
// retelling (#/fluency, js/views/fluency.js), "Say it your way" (#/say?unit=…: a minute of free speaking on a
// unit's topic), and the AI tutor's card. Without a key the tutor is one honest line and a way to Settings.

import { h, icon, tl, toast, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime } from '../store.js';
import { COURSES } from '../courses.js';
import { registerRoute } from '../registry.js';
import { speak, stopSpeaking, canRecognize } from '../tts.js';
import { storyUnlocked, drillCount, learner, promptOf, withName, addOwnItem } from '../engine.js';
import { aiReady, aiModel, modelName, money, estimateCost, cheapestModel, sayCorrections, aiProblem } from '../ai.js';
import * as S from '../scenes.js';
import * as L from '../listen.js';
import { inDays, MIC_GONE, put } from './scene.js';
import { connectedMinutes, weekLine } from './listen.js';
// (the talk kit's card: "before you talk", "after you talked", the weekly conversation — W1-K, B8)
import { kitCard } from './kit.js';
// (the story view, for whether it takes a part to play: #/story?unit=…&role=…)
import * as storyView from './story.js';
import { fluencyTalkCard } from './fluency.js';

const pick = (o) => (o ? o[state.ui] || o.en : '');
const DAYMS = 86400000;
// Conversations shown before "Show all".
const CONV_SHOWN = 4;
// "Be <name>" opens the story view with the part to play. The buttons are shown once that view takes it
// (js/views/story.js exports STORY_ROLES): until then they would only do what "Listen" does.
const rolesOpen = () => storyView.STORY_ROLES === true;
// A sentence that ends in a title ("…unit 9: Can you repeat that?") gets its full stop only when the title
// has no mark of its own.
const endStop = (s) => (/[.?!…]["»”]?\s*$/.test(s) ? s : s + '.');

function card(cls, title, lead, ...kids) {
  return h('section.card.tk-card' + cls, h('h2', title), lead ? h('p.tk-lead', lead) : null, ...kids);
}

// ── Scenes ──
function scenesCard(course, cs, now) {
  if (course.script) return null; // the literacy course answers messages in writing (B10), not spoken scenes
  const all = S.scenesOf(course);
  if (!all.length) return card('.tk-scenes', t('tkScenes'), null, h('p.hint', t('tkNoScenes')));
  const open = S.openScenes(course, cs);
  const lock = S.nextLocked(course, cs);
  const locked = all.length - open.length;
  const row = (sc) => {
    const s = S.sceneStatus(cs, sc.id, now);
    const when = s.fresh ? t('tkSceneNew') : s.due ? t('tkSceneDue') : t('tkSceneBack', { when: inDays(Math.max(1, Math.round((s.at - now) / DAYMS))) });
    const last = s.meta ? t(`tkSceneLast${s.meta.r}`) : null;
    return h('li.tk-item' + (s.fresh || s.due ? '.ready' : ''),
      h('div.tk-head', h('div.tk-title', h('bdi', pick(sc.title))), h('div.tk-sub', pick(sc.role))),
      h('div.tk-meta', h('span', when), last ? h('span', last) : null),
      h('div.tk-btns', h('button.btn.ghost.small', {
        type: 'button', 'aria-label': `${t('tkPlay')}: ${pick(sc.title)}`, onclick: () => go('scene?id=' + encodeURIComponent(sc.id)),
      }, icon('chat', 18), ' ', t('tkPlay'))));
  };
  return card('.tk-scenes', t('tkScenes'), t('tkScenesLead'),
    open.length ? h('ul.tk-list', open.map(row)) : null,
    !open.length && lock ? h('p.hint', endStop(t('tkFirstScene', { n: lock.unit.index + 1, title: pick(lock.unit.title) }))) : null,
    open.length && locked ? h('p.hint', locked === 1 ? t('tkLocked1') : t('tkLockedN', { n: locked })) : null);
}

// ── Conversations: every story learned, newest first; heard again or one part played (the story view's
// role-play: #/story?unit=…&role=…) ──
function convCard(course, cs) {
  const units = course.units.filter((u) => u.story && storyUnlocked(u, cs)).reverse();
  const roles = !course.script && rolesOpen();
  const lead = t(course.script ? 'tkConvLeadRead' : roles ? 'tkConvLead' : 'tkConvLeadListen');
  if (!units.length) return card('.tk-conv', t('tkConv'), lead, h('p.hint', t('tkConvNone')));
  const row = (u) => {
    // (the parts the story view offers: two lines or more, and someone to talk to)
    const cast = storyView.partsOf(u.story.lines || []);
    const title = pick(u.story.title) || pick(u.title);
    // (opened from here, the story comes back here when it ends)
    return h('li.tk-item',
      h('div.tk-head', h('div.tk-title', h('bdi', title)), h('div.tk-sub', t('tkUnitN', { n: u.index + 1 }), ' · ', pick(u.title))),
      h('div.tk-btns',
        h('button.btn.ghost.small', { type: 'button', 'aria-label': `${t(course.script ? 'tkRead' : 'tkListen')}: ${title}`, onclick: () => go(`story?unit=${u.id}&from=talk`) },
          icon(course.script ? 'eye' : 'play', 18), ' ', t(course.script ? 'tkRead' : 'tkListen')),
        roles && cast.length ? cast.map((who) => h('button.btn.ghost.small.tk-role', {
          type: 'button', onclick: () => go(`story?unit=${u.id}&role=${encodeURIComponent(who)}&from=talk`),
        }, icon('mic', 18), ' ', t('storyBe', { who }))) : null));
  };
  const list = h('ul.tk-list', units.map((u, i) => {
    const li = row(u);
    if (i >= CONV_SHOWN) li.hidden = true;
    return li;
  }));
  const more = units.length > CONV_SHOWN ? h('button.btn.link.small', {
    type: 'button', 'aria-expanded': 'false',
    onclick: () => { [...list.children].forEach((li) => { li.hidden = false; }); more.remove(); },
  }, t('tkShowAll', { n: units.length })) : null;
  return card('.tk-conv', t('tkConv'), lead, list, more);
}

// ── Listen: the Listen screen (#/listen) has no tab; it is one tap from here and from the Course screen ──
// In the literacy course the texts are read on the reading track (#/reading: timed, the same schedule), so the
// button goes there.
// This week's connected listening (reading, in the literacy course), and what is ready to be heard again,
// by name — "Ready to hear again" alone would not say what is.
const DUE_NAMED = 2;
function dueLine(course, due) {
  if (!due.length) return '';
  const names = due.slice(0, DUE_NAMED).map((s) => pick(s.title));
  const more = due.length - names.length;
  // (titles often end in a question mark: a middle dot keeps them apart better than a comma; "+6" is
  // isolated left to right, or the Hebrew line shows it as "6+")
  return `${t(course.script ? 'lsDueNowRead' : 'lsDueNow')}: ${names.join(' · ')}${more > 0 ? ` (\u2066+${more}\u2069)` : ''}`;
}
function listenCard(course, cs, now) {
  const reads = !!course.script;
  const week = connectedMinutes(course, { days: 7, now });
  const due = L.dueListens(course, cs, now);
  return card('.tk-listen', t(reads ? 'lsTitleRead' : 'lsTitle'), t(reads ? 'lsLeadRead' : 'lsLead'),
    h('div.tk-row', h('span.tk-count', weekLine(course, week)),
      h('button.btn.primary.small', { type: 'button', onclick: () => go(reads ? 'reading' : 'listen') },
        icon(reads ? 'eye' : 'ear', 18), ' ', t(reads ? 'tkRead' : 'tkListen'))),
    due.length ? h('p.hint.tk-due', dueLine(course, due)) : null);
}

// ── Quick questions (engine mode qa) ──
function quickCard(course, cs, me) {
  const n = drillCount(course, cs, 'qa', me);
  return card('.tk-quick', t('tkQuick'), t('tkQuickLead'),
    n ? h('div.tk-row', h('span.tk-count', n === 1 ? t('tkQuick1') : t('tkQuickN', { n })),
      h('button.btn.primary.small', { type: 'button', onclick: () => go('session?mode=qa') }, t('tkPlay')))
      : h('p.hint', t('tkQuickNone')),
    n && state.settings.audio === false ? h('p.hint', t('tkQuickSound')) : null);
}

// ── Say it your way ──
function sayCard(course, cs) {
  const units = S.talkUnits(course, cs).reverse();
  if (!units.length) {
    const first = S.firstTalkUnit(course);
    return card('.tk-say', t('tkSay'), t('tkSayLead'),
      h('p.hint', first ? endStop(t('tkSayFirst', { n: first.index + 1, title: pick(first.title) })) : t('tkSayNone')));
  }
  const [u, ...rest] = units;
  return card('.tk-say', t('tkSay'), t('tkSayLead'),
    h('div.tk-row', h('span.tk-count', t('tkUnitN', { n: u.index + 1 }), ' · ', pick(u.title)),
      h('button.btn.primary.small', { type: 'button', 'aria-label': `${t('tkPlay')}: ${t('tkSay')}, ${pick(u.title)}`, onclick: () => go('say?unit=' + u.id) }, t('tkPlay'))),
    rest.length ? h('div.tk-others', h('div.label', t('sayOther')), h('div.chips', rest.slice(0, 8).map((x) => h('button.chip', {
      type: 'button', onclick: () => go('say?unit=' + x.id),
    }, t('tkUnitN', { n: x.index + 1 }))))) : null);
}

// ── The AI tutor ──
function aiCard() {
  if (!aiReady()) {
    return card('.tk-ai', t('tkAi'), null, h('p.tk-lead', t('tkAiOff')),
      h('button.btn.ghost.small', { type: 'button', onclick: () => go('settings') }, icon('gear', 18), ' ', t('goSettings')));
  }
  const model = aiModel();
  return card('.tk-ai', t('tkAi'), t('tkAiOn'),
    h('p.hint', t('tkCost', { model: modelName(model), cost: money(estimateCost(model)) }), model === cheapestModel() ? ` (${t('tkCheapest')})` : ''),
    h('button.btn.primary.small', { type: 'button', onclick: () => go('tutor') }, icon('chat', 18), ' ', t('tkAiOpen')));
}

function talkView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const me = learner();
  const now = Date.now();
  return h('div.page.tk-page',
    h('header.top', h('h1', t('navTalk')), h('div.sub', course.name[ui])),
    h('p.lead', t('tkLead')),
    scenesCard(course, cs, now),
    convCard(course, cs),
    listenCard(course, cs, now),
    quickCard(course, cs, me),
    // (quick-fire and retelling: #/fluency — js/views/fluency.js; none in the literacy course)
    fluencyTalkCard(course, cs, now),
    sayCard(course, cs),
    kitCard(course),
    aiCard());
}

// ── "Say it your way" (#/say?unit=…) ─────────────────────────────────────────
// Continuous recognition: the transcript grows while the learner talks. Phones end recognition after a
// silence; it is started again while the learner is still talking (not when it ended at once: no loop).
const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition || null;
const join = (a, b) => [a, b].map((x) => String(x || '').trim()).filter(Boolean).join(' ');
function listenLong(lang, { onText, onError, onEnd }) {
  if (!Rec) return null;
  let live = true, kept = '', cur = '', restarts = 0, rec = null, began = 0;
  const open = () => {
    rec = new Rec();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    began = Date.now();
    rec.onresult = (e) => {
      let fin = '', mid = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        const x = r?.[0]?.transcript || '';
        if (r.isFinal) fin = join(fin, x); else mid = join(mid, x);
      }
      cur = fin;
      onText(join(kept, cur), mid);
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      live = false;
      onError?.(e.error || 'speech');
    };
    rec.onend = () => {
      kept = join(kept, cur);
      cur = '';
      if (live && restarts < 20 && Date.now() - began > 1500) {
        restarts++;
        try { open(); return; } catch { /* could not start again: it ends here */ }
      }
      live = false;
      onEnd?.(kept);
    };
    rec.start();
  };
  try { open(); } catch { return null; }
  return { stop: () => { live = false; try { rec.stop(); } catch { /* already stopped */ } } };
}

function sayView({ unit: unitId = '' } = {}) {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const me = learner();
  const unit = course.unitById[unitId];
  // (a full screen's body scrolls under its footer: it is a named tab stop)
  const body = h('div.s-body', { tabIndex: 0, role: 'region', 'aria-label': t('sayTitle') });
  const foot = h('div.s-foot');
  const root = h('div.session.say-screen',
    h('header.s-top', h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('talk') }, icon('x')),
      h('h1.sc-top-title', t('sayTitle'))),
    body, foot);
  if (!unit?.talk || !S.unitDone(course, cs, unit.id)) { go('talk'); return root; }
  const voice = () => ({ rate: state.settings.rate, voice: state.settings.voices[course.id] || '' });
  const started = Date.now();
  let text = '', interim = '', rec = null, ended = false;

  // The task and its three questions, in the interface language.
  const qs = (unit.talk.q || []).map((q) => pick(q)).filter(Boolean);
  // Starters: sentences of the unit the learner knows best, with their meaning.
  const starters = S.starters(course, cs, unit, me);
  const startBox = h('ul.say-starters', { hidden: true }, h('li.hint', t('sayStartersHint')), starters.map((it) => h('li',
    h('button.icon-btn', { type: 'button', 'aria-label': t('aPlay'), onclick: () => speak(withName(it.t, course, me, it), course.lang, voice()) }, icon('play', 18)),
    h('span', h('bdi', tl(withName(it.t, course, me, it), course, 'b')), h('span.sub', promptOf(it, ui, me))))));
  const startBtn = starters.length ? h('button.btn.link.small', {
    type: 'button', 'aria-pressed': 'false',
    onclick: () => { startBox.hidden = !startBox.hidden; startBtn.setAttribute('aria-pressed', String(!startBox.hidden)); },
  }, t('sayStarters')) : null;

  // What was said, the taught chunks marked.
  const tx = h('div.say-tx', { 'aria-live': 'polite', lang: course.lang, dir: 'ltr' });
  const txLabel = h('div.label');
  const used = h('div.say-used');
  const paint = () => {
    const all = join(text, interim);
    const { segs, used: ids } = S.chunkMarks(all, unit.items, course.lang);
    tx.replaceChildren(...segs.map((s) => (s.id ? h('mark.say-hit', s.t) : s.t)));
    tx.hidden = !all;
    txLabel.hidden = !all;
    txLabel.textContent = t(mode === 'talk' ? 'sayTranscript' : 'sayTyped');
    used.textContent = !all ? '' : !ids.length ? t('sayUsed0') : ids.length === 1 ? t('sayUsed1') : t('sayUsedN', { n: ids.length });
    fixBtn.hidden = !aiReady() || !text.trim() || !!rec;
  };

  // Speaking: one button, on and off; or typing — without a recogniser, with the microphone off in Settings,
  // by choice ("Type instead"), or once the microphone failed. A refused microphone (or none) stays refused on
  // this screen; after another failure (offline: recognition needs the network on many phones) speaking can
  // be tried again. What was said so far is kept either way, and a new stretch of speech adds to it.
  const status = h('div.heard', { 'aria-live': 'polite' });
  const canTalk = canRecognize && !!Rec && state.settings.mic !== false;
  let mode = canTalk ? 'talk' : 'type', micGone = false;
  const mic = h('button.mic', { type: 'button', 'aria-label': t('sayTalk'), 'aria-pressed': 'false' }, icon('mic', 40));
  const micLabel = h('div.hint', t('sayTalk'));
  const setLive = (on) => {
    mic.classList.toggle('live', on);
    mic.setAttribute('aria-pressed', String(on));
    mic.setAttribute('aria-label', t(on ? 'sayStop' : 'sayTalk'));
    micLabel.textContent = t(on ? 'sayStop' : 'sayTalk');
    status.textContent = on ? t('sayGoing') : '';
  };
  // The microphone failed: typing, with what went wrong said above the box (never wiped by the end of the
  // recognition that follows the error).
  const failed = (err) => {
    const gone = MIC_GONE.includes(err);
    if (gone) micGone = true;
    drawInput('type', t(gone ? 'micRefused' : err === 'network' ? 'micNetwork' : 'micError'));
  };
  // (a stretch of speech left by switching to typing says nothing more: the box has what was heard so far)
  let stretch = 0;
  mic.onclick = () => {
    if (rec) { rec.stop(); return; }
    stopSpeaking();
    const before = text, mine = ++stretch;
    const live = () => !ended && mine === stretch;
    let err = '';
    rec = listenLong(course.lang, {
      onText: (fin, mid) => { if (!live()) return; text = join(before, fin); interim = mid; paint(); },
      onError: (e) => { err = e; },
      onEnd: (fin) => {
        if (!live()) return;
        rec = null;
        text = join(before, fin);
        interim = '';
        setLive(false);
        if (err) failed(err);
        paint();
      },
    });
    if (rec) setLive(true); else failed('speech');
    paint();
  };
  const typed = h('textarea.say-input', {
    lang: course.lang, dir: 'ltr', rows: 4, maxLength: 2000, autocapitalize: 'off', autocorrect: 'off', spellcheck: false,
    'aria-label': t('sayTyped'), placeholder: t('sayTyped'),
    oninput: () => { text = typed.value; paint(); },
  });
  const area = h('div.say-in');
  const swap = (to, key) => h('button.btn.link.small.say-swap', { type: 'button', onclick: () => drawInput(to) }, t(key));
  function drawInput(to, why = '') {
    stretch++;
    if (rec) { const r = rec; rec = null; r.stop(); setLive(false); }
    mode = to === 'talk' && canTalk && !micGone ? 'talk' : 'type';
    interim = '';
    if (mode === 'talk') {
      put(area, h('div.mic-wrap', mic, micLabel, status), swap('type', 'scTypeInstead'));
    } else {
      typed.value = text;
      put(area, h('div.say-type',
        why ? h('p.heard.say-why', { role: 'status' }, why) : null,
        h('p.hint', t('sayNoMic')), typed,
        canTalk && !micGone ? swap('talk', 'scSpeakInstead') : null));
    }
    paint();
  }

  // What to say: the unit's own model answer, or sentences of the unit picked for its questions (scenes.js
  // sayHelp), each heard on a tap — behind a button, so the learner tries first.
  const help = S.sayHelp(course, unit, me);
  const hear = (text) => h('button.icon-btn', { type: 'button', 'aria-label': t('aPlay'), onclick: () => speak(text, course.lang, voice()) }, icon('play', 18));
  const helpRows = help.written
    ? help.rows.map((r) => h('li', r.q ? h('div.sub.say-help-q', pick(r.q)) : null, h('div.say-help-row', h('bdi', tl(r.t, course, 'b')), hear(r.t))))
    : help.items.map((it) => {
      const said = withName(it.t, course, me, it);
      return h('li', h('div.say-help-row', h('span.say-help-t', h('bdi', tl(said, course, 'b')), h('span.sub', promptOf(it, ui, me))), hear(said)));
    });
  const modelBox = h('div.say-model', { hidden: true },
    h('div.label', t(help.written ? 'sayModel' : 'sayHelp')),
    h('ul.say-help', helpRows),
    help.written ? null : h('p.hint', t('sayHelpNote')));
  const modelBtn = helpRows.length ? h('button.btn.link.small.say-help-show', {
    type: 'button', onclick: () => { modelBox.hidden = false; modelBtn.remove(); },
  }, t(help.written ? 'sayModelShow' : 'sayHelpShow')) : null;

  // With a key: up to three corrections, each savable as an own sentence (B8).
  const fixes = h('div.say-fixes', { 'aria-live': 'polite' });
  const fixBtn = h('button.btn.ghost.small', {
    type: 'button', hidden: true,
    onclick: async () => {
      fixBtn.disabled = true;
      fixes.replaceChildren(h('p.hint', t('sayFixBusy')));
      try {
        const list = await sayCorrections({ course, ui, task: unit.talk.en, transcript: text });
        if (ended) return;
        fixes.replaceChildren(...(list.length ? list.map((c) => {
          const save1 = h('button.btn.link.small', {
            type: 'button',
            onclick: () => {
              const it = addOwnItem(course, { t: c.t, [ui === 'he' ? 'he' : 'en']: c.tr, from: 'talk' });
              if (it) { save1.disabled = true; save1.textContent = t('saySaved'); toast(t('saySaved')); }
            },
          }, t('saySave'));
          return h('div.say-fix', h('bdi', tl(c.t, course, 'b')), c.tr ? h('div.sub', c.tr) : null, c.why ? h('div.hint', c.why) : null, save1);
        }) : [h('p.hint', t('sayFixNone'))]));
      } catch (e) {
        if (ended) return;
        fixes.replaceChildren(h('p.hint', t(aiProblem(e)[0])));
      }
      fixBtn.disabled = false;
    },
  }, t('sayFix'));

  body.append(h('div.card.say-card',
    h('div.eyebrow', t('tkUnitN', { n: unit.index + 1 }), ' · ', pick(unit.title)),
    h('h2', { 'data-focus': '' }, pick(unit.talk)),
    qs.length ? h('div.say-qs', h('div.label', t('sayQs')), h('ol', qs.map((q) => h('li', q)))) : null,
    startBtn, startBox),
  area,
  h('div.card.say-out', txLabel, tx, used, fixBtn, fixes, modelBtn, modelBox));
  drawInput(mode);

  // The self-rating: logged on the device (not an FSRS rating), then back to Talk.
  const rate = (r) => {
    rec?.stop();
    S.logTalk(cs, unit.id, r, Date.now(), Date.now() - started);
    save();
    toast(t('sayLogged'));
    leave('talk');
  };
  foot.append(h('div.say-rate', h('div.label', t('sayRate')), h('div.row',
    h('button.btn.bad', { type: 'button', onclick: () => rate(0) }, t('notYet')),
    h('button.btn.ghost', { type: 'button', onclick: () => rate(1) }, t('sayRate1')),
    h('button.btn.good', { type: 'button', onclick: () => rate(2) }, t('sayRate2')))));

  // Time here is open speaking (ROADMAP B19), capped.
  root._cleanup = () => {
    ended = true;
    rec?.stop();
    stopSpeaking();
    const now = Date.now();
    addTime(Math.min(300000, Math.max(0, now - started)), course.id, now, 'speak-open');
    save();
  };
  return root;
}

// The Talk tab takes the Tutor tab's place; the tutor itself stays at #/tutor, opened from here.
registerRoute('talk', talkView, { title: 'navTalk', nav: { icon: 'chat', label: 'navTalk', replaces: 'tutor' } });
registerRoute('say', sayView, { bare: true, title: 'sayTitle' });
