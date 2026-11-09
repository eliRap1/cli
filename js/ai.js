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
  const res = await fetch(URL, { method: 'POST', headers, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

export async function ask({ system, messages, maxTokens = 4000 }) {
  const model = state.settings.aiModel;
  const body = { model, max_tokens: maxTokens, system, messages, output_config: { effort: 'low' } };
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
  return (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
}

const UI_NAME = { en: 'English', he: 'Hebrew' };

export function tutorSystem({ course, known, ui, scenario }) {
  return `You are a patient conversation partner helping a beginner practise ${course.name.en}.
The learner's own language for explanations is ${UI_NAME[ui]}.

Scenario for this conversation: ${scenario}

How to reply:
- Stay in ${course.name.en}. Keep each turn to one or two short sentences and end with a simple question so the learner has something to answer.
- Build your sentences mostly from material the learner has already studied, listed below, plus at most one or two new words per turn. Recycling their known words in new combinations is the goal.
- If the learner writes in ${UI_NAME[ui]} or English, treat it as "how do I say this?" and show them.
- Correct only what matters: errors that change the meaning or that a native speaker would notice. Praise is unnecessary; a correct message just gets "✓".

Format every reply as exactly three parts separated by lines containing only ===
1. your reply in ${course.name.en}
2. a natural ${UI_NAME[ui]} translation of your reply
3. feedback in ${UI_NAME[ui]} on the learner's last message: the corrected sentence plus a one-line reason, or just ✓ if it was fine or there is nothing to correct yet

Material the learner has studied so far:
${known.length ? known.join(' · ') : '(nothing yet — use only the most basic greetings)'}`;
}

export function parseTutor(text) {
  const parts = text.split(/^\s*===\s*$/m).map((p) => p.trim());
  return { reply: parts[0] || text, gloss: parts[1] || '', feedback: parts[2] || '' };
}

export function explainMistake({ course, item, answer, ex, ui }) {
  return ask({
    maxTokens: 1500,
    system: `You explain language mistakes to a beginner learning ${course.name.en}. Answer in ${UI_NAME[ui]}, in at most three short sentences, plain text without markdown. Say what was wrong and the rule or pattern that makes the correct form right. If the learner's answer is actually also correct, say so.`,
    messages: [{
      role: 'user',
      content: `Exercise type: ${ex}\nMeaning to express: ${item.en}\nExpected answer: ${item.t}\nLearner's answer: ${answer || '(empty)'}`,
    }],
  });
}
