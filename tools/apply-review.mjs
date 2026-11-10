// Applies reviewed content changes to the data files.
//   node tools/apply-review.mjs findings.json [--dry]
// findings.json: [{ item: 'es04:cafe' | 'es04' | '<i18n key>', field, current, proposed, reason }]
// A change is applied only when `current` still matches the file exactly; everything else is listed
// so a person can decide. Keys, item order and item count are never touched.

import fs from 'node:fs';

const [file, flag] = process.argv.slice(2);
const dry = flag === '--dry';
const findings = JSON.parse(fs.readFileSync(file, 'utf8'));

const quote = (s) => {
  const body = s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
  if (!s.includes("'")) return `'${body}'`;
  if (!s.includes('"')) return `"${body}"`;
  return `'${body.replace(/'/g, "\\'")}'`;
};

// All string literals in src[from, to): [{ start, end, value }]
function literals(src, from, to) {
  const out = [];
  for (let i = from; i < to; i++) {
    const q = src[i];
    if (q === '/' && src[i + 1] === '/') { while (i < to && src[i] !== '\n') i++; continue; }
    if (q !== "'" && q !== '"' && q !== '`') continue;
    let j = i + 1;
    while (j < to && src[j] !== q) j += src[j] === '\\' ? 2 : 1;
    let value;
    try { value = new Function('return ' + src.slice(i, j + 1))(); } catch { value = null; }
    out.push({ start: i, end: j + 1, value });
    i = j;
  }
  return out;
}

// End index (exclusive) of the bracket that opens at `open`.
function matchBracket(src, open) {
  const pairs = { '[': ']', '{': '}' };
  const stack = [];
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (src[j] !== c) j += src[j] === '\\' ? 2 : 1;
      i = j;
    } else if (pairs[c]) stack.push(pairs[c]);
    else if (c === ']' || c === '}') {
      if (stack.pop() !== c) throw new Error('unbalanced at ' + i);
      if (!stack.length) return i + 1;
    }
  }
  throw new Error('no closing bracket');
}

const files = {};
const load = (p) => (files[p] ??= { src: fs.readFileSync(p, 'utf8'), changed: false });
const applied = [], skipped = [];

function replaceLiteral(f, from, to, current, proposed, pick = (list) => list[0]) {
  const hits = literals(f.src, from, to).filter((l) => l.value === current);
  if (!hits.length) return false;
  const l = pick(hits);
  f.src = f.src.slice(0, l.start) + quote(proposed) + f.src.slice(l.end);
  f.changed = true;
  return true;
}

function unitSpan(f, unitId) {
  const m = new RegExp(`id:\\s*['"]${unitId}['"]`).exec(f.src);
  if (!m) return null;
  const open = f.src.lastIndexOf('{', m.index);
  return [open, matchBracket(f.src, open)];
}

function rowSpan(f, unitId, key) {
  const u = unitSpan(f, unitId);
  if (!u) return null;
  const m = new RegExp(`\\[\\s*['"]${key}['"]\\s*,`).exec(f.src.slice(u[0], u[1]));
  if (!m) return null;
  const open = u[0] + m.index;
  return [open, matchBracket(f.src, open)];
}

// Adds `name: value` to the row's trailing options object, creating the object when needed.
function addOption(f, span, name, valueSrc) {
  const row = f.src.slice(span[0], span[1]);
  const lits = literals(f.src, span[0], span[1]);
  const fourth = lits[3]; // key, target, english, hebrew
  const brace = f.src.indexOf('{', fourth.end);
  if (brace !== -1 && brace < span[1]) {
    const has = new RegExp(`\\b${name}\\s*:`).exec(f.src.slice(brace, span[1]));
    if (has) return false;
    f.src = f.src.slice(0, brace + 1) + ` ${name}: ${valueSrc},` + f.src.slice(brace + 1);
  } else {
    f.src = f.src.slice(0, span[1] - 1) + `, { ${name}: ${valueSrc} }` + f.src.slice(span[1] - 1);
  }
  f.changed = true;
  return row.length > 0;
}

