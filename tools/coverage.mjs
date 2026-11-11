// How much language a course holds, unit by unit, and whether a text is readable where it is placed.
//
//   node tools/validate.mjs <course> --coverage      the report (this module does the work)
//
// Known after unit U (in teaching order): the words of every item target, alternative and homophone of the
// units up to and including U, and the words of the conversations of the units before U (heard and read
// already) — the same rule as tools/known.mjs. Numbers and names count as known. A graded library text
// also counts the library texts placed before it.
//
// The report compares that with what people say, from a subtitle frequency list (tools/freq/<id>.txt, see
// its README): the share of the 1,000 and 2,000 most frequent word forms known, and running-text coverage —
// the share of all the words heard in subtitles that are known forms. Lemmas are estimated by folding
// endings with a small table per language (judgement: crude, good enough for trends, not for claims).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { words } from '../js/grade.js';
import { numberWords } from '../js/numbers.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// ── Known words ──────────────────────────────────────────────────────────────
const tokens = (s, lang) => words(s, lang).split(' ').filter(Boolean);

// Number words count as known (they are drilled apart from the units). Italian drops the last vowel of a
// tens word before a vowel (trent'anni, quarant'anni, cinquant'euro): those count too.
const numbersCache = {};
function numberSet(lang) {
  const id = lang.slice(0, 2);
  if (numbersCache[id]) return numbersCache[id];
  const set = new Set(Array.from({ length: 101 }, (_, n) => numberWords(n, lang)).flat().flatMap((w) => tokens(w, lang)));
  if (id === 'it') for (let n = 20; n <= 90; n += 10) for (const w of numberWords(n, lang)) set.add(w.slice(0, -1));
  return (numbersCache[id] = set);
}

// The word forms a learner knows after the unit at `index`: taught items up to and including it,
// conversations before it (or up to and including it, with stories: 'through'), and library texts placed
// before it (or those listed, for a text checked against the texts before it).
export function knownAfter(course, index, { stories = 'before', library = [] } = {}) {
  const known = new Set();
  const add = (s) => tokens(s, course.lang).forEach((w) => known.add(w));
  for (const u of course.units) {
    if (u.index > index) break;
    for (const it of u.items) if (it.k !== 'l') [it.t, ...it.alt, ...it.hom].forEach(add);
    const heard = stories === 'through' ? u.index <= index : stories === 'before' ? u.index < index : false;
    if (heard && u.story) u.story.lines.forEach((l) => add(l.t));
  }
  for (const text of library) text.lines.forEach((l) => add(l.t));
  return known;
}

// Every speaker of every conversation and text: names, not words to learn.
function speakers(course) {
  const out = new Set();
  for (const u of course.units) for (const l of u.story?.lines || []) if (l.who) tokens(l.who, course.lang).forEach((w) => out.add(w));
  for (const t of course.library || []) for (const l of t.lines || []) if (l.who) tokens(l.who, course.lang).forEach((w) => out.add(w));
  return out;
}

// The words of a text a learner would not know: not known, not a number, not a name. A capital after the
// first word of a sentence marks a name — except in German, where every noun has one: there a capitalised
// word is a name only when the subtitle list does not have it as a common word.
export function unknownIn(text, known, course, { names = speakers(course), freq = null } = {}) {
  const nums = numberSet(course.lang), common = freq ? new Set(freq.rows.map((r) => r.w)) : null;
  const out = [];
  let total = 0;
  for (const { w, name } of wordsOf(text, course.lang, common)) {
    total++;
    if (known.has(w) || /^\d/.test(w) || nums.has(w) || names.has(w) || name) continue;
    out.push(w);
  }
  return { unknown: out, total, pct: total ? (100 * (total - out.length)) / total : 100 };
}

// The words of a text, each with whether it is written as a name: capitalised after the first word of its
// sentence — in German only when the subtitle list (common) does not have it, since nouns are capitalised.
function wordsOf(text, lang, common = null) {
  const german = lang.startsWith('de'), out = [];
  for (const sentence of String(text).split(/(?<=[.!?…])\s+/)) {
    sentence.split(/\s+/).filter(Boolean).forEach((tok, i) => {
      const cap = i > 0 && /^\p{Lu}/u.test(tok.replace(/^[^\p{L}]+/u, ''));
      for (const w of tokens(tok, lang)) out.push({ w, name: cap && (!german || (!!common && !common.has(w))) });
    });
  }
  return out;
}

