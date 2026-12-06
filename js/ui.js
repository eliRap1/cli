// Tiny DOM helpers shared by the views.

import { state } from './store.js';
import { speak } from './tts.js';
import { t } from './i18n.js';

export function h(sel, props, ...kids) {
  const [tagId, ...classes] = sel.split('.');
  const [tag, id] = tagId.split('#');
  const el = document.createElement(tag || 'div');
  if (id) el.id = id;
  if (classes.length) el.className = classes.join(' ');
  if (props != null && (props instanceof Node || typeof props !== 'object' || Array.isArray(props))) {
    kids.unshift(props);
    props = null;
  }
  for (const [k, v] of Object.entries(props || {})) {
    // autocorrect / spellcheck are boolean DOM properties in some browsers ("off" would become true),
    // and spellcheck: false must not be skipped: set both as attributes.
    if (k === 'autocorrect' || k === 'spellcheck') { if (v != null) el.setAttribute(k, typeof v === 'boolean' ? String(v) : v); continue; }
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className += ' ' + v;
    else if (k === 'style') el.style.cssText = v;
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}

function add(el, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) add(el, k);
    else el.append(k instanceof Node ? k : String(k));
  }
}

// One icon family: 24px grid, 1.75 stroke, round caps and joins. Names are stable; add, don't rename.
const ICONS = {
  // navigation
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  book: '<path d="M12 6.5C10.3 5.2 8 4.8 4.5 5v13c3.5-.2 5.8.2 7.5 1.5 1.7-1.3 4-1.7 7.5-1.5V5c-3.5-.2-5.8.2-7.5 1.5zM12 6.5v13"/>',
  chart: '<path d="M4 20h16M7.5 20v-6M12 20V6M16.5 20v-9.5"/>',
  chat: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6.5L8 20.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>',
  gear: '<path d="M4 7.5h9M19 7.5h1M4 16.5h1M11 16.5h9"/><circle cx="16" cy="7.5" r="2.5"/><circle cx="8" cy="16.5" r="2.5"/>',
  // actions
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chev: '<path d="m9.5 6 6 6-6 6"/>',
  send: '<path d="M5 12h13M12.5 6l6 6-6 6"/>',
  kbd: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14h8"/>',
  bksp: '<path d="M9 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-6-6z"/><path d="m12 10 4 4M16 10l-4 4"/>',
  // sound and the four skills
  play: '<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  micoff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M4 4l16 16"/>',
  ear: '<path d="M7 9.5a5 5 0 0 1 10 0c0 3.2-3 3.8-3 6.8a2.8 2.8 0 0 1-5.2 1.4"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1-.8 1.5-1.5 2"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.75"/>',
  pen: '<path d="M4 20l1-4.2L16.3 4.5a1.8 1.8 0 0 1 2.5 0l.7.7a1.8 1.8 0 0 1 0 2.5L8.2 19zM14 6.8l3.2 3.2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  // motivation
  shield: '<path d="M12 3.5 5 6v5.5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  flame: '<path d="M12 3c.6 3 4.8 5 4.8 9.7a4.8 4.8 0 0 1-9.6 0c0-1.8.8-3 1.8-3.9.3 1.5 1 2.3 1.8 2.5C10.5 8.6 11 5.6 12 3z"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5"/>',
  spark: '<path d="M12 4c.5 4.5 3.5 7.5 8 8-4.5.5-7.5 3.5-8 8-.5-4.5-3.5-7.5-8-8 4.5-.5 7.5-3.5 8-8z"/>',
  trend: '<path d="M4 16.5l5-5 3.5 3.5L20 7.5M14.5 7.5H20V13"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  moon: '<path d="M19.5 14.8A8 8 0 0 1 9.2 4.5a8 8 0 1 0 10.3 10.3z"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1"/>',
};
const FLIP = new Set(['back', 'chev', 'send']); // directional icons mirror in right-to-left layouts

export function icon(name, size = 22) {
  const span = document.createElement('span');
  span.className = 'ico' + (FLIP.has(name) ? ' flip' : '');
  span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  return span;
}

// The brand mark: a speech bubble shaped like a D, mid-sentence. `invert` is for dark-blue backgrounds.
export function mark(size = 28, invert = false) {
  const [bg, fg, dot] = invert ? ['#fffefb', '#2a3f97', '#fffefb'] : ['#2a3f97', '#fffefb', '#2a3f97'];
  const wrap = document.createElement('span');
  wrap.className = 'ico';
  wrap.innerHTML = `<svg class="mark" viewBox="0 0 512 512" width="${size}" height="${size}" aria-hidden="true">
    <rect width="512" height="512" fill="${bg}"/>
    <g transform="translate(-10 -6)"><path d="M168 120h96a124 124 0 0 1 0 248h-46l-74 58V144a24 24 0 0 1 24-24z" fill="${fg}" stroke="${fg}" stroke-width="20" stroke-linejoin="round"/>
    <circle cx="204" cy="244" r="21" fill="${dot}"/><circle cx="266" cy="244" r="21" fill="${dot}"/><circle cx="328" cy="244" r="21" fill="#e2a12b"/></g></svg>`;
  return wrap;
}

