// Optional AI tutor. Calls the Claude Messages API straight from the browser with the learner's own key
// (kept in this device's storage only). The app is a static site without a build step, so this is plain fetch.
//
// Round 2 (W1-T, ROADMAP B18): the cheapest model by default, with what a conversation costs; a formal way of
// address; the learner's About-me details only when they allowed it (state.ext.me.aiOk); a unit to practise
// and trip situations; corrections that can be saved as the learner's own sentences; "Make me a text",
// kept only when the learner knows at least 95% of its words (js/listen.js coverage); and corrections for
// "Say it your way".

import { state } from './store.js';
import { coverage } from './listen.js';

const URL = 'https://api.anthropic.com/v1/messages';
// [id, name, US$ per million input tokens, output tokens, cache reads] — list prices (November 2026), for the
// cost note. Cache reads are priced per model (0.05× the input price on Opus 5.5 and Sonnet 5.5, 0.1× on
// Haiku 5.5); a cache write (5-minute, as ask() asks for) is 1.25× the input price on all three. Haiku 5.5's
// prices are those of a prompt of up to 100K tokens, which a tutor's request never comes near.
export const MODELS = [
  ['claude-opus-5-5', 'Claude Opus 5.5', 4, 20, 0.2],
  ['claude-sonnet-5-5', 'Claude Sonnet 5.5', 2, 10, 0.1],
  ['claude-haiku-5-5', 'Claude Haiku 5.5', 0.1, 0.5, 0.01],
];
const HAS_FALLBACK = new Set(['claude-opus-5-5', 'claude-sonnet-5-5']);

export const aiReady = () => !!state.settings.aiKey;

// The cheapest model, by the price of a typical conversation (TEN_MINUTES below).
export function cheapestModel() {
  return MODELS.map(([id]) => [id, costOf(TEN_MINUTES, id)]).reduce((a, b) => (b[1] < a[1] ? b : a))[0];
}
export const modelName = (id) => MODELS.find((m) => m[0] === id)?.[1] || id;

// The cheapest model is the default (B18). The saved state of a learner who never added a key still names the
// old default; nothing was chosen with a key in mind, so the cheapest takes its place, once — state.ext.talk.ai
// marks it done, and a model picked in Settings afterwards (or already in use with a key) is kept.
export function defaultModel(st = state) {
  if (!st?.settings) return false;
  const ext = (st.ext ||= {});
  const box = ext.talk && typeof ext.talk === 'object' && !Array.isArray(ext.talk) ? ext.talk : (ext.talk = {});
  if (box.ai === 1) return false;
  box.ai = 1;
  if (st.settings.aiKey) return false;
  st.settings.aiModel = cheapestModel();
  return true;
}
// The model a request uses: the one chosen, if it is one of MODELS, else the cheapest.
export function aiModel() {
  defaultModel();
  const id = state.settings.aiModel;
  return MODELS.some((m) => m[0] === id) ? id : cheapestModel();
}

// What a request cost in US$ at list prices, from the token counts the API reports (response.usage).
export function costOf(usage, model = aiModel()) {
  const row = MODELS.find((m) => m[0] === model);
  if (!row || !usage) return 0;
  const n = (x) => (Number.isFinite(x) && x > 0 ? x : 0);
  const [, , inp, out, read = inp * 0.1] = row;
  return (n(usage.input_tokens) * inp + n(usage.cache_creation_input_tokens) * inp * 1.25
    + n(usage.cache_read_input_tokens) * read + n(usage.output_tokens) * out) / 1e6;
}
// A rough ten-minute chat (judgement, from the shape of these requests): about 20 turns; the instructions and
// the earlier turns are read from the cache after the first request; each answer with its thinking about
// 700 tokens at low effort.
export const TEN_MINUTES = { input_tokens: 10000, cache_creation_input_tokens: 12000, cache_read_input_tokens: 60000, output_tokens: 14000 };
export const estimateCost = (model = aiModel()) => costOf(TEN_MINUTES, model);
// "$0.40", "$0.01", "< $0.01".
export const money = (usd) => (usd < 0.005 ? '< $0.01' : '$' + usd.toFixed(2));
// (once the prices above are defined)
defaultModel();

