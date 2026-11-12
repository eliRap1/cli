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
// чк, чн, нч, нщ, рщ, щн: never a ь between them (де́вочка, но́чной, по́нчик, же́нщина, помо́щник) — unit 19.
const NO_SOFT = new Set(['чк', 'чн', 'нч', 'нщ', 'рщ', 'щн']);
// Prefixes in з / с (unit 20): written с before a voiceless consonant, з otherwise (бесплатно / безопасно),
// as the first letters of the word. The prefix с- is always с (сделать), and рас- / бес- before с keep both
// letters (рассказать, бессонница).
const Z_PREFIX = ['раз', 'рас', 'без', 'бес', 'из', 'ис', 'вз', 'вс', 'воз', 'вос', 'через', 'черес'];
const DOUBLE_S = ['расс', 'бесс', 'исс', 'восс', 'чересс'];
// An adjective's ending after the н / нн of its suffix (unit 21): длинный, осенний, кожаная, куриный.
const ADJ_N = /(нн?)(ый|ий|ой|ая|яя|ое|ее|ые|ие|ого|его|ому|ему|ым|им|ом|ем|ую|юю|ых|их|ыми|ими|ей)$/;
// Adjective endings a noun does not have (unit 25: ask the question — како́го? но́вого).
const ADJ_END = /(ого|его|ому|ему|ым|им|ых|их|ыми|ими|ую|юю|ый|ые)$/;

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
    // о or ё after ж ш ч щ under stress (жолтый, шол, чорный; ножём, чужёй, пирожёк): unit 24, a rule of
    // the stressed syllable itself. An unstressed ending after them (с товарищом, хорошого): unit 27.
    if (HUSH.has(prev) && ((e.t === 'ё' && e.u === 'о') || (e.t === 'о' && e.u === 'ё'))) return 'ru24';
    // (о is the stressed ending — врачо́м, unit 24's rule too; е the unstressed one — с му́жем, unit 17's)
    if ((HUSH.has(prev) || prev === 'ц') && ((e.t === 'е' && e.u === 'о') || (e.t === 'о' && e.u === 'е')) && /^(ом|ем|ой|ей|ов|ев)$/.test(word.slice(e.at))) return ['ru27', e.t === 'о' ? 'ru24' : 'ru17'];
    // з or с at the end of a prefix (безплатно, разписание, бесопасно, черезчур, взпомнить; зделать).
    if ((e.t === 'с' && e.u === 'з') || (e.t === 'з' && e.u === 'с')) {
      const head = word.slice(0, e.at);
      // (only where the word keeps the rule — с before a voiceless consonant, з before anything else — so a
      // root such as низкий, where з before к is the final-consonant rule, is not taken for a prefix)
      const voiceless = VOICELESS.has(next);
      if (Z_PREFIX.includes(head + e.t) && next && (e.t === 'с') === voiceless) return 'ru20';
      if (e.at === 0 && e.t === 'с' && word[1] && !VOWEL.test(word[1]) && word[1] !== 'ь') return 'ru20';
    }
    // -ся after a consonant, -сь after a vowel (училася, улыбаюся; училсь): unit 28.
    if (e.at === word.length - 1 && word[e.at - 1] === 'с' && ((e.t === 'ь' && e.u === 'я') || (e.t === 'я' && e.u === 'ь'))) return 'ru28';
    if (vowels && e.at === stress) return null;
    // A vowel slip in an adjective's ending (с хорошем другом, нового as новава): ask the question, unit 25;
    // until the course has it, the unstressed-ending rule of unit 17.
    if (vowels && word.length >= 5 && ADJ_END.test(word) && e.at >= word.length - ADJ_END.exec(word)[0].length) return ['ru25', 'ru17'];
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
  // A ь put between ч / щ and к / н, or н / р and ч / щ (девочька, ночьной, женьщина): unit 19.
  if (e.op === 'ins' && letter === 'ь' && NO_SOFT.has((word[e.at - 1] || '') + (word[e.at] || ''))) return 'ru19';
  // One с of рас- / бес- before с (расказать, бесмысленный): unit 20.
  if (e.op === 'del' && letter === 'с' && DOUBLE_S.some((p) => word.startsWith(p) && e.at >= p.length - 2 && e.at < p.length)) return 'ru20';
  // н or нн before an adjective's ending (деревяный, осений, современый; кожанная, куринный): unit 21.
  if (letter === 'н') {
    const m = ADJ_N.exec(word);
    if (m && word.length >= 6) {
      const at = word.length - m[0].length;
      if (e.op === 'del' ? m[1] === 'нн' && e.at >= at && e.at < at + 2 : m[1] === 'н' && e.at >= at && e.at <= at + 1) return 'ru21';
    }
  }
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
  const itemUnit = unit;
  const at = (id) => course.unitById?.[id]?.index ?? -1;
  const endings = !unit || !course.unitById?.ru17 || at(unit) >= at('ru17');
  // The rules of unit 19 on are named only from their unit on: an item of an earlier unit holding the same
  // letters is just a word to learn (the existing gate of unit 17, for every later rule).
  const reached = (id) => !unit || !LATER.has(id) || !course.unitById?.[id] || at(unit) >= at(id);
  // A rule's line, when the course has it and the item has reached it: one of a list, in order (a later
  // unit's rule first, the earlier one it refines second — ru25, then ru17).
  const usable = (rule) => {
    const [u, v] = rule.split(':');
    return reached(u) && !!(v ? course.slips[u]?.[v] : course.slips[u])?.en;
  };
  const pick = (rule) => (Array.isArray(rule) ? rule : rule ? [rule] : []).find((r) => r.startsWith('ru17') || r.startsWith('ru18') ? true : usable(r)) || null;
  const seen = new Set(), out = [];
  const push = (id) => {
    if (seen.has(id) || !usable(id)) return false;
    seen.add(id);
    out.push({ unit: id, text: { en: course.slips[id].en, he: course.slips[id].he } });
    return true;
  };
  for (const { typed, target, st } of pairs) {
    const word = target.toLowerCase().replace(/[^\p{L}]/gu, '');
    const u = typed.toLowerCase().replace(/[^\p{L}]/gu, '');
    const stress = stressAt(word, st ? st.toLowerCase().replace(/[^\p{L}\u0301]/gu, '') : '');
    // Two equally short readings of the slip (любоф: в→ф and no ь, or no в and ь→ф): the one the rules explain.
    // -тся / -ться written as heard (нравица, учица, нравитса): the -тся rule, whatever the letters.
    if (TSA.test(word) && TSA_HEARD.test(u) && u.replace(TSA_HEARD, '') === word.replace(TSA, '')) {
      push('ru12');
      continue;
    }
    // A genitive plural ending added, left out or swapped (яблоков for яблок, помидор for помидоров,
    // месяцов for месяцев, ключов for ключей): unit 26.
    const genPl = GEN_PL.some((x) => (u === word + x || word === u + x) && Math.min(u.length, word.length) >= 3)
      || GEN_PL.some((x) => GEN_PL.some((y) => x !== y && u.endsWith(x) && word.endsWith(y) && u.slice(0, -2) === word.slice(0, -2) && word.length >= 5));
    if (genPl && push('ru26')) continue;
    const explained = (list) => list.filter((e) => pick(ruleFor(e, word, stress))).length;
    const [x, y] = [edits(u, word, 'sub'), edits(u, word, 'del')];
    const ops = explained(y) > explained(x) ? y : x;
    if (!ops.length || ops.length > 3) continue;
    for (const e of ops) {
      let rule = pick(ruleFor(e, word, stress));
      // Before unit 17 the ending is just an unstressed vowel (units 7 and 8).
      if (!endings && rule && rule.startsWith('ru17')) rule = e.t === 'о' && e.u === 'а' ? 'ru07' : ['е', 'я'].includes(e.t) && ['и', 'е', 'я'].includes(e.u) ? 'ru08' : null;
      // In an item of a later endings unit (adjectives, the genitive plural, the instrumental), an unheard
      // noun or adjective ending is that unit's: its line asks the question that settles it.
      if (rule === 'ru17' && ENDING_UNITS.includes(itemUnit) && usable(itemUnit)) rule = itemUnit;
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
// The rules gated by their unit (explainSlips: reached), and the genitive plural endings of unit 26.
const LATER = new Set(['ru19', 'ru20', 'ru21', 'ru22', 'ru23', 'ru24', 'ru25', 'ru26', 'ru27', 'ru28', 'ru29', 'ru30']);
const GEN_PL = ['ов', 'ев', 'ей'];
const ENDING_UNITS = ['ru25', 'ru26', 'ru27'];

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
// hyphens: false leaves a dropped hyphen out — for the session, which already names the word itself
// ("[[кто-то]] is written with a hyphen."), so that the same slip is not explained twice.
export function boundarySlips(course, input, target, { unit = '', hyphens = true } = {}) {
  if (!course.slips) return [];
  const toks = (s) => String(s).toLowerCase().replace(/́/g, '').replace(/ё/g, 'е').split(/[^\p{L}-]+/u).filter(Boolean);
  const t = toks(target), u = toks(input);
  const found = [];
  // run together: two words of the target typed as one
  for (let i = 0; i + 1 < t.length; i++) if (u.includes(t[i] + t[i + 1]) && !t.includes(t[i] + t[i + 1])) found.push(t[i] === 'не' ? 'ru22' : 'ru23');
  // split apart: one word of the target typed as two
  for (let i = 0; i + 1 < u.length; i++) if (t.includes(u[i] + u[i + 1]) && !u.includes(u[i] + u[i + 1])) found.push(u[i] === 'не' ? 'ru22' : 'ru23');
  // a hyphenated word typed without its hyphen, run together or apart (изза, из за, что то, наконец то)
  for (const w of hyphens ? t.filter((x) => /\p{L}-\p{L}/u.test(x)) : []) {
    const parts = w.split('-').filter(Boolean);
    const joined = parts.join('');
    const apart = u.some((x, i) => parts.every((p, k) => u[i + k] === p));
    if (!u.includes(w) && (u.includes(joined) || apart)) found.push('ru23');
  }
  // "вообщем": вообще and в общем run into one word that does not exist
  if (u.includes('вообщем')) found.push('ru23');
  const at = (id) => course.unitById?.[id]?.index ?? -1;
  const reached = (id) => !unit || !course.unitById?.[id] || at(unit) >= at(id);
  return [...new Set(found)].filter((x) => course.slips[x]?.en && reached(x)).map((x) => ({ unit: x, text: { en: course.slips[x].en, he: course.slips[x].he } })).slice(0, 2);
}
