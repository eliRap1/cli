// Answer checking for typed and spoken responses.

import { numberWords } from './numbers.js';

const PUNCT = /[¿¡?!.,;:"«»„“”‚()[\]…—–\-/]/g;
const APOS = /['’‘`´]/g;

function lower(s, lang) {
  let out = String(s ?? '');
  // Russian display forms carry stress marks; elsewhere a combining acute is a real accent (si + ́ = sí).
  if (lang.startsWith('ru')) out = out.replace(/́/g, '');
  out = out.normalize('NFC').toLowerCase();
  if (lang.startsWith('ru')) out = out.replace(/ё/g, 'е');
  // German "gern" and "gerne" are the same word.
  if (lang.startsWith('de')) out = out.replace(/\bgerne\b/g, 'gern');
  return out;
}
const tidy = (s) => s.replace(PUNCT, ' ').replace(/\s+/g, ' ').trim();

// Apostrophes vanish: "m'appelle" = "mappelle". Used for exact matches, where a missing apostrophe
// is forgiven, and for looking a single word up.
export function normalize(s, lang = '') {
  return tidy(lower(s, lang).replace(APOS, ''));
}

// Apostrophes separate words: "m'appelle" = "m appelle", "dov'è" = "dov è". Used for every looser
// comparison, so an elided word can never fuse with its neighbour into what looks like one long word
// with a small slip in it ("dove" for "dov'è" has lost its verb; "t'appelle" is another pronoun).
export function words(s, lang = '') {
  return tidy(lower(s, lang).replace(APOS, ' '));
}

// Looser form used to detect "right word, missing accent".
export function fold(s, lang = '') {
  if (lang.startsWith('de')) {
    return s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  if (lang.startsWith('ru')) return s;
  return s.replace(/ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'ñ');
}

// Optimal string alignment distance (Levenshtein + adjacent transposition).
export function distance(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev2 = null, prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
    }
    prev2 = prev;
    prev = cur;
  }
  return prev[n];
}

// Subject pronouns the verb already expresses. A target that contains one may be answered without it
// ("¿Y tú quién eres?" → "¿Y quién eres?") — but only where it really is the subject of a verb that
// follows: at the head of its clause (after at most a linking word), with at least two more words after
// it. So "Marta y yo vamos", "¿Y tú, Luis?", "Yo tampoco" and "con noi" keep their pronoun.
const PRONOUNS = { es: ['yo', 'tú', 'nosotros', 'nosotras'], it: ['io', 'tu', 'noi'], pt: ['eu', 'nós', 'você'], ru: ['я', 'ты', 'мы', 'вы'] };
// Brazilians drop "você" before a verb even when only the verb is left ("Entende?", "Quer água?").
const SHORT_DROP = { pt: ['você'] };
const LINKS = { es: ['y', 'e', 'o', 'pero'], it: ['e', 'o', 'ma'], pt: ['e', 'ou', 'mas'], ru: ['и', 'а', 'но'] };

// The other direction: a subject pronoun the target leaves out but the learner added ("¿Tú quieres
// agua?" for "¿Quieres agua?") is right too — as long as it is the person the prompt asks about, so
// "yo vamos" for "we are going" is still wrong.
const ADDED = {
  es: { I: ['yo'], you: ['tú', 'usted'], we: ['nosotros', 'nosotras'] },
  it: { I: ['io'], you: ['tu', 'lei'], we: ['noi'] },
  pt: { I: ['eu'], you: ['você', 'tu'], we: ['nós'] },
  ru: { I: ['я'], you: ['ты', 'вы'], we: ['мы'] },
};
// Whether an added pronoun can be the subject here: of the register the prompt asks for (not usted for
// "(informal)"), not before "me gusta" (yo me gusta is wrong: a mí me gusta), and agreeing with the verb
// that follows it (not "usted tienes", "вы делаешь").
const FORMAL_YOU = { es: ['usted'], it: ['lei'], ru: ['вы'], pt: [] };
const INFORMAL_YOU = { es: ['tú'], it: ['tu'], ru: ['ты'], pt: ['tu'] };
const SKIP = {
  es: ['no', 'me', 'te', 'se', 'nos', 'os', 'lo', 'la', 'los', 'las', 'le', 'les', 'ya', 'también', 'tampoco', 'nunca', 'siempre', 'ahora', 'aquí', 'hoy', 'todavía', 'aún'],
  it: ['non', 'mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'ne', 'gli', 'già', 'anche', 'mai', 'sempre', 'ora', 'adesso', 'qui', 'oggi'],
  pt: ['não', 'me', 'te', 'se', 'nos', 'o', 'a', 'os', 'as', 'lhe', 'já', 'também', 'nunca', 'sempre', 'agora', 'aqui', 'hoje'],
  ru: ['не', 'уже', 'тоже', 'никогда', 'всегда', 'сейчас', 'здесь', 'сегодня', 'очень', 'меня', 'тебя', 'его', 'её', 'нас', 'вас', 'их', 'мне', 'тебе', 'ему', 'ей', 'нам', 'вам', 'им'],
};
const DATIVE_VERB = { es: /^(gust|encant|apetec|duel|interes|import|parec|qued|falt|molest|fascin|preocup|sobr)/, it: /^(piac|serv|manc|interess|sembr|dispiac)/ };
const DATIVE = { es: ['me', 'te', 'le', 'nos', 'os', 'les'], it: ['mi', 'ti', 'le', 'ci', 'vi', 'gli'] };
const AGREES = {
  es: { yo: (v) => !/(s|n)$/.test(v) || /^(soy|voy|doy|estoy)$/.test(v), 'tú': (v) => /(s|ste)$/.test(v), usted: (v) => !/(s|ste)$/.test(v), nosotros: (v) => /mos$/.test(v), nosotras: (v) => /mos$/.test(v) },
  it: { io: (v) => /([oò]|ei|ai|vo)$/.test(v), tu: (v) => /i$/.test(v), lei: (v) => /[aeè]$/.test(v), noi: (v) => /mo$/.test(v) },
  pt: { eu: (v) => /(o|ou|i|ei)$/.test(v), 'você': (v) => /([aeá]|ou|eu|iu)$/.test(v), 'nós': (v) => /mos$/.test(v), tu: (v) => /(s|ste)$/.test(v) },
  ru: { 'я': (v) => /(у|ю|л|ла|лся|лась)$/.test(v), 'ты': (v) => /(шь|шься|л|ла|лся|лась)$/.test(v), 'вы': (v) => /(те|тесь|ли|лись)$/.test(v), 'мы': (v) => /(м|мся|ли|лись)$/.test(v) },
};
function pronounFits(w, k, p, prompt, lang) {
  const id = lang.slice(0, 2);
  const informal = /\binformal\b/i.test(prompt), group = /\b(to a group|plural|you all)\b/i.test(prompt);
  const formal = /\bformal\b/i.test(prompt.replace(/\binformal\b/gi, ''));
  if (informal && (FORMAL_YOU[id] || []).includes(p) && !(id === 'ru' && group)) return false;
  if ((formal || group) && (INFORMAL_YOU[id] || []).includes(p)) return false;
  if (group && id === 'es' && p === 'usted') return false;
  let j = k + 1;
  if (['no', 'non', 'não', 'не'].includes(w[j])) j++;
  if (DATIVE[id] && DATIVE[id].includes(w[j]) && DATIVE_VERB[id].test(w[j + 1] || '')) return false;
  const skip = SKIP[id] || [];
  while (j < w.length && skip.includes(w[j])) j++;
  const verb = w[j];
  const agrees = AGREES[id]?.[p];
  return !verb || !agrees || agrees(verb);
}

function addedPronouns(prompt, lang) {
  const table = ADDED[lang.slice(0, 2)];
  if (!table || !prompt) return [];
  const p = String(prompt);
  return [
    ...(/\bI\b|\bI['’]/.test(p) ? table.I : []),
    ...(/\byour?\b/i.test(p) ? table.you : []),
    ...(/\bwe\b/i.test(p) ? table.we : []),
  ];
}

// Every way of leaving out one or more droppable pronouns, as word strings.
function pronounVariants(target, lang) {
  const id = lang.slice(0, 2);
  const set = PRONOUNS[id];
  if (!set) return [];
  const clauses = String(target).split(/[.?!…,;:—–]+/).map((c) => words(c, lang)).filter(Boolean).map((c) => c.split(' '));
  const spots = [];
  clauses.forEach((w, ci) => {
    const k = set.includes(w[0]) ? 0 : LINKS[id].includes(w[0]) && set.includes(w[1]) ? 1 : -1;
    const min = (SHORT_DROP[id] || []).includes(w[k]) ? 1 : 2;
    if (k >= 0 && w.length - k - 1 >= min && spots.length < 4) spots.push([ci, k]);
  });
  const out = [];
  for (let mask = 1; mask < 1 << spots.length; mask++) {
    const drop = new Set(spots.filter((_, i) => mask & (1 << i)).map(([ci, k]) => `${ci}:${k}`));
    out.push(clauses.map((w, ci) => w.filter((_, k) => !drop.has(`${ci}:${k}`)).join(' ')).join(' '));
  }
  return out;
}

// Everything but the base letters: used to spot "right letters, wrong marks" (n for ñ, c for ç).
const bare = (w) => w.normalize('NFD').replace(/[̀-ͯ]/g, '');
const marksMatter = (lang) => lang.startsWith('de') || lang.startsWith('ru'); // schon ≠ schön, и ≠ й

function commonSuffix(a, b) {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
}

const isVowel = (ch) => !!ch && /[aeiouyáéíóúàèìòùâêîôûäëïöüãõåæœаеиоуыэюя]/.test(ch);

// Keys that sit next to each other (QWERTY, with the QWERTZ position of z/y and the Spanish ñ).
const NEAR = (() => {
  const rows = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'];
  const near = new Set();
  const pair = (a, b) => { if (a && b) { near.add(a + b); near.add(b + a); } };
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    pair(ch, row[c + 1]);
    if (rows[r + 1]) { pair(ch, rows[r + 1][c - 1]); pair(ch, rows[r + 1][c]); }
  }));
  for (const ch of 'tugh') pair('z', ch);
  for (const ch of 'asx') pair('y', ch);
  return near;
})();

// Is typed word `a` one finger slip away from target word `b` — and a slip that cannot be grammar?
// Grammar lives in vowels and endings (habla/hablo, fahrt/fährt, puedo/pudo, sprecht/spricht, nehmen/
// nahmen) and in first letters (meine/seine/deine), so the rule is narrow on purpose:
//   · the first letter and the last two are right;
//   · a consonant too many or too few (posible/possible), a doubled letter (necesiito), or a vowel
//     too many or too few where it cannot make or break a diphthong (pelicla for pelicula, but not
//     pudo for puedo);
//   · a consonant replaced by a neighbouring key (trabaho for trabajo) — never a changed vowel;
//   · two letters swapped, unless both are vowels (schreiben/schrieben are both words).
function fingerSlip(a, b) {
  if (a === b || commonSuffix(a, b) < 2) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === 0) return false;
  if (a.length === b.length) {
    if (a.slice(i + 1) === b.slice(i + 1)) return !isVowel(a[i]) && !isVowel(b[i]) && NEAR.has(a[i] + b[i]);
    if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return !(isVowel(a[i]) && isVowel(a[i + 1]));
    return false;
  }
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  if (long.length - short.length !== 1 || long.slice(i + 1) !== short.slice(i)) return false;
  // A consonant, or any letter typed twice (necesiito), is a slip; a single vowel only where it has no
  // vowel next to it.
  if (!isVowel(long[i]) || long[i] === long[i - 1] || long[i] === long[i + 1]) return true;
  return !isVowel(long[i - 1]) && !isVowel(long[i + 1]);
}