async function post(body, betas) {
  const headers = {
    'content-type': 'application/json',
    'x-api-key': state.settings.aiKey,
    'anthropic-version': '2026-10-21',
    'anthropic-dangerous-direct-browser-access': 'true',
  };
  if (betas) headers['anthropic-beta'] = betas;
  let res;
  try {
    res = await fetch(URL, { method: 'POST', headers, body: JSON.stringify(body) });
  } catch {
    // fetch rejects only when the request never got an answer: no connection, or it was blocked.
    const err = new Error('offline');
    err.offline = true;
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

// max_tokens covers the model's thinking as well as its answer (thinking is always on for the
// current models), so it is set well above the few sentences that are wanted.
// onUsage(usage, model): the token counts of the answer, for the cost of the conversation.
export async function ask({ system, messages, maxTokens = 8000, onUsage = null }) {
  const model = aiModel();
  const body = {
    model, max_tokens: maxTokens, system, messages, output_config: { effort: 'low' },
    // The instructions and the earlier turns are the same on every request of a conversation:
    // let the API reuse them instead of billing them in full each time.
    cache_control: { type: 'ephemeral' },
  };
  let out;
  if (HAS_FALLBACK.has(model)) {
    // If a safety classifier declines a turn, let the API route it to a fallback model instead of failing.
    out = await post({ ...body, fallbacks: 'default' }, 'server-side-fallback-2026-07-01');
    if (out.res.status === 400) out = await post(body);
  } else {
    out = await post(body);
  }
  const { res, data } = out;
  if (!res.ok) {
    const err = new Error(data?.error?.message || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  // (billed whatever the answer was)
  if (onUsage && data?.usage) { try { onUsage(data.usage, model); } catch { /* a display only */ } }
  if (data.stop_reason === 'refusal') throw new Error('refusal');
  const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  if (!text) throw new Error('empty'); // e.g. the limit was used up before any answer was written
  return text;
}

// Which message to show for a failed request: [i18n key, extra detail or ''].
export function aiProblem(e) {
  if (e.offline) return ['aiOffline', ''];
  if (e.status === 401 || e.status === 403) return ['aiBadKey', ''];
  if (e.status === 429) return ['aiBusy', ''];
  if (e.status >= 500) return ['aiDown', ''];
  if (e.message === 'refusal') return ['aiRefused', ''];
  if (e.message === 'empty') return ['aiError', ''];
  // The server's own text is English and technical: it goes to the console, never into the message.
  if (e.message) console.warn('AI request failed:', e.status || '', e.message);
  if (e.status === 404) return ['aiModel', ''];
  if (e.status === 400 && /credit|billing|balance/i.test(e.message || '')) return ['aiCredit', ''];
  return ['aiError', ''];
}

const UI_NAME = { en: 'English', he: 'Hebrew' };

// How the partner addresses the learner: the informal "you" the courses teach, or the formal one (B18).
const INFORMAL = { es: 'tú', de: 'du', fr: 'tu', it: 'tu', pt: 'você' };
const FORMAL = { es: 'usted', de: 'Sie', fr: 'vous', it: 'Lei', pt: 'o senhor / a senhora' };
export const addressOf = (courseId, formal = false) => (formal ? FORMAL : INFORMAL)[courseId] || '';
export const hasFormal = (courseId) => !!FORMAL[courseId];

// Situations for a trip (B18): a phone call, a bar, a hotel problem, a pharmacy, something lost. key: the
// chip's label (js/strings/talk.js); en: what the partner is told.
export const TRIPS = [
  { key: 'tuTripPhone', en: 'A phone call: the learner phones a small restaurant to book a table for tonight. You answer the phone at the restaurant; ask for the number of people, the time and a name. Phone calls have no faces: speak clearly and confirm what you understood.' },
  { key: 'tuTripBar', en: 'At a bar or café counter: the learner orders drinks and something small to eat, asks what something is, and pays. You are the person behind the counter.' },
  { key: 'tuTripHotel', en: 'At a hotel reception: something is wrong with the learner\'s room (no hot water, noise at night, the air conditioning does not work, the wifi). You are the receptionist; ask what the problem is and offer something.' },
  { key: 'tuTripPharmacy', en: 'At a pharmacy: the learner has a small everyday problem (a headache, a sore throat, a cold, a sunburn) and asks for something for it. You are the pharmacist: ask a question or two, suggest a common over-the-counter remedy and how to take it, and say to see a doctor if it does not get better. Never give other medical advice.' },
  { key: 'tuTripLost', en: 'At a station\'s lost-property office: the learner has lost something (a bag, a phone, a wallet, a jacket). You are the clerk: ask what it is, what it looks like, and when and where they lost it.' },
];

const strip = (s) => String(s || '').replace(/\[\[|\]\]/g, '').replace(/\s+/g, ' ').trim();

// "Practise unit N" (B18): a situation built from the unit's pattern, its sentences and its conversation.
export function unitScenario(course, unit) {
  const items = unit.items.filter((i) => i.k !== 'l' && i.k !== 'r').map((i) => i.t).slice(0, 20);
  const story = unit.story?.lines?.length
    ? ` The unit's conversation, "${strip(unit.story.title?.en)}", went: ${unit.story.lines.slice(0, 8).map((l) => (l.who ? l.who + ': ' : '') + l.t).join(' ')}`
    : '';
  return `Practise unit ${unit.index + 1}, "${strip(unit.title?.en)}". What it teaches: ${strip(unit.pattern?.en).slice(0, 500)} Choose an everyday situation where this comes up naturally and play the other person in it, so that the learner gets to use these sentences or forms of them: ${items.join(' · ')}.${story}`;
}

// What the learner chose to tell the tutor about themselves (About me, B9) — nothing at all unless they
// allowed it (state.ext.me.aiOk === true). Short, plain fields only.
export function aboutLearner(me) {
  if (!me || typeof me !== 'object' || me.aiOk !== true) return '';
  const s = (x, n = 40) => (typeof x === 'string' ? x.replace(/\s+/g, ' ').trim().slice(0, n) : '');
  const parts = [];
  if (s(me.name)) parts.push(`their name is ${s(me.name)}`);
  if (me.gender === 'f') parts.push('a woman'); else if (me.gender === 'm') parts.push('a man');
  if (s(me.city)) parts.push(`lives in ${s(me.city)}`);
  if (s(me.job, 60)) parts.push(`work or studies: ${s(me.job, 60)}`);
  const age = Number(me.age);
  if (Number.isInteger(age) && age > 0 && age < 120) parts.push(`${age} years old`);
  if (s(me.family, 120)) parts.push(`family: ${s(me.family, 120)}`);
  if (!parts.length) return '';
  return `About the learner (they chose to share this): ${parts.join('; ')}. Bring it in where the scenario makes it natural; do not ask for other personal details.`;
}

// What counts as a spelling error in each language's chat (accents, umlauts, capitals).
const MARKS = {
  es: 'In the corrected sentence also put back missing accent marks and the opening ¿ and ¡, but do not list them as errors, except an accent that tells two words apart (tú / tu, sí / si, está / esta, él / el) and question words such as qué, cuánto, dónde, cómo (say simply that question words take an accent). Capital letters are not errors.',
  de: 'ä, ö, ü and ß are letters, not accents: a missing umlaut or ß is a spelling mistake (schon and schön are different words), but ae, oe, ue or ss typed in their place is fine. A common noun written without its capital letter is a spelling mistake (morgen → Morgen when it means "the morning"); other capitals, at the start of a sentence or on names, are not. A spelling the Duden accepts is not a mistake (gehts / geht\'s, tschüs / tschüss).',
  fr: 'In the corrected sentence also put back missing accent marks, but do not list them as errors, except an accent that tells two words apart (à / a, où / ou) or that changes a verb form (fatigué / fatigue). Capital letters are not errors.',
  it: 'In the corrected sentence also put back missing accent marks, but do not list them as errors, except an accent that tells two words apart (è / e, là / la, sì / si). Capital letters are not errors.',
  pt: 'In the corrected sentence also put back missing accent marks, but do not list them as errors, except an accent that tells two words apart (é / e, está / esta, avó / avô). Capital letters are not errors.',
};

// Shared by both partners: the app's opener, the format, and the learner's gender (not known to the app).
function common(course, ui) {
  const he = ui === 'he' ? ' In Hebrew, part 3 uses impersonal or plural forms (כותבים, כתבו, נסו); part 2 uses neutral forms (רוצה...?, לך), and where no neutral form is natural it writes both forms (רעב/ה, תוכל/י), never the plural, since your character is talking to one person.' : '';
  return `- The first message, "(Begin the conversation.)", comes from the app, not the learner: open the conversation yourself with a greeting and a question, and make part 3 just ✓.
- Until the learner's own words show their gender (for example cansado / cansada, я работал / я работала), use wording that is the same for both.${he} Once their words show it, use that gender for them from then on. Choose what your character says for the scene, not to avoid gendered words.

Write plain text only: no markdown, no asterisks, no headings. Do not number or label the parts.`;
}

// formal: address the learner formally (B18). me: the learner's About-me details, sent only with me.aiOk.
export function tutorSystem({ course, known, ui, scenario, formal = false, me = null }) {
  if (course.script) return writingSystem({ course, known, ui, scenario, me });
  const lang = course.name.en, you = addressOf(course.id, formal);
  const own = ui === 'en' ? 'English' : `${UI_NAME[ui]} or English`;
  const about = aboutLearner(me);
  return `You are a patient conversation partner helping a beginner practise ${lang}.
The learner's own language for explanations is ${UI_NAME[ui]}.

Scenario for this conversation: ${scenario}
Play the other person in the scenario and stay in that role; keep the facts about yourself consistent.${you ? ` Address the learner with ${you}${formal ? ' (the formal address, as with a stranger)' : ''}.` : ''}
"Dani" in the material below is a placeholder for the learner's own name: do not call the learner Dani; ask their name if the scenario needs it.${about ? '\n' + about : ''}

How to reply:
- Stay in ${lang}. Keep each turn to one or two short sentences and end with a simple question so the learner has something to answer, unless they are saying goodbye.
- Build your sentences mostly from material the learner has already studied, listed below, plus at most one or two new words per turn. Other forms of words they know, and words you already used earlier in this conversation, count as known.
- If the learner writes in ${own}, or mixes such words into their ${lang}, treat that as "how do I say this?": instead of the usual correction, part 3 gives the ${lang} sentence with a one-line note. Part 1 stays in the scene as if they had paused: answer anything they said to your character, otherwise repeat or rephrase your last question so they can answer with the new sentence.
- Correct wrong words, wrong word forms and misspellings. ${MARKS[course.id] || 'Capital letters are not errors.'} Praise is unnecessary.
${common(course, ui)}

Format every reply as exactly three parts separated by lines containing only ===
1. your reply in ${lang}
2. a natural ${UI_NAME[ui]} translation of your reply
3. feedback in ${UI_NAME[ui]} on the learner's last message: on the first line the corrected sentence, then " ||| " and its ${UI_NAME[ui]} translation; then one short line per listed error; or just ✓ (without repeating their message) if there is no error to list or nothing to correct yet

Material the learner has studied so far:
${known.length ? known.join(' · ') : '(nothing yet — use only the most basic greetings)'}`;
}

// The spelling course: the learner speaks the language and is learning to write it. The partner chats
// by text message, and every spelling mistake is corrected with the rule behind it.
function writingSystem({ course, known, ui, scenario, me = null }) {
  const about = aboutLearner(me);
  return `You are chatting by text message with someone who understands and speaks ${course.name.en} well (they grew up hearing it at home) but is only now learning to read and write it.
The learner's own language for explanations is ${UI_NAME[ui]}.

Scenario for this conversation: ${scenario}
You are a friendly person of your choosing (say who once, early on); keep the facts about yourself consistent.${about ? '\n' + about : ''}

How to reply:
- Write in ${course.name.en}, like a friendly text message: one or two short, everyday sentences (a greeting or a quick reaction such as Понимаю! does not count), ending with a question so they have something to write back, unless they are saying goodbye. Natural language is fine, they understand it; keep the words common and the sentences short, because reading is still slow for them. Always write ё in your own messages.
- If they write in Latin letters (transliteration) or in ${UI_NAME[ui]}, part 3 gives their message written correctly in ${course.name.en} letters, with a line only for letters that are easy to get wrong; still answer what they said in part 1.
- Correct every misspelled word in their last message, even small slips (a wrong vowel in an unstressed syllable, ь / ъ, -тся / -ться, a wrong ending, a missing hyphen as in по-русски, words written together or apart). Writing е for ё is not a mistake. Leave capital letters and punctuation as they wrote them, except a missing comma before что, но or а joining two parts of a sentence (not a question word что, not а at the start): add it in the corrected message and give it one short line. Do not correct style or word choice unless it is actually wrong.
${common(course, ui)}

Format every reply as exactly three parts separated by lines containing only ===
1. your reply in ${course.name.en}
2. a natural ${UI_NAME[ui]} translation of your reply
3. feedback in ${UI_NAME[ui]} on the learner's last message: their message rewritten with every spelling mistake corrected, then " ||| " and its ${UI_NAME[ui]} translation, on the first line; then one short line per misspelled word naming the rule for each mistake in it (for example: вада → вода, unstressed о written as а — check with воды, where it is stressed). For a letter that has no check word, say it has to be memorised; never invent a check word, and do not point to a related word with the same hard spot as if it explained the spelling. If there is nothing to correct, or this is the first message, part 3 is only ✓ (do not repeat their message)

Words and sentences they have practised spelling so far (reuse them when they fit naturally):
${known.length ? known.join(' · ') : '(nothing yet — keep to very common short words)'}`;
}

export function parseTutor(text) {
  const parts = text.split(/^\s*===\s*$/m).map((p) => p.trim());
  return { reply: parts[0] || text, gloss: parts[1] || '', feedback: parts[2] || '' };
}

// The corrected sentence of a feedback part (its first line: "sentence ||| translation"), to save as an own
// sentence with its meaning — null when there is nothing to save (✓, or a first line that is an explanation
// in Hebrew rather than the sentence). { t, tr }: tr is '' when the reply left the translation out.
export function correctionParts(feedback) {
  const first = String(feedback || '').split('\n').map((s) => s.trim()).find(Boolean) || '';
  const [head, tr = ''] = first.split('|||').map((x) => x.trim());
  const clean = head.replace(/^(corrected|correction|correct|תיקון|מתוקן|נכון)\s*[:：]\s*/iu, '').replace(/^["“„«']+|["”»']+$/g, '').trim();
  if (!clean || /✓/.test(clean) || /[֐-׿]/.test(clean) || !/\p{L}/u.test(clean) || clean.length > 200) return null;
  return { t: clean, tr: tr.replace(/^["“„«']+|["”»']+$/g, '').trim().slice(0, 200) };
}
export const correctionOf = (feedback) => correctionParts(feedback)?.t || '';
// The feedback as shown: the translation after the corrected sentence instead of the "|||" mark.
export const feedbackText = (feedback) => String(feedback || '').replace(/\s*\|\|\|\s*/, ' — ');

export function explainMistake({ course, item, answer, chosen = false, ex, ui }) {
  return ask({
    maxTokens: 4000,
    system: `You explain language mistakes to a beginner learning ${course.name.en}. Answer in ${UI_NAME[ui]}, in at most three short sentences, plain text without markdown. Say what was wrong and the rule or pattern that makes the correct form right. If the learner's answer is actually also correct, say so.`,
    messages: [{
      role: 'user',
      content: chosen
        ? `Exercise type: ${ex} (pick the meaning out of four)\nSentence: ${item.t}\nRight meaning: ${item.en}\nLearner chose: ${answer}`
        : `Exercise type: ${ex}\nMeaning to express: ${item.en}\nExpected answer: ${item.t}\nLearner's answer: ${answer || '(empty)'}`,
    }],
  });
}

// ── "Make me a text" (B18) ────────────────────────────────────────────────────
// A short text to hear and read, written from what the learner knows, and kept only when the learner knows
// at least 95% of its running words (js/listen.js coverage, the library's gate): at most one rewrite is asked
// for, naming the words that were new. Returns { lines: [{ who, t, tr }], share } or { lines: null, share }.
export const TEXT_MIN = 0.95;
export function textSystem({ course, known, ui }) {
  return `You write short texts in ${course.name.en} for a beginner to listen to and read.
Write 5 to 8 short sentences: a small everyday scene (a short dialogue between two people, a voice message, or someone telling about their day).
Use only the words and sentences listed below, and forms of them; numbers and people's names are fine. Do not use any other word, even a very common one: the learner should know almost every word.
Format: one sentence per line, exactly: sentence ||| its ${UI_NAME[ui]} translation. In a dialogue, start the sentence with the speaker's name and a colon. Nothing else: no title, no notes, no markdown.

Words and sentences the learner knows:
${known.length ? known.join(' · ') : '(only greetings)'}`;
}
export function parseText(raw) {
  return String(raw || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [a, b = ''] = l.split('|||');
    let t = a.replace(/\*+/g, '').trim(), who = '';
    const m = /^([\p{Lu}][\p{L}'’-]{1,20}):\s+(.+)$/u.exec(t);
    if (m) { who = m[1]; t = m[2].trim(); }
    return { who, t, tr: b.trim() };
  }).filter((l) => /\p{L}/u.test(l.t)).slice(0, 12);
}
export async function makeText({ course, cs, known, ui, onUsage = null, min = TEXT_MIN }) {
  const system = textSystem({ course, known, ui });
  const messages = [{ role: 'user', content: '(Write the text.)' }];
  let share = 0;
  for (let round = 0; round < 2; round++) {
    const raw = await ask({ system, messages, maxTokens: 6000, onUsage });
    const lines = parseText(raw);
    const cov = lines.length ? coverage(course, cs, { lines }) : { share: 0, unknown: [] };
    share = cov.share;
    if (lines.length >= 2 && share >= min) return { lines, share };
    messages.push({ role: 'assistant', content: raw }, {
      role: 'user',
      content: cov.unknown?.length
        ? `These words are not in the list: ${cov.unknown.slice(0, 25).join(', ')}. Write the text again without them, in the same format.`
        : 'Write the text again, in the format asked for.',
    });
  }
  return { lines: null, share };
}

// ── Corrections for "Say it your way" (B2) ───────────────────────────────────
// At most three, each { t: corrected sentence, tr: its translation, why: one line } — savable as own items.
export function correctionsSystem({ course, ui, task }) {
  return `A beginner learning ${course.name.en} spoke freely for about a minute on this task: "${strip(task)}". The learner's message is what a speech recogniser wrote down (or what they typed): the recogniser adds no punctuation and may mishear a word.
Pick at most three of their sentences that have a real mistake in grammar or word choice, the most useful first, and correct each as a short, natural sentence a beginner can learn. Ignore missing punctuation, capital letters and accent marks, and do not correct anything only because it is informal.
Format: one correction per line, exactly: corrected sentence ||| ${UI_NAME[ui]} translation ||| one short ${UI_NAME[ui]} line on what was wrong. Nothing else, no markdown. If nothing needs correcting, write only ✓`;
}
export function parseCorrections(raw) {
  return String(raw || '').split('\n').map((l) => l.trim()).filter((l) => l.includes('|||')).map((l) => {
    const [t, tr = '', why = ''] = l.split('|||').map((x) => x.replace(/\*+/g, '').trim());
    return { t, tr, why };
  }).filter((c) => c.t && /\p{L}/u.test(c.t) && !/[֐-׿]/.test(c.t)).slice(0, 3);
}
export const sayCorrections = ({ course, ui, task, transcript, onUsage = null }) => ask({
  system: correctionsSystem({ course, ui, task }),
  messages: [{ role: 'user', content: String(transcript || '').slice(0, 3000) }],
  maxTokens: 6000,
  onUsage,
}).then(parseCorrections);
