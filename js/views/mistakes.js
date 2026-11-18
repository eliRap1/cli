// The mistake notebook (W2-G, ROADMAP B16), #/mistakes: the last wrong answer of every card missed in the last
// 30 days (cs.miss, kept by the engine), grouped by the rule behind it — a Russian spelling rule when the slip
// breaks one, the commas or capitals of a Russian message when only they were wrong (the comma or letter left
// out marked in the right answer, the reason under it), else the item's unit and the first line of its pattern. Each answer is shown over the right one,
// the words that differ marked as on the answer screen, with the sentence to hear (and hear slowly) and when it
// happened. "Practise these" runs a session over a group's cards (mode custom), "Practise them all" over every
// card here. Corrective feedback that is seen again and acted on is what helps (Li 2010; Lyster & Saito 2010):
// this is where it can be seen again.
//
// Linked from Progress (js/views/progress.js, beside the weak spots) and from a session's summary.

import { h, icon, tl, rich, playBtn, go, leave } from '../ui.js';
import { t } from '../i18n.js';
import { state, courseState } from '../store.js';
import { COURSES } from '../courses.js';
import { registerRoute } from '../registry.js';
import { learner, promptOf, withName, meaningWithName } from '../engine.js';
import { dayStart, DAY } from '../srs.js';
import * as R from '../search.js';

// A diffWords side as on the answer screen: a misspelt word with its wrong letters marked, a wrong word whole.
const word = (w, tag) => (w.ok ? h('span', w.w)
  : w.letters ? h('span.near', w.letters.map((x) => (x.ok ? x.t : h(tag + '.ch', x.t))))
    : h(tag, w.w));
const line = (course, list, tag) => h('span.tl', { lang: course.lang, dir: 'ltr' },
  list.flatMap((w, i) => [i && !w.glue ? (course.id === 'fr' && /^[?!:;»]/.test(w.w) ? '\u202F' : ' ') : '', word(w, tag)]));

// "today", "yesterday", "2 days ago" (its own string: Hebrew says יומיים), "5 days ago": by calendar day.
function whenText(ts, now) {
  const days = Math.round((dayStart(now) - dayStart(ts)) / DAY);
  return days <= 0 ? t('mkToday') : days === 1 ? t('mkYesterday') : days === 2 ? t('mkDaysAgo2') : t('mkDaysAgo', { n: days });
}
// The right answer with the commas and capitals left out marked (search punctMarks: [{ t, mark }]).
const marked = (course, segs) => h('span.tl', { lang: course.lang, dir: 'ltr' }, segs.map((s) => (s.mark ? h('mark.ch.mk-punct', s.t) : s.t)));

// What the learner gave, by how they gave it: typed, said, or picked.
function yoursLabel(ex) {
  if (R.SPOKEN_EX.includes(ex)) return t('heard');
  if (['produce', 'cloze', 'dictation'].includes(ex)) return t('youWrote');
  return t('mkAnswered');
}

function entryRow(course, cs, e, now) {
  const ui = state.ui, me = learner();
  const { item, view, miss } = e;
  const mean = (it) => meaningWithName(promptOf(it, ui, me), ui, me, it);
  const named = (it, text = it.st || it.t) => withName(text, course, me, it);
  const rows = [];
  // A heard question: the question first; the answer is compared with one that would have fitted.
  if (miss.ex === 'answer-it') {
    rows.push(h('div.mk-q', h('span.fb-k', t('contrastQuestion')), ' ', h('bdi', tl(named(item), course)), playBtn(item, course)));
  }
  // A drill: the sentence it starts from, and what to change.
  if (item.k === 'd') rows.push(h('div.mk-q', h('span.fb-k', t('drillFrom')), ' ', h('bdi', tl(item.from, course)), item.cue ? h('div.sub', ...rich(item.cue[ui] || item.cue.en, course)) : null));
  // (a drill or a line in the learner's own gender — search.js missView, engine drillModel — shown and played as such)
  const right = view.shown || item;
  const answer = view.answer || right;
  if (view.kind === 'diff') {
    rows.push(h('div.mk-yours', h('span.fb-k', yoursLabel(miss.ex)), ' ', line(course, view.diff.input, 'span.miss')));
    rows.push(h('div.mk-answer', h('span.fb-k', t(view.answer ? 'couldAnswer' : 'rightAnswer')), ' ',
      view.punct?.marks ? marked(course, view.punct.marks) : line(course, view.diff.target, 'mark'),
      h('span.mk-play', playBtn(answer, course), playBtn(answer, course, { slow: true }))));
    // (the commas and capitals check: what was left out, as the answer screen said it)
    if (view.punct) rows.push(h('div.mk-why', ...rich(view.punct.note[ui] || view.punct.note.en, course)));
  } else {
    if (view.kind === 'picked') {
      rows.push(h('div.mk-yours', h('span.fb-k', t('mkTookFor')), ' ', h('bdi', tl(view.picked ? named(view.picked) : view.input, course)),
        view.picked ? h('span.sub', ' = ', mean(view.picked)) : null));
    } else if (view.kind === 'said') {
      rows.push(h('div.mk-yours', h('span.fb-k', yoursLabel(miss.ex)), ' ', h('bdi', tl(view.input, course))));
    } else {
      rows.push(h('div.mk-yours.mk-none', t('mkNoAnswer')));
    }
    rows.push(h('div.mk-answer', h('span.fb-k', t('rightAnswer')), ' ', h('bdi', tl(named(right), course, 'b')),
      h('span.mk-play', playBtn(right, course), playBtn(right, course, { slow: true }))));
  }
  return h('li.mk-entry',
    ...rows,
    h('div.mk-meaning.sub', mean(answer)),
    item.own ? h('div.mk-when', t('ownItem')) : null,
    h('div.mk-when', whenText(miss.ts, now)));
}

