// Loads a course's data files when it is needed (loadCourse) and indexes them for the engine. What every screen
// may read of any course without its data — names, script, size — is the catalogue (CATALOGUE, js/catalogue.js).

import CATALOGUE from './catalogue.js';
import { normalize, words as wordsOf, distance, STAND_IN, knownName } from './grade.js';

// Each course's data, by part, as loadCourse imports it before it builds the course (buildCourse reads them by the
// course's id): units in a second file (data/es2.js: es21 onward) here; stories, word forms, the graded library,
// scenes, sound contrasts and the words lane below.
const MORE_UNITS = {};
// "I am" + an adjective (with an optional "very"), per language, and the adjective's feminine.
const FIRST_PERSON = {
  // (fem: the other gender's form — feminine for a masculine word, masculine for a feminine one)
  // more: other ways French speaks of the speaker, used for the other gender's form only (re alone scores a
  // line in pickLines, so the lines picked stay those of before): "Je ne suis pas fatigué", "j'étais
  // petite", "je me suis levé(e)" and a "Désolé(e)" that opens a clause (cap: it is capitalised there).
  fr: {
    re: /(\b[Jj]e suis (?:très |pas |un peu )?)(\p{L}+)/u,
    more: [
      { re: /((?:^|[^\p{L}])[Jj]e ne suis (?:pas |plus |jamais )(?:très |encore |du tout )?)(\p{L}+)/u },
      { re: /((?:^|[^\p{L}])[Jj]['’](?:étais|ai été) (?:très |un peu |pas |si |tellement |toujours |déjà )?)(\p{L}+)/u },
      { re: /((?:^|[^\p{L}])[Jj]e (?:ne )?(?:me |m['’])suis (?:pas |bien |déjà |vite |enfin |trop )?)(\p{L}+)/u },
      { re: /((?:^|[.!?…,;:—–]\s*))([Dd]ésolée?)(?!\p{L})/u, cap: true },
    ],
    // (a participle that does not agree after "me": je me suis dit, demandé, fait faire, rendu compte)
    keep: new Set(['dit', 'demandé', 'parlé', 'téléphoné', 'écrit', 'promis', 'permis', 'souri', 'plu', 'menti', 'ressemblé', 'fait', 'rendu', 'acheté', 'lavé les']),
    fem: (w) => (/ée$|te$/.test(w) ? w.slice(0, -1) : /euse$/.test(w) ? w.slice(0, -3) + 'x' : /[éti]$/.test(w) ? w + 'e' : /eux$/.test(w) ? w.slice(0, -1) + 'se' : null),
  },
  es: { re: /(\b(?:[Ee]stoy|[Ss]oy|[Dd]e(?= pequeñ)) (?:muy |un poco )?)(\p{L}+)/u, fem: (w) => (/o$/.test(w) ? w.slice(0, -1) + 'a' : /a$/.test(w) ? w.slice(0, -1) + 'o' : null) },
  it: { re: /(\b(?:[Ss]ono|[Ss]to) (?:molto |un po' )?)(\p{L}+)/u, fem: (w) => (/o$/.test(w) ? w.slice(0, -1) + 'a' : /a$/.test(w) ? w.slice(0, -1) + 'o' : null) },
  pt: { re: /(\b(?:[Ee]stou|[Ss]ou|[Tt]ô) (?:muito |um pouco )?)(\p{L}+)/u, fem: (w) => (/o$/.test(w) ? w.slice(0, -1) + 'a' : /a$/.test(w) ? w.slice(0, -1) + 'o' : null) },
  // Russian endings are not regular enough (согласен / согласна, шёл / шла): the forms are listed.
  // (\b knows no Cyrillic letters: the boundary is spelled out)
  ru: { re: /((?:^|[^\p{L}])[Яя] (?:очень |так |уже |не |тоже )?)(\p{L}+)/u, fem: (w) => RU_GENDER.get(w) || null },
};
const RU_GENDER = new Map([['занят', 'занята'], ['рад', 'рада'], ['готов', 'готова'], ['устал', 'устала'], ['согласен', 'согласна'], ['должен', 'должна'],
  ['болен', 'больна'], ['голоден', 'голодна'], ['был', 'была'], ['пришёл', 'пришла'], ['шёл', 'шла'], ['мог', 'могла'], ['покормил', 'покормила'],
  ['позвонил', 'позвонила'], ['сказал', 'сказала'], ['купил', 'купила'], ['видел', 'видела'], ['знал', 'знала'], ['забыл', 'забыла'], ['понял', 'поняла'],
  ['сделал', 'сделала'], ['приготовил', 'приготовила'], ['написал', 'написала'], ['работал', 'работала'], ['думал', 'думала']]
  .flatMap(([m, f]) => [[m, f], [f, m]]));
// A line about the speaker in the other gender's form ("Je suis fatigué" → "Je suis fatiguée", "j'étais
// petite" → "j'étais petit", "Désolé, …" → "Désolée, …"), or the line itself. real(word): the form is a word of
// the language (not "sono io" → "ia"). Each pattern's matches are replaced from the last, so earlier offsets hold.
const patternsCache = {};
// The same word said again about the speaker — "Tô cansada, Ana. Muito cansada.", "Je suis fatigué, très
// fatigué" — takes the same form: every repeat that opens its clause, or follows only these words there.
const INTENSIFIERS = new Set(['muy', 'tan', 'bastante', 'demasiado', 'un', 'poco', 'muito', 'tão', 'bem', 'um', 'pouco', 'meio', 'molto', 'così', 'po',
  'troppo', 'très', 'si', 'tellement', 'assez', 'peu', 'trop', 'bien', 'vraiment', 'super', 'очень', 'так', 'совсем', 'ужасно', 'sí', 'oui', 'sì', 'sim',
  'да', 'ya', 'todavía', 'já', 'ainda', 'déjà', 'encore', 'già', 'ancora', 'уже', 'ещё', 'еще']);
// Regular expressions built from course text, made once each: building every course compiles the same few
// thousand patterns over and over (one per item wording and line), which blocked start-up for seconds on a
// phone. lastIndex is reset on every use, so a global one can be shared.
const RX_CACHE = new Map();
const RX = (src, flags) => {
  const key = `${flags}\u0000${src}`;
  let re = RX_CACHE.get(key);
  if (!re) RX_CACHE.set(key, (re = new RegExp(src, flags)));
  re.lastIndex = 0;
  return re;
};
const escRe = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// The language of a course, as the tables of this file key it: es, de, fr… (a course's id is its language; a
// test's course may have an id of its own and say its language in `lang`).
const langOf = (course) => String(course?.lang || course?.id || '').slice(0, 2).toLowerCase();
// (courseId: a course id or a language, es or es-ES)
export function otherGender(courseId, text, real = () => true) {
  const id = String(courseId).slice(0, 2).toLowerCase();
  const me = FIRST_PERSON[id];
  if (!me) return text;
  const pats = (patternsCache[id] ||= [{ re: me.re }, ...(me.more || [])].map((p) => ({ re: new RegExp(p.re.source, 'gu'), cap: !!p.cap })));
  let out = String(text);
  const swapped = new Map();
  for (const { re, cap } of pats) {
    for (const m of [...out.matchAll(re)].reverse()) {
      const w = m[2], low = w.toLowerCase();
      const fem = me.fem(low);
      if (!fem || w.length < 3 || (!cap && w[0] !== low[0]) || me.keep?.has(low) || !real(fem)) continue;
      const at = m.index + m[1].length;
      out = out.slice(0, at) + (w[0] !== low[0] ? fem[0].toUpperCase() + fem.slice(1) : fem) + out.slice(at + w.length);
      swapped.set(low, fem);
    }
  }
  for (const [w, fem] of swapped) {
    const before = out;
    out = before.replace(new RegExp(`(^|[^\\p{L}])(${escRe(w)})(?!\\p{L})`, 'giu'), (all, pre, word, at) => {
      const clause = before.slice(0, at + pre.length).split(/[.!?…,;:—–]/).pop();
      if (!clause.split(/\s+/).map((x) => x.toLowerCase().replace(/[^\p{L}]/gu, '')).filter(Boolean).every((x) => INTENSIFIERS.has(x))) return all;
      return pre + (word[0] !== word[0].toLowerCase() ? fem[0].toUpperCase() + fem.slice(1) : fem);
    });
  }
  return out;
}

// A drill whose answer speaks of the speaker and is right in both genders (fr03 "Say it about yourself": "Je suis très
// content." and "…contente."), or a conversation line of that kind (pt03:~3 "Tô cansado, Ana."): its answer as a man
// and as a woman says it, so that each learner is shown their own (js/views/session.js drillModel). From the data's
// toF (the answer as a woman says it, where `to` is a man's) or toM (the other way round), or else the other gender's
// form (otherGender) where the drill's alternatives hold it —
// written as they write it. Not a drill that asks for one gender ("Say it as a woman": its alternatives do not hold
// the other). → { m, f } or null. courseId: a course id or a language; lang: the course's BCP-47 tag (normalize).
const WOMAN_ENDING = { fr: /e$/, ru: /а$/, es: /a$/, it: /a$/, pt: /a$/ };
// (a man's word and a woman's: contento / contenta, content / contente, fatigué / fatiguée, heureux / heureuse, разбил /
// разбила, пришёл / пришла, согласен / согласна — the woman's second)
const GENDER_PAIR = {
  fr: (m, f) => f === `${m}e` || (m.endsWith('eux') && f === `${m.slice(0, -1)}se`),
  ru: (m, f) => f === `${m}а` || (m.endsWith('ёл') && f === `${m.slice(0, -2)}ла`) || (m.endsWith('ен') && f === `${m.slice(0, -2)}на`),
  ...Object.fromEntries(['es', 'it', 'pt'].map((id) => [id, (m, f) => m.length > 2 && m.endsWith('o') && f === `${m.slice(0, -1)}a`])),
};
// (a word that puts the speaker in the sentence — I, me, my, I am / was — and one that speaks to the listener; not
// Italian "sono", which is also "they are": "Sono le tre e mezza")
const PERSON = {
  fr: ['je j me m moi mon ma mes', 'tu t te toi vous ton ta tes votre vos'],
  es: ['yo me mi mis conmigo soy estoy era estaba fui', 'tú tu te ti usted eres estás eras'],
  it: ['io mi me mio mia sto ero ho', 'tu ti te lei sei stai eri'],
  pt: ['eu me mim meu minha sou estou tô era estava', 'você tu te ti senhor senhora'],
  ru: ['я меня мне мной мой моя', 'ты тебя тебе тобой вы вас вам'],
};
const PERSON_SETS = Object.fromEntries(Object.entries(PERSON).map(([id, [me, you]]) => [id, { me: new Set(me.split(' ')), you: new Set(you.split(' ')) }]));
export function drillGenders(courseId, d, lang = courseId) {
  const id = String(courseId).slice(0, 2).toLowerCase();
  const str = (x) => (typeof x === 'string' && x.trim() ? x.trim() : null);
  const to = str(d?.to);
  if (!to) return null;
  const toF = str(d.toF), toM = str(d.toM);
  if (toF && toF !== to) return { m: to, f: toF };
  if (toM && toM !== to) return { m: toM, f: to };
  if (!WOMAN_ENDING[id]) return null;
  const alts = (Array.isArray(d.alt) ? d.alt : []).map(str).filter(Boolean);
  const key = (s) => normalize(s, lang);
  const toks = (s) => s.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  // The other gender's form: after "I am" (otherGender) — or any wording whose every word that differs is the same
  // word in the other gender, in a sentence with the speaker in it and no listener ("Ero stanco.", "Giulia mi ha
  // chiamato.", "Je mangeais quand tu m'as appelé."; never "Tu es fatigué ?", "Quando sei venuto?").
  const other = otherGender(id, to);
  let alt = other === to ? null : alts.find((a) => key(a) === key(other));
  const a = toks(to);
  const person = PERSON_SETS[id];
  const speaker = person && a.some((w) => person.me.has(w)) && (!a.some((w) => person.you.has(w)) || a.some((w) => w === 'm' || w === 'mi' || w === 'me'));
  if (!alt && speaker) {
    alt = alts.find((x) => {
      const b = toks(x);
      const diff = b.length === a.length ? a.map((w, i) => [w, b[i]]).filter(([p, q]) => p !== q) : [];
      return diff.length > 0 && diff.every(([p, q]) => GENDER_PAIR[id](p, q) || GENDER_PAIR[id](q, p));
    }) || null;
  }
  if (!alt) return null;
  // (which of the two is the woman's: the first word where they differ, by its ending — French -e, -ée, -euse; -a)
  const b = toks(alt);
  const k = a.findIndex((w, i) => w !== b[i]);
  if (k < 0) return null;
  return WOMAN_ENDING[id].test(a[k]) ? { m: alt, f: to } : { m: to, f: alt };
}

// Clauses that hang on the words before them open with one of these: "Ich weiß nicht, ob…", "No sé, si…".
const SUBORD = Object.fromEntries(Object.entries({
  es: 'que si porque cuando como donde quien quienes cual cuales cuál cuáles qué dónde cómo cuándo quién quiénes aunque mientras para',
  de: 'ob dass wenn weil wie wo was wer wen wem warum wann wohin woher welche welcher welches welchen welchem damit als obwohl bevor nachdem bis seit seitdem sodass um falls während',
  fr: 'que qu si quand comme où qui parce pourquoi comment lorsque puisque quoi ce combien quel quelle quels quelles',
  it: 'che se quando come dove chi perché mentre cosa quanto quanta quanti quante quale quali',
  pt: 'que se quando como onde quem porque por enquanto embora qual quais quanto quanta',
  ru: 'что ли если когда как где кто почему потому чтобы который которая которое которые куда откуда зачем чем сколько',
}).map(([id, list]) => [id, new Set(list.split(' '))]));
// …also with no comma before it, as Spanish, Italian, Portuguese and French write it ("No sé si viene", "Non so dove
// abita", "Não sei se ele vem", "Je sais pas où il habite"); but not those that are as often a preposition or a
// determiner ("Quiero un café para llevar", "Penso come te", "J'aime ce livre"). German and Russian write the comma.
const SUBORD_BARE = Object.fromEntries(Object.entries({ es: 'para como', fr: 'ce comme', it: 'come cosa', pt: 'por como' })
  .map(([id, list]) => [id, new Set([...SUBORD[id]].filter((w) => !list.split(' ').includes(w)))]));

// Question words: a wording with one asks, and is no answer.
const WH_WORDS = Object.fromEntries(Object.entries({
  es: 'qué cómo dónde adónde cuándo quién quiénes cuál cuáles cuánto cuánta cuántos cuántas', pt: 'como que quê onde aonde quando quem qual quais quanto quanta',
  it: 'come com cosa che dove quando chi quale quali quanto quanta perché', fr: 'comment quoi que qu où quand qui quel quelle combien pourquoi',
  de: 'wie was wo wann wer wen wem welche welcher welches warum woher wohin', ru: 'как что где когда кто какой какая какое почему сколько',
}).map(([id, list]) => [id, new Set(list.split(' '))]));
// …and "and", "or", "but", which join two clauses that each stand on their own.
const COORD = Object.fromEntries(Object.entries({
  es: 'y e o u pero ni', de: 'und oder aber sondern denn', fr: 'et ou mais puis donc', it: 'e ed o ma poi oppure', pt: 'e ou mas', ru: 'и а но или',
}).map(([id, list]) => [id, new Set(list.split(' '))]));

// Spoken forms a conversation line may take (accepted, never required). Each returns the other wordings of a
// text: every change at once, and each one alone when there are several.
function variants(text, sites) {
  if (!sites.length) return [];
  const apply = (chosen) => chosen.slice().sort((a, b) => b.at - a.at).reduce((t, s) => t.slice(0, s.at) + s.to + t.slice(s.at + s.len), text);
  const out = [apply(sites.map((s) => ({ ...s, to: s.to[0] })))];
  if (sites.length > 1 || sites[0].to.length > 1) for (const s of sites) for (const to of s.to) out.push(apply([{ ...s, to }]));
  return [...new Set(out)].filter((x) => x !== text);
}
// French drops the "ne" of a negation when it speaks: "Ça va pas", "J'ai pas de voiture", "T'inquiète pas" — a
// "ne" with its pas, plus, jamais, rien… later in the clause (not "n'importe quoi", nor the tag "n'est-ce pas").
// Je n'ai → j'ai, ce n'est → c'est.
const NE_PARTNER = new Set(['pas', 'plus', 'jamais', 'rien', 'personne', 'aucun', 'aucune', 'guère', 'ni', 'point']);
function neDropped(text) {
  const sites = [];
  for (const m of String(text).matchAll(/(^|[^\p{L}'’])(ne\s+|n(['’])(?=\p{L}))/giu)) {
    let at = m.index + m[1].length, len = m[2].length;
    const after = text.slice(at + len);
    if (/^(importe|est-ce\s+pas)(?!\p{L})/iu.test(after)) continue;
    const clause = after.split(/[.!?…;:,]/)[0].split(/[\s'’]+/).map((w) => w.toLowerCase().replace(/[^\p{L}]/gu, ''));
    if (!clause.some((w) => NE_PARTNER.has(w))) continue;
    // (a capital "Ne" / "N'" opens the sentence: the next word takes the capital)
    let to = '';
    if (/^N/.test(m[2])) { to = after.charAt(0).toUpperCase(); len += 1; }
    // (je n'ai → j'ai: the word before takes the apostrophe)
    const head = m[3] ? /(^|[^\p{L}])(je|ce|que)\s+$/iu.exec(text.slice(0, at)) : null;
    if (head) {
      const start = head.index + head[1].length;
      len += at - start;
      at = start;
      to = head[2].slice(0, -1) + m[3] + to;
    }
    sites.push({ at, len, to: [to] });
  }
  return variants(text, sites);
}
// Brazilian Portuguese contracts para with the article — para o / para a / para os / para as to pro / pra / pros /
// pras — and says tô and tá for estou and está, both ways. pra is also para alone, before a word that takes no
// article: a person, a name, a verb, a number, casa (pra ela, pra São Paulo, pra comer, pra casa). So pra is
// "para a" before a thing (pra praia → para a praia, pra polícia → para a polícia, pra próxima → para a próxima)
// and "para" only where no article follows — never both, never "para polícia" — and para alone is pra only
// before a person, a name, a verb, a number, casa or a question word (para ela → pra ela).
const PT_SPOKEN = [['para os', ['pros']], ['para as', ['pras']], ['para o', ['pro']], ['para a', ['pra']], ['pros', ['para os']], ['pras', ['para as']],
  ['pro', ['para o']], ['pra', ['para a']], ['para', ['pra']], ['estou', ['tô']], ['tô', ['estou']], ['está', ['tá']], ['tá', ['está']]];
// Words that take no article after pra / para: persons and object pronouns (si too), words of place and time,
// the months, sábado and domingo, words of amount, determiners, question words, numbers — and the viagem of
// "pra viagem" (to take away; "para a viagem" is for the trip).
const PT_BARE = new Set(('ela ele elas eles mim ti si você vocês nós eu tu me te se nos lhe lhes casa cá lá onde aonde quem que quê quando como ' +
  'isso isto aquilo aqui ali frente trás baixo cima dentro fora longe perto sempre hoje amanhã ontem depois já agora logo breve não nada ' +
  'tudo alguém ninguém cada qualquer outro outra outros outras algum alguma alguns algumas nenhum nenhuma todo toda todos todas ambos ambas ' +
  'vários várias tanto tanta tantos tantas mais muito muita muitos muitas pouco pouca poucos poucas quanto quanta quantos quantas qual quais ' +
  'um uma uns umas este esta estes estas esse essa esses essas aquele aquela aqueles aquelas meu minha meus minhas seu sua seus suas teu tua ' +
  'zero dois duas três quatro cinco seis sete oito nove dez onze doze treze catorze quatorze quinze dezesseis dezessete dezoito dezenove ' +
  'vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem cento duzentos duzentas trezentos trezentas quatrocentos ' +
  'quatrocentas quinhentos quinhentas seiscentos seiscentas setecentos setecentas oitocentos oitocentas novecentos novecentas mil ' +
  'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro sábado domingo viagem').split(' '));
// (para alone becomes pra only before one of these, a name, a verb or a number: "O ônibus para aqui" is the verb)
const PT_PARA = new Set('mim ti você vocês ele ela eles elas nós eu me te se nos lhe lhes casa onde aonde quem que quê não'.split(' '));
// (para after its subject is the verb parar: "Ele para o carro", never "Ele pro carro")
const PT_SUBJECT = new Set('eu ele ela você isso isto ninguém'.split(' '));
// (verbs with no letters before their ending to spare, and words in -ar / -er that are no verb)
const PT_SHORT_VERB = new Set('ser ver ler ter dar ir vir rir pôr'.split(' '));
const PT_NOT_VERB = new Set('mulher colher talher familiar particular popular regular lugar devagar'.split(' '));
const ptVerb = (w) => PT_SHORT_VERB.has(w) || (/^\p{L}{2,}[aeiô]r$/u.test(w) && !PT_NOT_VERB.has(w));
function ptSpoken(text) {
  const sites = [];
  for (const [from, to] of PT_SPOKEN) {
    for (const m of String(text).matchAll(new RegExp(`(^|[^\\p{L}])(${from.replace(' ', '\\s+')})(?!\\p{L})`, 'giu'))) {
      const at = m.index + m[1].length, len = m[2].length;
      if (sites.some((s) => at < s.at + s.len && s.at < at + len)) continue;
      const capital = m[2][0] !== m[2][0].toLowerCase();
      const next = (/^\s*([\p{L}\p{N}]+)/u.exec(text.slice(at + len)) || [])[1] || '';
      const prev = ((/([\p{L}]+)[^\p{L}]*$/u.exec(text.slice(0, at)) || [])[1] || '').toLowerCase();
      if (/^para/.test(from) && PT_SUBJECT.has(prev)) continue;
      const low = next.toLowerCase();
      // (the a of "a cada" is no article: "O ônibus para a cada hora" is the verb, never "pra cada hora")
      if (from === 'para a' && low === 'cada') continue;
      const named = /^\p{Lu}/u.test(next) || /^\p{N}/u.test(next) || ptVerb(low);
      let opts = to;
      if (from === 'pra') opts = !next || named || PT_BARE.has(low) ? ['para'] : ['para a'];
      else if (from === 'para' && !(named || PT_PARA.has(low))) continue;
      sites.push({ at, len, to: opts.map((x) => (capital ? x[0].toUpperCase() + x.slice(1) : x)) });
    }
  }
  return variants(text, sites);
}
const SPOKEN = { fr: neDropped, pt: ptSpoken };

// Words that speak to someone formally (f) or as a friend (i). A conversation line that speaks one way never
// takes a wording that speaks the other way in the same breath: "Pardon, madame… Excusez-moi, c'est ma place." is
// never "…Excuse-moi, c'est ma place.", "Perdone, señor" never "Perdona, señor" — while "Excusez-moi, où est la
// gare ?", which says nothing else of the register, may be "Excuse-moi, où est la gare ?". (A capitalised "Sie",
// "Ihr…" or "Lei" after the first word of a sentence is formal; at its start it may be "she".)
const REGISTER = Object.fromEntries(Object.entries({
  fr: ['vous votre vos monsieur madame mademoiselle messieurs mesdames', 'tu te toi ton ta tes'],
  es: ['usted ustedes señor señora señorita perdone disculpe oiga perdóneme discúlpeme dígame', 'tú ti contigo te tu tus perdona disculpa oye perdóname discúlpame dime'],
  it: ['signore signora signorina scusi senta dica', 'tu ti te tuo tua tuoi tue scusa scusami senti dimmi'],
  pt: ['senhor senhora senhorita senhores senhoras', 'tu teu tua teus tuas contigo'],
  de: ['', 'du dich dir dein deine deinen deinem deiner deines entschuldige'],
}).map(([id, [f, i]]) => [id, { f: new Set(f.split(' ').filter(Boolean)), i: new Set(i.split(' ')) }]));
// (French also tells it by the verb: an imperative in -ez speaks to "vous" — Excusez-moi, Parlez plus lentement —
// and one joined to -moi or -toi without it to "tu": Excuse-moi, Dis-moi, Assieds-toi. Not chez, assez, nez.)
const FR_EZ_NOT = new Set(['chez', 'assez', 'nez', 'rez']);
const FR_VOUS_IMPERATIVE = new Set(['dites', 'faites']);
export function registersOf(lid, text) {
  const reg = REGISTER[lid];
  const out = new Set();
  if (!reg) return out;
  let opens = true;
  for (const tok of String(text).split(/\s+/).filter(Boolean)) {
    const core = tok.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
    const parts = core.split(/[-‐‑'’]/).filter(Boolean);
    const low = parts.map((p) => p.toLowerCase());
    for (const p of low) { if (reg.f.has(p)) out.add('f'); if (reg.i.has(p)) out.add('i'); }
    if ((lid === 'de' && (core === 'Ihnen' || (!opens && /^(Sie|Ihr\p{L}*)$/u.test(core)))) || (lid === 'it' && !opens && core === 'Lei')) out.add('f');
    if (lid === 'fr' && low.length) {
      if (/^t['’]\p{L}/iu.test(core)) out.add('i');
      const [verb, ...rest] = low;
      const ez = verb.length >= 4 && verb.endsWith('ez') && !FR_EZ_NOT.has(verb);
      if (ez || (FR_VOUS_IMPERATIVE.has(verb) && rest.length)) out.add('f');
      else if (/[-‐‑]/.test(core) && ['moi', 'toi'].includes(rest[0])) out.add('i');
    }
    if (core) opens = false;
    if (/[.!?…:]['"»”’)\]]*$/u.test(tok)) opens = true;
  }
  return out;
}
const mixesRegister = (lid, text) => { const r = registersOf(lid, text); return r.has('f') && r.has('i'); };
// The other wordings a story line lists itself (`alt`, data/FORMAT.md): a word order the line also takes.
const lineAlts = (l) => [...new Set((Array.isArray(l?.alt) ? l.alt : []).filter((a) => typeof a === 'string' && a.trim()).map((a) => a.trim()))]
  .filter((a) => a !== String(l.t).trim());
// Words that carry no content of their own in a story line.
const INTERJECTIONS = new Set(['ok', 'okay', 'oh', 'ah', 'eh', 'euh', 'hm', 'hmm', 'mmm', 'ay', 'uf', 'uff', 'oi', 'ops', 'ой', 'ах', 'ну']);
// (STORIES … WORDS, FORMS and MORE_UNITS are filled by loadCourse, below, before it builds the course)
const STORIES = {};
// Real word forms the course does not teach (other persons, tenses, plurals, look-alikes). They join
// the lexicon, whose only job is to tell a wrong word from a typing slip.
const FORMS = {};
// The graded library (texts heard and read for meaning), scenes (spoken exchanges with branches), sound
// contrasts and the words lane — one file of each per course (data/FORMAT.md).
const LIBRARY = {};
const SCENES = {};
const SOUNDS = {};
const WORDS = {};
// Subject pronouns: a line that is only one of them asked back ("¿Yo?", "Moi ?") means nothing on its own.
const PRONOUN_Q = new Set(['yo', 'tú', 'él', 'ella', 'usted', 'moi', 'toi', 'lui', 'elle', 'vous', 'io', 'tu', 'lei', 'eu', 'você', 'ele', 'ela',
  'ich', 'du', 'er', 'sie', 'я', 'ты', 'он', 'она', 'вы', 'мы']);

// ── Names and places in a course's texts ─────────────────────────────────────────────────────────────────
// A name is never the word blanked out of a conversation line (de24 blanked "Berlin", de36 "Potsdam"). Titles
// that stand before a name in a speaker's `who` ("Frau Weber", "Madame Martin") are words, not names.
const TITLES = new Set(['frau', 'herr', 'dr', 'doktor', 'professor', 'professorin', 'señor', 'señora', 'señorita', 'don', 'doña', 'profesor', 'profesora',
  'madame', 'monsieur', 'mademoiselle', 'signor', 'signora', 'signore', 'signorina', 'senhor', 'senhora', 'dona', 'seu', 'professora']);
// German nouns have capitals too: a capitalised word after one of these (der Bahnhof, ein großes Bier, kein Geld,
// im Kino, zwei Biere) is a noun, not a name.
const DE_DET = new Set(('der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner keines mein meine meinen meinem ' +
  'meiner meines dein deine deinen deinem deiner deines sein seine seinen seinem seiner seines ihr ihre ihren ihrem ihrer ihres unser unsere ' +
  'unseren unserem unserer unseres euer eure euren eurem eurer eures dieser diese dieses diesen diesem jeder jede jedes jeden jedem welcher ' +
  'welche welches welchen welchem alle allen im am zum zur vom beim ins ans aufs fürs ums viel viele vielen wenig wenige etwas zwei drei vier ' +
  'fünf sechs sieben acht neun zehn elf zwölf hundert tausend').split(' '));
const stripEdge = (w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
// Each word of a text as written (hyphenated and elided words in their parts: U-Bahn, d'Israël), with whether
// it opens its sentence and the words before it in that sentence.
function wordsIn(text) {
  const out = [];
  let opens = true, prev = [];
  for (const tok of String(text).split(/\s+/).filter(Boolean)) {
    const parts = tok.split(/[-‐‑'’]/).map(stripEdge).filter(Boolean);
    parts.forEach((w, k) => { out.push({ w, initial: opens && k === 0, prev: prev.slice(-3) }); prev.push(w); });
    if (parts.length) opens = false;
    if (/[.!?…:]['"»”’)\]]*$/u.test(tok)) { opens = true; prev = []; }
    else if (/[,;—–]['"»”’)\]]*$/u.test(tok)) prev = [];
  }
  return out;
}
const isCap = (w) => /^\p{Lu}/u.test(w);
// The names and places of a course (lower case), from what its texts show — a word written with a capital and
// never in lower case anywhere in the course (nor glossed: a glossed word is one to learn), that is also:
//   · a speaker (a `who`, without its title: Frau Weber → Weber; Бабушка, said "бабушка" in the lines, is a word),
//     the stand-in Dani, or a common given name or place (grade.js knownName);
//   · written with its capital in the English of the same line, after the first word (Berlin, Julia) — in German
//     not a word an item teaches with another English word for it ("Ich bin Ingenieurin." / "I'm an engineer.");
//   · or a word that only ever appears with a capital after the first of its sentence, in the conversations and
//     texts only — no item teaches it (Londres, Potsdam, Goethestraße). In German that is also a noun no item
//     teaches: never the gap of a line either, as a word the learner was never taught.
// German writes every noun with a capital, so there a word that follows an article (der Bahnhof, ein großes Bier,
// kein Geld, das Tal) or is taught as a word of its own ("das Taxi", "Deutsch") is no speaker's or common name
// (Tal, Bar) and no name by its English alone.
export function namesOf(course, stories = {}) {
  const de = langOf(course) === 'de';
  const seen = new Set(), cap = new Set(), low = new Set(), det = new Set(), taught = new Set(), inItems = new Set(), english = new Set(), translated = new Set();
  const who = new Set([STAND_IN.toLowerCase()]);
  for (const st of Object.values(stories || {})) {
    for (const l of st?.lines || []) {
      for (const w of String(l.who || '').split(/[\s.\-]+/).map(stripEdge).filter(Boolean)) if (!TITLES.has(w.toLowerCase())) who.add(w.toLowerCase());
    }
  }
  const texts = [];   // [text, its English, from an item]
  for (const it of [...(course.items || []), ...(course.wordItems || [])]) {
    if (it.k === 'l') continue;
    for (const t of [it.t, ...(it.alt || [])]) texts.push([t, it.en, true]);
    // (taught as a word of its own: "das Taxi", "Deutsch")
    const ws = String(it.t).split(/\s+/).map(stripEdge).filter(Boolean);
    if (ws.length === 1 || (ws.length === 2 && DE_DET.has(ws[0].toLowerCase()))) taught.add(ws[ws.length - 1].toLowerCase());
  }
  // (a glossed word of a text or conversation is a word to learn: Kellner, Yoga)
  const glossed = new Set();
  for (const st of Object.values(stories || {})) {
    for (const l of st?.lines || []) for (const t of [l.t, ...(Array.isArray(l.alt) ? l.alt : [])]) texts.push([t, l.en, 'story']);
    Object.keys(st?.gloss || {}).forEach((g) => glossed.add(g.toLowerCase()));
  }
  for (const tx of course.library || []) {
    for (const l of tx?.lines || []) texts.push([l.t, l.en, false]);
    Object.keys(tx?.gloss || {}).forEach((g) => glossed.add(g.toLowerCase()));
  }
  for (const [text, en, item] of texts) {
    // (the English words with a capital after the first of their sentence: Berlin, Julia — not I)
    const capsEn = new Set(wordsIn(en || '').filter((x) => !x.initial && isCap(x.w) && x.w !== 'I').map((x) => x.w));
    // (every English word of an item, to tell a word it translates, engineer, from one it keeps, Berlin)
    const allEn = item === true ? new Set(wordsIn(en || '').map((x) => x.w)) : null;
    for (const { w, initial, prev } of wordsIn(text)) {
      const k = w.toLowerCase();
      if (item === true) { inItems.add(k); if (isCap(w) && !allEn.has(w)) translated.add(k); }
      if (!isCap(w)) { low.add(k); continue; }
      seen.add(k);
      if (!initial && item !== true) cap.add(k);
      if (capsEn.has(w)) english.add(k);
      // (an article before it, perhaps with an adjective or two between: ein großes Bier — but not "Das ist Berlin")
      let j = prev.length - 1;
      while (j > 0 && !isCap(prev[j]) && !DE_DET.has(prev[j].toLowerCase()) && /..(e|en|er|es|em)$/.test(prev[j]) && prev.length - 1 - j < 2) j--;
      if (j >= 0 && DE_DET.has(prev[j].toLowerCase())) det.add(k);
    }
  }
  const names = new Set();
  for (const k of new Set([...who, ...seen])) {
    if (low.has(k) || k.length < 2 || /^\p{N}/u.test(k) || TITLES.has(k) || glossed.has(k)) continue;
    const noun = de && (det.has(k) || taught.has(k));
    const byEnglish = english.has(k) && !(de && translated.has(k));
    if ((!noun && (who.has(k) || knownName(k) || byEnglish)) || (!inItems.has(k) && cap.has(k))) names.add(k);
  }
  return names;
}
// The word of an item to blank out where its data names none: its longest word — an elided word in its parts, so a
// word and not an elision ("C'est à moi." → moi, "J'habite ici." → habite; the gap may still be the part after
// the apostrophe, js/views/session.js clozeLine) — but a word whose apostrophe is part of it whole: aujourd'hui,
// quelqu'un, never "quelqu" ("Il y a ____'un ?").
const WHOLE_APOS = /^\P{L}*(aujourd['’]hui|quelqu['’]une?|presqu['’]île|prud['’]hom\p{L}*|entr['’]acte)(?!\p{L})/iu;
export const clozeOf = (t) => String(t).split(/\s+/).flatMap((w) => (WHOLE_APOS.test(w) ? [w] : w.split(/['’]+/)))
  .map(stripEdge).reduce((a, b) => (b.length >= a.length ? b : a), '');
// The word of a conversation line to blank out: its longest word that is not a name or a place, nor an
// interjection — a whole word (Excusez or moi, not the hyphenated pair). Where the language does not capitalise
// its nouns, a capitalised word after the first of its sentence is a name too. Only a line of names and nothing
// else would give its longest word (pickLines never takes one).
export function gapWord(line, names = new Set(), lang = '') {
  const caps = !String(lang).startsWith('de');
  const cands = [];
  let opens = true;
  for (const tok of String(line).trim().split(/\s+/).filter(Boolean)) {
    const pieces = tok.split(/-/).map(stripEdge).filter(Boolean);
    pieces.forEach((w, k) => {
      const parts = wordsIn(w).map((p, j) => ({ ...p, initial: opens && k === 0 && j === 0 }));
      const name = parts.some((p) => names.has(p.w.toLowerCase()) || (caps && !p.initial && isCap(p.w)));
      cands.push({ w, ok: !name && !INTERJECTIONS.has(w.toLowerCase()) });
    });
    if (pieces.length) opens = false;
    if (/[.!?…:]['"»”’)\]]*$/u.test(tok)) opens = true;
  }
  const longest = (list) => list.reduce((a, b) => (b.w.length >= a.w.length ? b : a), { w: '' }).w;
  return longest(cands.filter((x) => x.ok)) || longest(cands);
}

// The words on either side of the word at [at, at + len) of a line, in lower case — or null where a sentence
// edge, a comma or a dash comes first: in "Não entendo. Fala mais devagar" Fala has { prev: null, next: 'mais' }.
const EDGE = /[.,!?…:;—–]/;
export function around(line, at, len) {
  const left = /([\p{L}\p{M}'’-]+)([^\p{L}\p{M}]*)$/u.exec(line.slice(0, at));
  const right = /^([^\p{L}\p{M}]*)([\p{L}\p{M}'’-]+)/u.exec(line.slice(at + len));
  return {
    prev: left && !EDGE.test(left[2]) ? left[1].toLowerCase() : null,
    next: right && !EDGE.test(right[1]) ? right[2].toLowerCase() : null,
  };
}
// The same for the k-th word (split at spaces) of a sentence.
function wordAt(text, k) {
  const tok = [...text.matchAll(/\S+/g)][k];
  if (!tok) return null;
  const lead = /^[^\p{L}\p{M}]*/u.exec(tok[0])[0].length;
  const core = tok[0].slice(lead).replace(/[^\p{L}\p{M}'’-]+$/u, '');
  return around(text, tok.index + lead, core.length);
}

// A unit's message to answer in writing (data/FORMAT.md, B10), with each model answer as { t, en, he } —
// the data may give a model as a plain string.
function replyOf(r) {
  if (!r || typeof r !== 'object' || !r.from || typeof r.from.t !== 'string' || !r.from.t.trim()) return null;
  const models = (Array.isArray(r.models) ? r.models : [])
    // (g: a model in one gender's words, shown to a learner of that gender — data/FORMAT.md; null: to everyone)
    .map((m) => (typeof m === 'string' ? { t: m, en: '', he: '', g: null }
      : m && typeof m.t === 'string' ? { t: m.t, en: m.en || '', he: m.he || '', g: m.g === 'm' || m.g === 'f' ? m.g : null } : null))
    .filter((m) => m && m.t.trim());
  if (!models.length) return null;
  return { from: { who: r.from.who || '', t: r.from.t, en: r.from.en || '', he: r.from.he || r.from.en || '' }, task: r.task || { en: '', he: '' }, models };
}

// extra.words: the words lane in place of data/<id>-words.js; extra.stories: the conversations in place of
// data/<id>-stories.js (tests use fixtures; the data files fill up later). extra.scanAll: try every item's
// wordings on every line without the quick pre-checks of altsOf (tests: the pre-checks change nothing).
export function buildCourse(raw, extra = {}) {
  const scanAll = !!extra.scanAll;
  const course = {
    ...raw, units: [], items: [], byId: {}, unitById: {}, lexicon: new Set(),
    // Course-level extras (data/FORMAT.md), always present so that the screens can read them unchecked.
    repair: raw.repair || [], tracks: raw.tracks || {}, look: raw.look || [], verbs: raw.verbs || null,
    // (international words a learner knows without being taught: pizza, taxi — tools/known.mjs)
    intl: Array.isArray(raw.intl) ? raw.intl.filter((w) => typeof w === 'string' && w.trim()) : [],
    library: LIBRARY[raw.id] || [], scenes: SCENES[raw.id] || [], sounds: SOUNDS[raw.id] || [], words: extra.words || WORDS[raw.id] || [],
    // the transformation drills of every unit as items (B12), and the learner's own sentences (registerOwn)
    drillItems: [], ownItems: [],
  };
  const stories = extra.stories || STORIES[raw.id] || {};
  // (the language, for the tables of this file: es, de, fr…)
  const lid = langOf(raw);
  let all = raw.units.concat(...(MORE_UNITS[raw.id] || []).map((part) => part.units));
  // order: the teaching order, when it differs from the order of the file (ids never change, so
  // progress is kept when units move).
  if (Array.isArray(raw.order)) {
    const pos = new Map(raw.order.map((id, i) => [id, i]));
    all = all.slice().sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 1e9) - (pos.has(b.id) ? pos.get(b.id) : 1e9));
  }
  all.forEach((u, index) => {
    // story: a short dialogue (or text) made of words taught so far, unlocked after the unit
    const unit = {
      id: u.id, index, title: u.title, pattern: u.pattern, items: [], story: stories[u.id] || null,
      // what the unit lets you do, a culture note, a speaking task, grammar drills, a message to answer, a
      // phrasebook topic (data/FORMAT.md, "Unit extras")
      cando: u.cando || [], culture: u.culture || null, talk: u.talk || null, drills: u.drills || [], reply: replyOf(u.reply), topic: u.topic || null,
      drillItems: [],
    };
    for (const [key, t, en, he, x = {}] of u.items) {
      const words = t.trim().split(/\s+/);
      const item = {
        id: `${u.id}:${key}`, unit: u.id, t, en, he,
        n: x.n || null, alt: x.alt || [], hom: x.hom || [], say: x.say || null, st: x.st || null,
        // k: 'r' = understood, not produced (what people say to you); otherwise word or sentence
        k: x.k || (words.length <= 2 ? 'w' : 's'),
        // g: whose item this is when it speaks of the speaker (m / f); hf: its Hebrew prompt for a woman;
        // me: a slot the learner fills with their own city, job or age
        g: x.g || null, hf: x.hf || null, me: x.me || null,
        words: words.length,
      };
      if (item.k !== 'l' && words.length >= 3) item.c = x.c || clozeOf(t);
      if (item.k !== 'l') {
        for (const s of [t, ...item.alt, ...item.hom]) wordsOf(s, raw.lang).split(' ').forEach((w) => w && course.lexicon.add(w));
      }
      unit.items.push(item);
      course.items.push(item);
      course.byId[item.id] = item;
    }
    // Transformation drills (B12): each row is an item of its own — one production card, the `from`
    // sentence and the cue as the prompt, `to` (or an alt) as the answer. Like the lines of a conversation
    // they are not unit items: never introduced, released once the unit's story is done (engine
    // releaseDrills). The id keeps the row's own key: progress is stored under it.
    for (const d of unit.drills) {
      if (!d || !/^[a-z0-9_]+$/.test(d.id) || typeof d.from !== 'string' || typeof d.to !== 'string' || !d.from.trim() || !d.to.trim()) continue;
      const id = `${u.id}:d:${d.id}`;
      if (course.byId[id]) continue;
      const cue = { en: d.cue?.en || '', he: d.cue?.he || d.cue?.en || '' };
      const words = d.to.trim().split(/\s+/);
      // (the answer in the speaker's other gender, toF / toM, is right like an alternative)
      const alt = [...(d.alt || []), d.toF, d.toM].filter((a, i, all) => typeof a === 'string' && a.trim() && a.trim() !== d.to.trim() && all.indexOf(a) === i);
      const item = {
        id, unit: u.id, k: 'd', t: d.to.trim(), from: d.from.trim(), cue, en: cue.en, he: cue.he,
        n: null, alt, hom: [], say: null, st: null, g: null, hf: null, me: null,
        // gt: the answer as a man and as a woman says it, where the drill speaks of the speaker in either (drillGenders)
        gt: drillGenders(lid, d, raw.lang),
        words: words.length,
      };
      // (the new forms a drill teaches are real words: a slip into one of them is a wrong word, not a typo)
      for (const s of [item.t, ...item.alt]) wordsOf(s, raw.lang).split(' ').forEach((w) => w && course.lexicon.add(w));
      unit.drillItems.push(item);
      course.drillItems.push(item);
      course.byId[id] = item;
    }
    course.units.push(unit);
    course.unitById[unit.id] = unit;
  });

  // A first-person item that differs by the speaker's gender (g: 'm' | 'f') and its twin of the other gender
  // in the same unit ("Estou cansado." / "Estou cansada."): the learner practises saying only their own
  // (engine typesFor). Several pairs in a unit are matched by the closest spelling.
  for (const unit of course.units) {
    const gendered = unit.items.filter((i) => i.g === 'm' || i.g === 'f');
    for (const it of gendered) {
      const others = gendered.filter((o) => o.g !== it.g);
      if (!others.length) continue;
      const near = (o) => distance(normalize(o.t, raw.lang), normalize(it.t, raw.lang));
      it.twin = others.reduce((a, b) => (near(b) < near(a) ? b : a)).id;
    }
  }

  // The words lane (data/<id>-words.js, ROADMAP B24): frequent words met inside a sentence the learner
  // already knows. Each is understood, not produced (k: 'r', one comprehension card); the sentence is what
  // is heard (say), the word and its meaning what is learned. Not unit items: they never count towards a
  // unit or the course, and they have their own small daily ceiling (engine nextWords). Most frequent first.
  const wordUnit = `${raw.id}-w`;
  course.wordItems = (Array.isArray(course.words) ? course.words : [])
    .filter((w) => w && /^[a-z0-9_]+$/.test(w.key) && typeof w.t === 'string' && w.t.trim() && typeof w.frame === 'string' && w.frame.includes('___'))
    .map((w, i) => ({ w, i }))
    .sort((a, b) => (Number.isFinite(a.w.rank) ? a.w.rank : 1e9) - (Number.isFinite(b.w.rank) ? b.w.rank : 1e9) || a.i - b.i)
    .map(({ w }) => ({
      id: `${wordUnit}:${w.key}`, unit: wordUnit, t: w.t.trim(), en: w.en || '', he: w.he || w.en || '',
      n: null, alt: [], hom: [], st: null, g: null, hf: null, me: null, k: 'r', words: w.t.trim().split(/\s+/).length,
      say: w.frame.replace('___', w.t.trim()), frame: w.frame, after: w.after || null, rank: Number.isFinite(w.rank) ? w.rank : null, lane: 'words',
    }))
    .filter((it, i, all) => !course.byId[it.id] && all.findIndex((o) => o.id === it.id) === i);
  for (const it of course.wordItems) {
    course.byId[it.id] = it;
    wordsOf(it.t, raw.lang).split(' ').forEach((w) => w && course.lexicon.add(w));
  }

  // Transfer items: lines of a unit's story, practised cold after the story has been read. They are
  // sentences the learner was never taught as items — known words in new combinations — which is where
  // knowing a list turns into using a language. Not part of unit.items: they are never "introduced".
  course.transfer = [];
  // A story line that contains a whole taught item is also right with that item's other wordings ("Tengo que
  // irme" ↔ "Me tengo que ir"). Every wording the item accepts — its target and each alternative — stands for
  // each of the others, so a line that says an alternative is right with the target and the other alternatives
  // too ("A sinistra e dritto" ↔ "…e diritto": sempre dritto lists both). Only an item's own wordings — never
  // "similar" groups, which can differ.
  const bare = (s) => s.replace(/[.!?¡¿…]+$/u, '').replace(/^[¡¿]/u, '').trim();
  // (with the item's kind of sentence: a question, "?", or a statement, "." or "!" — "Tudo bem?" asks, the line's
  // "Tudo bem." answers, and "Como você está?" is no answer)
  const kindOf = (t) => (/\?\s*$/.test(t) ? '?' : /[.!]\s*$/.test(t) ? '.' : '');
  // (phrase: an item in lower case with no stop of its own — todo recto, sempre dritto, mi madre — made to slot into
  // a sentence; any other item is a sentence of its own: "Quem é?", "Me gusta.", "Excusez-moi, où est le métro ?")
  const withAlts = course.items.filter((it) => it.alt.length && it.k !== 'l' && it.words >= 2)
    .map((it) => Object.assign([...new Set([it.t, ...it.alt].map(bare).filter(Boolean))], { kind: kindOf(it.t), phrase: !kindOf(it.t) && /^\p{Ll}/u.test(bare(it.t)) }))
    .filter((set) => set.length > 1);
  // (which of them a line may hold, by the first word of each wording: a wording is found only where its first word
  // stands whole in the line — the pre-check of altsOf, below — so only those are tried, in their order)
  const firstRun = (x) => (/\p{L}+/u.exec(x)?.[0] || '').toLowerCase();
  const setsByWord = new Map();
  withAlts.forEach((set, k) => {
    for (const core of set) {
      const w = firstRun(core);
      const list = setsByWord.get(w) || setsByWord.set(w, []).get(w);
      if (list[list.length - 1] !== k) list.push(k);
    }
  });
  const setsIn = (line) => {
    if (scanAll) return withAlts;
    const ks = new Set(setsByWord.get('') || []);
    for (const w of new Set(line.toLowerCase().match(/\p{L}+/gu) || [])) for (const k of setsByWord.get(w) || []) ks.add(k);
    return [...ks].sort((a, b) => a - b).map((k) => withAlts[k]);
  };
  // One-word pairs the course itself accepts for each other — a man's and a woman's form, or two
  // spellings that sound the same (fatigué / fatiguée, contento / contenta, ami / amie): in a conversation
  // line the learner may say either. A pair taught as a one-word item (allí / allá, Tschüs / Tschüss) is
  // that word's other form anywhere (free). A pair from a word inside a longer item keeps where it was
  // taught (ctx: the words on either side of it), because it may be right only there: "Fala mais devagar"
  // may be "Fale mais devagar" (a request), but "Você fala português?" is never "Você fale…".
  const pairs = new Map();
  const note = (x, y, own, ctx) => {
    const m = pairs.get(x) || pairs.set(x, new Map()).get(x);
    const p = m.get(y) || { own: false, free: false, ctx: [] };
    p.own ||= own;
    if (!ctx) p.free = true;
    else if (!p.ctx.some((c) => c.prev === ctx.prev && c.next === ctx.next)) p.ctx.push(ctx);
    m.set(y, p);
  };
  for (const it of course.items) {
    const tw = it.t.split(/\s+/);
    for (const other of [...it.alt, ...it.hom]) {
      const ow = other.split(/\s+/);
      if (ow.length !== tw.length) continue;
      const diff = tw.map((w, k) => k).filter((k) => tw[k] !== ow[k]);
      if (diff.length !== 1) continue;
      const strip = (w) => w.replace(/[.,!?¡¿…]+/g, '');
      const a = strip(tw[diff[0]]), b = strip(ow[diff[0]]);
      // only a change at the end of the word (the gender ending), not a different word
      if (!a || !b || a === b || a.slice(0, 3).toLowerCase() !== b.slice(0, 3).toLowerCase()) continue;
      // (from a one-word item such as "Enchanté." / "Obrigado.": a word about the speaker)
      const own = tw.length === 1;
      const ctx = own ? null : wordAt(it.t, diff[0]);
      for (const [x, y] of [[a, b], [b, a]]) note(x, y, own, ctx);
    }
  }
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tokens = (x) => x.split(/\s+/).filter(Boolean);
  // A one-word change that only makes an adjective or noun agree (bonito / bonita, fatigué / fatiguée)
  // is right only where the speaker talks about themselves (FIRST_PERSON below) or in a word about the
  // speaker (Enchanté / Enchantée); a plural only where no singular article stands before it (zwei Biere,
  // not ein Biere). Verb forms and spellings (hab / habe, Tschüs / Tschüss, Fala / Fale) are not endings.
  const gender = (a, b) => [[a, b], [b, a]].some(([p, q]) => {
    const [x, y] = [p.toLowerCase(), q.toLowerCase()];
    if (x.length < 3) return false;
    if (/o$/.test(x) && y === x.slice(0, -1) + 'a') return true;
    if (/os$/.test(x) && y === x.slice(0, -2) + 'as') return true;
    return lid === 'fr' && y === x + 'e' && /[éitdn]$/.test(x);
  });
  const plural = (a, b) => {
    const [x, y] = [a.toLowerCase(), b.toLowerCase()].sort((p, q) => p.length - q.length);
    return x.length >= 3 && (y === x + 'e' || y === x + 's' || y === x + 'es' || y === x + 'n');
  };
  const SINGULAR = /^(un|una|uno|une|um|uma|ein|eine|einen|einem|einer|el|la|le|il|lo|o|a|der|die|das|den|dem)$/i;
  const before = (line, at) => (line.slice(0, at).trim().split(/\s+/).pop() || '').replace(/[^\p{L}]/gu, '');
  const allowed = (a, b, line, at, own) => {
    if (gender(a, b)) return !!own;
    if (plural(a, b) && SINGULAR.test(before(line, at))) return false;
    return true;
  };
  // One-word items that are each other's other gender (Obrigado / Obrigada) are words about the speaker.
  const single = course.items.filter((it) => it.k !== 'l' && it.t.trim().split(/\s+/).length === 1).map((it) => it.t.replace(/[.,!?¡¿…]/g, ''));
  for (const a of single) for (const b of single) {
    if (a !== b && gender(a, b)) note(a, b, true, null);
  }
  // Where a pair may be swapped in a line: a gender ending about the speaker, or a one-word item's other form,
  // anywhere (allowed, below, still applies); any other pair only where the word stands as it did in the
  // item — after the same word (ich hab / ich habe, una reserva / una reservación). At the start of a
  // sentence the next word must be the item's too: there a request and a question look alike ("Fala mais
  // devagar" → "Fale mais devagar", but "Fala inglês?" stays a question).
  const inPlace = (a, b, p, line, at) => {
    if (p.free || gender(a, b)) return true;
    const here = around(line, at, a.length);
    return p.ctx.some((c) => c.prev === here.prev && (c.prev !== null || c.next === here.next));
  };
  // Real word forms of the language the course does not teach (ótima, занята): a gender swap may land on one.
  const formsSet = new Set(wordsOf(FORMS[raw.id] || '', raw.lang).split(' ').filter(Boolean));
  // Where an item's wording sits in a line, at [at, at + len): whether it opens a clause (the line's start, a stop,
  // a comma or a dash, or "and" / "but" before it) and whether it ends one (a stop, the line's end, "and" / "but",
  // or a comma or dash after which no clause hangs on it); `hangs`: a clause that does follow ("Ich weiß nicht,
  // ob…", "No sé si…"); `prev`: the word before it.
  const subord = SUBORD[lid] || new Set(), subordBare = SUBORD_BARE[lid] || new Set(), coord = COORD[lid] || new Set(), wh = WH_WORDS[lid] || new Set();
  const placeOf = (line, at, len) => {
    const pre = line.slice(0, at), post = line.slice(at + len);
    const prev = (/([\p{L}]+)[^\p{L}]*$/u.exec(pre) || [])[1] || '';
    const opens = /(^|[.!?…:;,—–])\s*[¡¿«"„“(]*$/u.test(pre) || (coord.has(prev.toLowerCase()) && /^[\p{L}]+\s+$/u.test(pre.slice(pre.lastIndexOf(prev))));
    const next = /^\s*([,;:—–])?\s*[¿¡«"„“(]*([\p{L}]+)?/u.exec(post);
    const hangs = !!(next[2] && (next[1] ? subord : subordBare).has(next[2].toLowerCase()));
    const ends = /^\s*([.!?…]|$)/u.test(post) || (!!next[1] && !hangs) || (!next[1] && !!next[2] && coord.has(next[2].toLowerCase()));
    const sentence = /(^|[.!?…:;])\s*[¡¿«"„“(]*$/u.test(pre) && /^\s*([.!?…]|$)/u.test(post);
    return { opens, ends, hangs, sentence, prev: prev.toLowerCase() };
  };
  // (two spellings of one word: dritto / diritto, Tschüs / Tschüss — not claro / vale, nor another ending: Excusez-moi /
  // Excuse-moi, perdona / perdone, Fala / Fale are another person, mood or register)
  const otherSpelling = (x, y) => {
    const p = x.split(/[-‐‑'’]/), q = y.split(/[-‐‑'’]/);
    const d = p.length === q.length ? p.map((_, k) => k).filter((k) => p[k] !== q[k]) : [];
    if (d.length !== 1) return false;
    const [u, v] = [p[d[0]], q[d[0]]];
    return !!u && !!v && u[0] === v[0] && distance(u, v) <= 2 && (u.slice(-2) === v.slice(-2) || u === v + v.slice(-1) || v === u + u.slice(-1));
  };
  // (the words of one wording at the start or the end of another's: "un café" / "café", "Come si chiama" / "Come
  // si chiama lui")
  const edgeOf = (p, q) => {
    const [long, short] = p.length > q.length ? [p, q] : [q, p];
    return long.length !== short.length && (short.every((w, k) => long[k] === w) || short.every((w, k) => long[long.length - short.length + k] === w));
  };
  // (a word of the line in its other gender — "Tu es allée où" → "Où tu es allé" — is not another wording of it)
  const regendered = (p, q) => q.some((y) => !p.includes(y) && p.some((x) => x !== y && gender(x.replace(/[^\p{L}]/gu, ''), y.replace(/[^\p{L}]/gu, ''))));
  // cap: how many wordings at most (the line's own listed ones always kept): 12 for a conversation line, more for
  // a scene's answers (lineVariants, below).
  const altsOf = (line, listed = [], cap = 12) => {
    const out = [];
    const lowLine = line.toLowerCase();
    for (const set of setsIn(line)) {
      for (const core of set) {
        // The item's words as whole words of the line ("Me gusta" is not inside "Me gustaría"), as written or with
        // the capital that opens a sentence ("todo recto" in "Todo recto y a la derecha").
        const big = core[0] !== core[0].toUpperCase() ? core[0].toUpperCase() + core.slice(1) : null;
        // (both patterns below are case-sensitive and hold the words as they are: a line without them cannot match,
        // and is passed over without building them — the start-up cost of every course was here)
        if (!scanAll && !line.includes(core) && !(big && line.includes(big))) continue;
        let m = RX(`(^|[^\\p{L}])${esc(core)}(?=$|[^\\p{L}])`, 'u').exec(line), capital = false;
        if (!m && big) { m = RX(`(^|[.!?…]\\s+[¡¿]?|^[¡¿])${esc(big)}(?=$|[^\\p{L}])`, 'u').exec(line); capital = !!m; }
        if (!m) continue;
        const at = m.index + m[1].length;
        // (part of a longer wording of the same item that the line says — "dritto" of "sempre dritto", "C'est quoi"
        // of "C'est quoi, ça": that one is the line's)
        // (a wording the line does not hold in any case is passed over first)
        const within = set.some((o) => o.length > core.length && (scanAll || lowLine.includes(o.toLowerCase())) && [...line.matchAll(RX(`(^|[^\\p{L}])(${esc(o)})(?=$|[^\\p{L}])`, 'giu'))]
          .some((x) => x.index + x[1].length <= at && at + core.length <= x.index + x[1].length + x[2].length));
        if (within) continue;
        // (a question said as a statement — "Tudo bem." for "Tudo bem?", "Alles gut!" — takes the wordings that
        // say both, "Tudo bom", "Alles in Ordnung", never one that asks: "Como você está?")
        const stop = /[.!?…]/u.exec(line.slice(at + core.length));
        const asks = !!set.kind && !!stop && (stop[0] === '?' ? '?' : '.') !== set.kind;
        const place = placeOf(line, at, core.length);
        const ca = tokens(core).map((w) => w.toLowerCase());
        for (const a of set) {
          if (a === core) continue;
          const aa = tokens(a).map((w) => w.toLowerCase());
          const diff = ca.length === aa.length ? ca.map((w, k) => k).filter((k) => ca[k] !== aa[k]) : null;
          // A word alone stands only for its other spelling (dritto / diritto): café, Voy or Bitte are in too many
          // other lines. An alternative never grows into a longer wording — "Come si chiama?" is said of her too, so
          // it never takes the "lui" of "Come si chiama lui?" — nor its word in the other gender ("Tu es allée où"
          // is never "Où tu es allé").
          if (ca.length === 1 && !(aa.length === 1 && otherSpelling(ca[0], aa[0]))) continue;
          if (asks && aa.some((w) => wh.has(w.replace(/[^\p{L}]/gu, '')) && !ca.includes(w))) continue;
          if (core !== set[0] && ((aa.length > ca.length && edgeOf(ca, aa)) || regendered(ca, aa))) continue;
          // Another wording fits where the item's words are a whole clause, bounded by the line's punctuation or by
          // "and" / "but" ("Es geht.", "Studio italiano e capisco"). Inside a longer clause an item that is a sentence
          // of its own never has a word swapped where it meets the rest of the clause: "Quem é ela?" is never "Quem
          // fala ela?" (from "Quem é?" / "Quem fala?"), "Quanto custa um café?" not "Quanto é um café?". A wording
          // fits there only where it keeps the words that meet the rest of the line ("Estudio español aquí" →
          // "Estoy aprendiendo español aquí", "¿Qué tal estuvo la fiesta de Marta?" → "¿Cómo fue la fiesta de
          // Marta?") — never before a clause that hangs on it or after "ob", "que", "si": not "Geht so ihm nicht so
          // gut", "Keine Ahnung, ob Anna kommt", "Me encanta que vengas" for "Me gusta que vengas".
          // (a phrase in lower case — todo recto, sempre dritto, mi madre — is made to slot into a sentence: there a
          // word for a word fits anywhere, "Vada sempre dritto per…" → "sempre diritto", and the words before it do
          // not count: "Sigue todo recto y…" → "Sigue todo derecho y…"; a word's other spelling fits anywhere: "A
          // sinistra e dritto" → "…e diritto")
          // (one that only adds or drops words at its edge, only where the item's words are a whole sentence:
          // "Un caffè?" → "Caffè?", but not "Vorrei una pizza e birra" nor "Signora, Le va…, signora?")
          const edge = edgeOf(ca, aa);
          const whole = edge ? place.sentence : place.opens && place.ends;
          const word = !!diff && diff.length === 1;
          const spelling = ca.length === 1 && word;
          const keeps = !place.hangs && !subord.has(place.prev) && !edge
            && (place.opens || set.phrase || aa[0] === ca[0]) && (place.ends || aa[aa.length - 1] === ca[ca.length - 1]);
          if (!whole && !spelling && !(set.phrase && word) && !keeps) continue;
          const strip = (w) => w.replace(/[.,!?¡¿…]/g, '');
          if (word && !allowed(strip(tokens(core)[diff[0]]), strip(tokens(a)[diff[0]]), line, at + core.split(/\s+/).slice(0, diff[0]).join(' ').length, ca.length <= 1)) continue;
          const put = capital ? a[0].toUpperCase() + a.slice(1) : a;
          out.push(line.slice(0, at) + put + line.slice(at + core.length));
        }
      }
    }
    // Every occurrence where the pair fits at once, keeping each one's capital ("Obrigada, obrigada!",
    // never "Obrigada, obrigado").
    for (const [a, others] of pairs) {
      // (the same pre-check, without case: a line that does not hold the word in any case is passed over)
      if (!scanAll && !lowLine.includes(a.toLowerCase())) continue;
      const re = RX(`(^|[^\\p{L}])${esc(a)}(?=$|[^\\p{L}])`, 'giu');
      const m = RX(re.source, 'iu').exec(line);
      if (!m) continue;
      // (Perdona is "tú": not in a line that speaks to "usted")
      const usted = /\b(usted|puede|podría|quiere|sabe|tiene)\b/i.test(line);
      for (const [b, p] of others) {
        if (!allowed(a, b, line, m.index + m[1].length, p.own) || (usted && /^perdona$/i.test(b))) continue;
        let swapped = false;
        const next = line.replace(re, (all, pre, at) => {
          if (!inPlace(a, b, p, line, at + pre.length)) return all;
          swapped = true;
          return pre + (all.slice(pre.length)[0] === all.slice(pre.length)[0].toUpperCase() ? b[0].toUpperCase() + b.slice(1) : b.toLowerCase());
        });
        if (swapped) out.push(next);
      }
    }
    // After "I am" the learner speaks of themselves: a woman's ending is right too (Je suis contente).
    // Only an adjective: a lowercase word of four letters or more whose feminine is itself a real word
    // (not "sono io" → "ia", "sou o Pedro" → "a Pedro", "sono otto" → "otta").
    const me = FIRST_PERSON[lid];
    if (me) {
      const real = (w) => course.lexicon.has(normalize(w, raw.lang)) || formsSet.has(normalize(w, raw.lang)) || (lid === 'ru' && RU_GENDER.has(w));
      const swap = (text) => otherGender(lid, text, real);
      // (the line itself, and each other wording of it: "Je suis fatiguée. J'aimerais un café.")
      for (const text of [line, ...listed, ...out]) { const x = swap(text); if (x !== text) out.push(x); }
    }
    // How the language is spoken, accepted and never required: French without its "ne" ("Ça va pas"),
    // Brazilian pra / pro / tô / tá. The line's own first, so that the cap keeps them.
    const spoken = SPOKEN[lid];
    const own = spoken ? spoken(line) : [];
    const more = spoken ? [...listed, ...out].flatMap(spoken) : [];
    // (none that speaks to someone in two registers where the line speaks in one: REGISTER)
    const oneVoice = !mixesRegister(lid, line);
    const fits = (x) => !oneVoice || !mixesRegister(lid, x);
    // (the wordings the data lists for the line come first, whatever the cap)
    return [...new Set([...listed, ...[...own, ...out, ...more].filter(fits)])].filter((x) => x !== line).slice(0, Math.max(cap, listed.length));
  };
  // The other wordings of any sentence of the course's own, found as for a conversation line: a taught item's other
  // wordings, French without its "ne", Brazilian pra / tô, the speaker's other gender after "I am" (js/scenes.js:
  // a scene's listed answers). Up to cap of them; nothing is stored.
  course.lineVariants = (text, cap = 24) => (typeof text === 'string' && text.trim() ? altsOf(text, [], cap) : []);
  const taken = { t: new Set(course.items.map((i) => normalize(i.t, raw.lang))), en: new Set(course.items.map((i) => i.en)), he: new Set(course.items.map((i) => i.he)) };
  // Everyone who speaks in a conversation of this course: a name in a line is not a word to practise.
  const people = new Set(Object.values(stories).flatMap((st) => st.lines.map((l) => normalize(l.who || '', raw.lang))).filter(Boolean));
  // (kept: the contrast card tells a name the learner swapped for their own from a word they got wrong)
  course.people = people;
  // …and every name and place of its texts, word by word (namesOf): never the gap of a line.
  course.names = namesOf(course, stories);
  for (const unit of course.units) {
    unit.transfer = [];
    if (!unit.story) continue;
    const picked = pickLines(unit, course, raw.lang, people, taken);
    for (const { l, i, n } of picked) {
      if (taken.t.has(normalize(l.t, raw.lang))) continue;
      taken.t.add(normalize(l.t, raw.lang)); taken.en.add(l.en); taken.he.add(l.he);
      // (other wordings the data lists for the line, `alt`, come first: data/FORMAT.md)
      const listed = lineAlts(l);
      // (hf / hm: the line's Hebrew prompt for a woman, and for a man where `he` is a woman's — "אני צמאה" — when the
      // learner says it as their own: engine promptOf; data/FORMAT.md)
      const prompt = (x) => (typeof x === 'string' && x.trim() && x !== l.he ? x : null);
      const item = {
        id: `${unit.id}:~${i}`, unit: unit.id, t: l.t, en: l.en, he: l.he, hf: prompt(l.hf), hm: prompt(l.hm),
        n: null, alt: altsOf(l.t, listed), hom: [], say: null, st: l.st || null, k: 's', words: n, x: true,
      };
      // The gap word: the longest word that is no name or place (gapWord).
      item.c = gapWord(l.t, course.names, raw.lang);
      // gt: the line as a man and as a woman says it, where it speaks of the speaker in either and its other wordings
      // hold both ("Tô cansado…" / "Tô cansada…"): said from its meaning, the answer screen shows the learner's own
      // (js/views/session.js drillModel), as for a drill.
      item.gt = drillGenders(lid, { to: l.t, alt: item.alt }, raw.lang);
      for (const s of [l.t, ...listed]) wordsOf(s, raw.lang).split(' ').forEach((w) => w && course.lexicon.add(w));
      unit.transfer.push(item);
      course.transfer.push(item);
      course.byId[item.id] = item;
    }
  }
  for (const w of wordsOf(FORMS[raw.id] || '', raw.lang).split(' ')) if (w) course.lexicon.add(w);
  // similar: groups of near-synonymous item ids → for each id, the set of ids never used as its distractors
  const groups = raw.similar || [];
  course.similar = {};
  for (const g of groups) for (const id of g) for (const other of g) if (other !== id) (course.similar[id] ||= new Set()).add(other);
  // replies: question item id → what answers it, for the step where a heard question is answered in the
  // language: item ids ("¿Cómo te llamas?" → "Me llamo Dani.") and short answers people really give that
  // are not items of their own ({ t: 'Oui, un peu.', en, he }), marked lit.
  course.replies = {};
  for (const [q, list] of Object.entries(raw.replies || {})) {
    const answers = list.map((r) => (typeof r === 'string' ? course.byId[r]
      : r && r.t ? { id: null, lit: true, t: r.t, en: r.en || '', he: r.he || '', alt: r.alt || [], hom: [], st: null } : null)).filter(Boolean);
    if (course.byId[q] && answers.length) course.replies[q] = answers;
  }
  return course;
}

// Which lines of a unit's conversation come back as sentences to say or write yourself (at most three, or
// as many as the data flags, up to five). A line flagged use: true is taken first: the content writer says
// it is worth saying. The others are scored, so that a line built from what was taught wins over one that
// only works inside the scene:
//   + each taught item of two words or more said whole in the line ("De nada. ¡Hasta luego, Luis!"), the
//     taught words in it, and a speaker saying how they are ("Estoy un poco perdido");
//   − names, interjections and repeated words ("¡Dani, por favor!", "Sí, sí");
//   − a one-word question ("¿Ahora?"), and more for a pronoun asked back ("¿Yo? No, Luis. Soy de aquí.");
//   − a line that starts by asking back what was just said ("¿Buenos días? No, Luis. ¡Buenas tardes!",
//     "¿Mañana? ¿No es hoy?"): that question only makes sense inside the scene, so the line is scored on
//     what follows it alone ("A praia? Segue em frente e à direita." still earns its place).
// Only a line that scores above zero is taken, and never one that is mostly names ("¡Dani, por favor!").
// The lines left out stay in the conversation, heard and read, but are not practised as the learner's own.
// Never: a line wrong on purpose (nx), one quoting a word, or one that repeats an item or its prompt.
export function pickLines(unit, course, lang, people = new Set(), taken = { t: new Set(), en: new Set(), he: new Set() }) {
  const lines = unit.story.lines;
  const toks = (t) => wordsOf(t, lang).split(' ').filter(Boolean);
  const cast = new Set([...people, ...lines.map((l) => normalize(l.who || '', lang)).filter(Boolean)]);
  // taught items so far, as word sequences: those of two words or more, and single words
  const upTo = course.items.filter((it) => it.k !== 'l' && course.unitById[it.unit].index <= unit.index).map((it) => toks(it.t));
  const has = (ws, seq) => ws.some((_, k) => seq.every((w, j) => ws[k + j] === w));
  const scored = lines.map((l, i) => {
    const all = toks(l.t), n = all.length;
    // the line's sentences; a first one that only asks back what was just said does not count for the line
    const sentences = l.t.split(/(?<=[.!?…])\s+/).map((x) => ({ q: /\?\s*$/.test(x), ws: toks(x) })).filter((x) => x.ws.length);
    const prev = i ? new Set(toks(lines[i - 1].t)) : new Set();
    const echo = i > 0 && sentences.length > 0 && sentences[0].q && sentences[0].ws.every((w) => prev.has(w));
    const ws = echo ? sentences.slice(1).flatMap((x) => x.ws) : all;
    const names = all.filter((w) => cast.has(w)).length;
    const filler = ws.filter((w) => cast.has(w) || INTERJECTIONS.has(w)).length + ws.length - new Set(ws).size;
    const content = new Set(ws.filter((w) => w.length >= 2 && !cast.has(w) && !INTERJECTIONS.has(w) && course.lexicon.has(w))).size;
    // (the two longest taught items in it, each worth its length plus one: a longer whole phrase counts more)
    const chunks = upTo.filter((seq) => seq.length >= 2 && has(ws, seq)).map((seq) => seq.length + 1).sort((a, b) => b - a).slice(0, 2).reduce((a, b) => a + b, 0);
    const askedBack = sentences.some((x) => x.q && x.ws.length === 1 && PRONOUN_Q.has(x.ws[0]));
    const oneWordQ = sentences.filter((x) => x.q && x.ws.length === 1).length;
    const odd = names * 3 >= n;
    // (a line where the speaker says how they are is one the learner can say of themselves)
    const aboutMe = FIRST_PERSON[langOf(course)]?.re.test(l.t) ? 2 : 0;
    const score = chunks + content + aboutMe - 2 * filler - 2 * oneWordQ - (askedBack ? 4 : 0) - (echo ? sentences[0].ws.length : 0);
    return { l, i, n, score, odd, use: l.use === true };
  }).filter(({ l, n, use }) => !l.nx && !/[“”«»"„]/.test(l.t) && n >= (use ? 2 : 3) && (use || n <= 9)
      && !taken.t.has(normalize(l.t, lang)) && !taken.en.has(l.en) && !taken.he.has(l.he));
  const flagged = scored.filter((x) => x.use);
  const others = scored.filter((x) => !x.use && !x.odd && x.score > 0).sort((a, b) => b.score - a.score || b.n - a.n);
  const limit = Math.min(5, Math.max(3, flagged.length));
  const keep = new Set([...flagged, ...others].slice(0, limit).map((x) => x.i));
  return scored.filter((x) => keep.has(x.i));
}

// The wordings a conversation line is right in when the learner says it in a part they play (js/views/story.js):
// the line, the wordings its data lists (`alt`), and — where it is practised as a sentence of the learner's own —
// the other wordings found for it (its transfer item). n: the line's place in the conversation.
export function lineTargets(course, unit, n) {
  const l = unit?.story?.lines?.[n];
  if (!l) return [];
  return [...new Set([l.t, ...(Array.isArray(l.alt) ? l.alt : []), ...(course.byId?.[`${unit.id}:~${n}`]?.alt || [])]
    .filter((x) => typeof x === 'string' && x.trim()))];
}

// The learner's own sentences (B3, B8: a correction from a real conversation, a "word I needed"), saved in
// cs.ext.own.items as { key, t, en?, he?, from?, ts } by engine addOwnItem: made items of the course for this
// learner — id `<course>-own:<key>`, unit `<course>-own` (no unit of the course: no explanation, no story).
// Nobody has checked them, so they never join the lexicon that tells a wrong word from a typo, and the
// screens mark them "yours, not checked" (own: true). A meaning in one interface language stands in for the
// other. Called again whenever the list may have changed: cheap when it has not.
const OWN_KEY = /^[a-z0-9_]{1,40}$/;
export function registerOwn(course, items = []) {
  const list = Array.isArray(items) ? items : [];
  const sig = list.map((o) => (o && typeof o === 'object' ? [o.key, o.t, o.en, o.he].join('\u0001') : '')).join('\u0002');
  if (course.ownSig === sig) return course.ownItems;
  for (const it of course.ownItems || []) if (course.byId[it.id] === it) delete course.byId[it.id];
  const unit = `${course.id}-own`;
  course.ownItems = [];
  for (const o of list) {
    if (!o || !OWN_KEY.test(o.key) || typeof o.t !== 'string' || !o.t.trim()) continue;
    const id = `${unit}:${o.key}`;
    if (course.byId[id]) continue;
    const t = o.t.trim().replace(/\s+/g, ' ');
    const words = t.split(' ');
    const en = (typeof o.en === 'string' && o.en.trim()) || (typeof o.he === 'string' && o.he.trim()) || '';
    const he = (typeof o.he === 'string' && o.he.trim()) || en;
    const item = {
      id, unit, t, en, he, n: null, alt: [], hom: [], say: null, st: null, g: null, hf: null, me: null,
      k: words.length <= 2 ? 'w' : 's', words: words.length, own: true, from: typeof o.from === 'string' ? o.from : '',
    };
    if (words.length >= 3) item.c = clozeOf(t);
    course.byId[id] = item;
    course.ownItems.push(item);
  }
  course.ownSig = sig;
  return course.ownItems;
}

// ── Loading a course (PROD-2) ────────────────────────────────────────────────────────────────────────────
// The app starts with the catalogue only. A course's data files (about a megabyte each) are imported the first
// time it is needed — the course the learner is on, before the first screen (js/app.js); one picked in the
// language picker — then built once and kept: COURSES holds every course loaded so far, and COURSES[id] is the
// synchronous way to it for the code that runs after it was loaded (every screen of the current course).
// COURSE_LIST: the same courses in the catalogue's order. Tests and tools take every course with one await:
// loadAll().
export { CATALOGUE };
export const COURSES = {};
export const COURSE_LIST = [];
// The catalogue's entry for a course id, or null.
export const courseInfo = (id) => CATALOGUE.find((c) => c.id === id) || null;
// The part of a course a data file holds, from its name (the catalogue lists them: data/es.js, data/es2.js,
// data/es-stories.js … data/forms/es.js).
const PART = [[/\/forms\/[^/]+\.js$/, FORMS], [/-stories\.js$/, STORIES], [/-library\.js$/, LIBRARY], [/-scenes\.js$/, SCENES],
  [/-sounds\.js$/, SOUNDS], [/-words\.js$/, WORDS], [/\d\.js$/, MORE_UNITS]];
const loading = {};
// A file whose import failed, with its tries: the browser keeps a failed module import for good (the same address
// fails again even online), so the next try asks for it under an address of its own (?try=1; the server and the
// service worker's cache ignore the query).
const failed = {};
const importData = (f) => import(`../${f}${failed[f] ? `?try=${failed[f]}` : ''}`).catch((err) => {
  failed[f] = (failed[f] || 0) + 1;
  throw err;
});
// A page and the course files it builds must be of one build. Once a new build's service worker has taken this page
// over (sw.js: it installs, takes charge of the open pages and deletes the cache of the build before), every course
// file comes from the new build while the code running here is the old one; before PROD-2 all data came with the
// code at start-up, so no page ever mixed two builds. From then on loadCourse builds no course that is not built
// already: it refuses with err.newBuild (one being loaded at that moment too), and the app reloads the page instead
// (js/app.js, js/views/onboarding.js), which starts on the new build's code and data together, on the same screen
// (progress is saved as it is made). A page that started without a worker in charge (a first visit) is first taken
// over by the worker it registered, of the build it was served from: only a second worker after that is a new build.
export let newBuild = false;
if (typeof navigator !== 'undefined' && navigator.serviceWorker) {
  let changes = navigator.serviceWorker.controller ? 1 : 0;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (++changes > 1) newBuild = true; });
}
const refused = () => Object.assign(new Error('a new build of the app took over this page: reload it'), { newBuild: true });
// → Promise of the built course. The same promise to every caller while it loads; a failure (offline, and the
// course not cached yet; a new build, err.newBuild) is not kept, so the next call tries again.
export function loadCourse(id) {
  if (COURSES[id]) return Promise.resolve(COURSES[id]);
  const info = courseInfo(id);
  if (!info) return Promise.reject(new Error(`no course ${id}`));
  if (newBuild) return Promise.reject(refused());
  return (loading[id] ||= Promise.all(info.files.map(importData)).then((mods) => {
    if (newBuild && !COURSES[id]) throw refused();
    let raw = null;
    MORE_UNITS[id] = [];
    info.files.forEach((f, k) => {
      const part = PART.find(([re]) => re.test(f))?.[1];
      if (part === MORE_UNITS) MORE_UNITS[id].push(mods[k].default);
      else if (part) part[id] = mods[k].default;
      else raw = mods[k].default;
    });
    if (!COURSES[id]) {
      COURSES[id] = buildCourse(raw);
      // (both in the catalogue's order, whichever loaded first)
      const loaded = CATALOGUE.map((c) => COURSES[c.id]).filter(Boolean);
      for (const c of loaded) { delete COURSES[c.id]; COURSES[c.id] = c; }
      COURSE_LIST.splice(0, COURSE_LIST.length, ...loaded);
    }
    return COURSES[id];
  }).finally(() => { delete loading[id]; }));
}
// How far a learner is in a course (Settings, "Your languages"): the items met of its items, from cs.intro. Exact for
// a loaded course; for another, its unit items are counted by their ids (es01:hola — not a conversation line
// es01:~2, a drill es02:d:…, a words-lane word es-w:… or an own sentence es-own:…) out of the catalogue's total,
// so that the screen needs no other course's data. → { met, of }
export function itemsMet(id, intro = {}) {
  const course = COURSES[id];
  if (course) return { met: course.items.filter((i) => intro[i.id]).length, of: course.items.length };
  const of = courseInfo(id)?.items || 0;
  const unitItem = new RegExp(`^${escRe(id)}\\d+:[a-z0-9_]+$`);
  return { met: Math.min(of, Object.keys(intro || {}).filter((k) => unitItem.test(k)).length), of };
}
// Every course of the catalogue (tests, tools). → { COURSES, COURSE_LIST }
export async function loadAll() {
  await Promise.all(CATALOGUE.map((c) => loadCourse(c.id)));
  return { COURSES, COURSE_LIST };
}
