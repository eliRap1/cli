// The reference on the Course screen (W2-G, ROADMAP B17): a search field over what the learner has met, and
// three views of the course — Units (the course map, drawn by js/views/course.js), the Phrasebook (what was
// met, unit by unit, filtered by topic) and Grammar (every unit's pattern). Every phrase has play, slow, its
// meaning and a status dot; a result set or a topic can be practised on its own ("Practise these": a custom
// session, #/session?mode=custom&ids=…). Nothing here is a drill: it is for looking things up. (Verb tables,
// ROADMAP B17, wait for a course with a `verbs` field: none has one yet.)
//
// The screen's state is in its address (#/course?tab=phrases&topic=food, #/course?q=gracias) so that Back from
// a unit, a session or a result brings it back as it was; it is written with history.replaceState, which
// redraws nothing, so typing keeps the keyboard up.

import { h, icon, tl, rich, playBtn, go } from '../ui.js';
import { t, STRINGS } from '../i18n.js';
import { state } from '../store.js';
import { registerRoute } from '../registry.js';
import { learner, promptOf, withName, meaningWithName } from '../engine.js';
import { segmented } from './parts.js';
import * as R from '../search.js';

export const TABS = ['units', 'phrases', 'grammar'];
// Results drawn at first, and added by "Show more".
const PAGE = 40;
const STATUS_KEY = { new: 'stNew', learning: 'stLearning', solid: 'stSolid' };

// A status dot, named for a screen reader (the course map's own).
export function statusDot(status) {
  const name = t(STATUS_KEY[status] || 'stNew');
  return h('span.dot' + (status === 'solid' ? '.solid' : status === 'learning' ? '.learning' : ''), { role: 'img', title: name, 'aria-label': name });
}

