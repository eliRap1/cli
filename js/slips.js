// Explains a spelling slip in the Russian literacy course by the rule it breaks: "рестаран" for
// "ресторан" is the unstressed о (unit 7), "хлеп" for "хлеб" the final consonant (unit 9), "с мамай"
// for "с мамой" the unstressed ending (unit 17). The learner
// hears the word correctly — what they need is the reason the spelling differs from the sound.
// Pure functions; the short texts live in the course data (course.slips, keyed by unit id).

const VOICED = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
const VOICELESS = new Set('пфктшсхцчщ');
// ж ш ч щ, after which и/ы, а/я, у/ю are fixed (жи ши, ча ща, чу щу). Not ц: цирк / цыган is its own rule.
const HUSH = new Set('жшчщ');
// -тся / -ться, and the way it is heard and sometimes written: ца, тса, цца (нравица, учица, нравитса).
const TSA = /ть?ся$/;
const TSA_HEARD = /(?:ц|тс|тц|цц|тьс|тьц)[ая]$/;
// Written one way, said another: silent letters, and сч / жч said as щ (счастье, мужчина).
const SILENT = /вств|стн|здн|лнц|рдц|здц|сч|жч|зч/;

// Edit operations turning `typed` into `target` (both lower case): sub / del (letter missing in what was
// typed) / ins (letter typed that is not in the word), each with its position in the target.
// prefer: which of two equally short alignments to take — 'sub' (a changed letter) or 'del' (a missing one).
export function edits(typed, target, prefer = 'sub') {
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
    const sub = i && j && D[i][j] === D[i - 1][j - 1] + 1, del = j && D[i][j] === D[i][j - 1] + 1;
    if (sub && !(prefer === 'del' && del)) { ops.push({ op: 'sub', u: a[i - 1], t: b[j - 1], at: j - 1 }); i--; j--; continue; }
    if (del) { ops.push({ op: 'del', t: b[j - 1], at: j - 1 }); j--; continue; }
    ops.push({ op: 'ins', u: a[i - 1], at: j }); i--;
  }
  return ops.reverse();
}

const VOWEL = /[аоуыэяёюие]/;
const ACUTE = '\u0301';
// What is left of a word from an unstressed ending's vowel on: the inflected endings of unit 17
// (с ма́мой, на рабо́те, по́мнишь, зна́ют, в Росси́и). A plain final о (у́тро) is unit 7, not an ending.
const ENDINGS = new Set(['ой', 'ей', 'ою', 'ею', 'е', 'и', 'ешь', 'ишь', 'ет', 'ит', 'ем', 'им', 'ете', 'ите',
  'ют', 'ят', 'ут', 'ат', 'ию', 'ия', 'ие', 'ии', 'ам', 'ям', 'ах', 'ях', 'ом']);
// Of those, the endings of verbs (помнишь, делает, знают): their own unit when the course has one.
const VERB_ENDINGS = new Set(['ешь', 'ишь', 'ет', 'ит', 'ете', 'ите', 'ют', 'ят', 'ут', 'ат']);

// Where the stress falls in a word, from its stress-marked form (рабо́те → 3), or -1 when unknown.
export function stressAt(word, st) {
  if (!st) return -1;
  const plain = st.replace(/\u0301/g, '');
  if (plain.toLowerCase() !== word) return -1;
  const at = st.indexOf(ACUTE);
  if (at > 0) return at - 1;
  const yo = word.indexOf('ё');
  return yo;
}