// ── Library checks ───────────────────────────────────────────────────────────
// Each text must be readable where it is placed: at least 95% known words for listening, 98% for a
// reading text (Russian), with the texts placed before it counted as read. A Russian level-1 text uses only
// letters taught by its unit.
export const LISTEN_MIN = 95, READ_MIN = 98;
export function lettersAfter(course, index) {
  const out = new Set();
  for (const u of course.units) {
    if (u.index > index) break;
    for (const it of u.items) if (it.k === 'l') [...it.t.toLowerCase()].filter((ch) => /\p{L}/u.test(ch)).forEach((ch) => out.add(ch));
  }
  return out;
}
export function checkLibrary(course, { freq = loadFreq(course.id) } = {}) {
  const errs = [];
  const at = (id) => course.unitById[id]?.index ?? -1;
  const texts = (course.library || []).filter((t) => course.unitById[t.after]);
  texts.forEach((text, k) => {
    const index = at(text.after);
    const before = texts.filter((o, j) => at(o.after) < index || (at(o.after) === index && j < k));
    const known = knownAfter(course, index, { library: before });
    const r = unknownIn(text.lines.map((l) => l.t).join(' '), known, course, { freq });
    const min = course.script ? READ_MIN : LISTEN_MIN;
    if (r.pct < min) errs.push(`library ${text.id}: ${r.pct.toFixed(1)}% known at ${text.after} (needs ${min}%); unknown: ${[...new Set(r.unknown)].join(', ')}`);
    if (course.script && text.level === 1) {
      const letters = lettersAfter(course, index);
      const extra = [...new Set([...text.lines.map((l) => l.t).join(' ').toLowerCase().replace(/́/g, '')].filter((ch) => /\p{L}/u.test(ch) && !letters.has(ch)))];
      if (extra.length) errs.push(`library ${text.id}: level 1 uses letters not taught by ${text.after}: ${extra.join(' ')}`);
    }
  });
  return errs;
}

// Words lane: every word of a frame other than the blank is known at the word's unit.
export function checkWords(course) {
  const errs = [];
  for (const w of course.words || []) {
    const u = course.unitById[w.after];
    if (!u || typeof w.frame !== 'string') continue;
    const r = unknownIn(w.frame.replace('___', ' '), knownAfter(course, u.index, { stories: 'through' }), course);
    if (r.unknown.length) errs.push(`words ${w.key}: frame words not known at ${w.after}: ${[...new Set(r.unknown)].join(', ')}`);
  }
  return errs;
}

// Drills: the sentence to change uses known words only; what it becomes may hold the changed words
// (warnings, not errors: the drill teaches the new form).
export function checkDrills(course) {
  const errs = [], warns = [];
  for (const u of course.units) {
    const known = knownAfter(course, u.index, { stories: 'through' });
    for (const d of u.drills || []) {
      if (typeof d.from !== 'string' || typeof d.to !== 'string') continue;
      const from = unknownIn(d.from, known, course);
      if (from.unknown.length) errs.push(`${u.id} drill ${d.id}: "from" words not known: ${[...new Set(from.unknown)].join(', ')}`);
      const fromWords = new Set(tokens(d.from, course.lang));
      const to = unknownIn(d.to, known, course).unknown.filter((w) => !fromWords.has(w));
      if (to.length) warns.push(`${u.id} drill ${d.id}: "to" holds words not taught yet: ${[...new Set(to)].join(', ')}`);
    }
  }
  return { errs, warns };
}