// Spellings that sound the same, per language.
const SOUNDS = {
  es: (s) => s.replace(/(^|[^c])h/g, '$1').replace(/v/g, 'b').replace(/ll/g, 'y'),
};
// …but not where what was typed is another everyday word that sounds the same: "a pasado" for "ha
// pasado", "e estado" for "he estado", "echo" for "hecho", "ay" for "hay", "bienes" for "vienes" are a
// different word, not a spelling. (Rare words that happen to match, like "asta" in "asta luego", are
// still spelling.)
const OTHER_WORD = {
  es: new Set(['a', 'ha', 'e', 'he', 'as', 'has', 'an', 'han', 'emos', 'hemos', 'ay', 'hay', 'ahí', 'echo', 'hecho', 'echa', 'hecha', 'echas', 'hechas',
    'vienes', 'bienes', 'tuvo', 'tubo', 'vaca', 'baca', 'bello', 'vello', 'botar', 'votar', 'haya', 'halla', 'aya', 'cayó', 'calló', 'cayo', 'callo',
    'abría', 'habría', 'hora', 'ora', 'onda', 'honda']),
};

// Accent-insensitive view of a lexicon, built once per (set, language).
const foldedCache = new WeakMap();
function foldedLexicon(lexicon, lang) {
  let byLang = foldedCache.get(lexicon);
  if (!byLang) foldedCache.set(lexicon, (byLang = new Map()));
  const id = lang.slice(0, 2);
  if (!byLang.has(id)) byLang.set(id, new Set([...lexicon].map((w) => fold(w, lang))));
  return byLang.get(id);
}

