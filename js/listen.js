// Connected listening (W1-L, ROADMAP B1): coverage of a text by what the learner knows, the re-listen
// schedule (pseudo-cards in cs.ext.listen.cards, js/pseudo.js) and the picker for the daily `listen` slot. Pure.
// Stub created in Wave 0 so that other packages can import it before it is built; the owner fills it.

// Contract (used by W1-T for tutor texts and W2-P for checkpoints): the share of a text's running words the
// learner knows, with the unknown ones — { share: 0..1, unknown: [word] } — or null while not built yet.
// text: a string or an array of lines ({ t } or strings).
export function coverage(text, course, cs) {
  return null;
}
