// Loads the course data files and indexes them for the engine.

import es from '../data/es.js';
import de from '../data/de.js';
import ru from '../data/ru.js';
import it from '../data/it.js';
import pt from '../data/pt.js';
import fr from '../data/fr.js';
import es2 from '../data/es2.js';
import de2 from '../data/de2.js';
import fr2 from '../data/fr2.js';
import it2 from '../data/it2.js';
import pt2 from '../data/pt2.js';
import ru2 from '../data/ru2.js';
import esStories from '../data/es-stories.js';
import deStories from '../data/de-stories.js';
import ruStories from '../data/ru-stories.js';
import frStories from '../data/fr-stories.js';
import itStories from '../data/it-stories.js';
import ptStories from '../data/pt-stories.js';
import esForms from '../data/forms/es.js';
import deForms from '../data/forms/de.js';
import frForms from '../data/forms/fr.js';
import itForms from '../data/forms/it.js';
import ptForms from '../data/forms/pt.js';
import { normalize, words as wordsOf } from './grade.js';

const MORE_UNITS = { es: [es2], de: [de2], fr: [fr2], it: [it2], pt: [pt2], ru: [ru2] };
// "I am" + an adjective (with an optional "very"), per language, and the adjective's feminine.
const FIRST_PERSON = {
  // (fem: the other gender's form — feminine for a masculine word, masculine for a feminine one)
  fr: { re: /(\b[Jj]e suis (?:très |pas |un peu )?)(\p{L}+)/u, fem: (w) => (/ée$|te$/.test(w) ? w.slice(0, -1) : /euse$/.test(w) ? w.slice(0, -3) + 'x' : /[éti]$/.test(w) ? w + 'e' : /eux$/.test(w) ? w.slice(0, -1) + 'se' : null) },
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
// Words that carry no content of their own in a story line.
const INTERJECTIONS = new Set(['ok', 'okay', 'oh', 'ah', 'eh', 'euh', 'hm', 'hmm', 'mmm', 'ay', 'uf', 'uff', 'oi', 'ops', 'ой', 'ах', 'ну']);
const STORIES = { es: esStories, de: deStories, ru: ruStories, fr: frStories, it: itStories, pt: ptStories };
// Real word forms the course does not teach (other persons, tenses, plurals, look-alikes). They join
// the lexicon, whose only job is to tell a wrong word from a typing slip.
const FORMS = { es: esForms, de: deForms, fr: frForms, it: itForms, pt: ptForms };

function build(raw) {
  const course = { ...raw, units: [], items: [], byId: {}, unitById: {}, lexicon: new Set() };
  let all = raw.units.concat(...(MORE_UNITS[raw.id] || []).map((part) => part.units));
  // order: the teaching order, when it differs from the order of the file (ids never change, so
  // progress is kept when units move).
  if (Array.isArray(raw.order)) {
    const pos = new Map(raw.order.map((id, i) => [id, i]));
    all = all.slice().sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 1e9) - (pos.has(b.id) ? pos.get(b.id) : 1e9));
  }
  all.forEach((u, index) => {
    // story: a short dialogue (or text) made of words taught so far, unlocked after the unit
    const unit = { id: u.id, index, title: u.title, pattern: u.pattern, items: [], story: STORIES[raw.id]?.[u.id] || null };
    for (const [key, t, en, he, x = {}] of u.items) {
      const words = t.trim().split(/\s+/);
      const item = {
        id: `${u.id}:${key}`, unit: u.id, t, en, he,
        n: x.n || null, alt: x.alt || [], hom: x.hom || [], say: x.say || null, st: x.st || null,
        k: x.k || (words.length <= 2 ? 'w' : 's'),
        words: words.length,
      };
      if (item.k !== 'l' && words.length >= 3) {
        item.c = x.c || words.map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
          .reduce((a, b) => (b.length >= a.length ? b : a), '');
      }
      if (item.k !== 'l') {
        for (const s of [t, ...item.alt, ...item.hom]) wordsOf(s, raw.lang).split(' ').forEach((w) => w && course.lexicon.add(w));
      }
      unit.items.push(item);
      course.items.push(item);
      course.byId[item.id] = item;
    }
    course.units.push(unit);
    course.unitById[unit.id] = unit;
  });

  // Transfer items: lines of a unit's story, practised cold after the story has been read. They are
  // sentences the learner was never taught as items — known words in new combinations — which is where
  // knowing a list turns into using a language. Not part of unit.items: they are never "introduced".
  course.transfer = [];
  // A story line that contains a whole taught item is also right with that item's own alternatives
  // ("Tengo que irme" ↔ "Me tengo que ir"). Only an item's alts — never "similar" groups, which can differ.
  const withAlts = course.items.filter((it) => it.alt.length && it.k !== 'l' && it.words >= 2)
    .map((it) => ({ core: it.t.replace(/[.!?¡¿…]+$/u, '').replace(/^[¡¿]/u, ''), alts: it.alt.map((a) => a.replace(/[.!?¡¿…]+$/u, '').replace(/^[¡¿]/u, '')) }));
  // One-word pairs the course itself accepts for each other — a man's and a woman's form, or two
  // spellings that sound the same (fatigué / fatiguée, contento / contenta, ami / amie): in a conversation
  // line the learner may say either.
  const pairs = new Map();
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
      for (const [x, y] of [[a, b], [b, a]]) {
        const m = pairs.get(x) || pairs.set(x, new Map()).get(x);
        m.set(y, own || m.get(y) || false);
      }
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
    return raw.id === 'fr' && y === x + 'e' && /[éitdn]$/.test(x);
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
    if (a !== b && gender(a, b)) (pairs.get(a) || pairs.set(a, new Map()).get(a)).set(b, true);
  }
  // Real word forms of the language the course does not teach (ótima, занята): a gender swap may land on one.
  const formsSet = new Set(wordsOf(FORMS[raw.id] || '', raw.lang).split(' ').filter(Boolean));
  const altsOf = (line) => {
    const out = [];
    for (const { core, alts } of withAlts) {
      // The item's words as whole words of the line ("Me gusta" is not inside "Me gustaría").
      const m = new RegExp(`(^|[^\\p{L}])${esc(core)}(?=$|[^\\p{L}])`, 'u').exec(line);
      if (!m) continue;
      const at = m.index + m[1].length;
      // Unless the item's words are a whole sentence of the line, an alternative that only adds or drops
      // words at their edges does not fit the line ("Me gusta esto más esta", "Ho cane"); one that says
      // the same in other words does ("Estoy aprendiendo español").
      const whole = /(^|[.!?…:;]\s*[¡¿]?)$/u.test(line.slice(0, at)) && /^([.!?…]+(\s|$)|$)/u.test(line.slice(at + core.length));
      const ca = tokens(core).map((w) => w.toLowerCase());
      for (const a of alts) {
        const aa = tokens(a).map((w) => w.toLowerCase());
        if (!whole && ca.length !== aa.length) {
          const starts = (p, q) => q.every((w, k) => p[k] === w), ends = (p, q) => q.every((w, k) => p[p.length - q.length + k] === w);
          const [long, short] = ca.length > aa.length ? [ca, aa] : [aa, ca];
          if (starts(long, short) || ends(long, short)) continue;
        }
        if (ca.length === aa.length) {
          const diff = ca.map((w, k) => k).filter((k) => ca[k] !== aa[k]);
          const strip = (w) => w.replace(/[.,!?¡¿…]/g, '');
          if (diff.length === 1 && !allowed(strip(tokens(core)[diff[0]]), strip(tokens(a)[diff[0]]), line, at + core.split(/\s+/).slice(0, diff[0]).join(' ').length, ca.length <= 1)) continue;
        }
        out.push(line.slice(0, at) + a + line.slice(at + core.length));
      }
    }
    // Every occurrence at once, keeping each one's capital ("Obrigada, obrigada!", never "Obrigada, obrigado").
    for (const [a, others] of pairs) {
      const re = new RegExp(`(^|[^\\p{L}])${esc(a)}(?=$|[^\\p{L}])`, 'giu');
      const m = new RegExp(re.source, 'iu').exec(line);
      if (!m) continue;
      // (Perdona is "tú": not in a line that speaks to "usted")
      const usted = /\b(usted|puede|podría|quiere|sabe|tiene)\b/i.test(line);
      for (const [b, own] of others) {
        if (!allowed(a, b, line, m.index + m[1].length, own) || (usted && /^perdona$/i.test(b))) continue;
        out.push(line.replace(re, (all, pre, at, src) => pre + (all.slice(pre.length)[0] === all.slice(pre.length)[0].toUpperCase() ? b[0].toUpperCase() + b.slice(1) : b.toLowerCase())));
      }
    }
    // After "I am" the learner speaks of themselves: a woman's ending is right too (Je suis contente).
    // Only an adjective: a lowercase word of four letters or more whose feminine is itself a real word
    // (not "sono io" → "ia", "sou o Pedro" → "a Pedro", "sono otto" → "otta").
    const me = FIRST_PERSON[raw.id];
    if (me) {
      const re = new RegExp(me.re.source, 'gu');
      const real = (w) => course.lexicon.has(normalize(w, raw.lang)) || formsSet.has(normalize(w, raw.lang)) || (raw.id === 'ru' && RU_GENDER.has(w));
      const swap = (text) => {
        let swapped = text;
        for (const m of text.matchAll(re)) {
          const w = m[2], fem = me.fem(w);
          if (!fem || w.length < 3 || w[0] !== w[0].toLowerCase() || !real(fem)) continue;
          const at = m.index + m[1].length;
          swapped = swapped.slice(0, at) + fem + swapped.slice(at + w.length);
        }
        return swapped;
      };
      // (the line itself, and each other wording of it: "Je suis fatiguée. J'aimerais un café.")
      for (const text of [line, ...out]) { const x = swap(text); if (x !== text) out.push(x); }
    }
    return [...new Set(out)].filter((x) => x !== line).slice(0, 12);
  };
  const taken = { t: new Set(course.items.map((i) => normalize(i.t, raw.lang))), en: new Set(course.items.map((i) => i.en)), he: new Set(course.items.map((i) => i.he)) };
  for (const unit of course.units) {
    unit.transfer = [];
    if (!unit.story) continue;
    // The lines worth saying yourself: most taught words, few names and interjections (not "No? Pizza,
    // Hugo! Pizza!"), not wrong on purpose (nx), not quoting a word. At most three per conversation.
    const cast = new Set(unit.story.lines.map((l) => normalize(l.who || '', raw.lang)).filter(Boolean));
    const lines = unit.story.lines.map((l, i) => {
      const toks = wordsOf(l.t, raw.lang).split(' ').filter(Boolean);
      const filler = toks.filter((w) => cast.has(w) || INTERJECTIONS.has(w)).length + toks.length - new Set(toks).size;
      const content = new Set(toks.filter((w) => w.length >= 2 && !cast.has(w) && !INTERJECTIONS.has(w) && course.lexicon.has(w))).size;
      return { l, i, n: toks.length, filler, content };
    }).filter(({ l, n, filler }) => n >= 3 && n <= 9 && filler * 3 <= n && !l.nx && !/[“”«»"„]/.test(l.t)
        && !taken.t.has(normalize(l.t, raw.lang)) && !taken.en.has(l.en) && !taken.he.has(l.he));
    const keep = new Set(lines.slice().sort((a, b) => b.content - a.content || b.n - a.n).slice(0, 3).map((x) => x.i));
    for (const { l, i, n } of lines) {
      if (!keep.has(i) || taken.t.has(normalize(l.t, raw.lang))) continue;
      taken.t.add(normalize(l.t, raw.lang)); taken.en.add(l.en); taken.he.add(l.he);
      const item = { id: `${unit.id}:~${i}`, unit: unit.id, t: l.t, en: l.en, he: l.he, n: null, alt: altsOf(l.t), hom: [], say: null, st: l.st || null, k: 's', words: n, x: true };
      // The gap word is a whole word of the line: Excusez or moi, not the hyphenated pair.
      item.c = l.t.trim().split(/[\s-]+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).reduce((a, b) => (b.length >= a.length ? b : a), '');
      wordsOf(l.t, raw.lang).split(' ').forEach((w) => w && course.lexicon.add(w));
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

export const COURSE_LIST = [es, de, ru, fr, it, pt].map(build);
export const COURSES = Object.fromEntries(COURSE_LIST.map((c) => [c.id, c]));
