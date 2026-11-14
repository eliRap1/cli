// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
// Written as data/es-scenes.js explains: app lines heard (never shown) in everyday Brazilian Portuguese, with at
// most one or two words the learner has not met (a repair turn: said fast, or hiding a word); variant k of every
// turn belongs with variant k of the others (a price said fast is the same price said slowly next); a task in
// the interface language, never a sentence to translate; natural wordings in `accept` (the grader adds a por
// favor / obrigado at the edge, the learner's own name and places); a model answer built from what the unlock
// units teach. Staff and strangers drop você ("Pode subir", "Tá com febre?"), as Brazilians do; the learner
// says a senhora to an older stranger; friends say você and a gente.
// Models avoid obrigado / obrigada (the model is shown as it is, to men and women alike): thanks are in accept.

// Every head said before every core: "Com licença, " + "como eu chego na praia?". A core after a comma
// starts in lower case.
const lead = (heads, cores) => heads.flatMap((h) => cores.map((c) => (/,\s$/.test(h) ? h + c[0].toLowerCase() + c.slice(1) : h + c)));
// Thanks, as men and women say them, before a goodbye.
const THANKS = ['Obrigado! ', 'Obrigada! ', 'Muito obrigado! ', 'Muito obrigada! ', 'Valeu! '];
const BYE = ['Até logo!', 'Tchau!', 'Até mais!', 'Tchau, tchau!', 'Até logo, boa tarde!', 'Boa tarde!', 'Bom dia!'];
const goodbyes = (...heads) => [...lead(['', ...heads], BYE), ...lead(heads.length ? heads : [''], THANKS.map((x) => x.trim())), ...lead(['', ...heads], lead(THANKS, BYE))];