// result: 'ok' | 'accent' (only diacritics differ) | 'typo' (one finger slip that cannot be grammar) |
//         'spelling' (sounds exactly right, spelled as heard: asta luego) | 'wrong'
// typos: false = no slip is forgiven (speech; literacy courses, where spelling is the skill).
// pronouns: false = the subject pronoun may not be left out (dictation: write what was said).
// The courses use "Dani" as the learner's name in sentences like "Me llamo Dani." Learners say their own
// name, so any name typed in that place is right: the target is also tried with each typed word that is
// not a word of the course standing in for "Dani".
export const STAND_IN = 'Dani';
// Given names and places a learner from Israel may say, also where the same letters are a word of the
// course (Tal, Bar, Or, Tom, Ana; Tel Aviv, España): a name or place, not a slip.
const GIVEN = new Set(['tal', 'bar', 'or', 'tom', 'dan', 'mia', 'ella', 'ana', 'anna', 'maya', 'noa', 'shira', 'yael', 'roni', 'eden', 'adam', 'hugo', 'marco',
  'rosa', 'paz', 'sol', 'luz', 'alma', 'dor', 'gal', 'lior', 'amit', 'omer', 'itay', 'ido', 'yoni', 'ben', 'lea', 'lia', 'dana', 'nir', 'ron', 'guy', 'liv',
  'lee', 'shai', 'chen', 'hen', 'neta', 'yuval', 'ariel', 'daniel', 'david', 'sara', 'sarah', 'rina', 'hila', 'ofir', 'matan', 'noam', 'tamar', 'michal',
  'avi', 'eli', 'yossi', 'moshe', 'rachel', 'leah', 'miriam', 'ruth', 'rut', 'ori', 'eyal', 'assaf', 'gil', 'yoav', 'ayala', 'inbar', 'keren', 'liat',
  'maor', 'nadav', 'oren', 'rotem', 'shani', 'stav', 'tali', 'tomer', 'uri', 'yarden', 'ziv', 'luis', 'marta', 'pedro', 'giulia', 'léa', 'lukas', 'dani']);
const PLACES = new Set(['israel', 'israël', 'israele', 'tel', 'aviv', 'tel-aviv', 'jerusalén', 'jerusalem', 'jérusalem', 'gerusalemme', 'jerusalém',
  'haifa', 'haïfa', 'ramat', 'gan', 'beer', 'sheva', 'eilat', 'netanya', 'herzliya', 'ashdod', 'holon', 'rehovot', 'raanana', 'modiin', 'nazareth', 'akko',
  'españa', 'spanien', 'espagne', 'spagna', 'espanha', 'madrid', 'barcelona', 'berlin', 'roma', 'rom', 'rome', 'brasil', 'brasilien', 'brésil', 'brasile',
  'francia', 'frankreich', 'france', 'frança', 'londres', 'london', 'londra', 'paris', 'parís', 'argentina', 'méxico', 'deutschland', 'alemania', 'italia', 'italien']);