// A topic's name: its string (rfT_<tag>), else the tag as it is written in the data.
export function topicName(topic) {
  const key = R.topicKey(topic);
  if (STRINGS[key]) return t(key);
  const s = String(topic);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// One phrase: play, slow, the text with its meaning (and where it comes from), the status dot.
function phraseRow(course, { item = null, text, meaningText, where = null, status = null, marker = null, own = false }) {
  const audio = item || { t: text };
  return h('li.rf-row',
    h('div.rf-play', playBtn(audio, course), playBtn(audio, course, { slow: true })),
    h('div.rf-text',
      h('bdi', tl(text, course, 'b')),
      meaningText ? h('div.sub', meaningText) : null,
      own ? h('div.rf-where', t('ownItem')) : null,
      where ? h('div.rf-where', where) : null),
    status ? statusDot(status) : marker);
}

// An item as the learner sees it elsewhere: their own name for "Dani", the Hebrew prompt in their gender.
function itemRow(course, cs, it, { where = null } = {}) {
  const ui = state.ui, me = learner();
  return phraseRow(course, {
    item: it, text: withName(it.st || it.t, course, me, it), meaningText: meaningWithName(promptOf(it, ui, me), ui, me, it),
    where, status: R.statusOf(cs, it), own: !!it.own,
  });
}

// "Practise these (N)": a session over the items (or cards) given, or nothing when none can be asked.
function practiseButton(course, cs, ids) {
  const n = ids.length ? R.practiseCount(course, cs, ids, learner()) : 0;
  if (!n) return null;
  return h('div.rf-practise',
    h('button.btn.ghost.small', { type: 'button', onclick: () => go(R.customHref(ids)) }, icon('target', 18), ' ', t('rfPractise', { n })),
    h('span.sub', t('rfPractiseHint')));
}

const unitLabel = (unit) => (unit ? `${t('tkUnitN', { n: unit.index + 1 })} · ${unit.title[state.ui] || unit.title.en}` : '');

// ── search results ──
function resultRow(course, cs, e) {
  const ui = state.ui;
  if (e.kind === 'unit') {
    return h('li.rf-row.rf-unit-row',
      h('a.rf-unit', { href: '#/course?unit=' + e.unit.id },
        h('span.unit-n', e.unit.index + 1),
        h('span.rf-text', h('span.rf-unit-title', e.unit.title[ui] || e.unit.title.en), h('span.sub', t('rfOpenUnit'))),
        icon('chev', 18)),
      statusDot(R.unitStatus(cs, e.unit)));
  }
  if (e.kind === 'item') return itemRow(course, cs, e.item, { where: e.item.lane === 'words' ? t('rfWords') : unitLabel(e.unit) });
  // a line of a finished conversation (text): the story's title; a dot only when it is also practised
  const story = e.unit.story;
  const title = story?.title?.[ui] || story?.title?.en || e.unit.title[ui];
  const only = t(course.script ? 'rfLineOnlyRead' : 'rfLineOnly');
  return phraseRow(course, {
    text: e.st || e.t, meaningText: e[ui] || e.en, where: t(course.script ? 'rfLineRead' : 'rfLine', { title }),
    status: e.item && cs.intro?.[e.item.id] ? R.statusOf(cs, e.item) : null,
    marker: h('span.rf-heard', { role: 'img', title: only, 'aria-label': only }, icon(course.script ? 'eye' : 'ear', 16)),
  });
}

// { total, status, nodes }: status, the line the screen reader hears (how many found, or that nothing was); the
// results drawn (the first `shown`), "Show all" when there are more. "Practise these" is over every result,
// drawn or not, so that its number does not change with "Show all".
function resultsView(course, cs, index, q, shown, more) {
  const { total, results: all } = R.search(index, q, { lang: course.lang, limit: Infinity });
  if (!total) return { total, status: t('rfNone', { q: q.trim() }), nodes: [h('p.hint.rf-scope', t(course.script ? 'rfScopeRead' : 'rfScope'))] };
  const results = all.slice(0, shown);
  return {
    total,
    status: total === 1 ? t('rfResults1') : t('rfResultsN', { n: total }),
    nodes: [
      practiseButton(course, cs, R.practiseIds(all)),
      h('ul.rf-list.card', results.map((e) => resultRow(course, cs, e))),
      total > results.length ? h('button.btn.link.rf-more', { type: 'button', onclick: more }, t('tkShowAll', { n: total })) : null,
    ],
  };
}

// ── phrasebook ──
function phrasebookView(course, cs, topic, onTopic) {
  const ui = state.ui;
  const topics = R.metTopics(course, cs);
  const current = topics.some((x) => x.topic === topic) ? topic : '';
  const groups = R.phrasebook(course, cs, { topic: current || null });
  if (!groups.length) return [h('p.hint.rf-lead', t('rfPhrasesNone'))];
  const chip = (value, label) => h('button.chip', { type: 'button', 'aria-pressed': String(value === current), class: value === current ? 'on' : null, onclick: () => onTopic(value) }, label);
  const items = groups.flatMap((g) => g.items);
  // With a topic, or only a few units, every group is open; otherwise each opens on a tap (and is drawn then).
  const open = !!current || groups.length <= 3;
  return [
    topics.length ? h('div.chips.rf-topics', { role: 'group', 'aria-label': t('rfTopics') }, chip('', t('rfAll')), topics.map((x) => chip(x.topic, topicName(x.topic)))) : null,
    h('p.hint.rf-lead', t('rfPhrasesLead')),
    current ? practiseButton(course, cs, R.practiseIds(items.map((item) => ({ kind: 'item', item })))) : null,
    h('div.rf-groups', groups.map((g) => {
      const title = g.lane ? t(g.lane === 'words' ? 'rfWords' : 'rfOwn') : `${g.unit.index + 1} · ${g.unit.title[ui] || g.unit.title.en}`;
      const list = h('ul.rf-list');
      const fill = () => { if (!list.childNodes.length) list.append(...g.items.map((it) => itemRow(course, cs, it))); };
      const box = h('details.rf-group.card', { open, ontoggle: () => { if (box.open) fill(); } },
        h('summary', h('span.rf-group-title', title), h('span.rf-count', g.items.length), icon('chev', 18)),
        list);
      if (open) fill();
      return box;
    })),
  ];
}

// ── grammar ──
function grammarView(course, cs) {
  const ui = state.ui;
  return [
    h('p.hint.rf-lead', t('rfGrammarLead')),
    h('div.rf-groups', R.grammarList(course, cs).map(({ unit, status }) => {
      const body = h('div.rf-pattern');
      const fill = () => {
        if (body.childNodes.length) return;
        body.append(...rich(unit.pattern[ui] || unit.pattern.en, course), h('a.btn.link.small.rf-open', { href: '#/course?unit=' + unit.id }, t('rfOpenUnit')));
      };
      const box = h('details.rf-group.rf-grammar.card', { 'data-unit': unit.id, ontoggle: () => { if (box.open) fill(); } },
        h('summary', h('span.unit-n', unit.index + 1), h('span.rf-group-title', unit.title[ui] || unit.title.en), statusDot(status), icon('chev', 18)),
        body);
      return box;
    })),
  ];
}

// The search field, the three views and what they show, for js/views/course.js. map(): the course map's own
// nodes (built on first use, then kept, so a unit opened there stays open across a switch of views).
// Returns the nodes to put under the header.
export function referenceView(course, cs, { tab = 'units', q = '', topic = '', map = () => [] } = {}) {
  const view = { tab: TABS.includes(tab) ? tab : 'units', q: String(q || ''), topic: String(topic || '') };
  let index = null, mapNodes = null, shown = PAGE;
  const idx = () => (index ||= R.buildIndex(course, cs));
  const body = h('div.rf-body');
  const count = h('p.rf-status', { role: 'status', 'aria-live': 'polite' });

  // (the address keeps the screen's state; replaceState: no new history entry, no redraw)
  const remember = () => {
    const p = new URLSearchParams();
    if (view.q.trim()) p.set('q', view.q);
    if (view.tab !== 'units') p.set('tab', view.tab);
    if (view.tab === 'phrases' && view.topic) p.set('topic', view.topic);
    const qs = p.toString();
    try { history.replaceState(history.state, '', '#/course' + (qs ? '?' + qs : '')); } catch { /* a sandboxed frame: the screen still works */ }
  };

  const draw = () => {
    const q = view.q.trim();
    clear.hidden = !view.q;
    // While a search is on screen no view is shown, so none is marked; the one marked again after it is cleared.
    [...seg.children].forEach((b, i) => { const on = !q && TABS[i] === view.tab; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    if (q) {
      // (the count, or that nothing matches, in the live region: a search that finds nothing is announced too)
      const { total, status, nodes } = resultsView(course, cs, idx(), q, shown, () => { shown = Infinity; draw(); });
      count.textContent = status;
      count.hidden = false;
      count.classList.toggle('rf-none', !total);
      body.replaceChildren(...nodes.filter(Boolean));
      return;
    }
    count.textContent = '';
    count.hidden = true;
    count.classList.remove('rf-none');
    if (view.tab === 'phrases') body.replaceChildren(...phrasebookView(course, cs, view.topic, (tp) => { view.topic = tp; remember(); draw(); }).filter(Boolean));
    else if (view.tab === 'grammar') body.replaceChildren(...grammarView(course, cs));
    else body.replaceChildren(...(mapNodes ||= map().filter(Boolean)));
  };

  const input = h('input.rf-input', {
    // (dir auto: a query in the language reads left to right in the Hebrew interface, one in Hebrew right to left)
    type: 'search', value: view.q, dir: 'auto', enterKeyHint: 'search', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false,
    'aria-label': t('rfSearch'), placeholder: t('rfSearchPh'), maxLength: 80,
    oninput: () => { view.q = input.value; shown = PAGE; remember(); draw(); },
    onkeydown: (e) => {
      if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
      if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; view.q = ''; remember(); draw(); }
    },
  });
  const clear = h('button.icon-btn.rf-clear', {
    type: 'button', 'aria-label': t('rfSearchClear'),
    onclick: () => { input.value = ''; view.q = ''; remember(); draw(); input.focus(); },
  }, icon('x', 18));
  // (a view picked while a search is on screen: the search is cleared, so that the view is what shows)
  const seg = segmented(TABS.map((k) => [k, t(k === 'units' ? 'rfTabUnits' : k === 'phrases' ? 'rfTabPhrases' : 'rfTabGrammar')]), view.tab, (k) => {
    view.tab = k;
    if (view.q) { input.value = ''; view.q = ''; }
    remember();
    draw();
  }, '.wide.rf-seg');
  seg.setAttribute('aria-label', t('rfTabs'));

  draw();
  return [
    h('div.rf-search', { role: 'search' }, searchGlyph(), input, clear),
    count,
    seg,
    body,
  ];
}

// A magnifying glass (the icon set has none), drawn as the icons are: 24 px grid, 1.75 stroke.
function searchGlyph() {
  const span = h('span.ico.rf-glyph', { 'aria-hidden': 'true' });
  span.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg>';
  return span;
}

// #/reference?… is the Course screen's reference (a link from another screen may use it): the address becomes
// #/course?…, in place, so that the Course tab is marked and Back skips it.
registerRoute('reference', (params = {}) => {
  const p = new URLSearchParams(params);
  if (!p.get('tab') && !p.get('q')) p.set('tab', 'phrases');
  location.replace('#/course?' + p.toString());
  return h('div.page');
}, { title: 'navCourse' });