// ── Lemmas (estimated) ───────────────────────────────────────────────────────
// Endings folded per language, longest first, keeping a stem of at least three letters. It merges quiero /
// quieres / quiere but not quiero / queremos, and the odd unrelated pair: a trend measure only.
const SUFFIXES = {
  es: ['aciones', 'iéndose', 'ándose', 'amente', 'ación', 'ábamos', 'íamos', 'asteis', 'isteis', 'aron', 'ieron', 'iendo', 'yendo', 'ando', 'mente',
    'aban', 'ados', 'adas', 'idos', 'idas', 'amos', 'emos', 'imos', 'aste', 'iste', 'aba', 'ían', 'ado', 'ada', 'ido', 'ida', 'ía', 'ar', 'er', 'ir',
    'as', 'es', 'os', 'an', 'en', 'é', 'ó', 'í', 'a', 'e', 'o', 's'],
  pt: ['ávamos', 'íamos', 'aram', 'eram', 'iram', 'ando', 'endo', 'indo', 'ados', 'adas', 'idos', 'idas', 'amos', 'emos', 'imos', 'ões', 'ado', 'ada',
    'ido', 'ida', 'ava', 'ia', 'ão', 'ar', 'er', 'ir', 'am', 'em', 'as', 'es', 'os', 'ou', 'eu', 'iu', 'a', 'e', 'o', 's'],
  it: ['iamo', 'ando', 'endo', 'ammo', 'emmo', 'immo', 'are', 'ere', 'ire', 'ate', 'ete', 'ite', 'ano', 'ono', 'ato', 'ata', 'ati', 'uto', 'uta', 'iti',
    'ito', 'ita', 'avo', 'evo', 'ivo', 'ò', 'à', 'ì', 'a', 'e', 'i', 'o'],
  fr: ['issons', 'issez', 'issent', 'aient', 'erons', 'erez', 'eront', 'ions', 'iez', 'ais', 'ait', 'ant', 'ent', 'ons', 'ées', 'és', 'ée', 'ez',
    'er', 'ir', 're', 'es', 'é', 'e', 's', 'x', 't'],
  de: ['ungen', 'heiten', 'keiten', 'lichen', 'ung', 'heit', 'keit', 'lich', 'isch', 'test', 'ten', 'ern', 'est', 'en', 'er', 'es', 'em', 'st', 'te',
    'e', 'n', 's', 't'],
  ru: ['ться', 'тся', 'ами', 'ями', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ешь', 'ишь', 'ете', 'ите', 'ешься', 'ют', 'ят', 'ут', 'ат', 'ет', 'ит',
    'ем', 'им', 'ой', 'ей', 'ий', 'ый', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ам', 'ям', 'ах', 'ях', 'ом', 'ов', 'ев', 'ть', 'сь', 'ся', 'ла', 'ло',
    'ли', 'л', 'а', 'я', 'о', 'е', 'у', 'ю', 'ы', 'и', 'ь', 'й'],
};
// The most frequent irregular verbs and the articles, whose forms no ending table can fold (soy / eres / es,
// bin / ist / sind, der / die / das). Each line: lemma, then its forms.
const IRREGULAR = {
  es: `ser soy eres es somos sois son era eras éramos eran fui fuiste fue fuimos fueron sea seas sean sido siendo
    estar estoy estás está estamos estáis están estaba estaban estuve estuvo esté estés
    ir voy vas va vamos vais van iba ibas íbamos iban vaya vayas vayamos ido yendo
    tener tengo tienes tiene tenemos tienen tenía tuve tuvo tenga tengas tenido
    haber he has ha hemos han había hay haya habido
    hacer hago haces hace hacemos hacen hacía hice hizo hecho haga hagas haz
    poder puedo puedes puede podemos pueden podía pude pudo pueda podido
    querer quiero quieres quiere queremos quieren quería quise quiso quiera
    decir digo dices dice decimos dicen dije dijo dicho diga dime
    venir vengo vienes viene venimos vienen vine vino venga ven
    saber sé sabes sabe sabemos saben sabía supe supo sepa
    el el la los las lo
    un un una unos unas uno`,
  pt: `ser sou és é somos são era eras éramos eram fui foi fomos foram seja sido
    estar estou estás está estamos estão estava estavam estive esteve esteja tô tá
    ir vou vais vai vamos vão ia íamos iam
    ter tenho tens tem temos têm tinha tive teve tenha tido
    fazer faço fazes faz fazemos fazem fazia fiz fez feito faça
    poder posso podes pode podemos podem podia pude pôde possa
    querer quero queres quer queremos querem queria quis
    o o a os as
    um um uma uns umas`,
  it: `essere sono sei è siamo siete era eri eravamo erano fui fu stato stata stati sia
    avere ho hai ha abbiamo avete hanno aveva avevo ebbi ebbe avuto abbia
    andare vado vai va andiamo andate vanno andava andato andata vada
    fare faccio fai fa facciamo fate fanno faceva fatto fatta faccia
    potere posso puoi può possiamo potete possono poteva potuto possa
    volere voglio vuoi vuole vogliamo volete vogliono voleva voluto voglia
    stare sto stai sta stiamo state stanno stava stato
    il il lo la i gli le l
    un un uno una`,
  fr: `être suis es est sommes êtes sont étais était étions étiez étaient été sois soit soyez
    avoir ai as a avons avez ont avais avait avions aviez avaient eu aie ait ayez
    aller vais vas va allons allez vont allais allait allé allée aille
    faire fais fait faisons faites font faisais faisait
    pouvoir peux peut pouvons pouvez peuvent pouvais pouvait pu puisse
    vouloir veux veut voulons voulez veulent voulais voulait voulu veuille
    le le la les l
    un un une des`,
  de: `sein bin bist ist sind seid war warst waren wart gewesen sei
    haben habe hab hast hat habt hatte hattest hatten gehabt hätte
    werden werde wirst wird werdet wurde wurden geworden würde würdest würden
    können kann kannst könnt konnte konnten könnte
    müssen muss musst müsst musste mussten müsste
    wollen will willst wollt wollte wollten
    der der die das den dem des
    ein ein eine einen einem einer eines`,
  ru: `быть был была было были буду будешь будет будем будете будут есть
    я я меня мне мной
    ты ты тебя тебе тобой
    он он его ему им нём она её ей ею ней
    мы мы нас нам нами
    вы вы вас вам вами
    они они их им ими них`,
};
const IRREGULAR_MAP = Object.fromEntries(Object.entries(IRREGULAR).map(([id, text]) => [id, new Map(text.trim().split(/\n\s*/).flatMap((line) => {
  const [head, ...forms] = line.trim().split(/\s+/);
  return forms.map((f) => [f, head]);
}))]));

