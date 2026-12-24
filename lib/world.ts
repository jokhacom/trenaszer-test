// "The world around us" by inquiry, the way Singapore teaches Science:
// a question and a guess first, then looking closely, sorting, explaining,
// and back to the first question with what was found out.
//
// Science starts in Primary 3 there, so grades 3 and 4 take their topics from
// the official syllabus (MOE Primary Science 2023, pages are given below).
// Grades 1 and 2 have no such programme: their topics are ours, taught the
// same way. All texts and tasks are our own.
// Uzbek texts must be checked by a native speaker before release.

import type { Grade, Lang } from "./types";

export type Text = Record<Lang, string>;

export interface WorldQuestion {
  q: Text;
  options: Text[];
  correct: number;
  /** After a wrong answer: what to think about. Never the answer. */
  clue: Text;
}

export interface WorldTopic {
  id: string;
  grade: Grade;
  emoji: string;
  title: Text;
  /** Page of the MOE syllabus; without it the topic is ours. */
  moePage?: number;
  /** Asked twice: as a guess at the start and as a conclusion at the end. */
  wonder: WorldQuestion;
  look: { emoji: string; text: Text }[];
  sort: {
    q: Text;
    groups: { emoji: string; name: Text }[];
    items: { emoji: string; name: Text; group: number; clue: Text }[];
  };
  explain: WorldQuestion[];
  /** Something to try or notice for real. */
  try: Text;
}

const t = (uz: string, ru: string, en: string): Text => ({ uz, ru, en });
const ask = (q: Text, options: Text[], correct: number, clue: Text): WorldQuestion => ({ q, options, correct, clue });
const item = (emoji: string, group: number, name: Text, clue: Text) => ({ emoji, group, name, clue });