function groupCard(course, cs, g, now) {
  const ui = state.ui;
  const ids = g.entries.map((e) => e.id);
  const n = R.practiseCount(course, cs, ids, learner());
  let eyebrow = '', title = '', ruleLine = null;
  if (g.kind === 'slip') {
    eyebrow = t('mkSlip', { n: (g.unit?.index ?? 0) + 1 });
    title = g.unit ? g.unit.title[ui] || g.unit.title.en : '';
    ruleLine = g.rule[ui] || g.rule.en;
  } else if (g.kind === 'punct') {
    eyebrow = g.unit ? t('mkPunct', { n: g.unit.index + 1 }) : '';
    title = t(g.punct === 'comma' ? 'mkCommas' : 'mkCapitals');
    ruleLine = t(g.punct === 'comma' ? 'mkCommasRule' : 'mkCapitalsRule');
  } else if (g.kind === 'unit' && g.unit) {
    eyebrow = t('mkUnit', { n: g.unit.index + 1 });
    title = g.unit.title[ui] || g.unit.title.en;
    // (the first line of the unit's pattern: the rule in one line, as before a leech)
    ruleLine = (g.unit.pattern?.[ui] || g.unit.pattern?.en || '').split('\n').find((x) => x.trim()) || null;
  } else {
    title = t(g.kind === 'own' ? 'mkOwn' : 'mkWords');
  }
  return h('section.card.mk-group', { 'data-group': g.key },
    eyebrow ? h('div.eyebrow', eyebrow) : null,
    h('h2', title, ' ', h('span.mk-n', g.entries.length === 1 ? t('mkCount1') : t('mkCountN', { n: g.entries.length }))),
    ruleLine ? h('div.mk-rule', ...rich(ruleLine, course)) : null,
    h('ul.mk-list', g.entries.map((e) => entryRow(course, cs, e, now))),
    n ? h('button.btn.ghost.small.mk-practise', { type: 'button', onclick: () => go(R.customHref(ids)) }, icon('target', 18), ' ', t('rfPractise', { n })) : null);
}

function mistakesView() {
  const ui = state.ui;
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const now = Date.now();
  const groups = R.notebook(course, cs, { now, me: learner(), ui });
  const all = groups.flatMap((g) => g.entries.map((e) => e.id));
  const n = all.length ? R.practiseCount(course, cs, all, learner()) : 0;
  return h('div.page.mk-page',
    h('header.top',
      h('button.icon-btn', { type: 'button', 'aria-label': t('back'), onclick: () => leave('progress') }, icon('back')),
      h('h1', t('mkTitle')), h('div.sub', course.name[ui])),
    groups.length ? h('p.lead', t('mkLead')) : null,
    groups.length ? null : h('div.card.mk-empty', h('p', h('b', t('mkNone'))), h('p.sub', t('mkNoneHint'))),
    n ? h('button.btn.primary.mk-all', { type: 'button', onclick: () => go(R.customHref(all)) }, icon('target', 18), ' ', t('mkPractiseAll', { n })) : null,
    groups.map((g) => groupCard(course, cs, g, now)));
}

registerRoute('mistakes', mistakesView, { title: 'mkTitle' });