export function lemma(form, lang) {
  const id = lang.slice(0, 2);
  const irregular = IRREGULAR_MAP[id]?.get(form);
  if (irregular) return `${irregular}*`;
  let w = form;
  // (German participles: gemacht → mach)
  if (id === 'de' && /^ge\p{L}{4,}t$/u.test(w)) w = w.slice(2);
  for (const s of SUFFIXES[id] || []) if (w.length - s.length >= 3 && w.endsWith(s)) return w.slice(0, -s.length);
  return w;
}

// ── Frequency lists ──────────────────────────────────────────────────────────
// tools/freq/<id>.txt: "form count" lines, the first 5,000 forms, and a "# tokens N" header giving the
// occurrences of the first 20,000 (the denominator for running-text coverage). null when the file is missing.
export function loadFreq(id, dir = path.join(HERE, 'freq')) {
  const file = path.join(dir, `${id}.txt`);
  if (!fs.existsSync(file)) return null;
  const rows = [];
  let total = 0;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const t = /^#\s*tokens\s+(\d+)/.exec(line);
    if (t) total = Number(t[1]);
    if (!line.trim() || line.startsWith('#')) continue;
    const [w, n] = line.trim().split(/\s+/);
    rows.push({ w: w.toLowerCase(), n: Number(n) });
  }
  return { rows, total: total || rows.reduce((a, r) => a + r.n, 0) };
}

