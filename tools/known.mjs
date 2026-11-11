// Which words a learner knows at a unit, and which words of a text they do not.
//
//   node tools/known.mjs <course> --stories [unitId …]      every story (or those named): unknown words, coverage
//   node tools/known.mjs <course> <unitId> --text "…"        a text checked against what is known after that unit
//   node tools/known.mjs <course> <unitId> --list            the known word forms after that unit
//
// Known after unit U (in teaching order): the words of every item target, alternative and homophone of the units up to
// and including U, plus the words of the stories of the units before U (heard and read already). Numbers and names
// (capitalised words not at the start of a sentence, and the story's speakers) count as known.
// Exit code 1 when a story has an unknown word (with --stories), so it can gate a commit.
import { COURSES } from '../js/courses.js';
import { words } from '../js/grade.js';

const [id, ...rest] = process.argv.slice(2);
const course = COURSES[id];
if (!course) {
  console.error(`usage: node tools/known.mjs <${Object.keys(COURSES).join('|')}> (--stories [unit…] | <unit> --text "…" | <unit> --list)`);
  process.exit(2);
}
const lang = course.lang;
const norm = (w) => words(w, lang);

// Known word forms after each unit, by unit index.
function knownAfter(unitIndex, { stories = true } = {}) {
  const known = new Set();
  for (const u of course.units) {
    if (u.index > unitIndex) break;
    for (const it of u.items) {
      if (it.k === 'l') continue;
      for (const s of [it.t, ...it.alt, ...it.hom]) norm(s).split(' ').forEach((w) => w && known.add(w));
    }
    if (stories && u.index < unitIndex && u.story) {
      for (const l of u.story.lines) norm(l.t).split(' ').forEach((w) => w && known.add(w));
    }
  }
  return known;
}

// The words of a text a learner would not know: not known, not a number, not a name.
function unknownIn(text, known, names = new Set()) {
  const out = [];
  let total = 0;
  for (const sentence of String(text).split(/(?<=[.!?…])\s+/)) {
    const raw = sentence.split(/\s+/).filter(Boolean);
    raw.forEach((tok, i) => {
      for (const w of norm(tok).split(' ').filter(Boolean)) {
        total++;
        if (known.has(w) || /^\d/.test(w) || names.has(w)) continue;
        const bare = tok.replace(/^[^\p{L}]+/u, '');
        // a capitalised word after the first of its sentence is taken for a name
        if (i > 0 && /^\p{Lu}/u.test(bare)) continue;
        out.push(w);
      }
    });
  }
  return { unknown: out, total };
}

const unitOf = (uid) => {
  const u = course.unitById[uid];
  if (!u) { console.error(`no unit ${uid} in ${id}`); process.exit(2); }
  return u;
};

if (rest[0] === '--stories') {
  const only = new Set(rest.slice(1));
  let bad = 0;
  for (const u of course.units) {
    if (!u.story || (only.size && !only.has(u.id))) continue;
    const known = knownAfter(u.index);
    const names = new Set(u.story.lines.map((l) => norm(l.who || '')).filter(Boolean));
    let unknown = [], total = 0;
    for (const l of u.story.lines) {
      const r = unknownIn(l.t, known, names);
      unknown.push(...r.unknown);
      total += r.total;
    }
    unknown = [...new Set(unknown)];
    const cover = total ? (100 * (total - unknown.length) / total).toFixed(1) : '100';
    if (unknown.length) bad++;
    console.log(`${u.id}\t${total} words\t${cover}% known\t${unknown.length ? 'UNKNOWN: ' + unknown.join(', ') : 'ok'}`);
  }
  process.exit(bad ? 1 : 0);
} else if (rest[1] === '--text') {
  const u = unitOf(rest[0]);
  const r = unknownIn(rest.slice(2).join(' '), knownAfter(u.index));
  console.log(`${r.total} words, ${r.unknown.length} unknown${r.unknown.length ? ': ' + [...new Set(r.unknown)].join(', ') : ''}`);
  process.exit(r.unknown.length ? 1 : 0);
} else if (rest[1] === '--list') {
  console.log([...knownAfter(unitOf(rest[0]).index)].sort().join('\n'));
} else {
  console.error('usage: node tools/known.mjs <course> (--stories [unit…] | <unit> --text "…" | <unit> --list)');
  process.exit(2);
}