// Which spelling rule explains one edit: a unit id, or "unit:variant" when that unit's rule has a
// second line (ь after ж ш ч щ; -шь in verbs for ты). null when no rule does. `stress` is the index of
// the stressed vowel in the target word (-1 when not known): a vowel slip under stress is no rule.
function ruleFor(e, word, stress = -1) {
  const prev = word[e.at - 1], next = word[e.at + 1];
  if (e.op === 'sub') {
    const vowels = VOWEL.test(e.t) && VOWEL.test(e.u);
    // Spelling rules that hold under stress as well, so they come before the stressed-vowel exit:
    // жи ши / ча ща / чу щу (машына, хочю, ищю), ц with и or ы (цырк, цыган), and ь for ъ (сьел, подьезд).
    const hush = HUSH.has(prev) && ((e.t === 'и' && e.u === 'ы') || (e.t === 'а' && e.u === 'я') || (e.t === 'у' && e.u === 'ю'));
    if (hush) return 'ru10';
    if (prev === 'ц' && ((e.t === 'и' && e.u === 'ы') || (e.t === 'ы' && e.u === 'и'))) return 'ru15';
    if ((e.t === 'ъ' && e.u === 'ь') || (e.t === 'ь' && e.u === 'ъ')) return 'ru06';
    if (vowels && e.at === stress) return null;
    // An unstressed inflected ending in a longer word (с мамой, на работе, помнишь): unit 17.
    if (vowels && word.length >= 4 && ENDINGS.has(word.slice(e.at)) && VOWEL.test(word.slice(0, e.at))) return VERB_ENDINGS.has(word.slice(e.at)) ? 'ru17:verb' : 'ru17';
    if (e.t === 'о' && e.u === 'а') return 'ru07';
    if ((e.t === 'е' || e.t === 'я') && (e.u === 'и' || e.u === 'е' || e.u === 'я')) return 'ru08';
    // At the end of a word (a final ь does not count) or before a voiceless consonant.
    const end = next === undefined || (next === 'ь' && word[e.at + 2] === undefined);
    if (VOICED[e.t] === e.u && (end || VOICELESS.has(next))) return 'ru09';
    if (e.t === 'г' && e.u === 'в' && /[ое]г[ое]/.test(word.slice(e.at - 1, e.at + 2))) return 'ru13';
    if ((e.t === 'и' && e.u === 'ы') || (e.t === 'ы' && e.u === 'и') || (e.t === 'е' && e.u === 'э') || (e.t === 'э' && e.u === 'е')) return 'ru15';
    if (e.t === 'ч' && e.u === 'ш') return 'ru14';
    if ('сзж'.includes(e.t) && e.u === 'щ' && word[e.at + 1] === 'ч') return 'ru14';
    return null;
  }
  const letter = e.op === 'del' ? e.t : e.u;
  if (letter === 'ь') {
    const bare = word.replace('ь', '');
    if (/ть?ся$/.test(word) || /ть?ся$/.test(bare)) return 'ru12';
    // After ж ш ч щ the ь is not heard at all: the ending of a verb for ты (-шь, -шься), or a feminine noun.
    if ('жшчщ'.includes(word[e.at - 1] || '-')) return e.op === 'del' && /шь(ся)?$/.test(word) ? 'ru12:sh' : 'ru11:hush';
    return 'ru11';
  }
  if (letter === 'ъ') return 'ru06';
  if (e.op === 'del' && (word[e.at - 1] === e.t || word[e.at + 1] === e.t)) return 'ru15';
  if (e.op === 'del' && SILENT.test(word.slice(Math.max(0, e.at - 3), e.at + 4))) return 'ru14';
  // й before a consonant is often not heard at all: пожа(й)ста.
  if (e.op === 'del' && e.t === 'й' && word[e.at + 1] && !VOWEL.test(word[e.at + 1])) return 'ru14';
  return null;
}