// Target-language text always renders left-to-right in its own language, even inside Hebrew UI.
export function tl(text, course, cls = '') {
  // French puts a space before ? ! : ; — a narrow no-break one keeps the mark from wrapping alone.
  const shown = course.id === 'fr' && typeof text === 'string' ? text.replace(/ ([?!:;»])/g, '\u202F$1').replace(/« /g, '«\u202F') : text;
  return h('span.tl' + (cls ? '.' + cls : ''), { lang: course.lang, dir: 'ltr' }, shown);
}

// Letter groups a pattern shows for their sound, not as words (they happen to look like words or parts).
// (au, eau, ou, an, en, on, un are words too, and a voice says them as the sound: they stay tappable)
const SOUND_SPELLINGS = { fr: ['eu', 'qu', 'oi', 'ai', 'ei', 'gn', 'ch', 'in'] };

// Renders course prose: newlines become paragraphs, [[snippets]] become target-language spans. A snippet
// that is a whole word or phrase of the course can be tapped to hear it (a single letter or a fragment
// such as -tion is not: a voice would say the letter's name, not its sound).
// A short buzz with an answer's verdict, where the phone has one — one tick for right, two for wrong — unless the
// learner has asked the system for less motion.
export function buzz(ok) {
  try {
    if (typeof navigator === 'undefined' || !navigator.vibrate) return;
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    navigator.vibrate(ok ? 12 : [18, 70, 18]);
  } catch { /* no vibration on this device */ }
}

// The rules of a line that is a list of them: three or more parts, each led by a snippet and split by commas or
// semicolons, nearly all of the shape "[[x]] = …", "[[x]]: …" or "[[x]] (…)". Anything else is prose (null) —
// "[[Buenos días]] אבל [[buenas tardes]], [[buenas noches]]: …" is a sentence and stays one.
export function ruleRows(line) {
  const rows = String(line).split(/[,;] (?=\[\[)/).map((r) => r.trim()).filter(Boolean);
  if (rows.length < 3 || /→/.test(line)) return null;
  // (each a short rule of its own: not a sentence with examples after it, nor two sentences)
  if (!rows.every((r) => r.startsWith('[[') && r.length <= 72 && !/[.!?] \[\[/.test(r))) return null;
  const ruled = rows.filter((r) => /^\[\[[^\]]+\]\]\s*(=|:|\()/.test(r)).length;
  if (ruled < rows.length - 1) return null;
  return rows.map((r, i) => (i === rows.length - 1 ? r.replace(/[.,;]\s*$/, '') : r));
}

export function rich(text, course) {
  // Words of the course (s'il vous plaît as well: apostrophes split words) of two letters or more — but not
  // a spelling shown for its sound (French eu, qu…), which a voice would read as something else.
  const parts = (x) => x.toLowerCase().replace(/[\u0301]/g, '').split(/[^\p{L}]+/u).filter(Boolean);
  const sound = SOUND_SPELLINGS[course.id] || [];
  const speakable = (x) => state.settings.audio !== false && course.lexicon && /\p{L}{2}/u.test(x) && !/^[-–]|[-–]$/.test(x)
    && !sound.includes(x.toLowerCase()) && parts(x).length > 0 && parts(x).every((w) => course.lexicon.has(w));
  const chip = (x) => (speakable(x)
    ? h('bdi', h('span.say-chip', {
      role: 'button', tabIndex: 0, title: t('aPlay'),
      onclick: (e) => { e.stopPropagation(); speak(x.replace(/\u0301/g, ''), course.lang, { rate: state.settings.rate, voice: state.settings.voices[course.id] || '' }); },
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } },
    }, tl(x, course, 'b')))
    : h('bdi', tl(x, course, 'b')));
  // "[[trabajar]] → [[trabajamos]]": the arrow is direction-neutral, so in a Hebrew line the pair would read
  // backwards. A chain joined by arrows is one left-to-right unit that is never split.
  const CHAIN = /(\[\[[^\]]+\]\](?:\s*→\s*\[\[[^\]]+\]\])+|\[\[.+?\]\])/;
  const part = (p) => {
    if (!p.startsWith('[[')) return p;
    if (!/→/.test(p)) return chip(p.slice(2, -2));
    const items = [...p.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => chip(m[1]));
    return h('bdi.chain', { dir: 'ltr' }, items.flatMap((c, k) => (k ? [' → ', c] : [c])));
  };
  const inline = (line) => {
    const parts = line.split(CHAIN);
    const out = [];
    parts.forEach((p, i) => {
      if (i % 2 === 0) { out.push(p); return; }
      // A colon or comma right after a snippet ("[[Hola]]: …") stays on its line: on its own, in a Hebrew
      // paragraph, it wrapped to the start of the next one.
      const glue = /^[:;,.!?)\]»”…]+/.exec(parts[i + 1] || '');
      if (!glue) { out.push(part(p)); return; }
      parts[i + 1] = parts[i + 1].slice(glue[0].length);
      out.push(h('span.nw', part(p), glue[0]));
    });
    return out;
  };
  return String(text).split('\n').filter(Boolean).map((line) => {
    // A line that lists rules — "[[j]] = י ([[ja]]), [[w]] = ו (v), [[v]] נשמעת f…" — is shown as rows, one rule
    // each with its snippet in front: as one paragraph, a string of Latin snippets, signs and brackets inside a
    // right-to-left line was a puzzle to read.
    const rows = ruleRows(line);
    if (!rows) return h('p', inline(line));
    return h('ul.rules', rows.map((row) => {
      const m = /^\s*(\[\[[^\]]+\]\])\s*(?:[=:]\s*)?(.*)$/.exec(row);
      return m && m[2] ? h('li', h('span.rule-k', part(m[1])), h('span.rule-v', inline(m[2]))) : h('li.plain', h('span.rule-v', inline(row)));
    }));
  });
}