// A word that may stand for a name or a place: one of those, or not a word of the course at all.
const nameish = (w, lexicon, lang) => {
  const n = normalize(w, lang);
  return GIVEN.has(n) || PLACES.has(n) || PLACES.has(w.toLowerCase()) || !(lexicon && lexicon.has(n));
};
function withOwnName(list, input, lang, lexicon) {
  const has = new RegExp(`\\b${STAND_IN}\\b`, 'i'); // no g flag: .test() must not keep state
  const re = new RegExp(`\\b${STAND_IN}\\b`, 'gi');
  if (!list.some((t) => has.test(t))) return list;
  // A name: not a word of the course, or a common given name (Tal, Bar, Or are words too), with an
  // apostrophe or hyphen inside if need be (Re'ut); a first name with a surname as well (Noa Cohen).
  const toks = String(input).split(/[\s.,!?¿¡;:]+/).filter(Boolean);
  const ok = (w) => w.length >= 2 && /^\p{L}+(['’-]\p{L}+)*$/u.test(w) && (GIVEN.has(normalize(w, lang)) || !(lexicon && lexicon.has(normalize(w, lang))));
  const names = [...new Set([...toks.filter(ok), ...toks.slice(1).map((w, i) => (ok(toks[i]) && ok(w) ? `${toks[i]} ${w}` : null)).filter(Boolean)])].slice(0, 6);
  // (shown as a name: "Me llamo Noa", whatever the case it was typed in)
  const cap = (n) => n[0].toLocaleUpperCase(lang || undefined) + n.slice(1);
  return [...list, ...list.flatMap((t) => (has.test(t) ? names.map((n) => t.replace(re, cap(n))) : []))];
}

// Answering a heard question about yourself: the names and places in the listed answers ("Soy de
// Israel.", "Se llama Luis.", "Vivo en Tel Aviv.") stand for the learner's own, as Dani does. Only these
// names and places are slots — not any capitalised word (every German noun has a capital). A slot may be
// filled by one to three words of the answer that are not words of the course (Haifa, Yoav, Ramat Gan),
// but not by a misspelling of the slot's own word (Isreal).
const SLOT_NAMES = new Set(['Dani', 'Israel', 'Israël', 'Israele', 'Tel', 'Aviv', 'Luis', 'Marta', 'Ana', 'Tom', 'Anna', 'Lukas',
  'Hugo', 'Léa', 'Giulia', 'Marco', 'Pedro', 'España', 'Madrid', 'Barcelona', 'Deutschland', 'Berlin', 'Paris', 'Roma', 'Brasil']);
// One edit apart (a letter changed, added or dropped).
function lev1(a, b) {
  if (a === b) return false;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
function near(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  if (Math.abs(a.length - b.length) > 2) return false;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length] <= 2;
}
function withSlots(list, input, lang, lexicon) {
  const typed = String(input).split(/[\s.,!?¿¡;:]+/).filter(Boolean);
  const answerWords = new Set(list.flatMap((t) => words(t, lang).split(' ')).filter((w) => w.length >= 3));
  const fits = (w) => w.length >= 2 && /^\p{L}+(['’-]\p{L}+)*$/u.test(w) && nameish(w, lexicon, lang);
  const known = (w) => GIVEN.has(normalize(w, lang)) || PLACES.has(normalize(w, lang)) || PLACES.has(w.toLowerCase());
  const runs = [];
  for (let i = 0; i < typed.length; i++) {
    for (let n = 1; n <= 3 && i + n <= typed.length; n++) {
      const run = typed.slice(i, i + n);
      if (!run.every(fits)) break;
      // (a misspelling of a word of these answers — "Soy de aqu" — is not a place of one's own)
      if (!run.every(known) && run.some((w) => [...answerWords].some((a) => near(normalize(w, lang), a)))) break;
      runs.push(run.map((w) => w[0].toLocaleUpperCase(lang || undefined) + w.slice(1)).join(' '));
    }
  }
  if (!runs.length) return list;
  const out = [];
  for (const t of list) {
    // The first run of capitals that is one of the listed names or places (not "Soy" after "No,"); it may
    // follow an elided "d'" (d'Israël). (no lookbehind: older Safari cannot parse it)
    const m = [...t.matchAll(/(^|\s|['’])(\p{Lu}[\p{L}'’-]*(?:\s+\p{Lu}[\p{L}'’-]*){0,2})/gu)]
      .find((x) => x[2].split(/\s+/).every((w) => SLOT_NAMES.has(w.replace(/[^\p{L}]/gu, ''))));
    if (!m) continue;
    const slot = m[2];
    for (const r of runs.slice(0, 6)) {
      if (near(r, slot)) continue;
      const head = t.slice(0, m.index) + m[1], tail = t.slice(m.index + m[0].length);
      out.push(head + r + tail);
      // French: "d'Israël" but "de Haïfa" (or "d'Haïfa") — both forms of the learner's place.
      if (/d['’]$/.test(head)) out.push(head.slice(0, -2) + 'de ' + r + tail);
    }
  }
  return out.length ? [...list, ...out] : list;
}

// prompt: the English meaning the learner answered, used to allow an added subject pronoun of that person.
// anyNumber: a number in an answer may be any number ("Tengo 34 años" answers "¿Cuántos años tienes?"
// as well as the course's "Tengo treinta años"): every number, in words or digits, counts as the same.
const numberSets = {};
const ARTICLE_ONE = { es: ['un', 'una'], it: ['un', 'una', 'uno'], fr: ['un', 'une'], de: ['ein', 'eine'], pt: ['um', 'uma'] };
function maskNumbers(s, lang) {
  const id = lang.slice(0, 2);
  // (not the articles that are also "one" — un, una, ein, une, um: "una café" must stay wrong)
  const article = ARTICLE_ONE[id] || [];
  const set = (numberSets[id] ||= new Set(Array.from({ length: 101 }, (_, n) => numberWords(n, lang)).flat()
    .flatMap((w) => normalize(w, lang).split(' ')).filter((w) => (w.length > 1 || /\d/.test(w)) && !article.includes(w))));
  const out = words(s, lang).split(' ').map((w) => (/^\d+$/.test(w) || set.has(w) ? '#' : w)).join(' ');
  // "treinta y cuatro", "vingt et un", "treinta y un" → one number
  const one = article.length ? `|${article.join('|')}` : '';
  const tail = new RegExp(`# (?:y|e|et|und|и|i) (?:#${one})(?= |$)`, 'g');
  return out.replace(tail, '#').replace(/#(?: (?:y|e|et|und|и|i))? #/g, '#').replace(/#(?: (?:y|e|et|und|и|i))? #/g, '#');
}

// ownName: the stand-in name (Dani) may be the learner's own — only in sentences about the learner, not
// in a conversation line where Dani is a character, and not in dictation, where it is what was said.
// hyphens: a hyphen inside a Russian word is spelling (кто-то, что-нибудь, по-русски), taught as a rule:
// typed without it ("кто то", "ктото") the word is wrong. Not for speech, where the recogniser spells.
export function checkTyped(input, targets, { lang = '', strict = false, lexicon = null, typos = true, pronouns = true, prompt = '', anyNumber = false, ownName = true, slots = false, hyphens = false } = {}) {
  // (names and places first: number masking lowercases the answers, and a slot is found by its capital)
  if (slots) targets = withSlots(targets.filter(Boolean), input, lang, lexicon);
  if (anyNumber) {
    input = maskNumbers(input, lang);
    targets = targets.filter(Boolean).map((t) => maskNumbers(t, lang));
  }
  const keepHyphens = hyphens && lang.startsWith('ru');
  if (keepHyphens) input = joinHyphens(input);
  const u = normalize(input, lang);
  const us = words(input, lang);
  // What was typed, and the same with one added subject pronoun of the prompt's person left out.
  const extra = pronouns ? addedPronouns(prompt, lang) : [];
  // (only where the pronoun can be the subject: see pronounFits)
  const typedForms = [us, ...extra.flatMap((p) => {
    const w = us.split(' ');
    return w.map((x, k) => (fold(x, lang) === fold(p, lang) && w.length > 2 && pronounFits(w, k, p, prompt, lang) ? w.filter((_, j) => j !== k).join(' ') : null)).filter(Boolean);
  })];
  const added = typedForms.slice(1);
  const shown = ownName ? withOwnName(targets.filter(Boolean), input, lang, lexicon) : targets.filter(Boolean);
  const list = keepHyphens ? shown.map(joinHyphens) : shown;
  const exactForms = list.map((t) => normalize(t, lang));
  const spaced = list.map((t) => words(t, lang));
  let best = 0, bestDist = Infinity;
  spaced.forEach((t, i) => {
    const d = distance(us, t);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  const out = (result, i = best) => ({ result, best: shown[i], input: u });
  if (!us) return out('wrong');

  const exact = spaced.findIndex((t, i) => t === us || exactForms[i] === u);
  if (exact >= 0) return out('ok', exact);

  // Each target with its acceptable shorter forms.
  const forms = list.map((t, i) => [spaced[i], ...(pronouns ? pronounVariants(t, lang) : [])]);
  // What was typed against the target with its own pronouns left out, or — with a pronoun added — against
  // the whole target: never both at once, which would turn "мы" into "ты".
  const optional = forms.findIndex((f, i) => f.includes(us) || added.includes(spaced[i]));
  if (optional >= 0) return out('ok', optional);

  const german = lang.startsWith('de'); // ae/oe/ue/ss are legitimate spellings, strict or not
  const typedFolded = typedForms.map((x) => fold(x, lang));
  // Accents compared with the apostrophes taken out too ("sil vous plait" for "s'il vous plaît"):
  // leaving out both is no worse than leaving out either.
  // Not where the elided word itself carries the accent (dov'è, c'è): there "dove" has lost the verb.
  const glueOk = list.map((t) => !/['’‘`´][^\x00-\x7F]/.test(t.normalize('NFC')));
  const fu = fold(u, lang);
  const folded = forms.findIndex((f, i) => f.some((t) => fold(t, lang) === typedFolded[0]) || typedFolded.slice(1).includes(fold(spaced[i], lang)) || (glueOk[i] && fold(exactForms[i], lang) === fu));
  if (folded >= 0) return out(german ? 'ok' : strict ? 'wrong' : 'accent', folded);

  const loose = !strict || german;
  const same = loose ? (a, b) => fold(a, lang) === fold(b, lang) : (a, b) => a === b;
  const known = (a) => !!lexicon && (lexicon.has(a) || (loose && foldedLexicon(lexicon, lang).has(fold(a, lang))));
  // Word by word, both with the apostrophes as word breaks and with them taken out.
  const pairs = [];
  for (let i = 0; i < forms.length; i++) {
    for (const form of forms[i]) pairs.push([i, form, us]);
    if (exactForms[i] !== spaced[i] && glueOk[i]) pairs.push([i, exactForms[i], u]);
  }
  for (const [i, form, typed] of pairs) {
    const uw = typed.split(' ');
    {
      const tw = form.split(' ');
      if (tw.length !== uw.length) continue;
      const diff = tw.map((w, k) => k).filter((k) => !same(tw[k], uw[k]));
      if (diff.length !== 1) continue;
      const a = uw[diff[0]], b = tw[diff[0]];
      // n for ñ and the like: the right word with a mark missing, not a typo.
      if (!marksMatter(lang) && bare(a) === bare(b)) return out(strict ? 'wrong' : 'accent', i);
      if (!typos) continue;
      // A slip counts as a typo only in a long enough word, when it is the kind of slip a finger makes
      // (see fingerSlip) and what was typed is not itself a word of the language.
      const fa = loose ? fold(a, lang) : a, fb = loose ? fold(b, lang) : b;
      // (b for v in Spanish sits next to it on the keyboard, but sounds the same: a spelling slip, below)
      const heard = SOUNDS[lang.slice(0, 2)];
      // (nor a gerund for a participle, "ocupando" for "ocupado": grammar, one letter apart)
      const gerund = /^(es|pt|it)/.test(lang) && [[fa, fb], [fb, fa]].some(([x, y]) => x.endsWith('ndo') && y === x.slice(0, -3) + 'do');
      if (fb.length >= 5 && fingerSlip(fa, fb) && !known(a) && !gerund && !(heard && heard(fa) === heard(fb))) return out('typo', i);
    }
  }
  // Spelled the way it sounds (Spanish: a silent h left out, b for v, y for ll): the learner knows the
  // phrase; only the spelling is off. Counted, with the spelling shown. Not with strict accents.
  const sounds = SOUNDS[lang.slice(0, 2)];
  if (sounds && !strict && typos) {
    const fus = fold(us, lang), su = sounds(fus);
    const other = OTHER_WORD[lang.slice(0, 2)] || new Set();
    // (each word that differs must not be another word: compared word by word)
    const heardRight = (t) => {
      const ft = fold(t, lang);
      if (sounds(ft) !== su) return false;
      const tw = ft.split(' '), uw = fus.split(' ');
      return tw.length !== uw.length || !uw.some((w, k) => w !== tw[k] && other.has(w));
    };
    const hit = forms.findIndex((f) => f.some(heardRight));
    if (hit >= 0) return out('spelling', hit);
  }
  return out('wrong');
}

// A hyphen between two letters becomes a non-breaking hyphen, which the comparison keeps as a letter.
const joinHyphens = (s) => String(s).replace(/(\p{L})[-‐‑](?=\p{L})/gu, '$1\u2011');

// Splits a line into the pieces that are compared one by one: words, and the halves of hyphenated or
// elided words ("Excusez-" + "moi,", "m'" + "appelle"). glue = no space before this piece.
function pieces(s) {
  const out = [];
  for (const chunk of String(s).trim().split(/\s+/).filter(Boolean)) {
    const parts = chunk.match(/[^'’‘`´\-–—]*['’‘`´\-–—]+|[^'’‘`´\-–—]+/g) || [chunk];
    parts.forEach((w, k) => out.push({ w, glue: k > 0 }));
  }
  return out;
}

// Letter-level comparison of one typed word with the word it should have been: which letters of each
// differ. Returns null when the two are too far apart to be "the same word, misspelled".
export function letterDiff(typed, target, lang = '', { strict = false } = {}) {
  const ch = (c) => {
    const n = normalize(c, lang);
    return strict && !lang.startsWith('de') ? n : fold(n, lang);
  };
  const a = [...String(typed)], b = [...String(target)];
  const ka = a.map(ch), kb = b.map(ch);
  const sa = ka.join(''), sb = kb.join('');
  if (!sa || !sb || distance(sa, sb) > Math.max(1, Math.floor(Math.max(sa.length, sb.length) / 3))) return null;
  const m = a.length, n = b.length;
  const L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) {
    L[i][j] = ka[i] && ka[i] === kb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  }
  const aOk = ka.map((k) => !k), bOk = kb.map((k) => !k); // punctuation is never "wrong"
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (ka[i] && ka[i] === kb[j]) { aOk[i] = bOk[j] = true; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  // Join neighbouring letters with the same state, so "рест[а]ран" renders as three spans, not eight.
  const runs = (chars, ok) => chars.reduce((out, c, k) => {
    const last = out[out.length - 1];
    if (last && last.ok === ok[k]) last.t += c; else out.push({ t: c, ok: ok[k] });
    return out;
  }, []);
  return { typed: runs(a, aOk), target: runs(b, bOk) };
}

// Word-level diff (longest common subsequence) for showing what was missed. A wrong word that is the
// right word misspelled also gets a letter-level comparison (letters), so the slip itself is shown.
// strict: accents count (so a missing accent is highlighted when it was the reason for "wrong").
export function diffWords(input, target, lang = '', { strict = false } = {}) {
  const key = strict && !lang.startsWith('de') ? (w) => normalize(w, lang) : (w) => fold(normalize(w, lang), lang);
  const shown = pieces(target), typed = pieces(input);
  const tw = shown.map((p) => key(p.w)), uw = typed.map((p) => key(p.w));
  const m = tw.length, n = uw.length;
  const L = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      L[i][j] = tw[i] && tw[i] === uw[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    }
  }
  const tOk = new Array(m).fill(false), uOk = new Array(n).fill(false);
  const anchors = [];
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (tw[i] && tw[i] === uw[j]) { tOk[i] = uOk[j] = true; anchors.push([i, j]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  // A piece that is only punctuation is never right or wrong.
  const out = {
    target: shown.map((p, k) => ({ ...p, ok: tOk[k] || !tw[k] })),
    input: typed.map((p, k) => ({ ...p, ok: uOk[k] || !uw[k] })),
    matched: L[0][0],
    total: tw.filter(Boolean).length,
  };
  // Between two matched words, the k-th wrong typed word stands for the k-th missed target word.
  anchors.push([m, n]);
  let pi = -1, pj = -1;
  for (const [ai, aj] of anchors) {
    const ts = out.target.slice(pi + 1, ai).filter((p) => !p.ok);
    const us = out.input.slice(pj + 1, aj).filter((p) => !p.ok);
    if (ts.length === us.length) {
      ts.forEach((t, k) => {
        const d = letterDiff(us[k].w, t.w, lang, { strict });
        if (d) { us[k].letters = d.typed; t.letters = d.target; t.typed = us[k].w; }
      });
    }
    pi = ai; pj = aj;
  }
  return out;
}

// A recogniser may write a spoken number as digits and a currency as a sign. Returns the transcript
// with them spelled out, in every plausible spelling (a few at most).
const CURRENCY = { es: ['euros', 'euro'], pt: ['euros', 'euro'], fr: ['euros', 'euro'], it: ['euro'], de: ['euro'], ru: ['евро'] };
// How a clock time is said: h:mm → the phrases people use, with the numbers still as digits.
const CLOCK = {
  es: (h, m, n) => (m === 0 ? [`${h}`, `${h} en punto`] : m === 15 ? [`${h} y cuarto`] : m === 30 ? [`${h} y media`]
    : m === 45 ? [`${n} menos cuarto`, `${h} y ${m}`] : [`${h} y ${m}`]),
  de: (h, m, n) => (m === 0 ? [`${h} Uhr`, `${h}`] : m === 30 ? [`halb ${n}`, `${h} Uhr ${m}`] : m === 15 ? [`Viertel nach ${h}`, `${h} Uhr ${m}`]
    : m === 45 ? [`Viertel vor ${n}`, `${h} Uhr ${m}`] : [`${h} Uhr ${m}`]),
  fr: (h, m, n) => { const hr = (x) => `${x} ${x === 1 ? 'heure' : 'heures'}`; return m === 0 ? [hr(h)] : m === 30 ? [`${hr(h)} et demie`, `${hr(h)} ${m}`]
    : m === 15 ? [`${hr(h)} et quart`, `${hr(h)} ${m}`] : m === 45 ? [`${hr(n)} moins le quart`, `${hr(h)} ${m}`] : [`${hr(h)} ${m}`]; },
  it: (h, m, n) => (m === 0 ? [`${h}`] : m === 30 ? [`${h} e mezza`, `${h} e ${m}`] : m === 15 ? [`${h} e un quarto`, `${h} e ${m}`]
    : m === 45 ? [`${n} meno un quarto`, `${h} e ${m}`] : [`${h} e ${m}`]),
  pt: (h, m) => (m === 0 ? [`${h} horas`, `${h}`] : m === 30 ? [`${h} e meia`, `${h} e ${m}`] : [`${h} e ${m}`]),
};
// The texts a transcript may stand for once times, prices with cents and R$ are said as words.
function readings(said, id) {
  let out = [said];
  const each = (re, fn) => {
    out = out.flatMap((t) => { const m = re.exec(t); return m ? fn(m).map((x) => t.slice(0, m.index) + x + t.slice(m.index + m[0].length)) : [t]; });
  };
  const clock = CLOCK[id];
  if (clock) {
    each(/\b(\d{1,2})[:.](\d{2})\b(\s*(?:h|Uhr)\b)?/, (m) => {
      const h = Number(m[1]), min = Number(m[2]);
      // "3.50" may also be a price: keep the digits as another reading.
      return h <= 24 && min < 60 ? [...clock(h, min, h === 12 ? 1 : (h % 24) + 1), m[0]] : [m[0]];
    });
  }
  const cur = (CURRENCY[id] || ['euros'])[0];
  each(/\b(\d+)[.,](\d{2})\s*(€|euros?\b|Euro\b)?/i, (m) => {
    const a = m[1], b = m[2].replace(/^0/, '');
    const forms = [`${a} ${cur} ${b}`, `${a} ${b}`];
    if (id === 'es') forms.push(`${a} con ${b}`, `${a} ${cur} con ${b}`);
    if (id === 'it' || id === 'pt') forms.push(`${a} ${cur} e ${b}`);
    return forms;
  });
  if (id === 'pt') each(/R\$\s*(\d+)/, (m) => [`${m[1]} ${m[1] === '1' ? 'real' : 'reais'}`]);
  return out;
}
function spelledOut(said, lang) {
  if (!/[\d€]/.test(said)) return [said];
  const id = lang.slice(0, 2);
  const all = [said];
  for (const reading of readings(String(said), id)) {
    let text = reading.replace(/€/g, ' € ');
    if (id === 'fr') text = text.replace(/(\d+)\s*h\b/g, (m, n) => `${n} ${n === '1' ? 'heure' : 'heures'}`);
    let variants = [[]];
    for (const tok of text.split(/\s+/).filter(Boolean)) {
      const digits = /^(\d{1,4})[.,;:!?]*$/.exec(tok);
      const options = tok === '€' ? CURRENCY[id] || [tok] : digits ? numberWords(Number(digits[1]), lang) : [tok];
      const use = options.length ? options : [tok];
      variants = variants.flatMap((v) => use.map((o) => [...v, o])).slice(0, 24);
    }
    all.push(...variants.map((v) => v.join(' ')));
  }
  return [...new Set(all)].slice(0, 64);
}

// Speech recognisers return real words without reliable accents or punctuation, so a spoken answer
// passes when every word matches once accents are ignored — and not otherwise: "mi padre" is not
// "mi madre". The learner can still overrule a recogniser that misheard.
export function checkSpoken(transcripts, targets, lang = '', lexicon = null, { pronouns = true, prompt = '', anyNumber = false, ownName = true, slots = false } = {}) {
  for (const said of transcripts) {
    for (const text of spelledOut(said, lang)) {
      const r = checkTyped(text, targets, { lang, lexicon, typos: false, pronouns, prompt, anyNumber, ownName, slots });
      if (r.result === 'ok' || r.result === 'accent') return { ok: true, heard: said };
    }
  }
  return { ok: false, heard: transcripts[0] || '' };
}

// ── Answering a heard question ───────────────────────────────────────────────
// People put a yes or no in front of an answer and "and you?" or "thanks" after it. Every listed answer
// is also right with those around it ("Sí, tengo tiempo.", "Bien, gracias, ¿y tú?").
const YES_NO = {
  es: ['sí', 'no'], fr: ['oui', 'non', 'si'], de: ['ja', 'nein', 'doch'], it: ['sì', 'no'], pt: ['sim', 'não'], ru: ['да', 'нет'],
};
const BACK = {
  es: ['y tú', 'gracias', 'gracias y tú'], fr: ['et toi', 'et vous', 'merci', 'merci et toi', 'merci et vous'],
  de: ['und du', 'und dir', 'danke', 'danke und dir', 'danke und du'], it: ['e tu', 'grazie', 'grazie e tu'],
  pt: ['e você', 'obrigado', 'obrigada', 'obrigado e você', 'obrigada e você'], ru: ['а ты', 'спасибо', 'спасибо а ты'],
};
// A "yes" does not go before a negated answer ("Sí, no tengo hambre"), a "no" not before agreement
// ("No, claro"), and neither before an answer that already starts with one ("No, sí, por favor").
const NEGATED = {
  es: /(^|\s)(no|nunca|nada|tampoco)(?!\p{L})/u, it: /(^|\s)(no|non|mai|niente)(?!\p{L})/u, pt: /(^|\s)(não|nunca|nada)(?!\p{L})/u,
  ru: /(^|\s)(не|нет|никогда|ничего)(?!\p{L})/u, de: /(^|\s)(nicht|kein\p{L}*|nein|nie|nichts)(?!\p{L})/u, fr: /(^|\s)((ne|pas|non|jamais|rien)(?!\p{L})|n['’])/u,
};
const AGREEING = {
  es: ['claro', 'vale', 'por supuesto', 'perfecto', 'genial', 'bueno', 'de acuerdo'], fr: ['bien sûr', 'd’accord', "d'accord", 'volontiers', 'avec plaisir'],
  de: ['klar', 'gern', 'gerne', 'natürlich', 'okay', 'genau'], it: ['certo', 'volentieri', 'va bene', 'perfetto', 'certamente'],
  pt: ['claro', 'com certeza', 'perfeito', 'beleza'], ru: ['конечно', 'хорошо', 'давай', 'ладно', 'с удовольствием'],
};
export function answerForms(answers, lang = '') {
  const id = lang.slice(0, 2);
  const yesNo = YES_NO[id] || [], tail = BACK[id] || [];
  const out = new Set();
  for (const a of answers) {
    const core = a.replace(/[.!?¡¿…]+\s*$/u, '').replace(/^[¡¿]/u, '');
    out.add(a);
    const plain = core.toLocaleLowerCase();
    const first = core.split(/\s+/)[0].replace(/[^\p{L}]/gu, '');
    // (an answer that is a yes or a no, "No." or "Sí, por favor", already has its lead; "No tengo hambre" does not)
    const opens = yesNo.includes(first.toLocaleLowerCase()) && (!/\s/.test(core.trim()) || /^\p{L}+\s*,/u.test(core));
    const yes = yesNo.filter((y, i) => i === 0 || y === 'si' || y === 'doch'), no = yesNo.filter((y) => !yes.includes(y));
    const agreeing = (AGREEING[id] || []).some((w) => plain === w || plain.startsWith(`${w} `) || plain.startsWith(`${w},`));
    const leads = opens ? [] : NEGATED[id]?.test(plain) ? no : agreeing ? yes : yesNo;
    // (after "No," the answer's first word is no longer capitalised — unless it is a name)
    const low = SLOT_NAMES.has(first) ? core : core[0].toLocaleLowerCase() + core.slice(1);
    for (const y of leads) out.add(`${y}, ${low}`);
    for (const b of tail) {
      out.add(`${core}, ${b}`);
      for (const y of leads) out.add(`${y}, ${low}, ${b}`);
    }
  }
  return [...out];
}

// Is every word of what was said or typed a real word of the language (the course's words and the forms
// it knows)? Then the recogniser did not mishear and the answer is the learner's own: it cannot be
// checked automatically, so the learner compares it with the listed answers instead of being marked wrong.
export function allKnown(text, lexicon, lang = '') {
  if (!lexicon || !String(text).trim()) return false;
  // A name or a place of the learner's own (Haifa, Yoav) is not a word of the course: one such word is
  // fine among at least two real ones.
  // (but not a misspelling: an unknown word one letter from a word of the course, "aqu" for "aquí")
  const slip = (w) => !GIVEN.has(w) && !PLACES.has(w) && w.length >= 3 && [...foldedLexicon(lexicon, lang)].some((x) => Math.abs(x.length - w.length) <= 1 && lev1(fold(w, lang), x));
  return spelledOut(String(text), lang).some((s) => {
    const list = words(s, lang).split(' ').filter(Boolean);
    const unknown = list.filter((w) => !(lexicon.has(w) || lexicon.has(fold(w, lang))));
    return list.length > 0 && (unknown.length === 0 || (unknown.length === 1 && list.length >= 3 && !slip(unknown[0])));
  });
}

// The words that fill a gap: the gap word itself; the whole word when the gap is half of an elided or
// hyphenated one (Je m'____ → m'appelle); and the word at that place in an accepted alternative that is
// the same sentence except there (Estoy ocupado / Estoy ocupada) — never from a reworded alternative,
// whose word at that place fits nothing ("Ich bin hungrig" gives no "bin" for "Ich ____ Hunger").
export function gapAnswers(item, gap, lang = '') {
  const n = (w) => normalize(w, lang);
  const strip = (w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const g = n(gap);
  const tw = item.t.split(/\s+/).map(strip);
  const whole = tw.find((w) => /['’-]/.test(w) && w.split(/['’-]/).some((part) => n(part) === g));
  const k = tw.findIndex((w) => n(w) === g);
  const same = k < 0 ? [] : (item.alt || []).map((a) => a.split(/\s+/).map(strip))
    .filter((aw) => aw.length === tw.length && aw.every((w, i) => i === k || n(w) === n(tw[i]))).map((aw) => aw[k]);
  return [gap, whole, ...same].filter(Boolean);
}

// A heard question answered with a listed answer that has one or two words wrong only in their ending
// or article ("Quiero una café", "Tengo dos hijo", "Ich heißt Noa"), or with the question itself said
// back: wrong, compared with that answer — not an answer of the learner's own to grade themselves.
// A change of gender (cansado / cansada) is not a near miss: it can be right for the speaker.
export function nearMiss(input, targets, lang = '', { question = '', anyNumber = true } = {}) {
  const norm = (s) => (anyNumber ? maskNumbers(s, lang) : words(s, lang));
  const u = norm(input).split(' ').filter(Boolean);
  if (!u.length) return null;
  const q = norm(question).split(' ').filter(Boolean);
  if (q.length && (u.join(' ') === q.join(' ') || u.join(' ') === q.slice(1).join(' '))) return targets[0] || null;
  // A yes or no put before a listed answer it contradicts ("Sí, no tengo hambre", "No, sí, por favor"):
  // the answer without it is listed, with it is not — wrong, compared with that answer.
  if (u.length > 1 && (YES_NO[lang.slice(0, 2)] || []).includes(u[0])) {
    const rest = u.slice(1).join(' ');
    const t = targets.find((x) => norm(x) === rest);
    if (t) return t;
  }
  const f = (w) => fold(w, lang);
  const genderSwap = (a, b) => [[a, b], [b, a]].some(([x, y]) => (x.length >= 3 && /o$/.test(x) && y === x.slice(0, -1) + 'a')
    || (/os$/.test(x) && y === x.slice(0, -2) + 'as') || (lang.startsWith('fr') && x.length >= 3 && y === x + 'e'));
  const stem = (a, b) => {
    let p = 0;
    while (p < a.length && p < b.length && a[p] === b[p]) p++;
    return p >= 3 || (p >= 2 && Math.max(a.length, b.length) <= 4);
  };
  for (const t of targets) {
    const w = norm(t).split(' ').filter(Boolean);
    if (w.length !== u.length) continue;
    // (a listed name or place is the learner's own to fill: not a difference)
    const slot = (x) => SLOT_NAMES.has(x.charAt(0).toUpperCase() + x.slice(1));
    const diff = w.map((x, k) => k).filter((k) => f(w[k]) !== f(u[k]) && !slot(w[k]));
    if (!diff.length || diff.length > 2) continue;
    if (diff.every((k) => stem(f(u[k]), f(w[k])) && !genderSwap(f(u[k]), f(w[k])))) return t;
  }
  return null;
}
