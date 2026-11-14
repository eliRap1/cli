// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
//
// How these are written (the model for later scenes):
// - App lines are heard, never shown: everyday Spain Spanish, short, with at most one or two words the learner
//   has not met (the task says what to do, so the gist is enough). The k-th variant of every turn belongs
//   together (one run uses variant k throughout: a price said fast is the same price said slowly next).
// - The task is in the interface language and says what to do, never a sentence to translate.
// - accept: items the learner has (by id), plus the natural wordings people really use ({ t, alt }); a polite
//   word at the edge, a "sí," in front, the learner's own name and places are accepted by the grader. A "no,"
//   in front is accepted before an answer that is itself negative ("No, no tengo fiebre"), and before any other
//   only when typed with its comma ("No me gusta" is not "Me gusta"; a recogniser writes no commas): list every
//   answer that starts with "No," as it is said ("No, solo uno.").
//   Each entry is a group: the first group that takes the answer picks the branch (next: { group: turn }).
// - A repair turn says its line fast, or with a word the learner cannot know: asking again is the answer.
// - model: one good answer, built from what the unlock units teach.

// Answers built from parts, for turns where people put the same few pieces together in many ways (a greeting, the
// answer, a "mucho gusto"): every choice of each part in turn ('' leaves the part out), joined with spaces, each
// sentence begun with a capital ("Hola, Isabel. Soy Dani. Mucho gusto.").
const capital = (s) => s.replace(/(^|[.!?…]\s+)([¿¡]?)(\p{Ll})/gu, (_, a, b, c) => a + b + c.toLocaleUpperCase('es'));
const said = (...parts) => [...new Set(parts.reduce((acc, p) => acc.flatMap((a) => p.map((b) => [a, b].filter(Boolean).join(' '))), ['']).filter(Boolean).map(capital))];

// es-familia: saying hello to Pablo's mother, with your name, where you are from, and a "nice to meet you". (The
// grader takes a greeting in front — hola, buenas, buenas tardes — and Encantado/Encantada for "Mucho gusto" by
// itself: only her name and the other orders are listed.)
const MY_NAME_FAMILIA = [
  ...said(['', 'Hola, Isabel.'], ['me llamo Dani.', 'soy Dani.', 'soy Dani, amigo de Pablo.', 'soy Dani, amiga de Pablo.', 'soy Dani, el amigo de Pablo.', 'soy Dani, la amiga de Pablo.'], ['', 'Mucho gusto.']),
  ...said(['Mucho gusto,', 'Mucho gusto, Isabel.', 'Encantado, Isabel.', 'Encantada, Isabel.'], ['me llamo Dani.', 'soy Dani.']),
  'Dani. Mucho gusto.', 'Hola, ¿qué tal? Soy Dani.', 'Hola, ¿qué tal? Me llamo Dani.', 'Hola, Isabel, ¿qué tal? Soy Dani.',
];
// (your name and where you are from at once, as es02 teaches it: she goes straight on, without asking where from)
const MY_NAME_AND_PLACE = [
  ...said(['', 'Hola, Isabel.'], ['me llamo Dani.', 'soy Dani.'], ['Soy de Israel.', 'Soy de Tel Aviv.', 'Soy de Israel, de Tel Aviv.', 'No soy de aquí, soy de Israel.'], ['', 'Mucho gusto.']),
  ...said(['me llamo Dani y soy de Israel.', 'soy Dani y soy de Israel.', 'me llamo Dani y soy de Tel Aviv.', 'soy Dani, de Israel.', 'soy Dani, de Tel Aviv.'], ['', 'Mucho gusto.']),
];
const SIBLINGS = ['un hermano.', 'una hermana.', 'dos hermanos.', 'dos hermanas.', 'un hermano y una hermana.', 'una hermana y un hermano.', 'dos hermanos y una hermana.',
  'dos hermanas y un hermano.', 'un hermano y dos hermanas.', 'una hermana y dos hermanos.', 'dos hermanos y dos hermanas.'];

// es-finde: a weekend out (asked whether you liked it), at home or at work (not asked), or nothing special
const WHEN = ['', 'el sábado', 'el domingo', 'ayer'];
const HOW_WAS_IT = ['', 'Muy bien.', 'Bien.', 'Muy bien, gracias.', 'Bien, gracias.'];
const WEEKEND_OUT = ['fui a la playa', 'vi una película', 'estuve en la playa'].flatMap((a) => ['', ' con mi familia', ' con mis amigos'].map((c) => `${a}${c}.`));

// es-llamada: too busy to go, now or tonight
const BUSY = [
  ...said(['', 'Lo siento,'], ['ahora no puedo.', 'hoy no puedo.', 'no puedo.', 'ahora no puedo, estoy ocupado.', 'ahora no puedo, estoy ocupada.', 'no puedo, estoy ocupado.',
    'no puedo, estoy ocupada.', 'hoy no puedo, estoy muy ocupado.', 'hoy no puedo, estoy muy ocupada.', 'estoy ocupado.', 'estoy ocupada.', 'estoy muy ocupado.',
    'estoy muy ocupada.', 'ahora estoy ocupado.', 'ahora estoy ocupada.'], ['', 'Te llamo luego.', 'Te llamo después.', 'Luego te llamo.']),
  ...said(['Ahora no puedo, lo siento.', 'Hoy no puedo, lo siento.', 'No puedo, lo siento.'], ['', 'Te llamo luego.', 'Luego te llamo.']),
];