// ── The report ───────────────────────────────────────────────────────────────
// Per unit (teaching order), cumulative: forms taught, new forms, estimated lemmas, share of the top 1,000
// and 2,000 subtitle forms known, running-text coverage, conversation words; and the frequent forms missing.
export function report(course, { freq = loadFreq(course.id), missing = 300 } = {}) {
  const lang = course.lang, names = speakers(course), nums = numberSet(lang);
  // (a subtitle form is known when each of its pieces is: c'est → c + est)
  const covered = (known, w) => tokens(w, lang).every((p) => known.has(p) || nums.has(p));
  const taughtOf = (u) => u.items.filter((it) => it.k !== 'l').flatMap((it) => [it.t, ...it.alt, ...it.hom]).flatMap((s) => tokens(s, lang));
  // (the item targets alone, without alternatives, homophones, numbers and names: how course sizes are
  // given elsewhere — lemmas of the target sentences — so the two can be compared)
  const common = freq ? new Set(freq.rows.map((r) => r.w)) : null;
  const targetsOf = (u) => u.items.filter((it) => it.k !== 'l').flatMap((it) => wordsOf(it.t, lang, common))
    .filter(({ w, name }) => !name && !names.has(w) && !/\d/.test(w)).map(({ w }) => w);
  const taught = new Set(), targets = new Set();
  const rows = [];
  let storyTotal = 0;
  for (const u of course.units) {
    const before = taught.size;
    for (const w of taughtOf(u)) if (!names.has(w) && !/^\d/.test(w)) taught.add(w);
    for (const w of targetsOf(u)) targets.add(w);
    const known = knownAfter(course, u.index, { stories: 'through' });
    const storyWords = u.story ? u.story.lines.reduce((n, l) => n + tokens(l.t, lang).length, 0) : 0;
    storyTotal += storyWords;
    const row = { unit: u.id, newForms: taught.size - before, forms: taught.size, lemmas: new Set([...taught].map((w) => lemma(w, lang))).size,
      targetLemmas: new Set([...targets].map((w) => lemma(w, lang))).size, storyWords, storyTotal };
    if (freq) {
      const share = (n) => (100 * freq.rows.slice(0, n).filter((r) => covered(known, r.w)).length) / Math.min(n, freq.rows.length);
      row.top1k = share(1000);
      row.top2k = share(2000);
      row.text = (100 * freq.rows.filter((r) => covered(known, r.w)).reduce((a, r) => a + r.n, 0)) / freq.total;
    }
    rows.push(row);
  }
  const last = course.units.length ? knownAfter(course, course.units[course.units.length - 1].index, { stories: 'through' }) : new Set();
  const gaps = freq ? freq.rows.filter((r) => !covered(last, r.w)).slice(0, missing).map((r) => r.w) : [];
  return { rows, gaps, freq: !!freq };
}

const pad = (x, n) => String(x).padStart(n);
const pct = (x) => (x === undefined ? '    —' : `${x.toFixed(1)}%`.padStart(6));
export function printReport(course, out = console.log) {
  const r = report(course);
  out(`${course.id} — word forms known after each unit (items with their alternatives; conversations count once heard)`);
  out('unit   new  forms  lemmas~   top1k   top2k    text   conversation words (unit / so far)');
  for (const x of r.rows) {
    out(`${x.unit.padEnd(5)} ${pad(x.newForms, 4)} ${pad(x.forms, 6)} ${pad(x.lemmas, 8)}  ${pct(x.top1k)}  ${pct(x.top2k)}  ${pct(x.text)}   ${pad(x.storyWords, 5)} / ${x.storyTotal}`);
  }
  const end = r.rows[r.rows.length - 1];
  if (end) {
    out(`total: ${end.forms} forms, about ${end.lemmas} lemmas with the alternatives (A1 ≈ 700–800 reachable lemmas, A2 ≈ 1,500: judgement, research-sla);`);
    out(`       about ${end.targetLemmas} lemmas in the item targets alone (no alternatives, no names: the measure behind the word counts in README.md);`);
    out(`       ${end.storyTotal} words of conversation${r.freq ? `; ${end.text.toFixed(1)}% of running subtitle text known (comfortable listening needs ~95%)` : ''}.`);
  }
  if (!r.freq) {
    out(`(no frequency list: tools/freq/${course.id}.txt is missing — see tools/freq/README.md for how to fetch it)`);
    return r;
  }
  out(`the ${r.gaps.length} most frequent subtitle forms not known yet (most frequent first):`);
  for (let i = 0; i < r.gaps.length; i += 15) out('  ' + r.gaps.slice(i, i + 15).join(' '));
  return r;
}
