// Scenes: short spoken exchanges with branches, answered in your own words. Schema in data/FORMAT.md ("Scenes").
// Written as data/es-scenes.js explains: app lines heard (never shown) in everyday Brazilian Portuguese, with at
// most one or two words the learner has not met (a repair turn: said fast, or hiding a word); variant k of every
// turn belongs with variant k of the others (a price said fast is the same price said slowly next); a task in
// the interface language, never a sentence to translate; natural wordings in `accept` (the grader adds a por
// favor / obrigado at the edge, the learner's own name and places); a model answer built from what the unlock
// units teach. Staff and strangers drop você ("Pode subir", "Tá com febre?"), as Brazilians do; the learner
// says a senhora to an older stranger; friends say você and a gente.
// Models avoid obrigado / obrigada (the model is shown as it is, to men and women alike): thanks are in accept.

// Every head said before every core: "Com licença, " + "como eu chego na praia?". A core after a comma, a
// colon or a word ("Então ", "E ") starts in lower case, unless it starts with a name.
const NAME_FIRST = /^(Dani|Ana|Pedro|Israel|Rio|Pix|Uber|WhatsApp|CPF)(?![\p{L}])/u;
const lead = (heads, cores) => heads.flatMap((h) => cores.map((c) => (h && !/[.!?…]\s*$/.test(h) && !NAME_FIRST.test(c) ? h + c[0].toLowerCase() + c.slice(1) : h + c)));
// Each wording also with the everyday tá / tô for está / estou, and the other way round.
const SPOKEN = [['está', 'tá'], ['Está', 'Tá'], ['estou', 'tô'], ['Estou', 'Tô']].map(([a, b]) => [new RegExp(`(?<![\\p{L}])${a}(?![\\p{L}])`, 'gu'), b, new RegExp(`(?<![\\p{L}])${b}(?![\\p{L}])`, 'gu'), a]);
const both = (list) => [...new Set(list.flatMap((s) => [s, SPOKEN.reduce((x, [re, to]) => x.replace(re, to), s), SPOKEN.reduce((x, [, , re, to]) => x.replace(re, to), s)]))];
// Each wording with pra / pro also with para, as it is written and as a recogniser may write it: pra dois → para
// dois, pra gente / pra senhora → para a gente / para a senhora, pro Pedro → para o Pedro.
const PRA_A = /(?<![\p{L}])([Pp])ra (?=(?:gente|senhora)(?![\p{L}]))/gu, PRA = /(?<![\p{L}])([Pp])ra(?![\p{L}])/gu, PRO = /(?<![\p{L}])([Pp])ro(?![\p{L}])/gu;
const para = (list) => [...new Set(list.flatMap((s) => [s, s.replace(PRA_A, '$1ara a ').replace(PRA, '$1ara').replace(PRO, '$1ara o')]))];
// (The grader forgives a por favor at either edge of an answer and a thanks after it; a greeting, a "beleza", a
// sorry or a yes before it; and the punctuation: no wording here needs one of those added. A thanks before a
// goodbye it does not always forgive, so those stay listed.)
// Thanks, as men and women say them, before a goodbye.
const THANKS = ['Obrigado! ', 'Obrigada! ', 'Muito obrigado! ', 'Muito obrigada! ', 'Valeu! '];
const BYE = ['Até logo!', 'Tchau!', 'Até mais!', 'Tchau, tchau!', 'Até logo, boa tarde!', 'Boa tarde!', 'Bom dia!'];
const goodbyes = (...heads) => [...lead(['', ...heads], BYE), ...lead(heads.length ? heads : [''], THANKS.map((x) => x.trim())), ...lead(['', ...heads], lead(THANKS, BYE))];

// pt-restaurante: ordering the moqueca the waiter has just explained.
const ORDER = para(['Vou querer a moqueca.', 'Eu vou querer a moqueca.', 'Eu queria a moqueca.', 'Queria a moqueca.', 'A moqueca.', 'Uma moqueca.', 'Uma moqueca pra dois.', 'A moqueca pra dois.',
  'Moqueca pra dois.', 'A gente vai querer a moqueca.', 'A gente quer a moqueca.', 'Vamos querer a moqueca.', 'Me vê uma moqueca.', 'Eu quero a moqueca.', 'Quero a moqueca.', 'Pode ser a moqueca.', 'Pode ser.',
  'Vou querer.', 'Vou querer, então.', 'Pode trazer a moqueca.', 'Pode trazer uma moqueca?', 'Uma moqueca pra gente.', 'A gente vai querer.']);
// pt-pousada: what is wrong in the room, after a greeting or a word about the problem.
// (a greeting or a sorry in front — Boa noite! Oi! Desculpa — the grader takes as it is; the heads that name the
// room go only before the wordings that do not name it again)
const PROBLEM = ['', 'Com licença, ', 'Tenho um problema: ', 'Pode, sim. ', 'Tudo bem, mas ', 'Mais ou menos… ', 'Preciso de ajuda. '];
const IN_ROOM = ['Tem um problema no meu quarto: ', 'Tem um problema no quarto: ', 'Tenho um problema no quarto: '];
const problem = (plain, room) => [...lead(IN_ROOM, both(plain)), ...lead(PROBLEM, both([...plain, ...room]))];
const SHOWER = problem(['O chuveiro não está funcionando.', 'O chuveiro não funciona.', 'Não tem água quente.', 'Não está saindo água quente.', 'O chuveiro não funciona, não tem água quente.', 'O chuveiro não liga.'],
  ['O chuveiro do meu quarto não está funcionando.', 'O chuveiro do quarto não está funcionando.', 'O chuveiro do meu quarto não funciona.', 'O chuveiro do quarto não funciona.', 'No meu quarto não tem água quente.',
    'Não tem água quente no meu quarto.', 'Não tem água quente no quarto.']);
const AIR_SAYS = ['não liga.', 'não funciona.', 'não está funcionando.'];
const AIR = problem(['O ar-condicionado', 'O ar'].flatMap((s) => [...AIR_SAYS, 'não está ligando.'].map((p) => `${s} ${p}`)),
  ['O ar-condicionado', 'O ar'].flatMap((s) => [' do quarto', ' do meu quarto'].flatMap((q) => AIR_SAYS.map((p) => `${s}${q} ${p}`))));
