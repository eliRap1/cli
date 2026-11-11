// Explains a spelling slip in the Russian literacy course by the rule it breaks: "рестаран" for
// "ресторан" is the unstressed о (unit 7), "хлеп" for "хлеб" the final consonant (unit 9), "с мамай"
// for "с мамой" the unstressed ending (unit 17). The learner
// hears the word correctly — what they need is the reason the spelling differs from the sound.
// Pure functions; the short texts live in the course data (course.slips, keyed by unit id).

const VOICED = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
const VOICELESS = new Set('пфктшсхцчщ');
const HUSH = new Set('жшчщц');
const SILENT = /вств|стн|здн|лнц|рдц|здц/;

// Edit operations turning `typed` into `target` (both lower case): sub / del (letter missing in what was
// typed) / ins (letter typed that is not in the word), each with its position in the target.
export function edits(typed, target) {
  const a = [...typed], b = [...target];
  const m = a.length, n = b.length;
  const D = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  const ops = [];
  let i = m, j = n;
  while (i > 0 || j > 0) {
    if (i && j && a[i - 1] === b[j - 1] && D[i][j] === D[i - 1][j - 1]) { i--; j--; continue; }
    if (i && j && D[i][j] === D[i - 1][j - 1] + 1) { ops.push({ op: 'sub', u: a[i - 1], t: b[j - 1], at: j - 1 }); i--; j--; continue; }
    if (j && D[i][j] === D[i][j - 1] + 1) { ops.push({ op: 'del', t: b[j - 1], at: j - 1 }); j--; continue; }
    ops.push({ op: 'ins', u: a[i - 1], at: j }); i--;
  }
  return ops.reverse();
}

const VOWEL = /[аоуыэяёюие]/;

// Which spelling rule (unit id) explains one edit, or null.
function ruleFor(e, word) {
  const prev = word[e.at - 1], next = word[e.at + 1];
  if (e.op === 'sub') {
    // A vowel swapped in the last syllable of a longer word: the unstressed ending (мамой, работе,
    // помнишь, знают), checked against a stressed one — unless the letters after ж ш ч щ explain it.
    const ending = VOWEL.test(e.t) && VOWEL.test(e.u) && !VOWEL.test(word.slice(e.at + 1)) && VOWEL.test(word.slice(0, e.at));
    const hush = HUSH.has(prev) && ((e.t === 'и' && e.u === 'ы') || (e.t === 'а' && e.u === 'я') || (e.t === 'у' && e.u === 'ю'));
    if (ending && !hush) return 'ru17';
    if (e.t === 'о' && e.u === 'а') return 'ru07';
    if ((e.t === 'е' || e.t === 'я') && (e.u === 'и' || e.u === 'е' || e.u === 'я')) return 'ru08';
    if (VOICED[e.t] === e.u && (next === undefined || VOICELESS.has(next))) return 'ru09';
    if (e.t === 'г' && e.u === 'в' && /[ое]г[ое]/.test(word.slice(e.at - 1, e.at + 2))) return 'ru13';
    if (HUSH.has(prev) && ((e.t === 'и' && e.u === 'ы') || (e.t === 'а' && e.u === 'я') || (e.t === 'у' && e.u === 'ю'))) return 'ru10';
    if ((e.t === 'и' && e.u === 'ы') || (e.t === 'ы' && e.u === 'и') || (e.t === 'е' && e.u === 'э') || (e.t === 'э' && e.u === 'е')) return 'ru15';
    if (e.t === 'ч' && e.u === 'ш') return 'ru14';
    return null;
  }
  const letter = e.op === 'del' ? e.t : e.u;
  if (letter === 'ь') return /ть?ся$/.test(word) || /ть?ся$/.test(word.replace('ь', '')) ? 'ru12' : 'ru11';
  if (letter === 'ъ') return 'ru06';
  if (e.op === 'del' && (word[e.at - 1] === e.t || word[e.at + 1] === e.t)) return 'ru15';
  if (e.op === 'del' && SILENT.test(word.slice(Math.max(0, e.at - 3), e.at + 4))) return 'ru14';
  return null;
}

// pairs: [{ typed, target }] — the misspelled words of an answer, each with the word it should have been.
// Returns up to two { unit, text } explanations, the first one for each rule.
export function explainSlips(course, pairs) {
  if (!course.slips) return [];
  const seen = new Set(), out = [];
  for (const { typed, target } of pairs) {
    const word = target.toLowerCase().replace(/[^\p{L}]/gu, '');
    const ops = edits(typed.toLowerCase().replace(/[^\p{L}]/gu, ''), word);
    if (!ops.length || ops.length > 3) continue;
    for (const e of ops) {
      const unit = ruleFor(e, word);
      if (unit && course.slips[unit] && !seen.has(unit)) {
        seen.add(unit);
        out.push({ unit, text: course.slips[unit] });
      }
    }
  }
  return out.slice(0, 2);
}
