import type { Grade, Lang } from "./types";
import type { Tr } from "./words";

// Uzbek: Latin alphabet; o‘/g‘ written with ‘ (U+2018) as on gov.uz — the
// U+02BB letter is missing from the site font and renders with a gap.
// Spelling must be checked against imlo.uz before release.

const S = {
  appName: { uz: "Mirodil", ru: "Миродил", en: "Mirodil" },
  tagline: {
    uz: "Birga o‘ylaymiz — javobni o‘zing topasan!",
    ru: "Подумаем вместе — ответ найдёшь сам!",
    en: "Let's think together — you'll find the answer!",
  },


  // Welcome
  hello: { uz: "Salom! Men Mirodilman.", ru: "Привет! Я Миродил.", en: "Hi! I'm Mirodil." },
  helloMore: {
    uz: "Masalalarni birga yechamiz. Lekin javobni o‘zing topasan!",
    ru: "Будем решать задачи вместе. Но ответ ты найдёшь сам!",
    en: "Let's solve problems together. But you will find the answer yourself!",
  },
  chooseLang: { uz: "Tilni tanla", ru: "Выбери язык", en: "Choose a language" },
  chooseAvatar: { uz: "Qahramoningni tanla", ru: "Выбери своего героя", en: "Choose your hero" },
  chooseGrade: { uz: "Nechanchi sinfda o‘qiysan?", ru: "В каком ты классе?", en: "What grade are you in?" },
  start: { uz: "Boshladik!", ru: "Начинаем!", en: "Let's go!" },

  // Home
  navHome: { uz: "Bosh sahifa", ru: "Главная", en: "Home" },
  navLessons: { uz: "Darslar", ru: "Уроки", en: "Lessons" },
  navRewards: { uz: "Yutuqlar", ru: "Достижения", en: "Rewards" },
  navParents: { uz: "Ota-onalar", ru: "Родителям", en: "Parents" },
  greet: { uz: "Assalomu alaykum! Men — Mirodil!", ru: "Ассалому алайкум! Я — Миродил!", en: "Assalomu alaykum! I'm Mirodil!" },
  greetMore: {
    uz: "Keling, birga o‘rganamiz va bilimlar atlasini to‘qiymiz!",
    ru: "Давай учиться и ткать наш атлас знаний!",
    en: "Let's learn and weave our atlas of knowledge!",
  },
  hi: { uz: "Salom!", ru: "Привет!", en: "Hello!" },
  hiMore: { uz: "Bugun yangi bilimlar kashf etamiz!", ru: "Сегодня откроем что-то новое!", en: "Let's discover something new today!" },
  goalsTitle: { uz: "Bugungi vazifalar", ru: "Задания на сегодня", en: "Today's goals" },
  goalMath: { uz: "Matematikadan 2 ta masala", ru: "Две задачи по математике", en: "Two maths problems" },
  goalRead: { uz: "Bitta hikoya o‘qish", ru: "Прочитать историю", en: "Read a story" },
  goalSticker: { uz: "Yangi stiker olish", ru: "Получить новый стикер", en: "Get a new sticker" },
  goalCandies: { uz: "10 ta konfet to‘plash", ru: "Собрать 10 конфет", en: "Collect 10 candies" },
  goalDone: { uz: "bajarildi", ru: "сделано", en: "done" },
  quickTitle: { uz: "Tezkor kirish", ru: "Быстрый доступ", en: "Quick access" },
  tenMinutes: { uz: "10 daqiqa", ru: "10 минут", en: "10 minutes" },
  subjects: { uz: "Fanlar", ru: "Предметы", en: "Subjects" },
  lessonsMore: { uz: "Mashg‘ulotni tanla.", ru: "Выбери, чем займёмся.", en: "Choose what to do." },
  topicsDone: { uz: "{a} / {b} mavzu", ru: "Темы: {a} из {b}", en: "Topics: {a} of {b}" },
  storiesDone: { uz: "{a} / {b} hikoya", ru: "Истории: {a} из {b}", en: "Stories: {a} of {b}" },
  photoDone: { uz: "Yechilgan: {a}", ru: "Решено: {a}", en: "Solved: {a}" },
  topicGoal: { uz: "Mavzudan {n} ta masalani o‘zing yech — u to‘liq o‘rganiladi.", ru: "Реши сам {n} задач темы, и она пройдена.", en: "Solve {n} problems of a topic yourself to finish it." },
  topicPrize: { uz: "Mavzuni yakunla va medal ol!", ru: "Пройди тему и получи медаль!", en: "Finish a topic and get a medal!" },
  medalsTab: { uz: "Medallar", ru: "Медали", en: "Medals" },
  levelsTab: { uz: "Darajalar", ru: "Уровни", en: "Levels" },
  rewardsMore: { uz: "Masala yech, konfet to‘pla va yangi yutuqlarni och!", ru: "Решай, собирай конфеты и открывай новые награды!", en: "Solve, collect candies and open new rewards!" },
  step: { uz: "{n}-daraja", ru: "{n} уровень", en: "Level {n}" },
  medalsMine: { uz: "Mening medallarim", ru: "Мои медали", en: "My medals" },
  nextGoal: { uz: "Keyingi maqsad", ru: "Следующая цель", en: "Next goal" },
  medalFirst: { uz: "Birinchi masala", ru: "Первая задача", en: "First problem" },
  medalStory: { uz: "Birinchi hikoya", ru: "Первая история", en: "First story" },
  medalTen: { uz: "10 ta masala", ru: "10 задач", en: "10 problems" },
  medalTopic: { uz: "To‘liq mavzu", ru: "Целая тема", en: "A whole topic" },
  medalPhoto: { uz: "3 ta suratdagi masala", ru: "3 задачи по фото", en: "3 photo tasks" },
  medalWeek: { uz: "7 kun mashg‘ulot", ru: "7 дней занятий", en: "7 days of study" },
  medalReader: { uz: "5 ta hikoya", ru: "5 историй", en: "5 stories" },
  medalFifty: { uz: "50 ta masala", ru: "50 задач", en: "50 problems" },
  medalMaster: { uz: "Matematika ustasi", ru: "Мастер математики", en: "Maths master" },
  pickHero: { uz: "Ochilgan avatarni bosib tanla", ru: "Нажми на открытую аватарку, чтобы выбрать её", en: "Tap an open avatar to choose it" },
  resultsTitle: { uz: "Mening natijam", ru: "Мои результаты", en: "My results" },
  overall: { uz: "Umumiy natija", ru: "Общий прогресс", en: "Overall progress" },
  bySubject: { uz: "Fanlar bo‘yicha", ru: "По предметам", en: "By subject" },
  week: { uz: "So‘nggi 7 kunda bajarilgan topshiriqlar", ru: "Задания за последние 7 дней", en: "Tasks in the last 7 days" },
  statSolved: { uz: "O‘zi yechgan masalalar", ru: "Решено самостоятельно", en: "Solved independently" },
  statTopics: { uz: "O‘rganilgan mavzular", ru: "Пройдено тем", en: "Topics finished" },
  statMedals: { uz: "Olingan medallar", ru: "Получено медалей", en: "Medals earned" },
  parentMore: { uz: "Farzandingizning natijalari va faolligi.", ru: "Результаты и занятия вашего ребёнка.", en: "Your child's results and activity." },
  reportTitle: { uz: "Batafsil hisobot", ru: "Подробный отчёт", en: "Detailed report" },
  historyTitle: { uz: "O‘qish tarixi", ru: "История обучения", en: "Learning history" },
  historyEmpty: { uz: "Birinchi mashg‘ulotdan keyin bu yerda kunlar paydo bo‘ladi.", ru: "После первого занятия здесь появятся дни.", en: "Days will appear here after the first lesson." },
  historyDay: { uz: "matematika {m}, o‘qish {r}, surat {p}", ru: "математика {m}, чтение {r}, по фото {p}", en: "maths {m}, reading {r}, photo {p}" },
  historyThatDay: { uz: "mashg‘ulot bo‘lgan", ru: "были занятия", en: "studied" },
  gateTitle: { uz: "Bu bo‘lim kattalar uchun", ru: "Этот раздел для взрослых", en: "This section is for grown-ups" },
  gateText: { uz: "Kirish uchun misolni yeching:", ru: "Чтобы войти, решите пример:", en: "To enter, solve this:" },
  gateWrong: { uz: "Noto‘g‘ri. Mana yangi misol.", ru: "Неверно. Вот новый пример.", en: "Not right. Here is a new one." },
  gateOpen: { uz: "Kirish", ru: "Войти", en: "Enter" },
  earnedSticker: { uz: "yangi stiker", ru: "новый стикер", en: "new sticker" },
  atlasTitle: { uz: "Bilimlar atlasi", ru: "Твой атлас знаний", en: "Your atlas of knowledge" },
  atlasRows: { uz: "Yechilgan masalalar", ru: "Решено задач", en: "Tasks solved" },
  atlasFinished: { uz: "To‘qib bo‘lingan atlaslar: {n}", ru: "Готовых полотен атласа: {n}", en: "Finished atlas cloths: {n}" },
  pickActivity: { uz: "Mashg‘ulotni tanla", ru: "Выбери занятие", en: "Choose an activity" },
  photoShort: { uz: "Suratdan masala", ru: "Задача по фото", en: "Photo task" },
  games: { uz: "O‘yinlar", ru: "Игры", en: "Games" },
  anySubject: { uz: "Istalgan fan", ru: "Любой предмет", en: "Any subject" },
  photoTitle: { uz: "Masalani suratga ol", ru: "Сфотографируй задачу", en: "Take a photo of a problem" },
  photoDesc: { uz: "Bitta masala ham bo‘ladi", ru: "Можно даже одну задачу", en: "Even just one problem" },
  sessionTitle: { uz: "10 daqiqalik dars", ru: "Занятие на 10 минут", en: "10-minute lesson" },
  sessionDesc: { uz: "Bugungi masalalar", ru: "Задачи на сегодня", en: "Today's problems" },
  barTitle: { uz: "Masala chizmasini yig‘", ru: "Собери схему задачи", en: "Build the problem picture" },
  barDesc: { uz: "Kesmalar bilan o‘yin", ru: "Игра с отрезками", en: "A game with bars" },
  readTitle: { uz: "Birga o‘qiymiz", ru: "Читаем вместе", en: "Let's read together" },
  readDesc: { uz: "Hikoya va savollar", ru: "История и вопросы", en: "A story and questions" },
  soon: { uz: "Tez orada", ru: "Скоро", en: "Coming soon" },
  repeatTitle: { uz: "Takrorlab olamiz", ru: "Повторим", en: "Let's practise again" },
  settings: { uz: "Sozlamalar", ru: "Настройки", en: "Settings" },

  // Photo
  takePhoto: { uz: "Suratga olish", ru: "Сфотографировать", en: "Take a photo" },
  orType: { uz: "Yoki masalani yozib yubor", ru: "Или напиши задачу", en: "Or type the problem" },
  typePlaceholder: { uz: "Masalan: 35 + 27", ru: "Например: 35 + 27", en: "For example: 35 + 27" },
  send: { uz: "Yuborish", ru: "Отправить", en: "Send" },
  reading: { uz: "Masalani o‘qiyapman…", ru: "Читаю задачу…", en: "Reading the problem…" },
  thinking: { uz: "O‘ylayapman…", ru: "Думаю…", en: "Thinking…" },
  reading2: { uz: "Rasmdagi sonlar va so‘zlarni ko‘ryapman…", ru: "Смотрю на числа и слова на фото…", en: "Looking at the numbers and words…" },
  thinking2: { uz: "Shunga o‘xshash oson misol tanlayapman…", ru: "Подбираю похожий простой пример…", en: "Choosing a similar easy example…" },
  thinking3: { uz: "Rasmlar chizyapman…", ru: "Рисую картинки…", en: "Drawing pictures…" },
  almost: { uz: "Biroz qoldi, kutib tur…", ru: "Почти готово, ещё чуть-чуть…", en: "Almost ready, just a moment…" },
  isThisIt: { uz: "Bu sening masalangmi?", ru: "Это твоя задача?", en: "Is this your problem?" },
  pickMany: {
    uz: "Bu masalada bir nechta savol bor. Qaysi biridan boshlaymiz?",
    ru: "В этой задаче несколько вопросов. Выбери, с какого начнём:",
    en: "This problem has several questions. Choose where to start:",
  },
  pickNext: {
    uz: "Zo‘r! Endi keyingi savolni tanla:",
    ru: "Отлично! Теперь выбери следующий вопрос:",
    en: "Great! Now choose the next question:",
  },
  nextQuestion: { uz: "Keyingi savol", ru: "Следующий вопрос", en: "Next question" },
  pickOne: { uz: "Qaysi masalani yechamiz?", ru: "Какую задачу решаем?", en: "Which problem shall we solve?" },
  yes: { uz: "Ha, shu", ru: "Да, эта", en: "Yes, that's it" },
  fix: {
    uz: "Xato bo‘lsa, matnni shu yerda tuzat.",
    ru: "Если есть ошибка, поправь текст прямо здесь.",
    en: "If something is wrong, fix the text right here.",
  },
  retake: { uz: "Qaytadan suratga olish", ru: "Сфотографировать заново", en: "Take another photo" },
  aiOff: {
    uz: "Suratdan o‘qish hali ulanmagan. Hozircha misolni yozib yubor, masalan: 35 + 27",
    ru: "Чтение фото пока не подключено. Пока можно написать пример, например: 35 + 27",
    en: "Reading photos isn't connected yet. For now, type an example, like 35 + 27",
  },
  aiOffWord: {
    uz: "Matnli masalalarni tushunish uchun sunʼiy intellekt kerak — u hali ulanmagan. Hozircha misol yozib ko‘r yoki «10 daqiqalik dars»ni och.",
    ru: "Чтобы понимать текстовые задачи, нужен ИИ — он пока не подключён. Пока напиши пример или открой «Занятие на 10 минут».",
    en: "Word problems need the AI, which isn't connected yet. For now, type an example or open the “10-minute lesson”.",
  },
  notSupported: {
    uz: "Bu masalani hozircha tushunmadim. Matnini yozib ko‘r yoki boshqa masala tanla.",
    ru: "Эту задачу я пока не понимаю. Попробуй написать её текстом или выбери другую.",
    en: "I couldn't understand this problem yet. Try typing it, or choose another one.",
  },
  busy: {
    uz: "Hozir so‘rovlar juda ko‘p. Bir daqiqadan keyin yana urinib ko‘r.",
    ru: "Сейчас слишком много запросов. Попробуй ещё раз через минуту.",
    en: "Too many requests right now. Try again in a minute.",
  },
  errorCode: { uz: "xato kodi", ru: "код ошибки", en: "error code" },
  error: {
    uz: "Nimadir xato ketdi. Yana bir bor urinib ko‘r.",
    ru: "Что-то пошло не так. Попробуй ещё раз.",
    en: "Something went wrong. Please try again.",
  },

  // Lesson
  yourTask: { uz: "Masala", ru: "Задача", en: "Problem" },
  tryChoose: { uz: "O‘zing yechib ko‘r. To‘g‘ri javobni tanla:", ru: "Попробуй решить сам. Выбери ответ:", en: "Try it yourself. Choose the answer:" },
  tryAlone: { uz: "O‘zing yechib ko‘r. Javobni yoz:", ru: "Попробуй решить сам. Напиши ответ:", en: "Try it yourself. Write your answer:" },
  answerPlaceholder: { uz: "Javob", ru: "Ответ", en: "Answer" },
  check: { uz: "Tekshirish", ru: "Проверить", en: "Check" },
  helpMe: { uz: "Yordam ber", ru: "Помоги", en: "Help me" },
  dontKnow: { uz: "Bilmayman", ru: "Не знаю", en: "I don't know" },
  listen: { uz: "Tinglash", ru: "Послушать", en: "Listen" },
  voiceMode: { uz: "Ovozli rejim", ru: "Голосовой режим", en: "Voice mode" },
  voiceModeOn: {
    uz: "Ovozli rejim yoqildi. Sichqonchani matnga olib boring yoki barmoq bilan bosing — o‘qib beraman.",
    ru: "Голосовой режим включён. Наведите мышку на текст или нажмите на него — я прочитаю.",
    en: "Voice mode is on. Point the mouse at any text or tap it, and I will read it.",
  },
  privacyLink: { uz: "Maxfiylik siyosati", ru: "Политика конфиденциальности", en: "Privacy policy" },
  voiceModeOff: { uz: "Ovozli rejim o‘chirildi.", ru: "Голосовой режим выключен.", en: "Voice mode is off." },
  noVoice: {
    uz: "Bu tilda ovoz hali yo‘q",
    ru: "Для этого языка голос пока недоступен",
    en: "Voice isn't available for this language yet",
  },
  levelHint: { uz: "Maslahat", ru: "Подсказка", en: "Hint" },
  levelQuestion: { uz: "Savol", ru: "Наводящий вопрос", en: "A leading question" },
  levelExample: { uz: "O‘xshash misol", ru: "Похожий пример", en: "A similar example" },
  levelTogether: { uz: "Birga yechamiz", ru: "Решаем вместе", en: "Let's solve it together" },
  exampleIntro: {
    uz: "Mana o‘xshash masala. Qanday yechilishini qara:",
    ru: "Вот похожая задача. Посмотри, как она решается:",
    en: "Here is a similar problem. Watch how it is solved:",
  },
  exampleNow: {
    uz: "Endi xuddi shunday o‘z masalangni yech!",
    ru: "Теперь реши так же свою задачу!",
    en: "Now solve your own problem the same way!",
  },
  stepRight: { uz: "To‘g‘ri!", ru: "Верно!", en: "Right!" },
  stepTryAgain: { uz: "Yana bir bor hisoblab ko‘r.", ru: "Посчитай ещё раз.", en: "Count once more." },
  nowFinal: {
    uz: "Zo‘r! Endi o‘z masalangning javobini yoz:",
    ru: "Отлично! Теперь напиши ответ своей задачи:",
    en: "Great! Now write the answer to your problem:",
  },
  refuse: {
    uz: "Javobni aytmayman — lekin o‘zing topishingga albatta yordam beraman.",
    ru: "Ответ я не скажу — но обязательно помогу тебе найти его самому.",
    en: "I won't tell you the answer — but I'll definitely help you find it yourself.",
  },
  stuck: {
    uz: "Hech gap yo‘q, bu qiyin masala. Birga o‘ylaymiz.",
    ru: "Ничего страшного, это сложная задача. Давай подумаем вместе.",
    en: "That's okay, this is a tricky one. Let's think together.",
  },
  notNumber: {
    uz: "Javobni son bilan yoz yoki «Yordam ber» tugmasini bos.",
    ru: "Напиши ответ числом или нажми «Помоги».",
    en: "Write your answer as a number, or press “Help me”.",
  },
  pause: {
    uz: "Sen juda harakat qilding! Keling, biroz dam olamiz yoki boshqa masalani yechamiz. Bu masalaga keyin qaytamiz.",
    ru: "Это было непросто, а ты не сдаёшься — это здорово! Давай немного отдохнём или решим другую задачу. К этой вернёмся позже.",
    en: "You tried really hard! Let's take a short break or solve another problem. We'll come back to this one later.",
  },
  solvedSelf: { uz: "O‘zing yechding!", ru: "Ура! Задача решена — это твоя победа!", en: "You solved it yourself!" },
  whyQuestion: {
    uz: "Qanday yechganingni o‘ylab ko‘r: qaysi amalni tanlading va nima uchun?",
    ru: "Подумай: какое действие нужно в этой задаче и почему?",
    en: "Think about how you solved it: which operation did you choose, and why?",
  },
  another: { uz: "Yana masala", ru: "Ещё задача", en: "Another problem" },
  next: { uz: "Keyingisi", ru: "Дальше", en: "Next" },
  again: { uz: "Yana bir bor", ru: "Ещё раз", en: "Again" },
  home: { uz: "Bosh sahifa", ru: "На главную", en: "Home" },
  back: { uz: "Orqaga", ru: "Назад", en: "Back" },

  // Session
  sessionDone: { uz: "Dars tugadi!", ru: "Занятие закончено!", en: "Lesson finished!" },
  sessionSolved: {
    uz: "Bugun o‘zing yechgan masalalar:",
    ru: "Задач решено самостоятельно:",
    en: "Problems you solved yourself:",
  },
  comeTomorrow: { uz: "Ko‘rishguncha! Xohlagan paytingda kel.", ru: "До встречи! Приходи, когда захочешь.", en: "See you! Come back whenever you like." },
  summaryPractised: { uz: "Bugun mashq qildik:", ru: "Сегодня потренировали:", en: "Today we practised:" },
  summaryNext: { uz: "Keyingi safar: {topic}", ru: "В следующий раз: {topic}", en: "Next time: {topic}" },
  warmUp: {
    uz: "Badantarbiya: avval yangi mavzu uchun kerakli narsani eslaymiz.",
    ru: "Разминка: сначала вспомним то, что нужно для новой темы.",
    en: "Warm-up: first let's recall what the new topic needs.",
  },
  timeUp: {
    uz: "10 daqiqa o‘tdi — bugun yetarli. Zo‘r ishlading!",
    ru: "10 минут прошли — на сегодня хватит. Отличная работа!",
    en: "10 minutes are up — that's enough for today. Great work!",
  },
  skip: { uz: "Boshqa masala", ru: "Другая задача", en: "Another problem" },

  otherWayAsk: { uz: "Yana qanday yechish mumkin?", ru: "А как ещё можно решить?", en: "How else can we solve it?" },
  // Praise for what the child did (process), not "you are clever".
  praiseAlone: {
    uz: "Sen o‘zing, yordamsiz yechding.",
    ru: "Ты решил сам, без подсказок.",
    en: "You solved it on your own, with no hints.",
  },
  praiseAfterHelp: {
    uz: "Qiyin edi, lekin sen to‘xtamading va javobni o‘zing topding.",
    ru: "Было трудно, но ты не сдался и сам нашёл ответ.",
    en: "It was hard, but you kept going and found the answer yourself.",
  },
  praiseTogether: {
    uz: "Har bir qadamni o‘zing qilding — mana shunday o‘rganiladi.",
    ru: "Каждый шаг ты сделал сам — так и учатся.",
    en: "You did every step yourself — that is how we learn.",
  },
  otherWayTitle: { uz: "Boshqa yo‘l", ru: "Другой способ", en: "Another way" },

  // Number bonds ({a}, {whole}, {i}, {n} are filled in by the app)
  bondsTitle: { uz: "Son uychalari", ru: "Числовые домики", en: "Number bonds" },
  bondsDesc: { uz: "Son qaysi qismlardan iborat?", ru: "Из каких частей число?", en: "Which parts make the number?" },
  bondsAsk: { uz: "Bo‘sh doirachaga qaysi son kerak?", ru: "Какое число в пустом кружке?", en: "Which number goes in the empty circle?" },
  bondsRound: { uz: "{n} tadan {i}-uycha", ru: "Домик {i} из {n}", en: "House {i} of {n}" },
  bondsHintDots: { uz: "Rangsiz doirachalarni sana.", ru: "Посчитай кружки без цвета.", en: "Count the circles without colour." },
  bondsHintPart: {
    uz: "O‘ylab ko‘r: {a} va yana qancha birga {whole} bo‘ladi?",
    ru: "Подумай: {a} и сколько ещё вместе дают {whole}?",
    en: "Think: {a} and how many more make {whole}?",
  },
  bondsHintWhole: { uz: "Ikki qismni qo‘sh.", ru: "Сложи две части.", en: "Join the two parts." },
  bondsRule: {
    uz: "Tepada — butun son. Pastda — uning ikki qismi. Ikki qism birga butunni beradi.",
    ru: "Наверху — целое число. Внизу — две его части. Вместе части дают целое.",
    en: "On top is the whole. Below are its two parts. Together the parts make the whole.",
  },

  // After a solved task: how the child solved it and how it felt
  reflectWay: { uz: "Qanday yechding?", ru: "Как ты решал?", en: "How did you solve it?" },
  wayPicture: { uz: "🖼️ Rasmni tasavvur qildim", ru: "🖼️ Представил картинку", en: "🖼️ Pictured it" },
  waySteps: { uz: "🪜 Qadamma-qadam", ru: "🪜 По шагам", en: "🪜 Step by step" },
  wayRule: { uz: "📏 Qoidani esladim", ru: "📏 Вспомнил правило", en: "📏 Used a rule" },
  wayGuess: { uz: "🎲 Taxmin qildim", ru: "🎲 Угадал", en: "🎲 Guessed" },
  reflectFeel: { uz: "Qanday bo‘ldi?", ru: "А как было?", en: "How was it?" },
  feelEasy: { uz: "😊 Oson", ru: "😊 Легко", en: "😊 Easy" },
  feelOk: { uz: "🙂 Yaxshi", ru: "🙂 Нормально", en: "🙂 OK" },
  feelHard: { uz: "😓 Qiyin", ru: "😓 Трудно", en: "😓 Hard" },
  afterGuess: {
    uz: "Taxmin ham bir qadam. Endi tekshir: javobingni masalaga qo‘yib ko‘r — hammasi to‘g‘ri keladimi?",
    ru: "Угадать — тоже шаг. А теперь проверь: подставь свой ответ в задачу — всё сходится?",
    en: "Guessing is a start. Now check: put your answer back into the task — does it all fit?",
  },
  afterHard: {
    uz: "Qiyin bo‘lsa — demak, sen o‘syapsan. Keyingi safar osonroq bo‘ladi.",
    ru: "Трудно — значит, ты растёшь. В следующий раз будет легче.",
    en: "Hard means you are growing. Next time will be easier.",
  },
  afterEasy: { uz: "Zo‘r! Demak, qiyinroq masalalarga tayyorsan.", ru: "Отлично! Значит, ты готов к задачам посложнее.", en: "Great! Then you are ready for harder ones." },
  afterOk: { uz: "Aytganing uchun rahmat!", ru: "Спасибо, что рассказал!", en: "Thanks for telling me!" },
  stuckGame: { uz: "Keling, boshqacha — o‘yinda urinib ko‘ramiz", ru: "Давай попробуем по-другому — в игре", en: "Let's try another way — a game" },

  // Times tables ({a}, {b}, {a1}, {c} are filled in by the app)
  timesTitle: { uz: "Ko‘paytirish jadvali", ru: "Таблица умножения", en: "Times tables" },
  timesDesc: { uz: "O‘yin: guruhlar va misollar", ru: "Игра: группы и примеры", en: "Game: groups and facts" },
  timesPick: { uz: "Qaysi jadvalni mashq qilamiz?", ru: "Какую таблицу тренируем?", en: "Which table shall we practise?" },
  timesAll: { uz: "Hammasi", ru: "Все", en: "All" },
  timesHintMul: {
    uz: "{a} × {b}: {b} ni {a} marta ol. {a1} × {b} ni bilsang, yana {b} qo‘sh.",
    ru: "{a} × {b}: возьми {b} столько раз, сколько показывает {a}. Если знаешь {a1} × {b}, прибавь ещё {b}.",
    en: "{a} × {b}: take {b}, {a} times. If you know {a1} × {b}, add one more {b}.",
  },
  timesHintRound: {
    uz: "Avval nollarsiz hisobla: {small} × {b}. Keyin nollarni qaytar.",
    ru: "Сначала посчитай без нулей: {small} × {b}. Потом верни нули.",
    en: "First work it out without the zeros: {small} × {b}. Then put the zeros back.",
  },
  timesHintOne: { uz: "Bitta guruhga qara: unda nechta?", ru: "Посмотри на одну группу: сколько в ней?", en: "Look at one group: how many are in it?" },
  timesHintDiv: { uz: "Qaysi sonni {b} ga ko‘paytirsak, {c} chiqadi?", ru: "Какое число умножить на {b}, чтобы получилось {c}?", en: "Which number times {b} makes {c}?" },
  timesAgain: { uz: "Qiyin bo‘lgan misollarni takrorlaymiz", ru: "Повторим примеры, где была ошибка", en: "Let's repeat the tricky facts" },

  // Rewards ({n}, {level} are filled in by the app)
  rewardsTitle: { uz: "Mening sovg‘alarim", ru: "Мои награды", en: "My rewards" },
  rewardsDesc: { uz: "Konfetlar, stikerlar va darajalar", ru: "Конфеты, стикеры и уровни", en: "Candies, stickers and levels" },
  candies: { uz: "konfet", ru: "конфет", en: "candies" },
  dayBonus: { uz: "Bugun kelganing uchun yana +2 🍬!", ru: "И ещё +2 🍬 за то, что пришёл сегодня!", en: "And +2 🍬 for coming today!" },
  newSticker: { uz: "Yangi stiker!", ru: "Новый стикер!", en: "New sticker!" },
  newLevel: { uz: "Yangi daraja!", ru: "Новый уровень!", en: "New level!" },
  newAvatars: { uz: "Yangi avatarlar ochildi:", ru: "Открылись новые аватарки:", en: "New avatars unlocked:" },
  toNext: { uz: "«{level}» darajasigacha yana {n} 🍬", ru: "До уровня «{level}» осталось {n} 🍬", en: "{n} 🍬 to «{level}»" },
  allLevels: {
    uz: "Sen oltin darajaga yetding! Stikerlarni yig‘ishda davom et.",
    ru: "Ты дошёл до золота! Собирай стикеры дальше.",
    en: "You reached gold! Keep collecting stickers.",
  },
  howEarn: {
    uz: "Konfetlar — sening mehnating uchun: o‘zing yechsang, to‘xtamasang, boshqa yo‘lni izlasang. Ular hech qachon olib qo‘yilmaydi.",
    ru: "Конфеты — за твой труд: когда решаешь сам, не сдаёшься, ищешь другой способ. Они никогда не отнимаются.",
    en: "Candies are for your work: solving on your own, not giving up, looking for another way. They are never taken away.",
  },
  stickersTitle: { uz: "Stikerlar", ru: "Стикеры", en: "Stickers" },
  stickerEvery: { uz: "Har {n} 🍬 uchun yangi stiker", ru: "Новый стикер за каждые {n} 🍬", en: "A new sticker for every {n} 🍬" },
  avatarsTitle: { uz: "Darajalar va avatarlar", ru: "Уровни и аватарки", en: "Levels and avatars" },
  lockedAt: { uz: "«{level}» darajasida ochiladi", ru: "Откроется на уровне «{level}»", en: "Unlocks at «{level}»" },
  hooray: { uz: "Hurra!", ru: "Ура!", en: "Hooray!" },

  myTasks: { uz: "Mening masalalarim", ru: "Мои задачи", en: "My tasks" },
  myTasksNote: {
    uz: "Bu yerda sen yechgan masalalar saqlanadi. Qayta ochish bepul.",
    ru: "Здесь хранятся задачи, с которыми ты занимался. Открыть снова — бесплатно.",
    en: "Tasks you worked on are kept here. Opening one again is free.",
  },
  myTasksAll: { uz: "Hammasini ko‘rsatish", ru: "Показать все", en: "Show all" },

  // Textbooks
  bookTitle: { uz: "Darslikdan", ru: "Из учебника", en: "From a textbook" },
  bookDesc: { uz: "Sahifa va mashq raqamini yoz", ru: "Напиши страницу и номер упражнения", en: "Type the page and exercise number" },
  bookPick: { uz: "Darslikni tanla:", ru: "Выбери учебник:", en: "Choose a textbook:" },
  bookNone: {
    uz: "Bu sinf uchun hali darslik yo‘q. Kattalardan PDF qo‘shishni so‘ra.",
    ru: "Для этого класса учебников пока нет. Попроси взрослого добавить PDF.",
    en: "No textbooks for this grade yet. Ask a grown-up to add a PDF.",
  },
  bookAdd: { uz: "➕ Darslik qo‘shish (PDF)", ru: "➕ Добавить учебник (PDF)", en: "➕ Add a textbook (PDF)" },
  bookPage: { uz: "Sahifa", ru: "Страница", en: "Page" },
  bookNumber: { uz: "Mashq", ru: "Упражнение", en: "Exercise" },
  bookFind: { uz: "Topish", ru: "Найти", en: "Find" },
  bookFinding: { uz: "Darslikdan mashqni qidiryapman…", ru: "Ищу упражнение в учебнике…", en: "Looking for the exercise in the book…" },
  bookNotFound: {
    uz: "Bunday mashqni topmadim. Sahifa va raqamni tekshir.",
    ru: "Не нашёл такое упражнение. Проверь страницу и номер.",
    en: "I couldn't find that exercise. Check the page and number.",
  },
  bookChange: { uz: "Boshqa darslik", ru: "Другой учебник", en: "Another textbook" },
  bookOff: {
    uz: "Darsliklar sayt bulutga (Supabase) va AI (Claude) ulanganda ishlaydi.",
    ru: "Учебники заработают, когда к сайту подключат облако (Supabase) и ИИ (Claude).",
    en: "Textbooks work once the site is connected to the cloud (Supabase) and the AI (Claude).",
  },
  bookName: { uz: "Nomi", ru: "Название", en: "Title" },
  bookSubject: { uz: "Fan", ru: "Предмет", en: "Subject" },
  bookUpload: { uz: "Yuklash", ru: "Загрузить", en: "Upload" },
  bookUploading: { uz: "Darslikni yuklayapman…", ru: "Загружаю учебник…", en: "Uploading the textbook…" },
  bookPreparing: {
    uz: "Mirodil darslikni varaqlayapti… Katta kitob bir-ikki daqiqa olishi mumkin.",
    ru: "Миродил листает учебник… Большая книга — до пары минут.",
    en: "Mirodil is leafing through the book… A big book can take a couple of minutes.",
  },
  bookTooBig: { uz: "Fayl 50 MB dan katta. Kichikroq fayl tanla.", ru: "Файл больше 50 МБ. Возьми файл поменьше.", en: "The file is over 50 MB. Choose a smaller one." },
  bookNotPdf: { uz: "Faqat PDF fayl.", ru: "Нужен файл PDF.", en: "Only PDF files." },
  bookForParents: {
    uz: "Kattalar uchun: sinfingizning elektron darsligini yuklang. Uni shu sinfning barcha o‘quvchilari ko‘radi.",
    ru: "Для взрослых: загрузите электронный учебник своего класса. Его увидят все ученики этого класса.",
    en: "For grown-ups: upload the e-textbook for your grade. All pupils of this grade will see it.",
  },
  subjMath: { uz: "Matematika", ru: "Математика", en: "Maths" },
  subjLanguage: { uz: "Ona tili / rus tili", ru: "Родной / русский язык", en: "Mother tongue / Russian" },
  subjReading: { uz: "O‘qish", ru: "Чтение", en: "Reading" },
  subjEnglish: { uz: "Ingliz tili", ru: "Английский", en: "English" },
  subjWorld: { uz: "Atrofimizdagi olam", ru: "Окружающий мир", en: "The world around us" },

  // One rule + a mini-game ({i}, {n}, {a}, {k} are filled in by the app)
  drillRule: { uz: "Avval qoida", ru: "Сначала правило", en: "First, the rule" },
  drillStart: { uz: "Tushunarli, o‘ynaymiz!", ru: "Понятно, играем!", en: "Got it, let's play!" },
  drillPick: { uz: "To‘g‘ri yozilishini tanla:", ru: "Выбери, как пишется правильно:", en: "Choose the right spelling:" },
  drillPair: { uz: "Juftini top:", ru: "Найди пару:", en: "Find the pair:" },
  drillProgress: { uz: "{n} tadan {i}-so‘z", ru: "Слово {i} из {n}", en: "Word {i} of {n}" },
  drillRemember: { uz: "Qoidani esla:", ru: "Вспомни правило:", en: "Remember the rule:" },
  drillLater: { uz: "O‘tkazib yuborish — keyin qaytamiz", ru: "Пропустить — вернёмся потом", en: "Skip — we'll come back later" },
  drillAgain: {
    uz: "Bu so‘zni o‘tkazib yuborgan edik. Yana urinib ko‘ramiz!",
    ru: "Это слово мы пропустили. Попробуем ещё раз!",
    en: "We skipped this word. Let's try again!",
  },
  drillShowRule: { uz: "Qoidani ko‘rish", ru: "Посмотреть правило", en: "See the rule" },
  drillDone: {
    uz: "Tayyor! Birinchi urinishda o‘zing topding: {n} tadan {a} ta.",
    ru: "Готово! С первого раза сам: {a} из {n}.",
    en: "Done! Right on the first try: {a} of {n}.",
  },
  drillLeft: {
    uz: "Hali chiqmadi: {k} ta so‘z. Qoidani takrorla va keyinroq yana urinib ko‘r.",
    ru: "Пока не получилось: {k}. Повтори правило и попробуй ещё раз позже.",
    en: "Not yet: {k}. Review the rule and try again later.",
  },

  // Read together
  readPick: { uz: "Qaysi hikoyani o‘qiymiz?", ru: "Какую историю читаем?", en: "Which story shall we read?" },
  readFirst: {
    uz: "Avval hikoyani o‘qi yoki tingla. Keyin savollarga javob beramiz.",
    ru: "Сначала прочитай или послушай историю. Потом ответим на вопросы.",
    en: "First read or listen to the story. Then we'll answer questions.",
  },
  readQuestions: { uz: "Savollarga o‘tamiz", ru: "К вопросам", en: "To the questions" },
  readLookAgain: {
    uz: "Matnda belgilangan gapni yana bir bor o‘qi — javob o‘sha yerda.",
    ru: "Перечитай выделенное предложение в тексте — ответ там.",
    en: "Reread the highlighted sentence in the story — the answer is there.",
  },
  readDone: { uz: "Hikoya tugadi! Barakalla!", ru: "История прочитана! Молодец!", en: "Story finished! Well done!" },
  readFirstTry: { uz: "Birinchi urinishda to‘g‘ri javoblar:", ru: "Верно с первого раза:", en: "Right on the first try:" },
  readOther: { uz: "Boshqa hikoya", ru: "Другая история", en: "Another story" },

  // Parent report
  parentTitle: { uz: "Ota-onalar uchun", ru: "Для родителей", en: "For parents" },
  cloudTitle: { uz: "☁️ Natijalarni saqlash", ru: "☁️ Сохранять прогресс", en: "☁️ Save progress" },
  cloudWhy: {
    uz: "Pochta va parol bilan kiring — telefon almashsa ham bolaning natijalari saqlanadi.",
    ru: "Войдите по почте и паролю — прогресс ребёнка сохранится, даже если сменить телефон.",
    en: "Log in with your email and password — your child's progress is kept even on a new phone.",
  },
  cloudEmail: { uz: "Pochtangiz", ru: "Ваша почта", en: "Your email" },
  cloudSend: { uz: "Havolani olish", ru: "Получить ссылку", en: "Get the link" },
  cloudSent: {
    uz: "{email} manziliga havola yubordik. Xatni shu telefonda oching va havolani bosing.",
    ru: "Мы отправили ссылку на {email}. Откройте письмо на этом телефоне и нажмите на ссылку.",
    en: "We sent a link to {email}. Open the email on this phone and tap the link.",
  },
  cloudOn: { uz: "Natijalar bulutda saqlanmoqda", ru: "Прогресс сохраняется в облаке", en: "Progress is saved in the cloud" },
  cloudLogout: { uz: "Chiqish", ru: "Выйти", en: "Log out" },
  delAccount: { uz: "Hisobni o‘chirish", ru: "Удалить аккаунт", en: "Delete account" },
  delAsk: {
    uz: "Hisob va bulutdagi barcha natijalar butunlay o‘chiriladi: pochta, parol, o‘quv natijalari, «Mening topshiriqlarim». Bu telefondagi ma’lumotlar ham tozalanadi. Qaytarib bo‘lmaydi.",
    ru: "Аккаунт и всё, что сохранено в облаке, удалятся навсегда: почта, пароль, прогресс, «Мои задания». Данные на этом телефоне тоже очистятся. Отменить это нельзя.",
    en: "The account and everything saved in the cloud will be deleted for good: email, password, progress, “My tasks”. Data on this phone will be cleared too. This cannot be undone.",
  },
  delYes: { uz: "Ha, butunlay o‘chirish", ru: "Да, удалить навсегда", en: "Yes, delete for good" },
  delNo: { uz: "Bekor qilish", ru: "Отмена", en: "Cancel" },
  reportLesson: { uz: "Darsda xato bormi? Xabar berish", ru: "Что-то не так с уроком? Сообщить", en: "Something wrong with this lesson? Report" },
  reportAsk: { uz: "Nima noto‘g‘ri?", ru: "Что не так?", en: "What is wrong?" },
  reportWrong: { uz: "Darsda xato bor", ru: "В уроке ошибка", en: "The lesson has a mistake" },
  reportUnsuitable: { uz: "Bolaga mos emas", ru: "Не подходит для ребёнка", en: "Not suitable for a child" },
  reportOther: { uz: "Boshqa narsa", ru: "Другое", en: "Something else" },
  reportThanks: {
    uz: "Rahmat! Biz tekshiramiz. Bu dars boshqa bolalarga endi ko‘rsatilmaydi.",
    ru: "Спасибо! Мы проверим. Другим детям этот урок больше не покажется.",
    en: "Thank you! We will check it. Other children will not get this lesson again.",
  },
  cloudBadLink: { uz: "Havola eskirgan. Yangisini oling.", ru: "Ссылка устарела. Получите новую.", en: "The link has expired. Get a new one." },
  cloudWelcome: {
    uz: "Tayyor! Siz kirdingiz, natijalar saqlandi.",
    ru: "Готово! Вы вошли, прогресс сохранён.",
    en: "Done! You're logged in and progress is saved.",
  },
  loginButton: { uz: "📧 Pochta orqali kirish", ru: "📧 Войти по почте", en: "📧 Log in with email" },
  loginFirstTitle: { uz: "Ota-onalar uchun kirish", ru: "Вход для родителей", en: "Parent login" },

  cloudNotSetUp: {
    uz: "Pochta orqali kirish hali sozlanmagan. Sayt egasi uchun tekshiruv:",
    ru: "Вход по почте пока не настроен. Проверка для владельца сайта:",
    en: "Email login is not set up yet. Check for the site owner:",
  },
  cloudSyncFailed: {
    uz: "Kirish bo‘ldi, lekin bulut javob bermadi. Birozdan keyin 🔄 tugmasini bos.",
    ru: "Вход прошёл, но облако не ответило. Нажмите 🔄 чуть позже.",
    en: "You are logged in, but the cloud did not answer. Tap 🔄 a bit later.",
  },
  cloudBadEmail: { uz: "Pochta manzilini tekshiring.", ru: "Проверьте адрес почты.", en: "Check the email address." },
  pwPassword: { uz: "Parol", ru: "Пароль", en: "Password" },
  pwNew: { uz: "Yangi parol", ru: "Новый пароль", en: "New password" },
  pwShow: { uz: "Parolni ko‘rsatish", ru: "Показать пароль", en: "Show password" },
  pwLogin: { uz: "Kirish", ru: "Войти", en: "Log in" },
  pwSignup: { uz: "Ro‘yxatdan o‘tish", ru: "Зарегистрироваться", en: "Sign up" },
  pwToSignup: { uz: "Hisobingiz yo‘qmi? Ro‘yxatdan o‘ting", ru: "Нет аккаунта? Зарегистрируйтесь", en: "No account yet? Sign up" },
  pwToLogin: { uz: "Hisobingiz bormi? Kiring", ru: "Уже есть аккаунт? Войдите", en: "Have an account? Log in" },
  pwForgot: { uz: "Parolni unutdingizmi?", ru: "Забыли пароль?", en: "Forgot your password?" },
  pwOr: { uz: "yoki", ru: "или", en: "or" },
  pwLinkInstead: { uz: "Parolsiz kirish — pochtaga havola", ru: "Войти без пароля — ссылка на почту", en: "Log in without a password — email link" },
  pwHint: { uz: "Kamida 8 ta belgi", ru: "Не меньше 8 символов", en: "At least 8 characters" },
  pwWrong: {
    uz: "Pochta yoki parol noto‘g‘ri. Avval havola orqali kirgan bo‘lsangiz, «Parolni unutdingizmi?» ni bosing va parol o‘rnating.",
    ru: "Неверная почта или пароль. Если раньше входили по ссылке, нажмите «Забыли пароль?» и задайте пароль.",
    en: "Wrong email or password. If you used to log in with a link, tap “Forgot your password?” and set one.",
  },
  pwNotConfirmed: {
    uz: "Avval pochtangizdagi xatni oching va manzilni tasdiqlang.",
    ru: "Сначала подтвердите почту: откройте письмо и нажмите на ссылку.",
    en: "First confirm your email: open the letter and tap the link.",
  },
  pwExists: {
    uz: "Bu pochta allaqachon ro‘yxatdan o‘tgan. Kiring yoki «Parolni unutdingizmi?» ni bosing.",
    ru: "Эта почта уже зарегистрирована. Войдите или нажмите «Забыли пароль?».",
    en: "This email is already registered. Log in or tap “Forgot your password?”.",
  },
  pwConfirm: {
    uz: "{email} manziliga xat yubordik. Uni oching va manzilni tasdiqlang — keyin parol bilan kirasiz. Hisobingiz avval ham bo‘lgan bo‘lsa, shunchaki kiring.",
    ru: "Мы отправили письмо на {email}. Откройте его и подтвердите адрес — потом входите с паролем. Если аккаунт уже был, просто войдите.",
    en: "We sent a letter to {email}. Open it and confirm the address, then log in with your password. If you already had an account, just log in.",
  },
  pwResetSent: {
    uz: "{email} manziliga xat yubordik. Havolani bosing va yangi parol o‘rnating.",
    ru: "Мы отправили письмо на {email}. Нажмите на ссылку и задайте новый пароль.",
    en: "We sent a letter to {email}. Tap the link and choose a new password.",
  },
  pwSet: { uz: "🔑 Parol o‘rnatish", ru: "🔑 Задать пароль", en: "🔑 Set a password" },
  pwSave: { uz: "Saqlash", ru: "Сохранить", en: "Save" },
  pwSaved: {
    uz: "Parol saqlandi. Endi pochta va parol bilan kirishingiz mumkin.",
    ru: "Пароль сохранён. Теперь можно входить по почте и паролю.",
    en: "Password saved. You can now log in with your email and password.",
  },
  pwChooseNew: {
    uz: "Yangi parol o‘rnating — pastda, «Parol o‘rnatish».",
    ru: "Задайте новый пароль — ниже, «Задать пароль».",
    en: "Choose a new password below, in “Set a password”.",
  },
  parentEmpty: {
    uz: "Hali ma’lumot kam. Farzandingiz bir nechta masala yechgandan keyin bu yerda hisobot paydo bo‘ladi.",
    ru: "Пока мало данных. Отчёт появится, когда ребёнок решит несколько задач.",
    en: "Not enough data yet. The report will appear after your child solves a few problems.",
  },
  parentGood: { uz: "Yaxshi chiqyapti", ru: "Хорошо получается", en: "Going well" },
  parentHard: { uz: "Hozircha qiyin", ru: "Пока трудно", en: "Still hard" },
  parentPractice: { uz: "10 daqiqalik mashqlar", ru: "Задания на 10 минут", en: "10-minute practice" },
  parentPracticeNote: {
    uz: "Har bir mavzu bo‘yicha bitta masala oching va farzandingiz o‘zi yechsin. Javobni aytmang — Mirodil yordam beradi.",
    ru: "Откройте по одной задаче на каждую тему, и пусть ребёнок решит сам. Ответ не подсказывайте — Миродил поможет.",
    en: "Open one problem per topic and let your child solve it. Don't tell the answer — Mirodil will help.",
  },
  parentActivity: { uz: "Faollik", ru: "Активность", en: "Activity" },
  parentSolved: { uz: "Mustaqil yechilgan masalalar", ru: "Задач решено самостоятельно", en: "Problems solved independently" },
  parentWithHelp: { uz: "Yordam bilan", ru: "С помощью", en: "With help" },
  parentDays: { uz: "So‘nggi 7 kunda faol kunlar", ru: "Дней с занятиями за последние 7", en: "Active days in the last 7" },
  parentStories: { uz: "O‘qilgan hikoyalar", ru: "Прочитано историй", en: "Stories read" },
  parentOpen: { uz: "Masalani ochish", ru: "Открыть задачу", en: "Open a problem" },
  parentPrivacy: {
    uz: "Ma’lumotlar faqat shu qurilmada saqlanadi.",
    ru: "Данные хранятся только на этом устройстве.",
    en: "Data is stored only on this device.",
  },
  parentFeelsHard: { uz: "O‘zi qiyin deydi:", ru: "Сам говорит, что трудно:", en: "Says it is hard:" },
  parentPrivacyCloud: {
    uz: "Ma’lumotlar shu qurilmada va Mirodil bulutida saqlanadi. Ularni faqat siz ko‘rasiz.",
    ru: "Данные хранятся на этом устройстве и в облаке Mirodil. Их видите только вы.",
    en: "Data is stored on this device and in the Mirodil cloud. Only you can see it.",
  },

  // Bar model game
  barStep1: { uz: "Qaysi chizma masalaga mos keladi?", ru: "Какая схема подходит к задаче?", en: "Which picture matches the problem?" },
  barStep2: { uz: "Chizmaga qara. Qaysi amal kerak?", ru: "Посмотри на схему. Какое действие нужно?", en: "Look at the picture. Which operation do we need?" },
  barStep3: { uz: "Endi hisobla:", ru: "Теперь посчитай:", en: "Now work it out:" },
  barWrong: {
    uz: "Yana bir qara: kimda ko‘p? So‘roq belgisi qayerda bo‘lishi kerak?",
    ru: "Посмотри ещё раз: у кого больше? Где должен быть знак вопроса?",
    en: "Look again: who has more? Where should the question mark be?",
  },
  barOpWrong: {
    uz: "Chizmaga qara: biz butunni topyapmizmi yoki qismni?",
    ru: "Посмотри на схему: мы ищем целое или часть?",
    en: "Look at the picture: are we looking for the whole or a part?",
  },
  whole: { uz: "hammasi", ru: "всего", en: "total" },
  gave: { uz: "berdi", ru: "отдал", en: "gave" },
  left: { uz: "qoldi", ru: "осталось", en: "left" },
} satisfies Record<string, Tr>;

