// The practice session: one screen that walks through the steps the engine hands out.

import { h, icon, tl, rich, meaning, say, playBtn, toast, go } from '../ui.js';
import { t } from '../i18n.js';
import { state, save, courseState, addTime, logAttempt, countNew, recentAccuracy } from '../store.js';
import { COURSES } from '../courses.js';
import { Session, buildChoices, exSkills } from '../engine.js';
import { checkTyped, checkSpoken, diffWords, normalize } from '../grade.js';
import { canRecognize, recognize, stopSpeaking } from '../tts.js';
import { aiReady, explainMistake } from '../ai.js';
import { DAY, dayStart, dayKey } from '../srs.js';
import { newMilestones, headline, levelInfo } from '../motivation.js';
import { levelBox, badge } from './motiv.js';
import { renderStory } from './story.js';

export function sessionView({ mode = 'daily' }) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const ui = state.ui;
  const tog = { audio: state.settings.audio, mic: state.settings.mic };
  const session = new Session({
    course, cs, mode, tog,
    minutes: state.settings.minutes,
    recentAccuracy: recentAccuracy(course.id),
    newToday: state.days[dayKey(Date.now())]?.new || 0,
    onLog: ({ step, correct, rating, review, now }) => logAttempt({
      courseId: course.id, cardId: step.cid, ex: step.ex, skills: exSkills(step.ex, course), correct, rating, review, now,
    }),
  });

  let limit = state.settings.minutes * 60000;
  let step = null, stepStart = 0, onEnter = null, listening = null, storyCtl = null;
  // Record what was already reached, so the summary announces only what this session earned.
  newMilestones({ course, cs, days: state.days, earned: state.milestones });
  const levelAtStart = levelInfo(cs.xp || 0).level;

  const fill = h('div.bar-fill');
  const body = h('div.s-body');
  const foot = h('div.s-foot');
  const audioBtn = h('button.icon-btn', { type: 'button', 'aria-label': t('tAudio'), onclick: () => flip('audio') });
  const micBtn = h('button.icon-btn', { type: 'button', 'aria-label': t('tMic'), onclick: () => flip('mic') });
  const root = h('div.session',
    h('header.s-top',
      h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => go('') }, icon('x')),
      h('div.bar', fill), audioBtn, micBtn),
    body, foot);

  function paintToggles() {
    audioBtn.replaceChildren(icon(tog.audio ? 'play' : 'mute'));
    micBtn.replaceChildren(icon(tog.mic ? 'mic' : 'micoff'));
    audioBtn.classList.toggle('off', !tog.audio);
    micBtn.classList.toggle('off', !tog.mic);
  }
  function flip(key) {
    tog[key] = state.settings[key] = !tog[key];
    if (key === 'audio' && !tog.audio) stopSpeaking();
    paintToggles();
    save();
    toast(t(key === 'audio' ? (tog.audio ? 'audioOn' : 'audioOff') : (tog.mic ? 'micOn' : 'micOff')));
  }
  paintToggles();

  const onKey = (e) => {
    if (e.key === 'Enter' && onEnter) { e.preventDefault(); onEnter(); }
  };
  document.addEventListener('keydown', onKey);
  root._cleanup = () => {
    document.removeEventListener('keydown', onKey);
    listening?.stop();
    storyCtl?.stop();
    stopSpeaking();
    if (step) tick();
    save();
  };

  function tick() {
    const dt = Math.min(Date.now() - stepStart, step && step.kind === 'story' ? 240000 : 60000);
    session.stats.elapsed += dt;
    addTime(dt, course.id);
    fill.style.width = Math.min(100, (session.stats.elapsed / limit) * 100) + '%';
  }

  function advance() {
    if (step) tick();
    step = null;
    save();
    if (session.stats.elapsed >= limit) return summary();
    const next = session.next() || (session.extend() ? session.next() : null);
    if (!next) return summary();
    step = next;
    stepStart = Date.now();
    onEnter = null;
    foot.replaceChildren();
    body.replaceChildren();
    body.scrollTop = 0;
    if (step.kind === 'pattern') pattern();
    else if (step.kind === 'story') storyStep();
    else if (step.kind === 'intro') intro();
    else exercise();
  }

  const primary = (label, fn) => h('button.btn.primary', { type: 'button', onclick: fn }, label);
  const autoSay = () => { if (tog.audio) say(step.item, course); };

  // ── non-graded steps ───────────────────────────────────────────────────────

  function pattern() {
    const { unit } = step;
    body.append(h('div.card.pattern',
      h('div.eyebrow', t('newPattern')),
      h('h2', unit.title[ui]),
      rich(unit.pattern[ui], course)));
    const done = () => { session.finishPattern(step); advance(); };
    foot.append(primary(t('gotIt'), done));
    onEnter = done;
  }

  function storyStep() {
    const current = step;
    storyCtl = renderStory({
      unit: current.unit, course, body, foot, audio: tog.audio,
      setEnter: (fn) => { onEnter = fn; },
      done: (res) => { storyCtl = null; session.finishStory(current, res); advance(); },
    });
  }

  function intro() {
    const { item } = step;
    body.append(h('div.card.intro',
      h('div.eyebrow', t('newItem')),
      h('div.big-tl', { onclick: () => say(item, course) }, tl(item.st || item.t, course)),
      h('div.row.center', playBtn(item, course), playBtn(item, course, { slow: true })),
      h('div.meaning', meaning(item)),
      item.k === 'l' && item.say ? h('div.note', t('asIn'), ' ', h('bdi', tl(item.say, course, 'b'))) : null,
      item.n ? h('div.note', rich(item.n[ui], course)) : null),
      h('p.hint', t(item.k === 'l' ? 'lookLetter' : 'sayAloud')));
    const done = (known) => {
      session.finishIntro(step, { known });
      countNew(1);
      advance();
    };
    foot.append(
      h('button.btn.link', { type: 'button', onclick: () => done(true) }, t('knowIt')),
      primary(t('continue'), () => done(false)));
    onEnter = () => done(false);
    autoSay();
  }

  // ── graded exercises ───────────────────────────────────────────────────────

  function exercise() {
    const { item, ex } = step;
    const targets = [item.t, ...item.alt];
    if (step.retry) body.append(h('div.eyebrow.retry', t('again')));
    switch (ex) {
      case 'listen-mc':
        choices(t('whatHear'), h('div.listen', playBtn(item, course, { big: true }), playBtn(item, course, { slow: true })));
        autoSay();
        break;
      case 'read-mc':
        choices(t('whatMean'), h('div.big-tl', tl(item.t, course)));
        break;
      case 'letter-mc':
        choices(t('whatSound'), h('div.big-tl.letter', tl(item.t, course)));
        break;
      case 'letter-rev':
        choices(t('whichLetter'), h('div.meaning.big', meaning(item)), true);
        break;
      case 'dictation':
        typed(t('typeHear'), h('div.listen', playBtn(item, course, { big: true }), playBtn(item, course, { slow: true })), targets, false);
        autoSay();
        break;
      case 'cloze':
        typed(t('fillGap'), [h('div.meaning', meaning(item)), h('div.cloze', clozeLine(item))], [item.c, ...targets], false);
        break;
      case 'speak':
        speakEx(targets);
        break;
      default:
        typed(t('writeIn', { lang: course.name[ui] }), h('div.meaning.big', meaning(item)), targets, true);
    }
  }

  function clozeLine(item) {
    const gap = normalize(item.c, course.lang);
    let used = false;
    return h('span.tl', { lang: course.lang, dir: 'ltr' },
      item.t.split(/\s+/).flatMap((w, i) => {
        const out = i ? [' '] : [];
        if (!used && normalize(w, course.lang) === gap) {
          used = true;
          const m = w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
          out.push(m[1], h('span.gap', ' '.repeat(Math.max(4, m[2].length + 1))), m[3]);
        } else if (!used && /['’]/.test(w)) {
          // Elisions (French m'appelle, Italian dov'è): the gap can be the part after the apostrophe.
          const parts = w.split(/(['’])/);
          const k = parts.findIndex((part) => normalize(part, course.lang) === gap);
          if (k >= 0) {
            used = true;
            const m = parts[k].match(/^(.*?)([^\p{L}\p{N}]*)$/u);
            out.push(parts.slice(0, k).join(''), h('span.gap', '\u00a0'.repeat(Math.max(4, m[1].length + 1))), m[2], parts.slice(k + 1).join(''));
          } else out.push(w);
        } else out.push(w);
        return out;
      }));
  }

  function choices(label, promptNode, reverse = false) {
    const opts = buildChoices(step.item, { course, cs, ui, rng: Math.random, reverse });
    const grid = h('div.choices' + (reverse ? '.letters' : ''));
    opts.forEach((o) => {
      const btn = h('button.choice', { type: 'button' }, reverse ? tl(o.text, course) : o.text);
      btn.onclick = () => {
        [...grid.children].forEach((b, i) => {
          b.disabled = true;
          if (opts[i].correct) b.classList.add('right');
        });
        if (!o.correct) btn.classList.add('wrong');
        feedback({ correct: o.correct, rating: o.correct ? 3 : 1 });
      };
      grid.append(btn);
    });
    body.append(h('div.prompt', h('div.label', label), promptNode), grid);
  }

  function keyRow(input) {
    const press = (fn) => (e) => { e.preventDefault(); fn(); input.dispatchEvent(new Event('input')); };
    const put = (ch) => press(() => input.setRangeText(ch, input.selectionStart, input.selectionEnd, 'end'));
    const back = press(() => {
      const a = input.selectionStart, b = input.selectionEnd;
      if (a !== b) input.setRangeText('', a, b, 'end');
      else if (a > 0) input.setRangeText('', a - 1, a, 'end');
    });
    const key = (ch, cls = '') => h('button.key' + cls, { type: 'button', tabIndex: -1, 'aria-label': ch === ' ' ? 'space' : null, onpointerdown: put(ch) }, ch === ' ' ? h('span.space-bar') : ch);
    if (course.script && course.keyboard && !state.settings.sysKb) {
      input.inputMode = 'none';
      return h('div.kbd', { lang: course.lang, dir: 'ltr' },
        course.keyboard.map((row) => h('div.kbd-row', [...row].map((ch) => key(ch)))),
        h('div.kbd-row',
          h('button.key.wide', { type: 'button', tabIndex: -1, onpointerdown: (e) => { e.preventDefault(); state.settings.sysKb = true; save(); advanceSame(); } }, icon('kbd', 20)),
          key(' ', '.space'), key('-'),
          h('button.key.wide', { type: 'button', tabIndex: -1, 'aria-label': 'backspace', onpointerdown: back }, icon('bksp', 22))));
    }
    if (!course.keys.length && !course.script) return null;
    return h('div.keys', { dir: 'ltr' },
      course.keys.map((ch) => key(ch)),
      course.script ? h('button.key', { type: 'button', tabIndex: -1, onpointerdown: (e) => { e.preventDefault(); state.settings.sysKb = false; save(); advanceSame(); } }, icon('kbd', 18)) : null);
  }

  // Re-render the current step (used when switching keyboards) without counting it twice.
  function advanceSame() {
    foot.replaceChildren();
    body.replaceChildren();
    exercise();
  }

  function typed(label, promptNode, targets, hintable) {
    const input = h('input.answer', {
      type: 'text', lang: course.lang, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off',
      autocorrect: 'off', spellcheck: false, enterKeyHint: 'done', 'aria-label': label,
    });
    let hinted = false;
    const hintBox = h('div.hint-box');
    const check = () => {
      if (!input.value.trim()) return input.focus();
      const r = checkTyped(input.value, targets, { lang: course.lang, strict: state.settings.strictAccents, lexicon: course.lexicon });
      const correct = r.result !== 'wrong';
      input.disabled = true;
      feedback({ correct, rating: correct ? (r.result === 'ok' && !hinted ? 3 : 2) : 1, verdict: r.result, input: input.value, typedAnswer: true });
    };
    const giveUp = () => {
      input.disabled = true;
      feedback({ correct: false, rating: 1, input: '', gaveUp: true });
    };
    body.append(h('div.prompt', h('div.label', label), promptNode, hintBox),
      h('div.answer-wrap', input, keyRow(input)));
    foot.append(
      h('div.row',
        h('button.btn.ghost', { type: 'button', onclick: giveUp }, t('dontKnow')),
        hintable ? h('button.btn.ghost', {
          type: 'button',
          onclick: () => {
            hinted = true;
            hintBox.replaceChildren(tl(step.item.t.replace(/(\p{L})(\p{L}*)/gu, (m, a, b) => a + '·'.repeat(b.length)), course, 'mono'));
            input.focus();
          },
        }, t('hint')) : null),
      primary(t('check'), check));
    onEnter = check;
    setTimeout(() => input.focus(), 50);
  }

  function speakEx(targets) {
    const { item } = step;
    const status = h('div.heard');
    const useMic = canRecognize && tog.mic;
    const mic = h('button.mic', { type: 'button', 'aria-label': t('tapSpeak') }, icon('mic', 42));
    mic.onclick = () => {
      if (listening) return listening.stop();
      stopSpeaking();
      mic.classList.add('live');
      status.textContent = t('listening');
      listening = recognize(course.lang, (interim) => { status.textContent = interim; });
      listening.promise.then((guesses) => {
        listening = null;
        mic.classList.remove('live');
        if (!guesses.length) { status.textContent = t('heardNothing'); return; }
        const r = checkSpoken(guesses, targets, course.lang);
        status.textContent = '';
        feedback({ correct: r.ok, rating: r.ok ? 3 : 1, input: r.heard, spoken: true });
      }).catch(() => {
        listening = null;
        mic.classList.remove('live');
        status.textContent = t('micError');
      });
    };
    body.append(h('div.prompt', h('div.label', t('sayIn', { lang: course.name[ui] })), h('div.meaning.big', meaning(item))),
      useMic ? h('div.mic-wrap', mic, h('div.hint', t('tapSpeak')), status) : h('p.hint', t('sayThenCheck')));
    foot.append(h('button.btn' + (useMic ? '.ghost' : '.primary'), { type: 'button', onclick: () => feedback({ selfGrade: true }) }, t('showAnswer')));
    if (!useMic) onEnter = () => feedback({ selfGrade: true });
  }

  // ── feedback ───────────────────────────────────────────────────────────────

  function feedback({ correct = false, rating = 1, verdict = '', input = '', typedAnswer = false, spoken = false, selfGrade = false, gaveUp = false }) {
    const { item } = step;
    listening?.stop();
    let res = { correct, rating };
    const title = h('div.fb-title');
    const box = h('div.fb');
    const paint = () => {
      box.className = 'fb ' + (selfGrade ? 'neutral' : res.correct ? (res.rating < 3 && (verdict === 'accent' || verdict === 'typo') ? 'warn' : 'ok') : 'bad');
      title.textContent = selfGrade ? t('compare')
        : !res.correct ? t(gaveUp ? 'hereItIs' : 'notQuite')
        : verdict === 'accent' ? t('almostAccent') : verdict === 'typo' ? t('almostTypo') : t('correct');
    };
    paint();

    const rows = [];
    if (!correct && typedAnswer && step.ex !== 'cloze') {
      const d = diffWords(input, item.t, course.lang);
      rows.push(h('div.fb-yours', h('span.fb-k', t('yourAnswer')), ' ',
        h('span.tl', { lang: course.lang, dir: 'ltr' }, d.input.flatMap((w, i) => [i ? ' ' : '', h(w.ok ? 'span' : 'span.miss', w.w)]))));
      rows.push(h('div.fb-answer', h('span.tl', { lang: course.lang, dir: 'ltr' },
        d.target.flatMap((w, i) => [i ? ' ' : '', h(w.ok ? 'span' : 'mark', w.w)])), playBtn(item, course)));
    } else {
      if (input && (spoken || (!correct && typedAnswer))) {
        rows.push(h('div.fb-yours', h('span.fb-k', t(spoken ? 'heard' : 'yourAnswer')), ' ', h('bdi', tl(input, course))));
      }
      rows.push(h('div.fb-answer', tl(item.st || item.t, course), playBtn(item, course)));
    }
    rows.push(h('div.fb-meaning', meaning(item)));
    if (item.n) rows.push(h('div.note', rich(item.n[ui], course)));

    const extra = h('div.fb-extra');
    const cont = () => { session.answer(step, res); advance(); };
    const actions = [];
    if (selfGrade) {
      actions.push(h('div.row',
        h('button.btn.bad', { type: 'button', onclick: () => { res = { correct: false, rating: 1 }; cont(); } }, t('notYet')),
        h('button.btn.good', { type: 'button', onclick: () => { res = { correct: true, rating: 3 }; cont(); } }, t('gotItSelf'))));
    } else {
      const side = [];
      if (!correct && !gaveUp && (typedAnswer || spoken)) {
        const b = h('button.btn.link', {
          type: 'button',
          onclick: () => { res = { correct: true, rating: 2 }; verdict = ''; paint(); b.remove(); },
        }, t('wasRight'));
        side.push(b);
      }
      if (!correct && aiReady() && item.k !== 'l') {
        const b = h('button.btn.link', {
          type: 'button',
          onclick: async () => {
            b.disabled = true;
            extra.textContent = t('thinking');
            try {
              extra.textContent = await explainMistake({ course, item, answer: input, ex: step.ex, ui });
            } catch (e) {
              extra.textContent = t('aiError') + ' ' + e.message;
              b.disabled = false;
            }
          },
        }, t('explain'));
        side.push(b);
      }
      if (side.length) actions.push(h('div.row.wrap', side));
      actions.push(primary(t('continue'), cont));
      onEnter = cont;
    }
    box.append(h('div.fb-head', h('span.fb-ico', { 'aria-hidden': 'true' }), title), ...rows, extra, ...actions);
    foot.replaceChildren(box);
    if (tog.audio) say(item, course);
  }

  // ── end of session ─────────────────────────────────────────────────────────

  function summary() {
    onEnter = null;
    const s = session.stats;
    const now = Date.now();
    const tomorrow = Object.values(cs.cards).filter((c) => c.due <= dayStart(now) + DAY).length;
    const stat = (v, k, cls = '') => h('div.stat' + cls, h('div.stat-v', v), h('div.stat-k', k));
    const earned = headline(newMilestones({ course, cs, days: state.days, earned: state.milestones }));
    const levelNow = levelInfo(cs.xp || 0).level;
    const any = s.n || s.newItems;
    body.replaceChildren(h('div.card.summary',
      h('div.sum-head',
        h('div.medal' + (any ? '' : '.quiet'), icon(any ? 'check' : 'moon', 44)),
        h('h2', t(any ? 'sessionDone' : mode === 'daily' ? 'emptyDaily' : 'emptyFocus'))),
      s.xp ? levelBox(cs.xp || 0, { up: levelNow > levelAtStart }) : null,
      levelNow > levelAtStart ? h('div.callout', icon('trend'), h('div', h('b', t('levelUp', { n: levelNow })))) : null,
      earned.length ? h('div.badges.stack', earned.map((m) => badge(m, '.new'))) : null,
      s.n || s.newItems ? h('div.stats',
        s.xp ? stat('+' + s.xp, t('sPoints'), '.gold.wide') : null,
        s.story ? stat(`${s.story.correct}/${s.story.total}`, t('sStory'), '.hl.wide') : null,
        stat(Math.max(1, Math.round(s.elapsed / 60000)), t('sMinutes')),
        stat(s.n, t('sExercises')),
        stat(s.n ? Math.round((s.ok / s.n) * 100) + '%' : '–', t('sAccuracy')),
        stat(s.newItems, t('sNew'))) : null,
      s.mistakes.length ? h('div.card',
        h('h3', t('toReview')),
        h('ul.items', s.mistakes.map((it) => h('li', playBtn(it, course), h('div', tl(it.st || it.t, course, 'b'), h('div.sub', meaning(it))))))) : null,
      s.n ? h('p.hint', t('tomorrow', { n: tomorrow })) : null));
    foot.replaceChildren(
      h('button.btn.ghost', {
        type: 'button',
        onclick: () => {
          if (!session.queue.length && !session.extend(Date.now(), { force: true })) return toast(t('nothingMore'));
          limit = session.stats.elapsed + 5 * 60000;
          advance();
        },
      }, t('keepGoing')),
      primary(t('done'), () => go('')));
    save();
  }

  advance();
  return root;
}
