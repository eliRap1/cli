// The practice session: one screen that walks through the steps the engine hands out.

import { h, icon, tl, rich, say, playBtn, toast, go, leave, mixed, buzz } from '../ui.js';
import { t, STRINGS } from '../i18n.js';
import { state, save, courseState, addTime, logAttempt, countNew, newToday, freeToday, countWords, wordsToday, recentAccuracy, pace, todayMs } from '../store.js';
import { COURSES } from '../courses.js';
import { Session, buildChoices, exSkills, promptOf, contrastOf, retryHint, withName, meaningWithName, drillUnchanged, drillGrading, filledGap, gapPunct, drillModel, slipAgainst, shownAs } from '../engine.js';
import { checkTyped, checkSpoken, diffWords, normalize, words, distance, fold, slotIn, answerForms, allKnown, gapAnswers, nearMiss } from '../grade.js';
import { courseNames, tokens } from '../punct.js';
import { canRecognize, recognize, stopSpeaking } from '../tts.js';
import { aiReady, explainMistake, aiProblem } from '../ai.js';
import { DAY, dayStart, dayKey } from '../srs.js';
import { newMilestones, headline, levelInfo } from '../motivation.js';
import { levelBox, badge } from './motiv.js';
import { renderStory } from './story.js';
import { keyRow } from './parts.js';
import { explainSlips, boundarySlips } from '../slips.js';
import { recordButton, canRecord, tipGate } from '../record.js';
import { stepView, exerciseView } from '../registry.js';

const AUDIO_ONLY = ['listen-mc', 'dictation', 'listen-recall'];
// How many parts of a unit's explanation the session shows before "More" (a part: a paragraph or a list of rules).
const PATTERN_BLOCKS = 3;

// ── Pure helpers (tested in Node: tests/fix-session.test.mjs) ─────────────────

