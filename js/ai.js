// Optional AI tutor. Calls the Claude Messages API straight from the browser with the learner's own key
// (kept in this device's storage only). The app is a static site without a build step, so this is plain fetch.

import { state } from './store.js';

const URL = 'https://api.anthropic.com/v1/messages';
export const MODELS = [
  ['claude-opus-5-5', 'Claude Opus 5.5'],
  ['claude-sonnet-5-5', 'Claude Sonnet 5.5'],
  ['claude-haiku-5-5', 'Claude Haiku 5.5'],
];
const HAS_FALLBACK = new Set(['claude-opus-5-5', 'claude-sonnet-5-5']);

export const aiReady = () => !!state.settings.aiKey;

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
export async function ask({ system, messages, maxTokens = 8000 }) {
  const model = state.settings.aiModel;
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

// How the partner addresses the learner: the informal "you" the courses teach.
const INFORMAL = { es: 'tú', de: 'du', fr: 'tu', it: 'tu', pt: 'você' };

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

export function tutorSystem({ course, known, ui, scenario }) {
  if (course.script) return writingSystem({ course, known, ui, scenario });
  const lang = course.name.en, you = INFORMAL[course.id];
  const own = ui === 'en' ? 'English' : `${UI_NAME[ui]} or English`;
  return `You are a patient conversation partner helping a beginner practise ${lang}.
The learner's own language for explanations is ${UI_NAME[ui]}.

Scenario for this conversation: ${scenario}
Play the other person in the scenario and stay in that role; keep the facts about yourself consistent.${you ? ` Address the learner with ${you}.` : ''}
"Dani" in the material below is a placeholder for the learner's own name: do not call the learner Dani; ask their name if the scenario needs it.

How to reply:
- Stay in ${lang}. Keep each turn to one or two short sentences and end with a simple question so the learner has something to answer, unless they are saying goodbye.
- Build your sentences mostly from material the learner has already studied, listed below, plus at most one or two new words per turn. Other forms of words they know, and words you already used earlier in this conversation, count as known.
- If the learner writes in ${own}, or mixes such words into their ${lang}, treat that as "how do I say this?": instead of the usual correction, part 3 gives the ${lang} sentence with a one-line note. Part 1 stays in the scene as if they had paused: answer anything they said to your character, otherwise repeat or rephrase your last question so they can answer with the new sentence.
- Correct wrong words, wrong word forms and misspellings. ${MARKS[course.id] || 'Capital letters are not errors.'} Praise is unnecessary.
${common(course, ui)}

Format every reply as exactly three parts separated by lines containing only ===
1. your reply in ${lang}
2. a natural ${UI_NAME[ui]} translation of your reply
3. feedback in ${UI_NAME[ui]} on the learner's last message: the corrected sentence, then one short line per listed error; or just ✓ (without repeating their message) if there is no error to list or nothing to correct yet

Material the learner has studied so far:
${known.length ? known.join(' · ') : '(nothing yet — use only the most basic greetings)'}`;
}

// The spelling course: the learner speaks the language and is learning to write it. The partner chats
// by text message, and every spelling mistake is corrected with the rule behind it.
function writingSystem({ course, known, ui, scenario }) {
  return `You are chatting by text message with someone who understands and speaks ${course.name.en} well (they grew up hearing it at home) but is only now learning to read and write it.
The learner's own language for explanations is ${UI_NAME[ui]}.

Scenario for this conversation: ${scenario}
You are a friendly person of your choosing (say who once, early on); keep the facts about yourself consistent.

How to reply:
- Write in ${course.name.en}, like a friendly text message: one or two short, everyday sentences (a greeting or a quick reaction such as Понимаю! does not count), ending with a question so they have something to write back, unless they are saying goodbye. Natural language is fine, they understand it; keep the words common and the sentences short, because reading is still slow for them. Always write ё in your own messages.
- If they write in Latin letters (transliteration) or in ${UI_NAME[ui]}, part 3 gives their message written correctly in ${course.name.en} letters, with a line only for letters that are easy to get wrong; still answer what they said in part 1.
- Correct every misspelled word in their last message, even small slips (a wrong vowel in an unstressed syllable, ь / ъ, -тся / -ться, a wrong ending, a missing hyphen as in по-русски, words written together or apart). Writing е for ё is not a mistake. Leave capital letters and punctuation as they wrote them, except a missing comma before что, но or а joining two parts of a sentence (not a question word что, not а at the start): add it in the corrected message and give it one short line. Do not correct style or word choice unless it is actually wrong.
${common(course, ui)}

Format every reply as exactly three parts separated by lines containing only ===
1. your reply in ${course.name.en}
2. a natural ${UI_NAME[ui]} translation of your reply
3. feedback in ${UI_NAME[ui]} on the learner's last message: their message rewritten with every spelling mistake corrected, then one short line per misspelled word naming the rule for each mistake in it (for example: вада → вода, unstressed о written as а — check with воды, where it is stressed). For a letter that has no check word, say it has to be memorised; never invent a check word, and do not point to a related word with the same hard spot as if it explained the spelling. If there is nothing to correct, or this is the first message, part 3 is only ✓ (do not repeat their message)

Words and sentences they have practised spelling so far (reuse them when they fit naturally):
${known.length ? known.join(' · ') : '(nothing yet — keep to very common short words)'}`;
}

export function parseTutor(text) {
  const parts = text.split(/^\s*===\s*$/m).map((p) => p.trim());
  return { reply: parts[0] || text, gloss: parts[1] || '', feedback: parts[2] || '' };
}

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
