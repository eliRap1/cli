// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
//
// How these are written (the model for later scenes):
// - App lines are heard, never shown: everyday Spain Spanish, short, with at most one or two words the learner
//   has not met (the task says what to do, so the gist is enough). The k-th variant of every turn belongs
//   together (one run uses variant k throughout: a price said fast is the same price said slowly next).
// - The task is in the interface language and says what to do, never a sentence to translate.
// - accept: items the learner has (by id), plus the natural wordings people really use ({ t, alt }); a polite
//   word at the edge, a "sí," or "no," in front, the learner's own name and places are accepted by the grader.
//   Each entry is a group: the first group that takes the answer picks the branch (next: { group: turn }).
// - A repair turn says its line fast, or with a word the learner cannot know: asking again is the answer.
// - model: one good answer, built from what the unlock units teach.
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
          { t: 'Un café, por favor.', alt: ['Un café solo, por favor.', 'Un café sin azúcar, por favor.', 'Quiero un café con leche.', 'Un café con leche.', 'Para mí, un café.', 'Un cortado, por favor.'] },
          'es06:dos_cafes',
          { t: 'Dos cafés, uno con leche.', alt: ['Dos cafés, uno con leche, por favor.', 'Un café y un café con leche, por favor.', 'Un café con leche y un café solo.', 'Dos cafés con leche, por favor.', 'Quiero dos cafés, uno con leche.', 'Dos cafés con leche.'] },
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
          { t: 'Y un agua, por favor.', alt: ['Un agua, por favor.', 'Agua, por favor.', 'Y agua, por favor.', 'Y un vaso de agua, por favor.', 'Un vaso de agua, por favor.', 'Quiero agua.', 'Y un agua.'] },
          'es04:agua',
        ],
        next: { 0: 3, 1: 3 },
        model: 'Y un agua, por favor.',
      },
      {
        app: ['¿Los dos con leche?', 'Vale. ¿Con leche?'],
        task: { en: 'Say you want milk in only one of them.', he: 'אמרו שאתם רוצים חלב רק באחד מהם.' },
        accept: [
          { t: 'Uno con leche y otro sin leche.', alt: ['Uno con leche y uno sin leche.', 'Uno con leche y el otro sin leche.', 'Uno con leche y otro sin.', 'Uno con leche y el otro sin.', 'Uno con leche y otro solo.', 'Uno con leche y uno solo.', 'Uno con leche, por favor.', 'Solo uno con leche.', 'Solo uno.', 'Uno sin leche.', 'Uno solo.', 'Uno sí y uno no.', 'Uno sí y otro no.'] },
        ],
        model: 'Uno con leche y otro sin leche.',
      },
      {
        app: ['Aquí tienes.', 'Aquí tienes. ¡Que aproveche!'],
        task: { en: 'Thank them, and ask how much it is.', he: 'הודו, ושאלו כמה זה עולה.' },
        accept: [
          'es06:cuanto_cuesta',
          { t: 'Gracias. ¿Cuánto es?', alt: ['Gracias, ¿cuánto cuesta?', 'Muchas gracias. ¿Cuánto es?', 'Gracias. ¿Cuánto te debo?', 'Gracias. ¿Cuánto le debo?', '¿Cuánto es, por favor?', 'Gracias. ¿Cuánto vale?'] },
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
          { t: '¿Perdón? ¿Cuánto es?', alt: ['¿Perdón?', '¿Cómo?', '¿Cuánto?', '¿Puede repetir?', 'Perdón, ¿puede repetir?', '¿Puede repetir, por favor?', 'Otra vez, por favor.', 'Perdón, no entiendo.', '¿Me lo puedes repetir?'] },
        ],
        model: '¿Perdón? ¿Cuánto es?',
      },
      {
        app: ['Tres euros con ochenta.', 'Cinco euros con veinte.'],
        task: { en: 'Thank them and say goodbye.', he: 'הודו ואמרו להתראות.' },
        accept: [
          { t: 'Gracias. ¡Hasta luego!', alt: ['Muchas gracias, adiós.', 'Gracias, adiós.', 'Hasta luego, gracias.', 'Vale, gracias. Adiós.', 'Aquí tienes. Gracias.', 'Gracias, hasta luego.'] },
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
          { t: 'Perdón, ¿dónde está la playa?', alt: ['Perdona, ¿dónde está la playa?', 'Perdone, ¿dónde está la playa?', 'Disculpa, ¿dónde está la playa?', 'Disculpe, ¿dónde está la playa?', '¿Dónde está la playa?', '¿La playa, por favor?', 'Perdón, ¿la playa?', 'Hola, ¿dónde está la playa?'] },
          'es08:donde_esta_bano',
          { t: 'Perdón, ¿dónde está el baño?', alt: ['Perdona, ¿dónde está el baño?', 'Perdone, ¿dónde está el baño?', 'Disculpe, ¿dónde está el baño?', 'Perdón, ¿dónde están los servicios?', 'Perdone, ¿dónde están los aseos?', '¿El baño, por favor?'] },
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
          { t: '¿Puede repetir, por favor?', alt: ['¿Puede repetir?', 'Perdón, ¿puede repetir?', 'Perdón, ¿puedes repetir?', '¿Me lo puede repetir?', '¿Me lo puedes repetir?', '¿Perdón?', 'Perdón, ¿cómo?', 'Otra vez, por favor.', 'No entiendo. Más despacio, por favor.', 'Perdón, no entiendo.'] },
        ],
        model: 'Más despacio, por favor.',
      },
      {
        app: ['Todo recto. Y luego, a la izquierda.', 'Todo recto… y luego, a la izquierda.'],
        task: { en: 'Say the directions back, to check you have them right.', he: 'חזרו על ההוראות, כדי לוודא שהבנתם נכון.' },
        accept: [
          { t: 'Todo recto y luego a la izquierda.', alt: ['Todo recto y a la izquierda.', '¿Todo recto y a la izquierda?', '¿Todo recto y luego a la izquierda?', 'Todo recto, y después a la izquierda.', 'Recto y a la izquierda.', 'Vale, todo recto y a la izquierda.', 'Todo recto hasta la plaza y luego a la izquierda.'] },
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
          { t: 'Muchas gracias. ¡Hasta luego!', alt: ['Muchas gracias. ¡Adiós!', 'Gracias. Adiós.', 'Gracias, adiós.', 'Gracias, hasta luego.', 'Muchas gracias.', 'Vale, gracias.', 'Vale, muchas gracias. Hasta luego.'] },
          'es01:gracias',
          'es01:hasta_luego',
          'es01:adios',
        ],
        model: 'Muchas gracias. ¡Hasta luego!',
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
          { t: 'Buenas tardes. Tengo una reserva.', alt: ['Hola, buenas tardes. Tengo una reserva.', 'Hola, tengo una reserva.', 'Buenas tardes, tengo una reserva a nombre de Dani.', 'Hola, buenas tardes. Tengo una reserva a nombre de Dani.', 'Hola, tengo una reserva a nombre de Dani.', 'Tengo una reserva a nombre de Dani.', 'Hola, tengo una reservación.'] },
          { t: 'Buenas tardes. ¿Tiene una habitación?', alt: ['Hola, ¿tiene una habitación?', '¿Tienen una habitación?', '¿Tiene una habitación libre?', '¿Tienen habitaciones?', 'No tengo reserva. ¿Tiene una habitación?', 'Quiero una habitación, por favor.', 'Una habitación, por favor.', 'Buenas tardes, quiero una habitación.'] },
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
          { t: 'Sí, eso es.', alt: ['Sí.', 'Sí, correcto.', 'Sí, claro.', 'Sí, exacto.', 'Eso es.', 'Exacto.'] },
          { slot: 'number', t: 'No, cuatro noches.', alt: ['No, son cuatro noches.', 'Cuatro noches.', 'No, cuatro.', 'Sí, dos noches.', 'Sí, son dos noches.'] },
        ],
        next: { 0: 4, 1: 4 },
        model: 'Sí, eso es.',
      },
      {
        app: ['Sí, nos queda una habitación doble. ¿Para cuántas noches?', 'Sí, tenemos una individual. ¿Cuántas noches?'],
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
          { t: 'Perdón, ¿qué habitación?', alt: ['¿Qué habitación?', '¿Perdón? ¿Qué número?', '¿Qué número?', '¿Qué número, por favor?', '¿La habitación?', '¿Cuál es la habitación?', '¿Me lo puede repetir?', '¿Puede repetir?', 'Perdón, ¿puede repetir?', '¿Puede repetir, por favor?', '¿Perdón?'] },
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
          { t: 'Gracias. ¿Puedo pagar con tarjeta?', alt: ['Muchas gracias. ¿Puedo pagar con tarjeta?', 'Gracias. ¿Se puede pagar con tarjeta?', 'Vale, gracias. ¿Puedo pagar con tarjeta?', '¿Aceptan tarjeta?', 'Gracias. ¿Aceptan tarjeta?'] },
        ],
        model: 'Gracias. ¿Puedo pagar con tarjeta?',
      },
      {
        app: ['Sí, claro, sin problema. ¿Necesita algo más?', 'Claro que sí. ¿Algo más?'],
        task: { en: 'Say that is everything, and thank them.', he: 'אמרו שזה הכול, והודו.' },
        accept: [
          'es61:nada_mas',
          { t: 'No, gracias.', alt: ['No, eso es todo, gracias.', 'No, muchas gracias.', 'Nada más, gracias.', 'No, está bien. Gracias.', 'No, nada más. Muchas gracias.', 'Eso es todo, gracias.'] },
        ],
        model: 'No, nada más, gracias.',
      },
    ],
  },
];
