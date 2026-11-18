// Plug-in points for feature packages, so that a new feature never has to edit the shared files
// (engine.js, session.js, store.js, app.js, i18n.js, index.html). Pure: no DOM, no imports, loads in Node.
//
// ── How to plug in ────────────────────────────────────────────────────────────────────────────────
// A package fills its own files; its view module is already imported once by js/app.js (a stub is there),
// so registering at the top level of that module is enough.
//
//   import { registerRoute, registerStep, registerExercise, registerSlot, registerSanitizer } from '../registry.js';
//
//   Screen       registerRoute('listen', listenView, { title: 'listenTitle' })        → #/listen
//                  bare: true       full screen, no tab bar (like a session)
//                  nav: { icon, label, replaces? }   a tab; `replaces: 'tutor'` swaps an existing one
//   Session step registerStep('listen', (ctx) => { … ctx.done({ xp }) })
//                  ctx: step, session, course, cs, ui, body, foot, setEnter(fn), done(result), primary(label, fn),
//                       audio(), mic(). Return { stop(), mute() } when the step plays sound.
//                  step.timeKind ('listen' …) tags the time booked; step.maxMs caps one step's booked time.
//   Exercise     registerExercise('listen-recall', (api) => { … api.feedback({ selfGrade: true }) }, { skills: ['listen'] })
//                  for an exercise form that engine.pickExercise returns (`ex`); api has the session's own
//                  helpers: feedback, typed, speakEx, choices, primary, autoSay, plus step, item, course, cs, body, foot.
//   Daily plan   registerSlot('listen', { priority: 10, maxShare: 0.25, provide(ctx), fill?(ctx) })
//                  provide(ctx) is called by Session.build after the reviews and new items are planned; it returns
//                  null, a step or steps: { kind, at?: 'warmup' | 'afterNew' | 'end' | index, ms?: estimated length }.
//                  Steps beyond maxShare × the session's minutes are dropped. Lower priority numbers go first; each
//                  provider is asked once.
//                  provide.waited?(ctx): optional, a function on the provider. It returns true when today's step has
//                  already waited — it was due on an earlier day and left out for want of room —, and the slot is
//                  then asked right after the daily listening (engine.js LATE_PRIORITY, 12), so it does not wait
//                  again (js/fluency.js: the week's quick-fire or retelling). A throw counts as false.
//                  fill(ctx) is asked (once per session) when the day's plan has run out, before "That's everything".
//                  Filler order (ROADMAP A9, B1): listen 10, numbers 20, quick questions 30, shadowing 40.
//                  Options: modes (default ['daily']), catchUp (default false: not in the 3-minute catch-up).
//   Stored data  per course in cs.ext.<name>, global in state.ext.<name> — never new top-level fields.
//                  registerSanitizer('<name>', (raw, { scope: 'course' | 'global', courseId }) => clean | undefined)
//                  repairs it on every load and backup import; undefined drops it. Until the package registers,
//                  what is stored is kept as it is.
//   Time         addTime(ms, courseId, now, kind) in store.js, kind 'listen' | 'speak-open' | 'talk-real' | 'listen-extra'.
//   Pseudo-cards js/pseudo.js: an FSRS schedule for practice that is not an item (a story heard again, a scene).
//   Strings      js/strings/<pkg>.js, `export default { key: [en, he] }`: merged by i18n.js, so t() finds them.
//   Styles       css/<pkg>.css, linked from index.html: only the :root tokens of css/app.css; dark and RTL rules inside.
//   Contracts    recordButton() in js/record.js, coverage() in js/listen.js, addOwnItem() in js/engine.js: they
//                  exist now (returning null) so callers can be wired before the owner builds them.
// ─────────────────────────────────────────────────────────────────────────────────────────────────

// Names reserved for the round's packages (ROADMAP §5.1), and the built-in ones nobody may take over.
export const RESERVED = {
  steps: ['listen', 'text', 'scene', 'pairs', 'numbers', 'talkit', 'reply', 'quick', 'retell', 'contrast', 'checkpoint'],
  exercises: ['listen-recall', 'transform', 'sound-pair'],
  modes: ['qa', 'audio', 'custom'],
};
const BUILTIN_STEPS = ['ex', 'intro', 'pattern', 'story'];
const BUILTIN_EXERCISES = ['listen-mc', 'read-mc', 'read-recall', 'letter-mc', 'letter-rev', 'dictation', 'cloze', 'speak', 'answer-it', 'read-aloud', 'produce'];
const BUILTIN_ROUTES = ['', 'session', 'progress', 'course', 'tutor', 'settings', 'method', 'story', 'placement', 'add'];

const steps = new Map();
const exercises = new Map();
const slotMap = new Map();
const routeMap = new Map();
const sanitizerMap = new Map();
const listeners = new Set();

const NAME = /^[a-z][a-z0-9-]{0,31}$/;
function claim(map, kind, name, builtin) {
  if (!NAME.test(name)) throw new Error(`registry: bad ${kind} name "${name}"`);
  if (builtin.includes(name)) throw new Error(`registry: ${kind} "${name}" is built in`);
  // Two packages claiming one name is a bug to catch on the first load, not a silent override.
  if (map.has(name)) throw new Error(`registry: ${kind} "${name}" is already registered`);
}

export function registerStep(kind, view) {
  claim(steps, 'step', kind, BUILTIN_STEPS);
  if (typeof view !== 'function') throw new Error('registry: a step view is a function');
  steps.set(kind, view);
}
export const stepView = (kind) => steps.get(kind) || null;

export function registerExercise(ex, view, { skills = ['write'] } = {}) {
  claim(exercises, 'exercise', ex, BUILTIN_EXERCISES);
  if (typeof view !== 'function') throw new Error('registry: an exercise view is a function');
  exercises.set(ex, { view, skills: [...skills] });
}
export const exerciseView = (ex) => exercises.get(ex)?.view || null;
export const exerciseSkills = (ex) => exercises.get(ex)?.skills || null;

export function registerSlot(name, { priority = 50, maxShare = 0.25, provide = null, fill = null, modes = ['daily'], catchUp = false } = {}) {
  claim(slotMap, 'slot', name, []);
  if (provide && typeof provide !== 'function') throw new Error('registry: provide is a function');
  if (fill && typeof fill !== 'function') throw new Error('registry: fill is a function');
  slotMap.set(name, { name, priority, maxShare: Math.min(1, Math.max(0, maxShare)), provide, fill, modes: [...modes], catchUp: !!catchUp });
}
// In the order they are asked: lower priority first, then by name so the order never depends on load order.
export const slots = () => [...slotMap.values()].sort((a, b) => a.priority - b.priority || (a.name < b.name ? -1 : 1));

export function registerRoute(path, view, { bare = false, title = null, nav = null } = {}) {
  claim(routeMap, 'route', path, BUILTIN_ROUTES);
  if (typeof view !== 'function') throw new Error('registry: a route view is a function');
  routeMap.set(path, { path, view, bare: !!bare, title, nav });
}
export const route = (path) => routeMap.get(path) || null;
export const routes = () => [...routeMap.values()];

export function registerSanitizer(name, fn) {
  claim(sanitizerMap, 'sanitizer', name, []);
  if (typeof fn !== 'function') throw new Error('registry: a sanitizer is a function');
  sanitizerMap.set(name, fn);
  // The saved state is usually loaded before the package's module runs: it is cleaned now.
  for (const l of listeners) l(name, fn);
}
export const sanitizer = (name) => sanitizerMap.get(name) || null;
// store.js listens, so data loaded before a package registered is repaired as soon as it does.
export function onSanitizer(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