// pairs: [{ typed, target, st }] — the misspelled words of an answer, each with the word it should have
// been and, when known, that word with its stress mark (рабо́те). Returns up to two { unit, text }
// explanations, the first one for each rule; unit is the unit whose card has the rule.
// unit: the unit of the item answered. The endings rule (units 17-18) is used only from there on: in an
// earlier word (кофе, четыре) the same slip is the plain unstressed-vowel rule the learner has met.
export function explainSlips(course, pairs, { unit = '' } = {}) {
  if (!course.slips) return [];
  const at = (id) => course.unitById?.[id]?.index ?? -1;
  const endings = !unit || !course.unitById?.ru17 || at(unit) >= at('ru17');
  const seen = new Set(), out = [];
  for (const { typed, target, st } of pairs) {
    const word = target.toLowerCase().replace(/[^\p{L}]/gu, '');
    const u = typed.toLowerCase().replace(/[^\p{L}]/gu, '');
    const stress = stressAt(word, st ? st.toLowerCase().replace(/[^\p{L}\u0301]/gu, '') : '');
    // Two equally short readings of the slip (любоф: в→ф and no ь, or no в and ь→ф): the one the rules explain.
    // -тся / -ться written as heard (нравица, учица, нравитса): the -тся rule, whatever the letters.
    if (TSA.test(word) && TSA_HEARD.test(u) && u.replace(TSA_HEARD, '') === word.replace(TSA, '')) {
      if (!seen.has('ru12') && course.slips.ru12?.en) { seen.add('ru12'); out.push({ unit: 'ru12', text: { en: course.slips.ru12.en, he: course.slips.ru12.he } }); }
      continue;
    }
    const explained = (list) => list.filter((e) => ruleFor(e, word, stress)).length;
    const [x, y] = [edits(u, word, 'sub'), edits(u, word, 'del')];
    const ops = explained(y) > explained(x) ? y : x;
    if (!ops.length || ops.length > 3) continue;
    for (const e of ops) {
      let rule = ruleFor(e, word, stress);
      // Before unit 17 the ending is just an unstressed vowel (units 7 and 8).
      if (!endings && rule && rule.startsWith('ru17')) rule = e.t === 'о' && e.u === 'а' ? 'ru07' : ['е', 'я'].includes(e.t) && ['и', 'е', 'я'].includes(e.u) ? 'ru08' : null;
      if (!rule || seen.has(rule)) continue;
      let [unit, variant] = rule.split(':');
      // Verb endings: unit 18 when the course splits them off, otherwise unit 17's line.
      if (variant === 'verb') { unit = course.slips.ru18 ? 'ru18' : 'ru17'; variant = ''; }
      const text = variant ? course.slips[unit]?.[variant] : course.slips[unit];
      if (!text?.en) continue;
      seen.add(rule);
      out.push({ unit, text: { en: text.en, he: text.he } });
    }
  }
  return out.slice(0, 2);
}

// Does this word or sentence hold a spelling trap — something the ear does not settle? An unstressed о, е
// or я in a word of two or more syllables, ь or ъ, a voiced consonant where it sounds voiceless, a
// doubled letter, a silent cluster. (мама, там, кот hold none: there is nothing to practise in them.)
export function spellingTrap(text, st = '') {
  const plain = String(text).toLowerCase();
  if (/[ьъ]/.test(plain) || SILENT.test(plain) || /([бвгджзклмнпрстфхцчшщ])\1/.test(plain)) return true;
  if (/[бвгдзж](?=[^а-яё]|$)|[бвгдзж](?=[пфктшсхцчщ])/.test(plain)) return true;
  const words = (st || text).toLowerCase().split(/[^а-яё́]+/).filter(Boolean);
  return words.some((w) => {
    const vowels = (w.match(/[аоуыэяёюие]/g) || []).length;
    if (vowels < 2) return false;
    if (!/́/.test(w) && !w.includes('ё')) return /[оея]/.test(w); // no stress mark: assume a trap
    return [...w].some((ch, k) => /[оея]/.test(ch) && w[k + 1] !== '́');
  });
}

// Words run together or split apart: не with a verb (незнаю for не знаю, or не плохо for неплохо) is unit
// ru22's rule, any other (вшколе, тоже / то же, в месте for вместе) unit ru23's — once the course has those
// units; until then nothing is said. input: what was typed; target: the sentence it should have been. Word
// by word comparisons (explainSlips) cannot see these: the two answers have a different number of words.
export function boundarySlips(course, input, target) {
  if (!course.slips) return [];
  const toks = (s) => String(s).toLowerCase().replace(/́/g, '').replace(/ё/g, 'е').split(/[^\p{L}-]+/u).filter(Boolean);
  const t = toks(target), u = toks(input);
  const found = [];
  // run together: two words of the target typed as one
  for (let i = 0; i + 1 < t.length; i++) if (u.includes(t[i] + t[i + 1]) && !t.includes(t[i] + t[i + 1])) found.push(t[i] === 'не' ? 'ru22' : 'ru23');
  // split apart: one word of the target typed as two
  for (let i = 0; i + 1 < u.length; i++) if (t.includes(u[i] + u[i + 1]) && !u.includes(u[i] + u[i + 1])) found.push(u[i] === 'не' ? 'ru22' : 'ru23');
  return [...new Set(found)].filter((x) => course.slips[x]?.en).map((x) => ({ unit: x, text: { en: course.slips[x].en, he: course.slips[x].he } })).slice(0, 2);
}