// Reviewers sometimes quote the source text with its escapes (\\n, \\') instead of the string's value.
const unescape = (t) => t.replace(/\\n/g, '\n').replace(/\\(['"])/g, '$1');

function attempt(x) {
  const before = skipped.length;
  applyOne(x);
  if (skipped.length === before) return true;
  const raw = { ...x, current: unescape(x.current), proposed: unescape(x.proposed) };
  if (raw.current === x.current) return false;
  const failed = skipped.pop();
  const again = skipped.length;
  applyOne(raw);
  if (skipped.length === again) return true;
  skipped.pop();
  skipped.push(failed);
  return false;
}

for (const x of findings) attempt(x);

// A new note is added only when both languages were proposed for the item.
const fresh = {};
for (const x of findings) if (/^note\.(en|he)$/.test(x.field) && !x.current) (fresh[x.item] ||= {})[x.field.slice(5)] ||= x;
for (const [item, pair] of Object.entries(fresh)) {
  if (!pair.en || !pair.he) continue;
  for (const x of [pair.en, pair.he]) { const k = skipped.findIndex((sk) => sk.item === item && sk.field === x.field && !sk.current); if (k >= 0) skipped.splice(k, 1); }
  const [unitId, key] = item.split(':');
  const f = load(`data/${unitId.slice(0, 2)}.js`);
  const span = rowSpan(f, unitId, key);
  if (span && addOption(f, span, 'n', `{ en: ${quote(pair.en.proposed)}, he: ${quote(pair.he.proposed)} }`)) applied.push(pair.en, pair.he);
  else skipped.push({ ...pair.en, skipped: 'item already has a note' });
}

function applyOne(x) {
  const why = (msg) => skipped.push({ ...x, skipped: msg });
  try {
    if (x.field === 'order') { why('needs a human decision'); return; }
    if (x.field.startsWith('ui.')) {
      const f = load('js/i18n.js');
      const hits = literals(f.src, 0, f.src.length).filter((l) => l.value === x.current);
      if (hits.length !== 1) { why(hits.length ? 'text appears more than once' : 'current text not found'); return; }
      replaceLiteral(f, 0, f.src.length, x.current, x.proposed);
      applied.push(x);
      return;
    }
    const [unitId, key] = x.item.split(':');
    const course = unitId.slice(0, 2);
    const path = `data/${course}.js`;
    const alt = `data/${course}2.js`;
    let f = load(path);
    if (!unitSpan(f, unitId) && fs.existsSync(alt)) f = load(alt);
    if (!key) {
      const u = unitSpan(f, unitId);
      if (!u) { why('unit not found'); return; }
      const itemsAt = f.src.indexOf('items:', u[0]);
      if (replaceLiteral(f, u[0], itemsAt, x.current, x.proposed)) applied.push(x);
      else why('current text not found in unit header');
      return;
    }
    const span = rowSpan(f, unitId, key);
    if (!span) { why('item not found'); return; }
    if (x.field === 'alt') {
      const lits = literals(f.src, span[0], span[1]);
      if (lits.some((l) => l.value === x.proposed)) { why('already present'); return; }
      const m = /\balt\s*:\s*\[/.exec(f.src.slice(span[0], span[1]));
      if (m) {
        const at = span[0] + m.index + m[0].length;
        f.src = f.src.slice(0, at) + quote(x.proposed) + ', ' + f.src.slice(at);
        f.changed = true;
      } else addOption(f, span, 'alt', `[${quote(x.proposed)}]`);
      applied.push(x);
      return;
    }
    if ((x.field === 'c' || x.field === 'st' || x.field === 'say') && !x.current) {
      if (addOption(f, span, x.field, quote(x.proposed))) applied.push(x);
      else why('field already set to something else');
      return;
    }
    if (!x.current) { why('adding a new note needs a human decision'); return; }
    // The same text can be both target and cloze word etc.: choose the literal by position.
    const order = { t: 1, en: 2, he: 3 };
    const pick = (hits) => {
      const all = literals(f.src, span[0], span[1]);
      if (order[x.field] !== undefined) return hits.find((hit) => all.indexOf(all.find((l) => l.start === hit.start)) === order[x.field]) || null;
      return hits.find((hit) => all.findIndex((l) => l.start === hit.start) > 3) || hits[hits.length - 1];
    };
    const hits = literals(f.src, span[0], span[1]).filter((l) => l.value === x.current);
    const target = hits.length ? pick(hits) : null;
    if (!target) { why('current text not found in item (already changed?)'); return; }
    f.src = f.src.slice(0, target.start) + quote(x.proposed) + f.src.slice(target.end);
    f.changed = true;
    applied.push(x);
  } catch (e) {
    why('error: ' + e.message);
  }
}

if (!dry) for (const [p, f] of Object.entries(files)) if (f.changed) fs.writeFileSync(p, f.src);
console.log(`${dry ? 'would apply' : 'applied'} ${applied.length}, skipped ${skipped.length}`);
for (const s of skipped) console.log(`  SKIP ${s.item} ${s.field}: ${s.skipped}\n       ${JSON.stringify(s.current)} -> ${JSON.stringify(s.proposed)}\n       ${s.reason}`);