export const meaning = (item) => item[state.ui] || item.en;

// Model text (the tutor, "explain my mistake"), shown as text: markdown emphasis removed, and runs of Latin
// or Cyrillic script isolated so that their punctuation stays in place inside a Hebrew sentence. A run
// may start with "(" or a hyphen glued to its first letter (-ить, (хоро́ший)), and end with ")".
const RUN = /((?:\(|-)?[A-Za-z\u00C0-\u024F\u0400-\u04FF¿¡"«»„“][^\u0590-\u05FF\n]*[A-Za-z\u00C0-\u024F\u0400-\u04FF\u0301.!?"»”)]|-?[A-Za-z\u00C0-\u024F\u0400-\u04FF])/;
export function mixed(text, course) {
  const clean = String(text).replace(/\*\*(.+?)\*\*/g, '$1').replace(/(^|\s)\*(\S.*?)\*(?=\s|$)/g, '$1$2').replace(/^#+\s*/gm, '');
  if (state.ui !== 'he') return [clean];
  const parts = clean.split(RUN);
  const out = [];
  parts.forEach((part, i) => {
    if (!(i % 2)) { out.push(part); return; }
    // A hyphen after a Hebrew letter is the Hebrew prefix's (ב-спас, כ-о): it stays on the Hebrew side.
    if (part[0] === '-' && /[\u0590-\u05FF]$/.test(parts[i - 1] || '')) { out.push('-'); part = part.slice(1); }
    // A single foreign word that ends a Hebrew sentence ("…על ה-ó.") keeps its full stop on the Hebrew side.
    const stop = /^\S*[^\s.]\.$/.test(part) ? '.' : '';
    out.push(h('bdi', { lang: course.lang, dir: 'ltr' }, stop ? part.slice(0, -1) : part), stop);
  });
  return out;
}


export function say(item, course, slow = false) {
  const text = item.say || (item.k === 'l' ? item.t.split(' ')[0].toLowerCase() : item.t);
  return speak(text, course.lang, {
    rate: (slow ? 0.6 : 1) * state.settings.rate,
    voice: state.settings.voices[course.id] || '',
  });
}

export function playBtn(item, course, { slow = false, big = false } = {}) {
  return h('button.icon-btn' + (big ? '.big' : ''), {
    type: 'button', 'aria-label': t(slow ? 'aSlow' : 'aPlay'),
    onclick: (e) => { e.stopPropagation(); say(item, course, slow); },
    // (isolated left-to-right: in a Hebrew line "0.6×" turned into "×0.6")
  }, slow ? h('bdi.slow', { dir: 'ltr' }, '0.6×') : icon('play', big ? 34 : 22));
}

let toastTimer;
export function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) document.body.append((el = h('div#toast', { role: 'status' })));
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export const go = (path) => { location.hash = '#/' + path; };
// Leaves a screen that should not stay in history (a session, a story): back to where the learner came
// from when that was inside the app, otherwise replace it — so the phone's Back gesture never reopens it.
export const leave = (path) => {
  if (window.__daberNav && !path.includes('?')) history.back();
  else location.replace('#/' + path);
};
export const refresh = () => window.dispatchEvent(new Event('app:render'));

export function ring(pct, size = 124, stroke = 10) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = Math.min(1, Math.max(0, pct));
  const wrap = h('div.ring' + (p >= 1 ? '.full' : ''), { style: `width:${size}px;height:${size}px` });
  const circle = `cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${stroke}"`;
  wrap.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle class="ring-track" ${circle}/>${p > 0 ? `
    <circle class="ring-arc" ${circle} stroke-linecap="round" style="--c:${c}"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>` : ''}</svg>`;
  return wrap;
}