// The exercises where the learner says or writes a sentence of their own from its meaning (or answers a heard
// question): there a detail of their own life (About me) stands in for the item's. Not in a dictation, a gap or a
// drill, where what is to be written was given.
const OWN_EX = ['produce', 'speak', 'answer-it'];
const scriptOf = (course) => (/^ru/.test(course?.lang || '') ? /^\p{Script=Cyrillic}[\p{Script=Cyrillic}'’ -]*$/u : /^\p{Script=Latin}[\p{Script=Latin}'’ -]*$/u);
const lettersOnly = /^\p{L}+(['’-]\p{L}+)*$/u;
// A word of the course misspelled (one letter off, or two in a long word): never a job or a place of one's own.
function nearLexicon(w, course) {
  const lex = course?.lexicon;
  if (!lex) return false;
  const n = fold(normalize(w, course.lang), course.lang);
  const max = n.length >= 6 ? 2 : 1;
  for (const x of lex) if (Math.abs(x.length - n.length) <= max && distance(n, fold(x, course.lang)) <= max) return true;
  return false;
}
// The city of a sentence where the grader finds no place it knows as a slot ("…j'habitais à Haïfa.",
// "…à Tel-Aviv."): the last capitalised name right after a place preposition — one word, words joined by a
// hyphen, or Tel Aviv. (Not any run of capitals: German writes its nouns with one, and "in Berlin Freunde" is a
// city and a noun.) → { head, tail } or null.
const CITY_AT = /(?:^|\s)(?:in|nach|aus|à|a|en|em|de|di|da|no|na)\s+(Tel Aviv|\p{Lu}\p{L}*(?:-\p{Lu}\p{L}*)*)/gu;
function cityIn(text) {
  const s = String(text);
  const m = [...s.matchAll(CITY_AT)].pop();
  if (!m) return null;
  const at = m.index + m[0].length - m[1].length;
  return { head: s.slice(0, at), tail: s.slice(at + m[1].length) };
}
// The sentence { head, tail } (cityIn) with the city of what was said in its place: one to three words between
// the head's words and the tail's, none of them a word of the course and together no misspelling of one ("in Kino
// Freunde", "in Berln Freunde" are no cities). → the sentences, each city written with its capitals.
function cityAt(c, said, course) {
  const lang = course?.lang || '';
  const keys = (s) => words(s, lang).split(' ').filter(Boolean);
  const head = keys(c.head), tail = keys(c.tail);
  const out = [];
  for (const s of said) {
    const raw = String(s).trim().split(/\s+/).filter((w) => keys(w).length);
    const ks = raw.map((w) => keys(w).join(' '));
    const n = ks.length - head.length - tail.length;
    if (n < 1 || n > 3 || head.some((w, i) => ks[i] !== w) || tail.some((w, i) => ks[head.length + n + i] !== w)) continue;
    const city = raw.slice(head.length, head.length + n).map((w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''));
    const whole = normalize(city.join(' '), lang);
    if (!whole || city.some((w) => course?.lexicon?.has(normalize(w, lang))) || nearLexicon(whole, course)) continue;
    out.push(`${c.head}${city.map((w) => w[0].toLocaleUpperCase() + w.slice(1)).join(' ')}${c.tail}`);
  }
  return out;
}
// Jobs, in a man's and a woman's words, by language: a word of the course may be a job of the learner's own
// ("Soy profesora." for "Soy ingeniero.", profesora being taught elsewhere), where any other word of the course
// is not ("Ich bin müde.", "Soy cansado."). For the owners to check, like the Hebrew strings.
const JOBS = {
  es: 'profesor profesora maestro maestra médico médica doctor doctora ingeniero ingeniera estudiante enfermero enfermera abogado abogada camarero camarera cocinero cocinera programador programadora arquitecto arquitecta periodista diseñador diseñadora contable dentista farmacéutico farmacéutica policía soldado conductor conductora taxista vendedor vendedora dependiente dependienta secretario secretaria psicólogo psicóloga investigador investigadora traductor traductora fotógrafo fotógrafa músico actor actriz cantante escritor escritora artista empresario empresaria jubilado jubilada peluquero peluquera panadero panadera mecánico mecánica electricista fontanero fontanera agricultor agricultora guía recepcionista gerente jefe jefa funcionario funcionaria economista veterinario veterinaria informático informática científico científica pintor pintora piloto bombero bombera cartero juez jueza obrero obrera',
  pt: 'professor professora médico médica engenheiro engenheira estudante enfermeiro enfermeira advogado advogada garçom garçonete cozinheiro cozinheira programador programadora arquiteto arquiteta jornalista designer contador contadora dentista farmacêutico farmacêutica policial soldado motorista vendedor vendedora secretário secretária psicólogo psicóloga pesquisador pesquisadora tradutor tradutora fotógrafo fotógrafa músico ator atriz cantor cantora escritor escritora artista empresário empresária aposentado aposentada cabeleireiro cabeleireira padeiro padeira mecânico mecânica eletricista encanador encanadora agricultor agricultora guia recepcionista gerente chefe funcionário funcionária economista veterinário veterinária cientista pintor pintora piloto bombeiro bombeira carteiro juiz juíza operário operária',
  it: 'insegnante professore professoressa maestro maestra medico dottore dottoressa ingegnere studente studentessa infermiere infermiera avvocato avvocata cameriere cameriera cuoco cuoca programmatore programmatrice architetto architetta giornalista designer commercialista contabile dentista farmacista poliziotto poliziotta soldato autista commesso commessa venditore venditrice segretario segretaria psicologo psicologa ricercatore ricercatrice traduttore traduttrice fotografo fotografa musicista attore attrice cantante scrittore scrittrice artista imprenditore imprenditrice pensionato pensionata parrucchiere parrucchiera panettiere panettiera fornaio fornaia meccanico elettricista idraulico contadino contadina agricoltore guida impiegato impiegata direttore direttrice capo economista veterinario veterinaria informatico informatica scienziato scienziata pittore pittrice pilota pompiere postino postina giudice operaio operaia',
  fr: 'professeur professeure prof enseignant enseignante instituteur institutrice médecin docteur ingénieur ingénieure étudiant étudiante infirmier infirmière avocat avocate serveur serveuse cuisinier cuisinière programmeur programmeuse développeur développeuse architecte journaliste designer comptable dentiste pharmacien pharmacienne policier policière soldat chauffeur vendeur vendeuse secrétaire psychologue chercheur chercheuse traducteur traductrice photographe musicien musicienne acteur actrice chanteur chanteuse écrivain écrivaine artiste entrepreneur entrepreneuse retraité retraitée coiffeur coiffeuse boulanger boulangère mécanicien mécanicienne électricien électricienne plombier agriculteur agricultrice guide réceptionniste employé employée directeur directrice chef cheffe économiste vétérinaire informaticien informaticienne scientifique peintre pilote pompier facteur factrice juge ouvrier ouvrière',
  de: 'Lehrer Lehrerin Arzt Ärztin Ingenieur Ingenieurin Student Studentin Krankenpfleger Krankenpflegerin Krankenschwester Pfleger Pflegerin Anwalt Anwältin Kellner Kellnerin Koch Köchin Programmierer Programmiererin Entwickler Entwicklerin Architekt Architektin Journalist Journalistin Designer Designerin Buchhalter Buchhalterin Zahnarzt Zahnärztin Apotheker Apothekerin Polizist Polizistin Soldat Soldatin Fahrer Fahrerin Verkäufer Verkäuferin Sekretär Sekretärin Psychologe Psychologin Forscher Forscherin Übersetzer Übersetzerin Fotograf Fotografin Musiker Musikerin Schauspieler Schauspielerin Sänger Sängerin Schriftsteller Schriftstellerin Künstler Künstlerin Unternehmer Unternehmerin Rentner Rentnerin Friseur Friseurin Bäcker Bäckerin Mechaniker Mechanikerin Elektriker Elektrikerin Klempner Klempnerin Landwirt Landwirtin Reiseführer Reiseführerin Angestellter Angestellte Beamter Beamtin Manager Managerin Chef Chefin Tierarzt Tierärztin Informatiker Informatikerin Wissenschaftler Wissenschaftlerin Maler Malerin Pilot Pilotin Richter Richterin Arbeiter Arbeiterin Schüler Schülerin Hausfrau Hausmann',
};
const jobSets = new Map();
const jobSet = (course) => {
  const k = String(course?.lang || '').slice(0, 2);
  if (!jobSets.has(k)) jobSets.set(k, new Set((JOBS[k] || '').split(' ').filter(Boolean).map((w) => normalize(w, course.lang))));
  return jobSets.get(k);
};
// (the jobs without their accents → the job written right: "medico" typed is "médico" with an accent slip)
const jobFolds = new Map();
const jobFold = (course) => {
  const k = String(course?.lang || '').slice(0, 2);
  if (!jobFolds.has(k)) jobFolds.set(k, new Map((JOBS[k] || '').split(' ').filter(Boolean).map((w) => [fold(normalize(w, course.lang), course.lang), w])));
  return jobFolds.get(k);
};
// A job: the sentence's last word may be the learner's own (About me, written in the course's script), or a job
// JOBS lists, taught or not. No other word: "Soy engineer.", "Ich bin müde." or "Sou happy." is no job of the
// learner's — a job the course does not teach and JOBS does not list is set in About me.
function jobTargets(all, course, me, said) {
  const script = scriptOf(course);
  const jobs = [];
  const own = String(me?.job || '').trim();
  if (own && own.length <= 40 && script.test(own) && own.split(/\s+/).length <= 3) jobs.push(own);
  const known = jobSet(course), folded = jobFold(course);
  for (const s of said) {
    for (const w of String(s || '').split(/[\s.,!?¿¡;:"«»()]+/)) {
      if (w.length < 3 || !lettersOnly.test(w) || !script.test(w)) continue;
      const n = normalize(w, course.lang);
      const job = known.has(n) ? w : folded.get(fold(n, course.lang));
      if (!job) continue;
      if (!jobs.some((j) => normalize(j, course.lang) === normalize(job, course.lang))) jobs.push(job);
    }
  }
  const out = [];
  for (const x of all) {
    const m = /^(.*?)(\p{L}[\p{L}'’-]*)([^\p{L}]*)$/u.exec(x);
    if (m) for (const j of jobs.slice(0, 6)) out.push(m[1] + j + m[3]);
  }
  return out;
}
const IT_TEN = ['vent', 'trent', 'quarant', 'cinquant', 'sessant', 'settant', 'ottant', 'novant'];
const IT_TENS = new RegExp(`\\b(?:${IT_TEN.join('|')})['’] ?anni\\b`, 'i');
// About me (data/FORMAT.md `me`; ES-1): what a sentence holding a detail of the learner's own life accepts. A city:
// any place the learner says (the grader's slots), and where the sentence's city is no slot the grader knows, a
// copy with Tel Aviv in its place so that it finds one. An age: any number. A job: see jobTargets.
// items: the item answered (for a heard question, its replies); said: what was typed or heard.
// → { slots, anyNumber, targets } (targets: extra targets to add)
export function aboutMe(items, course, me = {}, said = []) {
  const out = { slots: false, anyNumber: false, targets: [] };
  for (const it of (Array.isArray(items) ? items : [items]).filter(Boolean)) {
    const all = [it.t, ...(it.alt || [])].filter((x) => typeof x === 'string' && x.trim());
    if (it.me === 'city') {
      out.slots = true;
      for (const x of all) {
        if (slotIn(x)) continue;
        const c = cityIn(x);
        if (!c) continue;
        out.targets.push(`${c.head}Tel Aviv${c.tail}`);
        // A capitalised word right after the city (German "…in Berlin Freunde habe.") hides it from the grader's
        // slots: then the city written or heard in its place — the words between the sentence's own, written with
        // capitals or not (a transcript may have none) — when it is no word of the course and no misspelling of one.
        if (/^\s+\p{Lu}/u.test(c.tail)) out.targets.push(...cityAt(c, said, course));
      }
    } else if (it.me === 'age') {
      out.anyNumber = true;
      // Italian elides a ten before anni ("quarant'anni"), where the grader reads no number: each ten.
      if (/^it/.test(course?.lang || '')) {
        for (const x of all) if (IT_TENS.test(x)) for (const ten of IT_TEN) out.targets.push(x.replace(IT_TENS, `${ten}'anni`));
      }
    } else if (it.me === 'job') out.targets.push(...jobTargets(all, course, me, said));
  }
  out.targets = [...new Set(out.targets)];
  return out;
}

// Model answers in the learner's gender (data/FORMAT.md): a model with g: 'm' | 'f' speaks of its writer as a man
// or a woman ("Estoy muy cansada"); a learner who chose a gender in About me sees those of theirs and those
// without g, one who did not sees them all. Plain strings are models without g.
export function modelsFor(models, me = {}) {
  const g = me?.gender === 'm' || me?.gender === 'f' ? me.gender : null;
  const list = (Array.isArray(models) ? models : [models]).filter((m) => (typeof m === 'string' ? m.trim() : m && typeof m.t === 'string' && m.t.trim()));
  if (!g) return list;
  const mine = list.filter((m) => typeof m === 'string' || !m.g || m.g === g);
  return mine.length ? mine : list;
}

// (the answer in the learner's own gender — genderPair, drillModel, slipAgainst, shownAs — is in js/engine.js, beside
// promptOf, so the hands-free walk and the mistake notebook use it too; re-exported here, where it began)
export { genderPair, drillModel, slipAgainst, shownAs } from '../engine.js';

// Reading aloud (RU-7): what may be heard for the text on screen — the target, the words it is read as (`say`: ru35
// "г. Хайфа" is read "город Хайфа"; not for a letter, whose `say` is an example word) and its homophones.
export const readAloudTargets = (item) => [item.t, item.k !== 'l' ? item.say : null, ...(item.hom || [])].filter(Boolean);

// The literacy course (RU-2): a typed answer with exactly the words of a model answer in another order. Only for a
// model of one sentence with no mark inside it (no comma, dash or quote, whose place would move with the words).
// не / ни and a preposition move only with the word after them, as one piece: "Могу не вспомнить." says another
// thing than "Не могу вспомнить.", and "Он школе в." is no Russian.
// → { model, text } — text: the model's words in the order typed, spelled as the model spells them, with its
// capital and its final mark — or null.
const RU_BOUND = new Set('не ни в во на с со к ко у о об обо по за из от до без для про через под над при перед'.split(' '));
const ruPieces = (keys) => {
  const out = [];
  let cur = [];
  keys.forEach((k, i) => { cur.push(i); if (!RU_BOUND.has(k)) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur);
  return out.map((at) => ({ at, k: at.map((i) => keys[i]).join(' ') }));
};
export function reordered(input, targets, course) {
  const lang = course.lang;
  const said = words(input, lang).split(' ').filter(Boolean);
  if (said.length < 2) return null;
  const bag = (list) => list.map((p) => p.k).sort().join('|');
  const names = courseNames(course);
  const saidPieces = ruPieces(said);
  for (const model of targets) {
    if (typeof model !== 'string') continue;
    const body = model.trim().replace(/[.!?…]+$/u, '');
    if (!body || /[.!?…,;:—–«»"„“()]/.test(body)) continue;
    const toks = body.split(/\s+/);
    const keys = toks.map((w) => words(w, lang));
    if (keys.some((k) => !k || k.includes(' '))) continue;
    if (keys.join(' ') === said.join(' ')) continue;
    const modelPieces = ruPieces(keys);
    if (bag(modelPieces) !== bag(saidPieces)) continue;
    const spelt = toks.map((w, i) => (i === 0 && !names.has(keys[i]) ? w[0].toLocaleLowerCase() + w.slice(1) : w));
    const out = saidPieces.flatMap((sp) => {
      const p = modelPieces.find((x) => !x.used && x.k === sp.k);
      p.used = true;
      return p.at.map((i) => spelt[i]);
    });
    out[0] = out[0][0].toLocaleUpperCase() + out[0].slice(1);
    return { model, text: out.join(' ') + model.trim().slice(body.length) };
  }
  return null;
}
// (a grader's note in both languages, from a string of js/strings/engine.js)
const both = (key, vars = {}) => {
  const fill = (s) => Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, v), s);
  return { en: fill(STRINGS[key][0]), he: fill(STRINGS[key][1]) };
};
export const orderNote = (model) => ({ code: 'order', ...both('orderNote', { model: `[[${model}]]` }) });

// Stress-marked forms of a sentence's words, by the plain word (so a slip under stress is not blamed on a vowel rule).
const plainWord = (w) => String(w).replace(/́/g, '').toLowerCase().replace(/[^\p{L}]/gu, '');
// A Russian word written as another form of the model's, not misspelled: a past tense or a short adjective in
// another gender or number — съела / съели for съел, занята for занят, пришла for пришёл, должна for должен — or
// a noun in -а / -я in another case or number (воду, рыбы for вода, рыба: no ear hears а as у or ы). A slip of
// the ear stays one: "пожалуйст" (a final vowel dropped, where it is no past tense), "школи" for школе.
export function otherForm(typed, word) {
  const a = plainWord(typed).replace(/ё/g, 'е'), b = plainWord(word).replace(/ё/g, 'е');
  const end = /[аоиы]$/;
  if (a.length === b.length + 1 && a.startsWith(b) && end.test(a) && /[^аеёиоуыэюяьй]$/.test(b)) return true;
  if (b.length === a.length + 1 && b.startsWith(a) && end.test(b) && /л$/.test(a)) return true;
  if (a.length === b.length && a !== b && a.length >= 3 && a.slice(0, -1) === b.slice(0, -1)) {
    if (/л$/.test(a.slice(0, -1)) && end.test(a) && end.test(b)) return true;
    const noun = (x, y) => /[ая]$/.test(x) && /[уюыи]$/.test(y);
    if (noun(a, b) || noun(b, a)) return true;
  }
  // the е that falls out: пришёл / пришла, должен / должна
  const fall = (m, f) => /е[лн]$/.test(m) && end.test(f) && f === m.slice(0, -2) + m.slice(-1) + f.slice(-1);
  return fall(a, b) || fall(b, a);
}
const stressOf = (st) => new Map(String(st || '').split(/\s+/).filter(Boolean).map((w) => [plainWord(w), w]));
const TSA = /ть?ся$/;
const TSA_HEARD = /(?:ц|тс|тц|цц|тьс|тьц)[ая]$/;
// The misspelled words of a word-by-word comparison (diffWords) for explainSlips, each with the word it should
// have been and that word's stress-marked form. A word the letter comparison could not pair (нравица for
// нравится: three letters apart) is paired with the word in the same place when both sentences have as many
// words (RU-m3) and the two look alike — the same first letter, and not much more apart than a misspelling
// (чай for сок is another word, with no spelling rule to name) — or with the word written as -тся / -ться is heard.
const alike = (a, b) => {
  const x = plainWord(a).replace(/ё/g, 'е'), y = plainWord(b).replace(/ё/g, 'е');
  return !!x && x[0] === y[0] && distance(x, y) <= Math.max(2, Math.ceil(0.45 * Math.max(x.length, y.length)));
};
export function slipPairs(d, st = '') {
  if (!d) return [];
  const stressed = stressOf(st);
  const pairs = d.target.filter((w) => w.typed).map((w) => ({ typed: w.typed, target: w.w }));
  const lone = (w) => !w.ok && !w.typed && !w.letters && plainWord(w.w);
  if (d.target.length === d.input.length) {
    d.target.forEach((w, k) => { if (lone(w) && lone(d.input[k]) && alike(d.input[k].w, w.w)) pairs.push({ typed: d.input[k].w, target: w.w }); });
  } else {
    const free = d.input.filter(lone);
    for (const w of d.target.filter(lone)) {
      const tw = plainWord(w.w);
      if (!TSA.test(tw)) continue;
      const k = free.findIndex((u) => TSA_HEARD.test(plainWord(u.w)) && plainWord(u.w).replace(TSA_HEARD, '') === tw.replace(TSA, ''));
      if (k >= 0) pairs.push({ typed: free.splice(k, 1)[0].w, target: w.w });
    }
  }
  return pairs.map((p) => ({ ...p, st: stressed.get(plainWord(p.target)) }));
}

// "My answer was right" under a wrong answer. In the spelling course a typed answer is judged letter by letter: a
// word misspelled is nothing for a person to overrule — but a sentence written from its meaning in other words, each
// a word the course has, spelled as it spells it (or a name of the course), may be right (RU-2). Not in a dictation
// or a gap, where the words were given, and not for a word the course does not have: "малако" is no name. (Reading
// aloud can still be misheard.) Never for a drill given back as it started.
export function canOverrule({ course, ex = '', correct, gaveUp = false, saidOther = null, unchanged = false, typedAnswer = false, spoken = false, answerIt = false, input = '' }) {
  if (correct || gaveUp || saidOther || unchanged || !(typedAnswer || spoken || answerIt)) return false;
  if (!course.script || !typedAnswer) return true;
  if (ex !== 'produce' || !course.lexicon) return false;
  const names = courseNames(course);
  const list = words(input, course.lang).split(' ').filter(Boolean);
  return list.length > 0 && list.every((w) => course.lexicon.has(w) || course.lexicon.has(fold(w, course.lang)) || names.has(w));
}
// The item's note under the verdict. In the spelling course it is mostly about the item's spelling: under a wrong
// answer written from its meaning it is shown only when a word was misspelled (letters marked, a rule named, or a
// word left over that looks like one of the sentence's — "делаеш" in another order) or the answer is the sentence's
// letters, give or take two, with its words run together or split apart ("Незнаю.", "Я смамой.": the note says how
// it is written) — not for other words or the same words in another order (RU-2). Everywhere else (a dictation, a
// gap, other courses), always.
const squash = (s, lang) => normalize(s, lang).replace(/[\s-]+/g, '');
export function noteFits({ course, ex = '', correct, typedAnswer, diff, why = [], input = '', target = '' }) {
  if (!course.script || correct || !typedAnswer || ex !== 'produce' || !diff) return true;
  if (diff.target.some((w) => w.letters) || why.length > 0) return true;
  const left = diff.target.filter((w) => !w.ok);
  if (diff.input.some((u) => !u.ok && left.some((w) => plainWord(u.w) !== plainWord(w.w) && alike(u.w, w.w)))) return true;
  return !!input && !!target && distance(squash(input, course.lang), squash(target, course.lang)) <= 2;
}

// A message answered in the spelling course (RU-3). The model answer closest to what was written, word by word;
// when it is close (at most about 40% of the words to change), the two compared word by word with the rules the
// misspellings break, and each written word the course does not have that is a letter or two from a word of that
// model ("дама → дома?"). → { model, diff, slips, flags: [{ typed, word }] }, or null for an empty answer.
export function replyCheck(text, models, course, { unit = '' } = {}) {
  const lang = course.lang;
  const said = words(text, lang).split(' ').filter(Boolean);
  if (!said.length) return null;
  const wordGap = (a, b) => {
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  };
  let best = null;
  for (const m of (models || []).map((x) => (typeof x === 'string' ? { t: x } : x)).filter((x) => x?.t)) {
    const ws = words(m.t, lang).split(' ').filter(Boolean);
    const share = wordGap(said, ws) / Math.max(said.length, ws.length);
    if (!best || share < best.share) best = { m, share };
  }
  const out = { model: null, diff: null, slips: [], flags: [] };
  if (best && best.share <= 0.4) {
    // Only a word of that model is suggested: the course's 1,095 words are not Russian, and a learner who speaks it
    // writes many right words the course does not have (кошка is no misspelt водка).
    // Nor is the model's word in another gender or number (a woman's "я съела" for the model's "я съел").
    const own = new Set(words(best.m.t, lang).split(' '));
    out.flags = spellingFlags(text, course, best.m).filter((f) => own.has(words(f.word, lang)) && !otherForm(f.typed, f.word));
    out.model = best.m;
    out.diff = diffWords(text, best.m.t, lang, { strict: true });
    out.slips = explainSlips(course, slipPairs(out.diff, best.m.st), { unit });
  }
  return out;
}
// Written words the course does not have (and no name) that are one letter (two in a word of five letters or
// more) from a word it has: the nearest, the closest model's word first. At most three.
export function spellingFlags(text, course, model = null) {
  const lex = course.lexicon;
  if (!lex) return [];
  const names = courseNames(course);
  const modelWords = new Map(model ? tokens(model.t).map((x) => [x.w, x.raw]) : []);
  const out = [];
  for (const x of tokens(text)) {
    const w = x.w;
    if (w.length < 3 || lex.has(w) || lex.has(normalize(x.raw, course.lang)) || names.has(w) || modelWords.has(w)) continue;
    if (!x.start && x.raw[0] !== x.raw[0].toLowerCase()) continue; // a name of the learner's own
    const max = w.length >= 5 ? 2 : 1;
    let pick = null;
    for (const y of lex) {
      if (Math.abs(y.length - w.length) > max) continue;
      const d = distance(w, y);
      if (d > max) continue;
      const score = d - (modelWords.has(y) ? 0.5 : 0);
      if (!pick || score < pick.score) pick = { y, score };
    }
    if (pick) out.push({ typed: x.raw, word: modelWords.get(pick.y) || pick.y });
    if (out.length >= 3) break;
  }
  return out;
}
// The verdict on a written answer, as the session's typed() gives it (pure; tests/fix-session.test.mjs grades with it).
// listed: the answers the step accepts; ex: the exercise; accept: a heard question's answers (About me); drill: a
// pattern drill; gap: the word a gap stands for (cloze), so that a gap typed alone is checked in its sentence.
// → { r: checkTyped's verdict, targets: the answers it was checked against, unchanged }
export function gradeTyped({ course, item, ex, input, listed, me = {}, strict = false, pronouns = true, anyNumber = false, answerIt = false, prompt = null, drill = false, gap = '', accept = [] }) {
  // In a drill, the sentence it starts from, typed back unchanged, is wrong — whatever the grader would forgive in
  // it (a number drill starts from the digits the answer must spell out).
  const unchanged = drill && drillUnchanged(item, input, course.lang);
  // In the literacy course a written answer's commas and capitals count too (js/punct.js, B10) — a gap typed alone
  // in the sentence it fills, without the capital only its place would give it (engine gapPunct).
  const punct = course.script ? { course, unit: item.unit } : null;
  const filled = gap && punct ? filledGap(item.t, gap, input, course.lang) : null;
  const alone = !!filled && filled !== input.trim();
  // A detail of the learner's own life (About me: a city, an age, a job) may stand in for the item's (ES-1).
  const about = !drill && !gap && OWN_EX.includes(ex) ? aboutMe(answerIt ? accept : [item], course, me, [input]) : null;
  // In a literacy course spelling is the skill: no slip is waved through as a typo. In a drill that starts from a
  // number in digits, the digits are what is to change: typed again, they do not count as the words.
  const opts = {
    lang: course.lang, strict, lexicon: course.lexicon, typos: !course.script, pronouns, prompt: prompt ?? (answerIt ? '' : item.en), anyNumber: anyNumber || !!about?.anyNumber,
    ownName: !item.x && ex !== 'dictation', slots: answerIt || !!about?.slots, hyphens: true, ...(drill ? drillGrading(item) : {}),
  };
  const targets = about?.targets.length ? [...listed, ...about.targets] : listed;
  let r = unchanged ? { result: 'wrong' }
    : alone ? gapPunct(checkTyped(input, targets, opts), item.t, filled, punct)
      : checkTyped(input, targets, { ...opts, punct });
  // The spelling course: the very words of a model answer in another order are right, with a note naming the
  // model's order (RU-2) — checked as that sentence, so its commas and capitals still count. Only for a sentence
  // written from its meaning: in a dictation the order heard is the answer, in a gap the sentence was given.
  if (course.script && ex === 'produce' && r.result === 'wrong' && !unchanged && !alone && !answerIt && !drill && !gap) {
    const re = reordered(input, targets, course);
    const again = re ? checkTyped(input, [re.text], { ...opts, punct }) : null;
    if (again && again.result !== 'wrong') {
      const order = orderNote(re.model);
      r = { ...again, note: again.note ? { ...again.note, en: `${order.en} ${again.note.en}`, he: `${order.he} ${again.note.he}` } : order };
    }
  }
  return { r, targets, unchanged };
}
// The verdict on what the recogniser heard, as the session's speakEx() gives it (pure). guesses: its transcripts.
// → { r: checkSpoken's verdict, targets, opts: the options to grade the transcript with again (checkTyped) }
export function gradeSpoken({ course, item, ex, guesses, listed, me = {}, pronouns = true, anyNumber = false, answerIt = false, prompt = null, accept = [] }) {
  // A detail of the learner's own life (About me) may stand in for the item's (ES-1).
  const about = OWN_EX.includes(ex) ? aboutMe(answerIt ? accept : [item], course, me, guesses) : null;
  const targets = about?.targets.length ? [...listed, ...about.targets] : listed;
  const opts = { pronouns, prompt: prompt ?? (answerIt ? '' : item.en), anyNumber: anyNumber || !!about?.anyNumber, ownName: !item.x, slots: answerIt || !!about?.slots };
  return { r: checkSpoken(guesses, targets, course.lang, course.lexicon, opts), targets, opts };
}

// Nothing new is introduced in the last stretch of a session: there would be no time to practise it.
const NEW_CUTOFF = 90000;
// Saying a sentence known for three weeks or more — or answering a heard question about one — is timed:
// starting to answer after more than this counts a right answer as hard (it comes back a little sooner),
// never as wrong. The clock starts when the prompt is ready: shown, or for a heard one, once it was heard.
const SLOW_AFTER = 21, SLOW_MS = 8000;
const TIMED = ['speak', 'answer-it'];

// ids (mode custom, "Practise these" from the reference search or the mistake notebook): item or card ids,
// comma-separated — #/session?mode=custom&ids=es01:hola,es02:soy%7Cp.
export function sessionView({ mode = 'daily', min, more, rest, ids = '' }) {
  const course = COURSES[state.course];
  const cs = courseState(course.id, course.defaultProfile);
  const ui = state.ui;
  const tog = { audio: state.settings.audio, mic: state.settings.mic };
  // ?min=3 gives a short catch-up session (offered after days away). ?more=1 is "Practise a bit more" once
  // today's goal is met: the same five minutes, with new items, as "5 more minutes" on the summary.
  // ?rest=1 continues today's session: only what is left of the day's goal in this language (at least two
  // minutes), so "Continue to 10 minutes" after a 3-minute catch-up runs 7 minutes, not 10 more.
  const extra = more === '1' && mode === 'daily';
  const left = rest === '1' && mode === 'daily'
    ? Math.max(2 * 60000, state.settings.minutes * 60000 - todayMs(Date.now(), course.id)) : 0;
  const minutes = left ? Math.ceil(left / 60000) : Math.min(30, Math.max(2, Number(min) || (extra ? 5 : state.settings.minutes)));
  const session = new Session({
    course, cs, mode, tog,
    minutes,
    recentAccuracy: recentAccuracy(course.id),
    pace: pace(course.id),
    newToday: newToday(course.id),
    wordsToday: wordsToday(course.id),
    freeToday: freeToday(course.id),
    // the learner's own details (About me: gender for the prompts and the sentences practised) and pace
    me: state.ext.me || {},
    retention: state.settings.retention,
    ids: mode === 'custom' ? String(ids || '').split(',').filter(Boolean) : null,
    catchUp: !left && !!min && Number(min) < 5,
    onLog: ({ step, correct, rating, review, now }) => logAttempt({
      courseId: course.id, cardId: step.cid, ex: step.ex, skills: exSkills(step.ex, course, step.how), correct, rating, review, now,
    }),
  });
  mode = session.mode; // an unknown mode in the address falls back to the daily session
  // Asked for explicitly: new items even past the day's ceiling, as the summary's "5 more minutes" does.
  if (extra) session.extend(Date.now(), { force: true });

  let limit = left || minutes * 60000;
  // stepCtl: { stop, mute } of a step that plays sound by itself (a story, a package's step).
  let step = null, stepStart = 0, onEnter = null, listening = null, stepCtl = null;
  let pending = null; // an answer that has been judged but not yet confirmed with Continue
  let revealed = false; // the answer to the current step is on screen
  let micRefused = false; // permission denied or no microphone: say it aloud and check yourself instead
  let draft = ''; // typed text carried across a keyboard switch
  // The pronunciation tip under a recording: once a session, for the first sentence it is about (ES-m1).
  const tipNow = tipGate(course.lang);
  // Record what was already reached, so the summary announces only what this session earned.
  newMilestones({ course, cs, days: state.days, earned: state.milestones });
  const levelAtStart = levelInfo(cs.xp || 0).level;

  const fill = h('div.bar-fill');
  const bar = h('div.bar', { role: 'progressbar', 'aria-label': t('sessionProgress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, fill);
  // The step's container is a named region that takes the focus on each step, as a screen's heading does
  // (focusStep), so a screen reader hears the new question and the keyboard is never left on <body>. It is
  // named by the step's question where it has one. It is a tab stop while the answer sheet is up (sheetOpen),
  // and when it scrolls with nothing focusable in it; otherwise not (B22; axe scrollable-region-focusable;
  // syncBody).
  const body = h('div.s-body', { tabIndex: -1, role: 'region', 'aria-label': t('a11yExercise') });
  const foot = h('div.s-foot');
  // Sound and speaking are switched in a small labelled panel, not with two bare icons that look like
  // the play and record buttons of the exercise itself.
  const audioBtn = h('button.btn.small.ghost', { type: 'button', onclick: () => flip('audio') });
  const micBtn = h('button.btn.small.ghost', { type: 'button', onclick: () => flip('mic') });
  const opts = h('div.s-opts', { hidden: true },
    h('div.s-opt', icon('play', 20), h('span', t('setAudio')), audioBtn),
    h('div.s-opt', icon('mic', 20), h('span', t('setMic')), micBtn),
    h('p.hint', t('optsHint')));
  const optsBtn = h('button.icon-btn', {
    type: 'button', 'aria-label': t('sessionOptions'), 'aria-expanded': 'false',
    onclick: () => { opts.hidden = !opts.hidden; optsBtn.setAttribute('aria-expanded', String(!opts.hidden)); },
  }, icon('gear'));
  const root = h('div.session',
    h('header.s-top',
      h('button.icon-btn', { type: 'button', 'aria-label': t('close'), onclick: () => leave('') }, icon('x')),
      bar, optsBtn),
    opts,
    body, foot);

  function paintToggles() {
    audioBtn.textContent = t(tog.audio ? 'on' : 'off');
    micBtn.textContent = t(tog.mic ? 'on' : 'off');
    audioBtn.setAttribute('aria-pressed', tog.audio);
    micBtn.setAttribute('aria-pressed', tog.mic);
    optsBtn.classList.toggle('off', !tog.audio || !tog.mic);
  }
  // A recogniser that is stopped may still deliver what it had heard: forget it first, so a late
  // result is never graded against another question or after the session has been left.
  function stopListening() {
    const stale = listening;
    listening = null;
    stale?.stop();
  }
  function flip(key) {
    tog[key] = state.settings[key] = !tog[key];
    // Off from here means off for today; the lasting choice is in Settings.
    state.settings[key + 'Off'] = tog[key] ? '' : dayKey(Date.now());
    if (key === 'audio' && !tog.audio) stopSpeaking();
    paintToggles();
    save();
    toast(t(key === 'audio' ? (tog.audio ? 'audioOn' : 'audioOff') : (tog.mic ? 'micOn' : 'micOff')));
    if (key === 'audio' && !tog.audio && step && step.kind !== 'ex') stepCtl?.mute?.();
    if (key === 'mic' && !tog.mic) stopListening();
    // A question that can only be answered by ear (or by voice) is swapped for one that can be done now —
    // unless its answer is already on screen.
    const stuck = step && step.kind === 'ex' && !revealed &&
      ((key === 'audio' && !tog.audio && [...AUDIO_ONLY, 'answer-it'].includes(step.ex))
        || (key === 'mic' && !tog.mic && (['speak', 'read-aloud'].includes(step.ex) || (step.ex === 'transform' && step.how === 'speak'))));
    if (stuck) {
      stopListening();
      session.pick(step);
      redraw();
    } else if (key === 'mic' && step && step.ex === 'answer-it' && !revealed) {
      // The heard question stays; it is answered by typing now (or aloud again).
      stopListening();
      redraw();
    }
  }
  paintToggles();

  const onKey = (e) => {
    if (e.key !== 'Enter' || !onEnter || e.repeat) return;
    // A focused button, link or menu keeps its own Enter behaviour.
    if (e.target.closest && e.target.closest('button, a, select, summary')) return;
    // In a box for a longer answer (a message), Enter starts a new line; Ctrl or Cmd + Enter sends.
    if (e.target.tagName === 'TEXTAREA' && !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    onEnter();
  };
  document.addEventListener('keydown', onKey);
  // Leaving while the result is on screen still counts the answer — whether by the X, a reload, closing
  // the tab, or the phone putting the app away. `final`: only an answer the learner can no longer
  // overrule ("My answer was right") is committed while the page merely goes to the background.
  const persist = (final) => {
    if (pending && (final || pending.settled)) { const commit = pending; pending = null; commit(); }
    if (step) tick();
    save();
  };
  const onHide = () => persist(true);
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') persist(false);
    else {
      stepStart = Date.now(); // time spent away is not practice time
      if (step?.shownAt) step.shownAt = Date.now(); // nor is it time spent searching for the words
    }
  };
  window.addEventListener('pagehide', onHide);
  document.addEventListener('visibilitychange', onVisibility);
  root._cleanup = () => {
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('pagehide', onHide);
    document.removeEventListener('visibilitychange', onVisibility);
    stopListening();
    stepCtl?.stop?.();
    stopSpeaking();
    watch.disconnect();
    sized?.disconnect();
    persist(true);
  };

  // Books the time spent on the current step so far (so it can be called more than once per step). Connected
  // language may take minutes; a package's step can set its own cap (maxMs) and the kind of time (timeKind).
  function tick() {
    const now = Date.now();
    const long = step && (step.kind === 'story' || !['ex', 'intro', 'pattern', 'contrast'].includes(step.kind));
    const cap = step && Number.isFinite(step.maxMs) ? step.maxMs : long ? 240000 : 60000;
    const dt = Math.max(0, Math.min(now - stepStart, cap));
    stepStart = now;
    session.stats.elapsed += dt;
    addTime(dt, course.id, now, step?.timeKind || null);
    const pct = Math.min(100, (session.stats.elapsed / limit) * 100);
    fill.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  }

  function advance() {
    if (step) tick();
    // An explanation that has just been read is followed by its first item, even late in the session:
    // otherwise the unit would count as explained and its items would arrive another day without it.
    const afterPattern = !!step && step.kind === 'pattern';
    step = null;
    pending = null;
    revealed = false;
    save();
    if (session.stats.elapsed >= limit && !afterPattern) return summary();
    const allowNew = afterPattern || limit - session.stats.elapsed > NEW_CUTOFF;
    const next = session.next({ allowNew, now: Date.now() }) || (session.extend(Date.now(), { allowNew }) ? session.next({ allowNew, now: Date.now() }) : null);
    if (!next) return summary();
    step = next;
    stepStart = Date.now();
    redraw();
  }

  // Draws the current step from scratch (also used when the keyboard or the sound setting changes).
  function redraw() {
    onEnter = null;
    lastFocus = null;
    foot.replaceChildren();
    body.replaceChildren();
    body.scrollTop = 0;
    sheetOpen(false);
    try {
      if (step.kind === 'pattern') pattern();
      else if (step.kind === 'story') storyStep();
      else if (step.kind === 'intro') intro();
      else if (step.kind === 'ex') exercise();
      else if (step.kind === 'contrast') contrastStep();
      // (the engine's own message to answer; a package's step of that name, from a slot, draws itself)
      else if (step.kind === 'reply' && !step.slot) replyStep();
      else packageStep();
      // A screen reader hears the new question, and keyboard focus is not lost on <body>. (Once the screen
      // is in the page: the first step is drawn before it is.)
      const shown = step;
      requestAnimationFrame(() => { if (step === shown) focusStep(); });
    } catch (e) {
      // A step that cannot be drawn must never leave the learner on a blank screen: it is skipped.
      console.error('Step could not be shown, skipped:', step && (step.cid || step.kind), e);
      if (++skips > 5) { leave(''); return; }
      queueMicrotask(advance);
    }
  }
  let skips = 0;

  // Focus goes to the step's container, named by the step's question (its eyebrow, label or heading; "Exercise"
  // when it has none). An answer box takes the focus itself (its name is the question), and a verdict already
  // on screen keeps it.
  let nameSeq = 0;
  function nameStep() {
    const target = body.querySelector('[data-focus], .prompt .label, .card h2, .big-tl, h2');
    if (target) {
      target.id ||= `s-name-${++nameSeq}`;
      body.setAttribute('aria-labelledby', target.id);
    } else body.removeAttribute('aria-labelledby');
  }
  function focusStep() {
    nameStep();
    if (body.querySelector('input.answer') || foot.querySelector('.fb')) return;
    body.focus({ preventScroll: true });
  }
  // The body is a tab stop while the answer sheet is up (or the summary is on screen), and whenever it scrolls
  // with nothing in it the keyboard can reach (axe scrollable-region-focusable): a text read through, a scene's
  // lines. Steps that draw their own phases (a text heard then read, a scene's turns, a retelling's rounds)
  // replace the body's content without redraw(), so its tab stop and its name are checked again on every change
  // of what it holds, and of its size: a step named by a question that is gone is named by the one now shown.
  // And when what had the focus is taken away or disabled (an answer chosen, a phase replaced), the focus comes
  // back to the step rather than being left on <body>.
  let sheet = false, queued = false, lastFocus = null;
  const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]:not([tabindex^="-"])';
  function syncBody() {
    queued = false;
    if (!body.isConnected) return;
    const id = body.getAttribute('aria-labelledby');
    if (!id || !body.querySelector('#' + CSS.escape(id))) nameStep();
    const scrolls = body.scrollHeight > body.clientHeight + 1;
    const reachable = scrolls && [...body.querySelectorAll(TABBABLE)].some((el) => el.getClientRects().length > 0);
    const tab = sheet || (scrolls && !reachable) ? 0 : -1;
    if (body.tabIndex !== tab) body.tabIndex = tab;
    const a = document.activeElement;
    if (lastFocus && (!a || a === document.body) && (!lastFocus.isConnected || lastFocus.disabled || !lastFocus.getClientRects().length)) {
      lastFocus = null;
      body.focus({ preventScroll: true });
    }
  }
  const queueSync = () => { if (!queued) { queued = true; requestAnimationFrame(syncBody); } };
  const watch = new MutationObserver(queueSync);
  for (const el of [body, foot]) watch.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden'] });
  const sized = globalThis.ResizeObserver ? new ResizeObserver(queueSync) : null;
  sized?.observe(body);
  // (a step's content rises into place: its height is final once that is over)
  body.addEventListener('animationend', queueSync);
  // (within one step: a new step, or the summary, takes the focus as focusStep says)
  root.addEventListener('focusin', (e) => { lastFocus = body.contains(e.target) || foot.contains(e.target) ? e.target : null; });
  function sheetOpen(on) {
    sheet = on;
    body.tabIndex = on ? 0 : -1;
    queueSync();
  }

  const primary = (label, fn) => h('button.btn.primary', { type: 'button', onclick: fn }, label);
  // Plays the item; resolves when it has been heard (at once when the sound is off).
  const autoSay = () => (tog.audio ? say(step.item, course) : Promise.resolve(false));
  // The prompt the learner works from: in Hebrew, in the feminine for a woman where the item has it (hf); and
  // "Dani" as the learner's own name where About me has one (any name is accepted in the answer anyway).
  const mean = (it) => meaningWithName(promptOf(it, ui, session.me), ui, session.me, it);
  // A sentence as shown in feedback: "Dani" is the learner's own name, where About me has one (B9).
  const named = (it, text = it.st || it.t) => withName(text, course, session.me, it);
  // A heard prompt is ready once it has been heard: the time to the first keystroke or sound starts then.
  const heardThen = (current) => autoSay().then(() => { if (step === current && !current.firstInput) current.shownAt = Date.now(); });

  // Word-by-word comparison rows (the feedback sheet, the contrast card).
  // A misspelled word shows exactly which letters were wrong; a wrong word is marked as a whole.
  const word = (w, tag) => (w.ok ? h('span', w.w)
    : w.letters ? h('span.near', w.letters.map((x) => (x.ok ? x.t : h(tag + '.ch', x.t))))
      : h(tag, w.w));
  // (French: a narrow no-break space before ? ! : ; so the mark never wraps onto a line of its own)
  const space = (w) => (course.id === 'fr' && /^[?!:;»]/.test(w.w) ? '\u202F' : ' ');
  const line = (list, tag) => list.flatMap((w, i) => [i && !w.glue ? space(w) : '', word(w, tag)]);

  // ── non-graded steps ───────────────────────────────────────────────────────

  function pattern() {
    const { unit } = step;
    // A long explanation shows its first part; the rest is one tap away (and whole on the Course screen): a full
    // screen of rules before the first word was read by nobody.
    const blocks = rich(unit.pattern[ui], course);
    const first = blocks.length > PATTERN_BLOCKS + 1 ? blocks.slice(0, PATTERN_BLOCKS) : blocks;
    const rest = blocks.slice(first.length);
    const more = rest.length ? h('div.pat-more', { hidden: true }, rest) : null;
    const toggle = more ? h('button.btn.link.small.pat-toggle', {
      type: 'button', 'aria-expanded': 'false',
      onclick: () => { more.hidden = false; toggle.remove(); more.firstElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    }, t('patMore')) : null;
    body.append(h('div.card.pattern',
      h('div.eyebrow', t(cs.units[unit.id] ? 'patternAgain' : 'newPattern')),
      h('h2', unit.title[ui]),
      first, toggle, more));
    const done = () => { session.finishPattern(step); advance(); };
    foot.append(primary(t('gotIt'), done));
    onEnter = done;
  }

  function storyStep() {
    const current = step;
    stepCtl = renderStory({
      unit: current.unit, course, body, foot, audio: () => tog.audio,
      setEnter: (fn) => { onEnter = fn; },
      done: (res) => { stepCtl = null; session.finishStory(current, res); advance(); },
    });
  }

  // A step of a feature package (js/registry.js): it draws itself into body and foot and calls done().
  function packageStep() {
    const current = step;
    const view = stepView(current.kind);
    if (!view) throw new Error('no view registered for step ' + current.kind);
    let finished = false;
    const ctl = view({
      step: current, session, course, cs, ui, body, foot, tog, primary,
      audio: () => tog.audio,
      mic: () => tog.mic && !micRefused,
      setEnter: (fn) => { onEnter = fn; },
      done: (result = {}) => {
        if (finished || step !== current) return;
        finished = true;
        stepCtl = null;
        session.finishStep(current, result);
        advance();
      },
    });
    if (!finished) stepCtl = ctl && typeof ctl === 'object' ? ctl : null;
  }

  function intro() {
    const { item } = step;
    const lane = item.lane === 'words';
    body.append(h('div.card.intro',
      h('div.eyebrow', t(lane ? 'newWord' : item.k === 'r' ? 'newHeard' : 'newItem')),
      h('div.big-tl' + (item.k === 'l' ? '.letter' : ''), { onclick: () => say(item, course) }, tl(item.st || item.t, course)),
      h('div.row.center', playBtn(item, course), playBtn(item, course, { slow: true })),
      h('div.meaning', mean(item)),
      // a word of the words lane is met inside a sentence the learner already knows
      lane ? h('div.word-frame', frameLine(item)) : null,
      item.k === 'l' && item.say ? h('div.note', t('asIn'), ' ', h('bdi', tl(item.say, course, 'b'))) : null,
      item.n ? h('div.note', rich(item.n[ui], course)) : null,
      item.t.includes('Dani') ? h('div.note', named(item, 'Dani') !== 'Dani' ? t('ownNameIs', { name: named(item, 'Dani') }) : t('ownName')) : null),
      h('p.hint', t(item.k === 'l' ? 'lookLetter' : item.k === 'r' ? 'hearOnly' : 'sayAloud')));
    const done = (known) => {
      const kind = session.finishIntro(step, { known });
      if (kind === 'new' || kind === 'free') countNew(1, course.id, Date.now(), { free: kind === 'free' });
      else if (kind === 'word') countWords(1, course.id);
      advance();
    };
    foot.append(
      h('button.btn.link', { type: 'button', onclick: () => done(true) }, t(course.script && item.k !== 'l' ? 'canReadIt' : 'knowIt')),
      primary(t('continue'), () => done(false)));
    onEnter = () => done(false);
    autoSay();
  }

  // A words-lane word inside its known sentence, the word marked.
  function frameLine(item) {
    const [a, b] = String(item.frame || '').split('___');
    return h('span.tl', { lang: course.lang, dir: 'ltr' }, a || '', h('b', item.t), b || '');
  }

  // Before a leech's next showing (missed four times or more): the last wrong answer against the right one,
  // the unit's rule in one line, and — when only a name or another wording differed — a way to say the
  // answer was right. The exercise itself follows a little later (engine finishContrast). After a heard
  // question answered wrong, the question is shown and the answer is compared with one that would have
  // fitted (not with the question); after a gap, the sentence with the word that was typed in it.
  function contrastStep() {
    const current = step;
    const { item } = current;
    const c = contrastOf(course, item, current.miss, session.me, { cs });
    // (a drill that speaks of the speaker: its answer in the learner's own gender — drillModel)
    const model = drillModel(item, session.me, [c.said], course.lang, { ex: current.miss?.ex, ui });
    if (model !== item.t && c.said) c.diff = diffWords(c.said, named(item, model), course.lang);
    const unit = course.unitById[item.unit];
    const rule = unit?.pattern?.[ui] ? unit.pattern[ui].split('\n').find((x) => x.trim()) : null;
    const answer = c.answer || shownAs(item, model);
    const target = c.diff ? line(c.diff.target, 'mark') : [named(answer)];
    const tlSpan = (cls, ...kids) => h('span.tl' + cls, { lang: course.lang, dir: 'ltr' }, ...kids);
    body.append(h('div.card.contrast',
      h('div.eyebrow', t('contrastEyebrow')),
      h('h2', t('contrastTitle')),
      // (the heard question the answer was for)
      c.answer ? h('div.ct-row.ct-question', h('span.fb-k', t('contrastQuestion')), tlSpan('', named(item)), playBtn(item, course)) : null,
      c.answer ? h('div.ct-meaning.sub', mean(item)) : null,
      c.input
        ? h('div.ct-row', h('span.fb-k', t('lastTime')), tlSpan('.ct-yours', c.diff ? line(c.diff.input, 'span.miss') : c.said))
        : h('p.hint', t('contrastNone')),
      h('div.ct-row', h('span.fb-k', t(c.answer ? 'couldAnswer' : 'rightAnswer')), tlSpan('.ct-answer', target), playBtn(answer, course)),
      // (a drill: the sentence it starts from, then what to change)
      item.k === 'd' ? h('div.ct-row.ct-from', h('span.fb-k', t('drillFrom')), tlSpan('', item.from)) : null,
      h('div.ct-meaning', mean(answer)),
      rule ? h('div.note.ct-rule', rich(rule, course)) : item.frame ? h('div.note.ct-rule', frameLine(item)) : null),
      h('p.hint', t('contrastSoon')));
    const done = (right) => {
      if (step !== current) return;
      session.finishContrast(current, { right });
      advance();
    };
    // (append() would write a missing node as the text "null")
    foot.append(...[
      c.right ? h('button.btn.link', { type: 'button', onclick: () => done(true) }, t('wasRight')) : null,
      primary(t('gotIt'), () => done(false)),
    ].filter(Boolean));
    onEnter = () => done(false);
    // (the heard question, or the answer: a drill's in the learner's own gender)
    if (tog.audio) say(c.answer ? item : answer, course);
  }

  // A message to answer in writing (B10): a unit's message, heard and shown (its meaning one tap away), a
  // task in the interface language, a free answer typed in the language — then the model answers beside it
  // and the learner's own honest comparison, as for any free answer. The app cannot check free writing;
  // with an AI key the tutor can comment on it.
  function replyStep() {
    const current = step;
    const { unit } = current;
    const r = unit.reply;
    const msg = r.from;
    const heardMsg = { t: msg.t };
    const meaningBox = h('div.rp-meaning', { hidden: true }, msg[ui] || msg.en);
    const meaningBtn = h('button.btn.link.small', {
      type: 'button', 'aria-expanded': 'false',
      onclick: () => { meaningBox.hidden = !meaningBox.hidden; meaningBtn.setAttribute('aria-expanded', String(!meaningBox.hidden)); },
    }, t('replyMeaning'));
    const input = h('textarea.answer.rp-input', {
      lang: course.lang, dir: 'ltr', rows: 3, maxLength: 400, autocomplete: 'off', autocapitalize: 'sentences',
      autocorrect: 'off', spellcheck: false, 'aria-label': t('replyLabel'), placeholder: t('replyPlaceholder'),
    });
    if (draft) { input.value = draft; draft = ''; }
    body.append(h('div.card.reply',
      h('div.eyebrow', { 'data-focus': '' }, t('replyEyebrow', { who: msg.who || '…' })),
      h('div.rp-msg',
        h('div.rp-bubble', h('span.tl', { lang: course.lang, dir: 'ltr' }, msg.t), playBtn(heardMsg, course)),
        meaningBtn, meaningBox),
      h('div.rp-task', h('span.fb-k', t('replyTask')), h('div', ...rich(r.task?.[ui] || r.task?.en || '', course)))),
      h('div.answer-wrap', input, keyRow(input, course, (sys) => { draft = input.value; state.settings.sysKb = sys; save(); redraw(); })));
    const compare = () => {
      if (step !== current || revealed) return;
      const text = input.value.trim();
      input.disabled = true;
      revealed = true;
      onEnter = null;
      const title = h('div.fb-title', { role: 'status', tabIndex: -1 }, t(text ? 'freeTitle' : 'hereItIs'));
      const extra = h('div.fb-extra');
      const done = (rating) => {
        if (step !== current) return;
        session.finishReply(current, { rating });
        advance();
      };
      // The models in the learner's gender where a model has one (data/FORMAT.md `g`), with the learner's own name.
      const models = modelsFor(r.models, session.me).map((m) => ({ ...m, t: withName(m.t, course, session.me) }));
      // The spelling course (RU-3): what was written against the closest model, word by word, with the rule each
      // misspelling breaks, and the words the course does not have that are a letter or two from one it has. The
      // learner still rates the answer: the app cannot judge a free answer, only its spelling.
      const check = text && course.script ? replyCheck(text, models, course, { unit: unit.id }) : null;
      const tlSpan = (...kids) => h('span.tl', { lang: course.lang, dir: 'ltr' }, ...kids);
      const rows = [
        !text ? h('p.hint', t('replyEmpty'))
          : check?.diff ? h('div.fb-yours', h('span.fb-k', t('replyYours')), ' ', tlSpan(line(check.diff.input, 'span.miss')))
            : h('div.fb-yours', h('span.fb-k', t('replyYours')), ' ', h('bdi', tl(text, course))),
        check?.diff ? h('div.fb-answer.rp-closest', h('span.fb-k', t('replyClosest')), ' ', tlSpan(line(check.diff.target, 'mark')), playBtn({ t: check.model.t }, course)) : null,
        ...(check?.slips || []).map((w) => h('div.fb-why', ...rich(w.text[ui], course))),
        check?.flags.length ? h('div.fb-why.rp-flags', h('span.fb-k', t('replyCheckWords')), ' ',
          check.flags.flatMap((f, i) => [i ? ', ' : '', h('bdi', tl(`${f.typed} → ${f.word}?`, course))])) : null,
        h('div.fb-replies.rp-models', h('span.fb-k', t('replyModels')),
          models.slice(0, 3).map((m) => h('div.rp-model',
            h('div.rp-model-t', h('bdi', tl(m.t, course, 'b')), m[ui] || m.en ? h('div.sub', m[ui] || m.en) : null),
            playBtn({ t: m.t }, course)))),
        text ? h('p.hint', t('replyHint')) : null,
      ];
      const actions = [];
      if (text && aiReady()) {
        // The tutor comments on the answer: what is wrong, or that it is right.
        const b = h('button.btn.link', {
          type: 'button',
          onclick: async () => {
            b.disabled = true;
            extra.textContent = t('thinking');
            try {
              const item = { t: models[0].t, en: `${r.task?.en || ''} (a reply to: "${msg.t}")` };
              extra.replaceChildren(...mixed(await explainMistake({ course, item, answer: text, ex: 'reply', ui }), course));
            } catch (e) {
              const [key, detail] = aiProblem(e);
              extra.textContent = t(key) + (detail ? ' ' + detail : '');
              b.disabled = false;
            }
          },
        }, t('replyTutor'));
        actions.push(h('div.row.wrap', b));
      }
      if (text) {
        actions.push(h('div.row',
          h('button.btn.bad', { type: 'button', onclick: () => done(1) }, t('freeNo')),
          h('button.btn.good', { type: 'button', onclick: () => done(3) }, t('freeYes'))));
      } else {
        actions.push(primary(t('continue'), () => done(1)));
        onEnter = () => done(1);
      }
      const box = h('div.fb.neutral', h('div.fb-head', h('span.fb-ico', { 'aria-hidden': 'true' }), title), ...rows.filter(Boolean), extra, h('div.fb-actions', ...actions));
      foot.replaceChildren(box);
      sheetOpen(true);
      title.focus({ preventScroll: true });
    };
    foot.append(primary(t('replyCompare'), compare));
    onEnter = compare;
    // (the answer box is not focused at once: on a phone the keyboard would cover the message)
    if (tog.audio) say(heardMsg, course);
  }

  // ── graded exercises ───────────────────────────────────────────────────────

  function exercise() {
    const { item, ex } = step;
    const current = step;
    const targets = [item.t, ...item.alt];
    // (kept across a redraw — a keyboard switch, the sound toggled — so the clock is not reset)
    if (!step.shownAt) step.shownAt = Date.now();
    if (step.retry) body.append(h('div.eyebrow.retry', t('again')));
    // A line from a conversation says where it comes from (it was never taught as an item).
    else if (item.x && course.unitById[item.unit]?.story) body.append(h('div.eyebrow', t('fromStory', { title: course.unitById[item.unit].story.title[ui] })));
    // A drill says which unit's pattern it practises.
    else if (item.k === 'd' && course.unitById[item.unit]) body.append(h('div.eyebrow', t('drillEyebrow', { title: course.unitById[item.unit].title[ui] })));
    // The learner's own sentence: nobody has checked it (B8).
    if (item.own) body.append(h('div.eyebrow.own-tag', t('ownItem')));
    switch (ex) {
      case 'listen-mc':
        choices(t(item.lane === 'words' ? 'whatWordMean' : 'whatHear'), h('div.listen', playBtn(item, course, { big: true }), playBtn(item, course, { slow: true })));
        autoSay();
        break;
      case 'read-mc':
        choices(t('whatMean'), h('div.big-tl', tl(item.t, course)));
        break;
      case 'read-recall': {
        // A known sentence is understood from memory, not picked out of four: think of the meaning,
        // then compare and say honestly whether you had it.
        body.append(h('div.prompt', h('div.label', t('whatMean')), h('div.big-tl', tl(item.t, course)), h('p.hint', t('recallHint'))));
        const reveal = () => feedback({ selfGrade: true, recall: true });
        foot.append(primary(t('showMeaning'), reveal));
        onEnter = reveal;
        break;
      }
      case 'listen-recall': {
        // Heard, not read: what people say to you is understood from the sound alone. Recall the meaning,
        // then see the text and the meaning and say honestly whether you had it (B3).
        body.append(h('div.prompt.listen-recall', h('div.label', t(item.lane === 'words' ? 'whatWordMean' : 'whatHear')),
          h('div.listen', playBtn(item, course, { big: true }), playBtn(item, course, { slow: true })),
          h('p.hint', t('hearRecallHint'))));
        const reveal = () => feedback({ selfGrade: true, recall: true });
        foot.append(primary(t('showAnswer'), reveal));
        onEnter = reveal;
        autoSay();
        break;
      }
      case 'letter-mc':
        choices(t('whatSound'), h('div.big-tl.letter', tl(item.t, course)));
        break;
      case 'letter-rev':
        choices(t('whichLetter'), h('div.meaning.big', mean(item)), true);
        break;
      case 'dictation':
        // Only what was actually said counts here, not other ways of expressing the same thing.
        // …plus spellings that sound exactly the same (French fatigué / fatiguée): the ear cannot tell.
        // In the spelling course the meaning is shown too: the ear alone cannot tell яблоко from яблока.
        typed(t('typeHear'), [h('div.listen', playBtn(item, course, { big: true }), playBtn(item, course, { slow: true })),
          course.script ? h('div.meaning', mean(item)) : null], [item.t, ...(item.hom || [])], false, { pronouns: false });
        heardThen(current);
        break;
      case 'cloze': {
        const gap = step.gap || item.c;
        // The gap filled, or the whole sentence typed — but not a short alternative ("Regular" for "Más o
        // ____."), which fills no gap.
        const whole = targets.filter((x, i) => i === 0 || normalize(x, course.lang).split(' ').length > 2);
        typed(t('fillGap'), [h('div.meaning', mean(item)), h('div.cloze', clozeLine(item, gap))], [...gapAnswers(item, gap, course.lang), ...whole], false, { gap });
        break;
      }
      case 'speak':
        // Spoken, a spelling the ear cannot tell apart (fatigué / fatiguée) is the same answer.
        speakEx(t('sayIn', { lang: course.name[ui] }), h('div.meaning.big', mean(item)), [...targets, ...(item.hom || [])]);
        break;
      case 'answer-it': {
        // A question is heard, not read, and answered in the language — the step a conversation needs.
        // Any listed answer counts, met or not, also with a yes / no before it or "and you?" after it.
        const answers = answerForms((step.accept || step.replies || []).flatMap((r) => [r.t, ...r.alt, ...(r.hom || [])]), course.lang);
        // (with the sound off — Quick questions keep this step — the question is read: there is no other way)
        const question = h('div.answer-q', { hidden: tog.audio }, h('div.big-tl', tl(item.t, course)), h('div.sub', mean(item)));
        const peek = tog.audio ? h('button.btn.link.small.peek', {
          type: 'button',
          onclick: () => { step.peeked = true; question.hidden = false; peek.remove(); },
        }, t('showQuestion')) : null;
        const prompt = h('div', tog.audio ? h('div.listen', playBtn(item, course, { big: true }), playBtn(item, course, { slow: true })) : null, peek, question);
        if (canRecognize && tog.mic && !micRefused) speakEx(t('answerIn', { lang: course.name[ui] }), prompt, answers, { anyNumber: true, answerIt: true });
        else typed(t('answerIn', { lang: course.name[ui] }), prompt, answers, false, { anyNumber: true, answerIt: true });
        heardThen(current);
        break;
      }
      case 'read-aloud':
        // (ru35 "г. Хайфа" read as "город Хайфа": the words it is read as count, RU-7)
        speakEx(t('readAloud'), h('div.big-tl', tl(item.t, course)), readAloudTargets(item), { pronouns: false });
        break;
      case 'transform': {
        // A pattern drill (B12): the sentence to start from, heard and shown, and what to change in it; the
        // changed sentence is said or written. (The pattern is one tap away after a miss, as anywhere.)
        const from = { t: item.from };
        const prompt = h('div.drill',
          h('div.drill-from', h('div.big-tl', tl(item.from, course)), playBtn(from, course)),
          h('div.drill-cue', h('span.drill-arrow', { 'aria-hidden': 'true' }), h('span', ...rich(item.cue?.[ui] || item.cue?.en || '', course))));
        const targets = [item.t, ...item.alt];
        if (step.how === 'speak' && canRecognize && tog.mic && !micRefused) speakEx(t('drillSay'), prompt, targets, { prompt: '' });
        else {
          step.how = 'write';
          typed(t('drillWrite'), prompt, targets, true, { prompt: '', drill: true });
        }
        if (tog.audio) say(from, course);
        break;
      }
      default: {
        // An exercise form of a feature package (js/registry.js), drawn with the session's own helpers.
        const custom = exerciseView(ex);
        if (custom) {
          custom({
            step, item, course, cs, ui, tog, body, foot, primary, feedback, typed, speakEx, choices, autoSay,
            setEnter: (fn) => { onEnter = fn; },
          });
          break;
        }
        typed(t('writeIn', { lang: course.name[ui] }), h('div.meaning.big', mean(item)), targets, true);
      }
    }
  }

  function clozeLine(item, gapWord) {
    const gap = normalize(gapWord, course.lang);
    let used = false;
    return h('span.tl', { lang: course.lang, dir: 'ltr' },
      item.t.split(/\s+/).flatMap((w, i) => {
        const out = i ? [' '] : [];
        if (!used && normalize(w, course.lang) === gap) {
          used = true;
          const m = w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
          out.push(m[1], h('span.gap', ' '.repeat(Math.max(4, m[2].length + 1))), m[3]);
        } else if (!used && /['’]/.test(w)) {
          // Elisions (French m'appelle, Italian dov'è): the gap can be the part after the apostrophe.
          const parts = w.split(/(['’])/);
          const k = parts.findIndex((part) => normalize(part, course.lang) === gap);
          if (k >= 0) {
            used = true;
            const m = parts[k].match(/^(.*?)([^\p{L}\p{N}]*)$/u);
            out.push(parts.slice(0, k).join(''), h('span.gap', ' '.repeat(Math.max(4, m[1].length + 1))), m[2], parts.slice(k + 1).join(''));
          } else out.push(w);
        } else out.push(w);
        return out;
      }));
  }

  function choices(label, promptNode, reverse = false) {
    const opts = buildChoices(step.item, { course, cs, ui, rng: Math.random, reverse, me: session.me });
    const grid = h('div.choices' + (reverse ? '.letters' : ''));
    opts.forEach((o) => {
      const btn = h('button.choice', { type: 'button' }, reverse ? tl(o.text, course) : o.text);
      btn.onclick = () => {
        [...grid.children].forEach((b, i) => {
          b.disabled = true;
          if (opts[i].correct) b.classList.add('right');
        });
        if (!o.correct) btn.classList.add('wrong');
        feedback({ correct: o.correct, rating: o.correct ? 3 : 1, input: o.text, chosen: true, picked: o.correct ? null : o.item });
      };
      grid.append(btn);
    });
    body.append(h('div.prompt', h('div.label', label), promptNode), grid);
  }

  // prompt: the English meaning the pronoun rule reads (the item's, unless given); drill: a transformation;
  // gap: the word a gap stands for (cloze), so that a gap typed alone is checked in its sentence.
  function typed(label, promptNode, listed, hintable, { pronouns = true, anyNumber = false, answerIt = false, prompt = null, drill = false, gap = '' } = {}) {
    const input = h('input.answer', {
      type: 'text', lang: course.lang, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off',
      autocorrect: 'off', spellcheck: false, enterKeyHint: 'done', maxLength: 300, 'aria-label': label,
    });
    if (draft) { input.value = draft; draft = ''; }
    // The first keystroke ends the search for the words (latency, and the slow-answer rule for a heard question).
    input.addEventListener('input', () => { if (!step.firstInput && input.value.trim()) step.firstInput = Date.now(); });
    const card = cs.cards[step.cid];
    const timed = TIMED.includes(step.ex) && step.ex !== 'speak' && !step.retry && card && card.s >= SLOW_AFTER;
    const hintBox = h('div.hint-box');
    const showHint = () => {
      step.hinted = true;
      // (a drill's answer in the learner's own gender: drillModel)
      hintBox.replaceChildren(tl(drillModel(step.item, session.me, [], course.lang, { ex: step.ex, ui }).replace(/(\p{L})(\p{L}*)/gu, (m, a, b) => a + '·'.repeat(b.length)), course, 'mono'));
    };
    if (step.hinted && hintable) showHint();
    const check = () => {
      if (!input.value.trim()) return input.focus();
      // (the drill given back unchanged, the commas and capitals of the spelling course, About me, another word
      // order: gradeTyped)
      const { r, targets, unchanged } = gradeTyped({
        course, item: step.item, ex: step.ex, input: input.value, listed, me: session.me, strict: state.settings.strictAccents,
        pronouns, anyNumber, answerIt, prompt, drill, gap, accept: step.accept || step.replies || [],
      });
      const correct = r.result !== 'wrong';
      input.disabled = true;
      if (answerIt && !correct && allKnown(input.value, course.lexicon, course.lang) && !nearMiss(input.value, targets, course.lang, { question: step.item.t })) {
        feedback({ selfGrade: true, input: input.value, answerIt: true, free: true });
        return;
      }
      // Typed another phrase the learner knows: say which, so the two are told apart. (Not in a drill: there
      // the sentence started from is itself known, and the comparison below says what changed.)
      const other = !correct && !answerIt && !drill ? course.items.find((o) => o !== step.item && cs.intro[o.id] && o.k !== 'l'
        && !targets.includes(o.t) && ['ok', 'accent'].includes(checkTyped(input.value, [o.t, ...o.alt], { lang: course.lang, lexicon: course.lexicon }).result)) : null;
      if (other) {
        feedback({ correct: false, rating: 1, input: input.value, typedAnswer: true, saidOther: other });
        return;
      }
      step.latency = step.firstInput && step.shownAt ? step.firstInput - step.shownAt : null;
      const slow = timed && correct && step.latency > SLOW_MS;
      // The grader's one line: why a wrong answer is wrong (a sound slip), or a note on a right one (a polite
      // word added, a number in digits) — and in a drill, an answer that changed nothing.
      feedback({
        correct, rating: correct ? (r.result === 'ok' && !step.hinted && !step.peeked && !slow ? 3 : 2) : 1, verdict: r.result, input: input.value,
        typedAnswer: !answerIt, answerIt, best: r.best, slow, why: unchanged ? { en: t('drillSame'), he: t('drillSame') } : r.why, note: r.note, unchanged,
      });
    };
    const giveUp = () => {
      input.disabled = true;
      feedback({ correct: false, rating: 1, input: '', gaveUp: true });
    };
    // The first time a sentence of two words or more is written, its words can be tapped into place: they are laid
    // out below the answer with a few words of other sentences, in no order. Typing still works; from the second
    // time on there are no tiles. (Typing a whole new sentence on a phone a minute after meeting it was the step
    // where a first session stalled.)
    const bank = (() => {
      if (!step.first || step.ex !== 'produce' || drill || gap || answerIt || course.script || input.value) return null;
      const bare = (w) => w.replace(/^[¿¡"«„“(]+|[.,!?;:»"”)…]+$/gu, '');
      const words = String(step.item.t).split(/\s+/).map(bare).filter(Boolean);
      if (words.length < 2 || words.length > 8) return null;
      const same = (a, b) => a.toLowerCase() === b.toLowerCase();
      const others = [...new Set(course.items.filter((o) => o !== step.item && cs.intro[o.id] && o.k !== 'l' && o.k !== 'd')
        .flatMap((o) => String(o.t).split(/\s+/).map(bare)).filter((w) => w && !words.some((x) => same(x, w))))];
      const mix = (list) => list.map((w) => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      const typedWords = () => input.value.split(/\s+/).filter(Boolean);
      const tiles = mix([...words, ...mix(others).slice(0, 3)]).map((w) => {
        const tile = h('button.tile', { type: 'button', 'aria-pressed': 'false' }, tl(w, course));
        tile.onclick = () => {
          const now = typedWords();
          if (tile.classList.contains('used')) {
            const k = now.map((x) => bare(x).toLowerCase()).lastIndexOf(w.toLowerCase());
            if (k >= 0) now.splice(k, 1);
          } else now.push(w);
          input.value = now.join(' ');
          input.dispatchEvent(new Event('input', { bubbles: true }));
        };
        return [w, tile];
      });
      // (a tile is marked used while its word is in the answer — typed or tapped — one tile for each time it is there)
      const sync = () => {
        const left = typedWords().map((x) => bare(x).toLowerCase());
        for (const [w, tile] of tiles) {
          const k = left.indexOf(w.toLowerCase());
          if (k >= 0) left.splice(k, 1);
          tile.classList.toggle('used', k >= 0);
          tile.setAttribute('aria-pressed', String(k >= 0));
        }
      };
      input.addEventListener('input', sync);
      return h('div.bank', { role: 'group', 'aria-label': t('bankLabel') }, tiles.map((x) => x[1]));
    })();
    // "Check" waits, dimmed, until there is something to check (a tap on it then leads to the answer box).
    const checkBtn = primary(t('check'), check);
    const idle = () => checkBtn.classList.toggle('idle', !input.value.trim());
    input.addEventListener('input', idle);
    idle();
    body.append(h('div.prompt', h('div.label', label), promptNode, hintBox),
      h('div.answer-wrap', input, bank, keyRow(input, course, (sys) => { draft = input.value; state.settings.sysKb = sys; save(); redraw(); })));
    foot.append(
      h('div.row',
        h('button.btn.ghost', { type: 'button', onclick: giveUp }, t('dontKnow')),
        hintable ? h('button.btn.ghost', { type: 'button', onclick: () => { showHint(); input.focus(); } }, t('hint')) : null),
      checkBtn);
    onEnter = check;
    // (with word tiles on screen the keyboard stays down until the answer box is tapped: the tiles need the room)
    if (!bank) setTimeout(() => input.focus(), 50);
  }

  // Saying it from the meaning (speak) or reading the written text aloud (read-aloud).
  function speakEx(label, promptNode, targets, { pronouns = true, anyNumber = false, answerIt = false, prompt = null } = {}) {
    const status = h('div.heard', { 'aria-live': 'polite' });
    const useMic = canRecognize && tog.mic && !micRefused;
    // A sentence known for weeks should come without a long search: how long it takes to start speaking
    // is noted (from the prompt to the first sound heard), and a slow right answer counts as hard, never
    // as wrong. New, missed and retried items are not timed.
    const card = cs.cards[step.cid];
    const timed = TIMED.includes(step.ex) && !step.retry && card && card.s >= SLOW_AFTER;
    if (!step.shownAt) step.shownAt = Date.now();
    const mic = h('button.mic', { type: 'button', 'aria-label': t('tapSpeak') }, icon('mic', 42));
    mic.onclick = () => {
      if (revealed) return; // the answer is on screen now: saying it again proves nothing
      if (listening) return listening.stop();
      stopSpeaking();
      mic.classList.add('live');
      status.textContent = t('listening');
      const tapped = Date.now();
      let firstSound = 0;
      const mine = (listening = recognize(course.lang, (interim) => { firstSound ||= Date.now(); step.firstInput ||= firstSound; status.textContent = interim; }));
      mine.promise.then((guesses) => {
        if (listening !== mine) return;
        listening = null;
        mic.classList.remove('live');
        if (!guesses.length) { status.textContent = t('heardNothing'); return; }
        // (About me: gradeSpoken)
        const { r, targets: heardTargets, opts: heardOpts } = gradeSpoken({
          course, item: step.item, ex: step.ex, guesses, listed: targets, me: session.me, pronouns, anyNumber, answerIt, prompt, accept: step.accept || step.replies || [],
        });
        // A drill said as it started (heard as its starting sentence).
        const drill = step.ex === 'transform';
        const unchanged = drill && !r.ok && checkSpoken([r.heard], [step.item.from], course.lang, course.lexicon, { pronouns, prompt: '', ownName: !step.item.x }).ok;
        // Heard clearly, and it is another phrase the learner knows: no retry, but a contrast. (Not in a drill:
        // there the sentence started from is itself known, and the retry says to change it.)
        const other = r.ok || drill ? null : course.items.find((o) => o !== step.item && cs.intro[o.id] && o.k !== 'l'
          && !targets.includes(o.t) && ['ok', 'accent'].includes(checkTyped(r.heard, [o.t, ...o.alt, ...(o.hom || [])], { lang: course.lang, lexicon: course.lexicon }).result));
        if (other && !answerIt) {
          status.className = 'heard';
          status.textContent = '';
          feedback({ correct: false, rating: 1, input: r.heard, spoken: true, saidOther: other });
          return;
        }
        // A clear answer of the learner's own (real words, not on the list) cannot be checked: no retry for it.
        const own = answerIt && !r.ok && allKnown(r.heard, course.lexicon, course.lang) && !nearMiss(r.heard, targets, course.lang, { question: step.item.t });
        // The recogniser is a rough judge: one free second try before anything is marked. When the first
        // try was real words and close (one word off), the retry says which word — and for a "to be" /
        // "to have" mix-up or a changed ending, which contrast — instead of a neutral "try again".
        if (!r.ok && !step.spokenOnce && !own) {
          step.spokenOnce = true;
          const near = retryHint(r.heard, targets, course);
          status.className = 'heard retry';
          status.textContent = unchanged ? t('drillSameRetry', { heard: r.heard })
            : near ? t(near.kind === 'verb' ? 'retryVerb' : near.kind === 'ending' ? 'retryEnding' : 'retryWord', { heard: r.heard, w: near.said, pair: near.pair || '' })
              : t('heardRetry', { heard: r.heard });
          return;
        }
        status.className = 'heard';
        status.textContent = '';
        // An answer of the learner's own, in real words of the language, cannot be checked: compare instead.
        if (own) {
          feedback({ selfGrade: true, input: r.heard, answerIt: true, heardIt: true, free: true });
          return;
        }
        // Right only at the second try, or after peeking at the question: remembered, but not easily.
        // Right, but only after a long search for a sentence known for weeks: the same.
        if (!step.spokenOnce) step.latency = (firstSound || tapped) - step.shownAt;
        const slow = timed && r.ok && !step.spokenOnce && (firstSound || tapped) - step.shownAt > SLOW_MS;
        // The grader's line for what was heard: a polite word added to a right answer, or a sound the
        // language tells apart that was missed (caro for carro).
        const g = r.heard ? checkTyped(r.heard, heardTargets, { lang: course.lang, lexicon: course.lexicon, typos: false, ...heardOpts }) : {};
        feedback({ correct: r.ok, rating: r.ok ? (step.spokenOnce || step.peeked || slow ? 2 : 3) : 1, input: r.heard, spoken: !answerIt, answerIt, heardIt: answerIt, slow, why: r.ok ? null : unchanged ? { en: t('drillSame'), he: t('drillSame') } : g.why, note: r.ok ? g.note : null, unchanged });
      }).catch((e) => {
        if (listening !== mine) return;
        listening = null;
        mic.classList.remove('live');
        if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.message)) {
          // No point offering the microphone again this session: say it aloud and compare instead.
          micRefused = true;
          toast(t('micRefused'));
          redraw();
          return;
        }
        status.textContent = t(e.message === 'network' ? 'micNetwork' : 'micError');
      });
    };
    body.append(h('div.prompt', h('div.label', label), promptNode),
      useMic ? h('div.mic-wrap', mic, h('div.hint', t('tapSpeak')), status) : h('p.hint', t('sayThenCheck')));
    const reveal = () => feedback({ selfGrade: true });
    foot.append(h('button.btn' + (useMic ? '.ghost' : '.primary'), { type: 'button', onclick: reveal }, t('showAnswer')));
    if (!useMic) onEnter = reveal;
  }

  // ── feedback ───────────────────────────────────────────────────────────────

  // why / note: the grader's own line ({ en, he }, [[…]] in the language) — why a wrong answer is wrong (a
  // sound slip), or a note on a right one (a polite word added, a number in digits).
  function feedback({ correct = false, rating = 1, verdict = '', input = '', typedAnswer = false, spoken = false, selfGrade = false, gaveUp = false, best = '', chosen = false, picked = null, saidOther = null, answerIt = false, heardIt = false, slow = false, free = false, recall = false, why: whyLine = null, note: noteLine = null, unchanged = false }) {
    const current = step;
    const { item } = current;
    stopListening();
    revealed = true;
    onEnter = null;
    body.querySelector('.peek')?.remove(); // the question is in the sheet now
    let res = { correct, rating };
    if (!selfGrade) buzz(correct);
    // The verdict is announced and takes the focus, so it is heard and the keyboard stays in the sheet.
    const title = h('div.fb-title', { role: 'status', tabIndex: -1 });
    const box = h('div.fb');
    const paint = () => {
      box.className = 'fb ' + (selfGrade ? 'neutral' : res.correct ? (res.rating < 3 && (verdict === 'accent' || verdict === 'typo' || verdict === 'spelling') ? 'warn' : 'ok') : 'bad');
      title.textContent = selfGrade ? t(free ? 'freeTitle' : recall ? 'recallTitle' : 'compare')
        : !res.correct ? t(gaveUp ? 'hereItIs' : 'notQuite')
        : verdict === 'accent' ? t('almostAccent') : verdict === 'typo' ? t('almostTypo') : verdict === 'spelling' ? t('almostSpelling') : t('correct');
    };
    paint();

    const rows = [];
    // The comparison shown uses the same accent rule as the verdict, so a missed accent that made the
    // answer wrong is the thing that gets highlighted. An answer accepted with a warning (accent, typo)
    // is compared exactly, against the answer it was taken for, so the learner sees what to fix.
    const near = verdict === 'accent' || verdict === 'typo' || verdict === 'spelling';
    const compared = typedAnswer || (spoken && !correct);
    // After a sentence was said: record yourself and compare with the model (js/record.js, B6; null where
    // recording is not possible).
    const said = spoken || ['speak', 'read-aloud'].includes(current.ex) || (current.ex === 'transform' && current.how === 'speak');
    // (the language's pronunciation tip once a session, under the first sentence it is about: ES-m1)
    // (a drill that speaks of the speaker: its answer in the learner's own gender, shown, played and recorded — drillModel)
    const model = drillModel(item, session.me, [best, input], course.lang, { ex: current.ex, ui });
    const shown = shownAs(item, model);
    const rec = said ? recordButton({ text: model, lang: course.lang, rate: state.settings.rate, tip: canRecord() && tipNow(item.t) }) : null;
    const slipOf = near && best ? slipAgainst(item, current.ex, best, model) : null;
    const d = compared ? diffWords(input, slipOf || named(shown, model), course.lang, { strict: near || state.settings.strictAccents || !!course.script }) : null;
    // One line under the verdict, as the grader gave it.
    const graderLine = (x) => (x && (x[ui] || x.en) ? rich(x[ui] || x.en, course) : null);
    if (whyLine && !correct && graderLine(whyLine)) rows.push(h('div.fb-why.fb-grader', ...graderLine(whyLine)));
    if (noteLine && correct && graderLine(noteLine)) rows.push(h('div.fb-why.fb-note', ...graderLine(noteLine)));
    if (free) rows.push(h('p.hint', t('freeAnswer')));
    if (answerIt) {
      // The question as text now, what was answered, and answers that would have been right — with the
      // learner's own name where an answer says Dani.
      if (input) rows.push(h('div.fb-yours', h('span.fb-k', t(heardIt ? 'heard' : 'yourAnswer')), ' ', h('bdi', tl(input, course))));
      rows.push(h('div.fb-answer', tl(named(item), course), playBtn(item, course)));
      rows.push(h('div.fb-meaning', mean(item)));
      rows.push(h('div.fb-replies', h('span.fb-k', t('couldAnswer')),
        (current.replies || []).slice(0, 4).map((r) => h('div', h('bdi', tl(named(r), course, 'b')), mean(r) ? [' — ', mean(r)] : null))));
    } else if (saidOther) {
      // Heard clearly, and it was a different phrase: say which, so the two are told apart.
      rows.push(h('div.fb-yours', h('span.fb-k', t(spoken ? 'youSaid' : 'youWrote')), ' ', h('bdi', tl(saidOther.t, course)), ' = ', mean(saidOther)));
    }
    if (picked) {
      // The option chosen was itself something: say what, so the confusion is cleared up.
      rows.push(h('div.fb-yours', h('span.fb-k', t('youPicked')), ' ', h('bdi', tl(picked.st || picked.t, course)), ' = ', mean(picked)));
    }
    // (an answer that was another known phrase is shown once, above, with its meaning)
    if (answerIt) { /* rows done above */ } else if (compared && !saidOther && current.ex !== 'cloze' && (!correct || near)) {
      rows.push(h('div.fb-yours', h('span.fb-k', t(spoken ? 'heard' : 'yourAnswer')), ' ',
        h('span.tl', { lang: course.lang, dir: 'ltr' }, line(d.input, 'span.miss'))));
      rows.push(h('div.fb-answer', h('span.tl', { lang: course.lang, dir: 'ltr' }, line(d.target, 'mark')), playBtn(shown, course), rec));
    } else {
      if (input && !saidOther && (spoken || (!correct && typedAnswer))) {
        rows.push(h('div.fb-yours', h('span.fb-k', t(spoken ? 'heard' : 'yourAnswer')), ' ', h('bdi', tl(input, course))));
      }
      rows.push(h('div.fb-answer', tl(named(shown), course), playBtn(shown, course), rec));
    }
    // A drill: the sentence it started from, then what was asked.
    if (item.k === 'd') rows.push(h('div.fb-yours.fb-from', h('span.fb-k', t('drillFrom')), ' ', h('bdi', tl(item.from, course))));
    if (!answerIt) rows.push(h('div.fb-meaning', mean(item)));
    if (item.own) rows.push(h('p.hint.own-note', t('ownNote')));
    // A word of the words lane: the sentence it was heard in.
    if (item.lane === 'words') rows.push(h('div.word-frame', frameLine(item)));
    if (slow) rows.push(h('p.hint', t('startSooner')));
    // In the spelling course a misspelling is explained by the rule it breaks, in one line.
    // Each misspelled word with its stress-marked form, so a slip under stress is not blamed on a vowel rule.
    // (a word the letter comparison could not pair — нравица for нравится — is paired by its place: slipPairs)
    const why = !correct && d ? explainSlips(course, slipPairs(d, item.st), { unit: item.unit }) : [];
    // Words run together or split apart (незнаю, в месте): a word-by-word comparison cannot see them, so the
    // whole answer is compared too — each rule once, and only from its unit on. (A dropped hyphen is named
    // below, word by word.)
    if (!correct && typedAnswer && input) {
      for (const b of boundarySlips(course, input, item.t, { unit: item.unit, hyphens: false })) {
        if (!why.some((w) => w.unit === b.unit || w.text.en === b.text.en)) why.push(b);
      }
    }
    for (const w of why) rows.push(h('div.fb-why', ...rich(w.text[ui], course)));
    // A Russian word typed without its hyphen ("кто то", "ктото"): every letter is right, so say why it is not.
    if (!correct && typedAnswer && input && course.lang.startsWith('ru')) {
      const said = ` ${normalize(input, course.lang)} `;
      const bare = (x) => x.toLowerCase().replace(/\u0301/g, '');
      for (const m of new Set(item.t.match(/[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)+/gu) || [])) {
        const parts = normalize(m.replace(/-/g, ' '), course.lang).split(' ');
        if (!bare(input).includes(bare(m)) && (said.includes(` ${parts.join(' ')} `) || said.includes(` ${parts.join('')} `))) {
          rows.push(h('div.fb-why', ...rich(t('hyphenWord', { w: m }), course)));
        }
      }
    }
    if (item.n && noteFits({ course, ex: current.ex, correct, typedAnswer, diff: d, why, input, target: item.t })) rows.push(h('div.note', rich(item.n[ui], course)));

    const rule = h('div.fb-rule', { hidden: true });
    const extra = h('div.fb-extra');
    let committed = false;
    // (the miss kept for the card: what was typed or heard, or the phrase picked in its place — B16)
    const commit = () => { if (!committed) { committed = true; session.answer(current, { ...res, input: picked ? picked.t : input, latency: current.latency ?? null }); } };
    const cont = () => { pending = null; commit(); advance(); };
    const actions = [];
    if (selfGrade) {
      actions.push(h('div.row',
        h('button.btn.bad', { type: 'button', onclick: () => { res = { correct: false, rating: 1, self: true }; cont(); } }, t(free ? 'freeNo' : 'notYet')),
        h('button.btn.good', { type: 'button', onclick: () => { res = { correct: true, rating: 3, self: true }; cont(); } }, t(free ? 'freeYes' : 'gotItSelf'))));
    } else {
      pending = commit;
      const side = [];
      const overrulable = canOverrule({ course, ex: current.ex, correct, gaveUp, saidOther, unchanged, typedAnswer, spoken, answerIt, input });
      commit.settled = !overrulable;
      if (overrulable) {
        const b = h('button.btn.link', {
          type: 'button',
          onclick: () => {
            if (!committed) { res = { correct: true, rating: 2, self: true }; verdict = ''; paint(); commit.settled = true; }
            b.remove();
          },
        }, t('wasRight'));
        side.push(b);
      }
      // What was wrong is shown above; this is the why — the unit's rule, one tap away, no AI needed.
      // (a word of the words lane belongs to no unit: it has no rule to show)
      const ruleUnit = course.unitById[why[0]?.unit] || course.unitById[item.unit];
      if (!correct && ruleUnit) {
        // The rule behind the slip when there is one; otherwise the unit this item belongs to.
        const unit = ruleUnit;
        const fillRule = () => { if (!rule.childNodes.length) rule.append(h('div.eyebrow', t('ruleOf', { n: unit.index + 1 }), ' · ', unit.title[ui]), ...rich(unit.pattern[ui], course)); };
        const ruleBtn = h('button.btn.link', {
          type: 'button', 'aria-expanded': 'false',
          onclick: () => {
            fillRule();
            rule.hidden = !rule.hidden;
            ruleBtn.textContent = t(rule.hidden ? 'showRule' : 'hideRule');
            ruleBtn.setAttribute('aria-expanded', String(!rule.hidden));
          },
        }, t('showRule'));
        side.push(ruleBtn);
        // The rule stays one tap away rather than opening by itself: the unit's explanation is often
        // about something else than this slip, and the letters marked above already show what was wrong.
      }
      if (!correct && aiReady() && item.k !== 'l') {
        const b = h('button.btn.link', {
          type: 'button',
          onclick: async () => {
            b.disabled = true;
            extra.textContent = t('thinking');
            try {
              extra.replaceChildren(...mixed(await explainMistake({ course, item, answer: input, chosen, ex: current.ex, ui }), course));
            } catch (e) {
              const [key, detail] = aiProblem(e);
              extra.textContent = t(key) + (detail ? ' ' + detail : '');
              b.disabled = false;
            }
          },
        }, t('explain'));
        side.push(b);
      }
      if (side.length) actions.push(h('div.row.wrap', side));
      actions.push(primary(t('continue'), cont));
      onEnter = cont;
    }
    // The buttons stay at the bottom of the sheet, reachable however long the explanation above them is.
    box.append(h('div.fb-head', h('span.fb-ico', { 'aria-hidden': 'true' }), title), ...rows, rule, extra, h('div.fb-actions', ...actions));
    foot.replaceChildren(box);
    sheetOpen(true);
    title.focus({ preventScroll: true });
    if (tog.audio) say(shown, course);
  }

  // ── end of session ─────────────────────────────────────────────────────────

  function summary() {
    onEnter = null;
    lastFocus = null;
    const s = session.stats;
    const now = Date.now();
    // Ended before the time was up because nothing was left: today's practice is complete all the same.
    if (mode === 'daily' && s.elapsed < limit && (s.n || s.newItems)) {
      const d = (state.days[dayKey(now)] ||= { ms: 0, n: 0, ok: 0, new: 0, by: {} });
      (d.doneBy ||= {})[course.id] = 1;
    }
    const tomorrow = Object.values(cs.cards).filter((c) => c.due <= dayStart(now) + DAY).length;
    const stat = (v, k, cls = '') => h('div.stat' + cls, h('div.stat-v', v), h('div.stat-k', k));
    const earned = headline(newMilestones({ course, cs, days: state.days, earned: state.milestones }));
    const levelNow = levelInfo(cs.xp || 0).level;
    const any = s.n || s.newItems || s.story || Object.keys(s.steps || {}).length;
    const ranOut = mode === 'daily' && s.elapsed < limit;
    const finished = ranOut && course.items.every((i) => cs.intro[i.id]);
    const mins = Math.max(1, Math.floor(s.elapsed / 60000));
    root.classList.add('done');
    body.replaceChildren(h('div.card.summary',
      h('div.sum-head',
        h('div.medal' + (any ? '' : '.quiet'), icon(any ? 'check' : 'moon', 44)),
        h('h2', t(!any ? (mode === 'daily' ? 'emptyDaily' : 'emptyFocus') : ranOut ? 'sessionAllDone' : 'sessionDone'))),
      finished ? h('p.lead', t('courseFinished', { n: course.units.length })) : null,
      // The course-end screen (js/views/checkpoint.js): what the course lets you do, how to keep it, where to go
      // next. It takes the session's place in the history, so that Back from it does not start another session.
      finished ? h('button.btn.ghost.s-course-end', { type: 'button', onclick: () => location.replace('#/course-end') }, t('ceOpen')) : null,
      // With nothing new left, the conversations are the best thing to go back to.
      finished && course.units.some((u) => u.story) ? h('button.btn.ghost', { type: 'button', onclick: () => go('course?unit=' + [...course.units].reverse().find((u) => u.story).id) }, t('replayStory')) : null,
      finished && aiReady() ? h('button.btn.ghost', { type: 'button', onclick: () => go('tutor') }, t('talkTutor')) : null,
      // What went wrong comes first: it is the one thing on this screen worth acting on.
      s.mistakes.length ? h('div.card',
        h('h3', t('toReview')),
        // (the sentence and its meaning both with the learner's own name, where About me has one: DF-m5)
        h('ul.items', s.mistakes.map((it) => h('li', playBtn(it, course), h('div', tl(named(it), course, 'b'), h('div.sub', mean(it)))))),
        // (the mistake notebook keeps them, with what was answered, for 30 days: B16. It takes the session's
        // place in the history, so that Back from it does not start another session.)
        h('button.btn.link.small.mk-from-summary', { type: 'button', onclick: () => location.replace('#/mistakes') }, t('mkOpen'))) : null,
      any ? h('div.stats',
        s.story ? stat(`${s.story.correct}/${s.story.total}`, t('sStory'), '.hl.wide') : null,
        stat(mins, t(mins === 1 ? 'sMinutes1' : 'sMinutes')),
        stat(s.n, t(s.n === 1 ? 'sExercises1' : 'sExercises')),
        stat(s.n ? Math.round((s.ok / s.n) * 100) + '%' : '–', t('sAccuracy')),
        // (letters, words of the words lane: met today too, though not against the day's ceiling)
        stat(s.newItems + s.freeNew + s.newWords, t(s.newItems + s.freeNew + s.newWords === 1 ? 'sNew1' : 'sNew')),
        s.xp ? stat('+' + s.xp, t('sPoints')) : null) : null,
      levelNow > levelAtStart ? h('div.callout', icon('trend'), h('div', h('b', t('levelUp', { n: levelNow })))) : null,
      // (a level reached is already said just above: not again as a badge)
      earned.filter((m) => m.kind !== 'level').length ? h('div.badges.stack', earned.filter((m) => m.kind !== 'level').map((m) => badge(m, '.new'))) : null,
      s.n ? h('p.hint', t(tomorrow === 1 ? 'tomorrow1' : 'tomorrow', { n: tomorrow })) : null));
    foot.replaceChildren(
      h('button.btn.ghost', {
        type: 'button',
        onclick: () => {
          if (!session.queue.length && !session.extend(Date.now(), { force: true })) return toast(t('nothingMore'));
          root.classList.remove('done');
          limit = session.stats.elapsed + 5 * 60000;
          advance();
        },
      }, t('keepGoing')),
      primary(t('done'), () => leave('')));
    // The summary starts at its heading, like any screen (the button that led here is gone).
    sheetOpen(true);
    requestAnimationFrame(() => { if (!step && body.isConnected) focusStep(); });
    save();
  }

  advance();
  return root;
}