export type Key = keyof typeof S;

export function tr(lang: Lang, key: Key): string {
  return S[key][lang];
}

export function gradeLabel(lang: Lang, g: Grade): string {
  if (lang === "uz") return `${g}-sinf`;
  if (lang === "ru") return `${g} класс`;
  return `Grade ${g}`;
}

export const PRAISE: Record<Lang, string[]> = {
  uz: ["Barakalla!", "Zo‘r!", "Ofarin!", "Ajoyib!"],
  ru: ["Молодец!", "Отлично!", "Здорово!", "Супер!"],
  en: ["Well done!", "Great!", "Brilliant!", "Super!"],
};

export const GENTLE_WRONG: Record<Lang, string[]> = {
  uz: ["Hali emas. Yana bir urinib ko‘r!", "Deyarli! Yana bir bor tekshirib ko‘r.", "Xato — bu ham o‘rganish. Yana urin!"],
  ru: ["Пока нет. Попробуй ещё раз!", "Почти! Проверь ещё раз.", "Ошибка — это тоже учёба. Попробуй снова!"],
  en: ["Not yet. Try again!", "Almost! Check once more.", "Mistakes help us learn. Try again!"],
};

export const LANG_NAMES: Record<Lang, string> = { uz: "O‘zbekcha", ru: "Русский", en: "English" };
