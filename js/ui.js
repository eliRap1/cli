// Tiny DOM helpers shared by the views.

import { state } from './store.js';
import { speak } from './tts.js';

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

const ICONS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  play: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
  micoff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M4 4l16 16"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 .2 1.6 1 2.4 1.8 2.6C10.500 8.500 11 5.500 12 3z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 3.5-3 6.500a3 3 0 0 1-5.500 1.500"/><path d="M10 9.500a2 2 0 0 1 4 0"/>',
  eye: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>',
  pen: '<path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/><path d="M14 7l3 3"/>',
  target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".8"/>',
  kbd: '<rect x="2.500" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
};

export function icon(name, size = 22) {
  const span = document.createElement('span');
  span.className = 'ico';
  span.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  return span;
}

// Target-language text always renders left-to-right in its own language, even inside Hebrew UI.
export function tl(text, course, cls = '') {
  return h('span.tl' + (cls ? '.' + cls : ''), { lang: course.lang, dir: 'ltr' }, text);
}

// Renders course prose: newlines become paragraphs, [[snippets]] become target-language spans.
export function rich(text, course) {
  return String(text).split('\n').filter(Boolean).map((line) =>
    h('p', line.split(/(\[\[.*?\]\])/).map((part) =>
      part.startsWith('[[') ? h('bdi', tl(part.slice(2, -2), course, 'b')) : part)));
}

export const meaning = (item) => item[state.ui] || item.en;

export function say(item, course, slow = false) {
  const text = item.say || (item.k === 'l' ? item.t.split(' ')[0].toLowerCase() : item.t);
  return speak(text, course.lang, {
    rate: (slow ? 0.6 : 1) * state.settings.rate,
    voice: state.settings.voices[course.id] || '',
  });
}

export function playBtn(item, course, { slow = false, big = false } = {}) {
  return h('button.icon-btn' + (big ? '.big' : ''), {
    type: 'button', 'aria-label': slow ? 'slow' : 'play',
    onclick: (e) => { e.stopPropagation(); say(item, course, slow); },
  }, slow ? h('span.slow', '0.6×') : icon('play', big ? 34 : 22));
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
export const refresh = () => window.dispatchEvent(new Event('app:render'));

export function ring(pct, size = 132, stroke = 10) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const wrap = h('div.ring', { style: `width:${size}px;height:${size}px` });
  wrap.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${pct > 0 ? 'var(--accent)' : 'none'}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, pct))}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
  return wrap;
}