export default [
  {
    id: 'pt-lanchonete',
    unlock: ['pt04', 'pt06', 'pt09', 'pt10'],
    title: { en: 'At the snack bar', he: 'במזנון' },
    role: { en: 'You are at a lanchonete — a Brazilian snack bar — in Rio, ordering at the counter.', he: 'אתם בלנשונטה — מזנון ברזילאי — בריו, ומזמינים ליד הדלפק.' },
    turns: [
      {
        app: ['Boa tarde! O que você vai querer?', 'Oi, boa tarde! Pois não?'],
        task: { en: 'Order a coffee with milk — or an orange juice.', he: 'הזמינו קפה עם חלב — או מיץ תפוזים.' },
        accept: [
          'pt04:cafe_com_leite',
          {
            t: 'Eu queria um café com leite, por favor.',
            alt: lead(['', 'Boa tarde! ', 'Oi, boa tarde! ', 'Oi! ', 'Oi, tudo bem? '], ['Eu queria um café com leite, por favor.', 'Queria um café com leite, por favor.', 'Me vê um café com leite, por favor.',
              'Me dá um café com leite, por favor.', 'Vou querer um café com leite.', 'Eu vou querer um café com leite.', 'Pra mim, um café com leite.', 'Para mim, um café com leite.',
              'Quero um café com leite, por favor.', 'Eu quero um café com leite.', 'Um café com leite.', 'Eu queria um café com leite.', 'Queria um café com leite.',
              'Me vê um café com leite.', 'Eu queria um café.', 'Queria um café.', 'Um café com leite, por favor.', 'Um café com leite sem açúcar, por favor.',
              'Eu queria um café com leite sem açúcar.', 'Um café, por favor.', 'Um café.', 'Me vê um café, por favor.', 'Vou querer um café.', 'Quero um café.', 'Um cafezinho, por favor.']),
          },
          'pt10:eu_queria_um_cafe',
          'pt10:pra_mim_suco',
          {
            t: 'Um suco de laranja, por favor.',
            alt: lead(['', 'Boa tarde! ', 'Oi, boa tarde! ', 'Oi! ', 'Oi, tudo bem? '], ['Um suco de laranja, por favor.', 'Um suco de laranja.', 'Eu queria um suco de laranja, por favor.', 'Queria um suco de laranja.',
              'Me vê um suco de laranja, por favor.', 'Me vê um suco de laranja.','Me dá um suco de laranja.', 'Vou querer um suco de laranja.', 'Eu vou querer um suco de laranja.', 'Pra mim, um suco de laranja.',
              'Para mim, um suco de laranja.', 'Um suco de laranja sem açúcar, por favor.', 'Eu queria um suco de laranja sem açúcar.', 'Quero um suco de laranja.', 'Suco de laranja, por favor.']),
          },
        ],
        // the juice: there is none today, and the coffee is ordered after all
        next: { 0: 2, 1: 2, 2: 2, 3: 1, 4: 1 },
        model: 'Eu queria um café com leite, por favor.',
      },
      {
        app: ['Suco de laranja? Ih, não tem, desculpa. Quer um café?', 'Suco de laranja não tem, desculpa… Um café com leite, pode ser?'],
        task: { en: 'There is no orange juice today. Say OK, and order a coffee with milk instead.', he: 'אין היום מיץ תפוזים. אמרו בסדר, והזמינו במקום זה קפה עם חלב.' },
        accept: [
          {
            t: 'Tá bom. Um café com leite, por favor.',
            alt: [...lead(['', 'Tá bom. ', 'Tá. ', 'Tudo bem. ', 'Tá bom, ', 'Tudo bem, ', 'Então ', 'Sim, ', 'Pode ser. ', 'Claro! '], ['Um café com leite, por favor.', 'Um café com leite.',
              'Eu queria um café com leite, por favor.', 'Eu queria um café com leite.', 'Queria um café com leite.', 'Me vê um café com leite, por favor.', 'Me vê um café com leite.',
              'Vou querer um café com leite.', 'Quero um café com leite.', 'Um café com leite sem açúcar.', 'Um café, por favor.', 'Um café.', 'Café com leite, por favor.']),
              // (taking the coffee offered)
              'Pode ser.', 'Sim, pode ser.', 'Tá bom, pode ser.', 'Sim, por favor.', 'Quero, sim.', 'Um café com leite, então.', 'Então um café com leite.',
              'Ah, tá. Um café com leite, então.', 'Tá bom, pode ser um café com leite.'],
          },
          'pt04:cafe_com_leite',
          'pt10:eu_queria_um_cafe',
        ],
        model: 'Tá bom. Um café com leite, por favor.',
      },
      {
        app: ['Com ou sem açúcar?', 'O café, com açúcar ou sem?'],
        task: { en: 'Say how you take it: with sugar, or without.', he: 'אמרו איך אתם שותים אותו: עם סוכר או בלי.' },
        accept: [
          { t: 'Sem açúcar, por favor.', alt: ['Sem açúcar.', 'Sem.', 'Sem, por favor.', 'Sem açúcar, obrigado.', 'Sem açúcar, obrigada.', 'Sem, obrigado.', 'Sem, obrigada.', 'Pra mim, sem açúcar.', 'Para mim, sem açúcar.', 'Sem açúcar, tá?', 'Sem açúcar, tá bom?'] },
          'pt04:sem_acucar',
          { t: 'Com açúcar, por favor.', alt: ['Com açúcar.', 'Com.', 'Com, por favor.', 'Com um pouco de açúcar.', 'Com um pouquinho de açúcar.', 'Com açúcar, obrigado.', 'Com açúcar, obrigada.', 'Pra mim, com açúcar.', 'Com um pouco, por favor.'] },
        ],
        model: 'Sem açúcar, por favor.',
      },
      {
        app: ['Tá. Mais alguma coisa?', 'Beleza. Mais alguma coisa?'],
        task: { en: 'Ask for a cheese bread too — or say that is all.', he: 'בקשו גם לחמניית גבינה — או אמרו שזה הכול.' },
        accept: [
          'pt10:me_ve_pao_de_queijo',
          {
            t: 'E um pão de queijo, por favor.',
            alt: lead(['', 'Sim, ', 'Sim! ', 'E '], ['Um pão de queijo, por favor.', 'Um pão de queijo.', 'Me vê um pão de queijo também.', 'Me vê um pão de queijo, por favor.',
              'Eu queria um pão de queijo.', 'Queria um pão de queijo, por favor.', 'Vou querer um pão de queijo.', 'Um pão de queijo também.', 'Dois pães de queijo, por favor.',
              'Me dá um pão de queijo.', 'Tem pão de queijo?', 'Quero um pão de queijo.']),
          },
          'pt10:so_isso',
          'pt10:so_isso_f',
          { t: 'Só isso.', alt: ['É só isso.', 'Não, só isso.', 'Não, é só isso.', 'Não, obrigado.', 'Não, obrigada.', 'Não, obrigado, só isso.', 'Não, obrigada, só isso.', 'Só isso, por favor.', 'Não, só isso, obrigado.', 'Não, só isso, obrigada.', 'Só.', 'Não.', 'Não, mais nada.', 'Mais nada.', 'Nada, obrigado.', 'Nada, obrigada.'] },
        ],
        // that is all: straight to the price
        next: { 2: 5, 3: 5, 4: 5 },
        model: 'Me vê um pão de queijo, por favor.',
      },
      {
        app: ['Um pão de queijo… É só isso?', 'E um pão de queijo, beleza. Só isso?'],
        task: { en: 'Say yes, that is all.', he: 'אמרו שכן, זה הכול.' },
        accept: [
          'pt10:so_isso',
          'pt10:so_isso_f',
          { t: 'Sim, só isso.', alt: ['É só isso.', 'Só isso.', 'Sim, só isso, obrigado.', 'Sim, só isso, obrigada.', 'Sim, é só isso.', 'É, só isso.', 'Isso, obrigado.', 'Isso, obrigada.', 'Sim, obrigado.', 'Sim, obrigada.', 'Só isso, por favor.', 'Isso.', 'Sim.', 'É isso.', 'Isso, só isso.', 'Sim, mais nada.'] },
        ],
        model: 'Sim, só isso.',
      },
      {
        app: ['Qual é o seu nome, pra eu chamar?', 'E o nome, pra chamar?'],
        task: { en: 'They ask your name, to call you when the order is ready. Tell them.', he: 'שואלים איך קוראים לכם, כדי לקרוא לכם כשההזמנה מוכנה. אמרו להם.' },
        accept: [
          { slot: 'name', t: 'Meu nome é Dani.', alt: ['Dani.', 'É Dani.', 'Me chamo Dani.', 'Eu me chamo Dani.', 'Eu sou o Dani.', 'Eu sou a Dani.', 'Sou o Dani.', 'Sou a Dani.', 'É o Dani.', 'É a Dani.'] },
          'pt02:meu_nome',
          'pt02:eu_sou',
        ],
        model: 'Meu nome é Dani.',
      },
      {
        // said fast, as at a busy counter
        app: ['São nove reais, por favor.', 'Fica oito reais, tá?'],
        task: { en: 'That went by fast. Ask them to say the price again.', he: 'זה עבר מהר. בקשו שיגידו שוב את המחיר.' },
        repair: true,
        accept: [
          'pt09:pode_repetir',
          'pt09:como',
          { t: 'Como? Quanto é?', alt: ['Desculpa, quanto é?', 'Quanto?', 'Como? Quanto custa?', 'Desculpa, quanto custa?', 'Quanto é?', 'Como é?', 'Desculpa, pode repetir?', 'Desculpa, não entendi.', 'Desculpa, como?', 'Oi? Quanto é?', 'Quanto é, por favor?', 'Desculpa, quanto?', 'Não entendi. Quanto é?', 'Pode repetir, por favor? Quanto é?'] },
          'pt06:quanto_custa',
        ],
        model: 'Como? Quanto é?',
      },
      {
        app: ['Nove reais.', 'Oito reais.'],
        task: { en: 'Pay, and say goodbye.', he: 'שלמו, ואמרו להתראות.' },
        accept: [
          { t: 'Tá aqui. Até logo!', alt: [...goodbyes('Tá aqui. ', 'Aqui. ', 'Tá aqui, ', 'Aqui, ó. ', 'Aqui está. '), 'Tá aqui.', 'Aqui.', 'Aqui, ó.', 'Aqui está.', 'Tá aqui, obrigado.', 'Tá aqui, obrigada.'] },
          'pt10:ate_logo',
          'pt01:tchau',
          'pt01:obrigado',
          'pt01:obrigada',
        ],
        model: 'Tá aqui. Até logo!',
      },
    ],
  },
  {
    id: 'pt-caminho',
    unlock: ['pt08', 'pt09', 'pt14', 'pt21', 'pt23'],
    title: { en: 'Asking the way', he: 'לשאול איך מגיעים' },
    role: { en: 'You are in Salvador and stop an older woman in the street. Speak to her formally (a senhora).', he: 'אתם בסלבדור ועוצרים ברחוב אישה מבוגרת. פנו אליה בנימוס (a senhora).' },
    turns: [
      {
        app: ['Pois não?', 'Oi, tudo bem? Precisa de alguma coisa?'],
        task: { en: 'Say excuse me, and ask her whether she can help you.', he: 'אמרו סליחה, ושאלו אם היא יכולה לעזור לכם.' },
        accept: [
          'pt14:a_senhora_pode',
          {
            t: 'Com licença, a senhora pode me ajudar?',
            alt: [...lead(['', 'Com licença, ', 'Licença, ', 'Desculpa, ', 'Desculpe, ', 'Oi, ', 'Bom dia! ', 'Boa tarde! ', 'Bom dia, ', 'Boa tarde, ', 'Bom dia! Com licença, ',
              'Boa tarde! Com licença, '], ['A senhora pode me ajudar?', 'A senhora pode me ajudar, por favor?', 'Pode me ajudar?', 'Pode me ajudar, por favor?', 'A senhora me ajuda?',
              'Preciso de ajuda.', 'Eu preciso de ajuda.', 'Posso perguntar uma coisa?']),
              'Com licença, senhora, pode me ajudar?', 'Bom dia, senhora. Pode me ajudar?'],
          },
          // (not pt09:pode_me_ajudar: it takes "Você pode me ajudar?", and the role asks for a senhora)
          'pt10:com_licenca',
          'pt14:preciso_de_ajuda',
        ],
        model: 'Com licença, a senhora pode me ajudar?',
      },
      {
        app: ['Claro! O que foi?', 'Posso, sim. Pode falar.'],
        task: { en: 'Ask how to get to the beach — or to the city centre.', he: 'שאלו איך מגיעים לחוף — או למרכז העיר.' },
        accept: [
          'pt23:como_chego_na_praia',
          {
            t: 'Como eu chego na praia?',
            alt: lead(['', 'A praia. ', 'É a praia. '], ['Como eu chego na praia?', 'Como chego na praia?', 'Como eu chego à praia?', 'Como eu faço pra chegar na praia?', 'Como faço pra chegar na praia?',
              'Onde fica a praia?', 'Onde é a praia?', 'A praia fica perto?', 'A praia é longe?', 'A praia, por favor?', 'Eu vou pra praia. Fica perto?', 'Estou procurando a praia.', 'Tô procurando a praia.',
              'Como eu faço pra ir pra praia?', 'Como faço pra ir pra praia?', 'Como eu vou pra praia?', 'A praia é perto daqui?', 'A praia é longe daqui?', 'A praia fica longe?']),
          },
          {
            t: 'Como eu chego no centro?',
            alt: lead(['', 'O centro. '], ['Como chego no centro?', 'Como eu chego ao centro?', 'Como eu faço pra chegar no centro?', 'Como faço pra chegar no centro?', 'Onde fica o centro?', 'Onde é o centro?',
              'O centro fica perto?', 'O centro é longe?', 'O centro, por favor?', 'Eu vou pro centro.', 'Estou procurando o centro.', 'Tô procurando o centro.', 'Como eu chego no centro da cidade?',
              'Como chego ao centro?', 'Como faço para chegar ao centro?', 'Como eu faço pra ir pro centro?', 'Como eu vou pro centro?', 'O centro é perto daqui?', 'O centro é longe daqui?',
              'O centro fica longe?']),
          },
        ],
        // the centre: too far on foot, a bus
        next: { 2: 5 },
        model: 'Como eu chego na praia?',
      },
      {
        app: ['A praia? Não é longe, não.', 'Pra praia? É perto, sim.'],
        task: { en: 'Ask whether you can walk there.', he: 'שאלו אם אפשר ללכת לשם ברגל.' },
        accept: [
          'pt21:da_pra_ir_a_pe',
          { t: 'Dá pra ir a pé?', alt: lead(['', 'Então ', 'Que bom! ', 'É perto? '], ['Dá pra ir a pé?', 'Dá pra ir andando?', 'Posso ir a pé?', 'Eu posso ir a pé?', 'Dá pra ir a pé até lá?', 'Dá pra ir lá a pé?', 'A pé, dá?', 'Vou a pé?', 'Dá para ir a pé?', 'Posso ir andando?']) },
        ],
        model: 'Dá pra ir a pé?',
      },
      {
        // fast, with a word the learner has not met (avenida)
        app: ['Dá, sim! Segue reto, vira à direita na segunda rua, atravessa a avenida e pronto.', 'Dá, dá! Vai reto, vira na segunda à direita, depois atravessa a avenida e chegou.'],
        task: { en: 'Too fast for you. Ask her to say it again, more slowly.', he: 'מהר מדי בשבילכם. בקשו שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          'pt09:pode_falar_mais_devagar',
          {
            t: 'Desculpa, a senhora pode repetir mais devagar?',
            alt: lead(['', 'Desculpa, ', 'Desculpe, ', 'Como? ', 'Nossa! '], ['A senhora pode repetir mais devagar?', 'A senhora pode repetir, por favor?', 'A senhora pode repetir?', 'A senhora pode falar mais devagar?',
              'Pode repetir mais devagar?', 'Pode repetir mais devagar, por favor?', 'Mais devagar, por favor.', 'Fala mais devagar, por favor.', 'Fale mais devagar, por favor.', 'Não entendi.', 'Não entendi. Pode repetir?',
              'Mais uma vez, por favor.', 'Mais uma vez, mais devagar.', 'Mais devagar.', 'Não entendi. A senhora pode repetir?', 'Não entendi. A senhora pode repetir mais devagar?']),
          },
          'pt09:pode_repetir',
        ],
        model: 'Desculpa, a senhora pode repetir mais devagar?',
      },
      {
        app: ['Segue reto. Na segunda rua, vira à direita. Depois atravessa a avenida.', 'Vai reto. Na segunda rua, vira à direita, e depois atravessa a avenida.'],
        task: { en: 'Say the directions back, to check you have them right.', he: 'חזרו על ההוראות, כדי לוודא שהבנתם נכון.' },
        accept: [
          {
            t: 'Reto, e na segunda rua à direita?',
            alt: lead(['', 'Tá. ', 'Tá bom. ', 'Entendi. ', 'Então '], ['Reto, e na segunda rua à direita?', 'Reto e na segunda à direita?', 'Segue reto e vira na segunda à direita?', 'Segue reto e vira à direita na segunda rua?',
              'Vou reto e viro à direita na segunda rua?', 'Vou reto e viro na segunda à direita?', 'Reto e depois à direita?', 'Na segunda rua à direita?', 'Na segunda à direita?', 'A segunda rua à direita?',
              'Segunda rua à direita?', 'Reto e à direita?', 'Em frente e na segunda rua à direita?', 'Reto, segunda rua, à direita?', 'Reto, e na segunda rua, à direita.', 'Reto e na segunda à direita.',
              'Reto, na segunda rua à direita, e depois atravesso a avenida?', 'Reto, segunda rua à direita, e atravesso a avenida?', 'Segue reto, vira na segunda à direita e atravessa a avenida?',
              'Reto, à direita na segunda rua, e atravesso a avenida?', 'Na segunda à direita, e depois a avenida?',
              // (her own words, said back)
              'Segue reto, na segunda rua vira à direita, depois atravessa a avenida?', 'Segue reto, na segunda rua vira à direita e atravessa a avenida?',
              'Segue reto e na segunda rua vira à direita?', 'Vou reto, na segunda rua viro à direita e atravesso a avenida?', 'Vou reto, viro à direita na segunda rua e atravesso a avenida?',
              'Sigo reto e viro à direita na segunda rua?', 'Reto, segunda rua à direita e depois a avenida?', 'Reto, segunda à direita e atravesso a avenida?',
              'Em frente, segunda rua à direita, e atravesso a avenida?', 'Segunda à direita?']),
          },
          'pt23:vira_a_direita',
        ],
        // the beach's way is clear: on to the goodbye (the centre's two turns come first in the list)
        next: { 0: 7, 1: 7 },
        model: 'Reto, e na segunda rua à direita?',
      },
      {
        app: ['O centro? É longe. Pega o ônibus.', 'Pro centro? É longe daqui. Pega o ônibus.'],
        task: { en: 'Ask which bus goes to the centre.', he: 'שאלו איזה אוטובוס נוסע למרכז.' },
        accept: [
          'pt23:qual_onibus_vai_pro_centro',
          { t: 'Qual ônibus vai pro centro?', alt: lead(['', 'Tá. ', 'Tá bom. ', 'E ', 'Então '], ['Qual ônibus vai pro centro?', 'Que ônibus vai pro centro?', 'Qual ônibus?', 'Que ônibus?', 'Qual é o ônibus?', 'Qual é o ônibus pro centro?', 'Qual ônibus eu pego?', 'Que ônibus eu pego?', 'Onde eu pego o ônibus?', 'Qual ônibus vai para o centro?']) },
        ],
        model: 'Qual ônibus vai pro centro?',
      },
      {
        app: ['O vinte e um. O ponto é ali na esquina.', 'Pega o vinte e um, ali na esquina.'],
        task: { en: 'Say the number back, to check.', he: 'חזרו על המספר, כדי לוודא.' },
        accept: [
          { t: 'O vinte e um?', alt: lead(['', 'Tá. ', 'Tá bom. ', 'Entendi. '], ['O vinte e um?', 'Vinte e um?', 'O vinte e um, ali na esquina?', 'O vinte e um, na esquina?', 'Vinte e um, na esquina?', 'O vinte e um. Na esquina.', 'O ônibus vinte e um?', 'O 21?', '21?']) },
        ],
        model: 'O vinte e um?',
      },
      {
        app: ['Isso! Não tem como errar.', 'Isso aí. Boa sorte!'],
        task: { en: 'Say you have it now, and say goodbye.', he: 'אמרו שעכשיו הבנתם, ואמרו להתראות.' },
        accept: [
          { t: 'Entendi! Até logo!', alt: [...goodbyes('Entendi! ', 'Ah, entendi! ', 'Tá bom! ', 'Entendi, ', 'Que bom! '), 'Entendi!', 'Ah, entendi!', 'Entendi, obrigado!', 'Entendi, obrigada!'] },
          'pt10:ate_logo',
          'pt01:obrigado',
          'pt01:obrigada',
          'pt01:tchau',
        ],
        model: 'Entendi! Até logo!',
      },
    ],
  },
  {
    id: 'pt-feira',
    unlock: ['pt09', 'pt11', 'pt17', 'pt21', 'pt22'],
    title: { en: 'At the street market', he: 'בשוק' },
    role: { en: 'It is Saturday morning at the feira, the street market, in Belo Horizonte. You are at a fruit and vegetable stall.', he: 'שבת בבוקר בשוק הפתוח (feira) של בלו אוריזונטה. אתם ליד דוכן פירות וירקות.' },
    turns: [
      {
        app: ['Bom dia! O que vai ser hoje?', 'Opa, bom dia! O que vai ser?'],
        task: { en: 'Ask how much the tomatoes are a kilo.', he: 'שאלו כמה עולה קילו עגבניות.' },
        accept: [
          'pt22:quanto_e_o_quilo',
          {
            t: 'Quanto é o quilo do tomate?',
            alt: lead(['', 'Bom dia! ', 'Oi, bom dia! ', 'Bom dia, '], ['Quanto é o quilo do tomate?', 'Quanto tá o quilo do tomate?', 'Quanto custa o quilo do tomate?', 'Quanto tá o tomate?', 'Quanto é o tomate?',
              'Quanto custa o tomate?', 'O tomate, quanto é o quilo?', 'O tomate é quanto o quilo?', 'O tomate tá quanto?', 'Quanto tá o quilo?', 'Quanto é o quilo?', 'Quanto é o quilo de tomate?',
              'Quanto custa um quilo de tomate?', 'Quanto é um quilo de tomate?', 'Quanto tá o tomate hoje?', 'Quanto é o quilo do tomate, por favor?']),
          },
        ],
        model: 'Quanto é o quilo do tomate?',
      },
      {
        app: ['Tá oito reais o quilo.', 'O tomate? Tá doze o quilo.'],
        task: { en: 'That is too much. Say it is too expensive, and ask whether there is anything cheaper.', he: 'זה יותר מדי. אמרו שזה יקר מדי, ושאלו אם יש משהו זול יותר.' },
        accept: [
          {
            t: 'Tá muito caro! Tem mais barato?',
            alt: lead(['', 'Nossa! ', 'Oito? ', 'Doze? ', 'Nossa, '], ['Tá muito caro! Tem mais barato?', 'Muito caro! Tem mais barato?', 'Tá caro demais! Tem mais barato?', 'Está muito caro! Tem mais barato?',
              'Tá muito caro! Tem algum mais barato?', 'Tá muito caro. Tem alguma coisa mais barata?', 'É muito caro! Tem mais barato?', 'Tá caro! Tem mais barato?', 'Que caro! Tem mais barato?',
              'Tá muito caro. Não tem mais barato?', 'Muito caro. Não tem mais barato?', 'Tá caro demais. Não tem mais barato?', 'Que caro! Não tem mais barato?']),
          },
          'pt22:tem_mais_barato',
          'pt22:ta_muito_caro',
        ],
        model: 'Tá muito caro! Tem mais barato?',
      },
      {
        app: ['Mais barato não tem. Mas pra você, faço seis.', 'Mais barato não tem… Mas pra você, faço dez.'],
        // (two kilos and no other number: the total said later is for two)
        task: { en: 'Accept, and ask for two kilos.', he: 'הסכימו, ובקשו שני קילו.' },
        accept: [
          {
            t: 'Pode ser. Dois quilos, por favor.',
            alt: lead(['', 'Pode ser. ', 'Tá bom. ', 'Beleza. ', 'Então ', 'Fechado! ', 'Pode ser, ', 'Tá bom, ', 'Beleza, ', 'Ótimo! '], ['Dois quilos, por favor.', 'Me vê dois quilos, por favor.',
              'Me vê dois quilos.', 'Me dá dois quilos.', 'Vou levar dois quilos.', 'Vou querer dois quilos.', 'Dois quilos.', 'Me vê dois quilos de tomate.', 'Dois quilos de tomate.',
              'Dois quilos de tomate, por favor.', 'Dois quilos de tomates, por favor.', 'Eu queria dois quilos.', 'Vou levar dois.', 'Dois, por favor.']),
          },
          'pt22:vou_levar_dois',
        ],
        model: 'Pode ser. Dois quilos, por favor.',
      },
      {
        app: ['Mais alguma coisa?', 'Beleza. E o que mais?'],
        task: { en: 'Ask for half a dozen eggs — or say that is all, and ask how much it all comes to.', he: 'בקשו חצי תריסר ביצים — או אמרו שזה הכול, ושאלו כמה זה יוצא בסך הכול.' },
        accept: [
          'pt22:meia_duzia_de_ovos',
          {
            t: 'E meia dúzia de ovos, por favor.',
            alt: lead(['', 'Sim, ', 'E ', 'Sim! '], ['Meia dúzia de ovos, por favor.', 'Meia dúzia de ovos.', 'Me vê meia dúzia de ovos.', 'Me dá meia dúzia de ovos.', 'Vou levar meia dúzia de ovos.',
              'Vou querer meia dúzia de ovos.', 'Seis ovos, por favor.', 'Seis ovos.', 'Tem ovos?', 'Tem ovo?', 'Vocês têm ovos?', 'Eu queria meia dúzia de ovos.', 'Meia dúzia de ovos também.']),
          },
          {
            t: 'Só isso. Quanto fica tudo?',
            alt: lead(['', 'Não, ', 'É ', 'Não. '], ['Só isso. Quanto fica tudo?', 'Só isso. Quanto deu?', 'Só isso. Quanto é tudo?', 'Só isso, obrigado. Quanto fica?', 'Só isso, obrigada. Quanto fica?',
              'Só isso. Quanto fica?', 'Só isso, obrigado. Quanto fica tudo?', 'Só isso, obrigada. Quanto fica tudo?', 'Mais nada. Quanto fica tudo?', 'Quanto fica tudo?', 'Quanto deu?', 'Quanto deu tudo?',
              'Quanto é tudo?', 'Quanto fica?', 'Só isso. Quanto é?', 'Só isso. Quanto custa?']),
          },
          'pt22:quanto_fica_tudo',
        ],
        // that is all: the price
        next: { 2: 5, 3: 5 },
        model: 'Meia dúzia de ovos, por favor.',
      },
      {
        app: ['Ovos? Ih, hoje não tem mais.', 'Ovo hoje não tem mais, desculpa. Só na quarta.'],
        task: { en: 'No eggs today. Say what a pity, and ask how much it all comes to.', he: 'אין היום ביצים. אמרו שחבל, ושאלו כמה זה יוצא בסך הכול.' },
        accept: [
          {
            t: 'Que pena! Quanto fica tudo?',
            alt: lead(['', 'Que pena! ', 'Ah, que pena! ', 'Que pena. ', 'Tudo bem. ', 'Tá bom. ', 'Então tá. ', 'Não tem problema. ', 'Sem problema. ', 'Então '], ['Quanto fica tudo?', 'Quanto deu?',
              'Quanto deu tudo?', 'Quanto é tudo?', 'Quanto fica?', 'Quanto é?', 'Quanto custa tudo?', 'Quanto fica, então?']),
          },
          'pt22:quanto_fica_tudo',
        ],
        model: 'Que pena! Quanto fica tudo?',
      },
      {
        // the price said fast, as at a busy stall
        app: ['Deu doze reais.', 'Fica vinte reais, tá?'],
        task: { en: 'That went by fast. Ask him to say it again.', he: 'זה עבר מהר. בקשו שיגיד את זה שוב.' },
        repair: true,
        accept: [
          'pt09:pode_repetir',
          'pt09:como',
          { t: 'Como? Quanto deu?', alt: ['Desculpa, quanto deu?', 'Desculpa, quanto?', 'Quanto?', 'Quanto deu?', 'Como? Quanto?', 'Como? Quanto fica?', 'Desculpa, quanto fica?', 'Quanto fica?', 'Desculpa, não entendi.', 'Desculpa, pode repetir?', 'Oi? Quanto?', 'Como é?', 'Quanto é?', 'Como? Quanto é?', 'Mais devagar, por favor.', 'Não entendi. Quanto deu?'] },
          'pt22:quanto_fica_tudo',
        ],
        model: 'Como? Quanto deu?',
      },
      {
        app: ['Doze reais.', 'Vinte reais.'],
        task: { en: 'Ask whether you can pay by card.', he: 'שאלו אם אפשר לשלם בכרטיס.' },
        accept: [
          'pt21:posso_pagar_com_cartao',
          {
            t: 'Posso pagar com cartão?',
            alt: lead(['', 'Tá bom. ', 'Tá. ', 'Beleza. ', 'Então tá. ', 'Tá bom, '], ['Posso pagar com cartão?', 'Posso pagar no cartão?', 'Dá pra pagar com cartão?', 'Dá pra pagar no cartão?', 'Pode ser no cartão?',
              'Aceita cartão?', 'Vocês aceitam cartão?', 'Pode pagar com cartão?', 'Cartão, pode?', 'Com cartão, dá?', 'Eu posso pagar com cartão?']),
          },
        ],
        model: 'Posso pagar com cartão?',
      },
      {
        // one run hears a yes, the other a no: cash only today
        app: ['Pode, sim. Pode passar aqui.', 'Ih, cartão hoje não dá, desculpa. Só dinheiro.'],
        task: { en: 'Pay as they say — by card or in cash — and say goodbye.', he: 'שלמו כמו שאומרים לכם — בכרטיס או במזומן — ואמרו להתראות.' },
        accept: [
          { t: 'Tá bom. Até logo!', alt: [...goodbyes('Tá bom. ', 'Tá aqui. ', 'Beleza. ', 'Aqui. ', 'Tá bom, ', 'Tá aqui, ', 'Não tem problema. ', 'Sem problema. '), 'Tá bom.', 'Tá aqui.', 'Beleza!', 'Beleza, tchau!', 'Tá aqui, ó.'] },
          'pt10:ate_logo',
          'pt01:tchau',
          'pt17:beleza',
          'pt01:obrigado',
          'pt01:obrigada',
        ],
        model: 'Tá bom. Até logo!',
      },
    ],
  },
  {
    id: 'pt-onibus',
    unlock: ['pt09', 'pt21', 'pt23'],
    title: { en: 'On the bus', he: 'באוטובוס' },
    role: { en: 'You are at a bus stop in Recife. A bus pulls up, and you speak to the driver — then to the fare collector inside.', he: 'אתם בתחנת אוטובוס ברסיפה. אוטובוס עוצר, ואתם מדברים עם הנהג — ואחר כך עם הכרטיסן שבפנים.' },
    turns: [
      {
        app: ['Bom dia! Pode subir.', 'Bom dia! Sobe aí.'],
        task: { en: 'Ask whether this bus goes to the city centre — or to the beach.', he: 'שאלו אם האוטובוס הזה נוסע למרכז העיר — או לחוף.' },
        accept: [
          {
            t: 'Vai pro centro?',
            alt: lead(['', 'Bom dia! ', 'Oi, bom dia! ', 'Com licença, ', 'Desculpa, ', 'Bom dia, '], ['Vai pro centro?', 'Esse ônibus vai pro centro?', 'Esse vai pro centro?', 'O senhor vai pro centro?',
              'Vai para o centro?', 'Esse ônibus vai para o centro?', 'Vai ao centro?', 'Passa no centro?', 'Esse passa no centro?', 'Esse ônibus passa no centro?', 'Centro?', 'Pro centro?', 'É pro centro?', 'O ônibus vai pro centro?',
              'Você vai pro centro?']),
          },
          {
            t: 'Vai pra praia?',
            alt: lead(['', 'Bom dia! ', 'Oi, bom dia! ', 'Com licença, ', 'Desculpa, ', 'Bom dia, '], ['Vai pra praia?', 'Esse ônibus vai pra praia?', 'Esse vai pra praia?', 'O senhor vai pra praia?',
              'Vai para a praia?', 'Esse ônibus vai para a praia?', 'Vai à praia?', 'Passa na praia?', 'Esse ônibus passa na praia?', 'Esse passa na praia?', 'Praia?', 'Pra praia?', 'É pra praia?', 'O ônibus vai pra praia?', 'Você vai pra praia?']),
          },
        ],
        // the beach: not this bus, but on to the centre all the same
        next: { 1: 2 },
        model: 'Vai pro centro?',
      },
      {
        app: ['Vai, sim. Pode subir.', 'Vou, sim. Sobe aí.'],
        task: { en: 'Get on, and ask the fare collector how much the fare is.', he: 'עלו, ושאלו את הכרטיסן כמה עולה הנסיעה.' },
        accept: [
          'pt23:quanto_e_a_passagem',
          { t: 'Quanto é a passagem?', alt: lead(['', 'Bom dia! ', 'Oi, bom dia! ', 'Obrigado! ', 'Obrigada! ', 'Bom dia, ', 'Com licença, '], ['Quanto é a passagem?', 'Quanto custa a passagem?', 'Quanto tá a passagem?', 'A passagem é quanto?', 'A passagem custa quanto?', 'Quanto é?', 'Quanto custa?', 'Quanto é a passagem, por favor?']) },
          'pt06:quanto_custa',
        ],
        next: { 0: 3, 1: 3, 2: 3 },
        model: 'Quanto é a passagem?',
      },
      {
        app: ['Pra praia, não. Esse vai pro centro. Lá você pega o vinte e dois.', 'Não, esse não vai pra praia. Desce no centro e pega o vinte e dois.'],
        task: { en: 'Say OK — you will take this one to the centre — then get on and ask how much the fare is.', he: 'אמרו בסדר — תיסעו באוטובוס הזה למרכז — ואז עלו ושאלו כמה עולה הנסיעה.' },
        accept: [
          {
            t: 'Tá bom. Quanto é a passagem?',
            alt: lead(['', 'Tá bom. ', 'Tá. ', 'Entendi. ', 'Beleza. ', 'Então tá. ', 'Tá bom, ', 'Tudo bem. ', 'Ah, tá. '], ['Quanto é a passagem?', 'Quanto custa a passagem?', 'Quanto tá a passagem?',
              'A passagem é quanto?', 'A passagem custa quanto?', 'Quanto é?', 'Quanto custa?', 'Vou pro centro. Quanto é a passagem?', 'Então vou pro centro. Quanto é?']),
          },
          'pt23:quanto_e_a_passagem',
        ],
        model: 'Tá bom. Quanto é a passagem?',
      },
      {
        // said fast, as a fare collector says it fifty times a day
        app: ['Quatro e quarenta.', 'É quatro e quarenta, tá?'],
        task: { en: 'That went by fast. Ask him to say it again.', he: 'זה עבר מהר. בקשו שיגיד את זה שוב.' },
        repair: true,
        accept: [
          'pt09:pode_repetir',
          'pt09:como',
          { t: 'Como? Quanto é?', alt: ['Desculpa, quanto é?', 'Quanto?', 'Quanto é?', 'Como? Quanto?', 'Desculpa, quanto?', 'Desculpa, não entendi.', 'Desculpa, pode repetir?', 'Oi? Quanto?', 'Como é?', 'Quanto custa?', 'Como? Quanto custa?', 'Mais devagar, por favor.', 'Não entendi. Quanto é?'] },
          'pt23:quanto_e_a_passagem',
        ],
        model: 'Como? Quanto é?',
      },
      {
        app: ['Quatro e quarenta.', 'Quatro reais e quarenta.'],
        task: { en: 'Hand him a five-real note — or ask whether you can pay by card.', he: 'תנו לו שטר של חמישה ריאל — או שאלו אם אפשר לשלם בכרטיס.' },
        accept: [
          {
            // (five, and no other note: the change said next is from five)
            t: 'Tá aqui, cinco reais.',
            alt: ['Tá aqui. Cinco reais.', 'Aqui, cinco reais.', 'Cinco reais.', 'Aqui, ó: cinco reais.', 'Tá aqui.', 'Aqui.', 'Aqui, ó.', 'Tá bom. Tá aqui.', 'Tá bom, cinco reais.', 'Tá aqui, cinco.', 'Cinco, tá aqui.',
              'Tá aqui, ó.', 'Eu tenho cinco reais.', 'Tenho cinco reais.', 'Só tenho cinco reais.', 'Cinco.', 'Aqui está.', 'Aqui está, cinco reais.', 'Cinco reais, tá aqui.'],
          },
          'pt21:posso_pagar_com_cartao',
          { t: 'Posso pagar com cartão?', alt: lead(['', 'Tá bom. ', 'Tá. '], ['Posso pagar no cartão?', 'Dá pra pagar com cartão?', 'Dá pra pagar no cartão?', 'Aceita cartão?', 'Pode ser no cartão?', 'Pode pagar com cartão?', 'Cartão, pode?', 'Com cartão, dá?']) },
        ],
        // a card: tapped on the reader
        next: { 1: 6, 2: 6 },
        model: 'Tá aqui, cinco reais.',
      },
      {
        app: ['Tá. Sessenta centavos de troco.', 'Seu troco: sessenta centavos.'],
        task: { en: 'Ask him whether the centre is far.', he: 'שאלו אותו אם המרכז רחוק.' },
        accept: [
          {
            t: 'O centro é longe?',
            alt: lead(['', 'Tá. ', 'Tá bom. ', 'Obrigado. ', 'Obrigada. ', 'Valeu. ', 'Beleza. '], ['O centro é longe?', 'O centro fica longe?', 'É longe?', 'Fica longe?', 'É longe daqui?', 'Fica longe daqui?',
              'O centro é longe daqui?', 'O centro fica longe daqui?', 'É longe o centro?', 'O centro é perto?', 'É perto?', 'Fica perto?']),
          },
          'pt23:e_longe_daqui',
        ],
        next: { 0: 7, 1: 7 },
        model: 'O centro é longe?',
      },
      {
        app: ['Pode, sim. Encosta o cartão aqui.', 'Pode. É só encostar o cartão aqui.'],
        task: { en: 'Pay by card, and ask him whether the centre is far.', he: 'שלמו בכרטיס, ושאלו אותו אם המרכז רחוק.' },
        accept: [
          {
            t: 'O centro é longe?',
            alt: lead(['', 'Tá. ', 'Tá bom. ', 'Obrigado. ', 'Obrigada. ', 'Valeu. ', 'Beleza. ', 'Pronto. '], ['O centro é longe?', 'O centro fica longe?', 'É longe?', 'Fica longe?', 'É longe daqui?', 'Fica longe daqui?',
              'O centro é longe daqui?', 'O centro fica longe daqui?', 'É longe o centro?', 'O centro é perto?', 'É perto?', 'Fica perto?']),
          },
          'pt23:e_longe_daqui',
        ],
        model: 'O centro é longe?',
      },
      {
        // later: the stop comes, and the aisle is full
        // (the first line answers "É longe?" and "É perto?" alike)
        app: ['Longe, não: é perto. … Ó, centro! Desce no próximo ponto.', 'É pertinho. … Pronto, o centro é no próximo ponto, tá?'],
        task: { en: 'Your stop is next, and people are in the way. Say excuse me — you are getting off.', he: 'התחנה שלכם הבאה, ויש אנשים בדרך. אמרו סליחה — אתם יורדים.' },
        accept: [
          'pt23:com_licenca_vou_descer',
          { t: 'Com licença, vou descer.', alt: ['Licença, vou descer.', 'Com licença, eu vou descer.', 'Licença, eu vou descer.', 'Com licença! Vou descer.', 'Com licença, por favor. Vou descer.', 'Licença, licença, vou descer!', 'Com licença, vou descer aqui.', 'Desculpa, vou descer.', 'Com licença, eu desço aqui.', 'Com licença.', 'Licença.', 'Com licença, por favor.',
            'Licença, por favor, vou descer.', 'Com licença, por favor, vou descer.', 'Com licença, eu vou descer aqui.', 'Com licença, eu desço no próximo.', 'Com licença, vou descer no próximo.',
            'Com licença, desculpa, vou descer.', 'Vou descer.', 'Licença, licença!'] },
          'pt10:com_licenca',
        ],
        model: 'Com licença, vou descer.',
      },
    ],
  },
  {
    id: 'pt-farmacia',
    unlock: ['pt09', 'pt20', 'pt24'],
    title: { en: 'At the pharmacy', he: 'בבית המרקחת' },
    role: { en: 'You are in a pharmacy in Florianópolis and you do not feel well.', he: 'אתם בבית מרקחת בפלוריאנופוליס ולא מרגישים טוב.' },
    turns: [
      {
        app: ['Boa tarde! Pois não?', 'Oi, boa tarde! Posso ajudar?'],
        task: { en: 'Say you have a headache — or a sore throat — and ask whether they have anything for it.', he: 'אמרו שכואב לכם הראש — או הגרון — ושאלו אם יש להם משהו נגד זה.' },
        accept: [
          'pt24:tem_alguma_coisa_pra_dor',
          {
            t: 'Estou com dor de cabeça. Tem alguma coisa pra isso?',
            alt: lead(['', 'Boa tarde! ', 'Oi, boa tarde! '], lead(['Estou com dor de cabeça. ', 'Tô com dor de cabeça. ', 'Eu estou com dor de cabeça. ', 'Tenho dor de cabeça. ', 'Estou com dor de garganta. ',
              'Tô com dor de garganta. ', 'Eu estou com dor de garganta. ', 'Tenho dor de garganta. '], ['Tem alguma coisa pra isso?', 'Tem alguma coisa?', 'Você tem alguma coisa?', 'Tem algum remédio?',
              'Tem alguma coisa pra dor de cabeça?', 'Tem alguma coisa pra dor de garganta?', 'Vocês têm alguma coisa?', 'O que eu tomo?', 'Preciso de ajuda.', 'Tem alguma coisa para isso?',
              'Você tem alguma coisa pra isso?', 'Vocês têm alguma coisa pra isso?'])),
          },
          'pt24:dor_de_cabeca',
          'pt24:dor_de_garganta',
          { t: 'Boa tarde! Estou com dor de cabeça.', alt: lead(['Boa tarde! ', 'Oi, boa tarde! ', 'Oi! '], ['Estou com dor de cabeça.', 'Tô com dor de cabeça.', 'Eu estou com dor de cabeça.', 'Tenho dor de cabeça.',
            'Estou com dor de garganta.', 'Tô com dor de garganta.', 'Eu estou com dor de garganta.', 'Tenho dor de garganta.', 'Estou com muita dor de cabeça.', 'Estou com muita dor de garganta.']) },
          { t: 'Tem alguma coisa pra dor de garganta?', alt: ['Tem alguma coisa para dor de garganta?', 'Você tem alguma coisa pra dor de garganta?', 'Vocês têm alguma coisa pra dor de garganta?', 'Tem algum remédio pra dor de garganta?', 'Boa tarde! Tem alguma coisa pra dor de garganta?'] },
        ],
        model: 'Estou com dor de cabeça. Tem alguma coisa pra isso?',
      },
      {
        app: ['Tá doendo muito?', 'Hmm. E dói muito?'],
        task: { en: 'Say yes, a lot — or only a little.', he: 'אמרו שכן, מאוד — או שרק קצת.' },
        accept: [
          // (a little first: "Não muito" is not "muito" with a no in front)
          { t: 'Só um pouco.', alt: ['Um pouco.', 'Não, só um pouco.', 'Dói um pouco.', 'Só um pouquinho.', 'Um pouquinho.', 'Não muito.', 'Não, não muito.', 'Não dói muito.', 'Não, um pouco.', 'Dói só um pouco.', 'Tá doendo um pouco.', 'Está doendo um pouco.', 'Não, só um pouquinho.'] },
          { t: 'Sim, dói muito.', alt: ['Dói muito.', 'Muito.', 'Sim, muito.', 'Tá doendo muito.', 'Sim, tá doendo muito.', 'Sim, está doendo muito.', 'Está doendo muito.', 'Dói, sim. Muito.', 'Dói muito, sim.', 'Muito, muito.', 'Sim, dói.', 'Dói, sim.', 'Tá, sim.', 'Nossa, dói muito.'] },
        ],
        model: 'Sim, dói muito.',
      },
      {
        app: ['E febre? Tá com febre?', 'Você tá com febre também?'],
        task: { en: 'Say you think you have a fever — or that you do not.', he: 'אמרו שנראה לכם שיש לכם חום — או שאין לכם.' },
        accept: [
          'pt24:acho_que_estou_com_febre',
          { t: 'Acho que sim.', alt: ['Eu acho que sim.', 'Sim, acho que sim.', 'Acho que sim, um pouco.', 'Sim, um pouco.', 'Um pouco.', 'Sim.', 'Estou, sim.', 'Tô, sim.', 'Acho que estou.', 'Acho que tô.', 'Sim, acho que estou com febre.', 'Acho que tenho febre.', 'Estou com febre.', 'Tô com febre.', 'Tô com febre, sim.', 'Estou com febre, sim.'] },
          { t: 'Não, febre não.', alt: ['Não.', 'Acho que não.', 'Eu acho que não.', 'Não tenho febre.', 'Febre não.', 'Não, não tenho febre.', 'Não, não estou com febre.', 'Não estou com febre.', 'Não, tô sem febre.', 'Não, febre não tenho.', 'Não, acho que não.'] },
        ],
        // no fever: something for the pain alone
        next: { 2: 4 },
        model: 'Acho que estou com febre.',
      },
      {
        app: ['Com febre, você precisa ir ao médico, tá? Mas hoje, pode levar esse.', 'Se amanhã ainda tiver febre, você precisa ir ao médico. Hoje, pode levar esse.'],
        task: { en: 'Say OK, and ask how many you take a day.', he: 'אמרו בסדר, ושאלו כמה לוקחים ביום.' },
        accept: [
          {
            t: 'Tá bom. Quantos por dia?',
            alt: lead(['', 'Tá bom. ', 'Tá. ', 'Entendi. ', 'Tudo bem. ', 'Beleza. ', 'Tá bom, '], ['Quantos por dia?', 'Quantos eu tomo por dia?', 'Quantos tomo por dia?', 'Eu tomo quantos por dia?',
              'Tomo quantos por dia?', 'Quantas vezes por dia?', 'Quantos por dia, por favor?', 'E quantos por dia?', 'Quantos?', 'Quantos eu tomo?']),
          },
        ],
        next: { 0: 5 },
        model: 'Tá bom. Quantos por dia?',
      },
      {
        app: ['Que bom. Então pode levar esse. É muito bom.', 'Sem febre? Que bom. Então esse aqui é ótimo.'],
        task: { en: 'Say OK, and ask how many you take a day.', he: 'אמרו בסדר, ושאלו כמה לוקחים ביום.' },
        accept: [
          {
            t: 'Tá bom. Quantos por dia?',
            alt: lead(['', 'Tá bom. ', 'Tá. ', 'Entendi. ', 'Tudo bem. ', 'Beleza. ', 'Tá bom, ', 'Ótimo! '], ['Quantos por dia?', 'Quantos eu tomo por dia?', 'Quantos tomo por dia?', 'Eu tomo quantos por dia?',
              'Tomo quantos por dia?', 'Quantas vezes por dia?', 'Quantos por dia, por favor?', 'E quantos por dia?', 'Quantos?', 'Quantos eu tomo?']),
          },
        ],
        model: 'Tá bom. Quantos por dia?',
      },
      {
        // said fast, with a word the learner has not met (máximo)
        app: ['É um de oito em oito horas, depois de comer. Três por dia, no máximo, tá?', 'Você toma um de oito em oito horas, depois de comer. No máximo três por dia.'],
        task: { en: 'That was fast. Ask them to say it again, more slowly.', he: 'זה היה מהר. בקשו שיגידו את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          'pt09:pode_falar_mais_devagar',
          { t: 'Desculpa, pode repetir mais devagar?', alt: lead(['', 'Desculpa, ', 'Desculpe, ', 'Como? '], ['Pode repetir mais devagar?', 'Pode repetir mais devagar, por favor?', 'Pode repetir, por favor?', 'Pode falar mais devagar?', 'Mais devagar, por favor.', 'Fala mais devagar, por favor.', 'Não entendi.', 'Não entendi. Pode repetir?', 'Mais uma vez, por favor.', 'Mais devagar.', 'Quantos por dia?']) },
          'pt09:pode_repetir',
        ],
        model: 'Desculpa, pode repetir mais devagar?',
      },
      {
        app: ['Um de oito em oito horas. Três por dia.', 'Um, de oito em oito horas. Três por dia.'],
        task: { en: 'Say it back, to check you have it right.', he: 'חזרו על זה, כדי לוודא שהבנתם נכון.' },
        accept: [
          {
            t: 'Três por dia?',
            alt: lead(['', 'Tá. ', 'Tá bom. ', 'Entendi. ', 'Então '], ['Três por dia?', 'Três por dia.', 'Um de oito em oito horas?', 'De oito em oito horas?', 'Oito em oito horas?', 'Um de oito em oito horas, três por dia?',
              'Um de oito em oito horas. Três por dia.', 'De oito em oito horas, três por dia?', 'Três por dia, de oito em oito horas?', 'Um a cada oito horas?', 'A cada oito horas?', 'Três por dia, depois de comer?',
              'Três por dia, né?', 'Um de oito em oito horas, né?', 'De oito em oito horas, né?', 'Três vezes por dia?', 'Um a cada oito horas, três por dia?']),
          },
        ],
        model: 'Três por dia?',
      },
      {
        app: ['Isso. São vinte e dois reais. Melhoras!', 'Isso aí. Fica dezoito e noventa. Melhoras!'],
        task: { en: 'Pay, and say goodbye.', he: 'שלמו, ואמרו להתראות.' },
        accept: [
          { t: 'Tá aqui. Até logo!', alt: [...goodbyes('Tá aqui. ', 'Aqui. ', 'Tá aqui, ', 'Tá bom. ', 'Aqui está. '), 'Tá aqui.', 'Aqui.', 'Tá aqui, ó.', 'Aqui está.', 'Posso pagar com cartão?', 'Tá aqui. Obrigado!', 'Tá aqui. Obrigada!'] },
          'pt10:ate_logo',
          'pt01:tchau',
          'pt01:obrigado',
          'pt01:obrigada',
          'pt21:posso_pagar_com_cartao',
        ],
        model: 'Tá aqui. Até logo!',
      },
    ],
  },
  {
    id: 'pt-convite',
    unlock: ['pt15', 'pt17', 'pt21', 'pt26'],
    title: { en: 'An invitation', he: 'הזמנה' },
    role: { en: 'Your Brazilian friend Ana calls you. Friends say você — and a gente for "we".', he: 'החברה הברזילאית שלכם, אנה, מתקשרת אליכם. בין חברים אומרים você — ו-a gente במקום "אנחנו".' },
    turns: [
      {
        app: ['Oi, é a Ana! Tudo bem? Você topa ir à praia no domingo?', 'Alô? Oi, é a Ana! Vamos pra praia no domingo?'],
        task: { en: 'Say you are in — or that Sunday is no good for you.', he: 'אמרו שאתם בעניין — או שיום ראשון לא מתאים לכם.' },
        accept: [
          'pt26:topo',
          {
            t: 'Topo! A que horas?',
            // (her "Tudo bem?" answered first, or not)
            alt: lead(['', 'Oi, Ana! ', 'Oi, Ana, tudo bem! ', 'Claro! ', 'Nossa, que legal! ', 'Que legal! ', 'Sim! ', 'Tudo bem! ', 'Tudo ótimo! ', 'Tudo bem, e você? ', 'Oi, Ana! Tudo bem, e você? '],
              ['Topo! A que horas?', 'Topo!', 'Eu topo!', 'Topo, sim!', 'Topo, sim! A que horas?', 'Bora!', 'Vamos!', 'Claro!', 'Topo! Que horas?', 'Eu topo! A que horas?', 'Bora! A que horas?',
                'Vamos! A que horas?', 'Que legal! Topo!', 'Beleza!', 'Beleza! A que horas?', 'Domingo eu posso!', 'Domingo eu posso. A que horas?', 'No domingo eu posso!', 'Claro que sim!',
                'Gosto muito da praia!']),
          },
          'pt26:bora',
          {
            t: 'Domingo não dá.',
            alt: lead(['', 'Ah, Ana… ', 'Que pena! ', 'Desculpa, ', 'Ih, ', 'Oi, Ana! ', 'Ah, ', 'Tudo bem! ', 'Oi, Ana! Tudo bem, e você? '], ['Domingo não dá.', 'No domingo não dá.', 'Domingo não vai dar.',
              'No domingo não vai dar.', 'Domingo não posso.', 'No domingo não posso.', 'Domingo eu não posso.', 'No domingo eu não posso.', 'Domingo não dá, vou trabalhar.', 'No domingo não vai dar, vou trabalhar.',
              'No domingo não vai dar, tenho que trabalhar.', 'Domingo eu trabalho.', 'No domingo eu trabalho.', 'Domingo não dá, tenho que trabalhar.', 'Domingo não dá, desculpa.', 'No domingo não dá, desculpa.',
              'Domingo não dá. Que pena!', 'Domingo não posso, tenho que trabalhar.', 'Domingo eu não posso, vou trabalhar.', 'Domingo eu tenho que trabalhar.', 'Não vai dar.', 'Não dá.', 'Não posso.',
              'Que legal! Mas domingo não dá.']),
          },
        ],
        // busy on Sunday: another day first
        next: { 0: 2, 1: 2, 2: 2, 3: 1 },
        model: 'Topo! A que horas?',
      },
      {
        app: ['Que pena! E no sábado? Dá pra você?', 'Ah, que pena… E sábado, você pode?'],
        task: { en: 'Say Saturday works: you are in.', he: 'אמרו שיום שבת מתאים: אתם בעניין.' },
        accept: [
          'pt26:topo',
          {
            t: 'Sábado eu posso!',
            alt: lead(['', 'Sim! ', 'Dá, sim! ', 'Posso, sim! ', 'Sábado? ', 'Ah, sábado! '], ['Sábado eu posso!', 'No sábado eu posso!', 'Sábado dá!', 'Sábado dá, sim!', 'No sábado dá!', 'Sábado, sim!',
              'Sábado, topo!', 'Topo!', 'Eu topo!', 'Bora!', 'Beleza!', 'Sábado, beleza!', 'Sábado tá ótimo!', 'Sábado eu tenho tempo.', 'No sábado eu tenho tempo.', 'Sábado, sim. A que horas?',
              'Sábado eu posso. A que horas?', 'Topo! A que horas?', 'Pode ser!', 'Sábado pode ser.', 'Dá, sim!', 'Posso, sim!', 'No sábado eu posso, sim!', 'Sábado, sim! Topo!']),
          },
          'pt26:bora',
          'pt17:beleza',
        ],
        model: 'Sábado eu posso!',
      },
      {
        app: ['Oba! Então às nove, pode ser?', 'Beleza! A gente vai às nove, tá?'],
        task: { en: 'Say nine is fine — or suggest a later time.', he: 'אמרו שתשע מתאים — או הציעו שעה מאוחרת יותר.' },
        accept: [
          {
            t: 'Às nove tá ótimo!',
            alt: lead(['', 'Beleza! ', 'Tá bom! ', 'Ótimo! ', 'Combinado! ', 'Fechado! '], ['Às nove tá ótimo!', 'Às nove tá bom.', 'Às nove, beleza!', 'Às nove, combinado!', 'Pode ser!', 'Pode ser às nove.',
              'Tá bom!', 'Tá ótimo!', 'Beleza!', 'Combinado!', 'Fechado!', 'Às nove, pode ser.', 'Então tá combinado: às nove.', 'Às nove, na praia.', 'Combinado, às nove!',
              'Beleza, às nove.', 'Tá bom, às nove.']),
          },
          {
            slot: 'time',
            t: 'Às nove não dá. Que tal às dez?',
            alt: lead(['', 'Hmm… ', 'Ah, ', 'Nossa! ', 'Às nove? '], ['Às nove não dá. Que tal às dez?', 'Às nove não posso. Que tal às dez?', 'Às nove não dá. Às dez, pode ser?', 'Que tal às dez?', 'Às dez, pode ser?',
              'Às nove é muito cedo. Que tal às dez?', 'Às nove não dá. Às dez?', 'Às dez é melhor.', 'Melhor às dez.', 'Às nove não. Às dez?', 'Às nove não dá, mas às dez eu posso.', 'Às dez eu posso.', 'Pode ser às dez?',
              'E às dez?', 'Às nove não posso. Às dez dá?', 'Às nove é muito cedo. Às dez?', 'Às nove é cedo. Às dez?']),
          },
          'pt17:beleza',
          'pt22:pode_ser',
        ],
        model: 'Às nove tá ótimo!',
      },
      {
        // a word the learner cannot know (plantão, the duty shift of a pharmacy, a hospital, the police): asking
        // what it means answers the turn. (Not Pedro: he works at a beach bar at weekends, and a bar has no plantão.)
        app: ['Fechado! Ah, a Bia vai também, mas mais tarde: ela tá de plantão na farmácia até o meio-dia.', 'Combinado! A Bia vai também, mas só mais tarde. Ela tá de plantão na farmácia de manhã.'],
        task: { en: 'There is a word you do not know. Ask what it means.', he: 'יש מילה שאתם לא מכירים. שאלו מה פירושה.' },
        repair: true,
        accept: [
          {
            t: 'Plantão? O que quer dizer isso?',
            alt: lead(['', 'Plantão? ', 'Desculpa, ', 'Ana, ', 'Como? '], ['O que quer dizer plantão?', 'O que quer dizer isso?', 'O que isso quer dizer?', 'O que é plantão?', 'O que é isso?', 'O que é isso, plantão?',
              'Plantão? O que é isso?', 'Plantão quer dizer o quê?', 'Como assim, plantão?', 'Como assim?', 'O que significa plantão?', 'O que significa isso?', 'Não entendi. O que é plantão?',
              'Não sei o que é plantão.', 'O que é que quer dizer plantão?', 'O que quer dizer plantão em inglês?', 'Plantão?']),
          },
          'pt09:o_que_quer_dizer',
          'pt13:como_assim',
          'pt13:o_que_e_isso',
        ],
        model: 'Plantão? O que quer dizer isso?',
      },
      {
        app: ['Plantão? Quer dizer que ela tem que trabalhar. De manhã, ela trabalha na farmácia.', 'É quando ela tem que trabalhar: de manhã, ela trabalha na farmácia.'],
        task: { en: 'Now you understand. Say OK, and ask whether you need to bring anything.', he: 'עכשיו הבנתם. אמרו בסדר, ושאלו אם צריך להביא משהו.' },
        accept: [
          {
            t: 'Entendi! Precisa levar alguma coisa?',
            alt: lead(['', 'Ah, entendi! ', 'Entendi! ', 'Ah, tá! ', 'Tá bom! ', 'Entendi. ', 'Ah, entendi. ', 'Beleza! ', 'Então tá! '], ['Precisa levar alguma coisa?', 'Preciso levar alguma coisa?',
              'Eu preciso levar alguma coisa?', 'Tenho que levar alguma coisa?', 'Eu levo alguma coisa?', 'Levo alguma coisa?', 'Vou levar alguma coisa?', 'Quer que eu leve alguma coisa?', 'Precisa levar o quê?',
              'Eu levo uma pizza?', 'Levo uma cerveja?', 'Eu levo cerveja?', 'Precisa levar alguma coisa pra comer?', 'Eu levo alguma coisa pra comer?', 'O que eu levo?']),
          },
        ],
        model: 'Entendi! Precisa levar alguma coisa?',
      },
      {
        app: ['Não precisa, não! Só você. Então tá combinado. Beijo!', 'Nada, só você! Tá combinado, então. Beijo!'],
        task: { en: 'Say goodbye.', he: 'אמרו להתראות.' },
        accept: [
          {
            t: 'Beleza! Tchau, Ana!',
            alt: lead(['', 'Beleza! ', 'Tá bom! ', 'Combinado! ', 'Então tá! ', 'Fechado! ', 'Tá combinado! ', 'Ótimo! ', 'Que bom! '], ['Tchau, Ana!', 'Tchau!', 'Beijo!', 'Beijo, Ana!', 'Tchau, beijo!',
              'Até domingo!', 'Até sábado!', 'Até domingo, Ana!', 'Até sábado, Ana!', 'Até logo!', 'Até mais!', 'A gente se vê!', 'A gente se fala!', 'Um beijo!', 'Tchau, tchau!', 'Beleza!',
              'Beijo, tchau!', 'Tchau, Ana! Beijo!', 'Até domingo! Beijo!', 'Até sábado! Beijo!', 'Valeu! Tchau!']),
          },
          'pt01:tchau',
          'pt17:beleza',
          'pt17:entao_ta',
          'pt28:a_gente_se_ve',
          'pt28:a_gente_se_fala',
          'pt15:ate_sexta',
        ],
        model: 'Beleza! Tchau, Ana!',
      },
    ],
  },
];
