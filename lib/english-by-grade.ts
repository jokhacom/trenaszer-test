// English books for grades 2, 3 and 4 (grade 1 and the method are in english.ts).
// They grow with the child: grade 2 has in / on / under, "can" and more than
// one; grade 3 tells a story in the past; grade 4 reads about real things.
// The words stay simple: these children are beginners too.
// Uzbek texts must be checked by a native speaker before release.

import type { EnglishUnit, Page, Word } from "./english";

const w = (en: string, emoji: string, uz: string, ru: string): Word => ({ en, emoji, uz, ru, kind: "thing" });
const page = (place: Page["place"], scene: string[], en: string, uz: string, ru: string): Page => ({ place, scene, en, uz, ru });
const say = (en: string, emoji: string, uz: string, ru: string) => ({ en, emoji, uz, ru });
const pic = (emoji: string, name: string) => ({ emoji, name });
const line = (name: string) => ({ name });
const pick = (emoji: string, en: string) => ({ emoji, en });

/** The child's own page from the words of the slots. */
function own(slots: EnglishUnit["own"]["slots"], text: (...words: string[]) => string): EnglishUnit["own"] {
  return { slots, text: (p) => text(...p.map((x, i) => slots[i][x].en)) };
}

export const GRADE_ENGLISH: EnglishUnit[] = [
  // ---------- Grade 2 ----------
  {
    id: "my-ball",
    grade: 2,
    emoji: "⚽",
    title: "Where Is My Ball?",
    guess: { uz: "Koptok yo‘qoldi. Sence, u qayerda?", ru: "Мяч потерялся. Как думаешь, где он?", en: "The ball is lost. Where do you think it is?" },
    pages: [
      page("home", ["⚽", "❓"], "I have a ball. Where is it?", "Mening koptogim bor. U qayerda?", "У меня есть мяч. Где он?"),
      page("home", ["🪑"], "Is it on the chair? No, it is not.", "U stul ustidami? Yo‘q.", "Он на стуле? Нет."),
      page("home", ["📦", "🐱", "🐱"], "Is it in the box? No! Two kittens are in the box.", "U qutidami? Yo‘q! Qutida ikkita mushukcha bor.", "Он в коробке? Нет! В коробке два котёнка."),
      page("yard", ["🌳", "⚽"], "Is it under the tree? Yes, it is!", "U daraxt tagidami? Ha!", "Он под деревом? Да!"),
      page("yard", ["⚽", "🐱", "🐱"], "Now the kittens and I can play.", "Endi mushukchalar bilan o‘ynasak bo‘ladi.", "Теперь мы с котятами можем играть."),
    ],
    questions: [
      { q: { uz: "Koptok qayerdan topildi?", ru: "Где нашёлся мяч?", en: "Where was the ball?" }, options: [pic("🪑", "chair"), pic("🌳", "tree"), pic("📦", "box")], correct: 1, page: 3 },
      { q: { uz: "Qutida kim bor edi?", ru: "Кто был в коробке?", en: "Who was in the box?" }, options: [pic("🐱🐱", "kittens"), pic("🐶🐶", "puppies"), pic("🐥🐥", "chicks")], correct: 0, page: 2 },
    ],
    words: [w("ball", "⚽", "koptok", "мяч"), w("chair", "🪑", "stul", "стул"), w("box", "📦", "quti", "коробка"), w("tree", "🌳", "daraxt", "дерево"), w("kittens", "🐱🐱", "mushukchalar", "котята")],
    ask: ["chair", "tree", "box", "kittens"],
    sounds: [
      { word: "box", gap: "o", letters: ["a", "o", "i"] },
      { word: "chair", gap: "ch", letters: ["sh", "th", "ch"] },
      { word: "tree", gap: "ee", letters: ["ee", "oo", "ay"] },
    ],
    sentences: [say("It is under the tree.", "🌳", "U daraxt tagida.", "Он под деревом."), say("Two kittens are in the box.", "📦", "Qutida ikkita mushukcha bor.", "В коробке два котёнка.")],
    own: own(
      [
        [pick("🐱", "cat"), pick("🐶", "dog"), pick("🐔", "hen"), pick("⚽", "ball")],
        [pick("📦", "in the box"), pick("🪑", "on the chair"), pick("🌳", "under the tree")],
      ],
      (a, b) => `The ${a} is ${b}.`,
    ),
  },
  {
    id: "i-can",
    grade: 2,
    emoji: "🐒",
    title: "I Can Do It Too!",
    guess: { uz: "Maymun nimalarni qila oladi? Sen-chi?", ru: "Что умеет обезьяна? А ты?", en: "What can a monkey do? What can you do?" },
    pages: [
      page("yard", ["🐦"], "A bird can fly. I can't fly.", "Qush ucha oladi. Men ucha olmayman.", "Птица умеет летать. Я не умею."),
      page("water", ["🐟"], "A fish can swim. I can swim too!", "Baliq suza oladi. Men ham suza olaman!", "Рыба умеет плавать. Я тоже умею!"),
      page("yard", ["🐴"], "A horse can run fast. I can run too!", "Ot tez chopa oladi. Men ham chopa olaman!", "Лошадь умеет быстро бегать. Я тоже умею!"),
      page("yard", ["🐒", "🌳"], "A monkey can climb trees. I can climb too!", "Maymun daraxtga chiqa oladi. Men ham chiqa olaman!", "Обезьяна умеет лазить по деревьям. Я тоже умею!"),
      page("home", ["📚", "🐒"], "I can read books. A monkey can't read!", "Men kitob o‘qiy olaman. Maymun esa o‘qiy olmaydi!", "Я умею читать книги. А обезьяна не умеет!"),
    ],
    questions: [
      { q: { uz: "Kim ucha oladi?", ru: "Кто умеет летать?", en: "Who can fly?" }, options: [pic("🐴", "horse"), pic("🐟", "fish"), pic("🐦", "bird")], correct: 2, page: 0 },
      { q: { uz: "Maymun nima qila olmaydi?", ru: "Чего не умеет обезьяна?", en: "What can't the monkey do?" }, options: [pic("📖", "read"), pic("🌳", "climb")], correct: 0, page: 4 },
    ],
    words: [w("bird", "🐦", "qush", "птица"), w("fish", "🐟", "baliq", "рыба"), w("horse", "🐴", "ot", "лошадь"), w("monkey", "🐒", "maymun", "обезьяна"), w("books", "📚", "kitoblar", "книги")],
    ask: ["horse", "bird", "books", "monkey"],
    sounds: [
      { word: "fish", gap: "sh", letters: ["ch", "sh", "th"] },
      { word: "books", gap: "oo", letters: ["oo", "ee", "ay"] },
      { word: "bird", gap: "b", letters: ["d", "p", "b"] },
    ],
    sentences: [say("A horse can run fast.", "🐴", "Ot tez chopa oladi.", "Лошадь умеет быстро бегать."), say("I can read books.", "📚", "Men kitob o‘qiy olaman.", "Я умею читать книги.")],
    own: own(
      [
        [pick("🏃", "run"), pick("🏊", "swim"), pick("📖", "read"), pick("🚲", "ride a bike")],
        [pick("🎤", "sing"), pick("🎨", "draw"), pick("💃", "dance"), pick("🍳", "cook")],
      ],
      (a, b) => `I can ${a} and ${b}.`,
    ),
  },
  // ---------- Grade 3 ----------
  {
    id: "seed",
    grade: 3,
    emoji: "🌻",
    title: "Malika and the Seed",
    guess: { uz: "Malikada kichkina urug‘ bor. Undan nima o‘sadi?", ru: "У Малики есть маленькое семечко. Что из него вырастет?", en: "Malika has a small seed. What will it grow into?" },
    pages: [
      page("home", ["👧", "🌰"], "Malika had a small seed.", "Malikada kichkina urug‘ bor edi.", "У Малики было маленькое семечко."),
      page("home", ["🪴", "💧"], "She put it in a pot and gave it water.", "U urug‘ni tuvakka ekib, suv quydi.", "Она посадила его в горшок и полила водой."),
      page("home", ["👧", "📅"], "She waited for a week, but nothing happened.", "U bir hafta kutdi, lekin hech narsa bo‘lmadi.", "Она ждала неделю, но ничего не произошло."),
      page("home", ["🌱", "☀️"], "Then one morning she saw a green leaf.", "Keyin bir kuni ertalab u yashil barg ko‘rdi.", "А однажды утром она увидела зелёный листик."),
      page("yard", ["🌻"], "In summer there was a big yellow flower.", "Yozda katta sariq gul ochildi.", "Летом вырос большой жёлтый цветок."),
      page("yard", ["👧", "👦", "🌻"], "Malika gave the new seeds to her friends.", "Malika yangi urug‘larni do‘stlariga berdi.", "Новые семечки Малика подарила друзьям."),
    ],
    questions: [
      { q: { uz: "Malika avval nima qildi?", ru: "Что Малика сделала сначала?", en: "What did Malika do first?" }, options: [line("She saw a leaf."), line("She put the seed in a pot."), line("She gave seeds to her friends.")], correct: 1, page: 1 },
      { q: { uz: "Gul qanday edi?", ru: "Каким был цветок?", en: "What was the flower like?" }, options: [line("small and red"), line("green and small"), line("big and yellow")], correct: 2, page: 4 },
    ],
    words: [w("seed", "🌰", "urug‘", "семечко"), w("pot", "🪴", "tuvak", "горшок"), w("water", "💧", "suv", "вода"), w("leaf", "🍃", "barg", "лист"), w("flower", "🌻", "gul", "цветок")],
    ask: ["leaf", "seed", "water", "pot", "flower"],
    sounds: [
      { word: "seed", gap: "ee", letters: ["oo", "ee", "ai"] },
      { word: "leaf", gap: "ea", letters: ["ea", "oa", "ou"] },
      { word: "flower", gap: "ow", letters: ["ay", "ee", "ow"] },
    ],
    sentences: [say("Then she saw a green leaf.", "🍃", "Keyin u yashil barg ko‘rdi.", "Потом она увидела зелёный листик."), say("She waited for a week.", "📅", "U bir hafta kutdi.", "Она ждала неделю.")],
    own: own(
      [
        [pick("🔴", "red"), pick("🟡", "yellow"), pick("🐘", "big"), pick("🐭", "small")],
        [pick("🌸", "flower"), pick("🐦", "bird"), pick("🌳", "tree"), pick("🐟", "fish")],
      ],
      (a, b) => `This morning I saw a ${a} ${b}.`,
    ),
  },
  {
    id: "lost-key",
    grade: 3,
    emoji: "🔑",
    title: "The Lost Key",
    guess: { uz: "Timur kalitini topa olmayapti. Sence, kalit kimda?", ru: "Тимур не может найти ключ. Как думаешь, у кого он?", en: "Timur can't find his key. Who do you think has it?" },
    pages: [
      page("yard", ["👦", "🚪"], "Timur came home, but the door was locked.", "Timur uyga keldi, lekin eshik qulf edi.", "Тимур пришёл домой, но дверь была заперта."),
      page("yard", ["🎒", "👦"], "He looked for the key in his bag.", "U kalitni sumkasidan qidirdi.", "Он поискал ключ в рюкзаке."),
      page("yard", ["🎒", "📕", "✏️"], "There was a book and a pencil, but no key.", "Unda kitob va qalam bor edi, kalit esa yo‘q.", "Там были книга и карандаш, а ключа не было."),
      page("yard", ["👦", "❄️"], "It was cold, and Timur was sad.", "Havo sovuq edi, Timur xafa bo‘ldi.", "Было холодно, и Тимур расстроился."),
      page("yard", ["👴", "🔑"], "Then his grandpa came. “You gave me the key!” he said.", "Shunda bobosi keldi. «Kalitni menga bergan eding-ku!» — dedi u.", "Тут пришёл дедушка. «Ты же отдал ключ мне!» — сказал он."),
      page("home", ["👴", "👦"], "They laughed and went inside.", "Ular kulib, ichkariga kirishdi.", "Они засмеялись и вошли в дом."),
    ],
    questions: [
      { q: { uz: "Nega Timur uyga kira olmadi?", ru: "Почему Тимур не мог войти в дом?", en: "Why couldn't Timur go inside?" }, options: [line("The door was locked."), line("He was at school."), line("It was too dark.")], correct: 0, page: 0 },
      { q: { uz: "Kalit kimda edi?", ru: "У кого был ключ?", en: "Who had the key?" }, options: [line("Timur"), line("his friend"), line("his grandpa")], correct: 2, page: 4 },
    ],
    words: [w("door", "🚪", "eshik", "дверь"), w("key", "🔑", "kalit", "ключ"), w("bag", "🎒", "sumka", "рюкзак"), w("book", "📕", "kitob", "книга"), w("pencil", "✏️", "qalam", "карандаш")],
    ask: ["key", "pencil", "door", "bag"],
    sounds: [
      { word: "book", gap: "oo", letters: ["ee", "oo", "ai"] },
      { word: "pencil", gap: "p", letters: ["b", "t", "p"] },
      { word: "key", gap: "k", letters: ["k", "g", "h"] },
    ],
    sentences: [say("He looked for the key.", "🔑", "U kalitni qidirdi.", "Он искал ключ."), say("The door was locked.", "🚪", "Eshik qulf edi.", "Дверь была заперта.")],
    own: own(
      [
        [pick("📕", "book"), pick("✏️", "pencil"), pick("🔑", "key"), pick("⚽", "ball")],
        [pick("🍋", "lemon"), pick("🧢", "cap"), pick("🧸", "teddy bear"), pick("🍌", "banana")],
      ],
      (a, b) => `There was a ${a} and a ${b} in my bag.`,
    ),
  },
  // ---------- Grade 4 ----------
  {
    id: "silk-road",
    grade: 4,
    emoji: "🐪",
    title: "The Silk Road",
    guess: { uz: "Bu yo‘ldan tuyalar yurgan. Savdogarlar nima olib yurgan?", ru: "По этой дороге шли верблюды. Что везли купцы?", en: "Camels walked along this road. What did the traders carry?" },
    pages: [
      page("market", ["🐪", "🐪"], "Long ago there was a famous road from China to Europe.", "Qadimda Xitoydan Yevropaga mashhur yo‘l bor edi.", "Давным-давно была знаменитая дорога из Китая в Европу."),
      page("market", ["🧵", "🐪"], "We call it the Silk Road because traders carried silk.", "Uni Ipak yo‘li deymiz, chunki savdogarlar ipak olib yurgan.", "Мы называем её Шёлковым путём, потому что купцы везли шёлк."),
      page("market", ["🐪", "📅"], "They rode camels and travelled for many months.", "Ular tuyada ko‘p oylar yo‘l yurishgan.", "Они ехали на верблюдах много месяцев."),
      page("market", ["🕌", "📜"], "In Samarkand they rested and bought good paper.", "Samarqandda ular dam olib, yaxshi qog‘oz sotib olishgan.", "В Самарканде они отдыхали и покупали хорошую бумагу."),
      page("market", ["🎶", "💬"], "Traders also shared stories, music and new ideas.", "Savdogarlar hikoyalar, musiqa va yangi g‘oyalar bilan ham bo‘lishgan.", "Купцы делились историями, музыкой и новыми идеями."),
      page("yard", ["🕌"], "Today you can still see the blue domes of the old city.", "Bugun ham eski shaharning moviy gumbazlarini ko‘rish mumkin.", "И сегодня можно увидеть голубые купола старого города."),
    ],
    questions: [
      { q: { uz: "Nega bu yo‘l Ipak yo‘li deyiladi?", ru: "Почему дорогу называют Шёлковым путём?", en: "Why is it called the Silk Road?" }, options: [line("The road was very soft."), line("Silk grew along the road."), line("Traders carried silk.")], correct: 2, page: 1 },
      { q: { uz: "Savdogarlar moldan tashqari nima olib kelgan?", ru: "Что ещё приносили купцы, кроме товаров?", en: "What did traders bring besides goods?" }, options: [line("cars and phones"), line("stories, music and ideas"), line("nothing else")], correct: 1, page: 4 },
    ],
    words: [w("road", "🛣️", "yo‘l", "дорога"), w("camels", "🐪", "tuyalar", "верблюды"), w("paper", "📜", "qog‘oz", "бумага"), w("music", "🎶", "musiqa", "музыка"), w("city", "🏙️", "shahar", "город")],
    ask: ["paper", "road", "city", "camels", "music"],
    sounds: [
      { word: "road", gap: "oa", letters: ["ee", "oa", "ai"] },
      { word: "paper", gap: "er", letters: ["er", "oo", "ay"] },
      { word: "city", gap: "c", letters: ["k", "g", "c"] },
    ],
    sentences: [say("They travelled for many months.", "🐪", "Ular ko‘p oylar yo‘l yurishgan.", "Они ехали много месяцев."), say("In Samarkand they bought good paper.", "📜", "Samarqandda ular yaxshi qog‘oz sotib olishgan.", "В Самарканде они покупали хорошую бумагу.")],
    own: own(
      [
        [pick("🍵", "tea"), pick("🧂", "salt"), pick("🍇", "grapes"), pick("📜", "paper")],
        [pick("🕌", "Samarkand"), pick("🐼", "China"), pick("🏰", "Europe")],
      ],
      (a, b) => `Long ago I carried ${a} to ${b}.`,
    ),
  },
  {
    id: "autumn-leaves",
    grade: 4,
    emoji: "🍂",
    title: "Why Do Leaves Fall?",
    guess: { uz: "Kuzda barglar to‘kiladi. Sence, nega?", ru: "Осенью листья опадают. Как думаешь, зачем это дереву?", en: "Leaves fall in autumn. Why do you think trees do this?" },
    pages: [
      page("yard", ["🌳", "☀️"], "In summer, green leaves make food for the tree.", "Yozda yashil barglar daraxt uchun oziq tayyorlaydi.", "Летом зелёные листья делают пищу для дерева."),
      page("yard", ["🌳", "🍂"], "In autumn the days get shorter and colder.", "Kuzda kunlar qisqaradi va sovuqlashadi.", "Осенью дни становятся короче и холоднее."),
      page("yard", ["🍃", "🍂"], "The leaves stop making food and lose their green colour.", "Barglar oziq tayyorlashni to‘xtatadi va yashil rangini yo‘qotadi.", "Листья перестают делать пищу и теряют зелёный цвет."),
      page("yard", ["🍁"], "Now we can see yellow, orange and red leaves.", "Endi biz sariq, to‘q sariq va qizil barglarni ko‘ramiz.", "Теперь мы видим жёлтые, оранжевые и красные листья."),
      page("yard", ["❄️", "💧"], "The leaves fall, so the tree keeps more water in winter.", "Barglar to‘kiladi va daraxt qishda ko‘proq suv saqlab qoladi.", "Листья опадают, и зимой дерево сохраняет больше воды."),
      page("yard", ["🌱"], "In spring new leaves grow again.", "Bahorda yana yangi barglar o‘sadi.", "Весной снова вырастают новые листья."),
    ],
    questions: [
      { q: { uz: "Yozda barglar daraxt uchun nima qiladi?", ru: "Что листья делают для дерева летом?", en: "What do leaves do for the tree in summer?" }, options: [line("They make food."), line("They catch insects."), line("They drink rain.")], correct: 0, page: 0 },
      { q: { uz: "Barglarsiz daraxt qishda nimaga erishadi?", ru: "Что дерево выигрывает зимой без листьев?", en: "How does losing leaves help the tree in winter?" }, options: [line("It grows faster."), line("It keeps more water."), line("It looks beautiful.")], correct: 1, page: 4 },
    ],
    words: [w("tree", "🌳", "daraxt", "дерево"), w("leaves", "🍂", "barglar", "листья"), w("water", "💧", "suv", "вода"), w("winter", "❄️", "qish", "зима"), w("summer", "☀️", "yoz", "лето"), w("spring", "🌱", "bahor", "весна")],
    ask: ["leaves", "winter", "water", "spring", "summer"],
    sounds: [
      { word: "leaves", gap: "ea", letters: ["oa", "ou", "ea"] },
      { word: "spring", gap: "ng", letters: ["ng", "sh", "th"] },
      { word: "winter", gap: "er", letters: ["ay", "er", "oo"] },
    ],
    sentences: [say("In spring new leaves grow again.", "🌱", "Bahorda yana yangi barglar o‘sadi.", "Весной снова вырастают новые листья."), say("The days get shorter and colder.", "🍂", "Kunlar qisqaradi va sovuqlashadi.", "Дни становятся короче и холоднее.")],
    own: own(
      [
        [pick("🌱", "spring"), pick("☀️", "summer"), pick("🍂", "autumn"), pick("❄️", "winter")],
        [pick("🏊", "swim"), pick("🎨", "paint"), pick("🚲", "ride my bike"), pick("📖", "read")],
      ],
      (a, b) => `In ${a} I like to ${b}.`,
    ),
  },
];