export const WORLD: WorldTopic[] = [
  // ---------- Grade 1: ours ----------
  {
    id: "weather",
    grade: 1,
    emoji: "🌦️",
    title: t("Ob-havo va kiyim", "Погода и одежда", "Weather and clothes"),
    wonder: ask(
      t("Nega sovuqda issiq kurtka kiyamiz?", "Зачем в мороз надевают тёплую куртку?", "Why do we wear a warm coat in the cold?"),
      [
        t("Kurtka pechkaday isitadi", "Куртка сама греет, как печка", "The coat makes heat like a stove"),
        t("Kurtka tanamiz issig‘ini saqlaydi", "Куртка сохраняет тепло нашего тела", "The coat keeps our body heat in"),
        t("Kurtka shamolni isitadi", "Куртка греет ветер", "The coat warms the wind"),
      ],
      1,
      t("Kurtka ilgichda osilib tursa, u issiqmi?", "Если куртка просто висит на вешалке, она горячая?", "When the coat just hangs on a hook, is it hot?"),
    ),
    look: [
      { emoji: "☀️", text: t("Jazirama: quyosh qattiq qizdiradi.", "Жара: солнце сильно греет.", "Heat: the sun is very warm.") },
      { emoji: "🌧️", text: t("Yomg‘ir: kiyim ho‘l bo‘ladi.", "Дождь: одежда намокает.", "Rain: clothes get wet.") },
      { emoji: "❄️", text: t("Ayoz: suv muzlaydi.", "Мороз: вода замерзает.", "Frost: water freezes.") },
      { emoji: "💨", text: t("Shamol: tanadan issiqni olib ketadi.", "Ветер: он уносит тепло от тела.", "Wind: it carries heat away from the body.") },
    ],
    sort: {
      q: t("Bu qaysi ob-havo uchun?", "Для какой погоды эта вещь?", "What weather is this for?"),
      groups: [
        { emoji: "☀️", name: t("Jazirama", "Жара", "Heat") },
        { emoji: "🌧️", name: t("Yomg‘ir", "Дождь", "Rain") },
        { emoji: "❄️", name: t("Ayoz", "Мороз", "Frost") },
      ],
      items: [
        item("🧣", 2, t("sharf", "шарф", "scarf"), t("U bo‘yinni yopadi. Qachon bo‘yin sovqotadi?", "Он закрывает шею. Когда шее нужно тепло?", "It covers the neck. When does the neck need warmth?")),
        item("🕶️", 0, t("quyosh ko‘zoynagi", "тёмные очки", "sunglasses"), t("U ko‘zni yorug‘likdan saqlaydi.", "Они берегут глаза от яркого света.", "They protect the eyes from bright light.")),
        item("☂️", 1, t("soyabon", "зонт", "umbrella"), t("Uni boshimiz ustida ushlaymiz. Tepadan nima tushadi?", "Его держат над головой. Что падает сверху?", "We hold it over our heads. What falls from above?")),
        item("🧤", 2, t("qo‘lqop", "перчатки", "gloves"), t("Qo‘llar qachon qotib qoladi?", "Когда у нас стынут руки?", "When do our hands get stiff?")),
        item("🩳", 0, t("shortik", "шорты", "shorts"), t("Ular kalta: oyoqlar ochiq qoladi.", "Они короткие: ноги открыты.", "They are short: the legs stay open.")),
      ],
    },
    explain: [
      ask(
        t("Nega ho‘l ko‘ylak oftobda tez quriydi?", "Почему мокрая рубашка на солнце сохнет быстрее?", "Why does a wet shirt dry faster in the sun?"),
        [
          t("Quyosh isitadi, suv havoga tezroq ko‘tariladi", "Солнце греет, и вода быстрее уходит в воздух", "The sun warms it and the water goes into the air faster"),
          t("Suv ko‘ylak ichiga yashirinadi", "Вода прячется внутри рубашки", "The water hides inside the shirt"),
          t("Quyosh suvni ichib qo‘yadi", "Солнце выпивает воду", "The sun drinks the water"),
        ],
        0,
        t("Suv g‘oyib bo‘lmaydi. Issiqda u qayerga ketadi?", "Вода не пропадает. Куда она девается от тепла?", "Water does not vanish. Where does it go when it is warm?"),
      ),
      ask(
        t("Nega sovuqda qalpoq quloqni ham yopishi kerak?", "Почему в мороз шапка должна закрывать уши?", "Why should a hat cover the ears in the cold?"),
        [
          t("Yaxshiroq eshitish uchun", "Чтобы лучше слышать", "To hear better"),
          t("Qalpoq ho‘l bo‘lmasligi uchun", "Чтобы шапка не намокла", "To keep the hat dry"),
          t("Quloqlar tez sovqotadi", "Уши быстро мёрзнут", "Ears get cold quickly"),
        ],
        2,
        t("Sovuqda qalpoqsiz yurganingni esla: nimani his qilding?", "Вспомни, что чувствуют уши без шапки на холодном ветру.", "Remember how ears feel in a cold wind without a hat."),
      ),
    ],
    try: t("Derazadan qara: bugun havo qanday? Shunga mos kiyim tanla.", "Посмотри в окно: какая сегодня погода? Выбери одежду для неё.", "Look out of the window: what is the weather today? Choose clothes for it."),
  },
  {
    id: "senses",
    grade: 1,
    emoji: "👀",
    title: t("Besh sezgi", "Пять чувств", "Five senses"),
    wonder: ask(
      t("Ko‘zni yumib apelsinni tanib bo‘ladimi?", "Можно ли узнать апельсин с закрытыми глазами?", "Can you tell an orange with your eyes closed?"),
      [
        t("Yo‘q, ko‘zsiz hech narsani bilib bo‘lmaydi", "Нет, без глаз ничего не узнать", "No, you can't tell anything without eyes"),
        t("Ha, faqat u jiringlasa", "Да, но только если он звенит", "Yes, but only if it rings"),
        t("Ha: hididan, ta’midan va ushlab ko‘rib", "Да: по запаху, вкусу и на ощупь", "Yes: by smell, taste and touch"),
      ],
      2,
      t("Ko‘zdan tashqari yana nimalar bizga yordam beradi?", "Что ещё помогает нам, кроме глаз?", "What else helps us, apart from our eyes?"),
    ),
    look: [
      { emoji: "👁️", text: t("Ko‘z rang va shaklni ko‘radi.", "Глаза видят цвет и форму.", "Eyes see colour and shape.") },
      { emoji: "👂", text: t("Quloq tovushni eshitadi.", "Уши слышат звуки.", "Ears hear sounds.") },
      { emoji: "👃", text: t("Burun hidni sezadi.", "Нос чувствует запах.", "The nose smells.") },
      { emoji: "👅", text: t("Til ta’mni sezadi.", "Язык чувствует вкус.", "The tongue tastes.") },
      { emoji: "✋", text: t("Teri issiq, sovuq va yumshoqni sezadi.", "Кожа чувствует тёплое, холодное и мягкое.", "The skin feels warm, cold and soft.") },
    ],
    sort: {
      q: t("Buni bilishga nima yordam beradi?", "Что поможет это узнать?", "What helps you find this out?"),
      groups: [
        { emoji: "👁️", name: t("Ko‘z", "Глаза", "Eyes") },
        { emoji: "👂", name: t("Quloq", "Уши", "Ears") },
        { emoji: "👃", name: t("Burun", "Нос", "Nose") },
      ],
      items: [
        item("🎈", 0, t("Shar qanday rangda?", "Какого цвета шарик?", "What colour is the balloon?"), t("Rangning ovozi ham, hidi ham yo‘q.", "Цвет не звучит и не пахнет.", "A colour has no sound and no smell.")),
        item("🐦", 1, t("Deraza ortida kim sayrayapti?", "Кто поёт за окном?", "Who is singing outside?"), t("Qushcha daraxtda yashiringan, lekin uning qo‘shig‘i bor.", "Птичку не видно, но у неё есть песня.", "You can't see the bird, but it has a song.")),
        item("🌹", 2, t("Atirgul xushbo‘ymi?", "Ароматная ли роза?", "Is the rose fragrant?"), t("Gulga egilib, nima qilamiz?", "Что мы делаем, когда наклоняемся к цветку?", "What do we do when we lean over a flower?")),
        item("☎️", 1, t("Boshqa xonada telefon jiringlayaptimi?", "Звонит ли телефон в другой комнате?", "Is the phone ringing in the next room?"), t("Devor orqali ko‘rinmaydi. Nima yetib keladi?", "Через стену не видно. Что до нас доходит?", "You can't see through the wall. What reaches us?")),
        item("🪟", 0, t("Deraza qanday shaklda?", "Какой формы окно?", "What shape is the window?"), t("Shakl jim turadi va hid chiqarmaydi.", "Форма молчит и ничем не пахнет.", "A shape is silent and has no smell.")),
      ],
    },
    explain: [
      ask(
        t("Sho‘rva issiqmi? Buni qanday xavfsiz bilamiz?", "Горячий ли суп? Как узнать безопасно?", "Is the soup hot? What is a safe way to find out?"),
        [
          t("Barmoqni solib ko‘ramiz", "Опустить в него палец", "Put a finger in it"),
          t("Bug‘iga qaraymiz va kattalardan so‘raymiz", "Посмотреть на пар и спросить взрослого", "Look for steam and ask a grown-up"),
          t("Birdan katta qultum ichamiz", "Сразу сделать большой глоток", "Take a big gulp at once"),
        ],
        1,
        t("Qaysi yo‘lda kuyib qolmaysan?", "Каким способом нельзя обжечься?", "Which way can't burn you?"),
      ),
      ask(
        t("Tumov bo‘lganda ovqat nega bemaza tuyuladi?", "Почему при насморке еда кажется невкусной?", "Why does food seem tasteless when you have a cold?"),
        [
          t("Burun ta’mni sezishga yordam beradi", "Нос помогает чувствовать вкус", "The nose helps us taste"),
          t("Ovqat buzilgan", "Еда испортилась", "The food has gone bad"),
          t("Quloqlar bitib qolgan", "Уши заложило", "The ears are blocked"),
        ],
        0,
        t("Tumov bo‘lganda nima yaxshi ishlamaydi?", "Что у нас плохо работает при насморке?", "What doesn't work well when you have a cold?"),
      ),
    ],
    try: t("Ko‘zingni yum va bir daqiqa tingla. Nechta tovush eshitding?", "Закрой глаза и послушай одну минуту. Сколько звуков ты слышишь?", "Close your eyes and listen for one minute. How many sounds do you hear?"),
  },
  // ---------- Grade 2: ours ----------
  {
    id: "habitats",
    grade: 2,
    emoji: "🐪",
    title: t("Hayvonlar qayerda yashaydi", "Где живут животные", "Where animals live"),
    wonder: ask(
      t("Tuyaning o‘rkachida nima bor?", "Что у верблюда в горбах?", "What is in a camel's humps?"),
      [
        t("Suv", "Вода", "Water"),
        t("Suyak", "Кости", "Bones"),
        t("Yog‘ zaxirasi", "Запас жира", "A store of fat"),
      ],
      2,
      t("Tuya uzoq vaqt ovqatsiz yura oladi. Och qolganda o‘rkachi kichrayadi.", "Верблюд долго идёт без еды, и от голода горбы становятся меньше.", "A camel walks for long without food, and when it is hungry its humps get smaller."),
    ),
    look: [
      { emoji: "🏜️", text: t("Sahro: kunduzi issiq, suv juda oz.", "Пустыня: днём жарко, воды очень мало.", "Desert: hot by day, very little water.") },
      { emoji: "🌊", text: t("Dengiz: suvda suzish va nafas olish kerak.", "Море: нужно плавать и дышать в воде или подниматься за воздухом.", "Sea: animals swim, and breathe in water or come up for air.") },
      { emoji: "🌲", text: t("O‘rmon: daraxtlar, yemish va pana joylar ko‘p.", "Лес: много деревьев, еды и укрытий.", "Forest: many trees, food and places to hide.") },
      { emoji: "🧊", text: t("Qutb: qor va muz, juda sovuq.", "Полюс: снег и лёд, очень холодно.", "The poles: snow and ice, very cold.") },
    ],
    sort: {
      q: t("Bu hayvon qayerda yashaydi?", "Где живёт это животное?", "Where does this animal live?"),
      groups: [
        { emoji: "🏜️", name: t("Sahro", "Пустыня", "Desert") },
        { emoji: "🌊", name: t("Dengiz", "Море", "Sea") },
        { emoji: "🌲", name: t("O‘rmon", "Лес", "Forest") },
      ],
      items: [
        item("🐪", 0, t("tuya", "верблюд", "camel"), t("Tovoni keng: yumshoq yerga botmaydi.", "У него широкие ступни: они не проваливаются в сыпучее.", "Its wide feet do not sink into loose ground.")),
        item("🐙", 1, t("sakkizoyoq", "осьминог", "octopus"), t("Uning jabrasi bor.", "Он дышит жабрами.", "It breathes with gills.")),
        item("🐿️", 2, t("olmaxon", "белка", "squirrel"), t("U yong‘oq yig‘adi va shoxdan shoxga sakraydi.", "Она собирает орехи и прыгает по веткам.", "It gathers nuts and jumps from branch to branch.")),
        item("🐬", 1, t("delfin", "дельфин", "dolphin"), t("Uning oyoqlari yo‘q, suzgichlari bor.", "У него нет ног, зато есть плавники.", "It has no legs, but it has fins.")),
        item("🐻", 2, t("qo‘ng‘ir ayiq", "бурый медведь", "brown bear"), t("U meva yeydi va qishda uyada uxlaydi.", "Он ест ягоды, а зимой спит в берлоге.", "It eats berries and sleeps in a den in winter.")),
        item("🦂", 0, t("chayon", "скорпион", "scorpion"), t("Kunduzi u issiqdan qum ostiga yashirinadi.", "Днём он прячется от жары под песком.", "By day it hides from the heat under the sand.")),
      ],
    },
    explain: [
      ask(
        t("Nega baliq qirg‘oqda yashay olmaydi?", "Почему рыба не может жить на берегу?", "Why can't a fish live on the shore?"),
        [
          t("Qirg‘oqda unga zerikarli", "На берегу ей скучно", "It is bored on the shore"),
          t("Jabrasi suvdagi kislorodni oladi", "Жабры берут кислород из воды", "Gills take oxygen from water"),
          t("U quyoshni yoqtirmaydi", "Она не любит солнце", "It does not like the sun"),
        ],
        1,
        t("Baliq nima bilan nafas olishini esla.", "Вспомни, чем дышит рыба.", "Remember what a fish breathes with."),
      ),
      ask(
        t("Oq ayiqqa oq mo‘ynasi nimaga kerak?", "Чем белому медведю помогает белая шерсть?", "How does white fur help a polar bear?"),
        [
          t("Qor ustida uni payqash qiyin", "На снегу его трудно заметить", "It is hard to see on the snow"),
          t("Undan qor eriydi", "От неё тает снег", "It melts the snow"),
          t("U bilan suv ichadi", "С ней удобно пить", "It helps the bear drink"),
        ],
        0,
        t("Ayiq ov qiladi. Atrofda hamma narsa qanday rangda?", "Медведь охотится. Какого цвета всё вокруг?", "The bear is hunting. What colour is everything around it?"),
      ),
    ],
    try: t("Hovlida yoki bog‘da bitta jonivorni top. Unga u yerda nima yordam beradi?", "Найди во дворе одно животное. Что помогает ему там жить?", "Find one animal outside. What helps it live there?"),
  },
  {
    id: "day-night",
    grade: 2,
    emoji: "🌗",
    title: t("Kun va tun", "День и ночь", "Day and night"),
    wonder: ask(
      t("Nega tun bo‘ladi?", "Почему наступает ночь?", "Why does night come?"),
      [
        t("Yer aylanadi va biz soya tomonda qolamiz", "Земля поворачивается, и мы оказываемся в тени", "The Earth turns and we end up in the shade"),
        t("Quyosh o‘chadi", "Солнце гаснет", "The Sun goes out"),
        t("Bulutlar Quyoshni yopadi", "Облака закрывают Солнце", "Clouds cover the Sun"),
      ],
      0,
      t("Bizda tun bo‘lganda, boshqa mamlakatda kun. Quyosh yonib turibdi.", "Когда у нас ночь, в другой стране день. Значит, Солнце светит.", "When it is night here, it is day in another country. So the Sun is shining."),
    ),
    look: [
      { emoji: "🌍", text: t("Yer — ulkan shar.", "Земля — огромный шар.", "The Earth is a huge ball.") },
      { emoji: "☀️", text: t("Quyosh sharning faqat bir tomonini yoritadi.", "Солнце освещает только одну сторону шара.", "The Sun lights only one side of the ball.") },
      { emoji: "🔄", text: t("Yer hech to‘xtamay aylanadi.", "Земля всё время вращается.", "The Earth never stops turning.") },
      { emoji: "🕛", text: t("Bitta to‘liq aylanish — bir sutka.", "Один полный оборот — это сутки.", "One full turn is a day and a night.") },
    ],
    sort: {
      q: t("Bu odatda qachon bo‘ladi?", "Когда это обычно бывает?", "When does this usually happen?"),
      groups: [
        { emoji: "☀️", name: t("Kunduzi", "Днём", "By day") },
        { emoji: "🌙", name: t("Tunda", "Ночью", "At night") },
      ],
      items: [
        item("🦉", 1, t("Boyqush ov qiladi", "Сова охотится", "An owl hunts"), t("Uning ko‘zlari katta: ozgina yorug‘lik ham yetadi.", "У неё огромные глаза: ей хватает совсем слабого света.", "Its eyes are huge: very little light is enough.")),
        item("🐝", 0, t("Asalari nektar yig‘adi", "Пчела собирает нектар", "A bee gathers nectar"), t("Unga ochilgan gullarni ko‘rish kerak.", "Ей нужно видеть открытые цветы.", "It has to see open flowers.")),
        item("✨", 1, t("Yulduzlar ko‘rinadi", "На небе видны звёзды", "Stars can be seen"), t("Yorug‘ osmonda ular ko‘rinmaydi.", "На светлом небе их не разглядеть.", "You can't see them in a bright sky.")),
        item("🌻", 0, t("Kungaboqar quyoshda isinadi", "Подсолнух греется на солнце", "A sunflower warms in the sun"), t("Quyosh qachon ko‘rinadi?", "Когда видно Солнце?", "When can we see the Sun?")),
        item("🦇", 1, t("Ko‘rshapalak uchadi", "Летучая мышь вылетает за едой", "A bat flies out for food"), t("U yo‘lni ko‘zi bilan emas, tovush bilan topadi.", "Она находит путь не глазами, а звуком.", "It finds its way by sound, not by sight.")),
      ],
    },
    explain: [
      ask(
        t("Toshkentda kunduz. Yerning narigi tomonida-chi?", "В Ташкенте день. А что на другой стороне Земли?", "It is day in Tashkent. What about the other side of the Earth?"),
        [
          t("U yerda ham kunduz", "Там тоже день", "It is day there too"),
          t("U yerda tun", "Там ночь", "It is night there"),
          t("U yerda doim qish", "Там всегда зима", "It is always winter there"),
        ],
        1,
        t("Quyosh sharning nechta tomonini birdan yoritadi?", "Сколько сторон шара Солнце освещает сразу?", "How many sides of a ball can the Sun light at once?"),
      ),
      ask(
        t("Bir sutka necha soat?", "Сколько часов длятся сутки?", "How many hours are there in a day and a night together?"),
        [t("12 soat", "12 часов", "12 hours"), t("60 soat", "60 часов", "60 hours"), t("24 soat", "24 часа", "24 hours")],
        2,
        t("Kun ham, tun ham kiradi. Soat mili sutkada ikki marta aylanadi.", "Считаем и день, и ночь: часовая стрелка проходит круг два раза.", "Count both day and night: the hour hand goes round twice."),
      ),
    ],
    try: t("Qorong‘i xonada koptokni fonar bilan yorit va aylantir. Kun va tunni ko‘rdingmi?", "В тёмной комнате посвети фонариком на мяч и поверни его. Видишь день и ночь?", "In a dark room, shine a torch on a ball and turn it. Can you see day and night?"),
  },
  // ---------- Grade 3: MOE syllabus ----------
  {
    id: "living",
    grade: 3,
    emoji: "🌱",
    moePage: 38,
    title: t("Tirik va notirik", "Живое и неживое", "Living and non-living"),
    wonder: ask(
      t("Mashina harakatlanadi va unga yoqilg‘i kerak. U tirikmi?", "Машина движется, и ей нужно топливо. Она живая?", "A car moves and needs fuel. Is it alive?"),
      [
        t("Ha, harakatlangan hamma narsa tirik", "Да, живое всё, что движется", "Yes, everything that moves is alive"),
        t("Yo‘q: u o‘smaydi va ko‘paymaydi", "Нет: она не растёт и не размножается", "No: it does not grow or have young"),
        t("Ha, chunki yoqilg‘i — uning ovqati", "Да, ведь топливо — её еда", "Yes, because fuel is its food"),
      ],
      1,
      t("Tirik mavjudotlarning barcha belgilarini tekshir, bittasini emas.", "Проверь все признаки живого, а не один.", "Check all the signs of living things, not just one."),
    ),
    look: [
      { emoji: "📏", text: t("Tirik mavjudotlar o‘sadi.", "Живые существа растут.", "Living things grow.") },
      { emoji: "🐣", text: t("Ular ko‘payadi: bolalari yoki urug‘i bo‘ladi.", "Они размножаются: дают детёнышей или семена.", "They reproduce: they have young or make seeds.") },
      { emoji: "💧", text: t("Ularga suv, havo va oziq kerak.", "Им нужны вода, воздух и пища.", "They need water, air and food.") },
      { emoji: "🌿", text: t("Ular atrofdagi o‘zgarishlarga javob beradi: o‘simlik yorug‘likka egiladi.", "Они отвечают на перемены вокруг: растение тянется к свету.", "They respond to changes: a plant bends towards light.") },
    ],
    sort: {
      q: t("Bu tirikmi yoki notirikmi?", "Это живое или неживое?", "Is it living or non-living?"),
      groups: [
        { emoji: "💚", name: t("Tirik", "Живое", "Living") },
        { emoji: "⚙️", name: t("Notirik", "Неживое", "Non-living") },
      ],
      items: [
        item("🍄", 0, t("qo‘ziqorin", "гриб", "mushroom"), t("Kecha u kichkina edi, bugun esa kattaroq.", "Вчера он был маленьким, а сегодня стал больше.", "Yesterday it was small and today it is bigger.")),
        item("🤖", 1, t("robot", "робот", "robot"), t("U yuradi va gapiradi, lekin uning bolalari bo‘ladimi?", "Он ходит и говорит, но бывают ли у него дети?", "It walks and talks, but can it have young?")),
        item("🌳", 0, t("daraxt", "дерево", "tree"), t("U joyidan siljimaydi. Lekin bir yildan keyin qanday bo‘ladi?", "Оно не ходит. А каким оно будет через год?", "It does not walk. But what will it be like in a year?")),
        item("☁️", 1, t("bulut", "облако", "cloud"), t("U kattalashadi, lekin ovqat yeydimi va nafas oladimi?", "Оно становится больше, но ест ли оно и дышит ли?", "It gets bigger, but does it eat or breathe?")),
        item("🐌", 0, t("shilliqqurt", "улитка", "snail"), t("U barg yeydi va tuxum qo‘yadi.", "Она ест листья и откладывает яйца.", "It eats leaves and lays eggs.")),
        item("🪨", 1, t("tosh", "камень", "stone"), t("Uni suvsiz qoldirsak, unga biror narsa bo‘ladimi?", "Изменится ли он, если оставить его без воды и воздуха?", "Would it change without water and air?")),
      ],
    },
    explain: [
      ask(
        t("Urug‘ qimirlamay yotibdi. U tirikligini qanday tekshiramiz?", "Семечко лежит неподвижно. Как проверить, живое ли оно?", "A seed lies still. How can we check whether it is alive?"),
        [
          t("Silkitib, ovozini eshitamiz", "Потрясти и послушать", "Shake it and listen"),
          t("Rangiga qaraymiz", "Посмотреть на цвет", "Look at its colour"),
          t("Ekib, suv quyamiz va unishini kuzatamiz", "Посадить, поливать и наблюдать, прорастёт ли", "Plant it, water it and watch whether it sprouts"),
        ],
        2,
        t("Tirikning qaysi belgisini ko‘rish mumkin?", "Какой признак живого можно увидеть, если подождать?", "Which sign of life could you see if you wait?"),
      ),
      ask(
        t("Olimlar qo‘ziqorinni o‘simliklarga qo‘shmaydi. Nega?", "Учёные не относят грибы к растениям. Почему?", "Scientists do not count mushrooms as plants. Why?"),
        [
          t("U o‘ziga oziqni quyosh nurida tayyorlay olmaydi", "Гриб не умеет сам делать пищу на свету", "A mushroom can't make its own food with light"),
          t("U juda kichkina", "Гриб слишком маленький", "A mushroom is too small"),
          t("U o‘rmonda o‘sadi", "Гриб растёт в лесу", "A mushroom grows in the forest"),
        ],
        0,
        t("Yashil barglar nima qiladi? Qo‘ziqorinda ular bormi?", "Что делают зелёные листья? Есть ли они у гриба?", "What do green leaves do? Does a mushroom have any?"),
      ),
    ],
    try: t("Uyda uchta tirik va uchta notirik narsani top. Qaysi belgidan bilding?", "Найди дома три живых и три неживых предмета. По какому признаку это видно?", "Find three living and three non-living things at home. Which sign tells you?"),
  },
  {
    id: "magnets",
    grade: 3,
    emoji: "🧲",
    moePage: 62,
    title: t("Magnitlar", "Магниты", "Magnets"),
    wonder: ask(
      t("Magnit alyuminiy bankani tortadimi?", "Притянет ли магнит алюминиевую банку?", "Will a magnet pull an aluminium can?"),
      [
        t("Ha, magnit har qanday metallni tortadi", "Да, магнит притягивает любой металл", "Yes, a magnet pulls any metal"),
        t("Ha, chunki banka yaltiroq", "Да, ведь банка блестит", "Yes, because the can is shiny"),
        t("Yo‘q, magnit hamma metallni ham tortmaydi", "Нет, магнит притягивает не все металлы", "No, a magnet does not pull every metal"),
      ],
      2,
      t("Oltin uzukni esla: u ham metall edi.", "Вспомни золотое кольцо: это ведь тоже металл.", "Remember the gold ring: it is a metal too."),
    ),
    look: [
      { emoji: "🧲", text: t("Magnitning ikki qutbi bor: shimoliy va janubiy.", "У магнита два полюса: северный и южный.", "A magnet has two poles: north and south.") },
      { emoji: "🤝", text: t("Har xil qutblar bir-birini tortadi.", "Разные полюсы притягиваются.", "Unlike poles attract.") },
      { emoji: "↔️", text: t("Bir xil qutblar bir-birini itaradi.", "Одинаковые полюсы отталкиваются.", "Like poles repel.") },
      { emoji: "🔩", text: t("Magnit temir va po‘latni tortadi.", "Магнит притягивает железо и сталь.", "A magnet pulls iron and steel.") },
    ],
    sort: {
      q: t("Magnit buni tortadimi?", "Притянет ли это магнит?", "Will a magnet pull it?"),
      groups: [
        { emoji: "🧲", name: t("Tortadi", "Притянет", "Yes") },
        { emoji: "✖️", name: t("Tortmaydi", "Не притянет", "No") },
      ],
      items: [
        item("📎", 0, t("po‘lat qisqich", "стальная скрепка", "steel paper clip"), t("U nimadan yasalgan?", "Из чего она сделана?", "What is it made of?")),
        item("✏️", 1, t("yog‘och qalam", "деревянный карандаш", "wooden pencil"), t("Materialiga qara: bu metallmi?", "Посмотри на материал: это металл?", "Look at the material: is it a metal?")),
        item("💍", 1, t("oltin uzuk", "золотое кольцо", "gold ring"), t("Bu metall, lekin unda temir bormi?", "Это металл, но есть ли в нём железо?", "It is a metal, but is there any iron in it?")),
        item("🔩", 0, t("temir bolt", "железный болт", "iron bolt"), t("Nomini diqqat bilan o‘qi.", "Прочитай название внимательно.", "Read its name carefully.")),
        item("🥤", 1, t("plastik stakan", "пластиковый стакан", "plastic cup"), t("Plastikda temir bormi?", "Есть ли в пластике железо?", "Is there iron in plastic?")),
        item("🪡", 0, t("po‘lat igna", "стальная игла", "steel needle"), t("Po‘lat asosan nimadan iborat?", "Из чего в основном состоит сталь?", "What is steel mostly made of?")),
      ],
    },
    explain: [
      ask(
        t("Ikki magnit bir-birini itaryapti. Qaysi qutblar yonma-yon?", "Два магнита отталкиваются. Какие полюсы рядом?", "Two magnets push apart. Which poles are side by side?"),
        [t("Bir xil", "Одинаковые", "Like poles"), t("Har xil", "Разные", "Unlike poles"), t("Qutblarning farqi yo‘q", "Любые", "Any poles")],
        0,
        t("Magnitlardan birini aylantirsak, ular yopishadi.", "Если один магнит перевернуть, они слипнутся.", "If you turn one magnet round, they stick together."),
      ),
      ask(
        t("Qaysi magnit kuchliroq? Qanday tekshirsak, adolatli bo‘ladi?", "Какой магнит сильнее? Как проверить честно?", "Which magnet is stronger? What is a fair test?"),
        [
          t("Kattasini tanlaymiz", "Выбрать тот, что больше", "Choose the bigger one"),
          t("Bir xil qisqichlar olib, qaysi biri ko‘p ko‘tarishini sanaymiz", "Взять одинаковые скрепки и посчитать, кто поднимет больше", "Take identical clips and count which one lifts more"),
          t("Biriga qisqich, boshqasiga mix beramiz", "Одному дать скрепки, другому гвозди", "Give one clips and the other nails"),
        ],
        1,
        t("Adolatli tajribada faqat bitta narsa farq qiladi — magnitning o‘zi.", "В честном опыте отличается только одно — сам магнит.", "In a fair test only one thing differs: the magnet itself."),
      ),
    ],
    try: t("Muzlatkich magniti bilan beshta narsani tekshir. Avval taxmin qil!", "Проверь магнитом с холодильника пять предметов. Сначала угадай!", "Test five things with a fridge magnet. Guess first!"),
  },
  // ---------- Grade 4: MOE syllabus ----------
  {
    id: "matter",
    grade: 4,
    emoji: "🧊",
    moePage: 48,
    title: t("Qattiq, suyuq, gaz", "Твёрдое, жидкое, газ", "Solids, liquids, gases"),
    wonder: ask(
      t("Shar ichidagi havoning massasi bormi?", "Есть ли масса у воздуха в шарике?", "Does the air in a balloon have mass?"),
      [
        t("Bor: havo ham modda", "Есть: воздух — тоже вещество", "Yes: air is matter too"),
        t("Yo‘q, chunki u ko‘rinmaydi", "Нет, ведь его не видно", "No, because we can't see it"),
        t("Yo‘q, havo bo‘sh joy", "Нет, воздух — это пустота", "No, air is just emptiness"),
      ],
      0,
      t("Puflangan shar puflanmaganidan biroz og‘irroq chiqadi.", "На точных весах надутый шарик чуть тяжелее пустого.", "On precise scales a blown-up balloon is a little heavier than an empty one."),
    ),
    look: [
      { emoji: "🧊", text: t("Qattiq jism o‘z shakli va hajmini saqlaydi.", "Твёрдое тело сохраняет форму и объём.", "A solid keeps its shape and its volume.") },
      { emoji: "💧", text: t("Suyuqlik hajmini saqlaydi, lekin idish shaklini oladi.", "Жидкость сохраняет объём, но принимает форму сосуда.", "A liquid keeps its volume but takes the shape of its container.") },
      { emoji: "🎈", text: t("Gaz butun idishni to‘ldiradi, uni siqish mumkin.", "Газ заполняет весь сосуд, и его можно сжать.", "A gas fills the whole container and can be squeezed.") },
      { emoji: "⚖️", text: t("Har qanday modda joy egallaydi va massaga ega.", "Любое вещество занимает место и имеет массу.", "All matter takes up space and has mass.") },
    ],
    sort: {
      q: t("Bu qanday holatda?", "В каком это состоянии?", "Which state is it in?"),
      groups: [
        { emoji: "🧊", name: t("Qattiq", "Твёрдое", "Solid") },
        { emoji: "💧", name: t("Suyuq", "Жидкое", "Liquid") },
        { emoji: "🎈", name: t("Gaz", "Газ", "Gas") },
      ],
      items: [
        item("🍯", 1, t("asal", "жидкий мёд", "runny honey"), t("U sekin oqadi. Bankada qanday shaklga kiradi?", "Он течёт медленно. Какую форму он принимает в банке?", "It flows slowly. What shape does it take in a jar?")),
        item("🪵", 0, t("yog‘och", "полено", "log"), t("Uni boshqa idishga solsak, shakli o‘zgaradimi?", "Изменится ли его форма в другом ящике?", "Would its shape change in another box?")),
        item("⚽", 2, t("to‘p ichidagi narsa", "то, чем накачан мяч", "what a ball is pumped with"), t("U butun to‘pni to‘ldiradi va siqiladi.", "Оно заполняет весь мяч и сжимается.", "It fills the whole ball and can be squeezed.")),
        item("🥛", 1, t("sut", "молоко", "milk"), t("Stakandan kosaga quysak, nima o‘zgaradi?", "Что изменится, если перелить его в миску?", "What changes if you pour it into a bowl?")),
        item("🧂", 0, t("tuzning bitta donasi", "одна крупинка соли", "one grain of salt"), t("Bitta donaga lupa bilan qara: shakli o‘zgaradimi?", "Посмотри на одну крупинку в лупу: меняется ли её форма?", "Look at one grain through a lens: does its shape change?")),
        item("🫧", 2, t("pufak ichidagi narsa", "то, что внутри пузыря", "what is inside a bubble"), t("Pufak yorilganda u hamma tomonga tarqaladi.", "Когда пузырь лопнет, оно разлетится во все стороны.", "When the bubble bursts, it spreads in all directions.")),
      ],
    },
    explain: [
      ask(
        t("200 ml suvni stakandan ingichka shishaga quydik. Nima o‘zgardi?", "200 мл воды перелили из стакана в узкую бутылку. Что изменилось?", "200 ml of water was poured from a glass into a narrow bottle. What changed?"),
        [t("Suvning hajmi", "Объём воды", "The volume of the water"), t("Suvning massasi", "Масса воды", "The mass of the water"), t("Suvning shakli", "Форма воды", "The shape of the water")],
        2,
        t("Suv qo‘shilmadi ham, to‘kilmadi ham.", "Воду не добавляли и не проливали.", "No water was added or spilled."),
      ),
      ask(
        t("Teskari stakanni suvga tik botirsak, ichiga suv to‘lmaydi. Nega?", "Перевёрнутый стакан опустили прямо в воду, и вода его не заполнила. Почему?", "A glass is pushed straight down into water upside down, and water does not fill it. Why?"),
        [
          t("Stakan suvni itaradi", "Стакан отталкивает воду", "The glass pushes water away"),
          t("Ichidagi havo joy egallab turibdi", "Место внутри занимает воздух", "Air takes up the space inside"),
          t("Suv yuqoriga oqa olmaydi", "Вода не умеет подниматься", "Water can never rise"),
        ],
        1,
        t("Stakan rostdan ham bo‘shmidi?", "Был ли стакан на самом деле пустым?", "Was the glass really empty?"),
      ),
    ],
    try: t("Teskari stakan tajribasini kattalar bilan uyda takrorla. Ichiga quruq qog‘oz sol!", "Повтори опыт с перевёрнутым стаканом вместе со взрослым. Положи внутрь сухую бумагу!", "Try the upside-down glass with a grown-up. Put dry paper inside!"),
  },
  {
    id: "light",
    grade: 4,
    emoji: "💡",
    moePage: 75,
    title: t("Yorug‘lik va soya", "Свет и тень", "Light and shadow"),
    wonder: ask(
      t("Kitob o‘zi nur sochmaydi. Nega biz uni ko‘ramiz?", "Книга не светится. Почему мы её видим?", "A book gives no light. Why can we see it?"),
      [
        t("Ko‘zimizdan nur chiqadi", "Из наших глаз выходят лучи", "Rays come out of our eyes"),
        t("Kitobdan qaytgan yorug‘lik ko‘zimizga tushadi", "Свет отражается от книги и попадает в глаза", "Light bounces off the book into our eyes"),
        t("Kitob sezilmas darajada nur sochadi", "Книга светится, но очень слабо", "The book glows very faintly"),
      ],
      1,
      t("Butunlay qorong‘i xonada kitob ko‘rinadimi?", "Видно ли книгу в совсем тёмной комнате?", "Can you see the book in a completely dark room?"),
    ),
    look: [
      { emoji: "💡", text: t("Yorug‘lik manbai o‘zi nur sochadi.", "Источник света светит сам.", "A light source gives its own light.") },
      { emoji: "📏", text: t("Yorug‘lik to‘g‘ri chiziq bo‘ylab tarqaladi.", "Свет идёт по прямой.", "Light travels in straight lines.") },
      { emoji: "🪞", text: t("Yorug‘lik narsalardan qaytadi.", "Свет отражается от предметов.", "Light bounces off things.") },
      { emoji: "👤", text: t("Narsa yorug‘lik yo‘lini to‘ssa, soya paydo bo‘ladi.", "Если предмет загородил свет, появляется тень.", "When something blocks light, there is a shadow.") },
    ],
    sort: {
      q: t("O‘zi nur sochadimi yoki yorug‘likni qaytaradimi?", "Светит само или отражает свет?", "Does it give its own light or reflect light?"),
      groups: [
        { emoji: "💡", name: t("O‘zi nur sochadi", "Светит само", "Gives light") },
        { emoji: "↩️", name: t("Qaytaradi", "Отражает", "Reflects") },
      ],
      items: [
        item("☀️", 0, t("Quyosh", "Солнце", "the Sun"), t("Unga yorug‘lik qayerdan kelardi?", "Есть ли рядом что-то ярче, что могло бы его осветить?", "Is there anything brighter nearby to light it?")),
        item("🌕", 1, t("Oy", "Луна", "the Moon"), t("Oy ba’zan to‘la, ba’zan o‘roq bo‘lib ko‘rinadi. Uni nima yoritadi?", "Луна бывает то круглой, то серпом. Что её освещает?", "The Moon looks full or like a crescent. What lights it?")),
        item("🕯️", 0, t("yonayotgan sham", "горящая свеча", "a burning candle"), t("Qorong‘i xonada u bilan yorug‘ bo‘ladimi?", "Станет ли с ней светлее в тёмной комнате?", "Does it make a dark room brighter?")),
        item("🪞", 1, t("ko‘zgu", "зеркало", "a mirror"), t("Qorong‘ida ko‘zguda biror narsa ko‘rinadimi?", "Видно ли что-нибудь в зеркале в темноте?", "Can you see anything in a mirror in the dark?")),
        item("📖", 1, t("kitob", "книга", "a book"), t("Chiroqni o‘chirsak, u ko‘rinadimi?", "Видно ли её, если выключить свет?", "Can you see it with the lights off?")),
        item("🌟", 0, t("yulduz", "звезда", "a star"), t("Quyosh ham yulduz.", "Солнце — тоже звезда.", "The Sun is a star too.")),
      ],
    },
    explain: [
      ask(
        t("To‘pni devordan uzoqlashtirib, chiroqqa yaqinlashtirdik. Devordagi soya qanday bo‘ladi?", "Мяч отодвинули от стены ближе к лампе. Какой станет тень на стене?", "A ball is moved away from the wall and closer to the lamp. What happens to its shadow?"),
        [t("Kichrayadi", "Меньше", "It gets smaller"), t("O‘zgarmaydi", "Не изменится", "It stays the same"), t("Kattalashadi", "Больше", "It gets bigger")],
        2,
        t("Chiroq, to‘p, devor va to‘p chetidan o‘tgan nurlarni chiz.", "Нарисуй лампу, мяч, стену и лучи, которые проходят по краям мяча.", "Draw the lamp, the ball, the wall and the rays that pass the edges of the ball."),
      ),
      ask(
        t("Soya kattaligi masofaga bog‘liqmi? Tajribada nimani o‘zgartiramiz?", "Зависит ли тень от расстояния до лампы? Что менять в опыте?", "Does a shadow depend on the distance to the lamp? What should we change in the test?"),
        [
          t("Faqat to‘p bilan chiroq orasidagi masofani", "Только расстояние от мяча до лампы", "Only the distance from the ball to the lamp"),
          t("Masofani ham, to‘pni ham", "И расстояние, и мяч", "Both the distance and the ball"),
          t("Faqat to‘pni", "Только мяч", "Only the ball"),
        ],
        0,
        t("Bir nechta narsani o‘zgartirsak, soya nimadan o‘zgarganini bilmaymiz.", "Если менять сразу всё, не узнаем, от чего изменилась тень.", "If everything changes at once, we can't tell what changed the shadow."),
      ),
    ],
    try: t("Fonar yoqib, devorga qo‘ling soyasini tushir. Uni kattalashtirib ko‘r.", "Посвети фонариком и сделай тень руки на стене. Как сделать её больше?", "Make a shadow of your hand with a torch. How can you make it bigger?"),
  },
];

export const worldFor = (grade: Grade) => WORLD.filter((x) => x.grade === grade);

/** The parts of a lesson: guess, look, sort, explain, find out. */
export const WORLD_PARTS = ["guess", "look", "sort", "explain", "found"] as const;
export type WorldPart = (typeof WORLD_PARTS)[number];

export type WorldStep = { kind: "guess" } | { kind: "look" } | { kind: "sort"; n: number } | { kind: "explain"; n: number } | { kind: "found" };

export const worldSteps = (x: WorldTopic): WorldStep[] => [
  { kind: "guess" },
  { kind: "look" },
  ...x.sort.items.map((_, n): WorldStep => ({ kind: "sort", n })),
  ...x.explain.map((_, n): WorldStep => ({ kind: "explain", n })),
  { kind: "found" },
];