export default [
  {
    id: 'es-cafe',
    unlock: ['es04', 'es06'],
    title: { en: 'At the café', he: 'בבית הקפה' },
    role: { en: 'You are at a café in Madrid, ordering at the counter.', he: 'אתם בבית קפה במדריד ומזמינים ליד הדלפק.' },
    turns: [
      {
        app: ['¡Hola, buenos días! ¿Qué te pongo?', 'Buenos días. ¿Qué vas a tomar?'],
        task: { en: 'Order a coffee for yourself — or two coffees, if a friend is with you.', he: 'הזמינו קפה לעצמכם — או שני קפה, אם חבר איתכם.' },
        accept: [
          'es04:quiero_cafe',
          'es04:cafe_con_leche',
          { t: 'Un café, por favor.', alt: ['Un café solo, por favor.', 'Un café sin azúcar, por favor.', 'Quiero un café con leche.', 'Un café con leche.', 'Para mí, un café.', 'Un cortado, por favor.', 'Un café solo.'] },
          'es06:dos_cafes',
          { t: 'Dos cafés, uno con leche.', alt: ['Dos cafés, uno con leche, por favor.', 'Un café y un café con leche, por favor.', 'Un café con leche y un café solo.', 'Dos cafés con leche, por favor.', 'Quiero dos cafés, uno con leche.', 'Dos cafés con leche.', 'Dos cafés, uno solo y uno con leche.', 'Dos cafés, uno solo y otro con leche.', 'Dos cafés, uno con leche y uno solo.', 'Dos cafés, uno con leche y otro solo.'] },
          { t: 'Quiero dos cafés, por favor.', alt: ['Quiero dos cafés.', 'Dos cafés.', 'Para mí, dos cafés.'] },
        ],
        // two coffees: asked about the milk, unless the order already said
        next: { 3: 2, 4: 3, 5: 2 },
        model: 'Un café con leche, por favor.',
      },
      {
        app: ['¿Algo más?', '¿Quieres algo más?'],
        task: { en: 'Ask for a glass of water too.', he: 'בקשו גם כוס מים.' },
        accept: [
          { t: 'Y un agua, por favor.', alt: ['Un agua, por favor.', 'Agua, por favor.', 'Y agua, por favor.', 'Y un vaso de agua, por favor.', 'Un vaso de agua, por favor.', 'Quiero agua.', 'Y un agua.', 'También un agua, por favor.', 'Un agua también, por favor.', 'Y también un agua, por favor.', 'También agua, por favor.', 'Y un agua también, por favor.'] },
          'es04:agua',
        ],
        next: { 0: 3, 1: 3 },
        model: 'Y un agua, por favor.',
      },
      {
        app: ['¿Los dos con leche?', 'Vale. ¿Con leche?'],
        task: { en: 'Say you want milk in only one of them.', he: 'אמרו שאתם רוצים חלב רק באחד מהם.' },
        accept: [
          { t: 'Uno con leche y uno sin leche.', alt: ['Uno con leche y otro sin leche.', 'Uno con leche y el otro sin leche.', 'Uno con leche y otro sin.', 'Uno con leche y el otro sin.', 'Uno con leche y otro solo.', 'Uno con leche y uno solo.', 'Uno con leche, por favor.', 'Solo uno con leche.', 'Solo uno.', 'Uno sin leche.', 'Uno solo.', 'Uno sí y uno no.', 'Uno sí y otro no.', 'No, uno sin leche.', 'No, solo uno.', 'No, uno solo.', 'No, solo uno con leche.', 'No, uno con leche y uno sin leche.', 'No, uno con leche y otro sin leche.', 'No, uno con leche y otro solo.', 'No, uno con leche y uno solo.', 'Uno sí, uno no.', 'Uno sí, otro no.'] },
        ],
        // ("otro" is only taught in es49: the model keeps to "uno… y uno…")
        model: 'Uno con leche y uno sin leche.',
      },
      {
        app: ['Aquí tienes.', 'Vale, aquí tienes.'],
        task: { en: 'Thank them, and ask how much it is.', he: 'הודו, ושאלו כמה זה עולה.' },
        accept: [
          'es06:cuanto_cuesta',
          { t: 'Gracias. ¿Cuánto es?', alt: ['Gracias, ¿cuánto cuesta?', 'Muchas gracias. ¿Cuánto es?', 'Gracias. ¿Cuánto te debo?', 'Gracias. ¿Cuánto le debo?', '¿Cuánto es, por favor?', 'Gracias. ¿Cuánto vale?', '¿Qué te debo?', 'Gracias. ¿Qué te debo?', 'Gracias. ¿Cuánto es todo?', '¿Cuánto es todo?'] },
        ],
        model: 'Gracias. ¿Cuánto es?',
      },
      {
        // said fast, as at a busy counter
        app: ['Tres ochenta, cuando quieras.', 'Son cinco veinte, cuando quieras.'],
        task: { en: 'That went by fast. Ask them to say it again.', he: 'זה עבר מהר. בקשו שיגידו את זה שוב.' },
        repair: true,
        accept: [
          'es02:puedes_repetir',
          'es02:mas_despacio',
          'es02:no_entiendo',
          'es07:como_dices',
          { t: '¿Perdón? ¿Cuánto es?', alt: ['¿Perdón?', '¿Cómo?', '¿Cuánto?', '¿Puede repetir?', 'Perdón, ¿puede repetir?', '¿Puede repetir, por favor?', 'Otra vez, por favor.', 'Perdón, no entiendo.', '¿Me lo puedes repetir?', 'Perdona, ¿cuánto?', 'Perdona, ¿cuánto es?', 'Perdón, ¿cuánto?'] },
        ],
        model: '¿Perdón? ¿Cuánto es?',
      },
      {
        app: ['Tres euros con ochenta.', 'Cinco euros con veinte.'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Gracias. ¡Hasta luego!', alt: ['Muchas gracias, adiós.', 'Gracias, adiós.', 'Hasta luego, gracias.', 'Vale, gracias. Adiós.', 'Aquí tienes. Gracias.', 'Gracias, hasta luego.', 'Vale, gracias.', 'Aquí tienes. Gracias, adiós.', 'Aquí tienes. Gracias, hasta luego.'] },
          'es01:hasta_luego',
          'es01:adios',
          'es01:gracias',
        ],
        model: 'Gracias. ¡Hasta luego!',
      },
    ],
  },
  {
    id: 'es-camino',
    unlock: ['es07', 'es08'],
    title: { en: 'Asking the way', he: 'לשאול איך מגיעים' },
    role: { en: 'You are on holiday in Málaga, looking for the beach.', he: 'אתם בחופשה במלאגה ומחפשים את החוף.' },
    turns: [
      {
        app: ['¿Sí? Dime.', 'Hola. ¿Te ayudo?'],
        task: { en: 'Excuse yourself and ask where the beach is — or the toilets, if that is more urgent.', he: 'בקשו סליחה ושאלו איפה החוף — או איפה השירותים, אם זה דחוף יותר.' },
        accept: [
          { t: 'Perdón, ¿dónde está la playa?', alt: ['Perdona, ¿dónde está la playa?', 'Perdone, ¿dónde está la playa?', 'Disculpa, ¿dónde está la playa?', 'Disculpe, ¿dónde está la playa?', '¿Dónde está la playa?', '¿La playa, por favor?', 'Perdón, ¿la playa?', 'Hola, ¿dónde está la playa?', 'Perdona, ¿la playa?', 'Perdone, ¿la playa?', 'Disculpa, ¿la playa?'] },
          'es08:donde_esta_bano',
          { t: 'Perdón, ¿dónde está el baño?', alt: ['Perdona, ¿dónde está el baño?', 'Perdone, ¿dónde está el baño?', 'Disculpe, ¿dónde está el baño?', 'Perdón, ¿dónde están los servicios?', 'Perdone, ¿dónde están los aseos?', '¿El baño, por favor?', 'Perdón, ¿hay un baño por aquí?', 'Perdona, ¿hay un baño por aquí?', '¿Hay un baño por aquí?'] },
        ],
        // the toilets: a short way, then the same goodbye
        next: { 1: 3, 2: 3 },
        model: 'Perdón, ¿dónde está la playa?',
      },
      {
        // fast, with words the learner has not met (plaza, luego)
        app: ['¿La playa? Uf, está un poco lejos. Todo recto hasta la plaza, y luego a la izquierda.', '¿A la playa? Pues mira: todo recto hasta la plaza, y luego a la izquierda.'],
        task: { en: 'That was too fast for you. Ask them to say it again, more slowly.', he: 'זה היה מהר מדי בשבילכם. בקשו שיגידו את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          'es02:mas_despacio',
          'es02:puedes_repetir',
          'es07:como_dices',
          'es02:no_entiendo',
          { t: '¿Puede repetir, por favor?', alt: ['¿Puede repetir?', 'Perdón, ¿puede repetir?', 'Perdón, ¿puedes repetir?', '¿Me lo puede repetir?', '¿Me lo puedes repetir?', '¿Perdón?', 'Perdón, ¿cómo?', 'Otra vez, por favor.', 'No entiendo. Más despacio, por favor.', 'Perdón, no entiendo.', 'Perdón, más despacio.', 'Perdona, más despacio, por favor.', 'Perdón, más despacio, por favor.'] },
        ],
        model: 'Más despacio, por favor.',
      },
      {
        app: ['Todo recto. Y luego, a la izquierda.', 'Todo recto… y luego, a la izquierda.'],
        task: { en: 'Say the directions back, to check you have them right.', he: 'חזרו על ההוראות, כדי לוודא שהבנתם נכון.' },
        accept: [
          { t: 'Todo recto y luego a la izquierda.', alt: ['Todo recto y a la izquierda.', '¿Todo recto y a la izquierda?', '¿Todo recto y luego a la izquierda?', 'Todo recto, y después a la izquierda.', 'Recto y a la izquierda.', 'Vale, todo recto y a la izquierda.', 'Todo recto hasta la plaza y luego a la izquierda.', 'Todo recto y a la izquierda, ¿no?', 'Todo recto y luego a la izquierda, ¿no?', 'Recto, y luego a la izquierda.'] },
        ],
        next: { 0: 4 },
        model: 'Todo recto y luego a la izquierda.',
      },
      {
        app: ['¿El baño? Allí, a la derecha.', 'Está allí, a la derecha.'],
        task: { en: 'Say the direction back, to check.', he: 'חזרו על הכיוון, כדי לוודא.' },
        accept: [
          { t: '¿Allí, a la derecha?', alt: ['¿A la derecha?', 'A la derecha.', 'Allí a la derecha.', 'Vale, a la derecha.', '¿Allí?'] },
        ],
        model: '¿Allí, a la derecha?',
      },
      {
        app: ['Eso es.', 'Sí, eso es.'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Gracias. ¡Hasta luego!', alt: ['Muchas gracias. ¡Hasta luego!', 'Muchas gracias. ¡Adiós!', 'Gracias. Adiós.', 'Gracias, adiós.', 'Gracias, hasta luego.', 'Muchas gracias.', 'Vale, gracias.', 'Vale, muchas gracias. Hasta luego.'] },
          'es01:gracias',
          'es01:hasta_luego',
          'es01:adios',
        ],
        // ("muchas" is taught nowhere: the model keeps to "Gracias")
        model: 'Gracias. ¡Hasta luego!',
      },
    ],
  },

  // ── From the family unit on: a scene every two or three units, in teaching order (positions 12, 13, 14, 17, 18, 21,
  // 25, 29). A scene that opens before "we" and "you all" (es21, es22) has the waiter talk to you (tú) in its first
  // variant and to you both in the second, one such word a line; their items are accepted, never needed. ──
  {
    id: 'es-familia',
    unlock: ['es02', 'es11'],
    title: { en: "Meeting a friend's family", he: 'פוגשים את המשפחה של חבר' },
    role: { en: "You come for lunch at your friend Pablo's parents' home in Valencia. His mother opens the door.", he: 'אתם באים לארוחת צהריים אצל ההורים של חבר שלכם, פבלו, בוולנסיה. אמא שלו פותחת את הדלת.' },
    turns: [
      {
        app: ['¡Hola! Soy Isabel, la madre de Pablo. ¿Y tú, cómo te llamas?', 'Hola, buenas. Soy la madre de Pablo. ¿Tú eres…?'],
        task: { en: 'Greet her, and say your name.', he: 'ברכו אותה, ואמרו איך קוראים לכם.' },
        accept: [
          { slot: 'name', t: 'Hola, me llamo Dani. Mucho gusto.', alt: MY_NAME_FAMILIA.filter((x) => x !== 'Hola, me llamo Dani. Mucho gusto.') },
          'es02:me_llamo',
          'es02:soy',
          // (not a place slot: one here would also take a bare "Soy de Israel." for a name)
          { t: 'Hola, me llamo Dani. Soy de Israel.', alt: MY_NAME_AND_PLACE.filter((x) => x !== 'Hola, me llamo Dani. Soy de Israel.') },
        ],
        // name and where from at once: no "¿De dónde eres?" after it
        next: { 3: 2 },
        model: 'Hola, me llamo Dani. Mucho gusto.',
      },
      {
        app: ['Encantada. ¿Y de dónde eres?', 'Mucho gusto. ¿Eres de aquí, de Valencia?'],
        task: { en: 'Say where you are from.', he: 'אמרו מאיפה אתם.' },
        accept: [
          { slot: 'place', t: 'Soy de Israel.', alt: ['Yo soy de Israel.', 'No, soy de Israel.', 'No, no soy de aquí. Soy de Israel.', 'No soy de aquí. Soy de Israel.', 'De Israel.', 'Soy de Tel Aviv.', 'No, soy de Tel Aviv.', 'Soy de Israel, de Tel Aviv.', 'No, soy de Israel, de Tel Aviv.', 'No, de Israel.', 'No, de Tel Aviv.', 'Soy de Tel Aviv, en Israel.', 'No, soy de Tel Aviv, en Israel.'] },
          'es02:soy_de_israel',
          'es02:no_soy_de_aqui',
        ],
        model: 'Soy de Israel.',
      },
      {
        // fast, with words the learner has not met (mira, marido, pequeña)
        app: ['¡Ah, qué bien! Pasa, pasa. Mira, este es Jorge, mi marido, y esta es Nuria, la hermana pequeña de Pablo.', '¡Qué bien! Pasa, pasa. Mira: Jorge, mi marido, y Nuria, la hermana pequeña de Pablo.'],
        task: { en: 'She introduces everyone very quickly. Ask her to say it again, more slowly.', he: 'היא מציגה את כולם מהר מאוד. בקשו שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          'es02:mas_despacio',
          'es02:puedes_repetir',
          'es02:no_entiendo',
          'es07:como_dices',
          { t: 'Perdón, ¿puedes repetir más despacio?', alt: ['Perdón, ¿puedes repetir?', '¿Puedes repetir, por favor?', 'Perdona, ¿puedes repetir?', 'Más despacio, por favor.', 'Perdón, más despacio, por favor.', 'Perdón, no entiendo.', '¿Perdón?', '¿Cómo?', 'Perdón, ¿quién es?', '¿Quién es?'] },
        ],
        model: 'Más despacio, por favor.',
      },
      {
        app: ['Este es Jorge, mi marido. Y esta es Nuria, la hermana de Pablo.', 'Jorge, mi marido. Y Nuria, la hermana de Pablo.'],
        task: { en: "Say hello to Pablo's sister, and ask her how she is.", he: 'אמרו שלום לאחות של פבלו, ושאלו מה שלומה.' },
        accept: [
          { t: 'Hola, Nuria. ¿Qué tal?', alt: [...said(['Hola, Nuria.', 'Hola.', 'Hola, Jorge. Hola, Nuria.', 'Hola, Nuria. Mucho gusto.', 'Hola, Nuria. Encantado.', 'Hola, Nuria. Encantada.',
            'Mucho gusto, Nuria.', 'Encantado, Nuria.', 'Encantada, Nuria.', 'Encantado.', 'Encantada.', 'Mucho gusto.'], ['¿Qué tal?', '¿Cómo estás?', '¿Qué tal estás?']),
            ...said(['Hola, Nuria.', 'Hola.'], ['¿Qué tal?', '¿Cómo estás?'], ['Encantado.', 'Encantada.', 'Mucho gusto.']),
            '¿Qué tal, Nuria?', '¿Cómo estás, Nuria?', '¿Qué tal estás, Nuria?'].filter((x) => x !== 'Hola, Nuria. ¿Qué tal?') },
          'es03:que_tal',
          'es03:como_estas',
        ],
        model: 'Hola, Nuria. ¿Qué tal?',
      },
      {
        app: ['¡Muy bien! ¿Tienes hermanos?', 'Bien, gracias. Y tú, ¿tienes hermanos?'],
        task: { en: 'Say whether you have brothers or sisters, and how many.', he: 'אמרו אם יש לכם אחים או אחיות, וכמה.' },
        accept: [
          // (a number slot: "tres hermanos" is as right as "dos"; es11's own answer is "Tengo dos hermanos y una hermana.")
          { slot: 'number', t: 'Sí, tengo dos hermanos.', alt: [...said(['', 'Sí,'], ['', 'tengo'], SIBLINGS), 'Sí, tengo dos.', 'Sí, dos.', 'Sí, uno.', 'Sí, una.', 'Sí, solo uno.', 'Sí, solo una.',
            'Solo un hermano.', 'Solo una hermana.', 'Sí, solo un hermano.', 'Sí, solo una hermana.'].filter((x) => x !== 'Sí, tengo dos hermanos.') },
          'es11:tengo_hermanos',
          { t: 'No, no tengo hermanos.', alt: ['No, no tengo.', 'No tengo hermanos.', 'No.'] },
        ],
        model: 'Sí, tengo dos hermanos.',
      },
      {
        app: ['Bueno, ¡a comer! ¿Tienes hambre?', '¡Vamos a comer! ¿Tienes hambre?'],
        // (you came for lunch: no "I have to go" here — a guest who leaves at the table is not a choice to offer)
        task: { en: 'Say yes — you are hungry, or a little — and thank her.', he: 'אמרו שכן — אתם רעבים, או קצת — והודו לה.' },
        accept: [
          { t: 'Sí, gracias. ¡Tengo hambre!', alt: [
            ...said(['Sí, tengo hambre.', 'Sí, tengo mucha hambre.', 'Sí, mucha.', 'Sí, mucha hambre.', 'Sí, un poco.', 'Un poco, sí.', 'Un poco.'], ['', 'Gracias.', 'Muchas gracias.', 'Gracias, Isabel.']),
            ...said(['Sí, gracias.', 'Sí, muchas gracias.', '¡Sí! Gracias.'], ['', 'Tengo hambre.', 'Tengo mucha hambre.']),
            ...said(['Gracias.', 'Gracias, Isabel.', 'Muchas gracias.'], ['Sí, tengo hambre.', 'Sí, tengo mucha hambre.', 'Sí, un poco.', 'Sí, mucha.', 'Un poco.']),
          ].filter((x) => !/^(Gracias|Gracias, Isabel|Muchas gracias)\.$/.test(x)) },
          'es05:tengo_hambre',
        ],
        model: 'Sí, gracias. ¡Tengo hambre!',
      },
    ],
  },
  {
    id: 'es-barrio',
    unlock: ['es06', 'es12'],
    title: { en: 'Just before closing', he: 'רגע לפני שסוגרים' },
    role: { en: 'It is nearly two in the afternoon in Granada, and the little shop on your street is about to close for lunch.', he: 'השעה כמעט שתיים בצהריים בגרנדה, והמכולת הקטנה ברחוב שלכם עומדת להיסגר להפסקת הצהריים.' },
    turns: [
      {
        app: ['Hola, buenas.', '¿Sí? Buenas.'],
        task: { en: 'The door is half closed. Greet them, and ask whether you can come in.', he: 'הדלת סגורה למחצה. ברכו, ושאלו אם אפשר להיכנס.' },
        accept: [
          'es12:se_puede',
          { t: 'Hola, buenas. ¿Se puede entrar?', alt: ['Hola, ¿se puede entrar?', 'Buenas tardes. ¿Se puede entrar?', 'Hola, buenas tardes. ¿Se puede entrar?', 'Hola, buenos días. ¿Se puede entrar?', 'Hola, ¿se puede?', 'Buenas, ¿se puede?', '¿Se puede?', 'Hola, ¿puedo entrar?', 'Buenas tardes, ¿puedo entrar?', 'Hola, buenas. ¿Puedo entrar?', 'Perdón, ¿se puede entrar?', 'Perdón, ¿puedo entrar?'] },
        ],
        model: 'Hola, buenas. ¿Se puede entrar?',
      },
      {
        // fast, with words the learner has not met (cierro, en punto)
        app: ['Sí, sí, pasa, pasa. Pero cierro en cinco minutos, ¿eh?', 'Claro, pasa. Pero cierro a las dos en punto, ¿vale?'],
        task: { en: 'They said something fast that sounded important. Ask them to say it again.', he: 'אמרו משהו מהר שנשמע חשוב. בקשו שיגידו את זה שוב.' },
        repair: true,
        accept: [
          'es02:puedes_repetir',
          'es02:mas_despacio',
          'es02:no_entiendo',
          'es07:como_dices',
          { t: 'Perdón, ¿puedes repetir?', alt: ['¿Perdón?', '¿Cómo?', 'Perdona, ¿puedes repetir?', '¿Puedes repetir, por favor?', 'Perdón, no entiendo.', 'Perdón, más despacio, por favor.', '¿Perdón? ¿A qué hora?', '¿A qué hora?', '¿Cuándo?'] },
        ],
        model: 'Perdón, ¿puedes repetir?',
      },
      {
        app: ['Que cierro en cinco minutos.', 'Que cierro a las dos.'],
        task: { en: 'Got it: they close soon. Say OK, and ask whether you can pay by card.', he: 'הבנתם: סוגרים עוד מעט. אמרו בסדר, ושאלו אם אפשר לשלם בכרטיס.' },
        accept: [
          'es12:puedo_tarjeta',
          { t: 'Vale. ¿Puedo pagar con tarjeta?', alt: said(['Vale.', 'Vale, vale.', 'Vale, gracias.', 'Ah, vale.', 'Muy bien.', 'Vale. Perdón,', 'Vale. Perdona,', 'Vale, perdona.'],
            ['¿puedo pagar con tarjeta?', '¿se puede pagar con tarjeta?', '¿puedo pagar con la tarjeta?', '¿se puede con tarjeta?', '¿con tarjeta se puede?', '¿aceptas tarjeta?']).filter((x) => x !== 'Vale. ¿Puedo pagar con tarjeta?') },
        ],
        model: 'Vale. ¿Puedo pagar con tarjeta?',
      },
      {
        app: ['Sí, claro. ¿Qué quieres?', 'Claro que sí. ¿Qué necesitas?'],
        task: { en: 'Say you want water and milk.', he: 'אמרו שאתם רוצים מים וחלב.' },
        accept: [
          { t: 'Agua y leche, por favor.', alt: ['Quiero agua y leche, por favor.', 'Agua y leche.', 'Quiero agua y leche.', 'Leche y agua, por favor.', 'Quiero leche y agua.', 'Necesito agua y leche.', 'Necesito agua y leche, por favor.', 'Solo agua y leche.', 'Agua y leche, nada más.', '¿Tienes agua y leche?'] },
        ],
        model: 'Agua y leche, por favor.',
      },
      {
        app: ['Aquí tienes. Son tres cincuenta.', 'Aquí tienes. Cuatro veinte.'],
        task: { en: 'Pay, thank them, and say goodbye.', he: 'שלמו, הודו ואמרו להתראות.' },
        accept: [
          { t: 'Aquí tienes. Gracias, ¡hasta luego!', alt: [...said(['', 'Aquí tienes.', 'Vale, aquí tienes.'], ['Gracias.', 'Muchas gracias.'], ['', '¡Hasta luego!', '¡Adiós!', '¡Buenas tardes!']),
            'Aquí tienes. ¡Hasta luego!', 'Aquí tienes. ¡Adiós!', 'Vale, gracias. ¡Hasta luego!'].filter((x) => !/^(Gracias|Muchas gracias)\.$/.test(x)) },
          'es01:gracias',
          'es01:hasta_luego',
          'es01:adios',
        ],
        model: 'Aquí tienes. Gracias, ¡hasta luego!',
      },
    ],
  },
  {
    id: 'es-finde',
    unlock: ['es09', 'es17'],
    title: { en: 'How was your weekend?', he: 'איך היה סוף השבוע?' },
    role: { en: 'Monday morning at work in Madrid. Sergio, a colleague, asks about your weekend.', he: 'יום שני בבוקר, בעבודה במדריד. סרחיו, עמית לעבודה, שואל על סוף השבוע שלכם.' },
    turns: [
      {
        app: ['¡Buenos días! ¿Qué tal el fin de semana?', '¡Hola! ¿Qué tal el finde?'],
        task: { en: 'Say it was good, and one thing you did — or that you did nothing special.', he: 'אמרו שהיה טוב, ודבר אחד שעשיתם — או שלא עשיתם שום דבר מיוחד.' },
        accept: [
          { t: 'Muy bien. Fui a la playa.', alt: [...said(HOW_WAS_IT, WHEN, WEEKEND_OUT), ...said(['', 'Muy bien.', 'Bien.'], ['', 'el sábado'], ['fui a la playa.', 'vi una película.'], ['¡Fue increíble!']),
            'Muy bien. Fui a la playa el sábado.', 'Fue increíble. Fui a la playa.'].filter((x) => x !== 'Muy bien. Fui a la playa.') },
          'es17:fui',
          'es17:vi_pelicula',
          { t: 'Bien. No hice nada especial.', alt: [...said(['', 'Bien.', 'Bien, gracias.', 'Nada.', 'Más o menos.', 'Regular.'], ['No hice nada.', 'No hice nada especial.']), 'Bien, nada especial.', 'Nada especial.']
            .filter((x) => x !== 'Bien. No hice nada especial.') },
          'es17:no_hice_nada',
          // (a weekend at home with family, or at work: "¿Y te gustó?" would be an odd question)
          { t: 'Muy bien. Comí con mi familia.', alt: [...said(HOW_WAS_IT, WHEN, ['comí con mi familia.', 'hablé con mi madre.', 'estuve en casa.', 'estuve en casa con mi familia.']),
            ...said(['', 'Más o menos.', 'Regular.', 'Bien, pero'], ['', 'el sábado'], ['trabajé mucho.']), 'Más o menos. No dormí bien.', 'Regular. No dormí bien.'].filter((x) => x !== 'Muy bien. Comí con mi familia.') },
          'es17:hable',
          'es17:trabaje',
        ],
        // nothing special: asked about Saturday night; a family or a working weekend: straight on to his
        next: { 3: 2, 4: 2, 5: 3, 6: 3, 7: 3 },
        model: 'Muy bien. Fui a la playa.',
      },
      {
        app: ['¡Qué bien! ¿Y te gustó?', '¿Ah, sí? ¿Y qué tal? ¿Te gustó?'],
        task: { en: 'Say yes: it was incredible.', he: 'אמרו שכן: זה היה מדהים.' },
        accept: [
          'es17:fue_increible',
          { t: 'Sí, fue increíble.', alt: ['¡Sí! Fue increíble.', 'Sí, mucho. Fue increíble.', 'Sí, fue increíble, gracias.', 'Sí, me gustó mucho.', 'Sí, mucho.', 'Sí, me gustó.', 'Sí, me encantó.', 'Sí, muy bien.', 'Sí, estuvo muy bien.'] },
        ],
        next: { 0: 3, 1: 3 },
        model: 'Sí, fue increíble.',
      },
      {
        app: ['¿Nada? ¿Y el sábado por la noche?', '¿Nada de nada? ¿Y el sábado?'],
        task: { en: 'Say you were at home and watched a film.', he: 'אמרו שהייתם בבית וראיתם סרט.' },
        accept: [
          // (no "No, …": heard without its comma, "No vi una película" says the opposite; typed with it, it is taken)
          { t: 'Estuve en casa. Vi una película.', alt: said(['', 'Nada.', 'Nada especial.', 'Pues', 'El sábado', 'El sábado por la noche'],
            ['estuve en casa.', 'vi una película.', 'estuve en casa. Vi una película.', 'estuve en casa y vi una película.', 'estuve en casa, vi una película.', 'vi una película en casa.'])
            .filter((x) => x !== 'Estuve en casa. Vi una película.') },
          'es17:vi_pelicula',
        ],
        model: 'Estuve en casa. Vi una película.',
      },
      {
        // fast, with a word the learner has not met (boda)
        app: ['Pues yo el sábado fui a una boda en Toledo, y no dormí nada en toda la noche.', 'Yo, uf: el sábado, la boda de mi hermano en Toledo. ¡No dormí nada!'],
        task: { en: 'Now he tells you about his weekend, much too fast. Ask him to say it again, more slowly.', he: 'עכשיו הוא מספר לכם על סוף השבוע שלו, מהר מדי. בקשו שיגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          'es02:mas_despacio',
          'es02:puedes_repetir',
          'es07:como_dices',
          'es02:no_entiendo',
          'es07:que_significa',
          { t: 'Perdón, ¿puedes repetir más despacio?', alt: ['Perdón, ¿puedes repetir?', 'Perdona, ¿puedes repetir?', '¿Puedes repetir, por favor?', 'Más despacio, por favor.', 'Perdón, más despacio.', '¿Perdón?', '¿Cómo?', 'Perdón, no entiendo.', '¿Qué significa boda?', '¿Boda? ¿Qué significa?'] },
        ],
        model: 'Más despacio, por favor.',
      },
      {
        app: ['El sábado fui a una boda. Y no dormí nada.', 'El sábado fui a la boda de mi hermano. ¡Y no dormí nada!'],
        task: { en: 'React with surprise, and ask whether he liked it.', he: 'הגיבו בהפתעה, ושאלו אם זה מצא חן בעיניו.' },
        accept: [
          { t: '¿En serio? ¿Te gustó?', alt: [...said(['', '¿En serio?', '¡En serio!', '¿De verdad?', '¡No me digas!', '¿Sí?'], ['¿Te gustó?', '¿Y te gustó?', '¿Te gustó la boda?', '¿Y te gustó la boda?', '¿Y qué tal la boda?', '¿Qué tal la boda?']),
            ...said(['¿En serio?', '¿De verdad?', '¡No me digas!'], ['¿Qué tal?', '¿Y qué tal?']), '¿Y qué tal? ¿Te gustó?'].filter((x) => x !== '¿En serio? ¿Te gustó?') },
          'es17:te_gusto',
        ],
        model: '¿En serio? ¿Te gustó?',
      },
      {
        app: ['¡Sí, fue increíble! Bueno, vamos a trabajar, ¿no?', 'Sí, mucho. Bueno, a trabajar. ¡Luego hablamos!'],
        task: { en: 'Say OK, and see you later.', he: 'אמרו בסדר, ונתראה אחר כך.' },
        accept: [
          { t: 'Vale. ¡Hasta luego!', alt: said(['', 'Vale.', 'Sí,', 'Venga,', 'Bueno,', 'Sí, venga.', 'Sí, vale.', 'Vale, vale.'], ['vamos.', 'hasta luego.', 'luego hablamos.', 'vamos a trabajar.', 'vamos. ¡Hasta luego!'])
            .filter((x) => x !== 'Vale. Hasta luego.') },
          'es19:vale',
          'es19:bueno_vamos',
          'es01:hasta_luego',
        ],
        model: 'Vale. ¡Hasta luego!',
      },
    ],
  },
  {
    id: 'es-restaurante',
    unlock: ['es15', 'es12'],
    title: { en: 'Dinner at a restaurant', he: 'ארוחת ערב במסעדה' },
    role: { en: 'You and a friend walk into a restaurant in Madrid without a booking. The waiter talks informally, to you or to you both (tenéis, queréis: you both have, you both want).', he: 'אתם וחבר או חברה נכנסים למסעדה במדריד בלי הזמנה. המלצר מדבר בלשון לא רשמית, אליכם או לשניכם (tenéis, queréis: יש לכם, אתם רוצים — לשניכם).' },
    turns: [
      {
        app: ['Buenas noches. ¿Tienes reserva?', 'Hola, buenas noches. ¿Tenéis reserva?'],
        task: { en: 'You have no booking. Say no, and ask for a table for the two of you.', he: 'אין לכם הזמנה. אמרו שלא, ובקשו שולחן לשניכם.' },
        accept: [
          { slot: 'number', t: 'No, una mesa para dos, por favor.', alt: ['No tenemos reserva. ¿Tienen mesa para dos?', 'No, no tenemos reserva. ¿Tienen mesa para dos?', 'No tenemos reserva. ¿Tenéis mesa para dos?', 'Hola, no tenemos reserva. ¿Tenéis mesa para dos?', 'Buenas noches. No tenemos reserva. ¿Tienen mesa para dos?', 'No tenemos reserva. Somos dos.', 'Somos dos. No tenemos reserva.', 'Somos dos, y no tenemos reserva.', 'No. ¿Tienen mesa para dos?', 'No. Somos dos. ¿Tienen mesa?', 'No, somos dos. ¿Tenéis mesa?', 'No. ¿Tenéis mesa para dos?', '¿Tienen mesa para dos?', '¿Tenéis mesa para dos?', '¿Tiene mesa para dos?', '¿Tienen una mesa para dos?', 'Somos dos. ¿Tienen mesa?', 'Somos dos. ¿Tenéis mesa?', 'No, no tenemos reserva. ¿Tenéis mesa para dos?', 'Una mesa para dos, por favor.', 'Mesa para dos, por favor.', '¿Hay mesa para dos?', 'No. ¿Hay mesa para dos?', 'Somos dos.', 'Dos.', 'Una mesa para dos.', 'Mesa para dos.', 'No, somos dos.', 'No, mesa para dos, por favor.', 'No, no tenemos. ¿Tenéis mesa para dos?', 'No, no tenemos. ¿Tienen mesa para dos?', 'No tenemos reserva. ¿Hay mesa para dos?', 'No, no tenemos reserva. ¿Hay mesa para dos?'] },
          'es15:mesa_para_dos',
          'es21:somos_dos',
          'es22:tienen_mesa',
        ],
        model: 'No, una mesa para dos, por favor.',
      },
      {
        app: ['Sí, por aquí. Aquí tienes la carta.', 'Claro, por aquí. Aquí tenéis la carta.'],
        task: { en: 'Ask what they recommend.', he: 'שאלו מה הם ממליצים.' },
        accept: [
          { t: '¿Qué nos recomiendas?', alt: ['¿Qué recomiendas?', '¿Qué me recomiendas?', '¿Qué nos recomienda?', '¿Qué me recomienda?', '¿Qué recomienda?', '¿Qué nos recomiendas hoy?', '¿Qué recomiendas hoy?', 'Gracias. ¿Qué nos recomiendas?', 'Gracias. ¿Qué recomiendas?', '¿Qué nos recomendáis?'] },
          'es15:que_recomiendas',
        ],
        model: '¿Qué recomiendas?',
      },
      {
        // fast, with dishes the learner has not met (merluza a la plancha, pollo al ajillo)
        app: ['Pues hoy tenemos merluza a la plancha, que está buenísima, o pollo al ajillo.', 'Hoy os recomiendo la merluza a la plancha, o el pollo al ajillo, que está riquísimo.'],
        task: { en: 'That was fast, with words you do not know. Ask them to say it again, more slowly.', he: 'זה היה מהר, עם מילים שאתם לא מכירים. בקשו שיגידו את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Perdón, ¿puedes repetir más despacio?', alt: ['¿Puedes repetir más despacio?', 'Perdón, ¿puedes repetir?', '¿Puedes repetir, por favor?', 'Perdona, ¿puedes repetir?', 'Perdona, ¿puedes repetir más despacio?', 'Más despacio, por favor.', 'Perdón, más despacio, por favor.', '¿Perdón?', 'Perdón, no entiendo.', '¿Puedes hablar más despacio?', 'Perdón, ¿puede repetir?', '¿Puedes repetir?', 'Más despacio.', 'Perdón, más despacio.'] },
          'es02:mas_despacio',
          'es02:puedes_repetir',
        ],
        model: 'Perdón, ¿puedes repetir más despacio?',
      },
      {
        app: ['Tenemos pescado… o pollo.', 'Hay pescado… o pollo.'],
        task: { en: 'Order for yourself: the fish, or the chicken.', he: 'הזמינו לעצמכם: את הדג, או את העוף.' },
        accept: [
          { t: 'Para mí, el pescado.', alt: ['Para mí, el pescado, por favor.', 'El pescado, por favor.', 'Quiero el pescado.', 'Yo quiero el pescado.', 'El pescado para mí.', 'Pescado, por favor.', 'Para mí, la merluza.', 'La merluza, por favor.', 'El pescado.', 'Pescado.', 'La merluza.', 'Yo, el pescado.', 'Yo quiero pescado.', 'Para mí, el pescado, y para mi amiga, el pollo.', 'Para mí, el pescado, y para mi amigo, el pollo.', 'Para mí, la merluza a la plancha.', 'La merluza a la plancha, por favor.'] },
          'es15:para_mi',
          { t: 'El pollo, por favor.', alt: ['Para mí, el pollo, por favor.', 'Quiero el pollo.', 'Yo quiero el pollo.', 'Pollo, por favor.', 'El pollo para mí.', 'El pollo.', 'Para mí, el pollo.', 'Pollo.', 'Yo, el pollo.', 'Yo quiero pollo.', 'Para mí, el pollo, y para mi amiga, el pescado.', 'Para mí, el pollo, y para mi amigo, el pescado.', 'El pollo al ajillo, por favor.', 'Para mí, el pollo al ajillo.'] },
        ],
        model: 'Para mí, el pescado.',
      },
      {
        app: ['¿Qué tal todo?', '¿Todo bien?'],
        task: { en: 'Say it was all very good.', he: 'אמרו שהכול היה טעים מאוד.' },
        accept: [
          { t: 'Todo muy rico, gracias.', alt: ['Todo muy rico.', 'Muy rico, gracias.', 'Muy rico.', 'Todo muy bueno, gracias.', 'Todo muy bueno.', 'Muy bueno, gracias.', 'Muy bueno.', 'Todo muy bien, gracias.', 'Todo muy bien.', 'Muy bien, gracias.', 'Está muy rico.', 'Está todo muy rico.', 'Estaba muy rico.', 'Estaba todo muy rico.', 'Estaba todo muy bueno.', 'Todo muy rico, muchas gracias.', '¡Qué rico!', 'Muy bien.'] },
        ],
        model: 'Todo muy rico, gracias.',
      },
      {
        // (the order on its own: the praise was the turn before)
        app: ['¡Qué bien! ¿Quieres postre, o un café?', 'Muy bien. ¿Queréis postre, o un café?'],
        task: { en: 'Order a coffee — or skip it and ask for the bill.', he: 'הזמינו קפה — או וַתרו על זה ובקשו את החשבון.' },
        accept: [
          { t: 'Un café, por favor.', alt: ['Todo muy rico, gracias. Un café, por favor.', 'Muy rico, gracias. Un café, por favor.', 'Todo muy rico. Un café, por favor.', 'Muy rico. Un café, por favor.', 'Todo muy bueno. Un café, por favor.', 'Muy rico, gracias. Dos cafés, por favor.', 'Todo muy rico. Dos cafés, por favor.', 'Muy rico. Me apetece un café.', '¡Está muy rico! Un café, por favor.', 'Estaba muy rico. Un café, por favor.', 'Todo muy rico. Un café solo, por favor.', 'Todo muy rico. Un café con leche, por favor.', 'Todo muy rico, gracias. Un café.', 'Muy rico, gracias. Un café.', 'Todo muy rico. Un café.', 'Muy rico. Un café.', 'Todo muy bueno. Un café.', 'Muy rico, gracias. Dos cafés.', 'Todo muy rico. Dos cafés.', 'Un café.', '¡Está muy rico! Un café.', 'Estaba muy rico. Un café.', 'Todo muy rico. Un café solo.', 'Todo muy rico. Un café con leche.', 'Muy bien, gracias. Un café, por favor.', 'Todo muy bueno, gracias. Un café, por favor.', 'Estaba todo muy rico. Un café, por favor.', 'Un café solo, por favor.', 'Para mí, un café.', 'Un café para mí, por favor.', 'Solo un café, por favor.', 'Postre no, gracias. Un café, por favor.', 'Estaba todo muy rico. Dos cafés, por favor.', 'Muy bueno. Un café solo, por favor.', 'Todo muy rico. Para mí, un café.'] },
          'es06:dos_cafes',
          'es04:cafe_con_leche',
          'es61:me_pone_cafe',
          { t: 'No, gracias. La cuenta, por favor.', alt: ['Todo muy rico, gracias. La cuenta, por favor.', 'Muy rico, gracias. La cuenta, por favor.', 'Todo muy rico. La cuenta, por favor.', 'Muy rico. La cuenta, por favor.', 'Todo muy bueno, gracias. La cuenta, por favor.', '¡Está muy rico! La cuenta, por favor.', 'Estaba muy rico. La cuenta, por favor.', 'Nada más, gracias. La cuenta, por favor.', 'Todo muy rico, gracias. La cuenta.', 'Muy rico, gracias. La cuenta.', 'Todo muy rico. La cuenta.', 'Muy rico. La cuenta.', 'Todo muy bueno, gracias. La cuenta.', 'No, gracias. La cuenta.', '¡Está muy rico! La cuenta.', 'Estaba muy rico. La cuenta.', 'Nada más, gracias. La cuenta.', 'Muy bien, gracias. La cuenta, por favor.', 'Estaba todo muy rico. La cuenta, por favor.', 'Todo muy rico. ¿Nos traes la cuenta?', '¿Nos traes la cuenta?', 'No, gracias. ¿Nos traes la cuenta?', 'Muy rico. ¿Nos traes la cuenta?', 'Todo muy bien. La cuenta, por favor.', 'Nada más. La cuenta, por favor.', 'Muy bueno, gracias. La cuenta, por favor.', 'Todo muy bien, gracias. La cuenta, por favor.', 'Todo muy bueno. La cuenta, por favor.', 'Postre no, gracias. La cuenta, por favor.'] },
          'es04:la_cuenta',
        ],
        // the bill at once: no coffee turn
        next: { 4: 7, 5: 7 },
        model: 'Un café, por favor.',
      },
      {
        app: ['Muy bien, ahora mismo. ¿Algo más?', 'Vale, ahora mismo. ¿Queréis algo más?'],
        task: { en: 'Say no thanks, and ask for the bill.', he: 'אמרו לא תודה, ובקשו את החשבון.' },
        accept: [
          { t: 'No, gracias. La cuenta, por favor.', alt: ['Nada más, gracias. La cuenta, por favor.', 'No, nada más. La cuenta, por favor.', 'No, gracias. Y la cuenta, por favor.', 'Y la cuenta, por favor.', 'No, gracias. ¿Nos traes la cuenta?', 'No, gracias. La cuenta.', 'Nada más, gracias. La cuenta.', 'No, nada más. La cuenta.', 'No, gracias. Y la cuenta.', 'Y la cuenta.', 'Nada más. La cuenta, por favor.'] },
          'es04:la_cuenta',
        ],
        model: 'No, gracias. La cuenta, por favor.',
      },
      {
        app: ['Aquí tienes. Son cuarenta y dos euros.', 'Aquí tenéis: cuarenta y ocho con cincuenta.'],
        task: { en: 'Ask whether you can pay by card.', he: 'שאלו אם אפשר לשלם בכרטיס.' },
        accept: [
          'es12:puedo_tarjeta',
          { t: '¿Puedo pagar con tarjeta?', alt: ['Vale. ¿Puedo pagar con tarjeta?', 'Gracias. ¿Puedo pagar con tarjeta?', '¿Se puede pagar con tarjeta?', '¿Podemos pagar con tarjeta?', '¿Puedo pagar con la tarjeta?', '¿Aceptáis tarjeta?', '¿Aceptan tarjeta?', '¿Con tarjeta, se puede?'] },
        ],
        model: '¿Puedo pagar con tarjeta?',
      },
      {
        app: ['Claro, sin problema. ¡Gracias, y buenas noches!', 'Sí, claro. ¡Muchas gracias! Buenas noches.'],
        task: { en: 'Thank them, say the food was very good, and say goodbye.', he: 'הודו, אמרו שהאוכל היה טעים מאוד, ונפרדו.' },
        accept: [
          { t: 'Gracias. Todo muy rico. ¡Buenas noches!', alt: ['Muchas gracias. Todo muy rico. Buenas noches.', 'Gracias, todo muy rico. Adiós.', 'Muy rico todo, gracias. Buenas noches.', 'Todo muy rico, gracias. ¡Hasta luego!', 'Gracias. Está todo muy rico. Buenas noches.', 'Muchas gracias. Todo muy bueno. Buenas noches.', 'Gracias, buenas noches.', 'Muchas gracias. Buenas noches.', 'Gracias. Adiós.', 'Gracias. ¡Hasta luego!', 'Muchas gracias, estaba todo muy rico. Buenas noches.', 'Gracias, estaba todo muy rico. ¡Buenas noches!', 'Muchas gracias, todo muy rico. Adiós.', 'Gracias, todo muy rico. Buenas noches.'] },
          'es01:buenas_noches',
          'es01:adios',
          'es01:hasta_luego',
          'es01:gracias',
        ],
        model: 'Gracias. Todo muy rico. ¡Buenas noches!',
      },
    ],
  },
  {
    id: 'es-bar',
    unlock: ['es61', 'es12'],
    title: { en: 'Cañas and tapas', he: 'בירה וטאפאס' },
    role: { en: 'You are at a bar in Seville with a friend. The waiter talks informally, to you or to you both (os = to you both; tenéis = you both have).', he: 'אתם בבר בסביליה עם חבר או חברה. המלצר מדבר בלשון לא רשמית, אליכם או לשניכם (os = לכם, לשניכם; tenéis = יש לכם, לשניכם).' },
    turns: [
      {
        app: ['¡Buenas! ¿Qué te pongo?', 'Hola, buenas. ¿Qué os pongo?'],
        task: { en: 'Order two small draught beers (cañas) for the two of you.', he: 'הזמינו שתי בירות קטנות מהחבית (cañas) לשניכם.' },
        accept: [
          'es61:nos_pone_dos',
          { t: '¿Nos pones dos cañas?', alt: ['Dos cañas, por favor.', 'Dos cañas.', '¿Nos puedes poner dos cañas?', 'Ponnos dos cañas.', 'Queremos dos cañas, por favor.', 'Queremos dos cañas.', 'Hola, dos cañas, por favor.', 'Para nosotros, dos cañas.', 'Dos cañas, gracias.', '¿Nos pones dos cañas, por favor?', 'Hola, dos cañas.', '¿Me pones dos cañas?', 'Ponme dos cañas.', 'Hola, ¿nos pones dos cañas?', 'Buenas. ¿Nos pones dos cañas?', 'Buenas, dos cañas, por favor.'] },
        ],
        model: '¿Nos pones dos cañas?',
      },
      {
        // a word the learner cannot know (croquetas): asking what it is answers the turn
        app: ['Dos cañas, marchando. ¿Y de comer? Hoy tenemos croquetas.', 'Muy bien. ¿Algo de comer? Hoy hay croquetas.'],
        task: { en: 'They offer something you do not know. Ask what it is.', he: 'מציעים לכם משהו שאתם לא מכירים. שאלו מה זה.' },
        repair: true,
        accept: [
          { t: '¿Croquetas? ¿Qué es eso?', alt: ['¿Qué es eso?', '¿Qué son croquetas?', '¿Qué son las croquetas?', '¿Qué es una croqueta?', '¿Croquetas? ¿Qué son?', '¿Qué son?', '¿Qué es?', 'Perdón, ¿qué es eso?', 'Perdona, ¿qué es eso?', '¿Croquetas?', '¿Croquetas? ¿Qué significa?', '¿Qué significa croquetas?', 'Perdón, ¿puedes repetir?', 'Perdón, ¿puede repetir?', '¿Perdón?'] },
          'es16:que_es_esto',
          'es07:que_significa',
        ],
        model: '¿Croquetas? ¿Qué es eso?',
      },
      {
        app: ['Son de jamón, muy ricas. ¿Te pongo una ración?', 'Croquetas de jamón: están muy ricas. ¿Os pongo una ración?'],
        task: { en: 'Say yes, a plate to share — or order a tapa of tortilla instead. Or say you do not want anything to eat.', he: 'אמרו כן, מנה לחלוק — או הזמינו במקום זה טאפה של טורטייה. או אמרו שאתם לא רוצים לאכול כלום.' },
        accept: [
          { t: 'Sí, una ración, por favor.', alt: ['Sí, por favor.', 'Una ración, por favor.', 'Sí, una ración.', 'Vale, una ración.', 'Vale, una ración, por favor.', 'Sí, una, por favor.', 'Una ración de croquetas, por favor.', 'Sí, una ración de croquetas.', '¿Nos pones una ración?', '¿Nos pone una ración?', 'Sí.', 'Una ración.', 'Sí, una.', 'Una ración de croquetas.', 'Sí, una ración para los dos.', 'Una ración para los dos.', 'Una ración para los dos, por favor.', 'Una ración de croquetas para compartir.'] },
          { t: 'No, gracias. Una tapa de tortilla, por favor.', alt: ['Una tapa de tortilla, por favor.', 'No, una tapa de tortilla, por favor.', 'Mejor una tapa de tortilla.', 'Prefiero una tapa de tortilla.', '¿Nos pones una tapa de tortilla?', '¿Nos pone una tapa de tortilla?', 'No, gracias. Una tapa de tortilla.', 'Una tapa de tortilla.', 'No, una tapa de tortilla.', 'No, mejor una tapa de tortilla.', 'No, mejor una tapa de tortilla, por favor.'] },
          'es61:tapa_tortilla',
          { t: 'No, gracias, nada.', alt: ['No, gracias. No queremos nada.', 'No, gracias.', 'No, nada, gracias.', 'Nada, gracias.', 'No queremos nada, gracias.', 'De momento, nada.', 'No, nada.'] },
        ],
        // nothing to eat: nothing is served
        next: { 3: 4 },
        model: 'Sí, una ración, por favor.',
      },
      {
        app: ['Aquí tienes. ¡Que aproveche!', 'Aquí tenéis. ¡Que aproveche!'],
        task: { en: 'Thank them, and order another caña for yourself.', he: 'הודו, והזמינו לעצמכם עוד caña.' },
        accept: [
          { t: 'Gracias. ¿Me pones otra caña?', alt: ['¿Me pones otra caña?', 'Gracias. Otra caña, por favor.', 'Otra caña, por favor.', 'Gracias. ¿Me pone otra caña?', '¿Me pone otra caña?', 'Gracias. Una caña más, por favor.', 'Una caña más, por favor.', 'Gracias, y otra caña, por favor.', 'Y otra caña, por favor.', 'Gracias. Otra caña para mí, por favor.', 'Gracias. Ponme otra caña.', 'Ponme otra caña.', 'Gracias. Otra caña.', 'Otra caña.', 'Gracias. Una caña más.', 'Una caña más.', 'Gracias, y otra caña.', 'Y otra caña.', 'Gracias. Otra caña para mí.', 'Gracias. ¿Me pones otra?', '¿Me pones otra?', '¿Me pones otra, por favor?', 'Otra, por favor.', 'Gracias. Y otra caña para mí.', 'Y otra caña para mí.', 'Y otra caña para mí, por favor.'] },
          'es15:otra',
          'es61:me_pones_cana',
        ],
        model: 'Gracias. ¿Me pones otra caña?',
      },
      {
        app: ['¿Te pongo algo más?', '¿Os pongo algo más?'],
        task: { en: 'Say that is all, and ask to pay — the informal way, as at a bar.', he: 'אמרו שזה הכול, ובקשו לשלם — בדרך הלא רשמית, כמו בבר.' },
        accept: [
          { t: 'Nada más, gracias. ¿Me cobras?', alt: ['No, nada más, gracias. ¿Me cobras?', 'No, gracias. ¿Me cobras?', 'Nada más. ¿Me cobras?', 'No, nada más. ¿Me cobras?', 'Nada más, gracias. ¿Nos cobras?', 'No, gracias. ¿Nos cobras?', 'No, nada más. ¿Nos cobras?', '¿Nos cobras?', 'Nada más, gracias. La cuenta, por favor.', 'No, gracias. La cuenta, por favor.', 'No, nada más. La cuenta, por favor.', 'Nada más, gracias. La cuenta.', 'No, gracias. La cuenta.', 'No, nada más. La cuenta.', 'Nada más. ¿Nos cobras?', 'Nada más, gracias. ¿Cuánto es?', 'No, gracias. ¿Cuánto es?', 'No, nada más. ¿Cuánto es?', 'Nada más. ¿Cuánto te debo?', 'Nada más, gracias. ¿Cuánto te debo?', 'No, gracias. ¿Cuánto te debo?', 'No, nada más. ¿Cuánto te debo?'] },
          'es61:me_cobras',
          'es04:la_cuenta',
        ],
        model: 'Nada más, gracias. ¿Me cobras?',
      },
      {
        // (no price: what was eaten, and so the bill, depends on the branch taken)
        app: ['Muy bien. ¿Efectivo o tarjeta?', 'Vale, chicos. ¿En efectivo o con tarjeta?'],
        task: { en: 'Say you will pay by card — or in cash, if you prefer.', he: 'אמרו שתשלמו בכרטיס — או במזומן, אם אתם מעדיפים.' },
        accept: [
          { t: 'Con tarjeta, por favor.', alt: ['Con tarjeta.', 'Tarjeta, por favor.', 'Tarjeta.', 'Con tarjeta, gracias.', 'Con la tarjeta, por favor.', 'Con tarjeta, si puede ser.', 'Con la tarjeta.'] },
          { t: 'En efectivo, por favor.', alt: ['En efectivo.', 'Efectivo.', 'Efectivo, por favor.', 'En efectivo. Aquí tienes.', 'Aquí tienes, en efectivo.'] },
          'es12:puedo_tarjeta',
        ],
        model: 'Con tarjeta, por favor.',
      },
      {
        app: ['Perfecto. ¡Gracias, chicos!', 'Muy bien. ¡Gracias, chicos! ¡Hasta luego!'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Gracias. ¡Hasta luego!', alt: ['Muchas gracias. ¡Hasta luego!', 'Gracias, hasta luego.', 'Gracias, adiós.', 'Muchas gracias, adiós.', 'Vale, gracias. ¡Hasta luego!', 'A ti. ¡Hasta luego!', 'Gracias a ti. ¡Hasta luego!', 'Gracias a ti. Adiós.', 'A ti. Adiós.'] },
          'es01:hasta_luego',
          'es01:adios',
          'es01:gracias',
        ],
        model: 'Gracias. ¡Hasta luego!',
      },
    ],
  },
  {
    id: 'es-hotel',
    unlock: ['es12', 'es20'],
    title: { en: 'Checking in at a hotel', he: 'צ׳ק־אין במלון' },
    role: { en: 'You arrive at a small hotel in Valencia. The receptionist speaks formally (usted).', he: 'הגעתם למלון קטן בוולנסיה. פקיד הקבלה מדבר בלשון רשמית (usted).' },
    turns: [
      {
        app: ['Buenas tardes. ¿En qué puedo ayudarle?', 'Hola, buenas tardes. Dígame.'],
        task: { en: 'Greet them and say you have a booking — or, if you would rather, ask whether they have a room.', he: 'ברכו לשלום ואמרו שיש לכם הזמנה — או, אם תעדיפו, שאלו אם יש להם חדר.' },
        accept: [
          'es20:tengo_reserva',
          { t: 'Buenas tardes. Tengo una reserva.', alt: ['Hola, buenas tardes. Tengo una reserva.', 'Hola, tengo una reserva.', 'Buenas tardes, tengo una reserva a nombre de Dani.', 'Hola, buenas tardes. Tengo una reserva a nombre de Dani.', 'Hola, tengo una reserva a nombre de Dani.', 'Tengo una reserva a nombre de Dani.', 'Hola, tengo una reservación.', 'Buenas tardes, tengo una habitación reservada.', 'Tengo una habitación reservada.', 'Hola, tengo una habitación reservada.'] },
          { t: 'Buenas tardes. ¿Tiene una habitación?', alt: ['Hola, ¿tiene una habitación?', '¿Tienen una habitación?', '¿Tiene una habitación libre?', '¿Tienen habitaciones?', 'No tengo reserva. ¿Tiene una habitación?', 'Quiero una habitación, por favor.', 'Una habitación, por favor.', 'Buenas tardes, quiero una habitación.', '¿Tiene habitaciones libres?', '¿Tienen habitaciones libres?', 'Hola, ¿hay habitaciones?', '¿Hay habitaciones?', '¿Hay una habitación?', '¿Tienen una habitación para esta noche?', '¿Tiene una habitación para esta noche?'] },
        ],
        // no booking: straight to the nights
        next: { 2: 3 },
        model: 'Buenas tardes. Tengo una reserva.',
      },
      {
        app: ['¿A nombre de quién?', 'Muy bien. ¿Su nombre, por favor?'],
        task: { en: 'Give your name.', he: 'אמרו את השם שלכם.' },
        accept: [
          { slot: 'name', t: 'A nombre de Dani.', alt: ['Está a nombre de Dani.', 'Dani.', 'Soy Dani.', 'Me llamo Dani.'] },
        ],
        model: 'A nombre de Dani.',
      },
      {
        app: ['Sí, aquí está: dos noches, ¿verdad?', 'Perfecto. Son tres noches, ¿no?'],
        task: { en: 'Say yes — or correct the number of nights.', he: 'אשרו — או תקנו את מספר הלילות.' },
        accept: [
          { t: 'Sí, eso es.', alt: ['Sí.', 'Sí, correcto.', 'Sí, claro.', 'Sí, exacto.', 'Eso es.', 'Exacto.', 'Sí, perfecto.', 'Correcto.', 'Perfecto.'] },
          { slot: 'number', t: 'No, cuatro noches.', alt: ['No, son cuatro noches.', 'Cuatro noches.', 'No, cuatro.', 'Sí, dos noches.', 'Sí, son dos noches.'] },
        ],
        next: { 0: 4, 1: 4 },
        model: 'Sí, eso es.',
      },
      {
        app: ['Sí, hay una habitación doble. ¿Para cuántas noches?', 'Sí, hay una individual. ¿Cuántas noches?'],
        task: { en: 'Say how many nights you want to stay.', he: 'אמרו לכמה לילות אתם רוצים להישאר.' },
        accept: [
          { slot: 'number', t: 'Para dos noches, por favor.', alt: ['Dos noches.', 'Para dos noches.', 'Dos noches, por favor.', 'Una noche.', 'Solo una noche.', 'Para una noche.'] },
        ],
        model: 'Para dos noches, por favor.',
      },
      {
        // fast, with a number the learner has not met yet (ciento catorce) and new words (planta, desayuno)
        app: ['Muy bien. Aquí tiene la llave: es la ciento catorce, en la primera planta. El desayuno es de siete a diez.', 'Estupendo. Su llave: la doscientos tres, segunda planta. El desayuno, de siete a diez.'],
        task: { en: 'You missed the room number. Ask them to repeat it.', he: 'לא קלטתם את מספר החדר. בקשו שיחזרו עליו.' },
        repair: true,
        accept: [
          { t: 'Perdón, ¿qué habitación?', alt: ['¿Qué habitación?', '¿Perdón? ¿Qué número?', '¿Qué número?', '¿Qué número, por favor?', '¿La habitación?', '¿Cuál es la habitación?', '¿Me lo puede repetir?', '¿Puede repetir?', 'Perdón, ¿puede repetir?', '¿Puede repetir, por favor?', '¿Perdón?', 'Perdón, ¿qué número es?', '¿Cuál es el número?', '¿Perdone?', 'Perdone, ¿qué habitación?', 'Perdone, ¿qué número?', 'Perdone, ¿puede repetir?'] },
          'es02:puedes_repetir',
          'es02:mas_despacio',
          'es02:no_entiendo',
          'es07:como_dices',
        ],
        model: 'Perdón, ¿qué habitación?',
      },
      {
        app: ['La ciento catorce.', 'La doscientos tres.'],
        task: { en: 'Thank them, and ask whether you can pay by card.', he: 'הודו, ושאלו אם אפשר לשלם בכרטיס אשראי.' },
        accept: [
          'es12:puedo_tarjeta',
          { t: 'Gracias. ¿Puedo pagar con tarjeta?', alt: ['Muchas gracias. ¿Puedo pagar con tarjeta?', 'Gracias. ¿Se puede pagar con tarjeta?', 'Vale, gracias. ¿Puedo pagar con tarjeta?', '¿Aceptan tarjeta?', 'Gracias. ¿Aceptan tarjeta?', '¿Puedo pagar con tarjeta de crédito?', 'Gracias. ¿Puedo pagar con tarjeta de crédito?'] },
        ],
        model: 'Gracias. ¿Puedo pagar con tarjeta?',
      },
      {
        app: ['Sí, claro, sin problema. ¿Necesita algo más?', 'Claro que sí. ¿Algo más?'],
        task: { en: 'Say that is everything, and thank them.', he: 'אמרו שזה הכול, והודו.' },
        accept: [
          'es61:nada_mas',
          { t: 'No, gracias.', alt: ['No, eso es todo, gracias.', 'No, muchas gracias.', 'Nada más, gracias.', 'No, está bien. Gracias.', 'No, nada más. Muchas gracias.', 'Eso es todo, gracias.', 'Eso es todo, muchas gracias.', 'No, gracias, eso es todo.'] },
        ],
        model: 'No, nada más, gracias.',
      },
    ],
  },
  {
    id: 'es-llamada',
    unlock: ['es22', 'es24'],
    title: { en: 'A call in the evening', he: 'שיחה בערב' },
    role: { en: 'It is nine in the evening, and you are at home. Your friend Marta calls you.', he: 'השעה תשע בערב, ואתם בבית. חברה שלכם, מרתה, מתקשרת אליכם.' },
    turns: [
      {
        app: ['¡Hola! Soy Marta. ¿Qué estás haciendo?', 'Hola, soy Marta. ¿Qué haces?'],
        task: { en: 'Say what you are doing right now.', he: 'אמרו מה אתם עושים עכשיו.' },
        accept: [
          'es24:viendo_serie',
          { t: 'Estoy viendo una serie.', alt: said(['', 'Hola, Marta.', 'Nada,', 'Hola, Marta. Nada,', 'Nada especial.'],
            ['estoy viendo una serie.', 'estoy viendo una película.', 'estoy en casa.', 'estoy en casa viendo una serie.', 'estoy en casa, viendo una película.', 'estoy en casa. Estoy viendo una serie.',
              'estoy viendo una serie en casa.', 'estoy cenando.', 'estoy trabajando.', 'estoy estudiando español.', 'estoy leyendo.', 'estoy comiendo.', 'estoy descansando.'])
            .filter((x) => x !== 'Estoy viendo una serie.') },
        ],
        model: 'Estoy viendo una serie.',
      },
      {
        app: ['Vale. ¿Quieres venir a cenar? Estamos en un bar muy cerca de tu casa.', 'Estamos en un bar cerca de tu casa. ¿Quieres venir a cenar?'],
        task: { en: 'Say yes, and ask where they are — or say you are busy right now and will call her later.', he: 'אמרו כן ושאלו איפה הם — או אמרו שאתם עסוקים עכשיו ותתקשרו אליה אחר כך.' },
        accept: [
          { t: '¡Vale! ¿Dónde estáis?', alt: said(['', 'Vale.', 'Sí.', 'Sí, vale.', 'Sí, claro.', 'Claro.', 'Vale, voy.', 'Sí, quiero.'],
            ['¿Dónde estáis?', '¿Dónde?', '¿En qué bar?', '¿En qué bar estáis?', '¿Dónde está el bar?', '¿Dónde está?']).filter((x) => x !== 'Vale. ¿Dónde estáis?') },
          'es24:ocupado',
          // (es24's own answer: "Lo siento, ahora no puedo. Te llamo luego.")
          { t: 'Ahora no puedo, estoy ocupado. Te llamo luego.', alt: BUSY.filter((x) => x !== 'Ahora no puedo, estoy ocupado. Te llamo luego.') },
          'es12:no_puedo_hoy',
          'es24:ocupada',
        ],
        // busy: no address, a call tomorrow
        next: { 1: 4, 2: 4, 3: 4, 4: 4 },
        model: '¡Vale! ¿Dónde estáis?',
      },
      {
        // fast, with names the learner cannot know (Casa Paco, Goya, Serrano)
        app: ['En el Casa Paco, en la calle Goya, al lado del metro de Serrano.', 'Estamos en el Casa Paco, en Goya, justo enfrente del metro.'],
        task: { en: 'Marta says where — fast, with names you do not know. Ask her to say it again.', he: 'מרתה אומרת איפה — מהר, עם שמות שאתם לא מכירים. בקשו שתגיד את זה שוב.' },
        repair: true,
        accept: [
          'es02:puedes_repetir',
          'es02:mas_despacio',
          'es07:como_dices',
          'es02:no_entiendo',
          'es39:podrias_repetir',
          { t: 'Perdona, ¿puedes repetir?', alt: ['Perdón, ¿puedes repetir?', '¿Puedes repetir, por favor?', '¿Me lo puedes repetir?', '¿Perdón?', '¿Cómo?', '¿Dónde?', 'Perdona, ¿dónde?', 'Más despacio, por favor.', 'Perdona, más despacio.'] },
        ],
        model: 'Perdona, ¿puedes repetir?',
      },
      {
        app: ['En la calle Goya, cerca de tu casa.', 'En la calle Goya. Muy cerca de tu casa.'],
        task: { en: 'Say OK, and when you are coming: now, or at a time you choose.', he: 'אמרו בסדר, ומתי אתם באים: עכשיו, או בשעה שתבחרו.' },
        accept: [
          { slot: 'time', t: 'Vale. Voy a las nueve y media.', alt: ['Vale, voy a las nueve y media.', 'Voy a las nueve y media.', 'Vale. Voy a las diez.', 'Vale, a las diez.', 'A las nueve y media.', 'Vale, calle Goya. Voy a las diez.', 'Calle Goya, vale. Voy a las nueve y media.'] },
          { t: 'Vale. Voy ahora.', alt: ['Vale, voy ahora.', 'Voy ahora.', 'Vale, ahora voy.', 'Ahora voy.', 'Vale, ya voy.', 'Calle Goya, vale. Voy ahora.', 'Vale, calle Goya. Ya voy.'] },
          'es19:ya_voy',
        ],
        next: { 0: 5, 1: 5, 2: 5 },
        model: 'Vale. Voy a las nueve y media.',
      },
      {
        app: ['¡Qué pena! Bueno, ¿hablamos mañana?', 'Vale, no pasa nada. ¿Hablamos mañana?'],
        task: { en: 'Say yes: you will call her tomorrow.', he: 'אמרו שכן: תתקשרו אליה מחר.' },
        accept: [
          { t: 'Sí, vale. Te llamo mañana.', alt: said(['', 'Sí.', 'Vale.', 'Sí, vale.', 'Sí, claro.', 'Vale, sí.', 'Claro.', 'Vale, vale.'],
            ['Te llamo mañana.', 'Mañana te llamo.', 'Hablamos mañana.', 'Mañana hablamos.', 'Hasta mañana.', 'Te mando un mensaje mañana.', 'Mañana te mando un mensaje.'])
            .filter((x) => x !== 'Sí, vale. Te llamo mañana.') },
          'es24:te_mando',
        ],
        model: 'Sí, vale. Te llamo mañana.',
      },
      {
        app: ['Vale. ¡Hasta luego!', '¡Genial! Hasta luego.'],
        task: { en: 'Say goodbye.', he: 'היפרדו.' },
        accept: [
          // (the same goodbye ends the call after "I'm coming" and after "we'll talk tomorrow": hasta ahora and hasta mañana are both taken)
          { t: '¡Hasta luego!', alt: [...said(['', 'Vale,', 'Venga,', 'Bueno,', 'Sí,', 'Un beso,', 'Venga, un beso,'],
            ['hasta luego', 'hasta ahora', 'hasta mañana', 'adiós', 'chao'].flatMap((b) => [`${b}.`, `${b}, Marta.`])),
            'Un beso.', 'Venga, un beso.', 'Adiós, un beso.'].filter((x) => x !== 'Hasta luego.') },
          'es01:hasta_luego',
          'es01:adios',
        ],
        model: '¡Hasta luego!',
      },
    ],
  },
  {
    id: 'es-tren',
    unlock: ['es20', 'es25', 'es27'],
    title: { en: 'At the ticket office', he: 'בקופת הכרטיסים' },
    role: { en: 'You are at the ticket office of Atocha station, in Madrid, and want to go to Toledo today with a friend. The clerk speaks formally (usted).', he: 'אתם בקופה של תחנת אטוצ׳ה במדריד, ורוצים לנסוע היום לטולדו עם חבר או חברה. הפקיד מדבר בלשון רשמית (usted).' },
    turns: [
      {
        app: ['Buenos días. Dígame.', 'Hola, buenos días. ¿Qué necesita?'],
        task: { en: 'Ask what time the next train to Toledo leaves — or just ask for two tickets to Toledo.', he: 'שאלו מתי יוצאת הרכבת הבאה לטולדו — או פשוט בקשו שני כרטיסים לטולדו.' },
        accept: [
          { t: '¿A qué hora sale el tren para Toledo?', alt: ['¿A qué hora sale el próximo tren para Toledo?', '¿A qué hora sale el tren a Toledo?', '¿A qué hora hay un tren para Toledo?', '¿A qué hora hay tren para Toledo?', '¿Cuándo sale el tren para Toledo?', '¿Cuándo sale el próximo tren para Toledo?', 'Perdone, ¿a qué hora sale el tren para Toledo?', 'Buenos días. ¿A qué hora sale el tren para Toledo?', 'Buenos días. ¿A qué hora sale el próximo tren para Toledo?', 'Hola, buenos días. ¿A qué hora sale el próximo tren para Toledo?', '¿A qué hora sale el próximo tren a Toledo?'] },
          'es20:a_que_hora',
          { t: 'Dos billetes para Toledo, por favor.', alt: ['Buenos días. Dos billetes para Toledo, por favor.', 'Quiero dos billetes para Toledo.', 'Quiero dos billetes para Toledo, por favor.', 'Quería dos billetes para Toledo.', 'Dos billetes a Toledo, por favor.', 'Dos para Toledo, por favor.', 'Para Toledo, dos billetes, por favor.', 'Necesito dos billetes para Toledo.', '¿Me da dos billetes para Toledo?', 'Un billete para Toledo, por favor.', 'Dos billetes para Toledo.', 'Dos billetes a Toledo.', 'Dos para Toledo.', 'Para Toledo, dos billetes.', 'Un billete para Toledo.'] },
        ],
        // the tickets at once: asked which train
        next: { 2: 2 },
        model: '¿A qué hora sale el tren para Toledo?',
      },
      {
        app: ['Hay uno a las diez y cuarto, y otro a las doce menos cuarto.', 'El próximo sale a las once y media, y hay otro a la una.'],
        task: { en: 'Ask for two tickets for one of those trains.', he: 'בקשו שני כרטיסים לאחת מהרכבות האלה.' },
        accept: [
          { t: 'Dos billetes para las diez y cuarto, por favor.', alt: ['Dos billetes para el de las doce menos cuarto, por favor.', 'Dos billetes para el de la una, por favor.', 'Dos billetes para el tren de las diez y cuarto, por favor.', 'Dos billetes para el tren de las once y media, por favor.', 'Dos para el de las diez y cuarto, por favor.', 'Dos para el de las doce menos cuarto, por favor.', 'Dos para el de las once y media, por favor.', 'Dos para el de la una, por favor.', 'Dos billetes para las doce menos cuarto, por favor.', 'Dos billetes para las once y media, por favor.', 'Dos billetes para la una, por favor.', 'Dos billetes para las diez, por favor.', 'Dos para las diez y cuarto, por favor.', 'Dos para las once y media, por favor.', 'Quiero dos billetes para las diez y cuarto.', 'Quiero dos billetes para las once y media.', 'Dos billetes para el de las diez y cuarto, por favor.', 'Dos billetes para el de las once y media, por favor.', 'Para las diez y cuarto, dos billetes, por favor.', 'Para las once y media, dos billetes, por favor.', 'Dos billetes para las diez y cuarto.', 'Dos billetes para las doce menos cuarto.', 'Dos billetes para las once y media.', 'Dos billetes para la una.', 'Dos billetes para las diez.', 'Dos para las diez y cuarto.', 'Dos para las once y media.', 'Dos billetes para el de las diez y cuarto.', 'Dos billetes para el de las once y media.', 'Para las diez y cuarto, dos billetes.', 'Para las once y media, dos billetes.', 'Dos para las doce menos cuarto, por favor.', 'Dos para la una, por favor.', 'Dos billetes para el tren de las doce menos cuarto, por favor.', 'Dos billetes para el tren de la una, por favor.', 'Dos billetes para el de las doce menos cuarto.', 'Dos billetes para el de la una.', 'Dos billetes para el tren de las diez y cuarto.', 'Dos billetes para el tren de las once y media.', 'Quiero dos billetes para las doce menos cuarto.', 'Quiero dos billetes para la una.', 'Quiero dos billetes para el de las diez y cuarto.', 'Quiero dos billetes para el de las once y media.', 'Quiero dos billetes para el de las doce menos cuarto.', 'Quiero dos billetes para el de la una.', 'Para el de las diez y cuarto, dos billetes.', 'Para el de las once y media, dos billetes.', 'Para el de las diez y cuarto, dos billetes, por favor.', 'Para el de las once y media, dos billetes, por favor.'] },
          { t: 'Dos billetes para el primero, por favor.', alt: ['Dos billetes para ese, por favor.', 'Dos billetes para el primero.', 'Dos billetes para ese.', 'Dos para el primero, por favor.', 'Dos para el primero.', 'Quiero dos billetes para el primero.', 'Vale, dos billetes para el primero.'] },
          // (no train named: asked which one)
          { t: 'Dos billetes, por favor.', alt: ['Quiero dos billetes, por favor.', 'Dos billetes para Toledo, por favor.', 'Vale, dos billetes, por favor.', 'Dos billetes.', 'Quiero dos billetes.', 'Dos billetes para Toledo.', 'Vale, dos billetes.'] },
        ],
        next: { 0: 3, 1: 3 },
        model: 'Dos billetes para las diez y cuarto, por favor.',
      },
      {
        app: ['¿Para qué hora? El próximo sale a las diez y cuarto.', '¿Para qué tren? El próximo sale a las once y media.'],
        task: { en: 'Say that train is fine — or name another time today.', he: 'אמרו שהרכבת הזאת מתאימה — או ציינו שעה אחרת היום.' },
        accept: [
          { t: 'Sí, está bien.', alt: ['Vale, está bien.', 'Vale, muy bien.', 'Vale, ese está bien.', 'Ese está bien.', 'Vale, ese.', 'Ese, por favor.', 'Sí, ese.', 'Sí, ese, por favor.', 'Sí, ese está bien.', 'Vale, perfecto.', 'Sí, por favor.', 'Vale.', 'Muy bien.', 'Ese.', 'Sí.', 'Sí, perfecto.'] },
          { slot: 'time', t: 'A las diez y cuarto, por favor.', alt: ['Para las diez y cuarto, por favor.', 'A las once y media, por favor.', 'Para las once y media, por favor.', 'Para las doce, por favor.', 'A las doce, por favor.', 'A la una, por favor.', 'Para la una, por favor.', 'Sí, a las diez y cuarto.', 'Sí, a las once y media.', 'Mejor a las doce.', 'A las diez y cuarto.', 'Para las diez y cuarto.', 'A las once y media.', 'Para las once y media.', 'Para las doce.', 'A las doce.', 'A la una.', 'Para la una.', 'No, a las doce, por favor.', 'No, mejor a las doce.', 'No, para las doce, por favor.', 'No, a la una, por favor.', 'No, mejor a la una.', 'No, a las once y media, por favor.', 'No, mejor a las once y media.'] },
        ],
        model: 'Sí, está bien.',
      },
      {
        // words the learner cannot know (ida y vuelta): asking what they mean answers the turn
        app: ['Muy bien. ¿Ida y vuelta?', 'Perfecto. ¿Solo ida, o ida y vuelta?'],
        task: { en: 'They use words you do not know. Ask what they mean.', he: 'משתמשים במילים שאתם לא מכירים. שאלו מה הן אומרות.' },
        repair: true,
        accept: [
          { t: 'Perdone, ¿qué significa?', alt: ['Perdón, ¿qué significa?', '¿Qué significa ida y vuelta?', '¿Ida y vuelta? ¿Qué significa?', '¿Ida y vuelta? ¿Qué es eso?', '¿Qué es ida y vuelta?', '¿Qué quiere decir?', 'No entiendo. ¿Qué significa?', 'Perdone, no entiendo.', '¿Ida y vuelta?', '¿Qué es eso?', 'Perdón, ¿puede repetir?', 'Perdón, ¿puedes repetir?', '¿Perdón?', '¿Qué significa?', 'No entiendo.', '¿Ida y vuelta? No entiendo.', 'No entiendo. ¿Qué es eso?', 'Perdone, ¿qué es eso?'] },
          'es07:que_significa',
          'es16:que_es_esto',
        ],
        model: 'Perdone, ¿qué significa?',
      },
      {
        app: ['Ida es de Madrid a Toledo, y vuelta, de Toledo a Madrid. ¿Vuelven hoy?', 'Ida: de Madrid a Toledo. Vuelta: de Toledo a Madrid. ¿Los quiere de ida y vuelta?'],
        // (returns only: the price said next is the price of two returns)
        task: { en: 'Now you understand. You are coming back today: say you want return tickets.', he: 'עכשיו הבנתם. אתם חוזרים היום: אמרו שאתם רוצים כרטיסים הלוך ושוב.' },
        accept: [
          { t: 'Sí, ida y vuelta, por favor.', alt: ['Ida y vuelta, por favor.', 'Sí, ida y vuelta.', 'Ida y vuelta.', 'Sí, por favor.', 'Sí, hoy.', 'Sí, volvemos hoy.', 'Sí, volvemos esta noche.', 'Sí, volvemos esta tarde.', 'Sí, volvemos hoy. Ida y vuelta, por favor.', 'Sí, de ida y vuelta, por favor.', 'De ida y vuelta, por favor.', 'Sí.', 'Sí, de ida y vuelta.', 'De ida y vuelta.', 'Sí, dos de ida y vuelta.', 'Dos de ida y vuelta, por favor.', 'Sí, dos de ida y vuelta, por favor.'] },
        ],
        model: 'Sí, ida y vuelta, por favor.',
      },
      {
        app: ['Son cuarenta y cuatro euros con ochenta.', 'Son cincuenta y dos euros con veinte.'],
        task: { en: 'Say OK, and ask what time you get to Toledo.', he: 'אמרו בסדר, ושאלו באיזו שעה מגיעים לטולדו.' },
        accept: [
          { t: 'Vale. ¿A qué hora llegamos a Toledo?', alt: ['¿A qué hora llegamos a Toledo?', '¿A qué hora llegamos?', 'Vale. ¿A qué hora llegamos?', '¿Y a qué hora llegamos a Toledo?', 'Vale, gracias. ¿A qué hora llegamos a Toledo?', '¿A qué hora llega a Toledo?', '¿A qué hora llega el tren a Toledo?', '¿A qué hora llega el tren?', '¿Cuándo llegamos a Toledo?', 'Vale. ¿Y a qué hora llegamos?', '¿A qué hora llega?', 'Vale. ¿A qué hora llega?', 'Vale. ¿A qué hora llega a Toledo?', 'Vale, gracias. ¿A qué hora llega a Toledo?', 'Vale. ¿Y a qué hora llega a Toledo?', 'Vale, gracias. ¿Y a qué hora llegamos?', 'Vale. ¿A qué hora llega a Toledo el tren?', '¿A qué hora llega a Toledo el tren?'] },
        ],
        model: 'Vale. ¿A qué hora llegamos a Toledo?',
      },
      {
        app: ['En media hora, más o menos. ¡Buen viaje!', 'Llega en treinta y cinco minutos. ¡Buen viaje!'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Gracias. ¡Adiós!', alt: ['Muchas gracias. ¡Adiós!', 'Muchas gracias. ¡Hasta luego!', 'Gracias, hasta luego.', 'Vale, muchas gracias. Adiós.', 'Muchas gracias. Buenos días.', 'Gracias. ¡Buenos días!'] },
          'es01:gracias',
          'es01:adios',
          'es01:hasta_luego',
        ],
        model: 'Gracias. ¡Adiós!',
      },
    ],
  },
  {
    id: 'es-farmacia',
    unlock: ['es30', 'es34'],
    title: { en: 'At the pharmacy', he: 'בבית המרקחת' },
    role: { en: 'You are in a pharmacy in Granada and do not feel well. The pharmacist speaks formally (usted).', he: 'אתם בבית מרקחת בגרנדה ולא מרגישים טוב. הרוקחת מדברת בלשון רשמית (usted).' },
    turns: [
      {
        app: ['Buenas tardes. ¿Qué le pasa?', 'Hola, buenas tardes. ¿En qué le puedo ayudar?'],
        task: { en: 'Say your throat hurts — or your head, if you prefer.', he: 'אמרו שכואב לכם הגרון — או הראש, אם תעדיפו.' },
        accept: [
          { t: 'Me duele la garganta.', alt: ['Me duele mucho la garganta.', 'Me duele un poco la garganta.', 'Hola, me duele la garganta.', 'Buenas tardes. Me duele la garganta.', 'Me duele la garganta desde ayer.', 'Hola, me duele mucho la garganta.', 'Buenas tardes. Me duele mucho la garganta.', 'Me duele la garganta y la cabeza.', 'Me duelen la garganta y la cabeza.', 'Me duele la cabeza y la garganta.', 'Me duelen la cabeza y la garganta.', 'Me siento mal. Me duele la garganta.', 'Me duele la garganta y tengo fiebre.', 'Buenas tardes. Me duele la garganta y tengo fiebre.'] },
          { t: 'Me duele la cabeza.', alt: ['Me duele un poco la cabeza.', 'Hola, me duele la cabeza.', 'Buenas tardes. Me duele la cabeza.', 'Me duele la cabeza desde ayer.', 'Hola, me duele mucho la cabeza.', 'Buenas tardes. Me duele mucho la cabeza.'] },
          'es34:duele_cabeza',
          'es34:me_siento_mal',
        ],
        model: 'Me duele la garganta.',
      },
      {
        app: ['Vaya. ¿Y tiene fiebre?', 'Ya. ¿Tiene fiebre?'],
        task: { en: 'Say you think you have a bit of a fever — or that you do not.', he: 'אמרו שנראה לכם שיש לכם קצת חום — או שאין לכם.' },
        accept: [
          // (first: "No creo que tenga fiebre" is not "Creo que tengo fiebre" with a "no" in front; a learner's
          // "No creo que tengo fiebre" is taken either way, so it is listed here, where it goes the way it means)
          { t: 'No, no tengo fiebre.', alt: ['No tengo fiebre.', 'No, creo que no.', 'Creo que no.', 'No, fiebre no.', 'No.', 'Creo que no tengo fiebre.', 'No, creo que no tengo fiebre.', 'No creo que tenga fiebre.', 'No creo que tengo fiebre.', 'No creo.', 'No, no tengo.'] },
          'es18:creo_que_no',
          { t: 'Creo que sí, un poco.', alt: ['Sí, un poco.', 'Un poco.', 'Creo que tengo un poco de fiebre.', 'Sí, creo que tengo fiebre.', 'Sí, un poco de fiebre.', 'Sí, tengo fiebre.', 'Sí, creo que sí.', 'Creo que sí.', 'Sí.', 'Un poco, creo.', 'Sí, un poco, creo.', 'Creo que tengo un poco.'] },
          'es34:creo_fiebre',
        ],
        // no fever: something for the pain
        next: { 0: 3, 1: 3 },
        model: 'Creo que sí, un poco.',
      },
      {
        app: ['Pues esto es para la fiebre. Pero si mañana no está mejor, tiene que ir al médico.', 'Le doy esto para la fiebre. Y si mañana no está mejor, vaya al médico, ¿eh?'],
        task: { en: 'Say OK, and ask how you take it.', he: 'אמרו בסדר, ושאלו איך לוקחים את זה.' },
        accept: [
          { t: 'Vale. ¿Cómo lo tomo?', alt: ['¿Cómo lo tomo?', 'Gracias. ¿Cómo lo tomo?', 'Vale, gracias. ¿Cómo lo tomo?', '¿Y cómo lo tomo?', '¿Cómo se toma?', 'Vale. ¿Cómo se toma?', '¿Cómo las tomo?', '¿Cada cuántas horas?', 'Vale. ¿Cada cuántas horas?', '¿Cuántas al día?', 'Vale. ¿Y cómo lo tomo?', 'Vale, gracias. ¿Cómo se toma?', '¿Cuántas veces al día?', 'Vale, ¿y cómo se toma?'] },
        ],
        next: { 0: 4 },
        model: 'Vale. ¿Cómo lo tomo?',
      },
      {
        app: ['Muy bien. Pues estas pastillas van muy bien.', 'Entonces le doy estas pastillas, que van muy bien.'],
        task: { en: 'Say OK, and ask how you take them.', he: 'אמרו בסדר, ושאלו איך לוקחים אותן.' },
        accept: [
          { t: 'Vale. ¿Cómo las tomo?', alt: ['¿Cómo las tomo?', 'Gracias. ¿Cómo las tomo?', 'Vale, gracias. ¿Cómo las tomo?', '¿Y cómo las tomo?', '¿Cómo se toman?', 'Vale. ¿Cómo se toman?', '¿Cómo lo tomo?', '¿Cada cuántas horas?', 'Vale. ¿Cada cuántas horas?', '¿Cuántas al día?', 'Vale. ¿Y cómo las tomo?', 'Vale, gracias. ¿Cómo se toman?', '¿Cuántas veces al día?', '¿Cuántas tomo?', '¿Cuántas tomo al día?', 'Vale. ¿Cuántas tomo?'] },
        ],
        model: 'Vale. ¿Cómo las tomo?',
      },
      {
        // said fast
        app: ['Mire: una cada ocho horas, después de comer, y como máximo tres al día, ¿de acuerdo?', 'Pues una pastilla cada ocho horas, con un poco de agua, y nunca más de tres al día, ¿vale?'],
        task: { en: 'That was fast. Ask them to say it again, more slowly.', he: 'זה היה מהר. בקשו שיגידו את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Perdone, ¿puede repetir más despacio?', alt: ['¿Puede repetir más despacio?', 'Perdone, ¿puede repetir?', '¿Puede repetir, por favor?', 'Perdone, más despacio, por favor.', 'Más despacio, por favor.', '¿Perdone?', 'Perdone, no entiendo.', '¿Puede hablar más despacio, por favor?', 'Perdón, ¿puede repetir?', 'Perdón, ¿puede repetir más despacio?', '¿Puede repetir?', 'Perdone, más despacio.', 'Más despacio.', 'No entiendo.', '¿Puede hablar más despacio?'] },
          'es39:podria_despacio',
          'es02:mas_despacio',
        ],
        model: 'Perdone, ¿puede repetir más despacio?',
      },
      {
        app: ['Una cada ocho horas, después de comer.', 'Una pastilla cada ocho horas, con agua.'],
        task: { en: 'Say it back, to check you have it right.', he: 'חזרו על זה, כדי לוודא שהבנתם נכון.' },
        accept: [
          // (the dose said back is checked: only the dose she said, not any number)
          { t: '¿Una cada ocho horas?', alt: ['Vale, una pastilla cada ocho horas.', 'Una cada ocho horas, ¿vale?', 'Vale, una cada ocho horas, después de comer.', 'Vale, una cada ocho horas, con agua.', 'Una cada ocho horas.', 'Vale, una cada ocho horas.', 'Vale. Una cada ocho horas.', '¿Una pastilla cada ocho horas?', 'Una pastilla cada ocho horas.', '¿Cada ocho horas?', 'Cada ocho horas.', 'Vale, cada ocho horas.', '¿Una cada ocho horas, después de comer?', 'Una cada ocho horas, después de comer.', '¿Una cada ocho horas, con agua?', 'Una cada ocho horas, con agua.', 'Una cada ocho horas, ¿no?', 'Vale, una cada ocho horas, ¿no?'] },
        ],
        model: '¿Una cada ocho horas?',
      },
      {
        app: ['Eso es. Son seis euros con noventa.', 'Exacto. Son ocho euros con cincuenta.'],
        task: { en: 'Say you will take it, and hand over the money.', he: 'אמרו שתיקחו את זה, ותנו את הכסף.' },
        accept: [
          { t: 'Vale, me lo llevo. Aquí tiene.', alt: ['Me lo llevo. Aquí tiene.', 'Vale, me lo llevo.', 'Me lo llevo, gracias.', 'Me las llevo. Aquí tiene.', 'Vale, me las llevo.', 'Me las llevo.', 'Vale. Aquí tiene.', 'Aquí tiene.', 'Vale, gracias. Aquí tiene.', 'Vale, me las llevo. Aquí tiene.'] },
          'es30:me_lo_llevo',
        ],
        model: 'Vale, me lo llevo. Aquí tiene.',
      },
      {
        app: ['Gracias. ¡Que se mejore!', 'Muchas gracias. ¡Que se mejore!'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Gracias. ¡Adiós!', alt: ['Muchas gracias. ¡Adiós!', 'Muchas gracias. ¡Hasta luego!', 'Gracias, hasta luego.', 'Muchas gracias. Buenas tardes.', 'Gracias. Buenas tardes.', 'Gracias por todo. Adiós.'] },
          'es01:gracias',
          'es01:adios',
          'es01:hasta_luego',
          'es01:buenas_tardes',
        ],
        model: 'Gracias. ¡Adiós!',
      },
    ],
  },
  {
    id: 'es-vecina',
    unlock: ['es37', 'es41', 'es42'],
    title: { en: 'A neighbour in the lift', he: 'שכנה במעלית' },
    role: { en: 'You moved into a flat in Madrid not long ago. In the lift, a neighbour starts talking to you, informally (tú).', he: 'עברתם לא מזמן לדירה במדריד. במעלית, שכנה מתחילה לדבר איתכם בלשון לא רשמית.' },
    turns: [
      {
        app: ['Uf, qué calor hace hoy, ¿eh?', 'Hola. Qué calor hace hoy, ¿verdad?'],
        task: { en: 'Agree with her about the weather.', he: 'הסכימו איתה לגבי מזג האוויר.' },
        accept: [
          { t: 'Sí, hace mucho calor.', alt: ['Sí, mucho calor.', 'Sí, hace muchísimo calor.', 'Sí, hoy hace mucho calor.', 'Hace mucho calor, sí.', 'Sí, qué calor.', 'Sí, ¡qué calor!', 'Uf, sí, ¡qué calor!', 'Sí, hace calor.', 'Sí, mucho.', 'Sí, muchísimo.', 'Uf, sí.', 'Sí, demasiado.', 'Uf, sí, hace mucho calor.', 'Sí, hace mucho calor hoy.', 'Sí, hoy hace mucho calor, ¿verdad?', 'Sí, hace mucho calor, ¿verdad?'] },
          'es14:hace_calor',
        ],
        model: 'Sí, hace mucho calor.',
      },
      {
        app: ['Por cierto, soy Carmen, del quinto. ¿Y tú?', 'Oye, yo soy Carmen, vivo en el quinto. ¿Tú cómo te llamas?'],
        task: { en: 'Tell her your name.', he: 'אמרו לה איך קוראים לכם.' },
        accept: [
          { slot: 'name', t: 'Soy Dani. Mucho gusto.', alt: ['Soy Dani.', 'Yo soy Dani.', 'Me llamo Dani.', 'Me llamo Dani. Mucho gusto.', 'Dani. Mucho gusto.', 'Soy Dani. Encantado.', 'Soy Dani. Encantada.', 'Encantado. Soy Dani.', 'Encantada. Soy Dani.', 'Hola, Carmen. Soy Dani.', 'Mucho gusto, Carmen. Soy Dani.', 'Yo me llamo Dani.', 'Hola, soy Dani.', 'Hola, Carmen. Soy Dani. Mucho gusto.', 'Hola, Carmen. Me llamo Dani.', 'Yo soy Dani. Mucho gusto.', 'Me llamo Dani. Encantado.', 'Me llamo Dani. Encantada.', 'Encantada, Carmen. Yo soy Dani.', 'Encantado, Carmen. Yo soy Dani.', 'Hola, Carmen. Me llamo Dani. Encantado.', 'Hola, Carmen. Me llamo Dani. Encantada.', 'Encantado. Yo soy Dani.', 'Encantada. Yo soy Dani.', 'Hola, Carmen. Yo soy Dani.'] },
        ],
        model: 'Soy Dani. Mucho gusto.',
      },
      {
        app: ['Encantada. ¿Y cuánto tiempo llevas aquí?', 'Mucho gusto. ¿Llevas mucho tiempo en Madrid?'],
        task: { en: 'Say how long you have been here — a few weeks, or a few months.', he: 'אמרו כמה זמן אתם כאן — כמה שבועות, או כמה חודשים.' },
        accept: [
          { slot: 'number', t: 'Llevo dos meses aquí.', alt: ['Llevo dos meses.', 'Llevo dos meses en Madrid.', 'Dos meses.', 'Solo dos meses.', 'No mucho, dos meses.', 'No, llevo dos meses.', 'Llevo dos semanas.', 'Dos semanas.', 'Solo dos semanas.', 'Llevo tres semanas en Madrid.', 'Llevo un mes.', 'Un mes.', 'Solo un mes.', 'Hace dos meses que estoy aquí.', 'Estoy aquí desde hace dos meses.', 'Llevo poco tiempo.', 'Muy poco.', 'Llevo un mes aquí.', 'Llevo un mes en Madrid.', 'Llevo dos semanas aquí.', 'Dos meses, más o menos.', 'Un mes, más o menos.', 'Poco, dos meses.', 'No, dos meses.', 'No, solo dos meses.', 'No, un mes.', 'No, solo un mes.', 'No, solo dos semanas.', 'No, poco. Dos meses.', 'Hace tres semanas.', 'Hace dos meses.'] },
          'es41:llevo_dos_meses',
          { t: 'No, acabo de llegar.', alt: ['Acabo de llegar.', 'Muy poco. Acabo de llegar.', 'Poco, acabo de llegar.'] },
        ],
        model: 'Llevo dos meses aquí.',
      },
      {
        // said fast, with words the learner has not met (barrio, mercado, al lado)
        app: ['¡Anda! Pues ya verás, este barrio es una maravilla: el mercado aquí al lado, el metro a dos minutos…', '¡Anda, qué bien! Pues el barrio es muy tranquilo, y el mercado de aquí al lado está genial, ¿eh?'],
        task: { en: 'She talks fast. Ask her to say it again, more slowly.', he: 'היא מדברת מהר. בקשו שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Perdona, ¿puedes hablar más despacio?', alt: ['¿Puedes hablar más despacio?', 'Perdona, ¿puedes repetir?', 'Perdona, ¿puedes repetir más despacio?', '¿Puedes repetir, por favor?', 'Perdona, más despacio, por favor.', 'Perdona, no entiendo.', 'Perdona, ¿cómo?', 'Espera, no entiendo.', 'Perdona, ¿podrías hablar más despacio?', 'Perdona, ¿podrías repetirlo?', 'Perdón, ¿puedes repetir?', 'Perdón, ¿puedes hablar más despacio?', '¿Puedes repetir?', '¿Puedes repetir más despacio?', 'Perdona, más despacio.', 'Más despacio, por favor.', 'No entiendo.', '¿Cómo?', '¿Podrías hablar más despacio?', '¿Podrías repetirlo?'] },
          'es39:podrias_repetir',
          'es02:mas_despacio',
          'es35:espera_no_entiendo',
        ],
        model: 'Perdona, ¿puedes hablar más despacio?',
      },
      {
        app: ['Que el barrio es muy bonito. ¿Te gusta vivir aquí?', 'Que aquí se vive muy bien. ¿Te gusta?'],
        task: { en: 'Say you like it a lot — or that you like it, but it is a bit expensive.', he: 'אמרו שאתם מאוד אוהבים לגור כאן — או שאתם אוהבים, אבל זה קצת יקר.' },
        accept: [
          // (first: "No me gusta mucho" is not "Me gusta mucho" with a "no" in front; it goes the way of the rents)
          { t: 'No mucho. Es un poco caro.', alt: ['No me gusta mucho. Es un poco caro.', 'No me gusta mucho, es muy caro.', 'No mucho, es muy caro.', 'No me gusta mucho.', 'No me gusta.', 'No me encanta.', 'No mucho.', 'No, no me gusta mucho.'] },
          { t: 'Sí, me gusta mucho.', alt: ['Me gusta mucho.', 'Sí, me encanta.', 'Me encanta.', 'Sí, mucho.', 'Sí, muchísimo.', 'Sí, me gusta mucho vivir aquí.', 'Sí, es muy bonito.', 'Sí, me gusta.', 'Sí, me gusta mucho el barrio.', 'Sí, me encanta el barrio.', 'Me encanta el barrio.'] },
          'es10:me_encanta',
          { t: 'Sí, pero es un poco caro.', alt: ['Me gusta, pero es un poco caro.', 'Sí, me gusta, pero es un poco caro.', 'Sí, pero es muy caro.', 'Me gusta, pero es muy caro.', 'Sí, pero es caro.', 'Sí, pero los pisos son muy caros.', 'Me gusta, pero los pisos son muy caros.', 'Me gusta, pero es caro.', 'Me gusta mucho, pero es un poco caro.', 'Me gusta mucho, pero es muy caro.', 'Sí, me gusta mucho, pero es un poco caro.', 'Sí, me encanta, pero es un poco caro.', 'Sí, mucho, pero es un poco caro.'] },
        ],
        // a bit expensive (or not liked much): she talks about the rents
        next: { 0: 6, 3: 6 },
        model: 'Sí, me gusta mucho.',
      },
      {
        app: ['¡Me alegro! ¿Y trabajas por aquí?', '¡Qué bien! ¿Y trabajas cerca?'],
        task: { en: 'Say yes, you work near here — or that you work from home.', he: 'אמרו שכן, אתם עובדים קרוב לכאן — או שאתם עובדים מהבית.' },
        accept: [
          { t: 'Sí, trabajo cerca de aquí.', alt: ['Sí, trabajo aquí cerca.', 'Trabajo cerca de aquí.', 'Sí, trabajo muy cerca.', 'Sí, en el centro.', 'Sí, trabajo en el centro.', 'Sí, trabajo cerca.', 'Sí, cerca.', 'Sí, muy cerca.', 'Trabajo muy cerca de aquí.', 'Sí, trabajo muy cerca de aquí.'] },
          { t: 'No, trabajo desde casa.', alt: ['Trabajo desde casa.', 'No, trabajo en casa.', 'Trabajo en casa.', 'No, ahora trabajo desde casa.', 'No, trabajo desde casa, en el ordenador.'] },
        ],
        // on to her goodbye, past the turn about the rents
        next: { 0: 7, 1: 7 },
        model: 'Sí, trabajo cerca de aquí.',
      },
      {
        app: ['Ya, Madrid es carísimo. ¿Y vives con tu familia?', 'Ya, los pisos aquí son carísimos. ¿Vives con tu familia?'],
        task: { en: 'Say no, you live with some friends — or say who you live with.', he: 'אמרו שלא, אתם גרים עם חברים — או אמרו עם מי אתם גרים.' },
        accept: [
          { t: 'No, vivo con unos amigos.', alt: ['Vivo con unos amigos.', 'No, con unos amigos.', 'No, vivo con dos amigos.', 'No, vivo con dos amigas.', 'Vivo con dos amigas.', 'No, vivo con mi novia.', 'Vivo con mi novia.', 'No, con mi novia.', 'No, vivo con mi novio.', 'Vivo con mi novio.', 'No, con mi novio.', 'Sí, vivo con mi familia.', 'Sí, con mi familia.', 'No, vivo solo.', 'No, vivo sola.', 'Vivo solo.', 'Vivo sola.', 'No, vivo con un amigo.', 'No, vivo con una amiga.', 'Vivo con un amigo.', 'Vivo con una amiga.', 'No, vivo con mi hermano.', 'No, vivo con mi hermana.', 'Sí, vivo con mis padres.', 'Vivo con mis padres.', 'Vivo con mis hijos.', 'Vivo con mi familia.', 'Con mi familia.', 'No, vivo con mis amigos.', 'Vivo con mis amigos.', 'No, con mis amigos.', 'No, con dos amigos.'] },
        ],
        model: 'No, vivo con unos amigos.',
      },
      {
        app: ['Bueno, ya estás en casa. Si necesitas algo, estoy en el quinto.', 'Bueno, este es tu piso. Ya sabes: si necesitas algo, en el quinto.'],
        task: { en: 'Thank her, and wish her a good day.', he: 'הודו לה, ואחלו לה יום טוב.' },
        accept: [
          { t: 'Gracias. ¡Que tengas un buen día!', alt: ['Muchas gracias. ¡Que tengas un buen día!', 'Gracias, Carmen. ¡Que tengas un buen día!', 'Muchas gracias, Carmen. ¡Que tengas buen día!', 'Gracias. ¡Que tengas buen día!', 'Gracias. ¡Que pases un buen día!', 'Muchas gracias. ¡Que pases un buen día!', 'Gracias, igualmente.', 'Gracias, Carmen. Igualmente.', 'Gracias. ¡Que tengas un buen día, Carmen!', 'Muchas gracias. ¡Que tengas un buen día, Carmen!'] },
          'es40:buen_dia',
          { t: 'Gracias. ¡Hasta luego!', alt: ['Muchas gracias. ¡Hasta luego!', 'Gracias, Carmen. ¡Hasta luego!', 'Muchas gracias, Carmen. Hasta luego.', 'Gracias. Adiós.'] },
        ],
        model: 'Gracias. ¡Que tengas un buen día!',
      },
    ],
  },
  {
    id: 'es-cita',
    unlock: ['es46', 'es47'],
    title: { en: 'Booking a haircut by phone', he: 'קביעת תור לתספורת בטלפון' },
    role: { en: 'You phone a hair salon in Zaragoza to book a haircut. The receptionist speaks formally (usted).', he: 'אתם מתקשרים למספרה בסרגוסה כדי לקבוע תור לתספורת. פקידת הקבלה מדברת בלשון רשמית (usted).' },
    turns: [
      {
        app: ['Peluquería Rosa, buenos días. ¿Dígame?', 'Peluquería Rosa, ¿dígame?'],
        task: { en: 'Greet her and say you would like to book a haircut.', he: 'ברכו לשלום ואמרו שאתם רוצים לקבוע תור לתספורת.' },
        accept: [
          { t: 'Buenos días. Quería pedir cita para cortarme el pelo.', alt: ['Hola, buenos días. Quería pedir cita para cortarme el pelo.', 'Hola, quería pedir cita para cortarme el pelo.', 'Buenos días. Quería pedir una cita para cortarme el pelo.', 'Buenos días. Quería pedir hora para cortarme el pelo.', 'Buenos días. Quisiera pedir cita para cortarme el pelo.', 'Buenos días. Me gustaría pedir cita para cortarme el pelo.', 'Hola, quería pedir cita.', 'Buenos días. Quería pedir cita.', 'Quería pedir cita, por favor.', 'Quería pedir cita.', 'Hola, quería pedir hora para cortarme el pelo.', 'Hola, buenos días. Quería pedir cita.', 'Buenos días. Quería pedir hora.', 'Hola, quería pedir hora.', 'Quiero pedir cita para cortarme el pelo.', 'Hola, quiero pedir cita para cortarme el pelo.', 'Buenos días. Quiero pedir cita para cortarme el pelo.', 'Quiero pedir cita.', 'Quería una cita para cortarme el pelo.', 'Buenos días. Quería una cita para cortarme el pelo.', 'Hola, quería pedir cita para cortar el pelo.', 'Quería pedir cita para cortar el pelo.'] },
          'es47:cortarme_el_pelo',
          'es47:queria_pedir_cita',
        ],
        model: 'Buenos días. Quería pedir cita para cortarme el pelo.',
      },
      {
        app: ['Muy bien. ¿Para qué día?', 'Claro. ¿Para cuándo la quiere?'],
        task: { en: 'Ask whether they have anything on Monday — or on another day.', he: 'שאלו אם יש להם משהו ביום שני — או ביום אחר.' },
        accept: [
          { t: '¿Tiene algo para el lunes?', alt: ['¿Tiene algo el lunes?', '¿Tiene algo para el martes?', '¿Tiene algo el martes?', '¿Tiene algo para el miércoles?', '¿Tiene algo el miércoles?', '¿Tiene algo para el jueves?', '¿Tiene algo el jueves?', '¿Tiene algo para el viernes?', '¿Tiene algo el viernes?', '¿Tiene algo para el sábado?', '¿Tiene algo el sábado?', '¿Tiene algo para mañana?', '¿Tiene algo mañana?', '¿Tienen algo para el lunes?', 'Para el lunes, si puede ser.', 'El lunes, si puede ser.', '¿Para el lunes?', 'Para el lunes, por favor.', '¿Tienen algo el lunes?', '¿Tiene algo el lunes por la tarde?', 'El lunes, por favor.', '¿Hay algo para el lunes?', '¿Hay algo el lunes?', '¿Tiene algo para el lunes por la mañana?', '¿Tiene algo el lunes por la mañana?', '¿Tiene algo para el lunes por la tarde?', '¿Hay algo el lunes por la mañana?', '¿Tienen algo para mañana?', '¿Tienen algo mañana?', '¿Tienen algo el lunes por la mañana?', '¿Tiene hora para el lunes?', '¿Tienen hora para el lunes?'] },
          'es47:tiene_algo_lunes',
        ],
        model: '¿Tiene algo para el lunes?',
      },
      {
        app: ['A ver… Tengo a las diez, o por la tarde, a las cinco y media.', 'Pues tengo a las nueve y media, o a las seis de la tarde.'],
        task: { en: 'Say the afternoon suits you better — or ask whether they have anything earlier.', he: 'אמרו שאחר הצהריים מתאים לכם יותר — או שאלו אם יש משהו מוקדם יותר.' },
        accept: [
          'es47:me_viene_mejor_tarde',
          { slot: 'time', t: 'Me viene mejor por la tarde, a las cinco y media.', alt: ['Me viene mejor por la tarde, a las seis.', 'Por la tarde, a las cinco y media.', 'Por la tarde, a las seis.', 'Mejor por la tarde.', 'Mejor por la tarde, a las cinco y media.', 'Mejor por la tarde, a las seis.', 'Por la tarde, por favor.', 'A las cinco y media, por favor.', 'A las seis, por favor.', 'Mejor a las cinco y media.', 'Mejor a las seis.', 'Me va mejor por la tarde.', 'A las cinco y media me viene bien.', 'A las seis me viene bien.', 'A las cinco y media me viene mejor.', 'A las seis me viene mejor.', 'Por la tarde.', 'A las cinco y media.', 'A las seis.', 'Me viene mejor a las cinco y media.', 'Me viene mejor a las seis.', 'A las cinco y media, por la tarde.', 'A las seis, por la tarde.', 'A las seis de la tarde, por favor.', 'A las seis de la tarde.', 'Me viene mejor a las seis de la tarde.', 'A las cinco y media de la tarde, por favor.', 'A las cinco y media de la tarde.', 'Me viene mejor a las cinco y media de la tarde.'] },
          'es47:no_tiene_nada_antes',
          { t: '¿No tiene nada más temprano?', alt: ['¿Tiene algo antes?', '¿Y antes, no tiene nada?', '¿No tiene nada más pronto?', '¿Tiene algo más temprano?'] },
        ],
        // earlier: a turn of its own; the afternoon: straight to the name
        next: { 0: 4, 1: 4 },
        model: 'Me viene mejor por la tarde.',
      },
      {
        app: ['Lo siento, antes no hay nada. ¿Le viene bien a las diez?', 'Antes no, lo siento. ¿A las nueve y media le va bien?'],
        task: { en: 'Say yes, that time is fine.', he: 'אמרו שכן, השעה הזאת מתאימה.' },
        accept: [
          { t: 'Sí, me viene bien.', alt: ['Sí, me va bien.', 'Sí, está bien.', 'Sí, perfecto.', 'Vale, perfecto.', 'Vale, me viene bien.', 'Sí, muy bien.', 'Vale.', 'Sí, de acuerdo.', 'Vale, de acuerdo.'] },
          { slot: 'time', t: 'Sí, a las diez está bien.', alt: ['Sí, a las diez me viene bien.', 'Vale, a las diez.', 'Sí, a las nueve y media está bien.', 'Sí, a las nueve y media me va bien.', 'Vale, a las nueve y media.', 'A las diez está bien.', 'A las nueve y media está bien.', 'Vale, a las diez está bien.', 'Vale, a las nueve y media está bien.', 'Sí, a las diez me va bien.', 'Vale, a las diez me viene bien.', 'Vale, a las nueve y media me viene bien.'] },
        ],
        model: 'Sí, me viene bien.',
      },
      {
        app: ['Perfecto. ¿Me dice su nombre, por favor?', 'Muy bien. ¿A nombre de quién?'],
        task: { en: 'Give your name.', he: 'אמרו את השם שלכם.' },
        accept: [
          { slot: 'name', t: 'A nombre de Dani.', alt: ['Dani.', 'Me llamo Dani.', 'Soy Dani.', 'Mi nombre es Dani.', 'Sí, Dani.', 'A nombre de Dani, por favor.'] },
        ],
        model: 'A nombre de Dani.',
      },
      {
        // a bad line, and said fast: ask for it again
        app: ['Vale, le apunto. Le mando un mensaje para confirmar y, si no puede venir, avísenos un día antes, ¿de acuerdo?', 'Muy bien, ya está. Le confirmo por mensaje, y si al final no puede, llámenos con un día de antelación, ¿vale?'],
        task: { en: 'The line is bad and she spoke fast. Say you cannot hear well, and ask her to repeat.', he: 'הקו גרוע והיא דיברה מהר. אמרו שאתם לא שומעים טוב, ובקשו שתחזור על זה.' },
        repair: true,
        accept: [
          { t: 'Perdone, se oye fatal. ¿Puede repetir?', alt: ['Se oye fatal. ¿Puede repetir?', 'Se oye muy mal. ¿Puede repetir?', 'Perdone, se oye muy mal. ¿Puede repetir?', 'Perdone, no la oigo bien. ¿Puede repetir?', 'Perdone, no le oigo bien. ¿Puede repetir?', 'No la oigo bien. ¿Puede repetir?', 'Perdone, no la oigo bien.', 'Perdone, se oye fatal.', 'Perdone, ¿puede repetir?', '¿Puede repetir, por favor?', 'Perdón, ¿puede repetir?', 'Perdón, se oye fatal.', 'No le oigo bien. ¿Puede repetir?', 'No la oigo bien.', 'Se oye fatal.', '¿Puede repetir?', 'Perdone, no oigo bien.', 'No oigo bien. ¿Puede repetir?', 'Perdone, ¿puede repetir? Se oye fatal.', 'No le oigo. ¿Puede repetir?', 'Perdone, no la oigo. ¿Puede repetir?'] },
          'es46:se_oye_fatal',
          'es46:no_te_oigo_bien',
        ],
        model: 'Perdone, se oye fatal. ¿Puede repetir?',
      },
      {
        app: ['Le decía: le mando un mensaje. Y si no puede venir, llámenos antes.', 'Que le mando un mensaje. Y si no puede venir, llame antes, por favor.'],
        task: { en: 'Say OK, thank her and say goodbye.', he: 'אמרו בסדר, הודו לה ונפרדו.' },
        accept: [
          { t: 'Vale, gracias. Adiós.', alt: ['Vale, muchas gracias. Adiós.', 'Vale, muchas gracias. ¡Hasta luego!', 'Muy bien, gracias. Adiós.', 'Vale, perfecto. Gracias. Adiós.', 'De acuerdo, gracias. Adiós.', 'Perfecto, gracias. Adiós.', 'Vale, muchas gracias.', 'Gracias. Adiós.', 'Vale, perfecto. Muchas gracias. Adiós.', 'De acuerdo. Muchas gracias. Hasta luego.', 'Vale, gracias. Hasta luego.', 'Muy bien. Muchas gracias. Hasta luego.', 'Vale, perfecto. Gracias. Hasta luego.'] },
          'es01:adios',
          'es01:hasta_luego',
          'es01:gracias',
        ],
        model: 'Vale, gracias. Adiós.',
      },
    ],
  },
  {
    id: 'es-taxi',
    unlock: ['es20', 'es28', 'es48'],
    title: { en: 'In a taxi', he: 'במונית' },
    role: { en: 'You take a taxi from Madrid airport to your hotel, a small one the driver does not know. The driver speaks formally (usted).', he: 'אתם לוקחים מונית משדה התעופה של מדריד למלון שלכם, מלון קטן שהנהג לא מכיר. הנהג מדבר בלשון רשמית (usted).' },
    turns: [
      {
        app: ['Buenas tardes. ¿Adónde le llevo?', 'Hola, buenas tardes. ¿Adónde vamos?'],
        task: { en: 'Your hotel is at Calle Mayor 24. Tell the driver where to take you.', he: 'המלון שלכם ב־Calle Mayor 24. אמרו לנהג לאן לנסוע.' },
        accept: [
          { t: 'A la calle Mayor, número veinticuatro, por favor.', alt: ['Hola. A la calle Mayor, veinticuatro, por favor.', 'Buenas tardes. A la calle Mayor, número veinticuatro, por favor.', 'Buenas tardes. A la calle Mayor, veinticuatro, por favor.', 'A la calle Mayor, veinticuatro, por favor.', 'Calle Mayor, número veinticuatro, por favor.', 'Calle Mayor, veinticuatro, por favor.', 'Calle Mayor, veinticuatro.', 'A la calle Mayor, número veinticuatro.', 'A la calle Mayor, veinticuatro.', 'Quiero ir a la calle Mayor, número veinticuatro.', 'Voy a la calle Mayor, número veinticuatro.', 'Vamos a la calle Mayor, número veinticuatro.', 'Al número veinticuatro de la calle Mayor, por favor.', 'Calle Mayor, número veinticuatro.', 'Al número veinticuatro de la calle Mayor.', 'Al hotel, en la calle Mayor, número veinticuatro.', 'Al hotel, en la calle Mayor, número veinticuatro, por favor.'] },
        ],
        model: 'A la calle Mayor, número veinticuatro, por favor.',
      },
      {
        app: ['Muy bien. ¿Es la primera vez que viene a Madrid?', 'Vale. ¿Es su primera vez en Madrid?'],
        task: { en: 'Say yes, it is your first time — or that you have been here before.', he: 'אמרו שכן, זו הפעם הראשונה — או שכבר הייתם כאן.' },
        accept: [
          { t: 'Sí, es la primera vez.', alt: ['Sí, es mi primera vez.', 'Sí, la primera vez.', 'Sí, primera vez.', 'Sí, es la primera.', 'Sí, es la primera vez que vengo.', 'Sí, es la primera vez en Madrid.', 'Sí, es mi primera vez en Madrid.', 'Sí, la primera.', 'Sí, es la primera vez que vengo a Madrid.'] },
          { t: 'No, ya he estado aquí.', alt: ['No, ya he estado en Madrid.', 'No, ya he estado.', 'No, ya estuve aquí.', 'No, estuve aquí el año pasado.', 'No, estuve en Madrid el año pasado.', 'No, vine el año pasado.', 'No, ya había estado.', 'No, he estado dos veces.', 'No, es la segunda vez.', 'No, no es la primera vez.', 'No es la primera vez.', 'No, estuve aquí hace dos años.', 'No, ya estuve aquí el año pasado.', 'No.', 'No, ya he estado dos veces.', 'No, ya estuve aquí hace dos años.'] },
        ],
        // been before: asked when
        next: { 1: 3 },
        model: 'Sí, es la primera vez.',
      },
      {
        app: ['¡Le va a encantar! ¿Y cuántos días se queda?', '¡Pues le va a gustar mucho! ¿Cuántos días va a estar?'],
        task: { en: 'Say how many days you are staying.', he: 'אמרו כמה ימים אתם נשארים.' },
        accept: [
          { slot: 'number', t: 'Cinco días.', alt: ['Me quedo cinco días.', 'Voy a estar cinco días.', 'Cinco días, más o menos.', 'Solo tres días.', 'Diez días.', 'Una semana.', 'Me quedo una semana.', 'Voy a estar una semana.', 'Una semana, más o menos.', 'Un fin de semana.', 'Me quedo dos semanas.', 'Dos semanas.'] },
        ],
        next: { 0: 4 },
        model: 'Cinco días.',
      },
      {
        app: ['Ah, ¿sí? ¿Y cuándo estuvo?', '¿Ah, sí? ¿Y cuándo vino?'],
        task: { en: 'Say when — last year, for example.', he: 'אמרו מתי — בשנה שעברה, למשל.' },
        accept: [
          'es28:ano_pasado',
          { slot: 'number', t: 'El año pasado.', alt: ['Estuve el año pasado.', 'Vine el año pasado.', 'En verano, el año pasado.', 'Hace dos años.', 'Estuve hace dos años.', 'Vine hace dos años.', 'Hace un año.', 'En agosto.', 'En marzo, el año pasado.', 'En dos mil veintidós.', 'Estuve aquí el año pasado.', 'Vine aquí el año pasado.', 'Estuve aquí hace dos años.', 'Vine aquí hace dos años.', 'Vine en dos mil veinte.', 'Vine el año pasado, en verano.'] },
        ],
        model: 'El año pasado.',
      },
      {
        // said fast, with words the learner has not met (indicando, indica, casi)
        app: ['Bueno, ya casi estamos. ¿Me va indicando usted, que el hotel no lo conozco?', 'Ya casi estamos. Oiga, ¿me indica usted por dónde se va al hotel? Es que no lo conozco.'],
        task: { en: 'You did not catch that. Ask the driver to say it again.', he: 'לא קלטתם. בקשו מהנהג שיגיד את זה שוב.' },
        repair: true,
        accept: [
          { t: 'Perdone, ¿puede repetir?', alt: ['¿Perdone?', 'Perdone, ¿cómo?', '¿Cómo dice?', 'Perdone, ¿cómo dice?', '¿Puede repetir, por favor?', 'Perdone, ¿puede repetir más despacio?', 'Perdone, no entiendo.', '¿Puede repetirlo, por favor?', 'Perdón, ¿puede repetir?', '¿Perdón?', 'Perdón, ¿cómo?', '¿Puede repetir?', '¿Cómo?', '¿Puede repetir más despacio?', 'No entiendo.', '¿Puede repetirlo?'] },
          'es39:podria_despacio',
        ],
        model: 'Perdone, ¿puede repetir?',
      },
      {
        app: ['El hotel no lo conozco. ¿Por dónde voy?', 'No conozco el hotel. ¿Por dónde se va?'],
        task: { en: 'To reach the hotel, you go straight on to the traffic lights and turn left there. Tell the driver the way.', he: 'כדי להגיע למלון ממשיכים ישר עד הרמזור, ושם פונים שמאלה. הסבירו לנהג איך להגיע.' },
        accept: [
          { t: 'Siga recto hasta el semáforo y gire a la izquierda, por favor.', alt: ['Siga todo recto hasta el semáforo y gire a la izquierda.', 'Siga todo recto hasta el semáforo y luego gire a la izquierda.', 'Siga recto hasta el semáforo y luego a la izquierda.', 'Siga recto hasta el semáforo y después gire a la izquierda.', 'Siga hasta el semáforo y gire a la izquierda.', 'Siga todo recto hasta el semáforo, y a la izquierda.', 'Todo recto hasta el semáforo y luego a la izquierda.', 'Todo recto hasta el semáforo, y luego a la izquierda, por favor.', 'Hasta el semáforo y a la izquierda, por favor.', 'Siga recto hasta el semáforo y gire a la izquierda.', 'Hasta el semáforo y a la izquierda.', 'Siga todo recto hasta el semáforo y luego a la izquierda.', 'Recto hasta el semáforo y a la izquierda.', 'Siga recto. En el semáforo, a la izquierda.', 'Siga recto y en el semáforo gire a la izquierda.', 'Siga todo recto hasta el semáforo y allí gire a la izquierda.', 'Siga recto hasta el semáforo y allí gire a la izquierda.', 'Todo recto hasta el semáforo, y allí a la izquierda.', 'Recto hasta el semáforo, y allí a la izquierda.', 'Todo recto hasta el semáforo y a la izquierda.', 'Siga todo recto hasta el semáforo y a la izquierda.', 'Siga todo recto hasta el semáforo. Luego, a la izquierda.', 'Todo recto hasta el semáforo. Luego, a la izquierda.'] },
          // (not es48:siga_hasta_semaforo: "Siga todo recto hasta el semáforo" alone is half the way)
        ],
        model: 'Siga recto hasta el semáforo y gire a la izquierda, por favor.',
      },
      {
        app: ['Aquí es. Son treinta y tres euros, la tarifa del aeropuerto.', 'Pues ya está. Treinta y tres euros, que es la tarifa fija.'],
        task: { en: 'Ask whether you can pay by card.', he: 'שאלו אם אפשר לשלם בכרטיס.' },
        accept: [
          'es12:puedo_tarjeta',
          { t: '¿Puedo pagar con tarjeta?', alt: ['Vale. ¿Puedo pagar con tarjeta?', 'Gracias. ¿Puedo pagar con tarjeta?', '¿Se puede pagar con tarjeta?', '¿Puedo pagar con la tarjeta?', '¿Acepta tarjeta?', '¿Con tarjeta, se puede?', 'Vale, gracias. ¿Puedo pagar con tarjeta?', 'Vale. ¿Acepta tarjeta?'] },
        ],
        model: '¿Puedo pagar con tarjeta?',
      },
      {
        app: ['Sí, claro. Ya está. ¡Que disfrute de Madrid!', 'Claro que sí. Aquí tiene. ¡Que lo pase bien en Madrid!'],
        task: { en: 'Thank the driver and say goodbye.', he: 'הודו לנהג ונפרדו.' },
        accept: [
          { t: 'Gracias. ¡Hasta luego!', alt: ['Muchas gracias. ¡Hasta luego!', 'Muchas gracias. Adiós.', 'Gracias. Adiós.', 'Gracias, hasta luego.', 'Muchas gracias. ¡Que tenga un buen día!', 'Gracias. ¡Buenas tardes!', 'Muchas gracias. Buenas tardes.', 'Gracias por todo. Adiós.'] },
          'es01:gracias',
          'es01:adios',
          'es01:hasta_luego',
        ],
        model: 'Gracias. ¡Hasta luego!',
      },
    ],
  },
  {
    id: 'es-tienda',
    unlock: ['es29', 'es30', 'es51'],
    title: { en: 'Changing a shirt', he: 'החלפת חולצה' },
    role: { en: 'Yesterday you bought a blue shirt in a shop in Bilbao. It is too small, so you go back. The shop assistant talks to you informally (tú), as is usual in Spanish shops.', he: 'אתמול קניתם חולצה כחולה בחנות בבילבאו. היא קטנה מדי, אז חזרתם לחנות. המוכרת פונה אליכם בלשון לא רשמית, כמקובל בחנויות בספרד.' },
    turns: [
      {
        app: ['¡Hola! ¿Te puedo ayudar en algo?', 'Hola, buenas. ¿Qué necesitas?'],
        task: { en: 'Say, politely, that there is a problem: you bought this shirt yesterday, but it is small.', he: 'אמרו בנימוס שיש בעיה: קניתם את החולצה הזאת אתמול, אבל היא קטנה.' },
        accept: [
          { t: 'Perdona, compré esta camisa ayer, pero es pequeña.', alt: ['Compré esta camisa ayer, pero es pequeña.', 'Compré esta camisa ayer, pero es muy pequeña.', 'Compré esta camisa ayer, pero es un poco pequeña.', 'Ayer compré esta camisa, pero es pequeña.', 'Ayer compré esta camisa, pero es muy pequeña.', 'Perdone, compré esta camisa ayer, pero es pequeña.', 'Compré esta camisa ayer, pero me queda pequeña.', 'Compré esta camisa ayer y es pequeña.', 'Esta camisa es pequeña. La compré ayer.', 'La compré ayer, pero es pequeña.', 'Compré esta camisa ayer, pero es pequeña para mí.', 'Hola, compré esta camisa ayer, pero es pequeña.', 'Hola, compré esta camisa ayer, pero me queda pequeña.', 'Hola. Ayer compré esta camisa, pero me queda pequeña.', 'Hola, perdona. Compré esta camisa ayer, pero es pequeña.', 'Perdona, compré esta camisa ayer y es muy pequeña.', 'Hola, tengo un problema. Compré esta camisa ayer, pero es pequeña.', 'Perdona, ayer compré esta camisa, pero me queda pequeña.', 'Hola. Tengo un problema: compré esta camisa ayer y es pequeña.', 'Perdona, compré esta camisa ayer, pero es muy pequeña para mí.'] },
        ],
        model: 'Perdona, compré esta camisa ayer, pero es pequeña.',
      },
      {
        app: ['Vale, sin problema. ¿La quieres cambiar, o prefieres que te devolvamos el dinero?', 'Vale. ¿Quieres otra talla, o te devolvemos el dinero?'],
        task: { en: 'Say you would like to change it for a bigger one — or that you would rather have the money back.', he: 'אמרו שאתם רוצים להחליף אותה בגדולה יותר — או שאתם מעדיפים לקבל את הכסף בחזרה.' },
        accept: [
          // (first: "No quiero cambiarla" is not "Quiero cambiarla" with a "no" in front)
          { t: 'Prefiero el dinero, por favor.', alt: ['Prefiero el dinero.', 'El dinero, por favor.', 'Quiero el dinero, por favor.', 'Mejor el dinero, por favor.', 'Prefiero que me devolváis el dinero.', 'El dinero.', 'Quiero el dinero.', 'Mejor el dinero.', 'No quiero cambiarla. Prefiero el dinero.', 'No, prefiero el dinero.', 'No quiero cambiarla.', 'No, no quiero cambiarla.', 'No quiero cambiarla por una más grande.', 'No la quiero cambiar.', 'No, no la quiero cambiar.', 'No la quiero cambiar por una más grande.', 'No quiero otra talla.'] },
          { t: 'La quiero cambiar por una más grande.', alt: ['Quiero cambiarla por una más grande.', 'Prefiero cambiarla por una más grande.', 'Cambiarla por una más grande, por favor.', 'Quiero cambiarla, por favor.', 'Prefiero cambiarla.', 'Cambiarla, por favor.', 'Una más grande, por favor.', '¿Tienes una más grande?', '¿Tienes otra talla?', '¿La tienes en otra talla?', '¿Tienes esta camisa en otra talla?', 'Quiero otra talla, por favor.', 'Prefiero otra talla.', 'Cambiarla por una más grande.', 'Quiero cambiarla.', 'Cambiarla.', 'Una más grande.', 'Quiero otra talla.', 'La quiero cambiar.', 'Quiero cambiarla por otra más grande.', 'Quiero cambiarla por una talla más grande.', 'Mejor cambiarla.', 'Quiero una talla más grande, por favor.', 'Una talla más grande, por favor.', 'Quiero una talla más grande.'] },
          'es29:otra_talla',
        ],
        // the money back: asked how it was paid
        next: { 0: 5 },
        model: 'La quiero cambiar por una más grande.',
      },
      {
        app: ['Muy bien. Esta es la cuarenta, ¿no?', 'Vale. ¿Qué talla es? ¿La cuarenta?'],
        task: { en: 'Say yes, and ask for size 42.', he: 'אמרו שכן, ובקשו מידה 42.' },
        accept: [
          { t: 'Sí. ¿Tienes la cuarenta y dos?', alt: ['Sí, la cuarenta. ¿Tienes la cuarenta y dos?', 'Sí. ¿La tienes en cuarenta y dos?', 'Sí, la cuarenta y dos, por favor.', 'Cuarenta y dos, por favor.', 'Cuarenta y dos.', '¿Tienes la cuarenta y dos?', 'Sí, ¿tienes la cuarenta y dos?', '¿Tiene la cuarenta y dos?', 'Sí. ¿La tienes en la cuarenta y dos?', '¿La tienes en la cuarenta y dos?', 'Sí. La cuarenta y dos, por favor.', 'La cuarenta y dos, por favor.', 'Sí, quiero la cuarenta y dos.', 'Quiero la cuarenta y dos.', 'Sí. Una cuarenta y dos, por favor.', 'Sí. ¿Tienes una cuarenta y dos?', 'Sí. La cuarenta y dos.', 'La cuarenta y dos.', 'Sí. Una cuarenta y dos.', 'Sí, la cuarenta. ¿Tienes una cuarenta y dos?'] },
        ],
        model: 'Sí. ¿Tienes la cuarenta y dos?',
      },
      {
        // a word the learner cannot know (granate): asking what it means answers the turn
        app: ['A ver… En azul no me queda, pero la tengo en granate.', 'Uy, en azul ya no hay. La tengo en granate, si quieres.'],
        task: { en: 'She names a colour you do not know. Ask what it means.', he: 'היא מזכירה צבע שאתם לא מכירים. שאלו מה זה אומר.' },
        repair: true,
        accept: [
          { t: '¿Granate? ¿Qué significa?', alt: ['¿Qué significa granate?', '¿Granate? ¿Qué es eso?', '¿Qué es granate?', '¿Qué color es?', '¿Qué color es granate?', 'Perdona, ¿qué significa?', 'Perdona, ¿qué significa granate?', 'No entiendo. ¿Qué significa?', '¿Granate?', '¿Qué es eso?', 'Perdón, ¿puedes repetir?', 'Perdona, ¿puedes repetir?', '¿Qué significa?', '¿Puedes repetir?'] },
          'es07:que_significa',
          'es16:que_es_esto',
        ],
        model: '¿Granate? ¿Qué significa?',
      },
      {
        // (she shows it: "this colour" is the one word not met)
        app: ['Es este color, mira. ¿Te gusta?', 'Mira, es este color. ¿Qué te parece?'],
        task: { en: 'Say you like it and you will take it — or that you do not like it much, and you would rather have the money back.', he: 'אמרו שהיא מוצאת חן בעיניכם ושתיקחו אותה — או שהיא לא כל כך מוצאת חן בעיניכם, ושאתם מעדיפים את הכסף.' },
        accept: [
          // (first: "No me la llevo" is not "Me la llevo" with a "no" in front)
          { t: 'No me gusta mucho. Prefiero el dinero.', alt: ['No me gusta. Prefiero el dinero.', 'No me gusta mucho. El dinero, por favor.', 'No, gracias. Prefiero el dinero.', 'No, prefiero el dinero.', 'Prefiero el dinero, por favor.', 'Mejor el dinero, por favor.', 'No me gusta mucho. El dinero.', 'Prefiero el dinero.', 'Mejor el dinero.', 'No me gusta mucho.', 'No me gusta.', 'No me la llevo.', 'No me lo llevo.', 'No me encanta.', 'No me gusta. El dinero, por favor.'] },
          { t: 'Me gusta. Me la llevo.', alt: ['Sí, me gusta. Me la llevo.', 'Me gusta mucho. Me la llevo.', 'Me encanta. Me la llevo.', 'Me parece bien. Me la llevo.', 'Es muy bonita. Me la llevo.', 'Sí, me la llevo.', 'Me la llevo.', 'Me gusta, me la llevo.', 'Sí, me gusta. Me la llevo, gracias.', 'Vale, me la llevo.'] },
          'es30:me_lo_llevo',
        ],
        // not liked: the money back; taken: done
        next: { 1: 6, 2: 6 },
        model: 'Me gusta. Me la llevo.',
      },
      {
        app: ['Vale. ¿Pagaste con tarjeta o en efectivo?', 'Muy bien. ¿Cómo pagaste: con tarjeta o en efectivo?'],
        task: { en: 'Say you paid by card — or in cash.', he: 'אמרו ששילמתם בכרטיס — או במזומן.' },
        accept: [
          { t: 'Con tarjeta.', alt: ['Pagué con tarjeta.', 'Con tarjeta, con esta.', 'Con esta tarjeta.', 'Pagué con esta tarjeta.', 'Con la tarjeta.', 'Con tarjeta, creo.', 'Pagué con tarjeta, creo.'] },
          { t: 'En efectivo.', alt: ['Pagué en efectivo.', 'En efectivo, creo.'] },
        ],
        model: 'Con tarjeta.',
      },
      {
        app: ['Perfecto. Pues ya está. ¿Algo más?', 'Muy bien, ya está. ¿Necesitas algo más?'],
        task: { en: 'Say that is all, thank her and say goodbye.', he: 'אמרו שזה הכול, הודו לה ונפרדו.' },
        accept: [
          { t: 'Eso es todo, gracias. ¡Adiós!', alt: ['No, eso es todo, gracias. Adiós.', 'Eso es todo. Muchas gracias.', 'No, eso es todo. ¡Gracias!', 'Nada más, gracias. Adiós.', 'No, nada más, gracias. ¡Hasta luego!', 'Nada más, muchas gracias.', 'No, gracias. ¡Adiós!', 'No, gracias. ¡Hasta luego!', 'No, eso es todo. Muchas gracias. ¡Adiós!', 'Nada más, gracias. ¡Hasta luego!'] },
          'es29:eso_es_todo',
          'es61:nada_mas',
        ],
        model: 'Eso es todo, gracias. ¡Adiós!',
      },
    ],
  },
  {
    id: 'es-comisaria',
    unlock: ['es43', 'es59'],
    title: { en: 'At the police station', he: 'בתחנת המשטרה' },
    role: { en: 'Someone stole your wallet on the metro in Barcelona. You go to the police station. The officer speaks formally (usted).', he: 'מישהו גנב לכם את הארנק במטרו בברצלונה. הלכתם לתחנת המשטרה. השוטרת מדברת בלשון רשמית (usted).' },
    turns: [
      {
        app: ['Buenas tardes. ¿Qué le ha pasado?', 'Buenas tardes. Dígame, ¿en qué puedo ayudarle?'],
        task: { en: 'Say you would like to report a theft: your wallet has been stolen.', he: 'אמרו שאתם רוצים להגיש תלונה על גניבה: גנבו לכם את הארנק.' },
        accept: [
          { t: 'Quería denunciar un robo. Me han robado la cartera.', alt: ['Me han robado la cartera. Quería denunciar un robo.', 'Quería denunciar un robo: me han robado la cartera.', 'Quiero denunciar un robo. Me han robado la cartera.', 'Me han robado la cartera en el metro.', 'Buenas tardes. Me han robado la cartera.', 'Buenas tardes. Quería denunciar un robo.', 'Me han robado la cartera.', 'Me robaron la cartera.', 'Buenas tardes. Quería denunciar un robo. Me han robado la cartera.', 'Hola, me han robado la cartera.', 'Hola. Quería denunciar un robo.', 'Me han robado la cartera en el metro esta mañana.', 'Quería denunciar un robo. Me robaron la cartera.', 'Quiero denunciar un robo. Me robaron la cartera.', 'Me han robado la cartera. Quiero denunciar un robo.', 'Hola. Me han robado la cartera. Quería denunciar un robo.'] },
          'es59:queria_denunciar_robo',
          'es59:me_han_robado_cartera',
        ],
        model: 'Quería denunciar un robo. Me han robado la cartera.',
      },
      {
        app: ['Vaya, lo siento. ¿Dónde ha sido?', 'Lo siento. ¿Y dónde ocurrió?'],
        task: { en: 'Say it was on the metro, this morning.', he: 'אמרו שזה היה במטרו, הבוקר.' },
        accept: [
          { t: 'En el metro, esta mañana.', alt: ['Fue en el metro, esta mañana.', 'Ha sido en el metro, esta mañana.', 'Esta mañana, en el metro.', 'En el metro, hoy por la mañana.', 'En el metro.', 'Fue en el metro.', 'Ha sido en el metro.', 'Ha sido esta mañana en el metro.', 'Fue esta mañana, en el metro.'] },
          { slot: 'time', t: 'En el metro, a las nueve.', alt: ['En el metro, a las nueve y media.', 'En el metro, a las nueve y cuarto.', 'En el metro, a las nueve menos cuarto.', 'Fue en el metro, a las nueve.', 'Fue en el metro, a las nueve y media.', 'Ha sido en el metro, a las nueve.', 'A las nueve, en el metro.', 'A las nueve y media, en el metro.', 'En el metro, esta mañana, a las nueve.', 'Esta mañana a las nueve, en el metro.', 'Fue esta mañana en el metro, a las nueve.', 'En el metro, esta mañana, a las nueve y media.', 'Fue esta mañana, en el metro, a las nueve.'] },
        ],
        model: 'En el metro, esta mañana.',
      },
      {
        app: ['¿Vio a la persona?', '¿Y vio quién fue?'],
        task: { en: 'Say yes: it was a tall young man with a beard — or say you did not see anything.', he: 'אמרו שכן: זה היה בחור צעיר וגבוה עם זקן — או שלא ראיתם כלום.' },
        accept: [
          { t: 'Sí, era un chico alto y joven, con barba.', alt: ['Sí, era alto y joven, con barba.', 'Sí, un chico alto y joven, con barba.', 'Era un chico alto, con barba.', 'Sí, un chico alto, con barba.', 'Sí, era un chico joven y alto, con barba.', 'Sí. Era alto y llevaba barba.', 'Era alto y joven, y llevaba barba.', 'Sí, era alto, joven y tenía barba.', 'Sí, era un hombre alto, con barba.', 'Sí: alto, joven y con barba.', 'Sí, era un chico alto, joven, con barba.', 'Sí, era alto y tenía barba.', 'Sí. Era un chico alto, joven y con barba.', 'Sí, era alto, joven y llevaba barba.', 'Sí, era alto y joven, y llevaba barba.', 'Sí, era alto y joven, y tenía barba.', 'Sí, era un chico alto y joven. Llevaba barba.', 'Sí, era un chico alto y joven. Tenía barba.', 'Sí, era un chico joven y alto. Llevaba barba.', 'Sí, era alto y joven. Llevaba barba.'] },
          { t: 'No, no vi nada.', alt: ['No, no lo vi.', 'No, no vi a nadie.', 'No, no vi nada, lo siento.', 'No, no he visto nada.', 'No, no lo he visto.', 'No sé, no lo vi.', 'No.', 'No, no he visto a nadie.', 'No, no vi a la persona.'] },
        ],
        // nothing seen: no questions about him
        next: { 1: 4 },
        model: 'Sí, era un chico alto y joven, con barba.',
      },
      {
        app: ['¿Y qué ropa llevaba?', '¿Y cómo iba vestido? ¿Qué llevaba?'],
        task: { en: 'Say what he was wearing — a blue shirt, for example.', he: 'אמרו מה הוא לבש — חולצה כחולה, למשל.' },
        accept: [
          { t: 'Llevaba una camisa azul.', alt: ['Una camisa azul.', 'Llevaba una camisa azul y gafas.', 'Llevaba gafas y una camisa azul.', 'Creo que llevaba una camisa azul.', 'Una camisa azul, creo.', 'Llevaba una camisa blanca.', 'Una camisa blanca.', 'Llevaba una camisa negra.', 'Una camisa negra.', 'Llevaba una camisa roja.', 'Llevaba gafas.', 'No me acuerdo.', 'No lo sé.', 'No lo recuerdo.', 'Llevaba una camisa azul, creo.', 'Una camisa azul y gafas.', 'Llevaba una camiseta azul.', 'Llevaba una camisa verde.', 'Una camisa verde.', 'Una camisa negra, creo.', 'Una camiseta azul.'] },
          // (not "Lleva una camisa azul": he was wearing it then, not now)
          'es07:no_se',
        ],
        model: 'Llevaba una camisa azul.',
      },
      {
        // said fast, with words the learner has not met (rellene, datos, firme, abajo)
        app: ['Bien. Pues ahora necesito que rellene este formulario con sus datos y el número de pasaporte, y que firme aquí abajo.', 'Muy bien. Le voy a tomar los datos: nombre completo, número de pasaporte, dirección en Barcelona y un teléfono de contacto.'],
        task: { en: 'That was fast. Ask the officer to say it again, more slowly.', he: 'זה היה מהר. בקשו מהשוטרת שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Perdone, ¿puede repetir más despacio?', alt: ['Perdone, ¿puede repetir?', '¿Puede repetir, por favor?', '¿Puede hablar más despacio, por favor?', 'Perdone, más despacio, por favor.', 'Perdone, no entiendo.', '¿Perdone?', 'Perdone, ¿cómo?', 'Perdone, ¿podría repetir?', '¿Podría repetirlo, por favor?', 'Perdón, ¿puede repetir?', 'Perdón, ¿puede repetir más despacio?', '¿Puede repetir más despacio?', '¿Puede repetir?', '¿Puede hablar más despacio?', 'Perdone, más despacio.', 'Más despacio, por favor.', 'No entiendo.', '¿Cómo?', '¿Podría repetir?', '¿Podría repetirlo?'] },
          'es39:podria_despacio',
          'es02:mas_despacio',
        ],
        model: 'Perdone, ¿puede repetir más despacio?',
      },
      {
        app: ['Rellene este formulario y firme aquí, por favor. Y necesito el número de su pasaporte.', 'Su nombre, su teléfono y el número de pasaporte. Y firme aquí, por favor.'],
        task: { en: 'Say OK — but your passport is at the hotel. Ask whether they need it.', he: 'אמרו בסדר — אבל הדרכון שלכם במלון. שאלו אם צריך אותו.' },
        accept: [
          { t: 'Vale. Tengo el pasaporte en el hotel. ¿Lo necesita?', alt: ['Tengo el pasaporte en el hotel. ¿Lo necesita?', 'Vale, pero el pasaporte está en el hotel. ¿Lo necesita?', 'El pasaporte está en el hotel. ¿Lo necesita?', 'Vale. Mi pasaporte está en el hotel. ¿Lo necesita?', 'Mi pasaporte está en el hotel. ¿Lo necesita?', 'Vale, pero el pasaporte está en el hotel. ¿Hace falta?', 'Mi pasaporte está en el hotel. ¿Hace falta?', 'Vale, pero me he dejado el pasaporte en el hotel. ¿Lo necesita?', '¿Necesita el pasaporte? Está en el hotel.', 'Vale. ¿Necesita el pasaporte? Lo tengo en el hotel.', 'Vale. El pasaporte está en el hotel. ¿Lo necesita?', 'Lo siento, el pasaporte está en el hotel. ¿Lo necesita?', 'Tengo el pasaporte en el hotel. ¿Lo necesita ahora?', 'Vale, pero mi pasaporte está en el hotel. ¿Lo necesita?', 'Vale, pero tengo el pasaporte en el hotel. ¿Lo necesita?', 'Mi pasaporte está en el hotel. ¿Lo necesita ahora?', 'El pasaporte está en el hotel. ¿Lo necesita ahora?', 'Vale. Pero el pasaporte lo tengo en el hotel. ¿Lo necesita?'] },
        ],
        model: 'Vale. Tengo el pasaporte en el hotel. ¿Lo necesita?',
      },
      {
        app: ['No pasa nada: venga mañana con el pasaporte. Y si sé algo, le llamo.', 'Vale, no pasa nada. Mañana viene con el pasaporte, ¿de acuerdo? Si sé algo, le llamo.'],
        task: { en: 'Thank the officer and say goodbye.', he: 'הודו לשוטרת ונפרדו.' },
        accept: [
          { t: 'Gracias por todo. Adiós.', alt: ['Muchas gracias por todo. Adiós.', 'Muchas gracias. Adiós.', 'Muchas gracias. ¡Hasta luego!', 'Gracias. Adiós.', 'Vale, muchas gracias. Adiós.', 'Muchas gracias. Buenas tardes.', 'Gracias. Buenas tardes.', 'Vale, gracias. Hasta mañana.', 'Muchas gracias. Hasta mañana.', 'Gracias por todo. Hasta mañana.', 'Gracias. Hasta mañana.', 'Vale, muchas gracias. Hasta mañana.', 'De acuerdo, gracias. Hasta mañana.', 'Muchas gracias por todo. Hasta mañana.'] },
          'es01:gracias',
          'es01:adios',
          'es01:hasta_luego',
          'es01:buenas_tardes',
        ],
        model: 'Gracias por todo. Adiós.',
      },
    ],
  },
];