// pt-delegacia: the thief, first what he was like (ser) and what he had (ter) — "Ele é alto" too, as people
// describe someone — then what he was wearing (estar de / com / usando). (Punctuation is no matter to the grader:
// "Ele era alto, magro e tinha barba" is "alto, magro" + "e tinha barba".)
const LOOKS = ['alto', 'magro', 'alto e magro', 'alto, magro'];
const HAIR = ['cabelo curto', 'barba', 'cabelo curto e barba', 'barba e cabelo curto'];
const HAD = [...HAIR, 'uns vinte anos', 'uns trinta anos'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const THIEF = [...new Set([
  ...LOOKS.flatMap((a) => [`Ele era ${a}.`, `Era ${a}.`, `Ele é ${a}.`, `É ${a}.`, `${cap(a)}.`]),
  ...HAD.flatMap((t) => [`Ele tinha ${t}.`, `Tinha ${t}.`, `Ele tem ${t}.`, `Tem ${t}.`, `${cap(t)}.`]),
  ...LOOKS.flatMap((a) => HAD.flatMap((t) => [`Ele era ${a} e tinha ${t}.`, `Era ${a} e tinha ${t}.`, `Ele é ${a} e tem ${t}.`])),
  ...LOOKS.flatMap((a) => HAIR.flatMap((t) => [`Ele era ${a}, com ${t}.`, `Era ${a}, com ${t}.`, `${cap(a)}, com ${t}.`, `Ele tinha ${t} e era ${a}.`])),
  ...['Vi, sim. ', 'Vi. '].flatMap((h) => [...LOOKS.map((a) => `${h}Ele era ${a}.`), ...HAD.map((t) => `${h}Ele tinha ${t}.`), ...LOOKS.flatMap((a) => HAIR.map((t) => `${h}Ele era ${a} e tinha ${t}.`))])])];
const WORN = ['uma camiseta vermelha', 'um boné azul', 'uma camiseta vermelha e um boné azul'];
const WORE = ['de camiseta vermelha', 'de boné azul', 'de camiseta vermelha e boné azul', 'de camiseta vermelha e de boné azul', ...['com', 'usando'].flatMap((v) => WORN.map((x) => `${v} ${x}`))];
const CLOTHES = [...new Set([...WORE.flatMap((u) => [`Ele estava ${u}.`, `Estava ${u}.`, `${cap(u)}.`]), ...WORN.flatMap((x) => [`Ele usava ${x}.`, `${cap(x)}.`]),
  'Camiseta vermelha.', 'Boné azul.', 'Camiseta vermelha e boné azul.'])];
// (what he was like and what he wore, both at once: "Ele era alto e estava de camiseta vermelha")
const LOOKS_WORE = LOOKS.flatMap((a) => WORE.slice(0, 4).concat(WORE.filter((u) => u.startsWith('com '))).flatMap((u) => [`Ele era ${a} e estava ${u}.`, `Era ${a} e estava ${u}.`, `Ele era ${a}, ${u}.`, `Era ${a}, ${u}.`, `${cap(a)}, ${u}.`]));
// pt-delegacia: the hotel's number from the task (2548 3970), digit by digit — or the learner's own: other digits
// are taken in their place. (A number of the learner's own with um or meia in it may not be: to the grader those
// two are words, the article and "half".)
const HOTEL_DIGITS = 'dois, cinco, quatro, oito, três, nove, sete, zero';
const HOTEL_PHONE = [`O telefone do hotel é ${HOTEL_DIGITS}.`, `O número do hotel é ${HOTEL_DIGITS}.`, `O telefone é ${HOTEL_DIGITS}.`, `Meu telefone é ${HOTEL_DIGITS}.`,
  `O hotel é ${HOTEL_DIGITS}.`, `${cap(HOTEL_DIGITS)}.`, `É ${HOTEL_DIGITS}.`, 'O telefone do hotel é 2548 3970.', 'O telefone do hotel é vinte e cinco, quarenta e oito, trinta e nove, setenta.'];

// pt-festa: how you are — the asking back ("e você?") with it, or not: she answers what was asked. Men say
// obrigado and cansado, women obrigada and cansada: both are listed, and the models keep to words that do not
// change. (The grader takes a greeting before an answer, and an "e você?" or a thanks after it: none listed here.)
const HOW = both(['Tudo bem', 'Tudo bom', 'Tudo ótimo', 'Tudo certo', 'Tudo', 'Estou bem', 'Eu estou bem', 'Bem', 'Muito bem', 'Tudo bem, tudo ótimo', 'Mais ou menos',
  'Estou cansado', 'Estou cansada', 'Estou muito cansado', 'Estou muito cansada', 'Estou feliz', 'Estou muito feliz']);
const HOW_BACK = HOW.flatMap((x) => [`${x}, e você?`, `${x}, e com você?`, `${x}. E você, tudo bom?`, `${x}, obrigado. E você?`, `${x}, obrigada. E você?`, `${x}. E você, tudo bem?`, `${x}. E você, como está?`, `${x}. E você, como vai?`,
  `${x}. Como você está?`]);
const HOW_ONLY = HOW.map((x) => `${x}!`);
// …her name: the learner's own (Dani stands for it), with or without "nice to meet you" — o Dani for a man, a Dani
// for a woman.
const MY_NAME = ['Eu sou Dani.', 'Sou Dani.', 'Meu nome é Dani.', 'O meu nome é Dani.', 'Me chamo Dani.', 'Eu me chamo Dani.', 'Eu sou o Dani.', 'Eu sou a Dani.', 'Sou o Dani.', 'Sou a Dani.', 'Dani.'];
const PRAZER = ['Prazer!', 'Muito prazer!', 'Prazer em te conhecer!', 'Prazer em conhecer você!', 'Prazer em conhecer!'];
const NAME_PRAZER = [...new Set([...lead(['', 'Oi, Bia! ', 'Prazer, Bia! ', ...PRAZER.map((p) => p + ' ')], MY_NAME), ...lead(['', 'Oi, Bia! '], MY_NAME.flatMap((n) => PRAZER.map((p) => `${n} ${p}`))),
  'Dani, prazer!', 'Dani. Muito prazer!'])];
// …where from: the learner's own place (Israel and Tel Aviv stand for it), with or without "and you?" after it.
const FROM = lead(['', 'Prazer! '], ['Não, não sou daqui. Sou de Israel.', 'Não sou daqui, sou de Israel.', 'Não, eu não sou daqui. Eu sou de Israel.', 'Não, sou de Israel.', 'Sou de Israel.',
  'Eu sou de Israel.', 'Não, de Israel.', 'De Israel.', 'Não, não sou daqui. Sou de Tel Aviv.', 'Não, sou de Tel Aviv.', 'Sou de Tel Aviv.', 'De Tel Aviv.', 'Sou de Tel Aviv, em Israel.',
  'Não, eu moro em Israel.', 'Não, não sou. Sou de Israel.', 'Não, eu sou de Israel.', 'Não, eu sou de Tel Aviv.', 'Não, sou de Tel Aviv, em Israel.',
  'Eu sou de Tel Aviv, em Israel.', 'De Tel Aviv, em Israel.']);
// …a town and its country with no verb: in the slot group the learner's own place would be the run that is all names,
// Israel ("De Tel Aviv, em Israel." takes "De Tel Aviv, em Haifa."); as text it is the first stand-in place, Tel Aviv
// ("De Haifa, em Israel.", "De Ramat Gan, em Israel.").
const FROM_TOWN = lead(['', 'Não, ', 'Prazer! '], ['De Tel Aviv, em Israel.', 'Tel Aviv, em Israel.']);
const FROM_BACK = FROM.flatMap((x) => [`${x} E você?`, `${x} E você, é daqui?`, `${x} E você, é de onde?`, `${x} Você é daqui?`]);
const NOT_HERE = ['Não, não sou daqui.', 'Não sou daqui.', 'Eu não sou daqui.', 'Não, eu não sou daqui.', 'Não.', 'Não sou.', 'Não, não sou.', 'Não, eu não sou.'];

// pt-rua: thanks, as men and women say them, and to anyone (Valeu!).
const THANK = ['Obrigado!', 'Obrigada!', 'Muito obrigado!', 'Muito obrigada!', 'Valeu!'];
// …asking where the beach is: with "excuse me" or a thanks in front, or nothing.
const WHERE_BEACH = lead(['', 'Com licença, ', 'Licença, ', 'Por favor, ', 'Obrigado! ', 'Obrigada! ', 'Valeu! '],
  ['Onde fica a praia?', 'Onde é a praia?', 'Onde está a praia?', 'Cadê a praia?', 'A praia, por favor?', 'Onde fica a praia, por favor?', 'Você sabe onde fica a praia?', 'A praia fica perto daqui?',
    'A praia é perto daqui?', 'A praia fica onde?']);

export default [
  {
    id: 'pt-festa',
    // (open after pt02, pt03 and pt31 — teaching position 4, the first Portuguese scene: how are you, names,
    // where you are from, sorry and goodbyes, all said with those units' words. She also asks what you do, fast: no
    // job is taught before pt13, so the learner gets through it with the lifesavers of pt01 and pt02 — Não entendo,
    // Fala mais devagar, Você fala inglês? The models say nothing that changes with the learner's gender; the
    // answers that do — obrigado / obrigada, cansado / cansada, o Dani / a Dani — are listed in both forms)
    unlock: ['pt02', 'pt03', 'pt31'],
    title: { en: 'At a party', he: 'במסיבה' },
    role: { en: 'A party at your friend Pedro’s in São Paulo. You do not know anyone yet — and a young woman comes over to say hello.', he: 'מסיבה אצל פדרו, החבר שלכם, בסאו פאולו. אתם עוד לא מכירים אף אחד — ובחורה צעירה ניגשת להגיד שלום.' },
    turns: [
      {
        app: ['Oi! Tudo bem?', 'Oi, boa noite! Tudo bem?'],
        task: { en: 'Say how you are, and ask how she is.', he: 'אמרו מה שלומכם, ושאלו מה שלומה.' },
        accept: [
          { t: 'Tudo bem! E você?', alt: HOW_BACK },
          // (how you are, without asking back: she does not answer what was not asked)
          { t: 'Tudo bem!', alt: HOW_ONLY },
        ],
        // asked back: she answers first
        next: { 0: 2 },
        model: 'Tudo bem! E você?',
      },
      {
        app: ['Eu sou a Bia. E você, qual é o seu nome?', 'Meu nome é Bia. E o seu?'],
        task: { en: 'Tell her your name — and that you are glad to meet her.', he: 'אמרו לה איך קוראים לכם — ושנעים לכם להכיר.' },
        accept: [
          { slot: 'name', t: 'Eu sou Dani. Prazer!', alt: NAME_PRAZER },
          'pt02:meu_nome',
          'pt02:eu_sou',
        ],
        next: { 0: 3, 1: 3, 2: 3 },
        model: 'Eu sou Dani. Prazer!',
      },
      {
        app: ['Tudo ótimo, obrigada! Eu sou a Bia. E você, qual é o seu nome?', 'Tudo bem, obrigada! Meu nome é Bia. E o seu?'],
        task: { en: 'Tell her your name — and that you are glad to meet her.', he: 'אמרו לה איך קוראים לכם — ושנעים לכם להכיר.' },
        accept: [
          { slot: 'name', t: 'Eu sou Dani. Prazer!', alt: NAME_PRAZER },
          'pt02:meu_nome',
          'pt02:eu_sou',
        ],
        model: 'Eu sou Dani. Prazer!',
      },
      {
        app: ['Prazer! Você é daqui?', 'Muito prazer! E você, é daqui?'],
        task: { en: 'Say you are not from here, and where you are from.', he: 'אמרו שאתם לא מכאן, ומאיפה אתם.' },
        accept: [
          // (where from, and "and you?": she answers it at once — a text group: a slot would also take a place said
          // bare, which is the next group's; the learner's own place still stands in for Israel and Tel Aviv)
          { t: 'Não sou daqui, sou de Israel. E você?', alt: FROM_BACK },
          { slot: 'place', t: 'Não sou daqui, sou de Israel.', alt: FROM },
          // (not from here, and no more: she asks where from)
          'pt02:nao_sou_daqui',
          { t: 'Não, não sou daqui.', alt: NOT_HERE },
          // (a town and its country, as text: see FROM_TOWN)
          { t: 'De Tel Aviv, em Israel.', alt: FROM_TOWN },
        ],
        next: { 0: 6, 1: 5, 2: 4, 3: 4, 4: 5 },
        model: 'Não sou daqui, sou de Israel.',
      },
      {
        app: ['Ah, não? De onde você é?', 'Não? E você é de onde?'],
        task: { en: 'Say where you are from.', he: 'אמרו מאיפה אתם.' },
        accept: [
          { t: 'Sou de Israel. E você?', alt: FROM_BACK },
          { slot: 'place', t: 'Sou de Israel.', alt: FROM },
          'pt02:sou_de_israel',
          { t: 'De Tel Aviv, em Israel.', alt: FROM_TOWN },
        ],
        next: { 0: 6, 1: 5, 2: 5, 3: 5 },
        model: 'Sou de Israel.',
      },
      {
        app: ['Ah, que legal!', 'Ah, legal!'],
        task: { en: 'Ask her where she is from.', he: 'שאלו אותה מאיפה היא.' },
        accept: [
          'pt02:de_onde',
          'pt02:voce_e_daqui',
          { t: 'E você, é de onde?', alt: lead(['', 'Obrigado! ', 'Obrigada! ', 'Valeu! ', 'Sim! '], ['E você?', 'E você, é de onde?', 'E você? De onde você é?', 'E você, de onde você é?', 'E você é de onde?',
            'E você, é daqui?', 'E você? Você é daqui?', 'E você é daqui?', 'De onde você é?', 'Você é de onde?', 'Você é daqui?', 'E você, é brasileira?', 'Você é brasileira?',
            'E você, é de São Paulo?', 'Você é de São Paulo?', 'E você, de onde é?', 'E você, Bia?', 'E você, Bia? De onde você é?']) },
        ],
        model: 'E você, é de onde?',
      },
      {
        // said fast, with words the learner has not met (trabalha, estuda — and mesmo): what do you do?
        app: ['Eu sou daqui, de São Paulo. E você, trabalha? Estuda?', 'Eu? Sou daqui mesmo, de São Paulo. E você? Trabalha? Estuda?'],
        task: { en: 'That went by fast. Say you do not understand, and ask her to speak more slowly.', he: 'זה עבר מהר. אמרו שאתם לא מבינים, ובקשו שתדבר לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Desculpa, não entendo. Fala mais devagar, por favor.', alt: lead(['', 'Desculpa, ', 'Desculpa! ', 'Ah, desculpa… '], ['Não entendo. Fala mais devagar, por favor.', 'Não entendo. Mais devagar, por favor.',
            'Eu não entendo. Fala mais devagar, por favor.', 'Não estou entendendo. Fala mais devagar, por favor.', 'Não entendo.', 'Eu não entendo.', 'Não estou entendendo.',
            'Fala mais devagar, por favor.', 'Fale mais devagar, por favor.', 'Mais devagar, por favor.', 'Fala mais devagar.', 'Mais devagar.', 'Não entendi.',
            'Não entendi. Fala mais devagar, por favor.', 'Pode falar mais devagar?', 'Pode repetir, por favor?', 'Como?']).concat(['Desculpa?', 'Oi?', 'Desculpa, como?']) },
          'pt01:sos_nao_entendo',
          'pt01:sos_fala_devagar',
        ],
        model: 'Não entendo. Fala mais devagar, por favor.',
      },
      {
        app: ['Você… trabalha? Estuda?', 'E você… trabalha? Estuda?'],
        task: { en: 'She is asking what you do — and you cannot say that in Portuguese yet. Say sorry, and ask whether she speaks English.', he: 'היא שואלת במה אתם עוסקים — ואת זה אתם עוד לא יודעים להגיד בפורטוגזית. אמרו סליחה, ושאלו אם היא מדברת אנגלית.' },
        accept: [
          'pt31:com_licenca_fala_ingles',
          'pt02:sos_fala_ingles',
          { t: 'Desculpa, você fala inglês?', alt: lead(['', 'Desculpa, ', 'Desculpa! ', 'Desculpe, ', 'Me desculpa, ', 'Ah, desculpa… ', 'Desculpa, não entendo. ', 'Não entendo. ',
            'Não entendo, desculpa. ', 'Desculpa, eu não entendo. ', 'Desculpa, Bia! ', 'Desculpa, eu não falo português. ', 'Desculpa, não falo português. ',
            'Eu não falo português. ', 'Não falo português. ', 'Desculpa, eu falo um pouco de português. ', 'Eu falo um pouco de português. '], ['Você fala inglês?', 'Fala inglês?']) },
        ],
        model: 'Desculpa, você fala inglês?',
      },
      {
        app: ['Falo, sim! Ih… o Pedro tá me chamando. Desculpa! Até mais!', 'Um pouquinho! Ah, desculpa… é o Pedro. Tchau, até mais!'],
        task: { en: 'Pedro is calling her over. Say goodbye — and that it was nice to meet her.', he: 'פדרו קורא לה. היפרדו ממנה, ואמרו לה שהיה נעים להכיר.' },
        accept: [
          { t: 'Prazer! Tchau, até mais!', alt: lead(['', 'Tá bom! ', 'Tudo bem! ', 'Beleza! ', 'Ah, tá! ', 'Não foi nada! ', 'Imagina! '], ['Prazer! Tchau, até mais!', 'Prazer! Tchau!', 'Prazer! Até mais!',
            'Muito prazer! Tchau!', 'Muito prazer! Até mais!', 'Prazer, Bia! Tchau!', 'Prazer, Bia! Até mais!', 'Prazer em te conhecer! Tchau!', 'Prazer em conhecer você! Até mais!',
            'Tchau, prazer!', 'Tchau, Bia! Prazer!', 'Tchau, Bia! Muito prazer!', 'Tchau, até mais!', 'Até mais, tchau!', 'Tchau, Bia! Até mais!', 'Até mais!', 'Até mais, Bia!',
            'Tchau!', 'Tchau, Bia!', 'Tchau, tchau!', 'Até logo!', 'Tchau, até logo!', 'Tchau, boa noite!', 'Boa noite! Até mais!', 'Até mais! Boa noite!',
            'Foi um prazer!', 'Foi um prazer, Bia!', 'Foi um prazer te conhecer!', 'Foi um prazer! Tchau!', 'Foi um prazer! Até mais!', 'Foi um prazer, Bia! Tchau!',
            'Foi um prazer, Bia! Até mais!', 'Foi um prazer te conhecer! Tchau!', 'Foi um prazer te conhecer! Até mais!', 'Tchau, Bia! Foi um prazer!', 'Tchau, foi um prazer!']) },
          'pt31:tchau_ate_mais',
          'pt02:prazer',
          'pt01:tchau',
          'pt10:ate_logo',
        ],
        model: 'Prazer! Tchau, até mais!',
      },
    ],
  },
  {
    id: 'pt-lanchonete',
    // (open after pt04 and pt06, as fr-cafe is, and the greetings and thanks of pt31: every model is said with what
    // they teach; the polite orders of pt10 — Eu queria, Me vê, Só isso — are taken when the scene comes again)
    unlock: ['pt04', 'pt06', 'pt31'],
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
        model: 'Um café com leite, por favor.',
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
        model: 'Não, mais nada.',
      },
      {
        app: ['Um pão de queijo… É só isso?', 'E um pão de queijo, beleza. Só isso?'],
        task: { en: 'Say yes, that is all.', he: 'אמרו שכן, זה הכול.' },
        accept: [
          'pt10:so_isso',
          'pt10:so_isso_f',
          { t: 'Sim, só isso.', alt: ['É só isso.', 'Só isso.', 'Sim, só isso, obrigado.', 'Sim, só isso, obrigada.', 'Sim, é só isso.', 'É, só isso.', 'Isso, obrigado.', 'Isso, obrigada.', 'Sim, obrigado.', 'Sim, obrigada.', 'Só isso, por favor.', 'Isso.', 'Sim.', 'É isso.', 'Isso, só isso.', 'Sim, mais nada.'] },
        ],
        // (só comes with pt10, after this scene opens)
        model: 'É isso.',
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
          // (the model: Desculpa from pt31, quanto é from pt06 — the scene opens before pt09's Como? and Pode repetir?)
          { t: 'Desculpa, quanto é?', alt: ['Como? Quanto é?', 'Quanto?', 'Como? Quanto custa?', 'Desculpa, quanto custa?', 'Quanto é?', 'Como é?', 'Desculpa, pode repetir?', 'Desculpa, não entendi.', 'Desculpa, como?', 'Oi? Quanto é?', 'Quanto é, por favor?', 'Desculpa, quanto?', 'Não entendi. Quanto é?', 'Pode repetir, por favor? Quanto é?'] },
          'pt06:quanto_custa',
        ],
        model: 'Desculpa, quanto é?',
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
        model: 'Valeu! Tchau!',
      },
    ],
  },
  {
    id: 'pt-rua',
    // (open after pt08 and pt31 — teaching position 9: Com licença, Desculpa, foi sem querer and Valeu (pt31), Onde
    // fica…? and Fica perto daqui? (pt08), and the lifesavers of pt01 for the fast line. Everyone is a stranger of
    // the learner's age or so: você, or no "you" at all, as Brazilians say it in the street. A bare "Desculpa!" to
    // get past and a bare "Com licença!" after bumping into someone are the two mix-ups pt31 warns about: not taken)
    unlock: ['pt08', 'pt31'],
    title: { en: 'Excuse me!', he: 'סליחה!' },
    role: { en: 'A busy morning in Rio, and you are out on your own. Everyone you meet is a stranger.', he: 'בוקר עמוס בריו, ואתם מסתובבים לבד. כל מי שאתם פוגשים זר לכם.' },
    turns: [
      {
        // a man on the phone, at the top of the stairs out of the metro (alô: the phone's hello)
        app: ['Alô? Oi, Ana! Tudo bem? Tô aqui, tô aqui…', 'Alô? Oi, Pedro! Tudo ótimo… Sim, sim, tô aqui…'],
        task: { en: 'A man talking on his phone is standing right in your way, at the top of the metro stairs. Ask to get past.', he: 'גבר שמדבר בטלפון עומד לכם בדיוק בדרך, בראש המדרגות של המטרו. בקשו לעבור.' },
        accept: [
          'pt10:com_licenca',
          { t: 'Com licença!', alt: lead(['', 'Desculpa, ', 'Oi, ', 'Ô, '], ['Com licença!', 'Licença!', 'Com licença, por favor.', 'Licença, por favor.', 'Com licença, moço.', 'Licença, moço!'])
            .concat(['Com licença, desculpa.', 'Moço, com licença!', 'Por favor, com licença.', 'Com licença, com licença!', 'Com licença, posso passar?', 'Licença, posso passar?']) },
        ],
        model: 'Com licença!',
      },
      {
        app: ['Ah, desculpa! Pode passar.', 'Opa! Desculpa, pode passar.'],
        task: { en: 'He steps aside. Thank him.', he: 'הוא זז הצידה. הודו לו.' },
        accept: [
          'pt01:obrigado',
          'pt01:obrigada',
          'pt31:valeu',
          'pt31:muito_obrigado',
          'pt31:muito_obrigada',
          'pt31:beleza_valeu',
          { t: 'Valeu!', alt: [...lead(['', 'Tudo bem! ', 'Tudo bem, ', 'Não foi nada! ', 'Imagina! ', 'Beleza! '], THANK), 'Obrigado, moço!', 'Obrigada, moço!', 'Valeu, moço!'] },
          // (answering his sorry, and no more: as natural, and as polite)
          { t: 'Não foi nada!', alt: ['Tudo bem!', 'Imagina!', 'Não foi nada, não.', 'Tudo bem, não foi nada.', 'Imagina, tudo bem!', 'Beleza!'] },
        ],
        model: 'Valeu!',
      },
      {
        app: ['Ai! Cuidado!', 'Ai! Ei, cuidado!'],
        task: { en: 'You walk on, looking at your phone, and bump into a woman. Say sorry — you did not mean to.', he: 'אתם ממשיכים ללכת עם העיניים בטלפון, ונתקלים באישה. אמרו סליחה — לא התכוונתם.' },
        accept: [
          'pt31:desculpa_foi_sem_querer',
          'pt10:desculpa',
          'pt31:foi_mal',
          { t: 'Desculpa!', alt: both(lead(['', 'Ai, ', 'Ai! ', 'Nossa, ', 'Opa, '], ['Desculpa!', 'Desculpa, desculpa!', 'Desculpe!', 'Me desculpa!', 'Me desculpe!', 'Desculpa, foi mal!', 'Foi mal, desculpa!',
            'Desculpa, foi sem querer.', 'Foi sem querer!', 'Foi sem querer, desculpa!', 'Desculpa! Tudo bem?', 'Desculpa, tudo bem?', 'Desculpa, foi sem querer! Tudo bem?', 'Perdão!', 'Desculpa, perdão!',
            'Foi mal!', 'Desculpa! Você está bem?', 'Desculpa, tá tudo bem?'])) },
        ],
        model: 'Desculpa, foi sem querer!',
      },
      {
        app: ['Não foi nada, tudo bem.', 'Tudo bem, tudo bem. Não foi nada.'],
        task: { en: 'She is fine. You are a little lost: ask her where the beach is.', he: 'היא בסדר. אתם קצת אבודים: שאלו אותה איפה החוף.' },
        accept: [
          { t: 'Com licença, onde fica a praia?', alt: WHERE_BEACH },
        ],
        model: 'Com licença, onde fica a praia?',
      },
      {
        // said fast, with words the learner has not met (fácil, depois, vira)
        app: ['A praia? É fácil: segue em frente e depois à direita!', 'A praia? Segue em frente e depois vira à direita, tá?'],
        task: { en: 'That went by fast. Ask her to say it again, more slowly.', he: 'זה עבר מהר. בקשו שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          { t: 'Mais devagar, por favor.', alt: lead(['', 'Desculpa, ', 'Desculpa! ', 'Desculpa, não entendo. ', 'Não entendo. '], ['Mais devagar, por favor.', 'Fala mais devagar, por favor.', 'Fale mais devagar, por favor.',
            'Mais devagar.', 'Fala mais devagar.', 'Pode falar mais devagar?', 'Pode falar mais devagar, por favor?', 'Pode repetir?', 'Pode repetir, por favor?', 'Pode repetir mais devagar?',
            'Mais uma vez, por favor.', 'De novo, por favor.', 'Como?', 'A praia? Mais devagar, por favor.'])
            .concat(['Desculpa, não entendo.', 'Não entendo.', 'Eu não entendo.', 'Não estou entendendo.', 'Desculpa?', 'Não entendi.', 'Desculpa, não entendi.']) },
          'pt01:sos_fala_devagar',
          'pt07:mais_devagar',
          'pt01:sos_nao_entendo',
        ],
        model: 'Mais devagar, por favor.',
      },
      {
        app: ['Segue em frente… e depois à direita.', 'Segue em frente… e depois vira à direita.'],
        task: { en: 'Now you have it. Ask her whether it is near.', he: 'עכשיו הבנתם. שאלו אותה אם זה קרוב.' },
        accept: [
          'pt08:fica_perto',
          { t: 'Fica perto daqui?', alt: lead(['', 'Tá. ', 'Tá bom. ', 'Obrigado! ', 'Obrigada! ', 'Valeu! ', 'Em frente e à direita? ', 'À direita? ', 'Entendi! ', 'Ah, tá! '],
            ['Fica perto daqui?', 'Fica perto?', 'É perto?', 'É perto daqui?', 'A praia fica perto daqui?', 'A praia fica perto?', 'A praia é perto?', 'A praia é perto daqui?', 'É longe?', 'Fica longe?', 'É longe daqui?']) },
        ],
        model: 'Fica perto daqui?',
      },
      {
        app: ['Fica, sim! Pertinho daqui.', 'Fica, fica! É pertinho.'],
        task: { en: 'It is close. Thank her, and say goodbye.', he: 'זה קרוב. הודו לה, והיפרדו.' },
        // (a thanks in every answer — a goodbye alone thanks no one — and no boa tarde on a morning)
        accept: [
          { t: 'Valeu! Tchau!', alt: [...goodbyes('Ótimo! ', 'Que bom! ', 'Ah, tá! ').filter((x) => !/tarde/.test(x) && /obrigad|valeu/i.test(x)), ...lead(['', 'Ótimo! ', 'Que bom! '], THANK), 'Beleza, valeu!', 'Valeu! Tchau, bom dia!'] },
          'pt01:obrigado',
          'pt01:obrigada',
          'pt31:valeu',
          'pt31:muito_obrigado',
          'pt31:muito_obrigada',
          'pt31:beleza_valeu',
        ],
        model: 'Valeu! Tchau!',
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
    unlock: ['pt09', 'pt11', 'pt21', 'pt22'],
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
  {
    id: 'pt-restaurante',
    unlock: ['pt10', 'pt21', 'pt32'],
    title: { en: 'Dinner at a restaurant', he: 'ארוחת ערב במסעדה' },
    role: { en: 'You are having dinner with a friend at a restaurant by the sea in Salvador. The waiter says vocês to the two of you.', he: 'אתם אוכלים ארוחת ערב עם חבר במסעדה ליד הים בסלבדור. המלצר פונה לשניכם ב-vocês.' },
    turns: [
      {
        app: ['Boa noite! Mesa pra quantos?', 'Boa noite, tudo bem? Pra quantos?'],
        task: { en: 'Ask for a table for two: you and your friend.', he: 'בקשו שולחן לשניים: אתם והחבר שלכם.' },
        accept: [
          {
            t: 'Pra dois, por favor.',
            alt: lead(['', 'Tudo bem! ', 'Tudo bem, e você? '], para(['Pra dois.', 'Dois.', 'Somos dois.', 'A gente é dois.', 'Uma mesa pra dois.', 'Mesa pra dois.', 'Eu queria uma mesa pra dois.',
              'Queria uma mesa pra dois.', 'Tem mesa pra dois?', 'Tem uma mesa pra dois?', 'Pra dois, a gente.', 'É pra dois.'])),
          },
          'pt10:tem_mesa',
        ],
        model: 'Pra dois, por favor.',
      },
      {
        // a word the learner cannot know (moqueca, the fish stew of Bahia): asking what it is answers the turn
        app: ['Pra dois, claro. Podem sentar aqui. Hoje o prato do dia é moqueca!', 'Claro! E hoje o prato do dia é moqueca, viu?'],
        task: { en: 'The waiter recommends a dish with a name you do not know. Ask what it is.', he: 'המלצר ממליץ על מנה עם שם שאתם לא מכירים. שאלו מה זה.' },
        repair: true,
        accept: [
          {
            t: 'Moqueca? O que é isso?',
            alt: lead(['', 'Moqueca? ', 'Desculpa, ', 'Desculpa, moqueca? ', 'Como? ', 'Hmm… ', 'Obrigado! ', 'Obrigada! '], ['O que é moqueca?', 'O que é isso?', 'O que é isso, moqueca?', 'O que é a moqueca?', 'O que quer dizer moqueca?',
              'O que quer dizer isso?', 'O que isso quer dizer?', 'O que significa moqueca?', 'O que significa isso?', 'Moqueca quer dizer o quê?', 'Moqueca é o quê?', 'É o quê?', 'Isso é o quê?',
              'Como assim, moqueca?', 'Não sei o que é moqueca.', 'Não sei o que é isso.', 'Não entendi. O que é moqueca?', 'Moqueca?', 'O que é que é moqueca?', 'O que é uma moqueca?']),
          },
          'pt13:o_que_e_isso',
          'pt09:o_que_quer_dizer',
          'pt13:como_assim',
        ],
        model: 'Moqueca? O que é isso?',
      },
      {
        app: ['É peixe com leite de coco. É muito bom!', 'É um prato da Bahia: peixe com leite de coco. O melhor da casa!'],
        task: { en: 'Moqueca is fish cooked in coconut milk, and one is enough for two. Order one — or first ask how much it is.', he: 'מוקקה היא דג מבושל בחלב קוקוס, ומנה אחת מספיקה לשניים. הזמינו אחת — או קודם שאלו כמה היא עולה.' },
        accept: [
          { t: 'Vou querer a moqueca, por favor.', alt: lead(['', 'Que bom! ', 'Ótimo! ', 'Ah, tá! ', 'Entendi! ', 'Então ', 'Então tá! ', 'Nossa! ', 'Tá bom. ', 'Hmm! '], ORDER) },
          {
            t: 'Quanto é a moqueca?',
            alt: lead(['', 'Hmm. ', 'E ', 'Entendi. ', 'Ah, tá. ', 'Que bom! ', 'Tá. '], para(['Quanto é a moqueca?', 'Quanto custa a moqueca?', 'Quanto é?', 'Quanto custa?', 'A moqueca é quanto?', 'A moqueca custa quanto?',
              'Quanto tá a moqueca?', 'Quanto fica?', 'Quanto fica a moqueca?', 'É caro?', 'É muito caro?', 'Quanto é a moqueca pra dois?', 'Quanto é pra dois?', 'Quanto custa a moqueca pra dois?'])),
          },
          'pt06:quanto_custa',
        ],
        // the price first: then the order
        next: { 0: 4, 1: 3, 2: 3 },
        model: 'Vou querer a moqueca, por favor.',
      },
      {
        app: ['Pra dois, é cem reais.', 'Cem reais, e dá pra dois.'],
        task: { en: 'That is fine. Order it.', he: 'זה בסדר. הזמינו אותה.' },
        accept: [
          { t: 'Tá bom. Vou querer a moqueca.', alt: lead(['', 'Tá bom. ', 'Pode ser. ', 'Tudo bem. ', 'Então ', 'Tá. ', 'Ótimo! ', 'Que bom! ', 'Ah, tá. ', 'Cem? Tá bom. ', 'Tá bom, então. ', 'Tá ótimo. '], ORDER) },
          'pt22:pode_ser',
        ],
        model: 'Tá bom. Vou querer a moqueca.',
      },
      {
        // later: the meal is over
        app: ['Estava tudo bom?', 'E aí, estava tudo bom?'],
        task: { en: 'Later: the meal is over. Say it was very good, and ask for the bill.', he: 'מאוחר יותר: הארוחה נגמרה. אמרו שהיה טוב מאוד, ובקשו את החשבון.' },
        accept: [
          {
            t: 'Estava ótimo! A conta, por favor.',
            alt: lead(['Estava ótimo! ', 'Estava tudo ótimo! ', 'Tudo ótimo! ', 'Estava muito bom! ', 'Muito bom! ', 'Estava tudo bom! ', 'Estava tudo muito bom! ', 'Tava ótimo! ', 'Tava muito bom! ',
              'Tava tudo ótimo! ', 'Estava uma delícia! ', 'Uma delícia! ', 'Estava, sim! ', 'Ótimo! ', 'Nossa, estava ótimo! ', 'Estava ótimo, obrigado! ', 'Estava ótimo, obrigada! ', 'Tudo ótimo, obrigado! ',
              'Tudo ótimo, obrigada! ', 'Muito bom, obrigado! ', 'Muito bom, obrigada! ', 'Estava bom! ', 'Sim! ', 'Gostei muito! ', 'Foi ótimo! ', 'Foi tudo ótimo! '],
            ['A conta.', 'Pode trazer a conta?', 'Pode me trazer a conta?', 'Me traz a conta?', 'Traz a conta?', 'Me vê a conta.', 'Moço, a conta.', 'Eu queria a conta.', 'Queria a conta.', 'Pode ver a conta?']),
          },
          'pt10:pode_trazer_a_conta',
          'pt32:moco_a_conta',
          'pt04:a_conta',
        ],
        model: 'Estava ótimo! A conta, por favor.',
      },
      {
        app: ['Claro. Pode incluir os dez por cento?', 'É pra já. Posso incluir os dez por cento?'],
        task: { en: 'He asks whether to add the usual 10% for service. Say yes — and ask whether you can split the bill.', he: 'הוא שואל אם להוסיף את עשרת האחוזים הרגילים על השירות. אמרו שכן — ושאלו אם אפשר לחלק את החשבון.' },
        accept: [
          {
            t: 'Pode, sim. Dá pra dividir a conta?',
            alt: lead(['', 'Pode, sim. ', 'Pode. ', 'Claro. ', 'Pode incluir. ', 'Pode incluir, sim. ', 'Claro, pode. ', 'Pode, claro. ', 'Tá bom. ', 'Pode, sim, e ', 'Sim, e ', 'Pode. E ', 'Claro. E ',
              'Pode incluir. E '],
            para(['Dá pra dividir a conta?', 'Pode dividir a conta?', 'A gente pode dividir a conta?', 'Podemos dividir a conta?', 'Dá pra dividir?', 'Pode dividir?', 'Dá pra dividir em dois?',
              'Pode dividir em dois?', 'Dá pra dividir a conta em dois?', 'Pode dividir a conta em dois?', 'Dá pra dividir por dois?', 'Dá pra dividir a conta por dois?', 'Posso dividir a conta?',
              'Eu queria dividir a conta.', 'A gente quer dividir a conta.', 'A gente pode dividir?'])),
          },
          'pt32:da_pra_dividir_a_conta',
        ],
        model: 'Pode, sim. Dá pra dividir a conta?',
      },
      {
        // (cada: the gist is enough)
        app: ['Dá, sim: fica cinquenta e cinco pra cada um. Débito ou crédito?', 'Pode, sim. Cinquenta e cinco cada um. Vai pagar como?'],
        task: { en: 'Pay your half: by card — or in cash.', he: 'שלמו את החצי שלכם: בכרטיס — או במזומן.' },
        accept: [
          {
            t: 'No crédito, por favor.',
            alt: lead(['', 'Tá bom. ', 'Tá. '], ['No crédito.', 'Crédito.', 'No débito.', 'Débito.', 'No cartão.', 'Cartão.', 'Com cartão.', 'Vou pagar no cartão.', 'Vou pagar no crédito.', 'Vou pagar no débito.',
              'Vou pagar com cartão.', 'No cartão de crédito.', 'Cartão de crédito.', 'Vou pagar no cartão de crédito.', 'No cartão de débito.', 'Cartão de débito.', 'Pode ser no crédito.', 'Pode ser no débito.',
              'Pode ser no cartão.', 'No Pix.', 'Pix.', 'Vou pagar no Pix.', 'Pode ser no Pix?', 'Pode ser no Pix.', 'Crédito, pode ser.']),
          },
          'pt32:no_credito',
          'pt32:posso_pagar_no_pix',
          'pt21:posso_pagar_com_cartao',
          {
            t: 'Em dinheiro.',
            alt: lead(['', 'Tá bom. ', 'Tá. '], ['Em dinheiro.', 'Vou pagar em dinheiro.', 'Eu vou pagar em dinheiro.', 'Dinheiro.', 'Pode ser em dinheiro?',
              'Pode ser em dinheiro.', 'Em dinheiro. Tá aqui.', 'Tá aqui, em dinheiro.', 'Aqui, em dinheiro.', 'Eu pago em dinheiro.', 'Pago em dinheiro.']),
          },
          'pt32:em_dinheiro',
        ],
        // in cash: the change, not the receipt
        next: { 4: 8, 5: 8 },
        model: 'No crédito, por favor.',
      },
      {
        app: ['Beleza… Pronto! CPF na nota?', 'Tá bom… Pronto. Vai querer CPF na nota?'],
        task: { en: 'Paid. Now he asks whether you want your Brazilian tax number on the receipt. You have none: say no, there is no need.', he: 'שולם. עכשיו הוא שואל אם אתם רוצים מספר מס ברזילאי על הקבלה. אין לכם כזה: אמרו שלא, אין צורך.' },
        accept: [
          {
            t: 'Não, não precisa.',
            alt: ['Não, obrigado.', 'Não, obrigada.', 'Não.', 'Não, valeu.', 'Não precisa, obrigado.', 'Não precisa, obrigada.', 'Não, não precisa, obrigado.', 'Não, não precisa, obrigada.',
              'Não, obrigado. Não precisa.', 'Não, obrigada. Não precisa.', 'Não, sem CPF.', 'Sem CPF, obrigado.', 'Sem CPF, obrigada.', 'Sem CPF.', 'Não tenho CPF.', 'Não, eu não tenho CPF.', 'Eu não tenho CPF.',
              'Não, não tenho.', 'Não tenho.', 'Não, eu não tenho.', 'Não, não tenho CPF.', 'Não tenho CPF, obrigado.', 'Não tenho CPF, obrigada.'],
          },
          'pt21:nao_precisa',
        ],
        // (the cash branch is next: on to the goodbye)
        next: { 0: 9, 1: 9 },
        model: 'Não, não precisa.',
      },
      {
        app: ['Aqui está o seu troco: cinco reais.', 'Tá aqui o troco, cinco reais.'],
        task: { en: 'He brings your change. Tell him to keep it.', he: 'הוא מביא לכם את העודף. אמרו לו להשאיר אותו אצלו.' },
        accept: [
          'pt32:pode_ficar_com_o_troco',
          {
            t: 'Pode ficar com o troco.',
            alt: lead(['', 'Obrigado! ', 'Obrigada! ', 'Não precisa. ', 'Valeu! ', 'Não, ', 'Não, obrigado. ', 'Não, obrigada. ', 'Tá bom. ', 'Imagina! '], para(['Pode ficar com o troco.', 'Fica com o troco.',
              'Pode ficar.', 'Fica.', 'Fica pra você.', 'Pode ficar pra você.', 'É pra você.', 'Pode ficar com ele.', 'Fica com ele.', 'O troco é pra você.'])),
          },
        ],
        model: 'Pode ficar com o troco.',
      },
      {
        app: ['Muito obrigado! Boa noite, e voltem sempre!', 'Valeu! Uma boa noite pra vocês!'],
        task: { en: 'Wish him a good night too, and say goodbye.', he: 'אחלו גם לו לילה טוב, ונפרדו.' },
        accept: [
          {
            t: 'Igualmente! Até logo!',
            alt: [...para(lead(['', 'Igualmente! ', 'Pra você também! ', 'Boa noite! ', 'Obrigado! ', 'Obrigada! ', 'Valeu! ', 'Muito obrigado! ', 'Muito obrigada! ', 'Obrigado, ', 'Obrigada, '],
              ['Até logo!', 'Tchau!', 'Até mais!', 'Boa noite!', 'Igualmente!', 'Boa noite pra você também!', 'Pra você também!', 'Boa noite, até logo!', 'Tchau, boa noite!', 'Até a próxima!', 'Tchau, até mais!'])),
            'Obrigado!', 'Obrigada!', 'Muito obrigado!', 'Muito obrigada!', 'Valeu!', 'Igualmente! Boa noite!'],
          },
          'pt31:igualmente',
          'pt01:boa_noite',
          'pt10:ate_logo',
          'pt01:tchau',
          'pt31:tchau_ate_mais',
        ],
        model: 'Igualmente! Até logo!',
      },
    ],
  },
  {
    id: 'pt-pousada',
    unlock: ['pt09', 'pt21', 'pt34'],
    title: { en: 'A problem in the room', he: 'בעיה בחדר' },
    role: { en: 'You are staying at a small pousada, a guesthouse, in Paraty. Something is wrong in your room, so you go down to the front desk. It is late in the evening.', he: 'אתם מתארחים בפוזאדה קטנה, בית הארחה, בפראטי. משהו לא בסדר בחדר, אז אתם יורדים לדלפק הקבלה. ערב מאוחר.' },
    turns: [
      {
        app: ['Boa noite! Posso ajudar?', 'Oi, boa noite! Tudo bem?'],
        task: { en: 'Say there is a problem in your room: the shower is not working — or the air conditioning will not come on.', he: 'אמרו שיש בעיה בחדר: המקלחת לא עובדת — או שהמזגן לא נדלק.' },
        accept: [
          'pt34:o_chuveiro_nao_esta_funcionando',
          { t: 'Boa noite! O chuveiro do meu quarto não está funcionando.', alt: SHOWER },
          'pt34:nao_tem_agua_quente',
          'pt34:o_ar_nao_liga',
          { t: 'Boa noite! O ar-condicionado do meu quarto não liga.', alt: AIR },
        ],
        // the air conditioning: its own question
        next: { 3: 2, 4: 2 },
        model: 'Boa noite! O chuveiro do meu quarto não está funcionando.',
      },
      {
        app: ['O chuveiro? Não tem água quente, é isso?', 'Ih… Não está saindo água quente?'],
        task: { en: 'Say yes, that is it: there is no hot water at all.', he: 'אמרו שכן, זה העניין: אין בכלל מים חמים.' },
        accept: [
          {
            t: 'Isso. Não tem água quente.',
            alt: lead(['', 'Isso. ', 'Isso! ', 'É isso. ', 'Sim. ', 'É. ', 'Pois é. ', 'Pois é! ', 'Isso, ', 'É, ', 'Não, ', 'Não. ', 'Isso mesmo. '], both(['Não tem água quente.', 'Não sai água quente.',
              'Não está saindo água quente.', 'A água não está quente.', 'Não tem água quente no chuveiro.', 'O chuveiro não tem água quente.', 'Não tem água quente nenhuma.', 'Não sai água quente nenhuma.'])),
          },
          'pt34:nao_tem_agua_quente',
          { t: 'Isso.', alt: both(['Sim.', 'É isso.', 'É, sim.', 'Isso mesmo.', 'Sim, é isso.', 'Pois é.', 'É isso mesmo.', 'Isso aí.', 'Não tem.', 'Não, não tem.', 'Não está.', 'Não, não está.', 'Não sai.', 'Não, não sai.']) },
        ],
        next: { 0: 3, 1: 3, 2: 3 },
        model: 'Isso. Não tem água quente.',
      },
      {
        // (tentou, controle: the gist is enough)
        app: ['O ar não liga? Você tentou o controle?', 'O ar-condicionado? Não liga mesmo?'],
        task: { en: 'Say no, it really will not come on.', he: 'אמרו שלא, הוא באמת לא נדלק.' },
        accept: [
          {
            t: 'Não, não liga.',
            alt: lead(['', 'Sim, mas ', 'Tentei, mas ', 'Liguei, mas ', 'Sim. Mas ', 'Pois é. ', 'Pois é, ', 'Não. '], both(['Não liga.', 'Não liga mesmo.', 'Ele não liga.', 'Não funciona.', 'Não está funcionando.',
              'Não está ligando.', 'Ele não funciona.', 'Ele não está funcionando.', 'Não liga, não.', 'O ar não liga.', 'Não, não liga mesmo.', 'Não, ele não liga.', 'Não, não funciona.', 'Não, não está funcionando.'])),
          },
          'pt34:o_ar_nao_liga',
        ],
        next: { 0: 3, 1: 3 },
        model: 'Não, não liga.',
      },
      {
        app: ['Desculpa! Amanhã cedo eu vou mandar alguém pra ver, tá bom?', 'Nossa, desculpa. Amanhã de manhã vem alguém pra ver.'],
        task: { en: 'Tomorrow is too late for you. Ask whether they can send someone now.', he: 'מחר זה מאוחר מדי בשבילכם. שאלו אם אפשר לשלוח מישהו עכשיו.' },
        accept: [
          {
            t: 'Pode mandar alguém agora?',
            alt: lead(['', 'Amanhã? ', 'Mas ', 'Hmm… ', 'Ah, não… ', 'Amanhã é muito tarde. ', 'Amanhã é tarde. ', 'Amanhã? Mas ', 'Nossa! ', 'Tá, mas ', 'Tudo bem, mas ', 'É muito tarde. '],
              para(['Pode mandar alguém agora?', 'Pode mandar alguém pra ver agora?', 'Pode mandar alguém hoje?', 'Pode mandar alguém hoje à noite?', 'Dá pra mandar alguém agora?', 'Dá pra mandar alguém hoje?',
                'Não dá pra mandar alguém agora?', 'Você pode mandar alguém agora?', 'Não pode ser agora?', 'Não pode ser hoje?', 'Não dá pra ser agora?', 'Não dá pra ser hoje?', 'Agora não dá?', 'Hoje não dá?',
                'Alguém pode ver agora?', 'Pode ser agora?', 'Pode ser hoje?', 'Pode mandar alguém pra ver hoje?', 'Dá pra ver agora?', 'Pode ver agora?'])),
          },
        ],
        model: 'Pode mandar alguém agora?',
      },
      {
        // said fast, with words the learner has not met (ninguém, quinto)
        app: ['Agora? Agora não tem ninguém aqui… Mas tem um quarto livre no quinto andar. Quer?', 'Agora não dá, não tem ninguém… Mas tem um quarto livre no quinto andar, viu? Você quer?'],
        task: { en: 'That was fast. Ask them to say it again, more slowly.', he: 'זה היה מהר. בקשו שיגידו את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          'pt09:pode_falar_mais_devagar',
          {
            t: 'Desculpa, pode repetir mais devagar?',
            alt: lead(['', 'Desculpa, ', 'Desculpe, ', 'Como? ', 'Nossa! '], ['Pode repetir mais devagar?', 'Pode repetir mais devagar, por favor?', 'Pode repetir, por favor?', 'Pode repetir?', 'Pode falar mais devagar?',
              'Mais devagar, por favor.', 'Fala mais devagar, por favor.', 'Fale mais devagar, por favor.', 'Não entendi.', 'Não entendi. Pode repetir?', 'Mais uma vez, por favor.', 'Mais uma vez, mais devagar.',
              'Mais devagar.', 'Não entendi. Pode repetir mais devagar?']),
          },
          'pt09:pode_repetir',
        ],
        model: 'Desculpa, pode repetir mais devagar?',
      },
      {
        app: ['Agora não tem ninguém. Mas tem um quarto livre, no quinto andar. Quer?', 'Agora não dá. Mas tem um quarto livre, no quinto andar. Você quer?'],
        task: { en: 'They offer you a free room on the fifth floor. Take it — or say no thanks, tomorrow is fine.', he: 'מציעים לכם חדר פנוי בקומה החמישית. קחו אותו — או אמרו לא תודה, מחר זה בסדר.' },
        accept: [
          {
            t: 'Quero, sim!',
            alt: ['Quero!', 'Quero, sim.', 'Sim, quero.', 'Sim, por favor.', 'Sim, quero, por favor.', 'Quero, sim, por favor.', 'Claro!', 'Claro, quero!', 'Sim!', 'Sim, pode ser.', 'Pode ser!', 'Beleza!', 'Ótimo!',
              'Que bom!', 'Que bom! Quero, sim.', 'Ótimo! Quero, sim.', 'Quero, sim. Obrigado!', 'Quero, sim. Obrigada!', 'Vou querer.', 'Eu quero.', 'Eu quero, sim.', 'Sim, eu quero.', 'Quero, por favor.',
              'Tá bom!', 'Tá ótimo!', 'Quero o quarto, sim.', 'Quero esse quarto.', 'Sim, quero esse quarto.', 'Quero, sim! Muito obrigado!', 'Quero, sim! Muito obrigada!', 'Claro que sim!', 'Sim, claro!'],
          },
          'pt22:pode_ser',
          {
            t: 'Não precisa. Amanhã está bom.',
            alt: lead(['', 'Não, obrigado. ', 'Não, obrigada. ', 'Não, tudo bem. ', 'Não precisa. ', 'Tudo bem. ', 'Não, '], both(['Amanhã está bom.', 'Amanhã de manhã está bom.', 'Amanhã cedo está bom.', 'Então amanhã.',
              'Fico no meu quarto.', 'Eu fico no meu quarto.', 'Amanhã está ótimo.'])).concat(['Não precisa, obrigado.', 'Não precisa, obrigada.', 'Não, obrigado.', 'Não, obrigada.', 'Não, tudo bem.', 'Não, não precisa.',
              'Não quero, obrigado.', 'Não quero, obrigada.', 'Tudo bem, amanhã então.', 'Não, não quero.']),
          },
          'pt21:nao_precisa',
        ],
        // no: the repair waits for the morning
        next: { 2: 7, 3: 7 },
        model: 'Quero, sim!',
      },
      {
        app: ['Ótimo! É o quarto cinquenta e um. Aqui está a chave.', 'Beleza! Quarto cinquenta e um. Tá aqui a chave.'],
        task: { en: 'Say the room number back, to check.', he: 'חזרו על מספר החדר, כדי לוודא.' },
        accept: [
          {
            t: 'O quarto cinquenta e um?',
            alt: lead(['', 'Tá. ', 'Tá bom. ', 'Obrigado. ', 'Obrigada. ', 'Beleza. ', 'Ótimo! ', 'Valeu! '], ['Cinquenta e um?', 'O cinquenta e um?', 'Quarto cinquenta e um?', 'O quarto cinquenta e um?', 'É o cinquenta e um?',
              'É o quarto cinquenta e um?', 'Cinquenta e um, no quinto andar?', 'O quarto cinquenta e um, no quinto andar?', 'O 51?', '51?', 'Quarto 51?', 'O quarto 51?', 'Cinquenta e um, né?',
              'O cinquenta e um, né?', 'Cinquenta e um.', 'Quarto cinquenta e um.', 'O quarto cinquenta e um.']),
          },
        ],
        // (the other branch is next: on to the goodbye)
        next: { 0: 8 },
        model: 'O quarto cinquenta e um?',
      },
      {
        app: ['Então tá. Amanhã às oito vem alguém pra ver, combinado?', 'Tá bom. Amanhã cedo eu vou mandar alguém, combinado?'],
        task: { en: 'Agree: tomorrow morning is fine.', he: 'הסכימו: מחר בבוקר זה בסדר.' },
        accept: [
          {
            t: 'Combinado!',
            alt: both(['Combinado.', 'Tá combinado!', 'Tá bom.', 'Tá bom!', 'Beleza!', 'Beleza.', 'Então tá.', 'Pode ser.', 'Às oito tá ótimo.', 'Às oito tá bom.', 'Tá ótimo.', 'Ótimo.', 'Tudo bem.',
              'Sim, combinado.', 'Sim, tá bom.', 'Combinado, às oito.', 'Tá bom, às oito.', 'Amanhã às oito, combinado.', 'Tá bom. Até amanhã!', 'Combinado! Até amanhã!', 'Fechado!', 'Sim, combinado!', 'Combinado, obrigado!', 'Combinado, obrigada!']),
          },
          'pt17:beleza',
          'pt17:entao_ta',
          'pt22:pode_ser',
        ],
        model: 'Combinado!',
      },
      {
        app: ['Boa noite, e mais uma vez, desculpa!', 'Desculpa mais uma vez, viu? Boa noite!'],
        task: { en: 'Say it is no problem, and wish them a good night.', he: 'אמרו שאין בעיה, ואחלו להם לילה טוב.' },
        accept: [
          {
            t: 'Não tem problema. Boa noite!',
            alt: [...lead(['', 'Não tem problema. ', 'Sem problema. ', 'Tudo bem. ', 'Não foi nada. ', 'Imagina! ', 'Imagina. ', 'Tudo certo. ', 'Não tem problema! ', 'Sem problema! ', 'Tudo bem! ',
              'Obrigado! ', 'Obrigada! ', 'Valeu! ', 'Imagina, não tem problema. '], ['Boa noite!', 'Boa noite, obrigado!', 'Boa noite, obrigada!', 'Obrigado, boa noite!', 'Obrigada, boa noite!', 'Até amanhã!',
              'Boa noite, até amanhã!', 'Tchau, boa noite!', 'Tchau!', 'Até logo!', 'Obrigado!', 'Obrigada!', 'Valeu!']),
            'Não tem problema.', 'Sem problema.', 'Tudo bem.', 'Imagina!', 'Não foi nada.', 'Imagina, não foi nada.', 'Imagina, não tem problema!'],
          },
          'pt20:nao_tem_problema',
          'pt31:nao_foi_nada',
          'pt01:boa_noite',
        ],
        model: 'Não tem problema. Boa noite!',
      },
    ],
  },
  {
    id: 'pt-telefone',
    unlock: ['pt11', 'pt14', 'pt35'],
    title: { en: 'A phone call', he: 'שיחת טלפון' },
    role: { en: 'It is evening, and you are phoning your friend Pedro at home. If his mother answers, speak to her formally (a senhora).', he: 'ערב, ואתם מתקשרים הביתה לחבר שלכם פדרו. אם אמא שלו עונה, פנו אליה בנימוס (a senhora).' },
    turns: [
      {
        // (pizzaria: the gist is enough)
        app: ['Alô? Pizzaria Bom Sabor, boa noite!', 'Pizzaria Bella Napoli, boa noite! Pois não?'],
        task: { en: 'A pizzeria answers: you dialled the wrong number. Say sorry, wrong number.', he: 'עונה פיצרייה: חייגתם למספר הלא נכון. אמרו סליחה, טעות במספר.' },
        accept: [
          'pt35:foi_engano',
          {
            t: 'Desculpa, foi engano.',
            alt: lead(['', 'Ah, ', 'Ih, ', 'Opa! ', 'Pizzaria? ', 'Nossa! ', 'Ops! ', 'Pizzaria? Ih, '], ['Desculpa, foi engano.', 'Desculpe, foi engano.', 'Foi engano, desculpa.', 'Foi engano.', 'É engano.',
              'Desculpa, é engano.', 'Desculpa, número errado.', 'Número errado, desculpa.', 'Desculpa, foi engano. Boa noite!', 'Foi engano. Desculpa!', 'Desculpa, foi engano. Tchau!', 'Desculpa, liguei errado.',
              'Liguei errado, desculpa.', 'Desculpa, eu liguei errado.', 'Foi mal, foi engano.']),
          },
        ],
        model: 'Desculpa, foi engano.',
      },
      {
        // later: the number dialled right
        app: ['Alô?', 'Alô, quem fala?'],
        task: { en: 'You dial again. This time Pedro\'s mother answers. Say good evening, say who you are, and ask whether Pedro is in.', he: 'אתם מחייגים שוב. הפעם עונה אמא של פדרו. אמרו ערב טוב, אמרו מי אתם, ושאלו אם פדרו נמצא.' },
        accept: [
          {
            slot: 'name',
            t: 'Boa noite! Aqui é Dani. O Pedro está?',
            // (Boa noite! or Oi! in front the grader takes as it is. Every wording with a name in it costs the grader
            // time, so the Alô some callers say back, and the "Meu nome é" that is no phone wording, go before fewer.)
            alt: [...lead(['Aqui é Dani. ', 'Aqui é o Dani. ', 'Aqui é a Dani. ', 'É Dani. ', 'É o Dani. ', 'É a Dani. ', 'Aqui é o Dani, amigo do Pedro. ', 'Aqui é a Dani, amiga do Pedro. ',
              'É o Dani, amigo do Pedro. ', 'É a Dani, amiga do Pedro. '], ['O Pedro está?', 'O Pedro tá?', 'O Pedro está aí?', 'O Pedro tá aí?', 'O Pedro está em casa?', 'Posso falar com o Pedro?',
              'Eu queria falar com o Pedro.', 'Queria falar com o Pedro.']),
            ...lead(['Aqui é o Dani, amigo do Pedro. ', 'Aqui é a Dani, amiga do Pedro. ', 'É o Dani, amigo do Pedro. ', 'É a Dani, amiga do Pedro. '], ['Ele está?', 'Ele tá?', 'Ele está aí?']),
            ...lead(['Meu nome é Dani. '], ['O Pedro está?', 'O Pedro tá?', 'Posso falar com o Pedro?']),
            ...lead(['Alô, boa noite! '], lead(['Aqui é Dani. ', 'Aqui é o Dani. ', 'Aqui é a Dani. ', 'É o Dani. ', 'É a Dani. ', 'Aqui é o Dani, amigo do Pedro. ', 'Aqui é a Dani, amiga do Pedro. ',
              'É o Dani, amigo do Pedro. ', 'É a Dani, amiga do Pedro. '], ['O Pedro está?', 'O Pedro tá?', 'Posso falar com o Pedro?'])),
            ...lead(['Alô? '], lead(['Aqui é Dani. ', 'Aqui é o Dani. ', 'Aqui é a Dani. ', 'É o Dani. ', 'É a Dani. '], ['O Pedro está?', 'O Pedro tá?']))],
          },
          'pt35:o_pedro_esta',
          'pt35:aqui_e_o_dani',
          'pt35:aqui_e_a_dani',
          { slot: 'name', t: 'Boa noite! Aqui é Dani.', alt: ['Aqui é Dani.', 'É Dani.', 'Aqui é o Dani.', 'Aqui é a Dani.', 'É o Dani.', 'É a Dani.', 'Alô, aqui é Dani.', 'Alô? Aqui é Dani.',
            'Aqui é o Dani, amigo do Pedro.', 'Aqui é a Dani, amiga do Pedro.'] },
        ],
        // the name not said: she asks for it
        next: { 0: 3, 1: 2, 2: 3, 3: 3, 4: 3 },
        model: 'Boa noite! Aqui é Dani. O Pedro está?',
      },
      {
        app: ['Quem fala?', 'Quem quer falar com ele?'],
        task: { en: 'She asks who is calling. Tell her your name.', he: 'היא שואלת מי מדבר. אמרו לה את השם שלכם.' },
        accept: [
          {
            slot: 'name',
            t: 'Aqui é Dani.',
            alt: ['É Dani.', 'Aqui é o Dani.', 'Aqui é a Dani.', 'É o Dani.', 'É a Dani.', 'Sou eu, Dani.', 'Aqui é o Dani, amigo do Pedro.', 'Aqui é a Dani, amiga do Pedro.', 'É o Dani, amigo do Pedro.',
              'É a Dani, amiga do Pedro.', 'Dani, amigo do Pedro.', 'Dani, amiga do Pedro.', 'Meu nome é Dani.', 'Eu sou o Dani.', 'Eu sou a Dani.', 'Eu sou o Dani, amigo do Pedro.', 'Eu sou a Dani, amiga do Pedro.',
              'O Dani.', 'A Dani.', 'Quem fala é o Dani.', 'Quem fala é a Dani.', 'Sou o Dani.', 'Sou a Dani.', 'Sou o Dani, amigo do Pedro.', 'Sou a Dani, amiga do Pedro.', 'Meu nome é Dani. Sou amigo do Pedro.',
              'Meu nome é Dani. Sou amiga do Pedro.'],
          },
          'pt35:aqui_e_o_dani',
          'pt35:aqui_e_a_dani',
          'pt02:meu_nome',
        ],
        model: 'Aqui é Dani.',
      },
      {
        // said fast, with words the learner has not met (olha, namorada; jogar, pelas)
        app: ['Oi! Olha, o Pedro não está, não. Ele saiu com a namorada e só volta mais tarde.', 'Oi! O Pedro não tá, não. Foi jogar futebol com os amigos, volta lá pelas dez.'],
        task: { en: 'She speaks fast. Ask her to say it again, more slowly.', he: 'היא מדברת מהר. בקשו שתגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          {
            t: 'Desculpa, a senhora pode repetir mais devagar?',
            alt: lead(['', 'Desculpa, ', 'Desculpe, ', 'Como? ', 'Desculpa, como? '], ['A senhora pode repetir mais devagar?', 'A senhora pode repetir, por favor?', 'A senhora pode repetir?',
              'A senhora pode falar mais devagar?', 'A senhora pode falar mais devagar, por favor?', 'Pode repetir mais devagar?', 'Pode repetir mais devagar, por favor?', 'Pode falar mais devagar?', 'Mais devagar, por favor.',
              'Não entendi.', 'Não entendi. Pode repetir?', 'Não entendi. A senhora pode repetir?', 'Mais uma vez, por favor.', 'Mais devagar.', 'Pode repetir?', 'Pode repetir, por favor?']),
          },
          'pt09:pode_falar_mais_devagar',
          'pt09:pode_repetir',
        ],
        model: 'Desculpa, a senhora pode repetir mais devagar?',
      },
      {
        app: ['O Pedro não está. Ele volta mais tarde. Quer deixar recado?', 'O Pedro não está. Ele volta às dez. Quer deixar recado?'],
        task: { en: 'Pedro is out. Ask her to tell him to call you back — or say there is no need: you will call again later.', he: 'פדרו לא בבית. בקשו ממנה שתגיד לו לחזור אליכם — או אמרו שאין צורך: תתקשרו שוב מאוחר יותר.' },
        accept: [
          'pt35:pede_pra_ele_me_ligar',
          {
            t: 'A senhora pode pedir pra ele me ligar?',
            // (the heads only before the plain wordings: every wording costs the grader time)
            alt: [...lead(['', 'Quero, sim. ', 'Quero. ', 'Sim, por favor. ', 'Pode ser. ', 'Que pena. '],
              para(['A senhora pode pedir pra ele me ligar?', 'A senhora pede pra ele me ligar?', 'Pode pedir pra ele me ligar?', 'Pede pra ele me ligar?', 'Pode falar pra ele me ligar?', 'Fala pra ele me ligar?',
                'A senhora fala pra ele me ligar?', 'A senhora pode falar pra ele me ligar?', 'A senhora pode dizer pra ele me ligar?', 'Pode dizer pra ele me ligar?', 'Diz pra ele me ligar?', 'Ele pode me ligar?',
                'Pede pro Pedro me ligar?', 'Pode pedir pro Pedro me ligar?', 'A senhora pede pro Pedro me ligar?', 'A senhora pode pedir pro Pedro me ligar?', 'Pede pra ele ligar pra mim?',
                'Pode pedir pra ele ligar pra mim?'])),
            ...para(['Pede pra ele me ligar mais tarde?', 'Pode pedir pra ele me ligar mais tarde?', 'A senhora pode pedir pra ele me ligar mais tarde?', 'Pede pra ele me ligar amanhã?', 'Ele pode me ligar mais tarde?'])],
          },
          {
            t: 'Não precisa. Eu ligo mais tarde.',
            alt: [...lead(['', 'Não, ', 'Não precisa. ', 'Não, obrigado. ', 'Não, obrigada. ', 'Não precisa, obrigado. ', 'Não precisa, obrigada. ', 'Não, tudo bem. ', 'Tudo bem. ', 'Não, não precisa. ', 'Tá bom. '],
              ['Eu ligo mais tarde.', 'Ligo mais tarde.', 'Eu ligo amanhã.', 'Ligo amanhã.', 'Eu ligo depois.', 'Ligo depois.', 'Eu ligo de novo mais tarde.', 'Eu ligo de novo.', 'Eu ligo às dez.', 'Ligo às dez.']),
            ...lead(['', 'Não, ', 'Não precisa. ', 'Não, obrigado. ', 'Não, obrigada. ', 'Tudo bem. '], para(['Eu mando uma mensagem pra ele.', 'Mando uma mensagem pra ele.', 'Eu mando mensagem pra ele.', 'Eu mando um áudio pra ele.', 'Eu ligo pro celular dele.'])),
            'Não precisa, obrigado.', 'Não precisa, obrigada.', 'Não, obrigado.', 'Não, obrigada.'],
          },
          'pt21:nao_precisa',
        ],
        // no message: straight to the goodbye
        next: { 2: 7, 3: 7 },
        model: 'A senhora pode pedir pra ele me ligar?',
      },
      {
        // the line goes dead in the middle of her sentence
        app: ['Pode deixar, eu falo pra ele. Ele tem o seu…', 'Claro, eu falo pra ele. E ele tem o seu…'],
        task: { en: 'The line goes dead. You call back, and she answers. Say sorry: the call dropped.', he: 'הקו מת. אתם מתקשרים שוב, והיא עונה. אמרו סליחה: השיחה נותקה.' },
        accept: [
          {
            t: 'Alô? Desculpa, a ligação caiu.',
            alt: lead(['', 'Alô? ', 'Alô! ', 'Alô, ', 'Oi! ', 'Oi, ', 'Alô? Aqui é Dani. ', 'Alô? É Dani de novo. ', 'Alô? Sou eu de novo. ', 'Sou eu de novo! ', 'Alô? Sou eu, Dani. '],
              both(['Desculpa, a ligação caiu.', 'A ligação caiu.', 'Caiu a ligação.', 'Desculpa, caiu a ligação.', 'A ligação caiu, desculpa.', 'Desculpe, a ligação caiu.', 'Desculpa, a ligação caiu. Tô sem bateria.',
                'Desculpa, tô sem bateria.', 'Tô sem bateria, desculpa.', 'A ligação caiu. Tô sem bateria.', 'Desculpa! A ligação caiu.', 'A ligação caiu. Desculpa!', 'Meu celular está sem bateria, desculpa.'])),
          },
          'pt35:a_ligacao_caiu',
          'pt35:to_sem_bateria',
        ],
        model: 'Alô? Desculpa, a ligação caiu.',
      },
      {
        app: ['Ah, tudo bem! Ele tem o seu número, né?', 'Sem problema! Ele tem o seu número, né?'],
        task: { en: 'She asks whether Pedro has your number. Say yes — or that you will send it to him on WhatsApp.', he: 'היא שואלת אם יש לפדרו את המספר שלכם. אמרו שכן — או שתשלחו לו אותו בוואטסאפ.' },
        accept: [
          {
            t: 'Tem, sim.',
            alt: ['Tem.', 'Sim, tem.', 'Tem, sim!', 'Sim.', 'Tem, sim. Obrigado!', 'Tem, sim. Obrigada!', 'Sim, ele tem.', 'Ele tem, sim.', 'Ele tem.', 'Sim, ele tem o meu número.', 'Ele tem o meu número.',
              'Ele tem meu número.', 'Tem, sim. Valeu!', 'Claro!', 'Tem, claro!', 'Tem, sim, ele tem.', 'Ele tem, claro.', 'Acho que tem.', 'Acho que sim.'],
          },
          {
            t: 'Eu mando pra ele no WhatsApp.',
            // (never "Te mando…": that sends it to her, and says te to someone the learner calls a senhora)
            alt: lead(['', 'Não sei. ', 'Acho que tem. Mas ', 'Tem, mas ', 'Tem, sim. Mas ', 'Hmm… '], para(['Eu mando pra ele no WhatsApp.', 'Mando pra ele no WhatsApp.', 'Eu mando no WhatsApp.',
              'Mando no WhatsApp.', 'Eu mando pra ele pelo WhatsApp.', 'Mando pelo WhatsApp.', 'Eu mando o número no WhatsApp.', 'Eu mando meu número pra ele no WhatsApp.', 'Eu mando uma mensagem pra ele.',
              'Eu mando um áudio pra ele.', 'Eu mando pra ele no zap.'])),
          },
        ],
        model: 'Tem, sim.',
      },
      {
        app: ['Então tá. Eu falo pra ele que você ligou. Tchau, tchau!', 'Tá bom. Eu falo pra ele, viu? Boa noite!'],
        task: { en: 'Say goodbye.', he: 'אמרו להתראות.' },
        accept: [
          {
            t: 'Tá bom. Boa noite!',
            alt: [...para(lead(['', 'Tá bom. ', 'Então tá. ', 'Obrigado! ', 'Obrigada! ', 'Muito obrigado! ', 'Muito obrigada! ', 'Tá bom, obrigado! ', 'Tá bom, obrigada! ', 'Beleza. '],
              ['Boa noite!', 'Tchau!', 'Tchau, tchau!', 'Até logo!', 'Até mais!', 'Tchau, boa noite!', 'Boa noite, tchau!', 'Boa noite, até logo!', 'Boa noite pra senhora também!', 'Pra senhora também!',
                'Igualmente!', 'Igualmente, boa noite!'])),
            'Obrigado!', 'Obrigada!', 'Muito obrigado!', 'Muito obrigada!', 'Tá bom. Obrigado!', 'Tá bom. Obrigada!'],
          },
          'pt31:igualmente',
          'pt01:tchau',
          'pt10:ate_logo',
          'pt01:boa_noite',
          'pt31:tchau_ate_mais',
          'pt01:obrigado',
          'pt01:obrigada',
        ],
        model: 'Tá bom. Boa noite!',
      },
    ],
  },
  {
    id: 'pt-delegacia',
    unlock: ['pt30', 'pt36', 'pt37'],
    title: { en: 'At the police station', he: 'בתחנת המשטרה' },
    role: { en: 'You are at a police station in Rio: your phone was stolen this morning — or you have lost your passport.', he: 'אתם בתחנת משטרה בריו: הבוקר גנבו לכם את הטלפון — או שאיבדתם את הדרכון.' },
    turns: [
      {
        app: ['Boa tarde. O que aconteceu?', 'Boa tarde! Pois não? O que houve?'],
        task: { en: 'Say your phone has been stolen — or that you have lost your passport.', he: 'אמרו שגנבו לכם את הטלפון — או שאיבדתם את הדרכון.' },
        accept: [
          'pt36:roubaram_meu_celular',
          {
            t: 'Boa tarde. Roubaram meu celular.',
            alt: lead(['', 'Socorro! ', 'Preciso de ajuda. ', 'Eu queria fazer um boletim de ocorrência. ', 'Preciso fazer um boletim de ocorrência. '], ['Roubaram meu celular.', 'Roubaram o meu celular.',
              'Meu celular foi roubado.', 'O meu celular foi roubado.', 'Me roubaram o celular.', 'Roubaram meu celular na rua.', 'Roubaram meu celular no ônibus.', 'Roubaram meu celular na praia.',
              'Roubaram meu celular hoje de manhã.', 'Fui assaltado.', 'Fui assaltada.', 'Fui assaltado. Roubaram meu celular.', 'Fui assaltada. Roubaram meu celular.', 'Eu fui assaltado.', 'Eu fui assaltada.',
              'Roubaram meu celular. Fui assaltado.', 'Roubaram meu celular. Fui assaltada.']),
          },
          'pt36:fui_assaltado',
          'pt36:fui_assaltada',
          'pt36:perdi_meu_passaporte',
          {
            t: 'Boa tarde. Perdi meu passaporte.',
            alt: lead(['', 'Preciso de ajuda. '], ['Perdi meu passaporte.', 'Perdi o meu passaporte.', 'Eu perdi meu passaporte.', 'Eu perdi o meu passaporte.', 'Não sei onde está o meu passaporte.',
              'Não sei onde está meu passaporte.', 'Não sei cadê o meu passaporte.', 'Perdi meu passaporte e preciso de ajuda.']),
          },
        ],
        // the passport: where it was lost
        next: { 4: 5, 5: 5 },
        model: 'Boa tarde. Roubaram meu celular.',
      },
      {
        app: ['Nossa. Você está bem? Onde foi isso?', 'Você tá bem? Onde roubaram?'],
        task: { en: 'Say you are fine. It happened on the bus — or in the street.', he: 'אמרו שאתם בסדר. זה קרה באוטובוס — או ברחוב.' },
        accept: [
          {
            t: 'Estou bem. Foi no ônibus.',
            alt: lead(both(['', 'Estou bem. ', 'Eu estou bem. ', 'Estou bem, obrigado. ', 'Estou bem, obrigada. ', 'Estou, sim. ', 'Tudo bem. ', 'Estou bem, sim. ', 'Estou bem, mas ']),
              ['Foi no ônibus.', 'Foi na rua.', 'No ônibus.', 'Na rua.', 'Foi no ônibus, aqui perto.', 'Foi na rua, aqui perto.', 'Foi aqui perto.', 'Aqui perto.', 'Na rua, aqui perto.', 'Foi no metrô.', 'No metrô.',
                'Foi na praia.', 'Na praia.', 'Roubaram no ônibus.', 'Roubaram na rua.', 'Foi na rua, perto da praia.', 'Foi no ponto de ônibus.', 'No ponto de ônibus.', 'Foi no centro.', 'No centro.',
                'Roubaram meu celular no ônibus.', 'Roubaram meu celular na rua.']),
          },
        ],
        model: 'Estou bem. Foi no ônibus.',
      },
      {
        app: ['E a que horas foi?', 'Foi a que horas, mais ou menos?'],
        task: { en: 'Say when — this morning, at about ten, for example.', he: 'אמרו מתי — למשל הבוקר, בסביבות עשר.' },
        accept: [
          {
            // (a time slot: any hour is right, as the task leaves it open)
            slot: 'time',
            t: 'Hoje de manhã, às dez.',
            alt: ['Às dez.', 'Hoje de manhã, às dez horas.', 'Às dez, mais ou menos.', 'Mais ou menos às dez.', 'Hoje de manhã, mais ou menos às dez.', 'Hoje, às dez.', 'Foi às dez.', 'Foi hoje de manhã, às dez.',
              'Foi às dez, mais ou menos.', 'De manhã, às dez.', 'Hoje de manhã.', 'Foi hoje de manhã.', 'Às dez da manhã.', 'Hoje, às dez da manhã.', 'Foi hoje, às dez da manhã.', 'Foi mais ou menos às dez.',
              'Acho que às dez.', 'Acho que foi às dez.', 'Hoje de manhã, às dez e meia.', 'Foi hoje de manhã, às dez e meia.', 'Hoje à tarde, às duas.', 'Hoje à tarde, às duas e meia.', 'Foi hoje à tarde, às duas.', 'Hoje à tarde, mais ou menos às duas.', 'Hoje à tarde.', 'Foi hoje à tarde.', 'Às duas da tarde.',
              'Hoje, à uma.', 'Foi ao meio-dia.'],
          },
        ],
        model: 'Hoje de manhã, às dez.',
      },
      {
        app: ['E o ladrão? Como ele era?', 'Você viu o ladrão? Como ele era?'],
        task: { en: 'Describe him: tall and thin, short hair, a beard — one or two things will do.', he: 'תארו אותו: גבוה ורזה, שיער קצר, זקן — מספיק דבר אחד או שניים.' },
        accept: [
          { t: 'Ele era alto e magro.', alt: THIEF },
          'pt37:alto_e_magro',
          'pt37:cabelo_curto_e_barba',
          'pt37:uns_trinta_anos',
          // (his clothes first: the officer does not ask for them again)
          { t: 'Ele estava de camiseta vermelha.', alt: [...CLOTHES, ...LOOKS_WORE] },
          'pt37:camiseta_vermelha',
        ],
        next: { 4: 7, 5: 7 },
        model: 'Ele era alto e magro.',
      },
      {
        app: ['E o que ele estava usando?', 'Ele estava usando o quê?'],
        task: { en: 'Say what he was wearing: a red T-shirt, a blue cap.', he: 'אמרו מה הוא לבש: חולצה אדומה, כובע כחול.' },
        accept: [
          { t: 'Ele estava de camiseta vermelha e boné azul.', alt: CLOTHES },
          'pt37:camiseta_vermelha',
        ],
        // (the passport's two turns come next: on to the report)
        next: { 0: 7, 1: 7 },
        model: 'Ele estava de camiseta vermelha e boné azul.',
      },
      {
        app: ['O seu passaporte? Onde você perdeu?', 'Perdeu o passaporte? E onde foi?'],
        task: { en: 'Say you do not know — you think you left your backpack, with the passport in it, in a taxi.', he: 'אמרו שאתם לא יודעים — נראה לכם ששכחתם את התיק, עם הדרכון בתוכו, במונית.' },
        accept: [
          {
            t: 'Não sei. Acho que esqueci minha mochila no táxi.',
            alt: lead(['', 'Não sei. ', 'Eu não sei. ', 'Hmm… ', 'Não me lembro. ', 'Não lembro. '], [
              ...['', 'Acho que ', 'Acho que eu ', 'Eu '].flatMap((h) => ['esqueci', 'deixei'].flatMap((v) => ['minha mochila', 'a minha mochila', 'a mochila'].map((m) => cap(`${h}${v} ${m} no táxi.`)))),
              'Acho que foi no táxi.', 'Foi no táxi.', 'No táxi.', 'Acho que no táxi.', 'Acho que esqueci no táxi.', 'Esqueci no táxi.', 'Estava na mochila, e esqueci a mochila no táxi.',
              'Estava na minha mochila, e eu esqueci a mochila no táxi.', 'O passaporte estava na mochila, e esqueci a mochila no táxi.', 'Esqueci minha mochila no táxi, e o passaporte estava na mochila.']),
          },
          'pt36:esqueci_minha_mochila',
        ],
        model: 'Não sei. Acho que esqueci minha mochila no táxi.',
      },
      {
        app: ['No táxi? E que horas foi isso?', 'Táxi… E a que horas foi isso, você lembra?'],
        task: { en: 'Say when you took the taxi — last night, at about eleven, for example.', he: 'אמרו מתי נסעתם במונית — למשל אתמול בלילה, בסביבות אחת עשרה.' },
        accept: [
          {
            // (a time slot: any hour is right, as the task leaves it open)
            slot: 'time',
            t: 'Ontem à noite, às onze.',
            alt: ['Ontem à noite.', 'Às onze.', 'Ontem, às onze da noite.', 'Ontem à noite, mais ou menos às onze.', 'Foi ontem à noite, às onze.', 'Foi ontem à noite, mais ou menos às onze.', 'Ontem, às onze.',
              'Às onze da noite.', 'Ontem à noite, às onze horas.', 'Acho que ontem à noite, às onze.', 'Foi ontem à noite.', 'Mais ou menos às onze.', 'Às onze, mais ou menos.', 'Ontem, mais ou menos às onze.',
              'Lembro. Ontem à noite, às onze.', 'Lembro, sim. Ontem à noite, às onze.', 'Lembro, sim. Foi ontem à noite.', 'Lembro. Foi ontem à noite.', 'Foi ontem, às onze da noite.', 'Acho que foi às onze.',
              'Ontem à noite, às onze e meia.', 'Às onze e meia.', 'Ontem, às onze e meia.', 'Foi ontem à noite, às onze e meia.', 'Ontem à tarde, às três.', 'Ontem à tarde.', 'Hoje de manhã, às oito.',
              'Hoje de manhã.', 'Foi hoje de manhã.'],
          },
        ],
        model: 'Ontem à noite, às onze.',
      },
      {
        // said fast, with a word the learner has not met (contato)
        app: ['Certo. Então precisa fazer um boletim de ocorrência. Eu vou precisar do seu nome e de um telefone pra contato.', 'Tá. A gente vai fazer um boletim de ocorrência: preciso do seu nome e de um telefone pra contato, tá bom?'],
        task: { en: 'That was fast. Ask the officer to say it again, more slowly.', he: 'זה היה מהר. בקשו מהשוטר שיגיד את זה שוב, לאט יותר.' },
        repair: true,
        accept: [
          'pt09:pode_falar_mais_devagar',
          {
            t: 'Desculpa, pode repetir mais devagar?',
            alt: lead(['', 'Desculpa, ', 'Desculpe, ', 'Como? '], ['Pode repetir mais devagar?', 'Pode repetir mais devagar, por favor?', 'Pode repetir, por favor?', 'Pode repetir?', 'Pode falar mais devagar?',
              'Mais devagar, por favor.', 'Fala mais devagar, por favor.', 'Fale mais devagar, por favor.', 'Não entendi.', 'Não entendi. Pode repetir?', 'Mais uma vez, por favor.', 'Mais devagar.',
              'Não entendi. Pode repetir mais devagar?', 'O senhor pode repetir?', 'O senhor pode repetir mais devagar?', 'O senhor pode falar mais devagar?']),
          },
          'pt09:pode_repetir',
        ],
        model: 'Desculpa, pode repetir mais devagar?',
      },
      {
        app: ['O seu nome e um telefone, por favor.', 'Preciso do seu nome e de um telefone, por favor.'],
        task: { en: 'Give your name — and the phone number of your hotel, from the card in your pocket: 2548 3970.', he: 'תנו את השם שלכם — ואת מספר הטלפון של המלון, מהכרטיס שבכיס: 2548 3970.' },
        accept: [
          {
            slot: 'number',
            t: 'Meu nome é Dani. O telefone do hotel é dois, cinco, quatro, oito, três, nove, sete, zero.',
            alt: lead(['Meu nome é Dani. ', 'Eu me chamo Dani. ', 'Me chamo Dani. ', 'Dani. ', 'É Dani. ', 'Eu sou Dani. ', 'Meu nome é Dani, e '], HOTEL_PHONE),
          },
        ],
        model: 'Meu nome é Dani. O telefone do hotel é dois, cinco, quatro, oito, três, nove, sete, zero.',
      },
      {
        // (pronto, encontrar: the gist is enough)
        app: ['Pronto. Se a gente encontrar alguma coisa, a gente te liga.', 'Pronto. Se a gente encontrar, a gente liga pra você, tá?'],
        task: { en: 'Say OK, and say goodbye.', he: 'אמרו בסדר, ונפרדו.' },
        accept: [
          {
            t: 'Tá bom. Boa tarde!',
            alt: [...lead(['', 'Tá bom. ', 'Tá bom! ', 'Então tá. ', 'Obrigado! ', 'Obrigada! ', 'Muito obrigado! ', 'Muito obrigada! ', 'Tá bom, obrigado! ', 'Tá bom, obrigada! ', 'Beleza. ', 'Entendi. '],
              ['Boa tarde!', 'Tchau!', 'Até logo!', 'Até mais!', 'Boa tarde, até logo!', 'Tchau, boa tarde!']), 'Obrigado!', 'Obrigada!', 'Muito obrigado!', 'Muito obrigada!', 'Tá bom. Obrigado!',
            'Tá bom. Obrigada!', 'Tá bom, obrigado.', 'Tá bom, obrigada.'],
          },
          'pt10:ate_logo',
          'pt01:tchau',
          'pt31:muito_obrigado',
          'pt31:muito_obrigada',
          'pt01:obrigado',
          'pt01:obrigada',
        ],
        model: 'Tá bom. Boa tarde!',
      },
    ],
  },
];
