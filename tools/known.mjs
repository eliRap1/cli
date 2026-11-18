// Which words of a course's conversations (or of any text) a learner knows at a given unit.
//
//   node tools/known.mjs <course> --stories [unitId…]     every story: share of known words, unknown words listed
//   node tools/known.mjs <course> <unitId> --text "…"     the unknown words of a text, for a story after that unit
//   node tools/known.mjs <course> <unitId> --list            the known word forms after that unit
//
// Known after unit U (in teaching order): the words of every item target, alternative and homophone of the units up to
// and including U, plus the words of the stories of the units before U (heard and read already), plus the course's
// international words (`intl` in the course data: pizza, taxi — data/FORMAT.md). Numbers count as known (and in
// German a letter spelled out, "B, E, N"), and names:
//   · German writes every noun with a capital, so there a capital says nothing: only the speakers of the course's
//     conversations (every `who`, word by word: Frau Weber → frau, weber — the title is said with the name) are
//     names; Berlin, Potsdam and every other noun must be known by the unit like any other word;
//   · elsewhere, a capitalised word after the first of its sentence is a name, and so are the story's speakers.
// Exit code 1 when a story has an unknown word (with --stories), so it can gate a commit.
// The same, as functions (tests/w3data.test.mjs): knownAfter, castOf, storyNames, unknownIn, storyReport.
import { pathToFileURL } from 'node:url';
import { COURSES, CATALOGUE, loadCourse } from '../js/courses.js';
import { words } from '../js/grade.js';

const norm = (w, lang) => words(String(w ?? ''), lang);
const capsAreNouns = (course) => String(course.lang || course.id || '').startsWith('de');

// The course's international words, known from the first unit (data/FORMAT.md `intl`).
export const intlOf = (course) => new Set((Array.isArray(course.intl) ? course.intl : []).flatMap((w) => norm(w, course.lang).split(' ')).filter(Boolean));

// Known word forms after the unit at unitIndex.
export function knownAfter(course, unitIndex, { stories = true } = {}) {
  const known = intlOf(course);
  for (const u of course.units) {
    if (u.index > unitIndex) break;
    for (const it of u.items) {
      if (it.k === 'l') continue;
      for (const s of [it.t, ...(it.alt || []), ...(it.hom || [])]) norm(s, course.lang).split(' ').forEach((w) => w && known.add(w));
    }
    if (stories && u.index < unitIndex && u.story) {
      for (const l of u.story.lines) norm(l.t, course.lang).split(' ').forEach((w) => w && known.add(w));
    }
  }
  return known;
}

// The words of speakers' `who` (Frau Weber → frau, weber).
const whoWords = (lines, lang) => (lines || []).flatMap((l) => norm(l.who, lang).split(' ')).filter(Boolean);
// Every speaker of the course's conversations.
export const castOf = (course) => new Set(course.units.flatMap((u) => whoWords(u.story?.lines, course.lang)));
// The names of a story: its speakers, and in German every speaker of the course (a character named in a line).
export const storyNames = (course, unit) => new Set([...(capsAreNouns(course) ? castOf(course) : []), ...whoWords(unit.story?.lines, course.lang)]);

// The words of a text a learner would not know: not known, not a number, not a name. → { unknown: [words], total }
export function unknownIn(course, text, known, names = new Set()) {
  const out = [];
  let total = 0;
  for (const sentence of String(text).split(/(?<=[.!?…])\s+/)) {
    const raw = sentence.split(/\s+/).filter(Boolean);
    raw.forEach((tok, i) => {
      for (const w of norm(tok, course.lang).split(' ').filter(Boolean)) {
        total++;
        if (known.has(w) || /^\d/.test(w) || names.has(w)) continue;
        const bare = tok.replace(/^[^\p{L}]+/u, '');
        // a letter spelled out ("B, E, N") is no word to teach: known, like a number (German has no one-letter word)
        if (capsAreNouns(course) && /^\p{Lu}$/u.test(bare.replace(/[^\p{L}]/gu, ''))) continue;
        // a capitalised word after the first of its sentence is taken for a name — not in German
        if (!capsAreNouns(course) && i > 0 && /^\p{Lu}/u.test(bare)) continue;
        out.push(w);
      }
    });
  }
  return { unknown: out, total };
}

// Every story of the course (or those of the units listed): [{ unit, total, unknown: [distinct words] }].
export function storyReport(course, only = []) {
  const pick = new Set(only);
  const out = [];
  for (const u of course.units) {
    if (!u.story || (pick.size && !pick.has(u.id))) continue;
    const known = knownAfter(course, u.index), names = storyNames(course, u);
    const unknown = [];
    let total = 0;
    for (const l of u.story.lines) {
      const r = unknownIn(course, l.t, known, names);
      unknown.push(...r.unknown);
      total += r.total;
    }
    out.push({ unit: u, total, unknown: [...new Set(unknown)] });
  }
  return out;
}

function main([id, ...rest]) {
  const course = COURSES[id];
  const usage = `usage: node tools/known.mjs <${CATALOGUE.map((c) => c.id).join('|')}> (--stories [unit…] | <unit> --text "…" | <unit> --list)`;
  if (!course) { console.error(usage); return 2; }
  const unitOf = (uid) => course.unitById[uid] || (console.error(`no unit ${uid} in ${id}`), null);
  if (rest[0] === '--stories') {
    const rows = storyReport(course, rest.slice(1));
    for (const { unit, total, unknown } of rows) {
      const cover = total ? (100 * (total - unknown.length) / total).toFixed(1) : '100';
      console.log(`${unit.id}\t${total} words\t${cover}% known\t${unknown.length ? 'UNKNOWN: ' + unknown.join(', ') : 'ok'}`);
    }
    return rows.some((r) => r.unknown.length) ? 1 : 0;
  }
  if (rest[1] === '--text') {
    const u = unitOf(rest[0]);
    if (!u) return 2;
    const r = unknownIn(course, rest.slice(2).join(' '), knownAfter(course, u.index), capsAreNouns(course) ? castOf(course) : new Set());
    console.log(`${r.total} words, ${r.unknown.length} unknown${r.unknown.length ? ': ' + [...new Set(r.unknown)].join(', ') : ''}`);
    return r.unknown.length ? 1 : 0;
  }
  if (rest[1] === '--list') {
    const u = unitOf(rest[0]);
    if (!u) return 2;
    console.log([...knownAfter(course, u.index)].sort().join('\n'));
    return 0;
  }
  console.error(usage);
  return 2;
}

// (the one course asked for is loaded: js/courses.js loadCourse)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const id = process.argv[2];
  if (CATALOGUE.some((c) => c.id === id)) await loadCourse(id);
  process.exit(main(process.argv.slice(2)));
}
