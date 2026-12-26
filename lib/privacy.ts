// The privacy policy (mirodil.site/privacy), in Uzbek, Russian and English.
// Google Play asks for it, and the Data safety form must say the same.
// Written from what the code actually does: when the app starts collecting
// something new (analytics, a new AI service, a child's name…), update this
// text and PRIVACY_UPDATED in the same pull request.
// Uzbek: Latin script, o‘ and g‘ with ‘ (U+2018).

import { SITE_DOMAIN } from "./site";
import type { Lang } from "./types";

type T = Record<Lang, string>;

/** Where parents write about their data. Change here, and the page follows. */
export const PRIVACY_EMAIL = "mirodil.app@gmail.com";

/** The date of the current version. */
export const PRIVACY_UPDATED: T = {
  uz: "2026-yil 24-dekabr",
  ru: "24 декабря 2026 года",
  en: "24 December 2026",
};

export interface Block {
  /** The anchor, for links such as /privacy#delete. */
  id: string;
  h: T;
  p?: T[];
  li?: T[];
}

export const PRIVACY_TITLE: T = {
  uz: "Maxfiylik siyosati",
  ru: "Политика конфиденциальности",
  en: "Privacy policy",
};

export const PRIVACY_UPDATED_LABEL: T = { uz: "Kuchga kirgan sana", ru: "Действует с", en: "Effective" };
export const PRIVACY_BACK: T = { uz: "Bosh sahifa", ru: "На главную", en: "Home" };

export const PRIVACY_INTRO: T = {
  uz: `Mirodil — 1–4-sinf o‘quvchilari uchun o‘quv yordamchisi: ${SITE_DOMAIN} sayti va Android ilovasi. Bu yerda biz qanday ma’lumotlarni yig‘ishimiz, nima uchun va kimga uzatishimiz, ularni qanday o‘chirish mumkinligi oddiy so‘zlar bilan yozilgan.`,
  ru: `Mirodil (Миродил) — помощник в учёбе для школьников 1–4 классов: сайт ${SITE_DOMAIN} и приложение для Android. Здесь простыми словами написано, какие данные мы собираем, зачем, кому передаём и как их удалить.`,
  en: `Mirodil is a learning helper for children in grades 1–4: the website ${SITE_DOMAIN} and the Android app. This page explains in plain words what data we collect, why, who we share it with and how to delete it.`,
};

export const PRIVACY: Block[] = [
  {
    id: "short",
    h: { uz: "Qisqacha", ru: "Коротко", en: "In short" },
    li: [
      {
        uz: "Hisobni ota-ona elektron pochta orqali ochadi. Bolaning ismi, surati, manzili va telefon raqamini so‘ramaymiz.",
        ru: "Аккаунт создаёт родитель по электронной почте. Мы не спрашиваем имя ребёнка, его фото, адрес и номер телефона.",
        en: "A parent creates the account with an email address. We do not ask for the child's name, photo, address or phone number.",
      },
      {
        uz: "Reklama yo‘q. Kuzatuvchi va analitika xizmatlari yo‘q. Ma’lumotlarni sotmaymiz.",
        ru: "Рекламы нет. Трекеров и сервисов аналитики нет. Мы не продаём данные.",
        en: "No ads. No trackers or analytics services. We do not sell data.",
      },
      {
        uz: "Topshiriq surati faqat matnni o‘qish uchun AI xizmatiga yuboriladi va bizda saqlanmaydi.",
        ru: "Фото задания отправляется сервису ИИ только чтобы прочитать текст, и у нас не сохраняется.",
        en: "A photo of a task is sent to an AI service only to read the text, and we do not keep it.",
      },
      {
        uz: "Masalani ovoz chiqarib o‘qish mumkin. Ovozni matnga brauzer aylantiradi, bizga faqat matn keladi. Buni kattalar yoqadi.",
        ru: "Задачу можно прочитать вслух. Голос превращает в текст браузер, к нам приходит только текст. Включает это взрослый.",
        en: "A task can be read aloud. The browser turns the voice into text, and we receive only the text. An adult turns this on.",
      },
      {
        uz: "Hisobni va barcha ma’lumotlarni istalgan vaqtda o‘chirish mumkin: pastdagi «Ma’lumotlarni o‘chirish» bo‘limiga qarang.",
        ru: "Аккаунт и все данные можно удалить в любой момент: см. раздел «Удаление данных» ниже.",
        en: "You can delete the account and all data at any time: see “Deleting your data” below.",
      },
    ],
  },
  {
    id: "collect",
    h: { uz: "Qanday ma’lumotlarni yig‘amiz", ru: "Какие данные мы собираем", en: "What we collect" },
    li: [
      {
        uz: "Ota-ona hisobi: elektron pochta va parol (agar parol tanlansa). Parolni biz o‘zimiz saqlamaymiz: uni Supabase xizmati shifrlangan (xesh) ko‘rinishda saqlaydi.",
        ru: "Аккаунт родителя: адрес электронной почты и пароль (если вы выбрали вход с паролем). Пароль мы сами не храним: его хранит сервис Supabase в зашифрованном (хешированном) виде.",
        en: "Parent account: email address and password (if you choose to use one). We do not store the password ourselves: Supabase stores it in hashed form.",
      },
      {
        uz: "O‘quv natijalari: tanlangan til, sinf, avatar-rasm (qahramon yoki emoji); qaysi mavzular yechilgani va qancha yordam kerak bo‘lgani; jonli stikerlar (qaysilari jonlangan, qaysi biri qahramon yonida turadi) va oldingi mukofotlar; o‘qilgan kunlar va har kuni nechta topshiriq bajarilgani; qaysi hikoyalar va inglizcha kitoblar o‘qilgani, atrofimizdagi olamning qaysi mavzulari o‘tilgani; bola o‘zi tanlagan «qanday yechdim / qanday bo‘ldi» belgilari; «Mening topshiriqlarim» ro‘yxati (oxirgi 60 tagacha topshiriq matni).",
        ru: "Учебный прогресс: выбранный язык, класс, картинка-аватар (герой или эмодзи); какие темы решались и сколько понадобилось помощи; живые стикеры (какие ожили и какой стоит рядом с героем) и прежние награды; дни занятий и сколько заданий сделано за день; какие истории и английские книжки прочитаны, какие темы окружающего мира пройдены; отметки ребёнка «как я решил / как было»; список «Мои задания» (тексты до 60 последних заданий).",
        en: "Learning progress: chosen language, grade, avatar picture (a hero or an emoji); which topics were practised and how much help was needed; living stickers (which ones came alive and which one stands beside the hero) and earlier rewards; days of study and how many tasks were done each day; which stories and English books were read and which topics about the world were done; the child's own “how I solved it / how it felt” choices; the “My tasks” list (the text of up to 60 recent tasks).",
      },
      {
        uz: "Topshiriqlar: bola yozgan yoki suratga olgan topshiriq. Surat bizda saqlanmaydi. Topshiriq matni va unga tuzilgan dars hech kimning ismi yoki pochtasisiz saqlanadi, shunda boshqa bola xuddi shu topshiriqni yuborganda dars qayta ishlatiladi. Dars ostidagi «Xabar berish» bosilsa, tekshirish uchun shu dars va shikoyat sababi saqlanadi (pochta va ismsiz).",
        ru: "Задания: задание, которое ребёнок написал или сфотографировал. Само фото у нас не сохраняется. Текст задания и составленный по нему урок сохраняются без имени и почты, чтобы следующий ребёнок с тем же заданием получил готовый урок. Если нажать «Сообщить» под уроком, мы сохраняем этот урок и причину жалобы (без почты и имени), чтобы проверить его.",
        en: "Tasks: the task a child types or photographs. We do not keep the photo. The task text and the lesson built for it are saved without any name or email, so the next child who sends the same task gets the ready lesson. If you press “Report” under a lesson, we keep that lesson and the reason (without any email or name) to check it.",
      },
      {
        uz: "Ovoz bilan kiritish (majburiy emas): bola masalani ovoz chiqarib o‘qiydi, brauzer ovozni matnga aylantiradi. Ko‘pincha brauzer buning uchun ovozni o‘z ishlab chiquvchisining xizmatiga yuboradi: masalan, Chrome — Google’ga, Safari — Apple’ga. Ovoz yozuvi bizning serverga kelmaydi va bizda saqlanmaydi. Tanilgan matnni xatolarini tuzatish uchun AI xizmatiga yuboramiz; keyin u oddiy topshiriq matni kabi ishlatiladi.",
        ru: "Голосовой ввод (по желанию): ребёнок читает задачу вслух, а браузер превращает голос в текст. Обычно браузер для этого отправляет звук в сервис своего разработчика: например, Chrome в Google, Safari в Apple. Запись голоса на наш сервер не попадает и у нас не хранится. Распознанный текст мы отправляем сервису ИИ, чтобы исправить ошибки; дальше он используется как обычный текст задания.",
        en: "Voice input (optional): the child reads a task aloud and the browser turns the voice into text. Usually the browser sends the sound to its maker's service for this: for example, Chrome to Google, Safari to Apple. The recording does not reach our server and we do not keep it. We send the recognised text to the AI service to correct mistakes; after that it is used like any other task text.",
      },
      {
        uz: "Darsliklar: kattalar yuklagan PDF darsliklar saqlanadi va faqat shu oilaga ko‘rinadi. Bola ochgan sahifadan topshiriq so‘raganda, shu sahifaning surati topshiriqlarni o‘qish uchun AI xizmatiga yuboriladi.",
        ru: "Учебники: PDF-учебники, которые загрузил взрослый, хранятся и видны только этой семье. Когда ребёнок просит задания с открытой страницы, картинка этой страницы отправляется сервису ИИ, чтобы прочитать задания.",
        en: "Textbooks: PDF textbooks uploaded by an adult are stored and are visible only to that family. When the child asks for the exercises of an open page, a picture of that page is sent to the AI service to read them.",
      },
      {
        uz: "Ovozli o‘qish: ekrandagi matn ovozga aylantirish uchun yuboriladi va saqlanmaydi.",
        ru: "Озвучка: текст с экрана отправляется, чтобы превратить его в голос, и не сохраняется.",
        en: "Reading aloud: on-screen text is sent to be turned into speech and is not stored.",
      },
      {
        uz: "Texnik ma’lumotlar: IP-manzil so‘rovlar sonini cheklash uchun vaqtincha server xotirasida turadi va bazaga yozilmaydi. Xosting (Vercel) oddiy texnik jurnallarni qisqa muddat saqlaydi.",
        ru: "Технические данные: IP-адрес временно держится в памяти сервера, чтобы ограничить число запросов, и в базу не записывается. Хостинг (Vercel) недолго хранит обычные технические журналы.",
        en: "Technical data: the IP address is held briefly in server memory to limit the number of requests and is not written to the database. Our host (Vercel) keeps standard technical logs for a short time.",
      },
    ],
  },
  {
    id: "device",
    h: { uz: "Qurilmadagi ma’lumotlar", ru: "Данные на устройстве", en: "Data on your device" },
    p: [
      {
        uz: "O‘quv natijalari, til va kirish holati avvalo telefon yoki planshetning o‘zida (brauzer xotirasida) saqlanadi. Ota-ona hisobga kirganda ular bulutga nusxalanadi, shunda boshqa qurilmada ham ochiladi. Biz reklama yoki kuzatish uchun cookie-fayllardan foydalanmaymiz.",
        ru: "Прогресс, язык и вход сначала хранятся на самом телефоне или планшете (в памяти браузера). Когда родитель вошёл в аккаунт, они копируются в облако, чтобы открываться и на другом устройстве. Мы не используем cookie для рекламы или слежки.",
        en: "Progress, language and login are first kept on the phone or tablet itself (in browser storage). When a parent is logged in, they are copied to the cloud so they open on another device too. We do not use cookies for ads or tracking.",
      },
    ],
  },
  {
    id: "not",
    h: { uz: "Nimani yig‘maymiz", ru: "Что мы не собираем", en: "What we do not collect" },
    p: [
      {
        uz: "Joylashuv, kontaktlar, qurilma identifikatorlari, reklama identifikatori. Ovoz yozuvlarini saqlamaymiz: mikrofon faqat «Ovoz chiqarib o‘qish» bo‘limida, bola «Boshlash» tugmasini bosgandan keyin ishlaydi. Kamera faqat «Suratga olish» tugmasi bosilganda ochiladi. Video yozib olinmaydi va hech qayerga yuborilmaydi: faqat ramka ichidagi bitta surat yuboriladi.",
        ru: "Местоположение, контакты, идентификаторы устройства и рекламный идентификатор. Записи голоса мы не храним: микрофон работает только в разделе «Прочитать вслух», после того как ребёнок нажал «Начать». Камера открывается только по кнопке «Сфотографировать». Видео не записывается и никуда не отправляется: уходит только один снимок того, что внутри рамки.",
        en: "Location, contacts, device identifiers or the advertising ID. We keep no voice recordings: the microphone works only in “Read it aloud”, after the child taps “Start”. The camera opens only when you tap “Take a photo”. No video is recorded or sent: only one picture of what is inside the frame.",
      },
    ],
  },
  {
    id: "why",
    h: { uz: "Nima uchun foydalanamiz", ru: "Зачем мы используем данные", en: "Why we use the data" },
    li: [
      {
        uz: "Bolaga topshiriqni tushunib, o‘zi yechishga yordam berish.",
        ru: "Чтобы помочь ребёнку понять задание и решить его самому.",
        en: "To help the child understand the task and solve it on their own.",
      },
      {
        uz: "Natijalarni saqlash, ota-onaga hisobot ko‘rsatish va qurilmalar orasida sinxronlash.",
        ru: "Чтобы сохранять прогресс, показывать родителю отчёт и синхронизировать устройства.",
        en: "To save progress, show the parent report and sync devices.",
      },
      {
        uz: "Kirish xatlarini yuborish (kirish havolasi, parolni tiklash).",
        ru: "Чтобы отправлять письма для входа (ссылка для входа, сброс пароля).",
        en: "To send login emails (login link, password reset).",
      },
      {
        uz: "Saytni suiiste’moldan himoya qilish.",
        ru: "Чтобы защищать сайт от злоупотреблений.",
        en: "To protect the site from abuse.",
      },
    ],
    p: [
      {
        uz: "Pochtani faqat hisob uchun ishlatamiz: reklama xatlari yubormaymiz.",
        ru: "Почту мы используем только для аккаунта: рекламных писем не отправляем.",
        en: "We use the email only for the account: we send no marketing emails.",
      },
    ],
  },
  {
    id: "share",
    h: { uz: "Kimga uzatamiz", ru: "Кому мы передаём данные", en: "Who we share data with" },
    p: [
      {
        uz: "Faqat sayt ishlashi uchun kerak bo‘lgan xizmatlarga. Ularning serverlari O‘zbekistondan tashqarida (AQSh, Yevropa Ittifoqi va boshqa davlatlarda) joylashgan bo‘lishi mumkin.",
        ru: "Только сервисам, без которых сайт не работает. Их серверы могут находиться за пределами Узбекистана (в США, Евросоюзе и других странах).",
        en: "Only with the services the site needs to work. Their servers may be outside Uzbekistan (in the USA, the European Union and other countries).",
      },
    ],
    li: [
      {
        uz: "Supabase — ma’lumotlar bazasi, hisoblar, darsliklar saqlash, kirish xatlari.",
        ru: "Supabase — база данных, аккаунты, хранение учебников, письма для входа.",
        en: "Supabase — database, accounts, textbook storage, login emails.",
      },
      {
        uz: "Vercel — saytni joylashtirish (xosting).",
        ru: "Vercel — размещение сайта (хостинг).",
        en: "Vercel — website hosting.",
      },
      {
        uz: "Anthropic Claude — sun’iy intellekt: suratdagi matnni o‘qiydi va dars tuzadi. Unga faqat topshiriq matni, surati yoki darslik sahifasi boriladi, pochta yoki hisob ma’lumotlari emas.",
        ru: "Anthropic Claude — искусственный интеллект: читает текст на фото и составляет урок. Ему уходит только текст или фото задания либо страница учебника, без почты и данных аккаунта.",
        en: "Anthropic Claude — artificial intelligence: reads the text in a photo and builds the lesson. It receives only the task text, its photo or a page of a textbook, never the email or account data.",
      },
      {
        uz: "Brauzer ishlab chiquvchisi (Chrome’da Google, Safari’da Apple va hokazo) — ovozni matnga aylantirish, faqat ovoz bilan kiritish yoqilgan bo‘lsa. Bu xizmat ovoz bilan nima qilishini uning o‘z maxfiylik siyosati belgilaydi.",
        ru: "Разработчик браузера (Google в Chrome, Apple в Safari и так далее) — превращение голоса в текст, только если включён голосовой ввод. Что этот сервис делает со звуком, определяет его собственная политика конфиденциальности.",
        en: "The maker of the browser (Google in Chrome, Apple in Safari and so on) — turning voice into text, only when voice input is on. What that service does with the sound is set by its own privacy policy.",
      },
      {
        uz: "Microsoft Azure — matnni ovoz bilan o‘qish.",
        ru: "Microsoft Azure — озвучка текста.",
        en: "Microsoft Azure — reading text aloud.",
      },
    ],
  },
  {
    id: "kids",
    h: { uz: "Bolalar", ru: "Дети", en: "Children" },
    p: [
      {
        uz: "Mirodil 6–10 yoshli bolalar uchun yaratilgan va ota-ona nazorati ostida ishlatiladi. Hisobni ota-ona ochadi; hisob ochish orqali ota-ona bolaning ilovadan foydalanishiga rozilik beradi. Bola o‘zi haqida shaxsiy ma’lumot kiritmaydi.",
        ru: "Mirodil сделан для детей 6–10 лет и используется под присмотром родителей. Аккаунт создаёт родитель; создавая его, родитель соглашается, что ребёнок пользуется приложением. Ребёнок не вводит личные данные о себе.",
        en: "Mirodil is made for children aged 6–10 and is used under a parent's supervision. A parent creates the account; by creating it, the parent agrees to the child using the app. The child does not enter personal information about themselves.",
      },
      {
        uz: "Ovoz bilan kiritishni kattalar yoqadi: ovoz qayerga yuborilishini o‘qiydi va rozilik beradi. Uni «Ota-onalar» bo‘limida yoki brauzerda mikrofonga ruxsatni olib tashlab o‘chirish mumkin.",
        ru: "Голосовой ввод включает взрослый: он читает, куда отправляется звук, и соглашается. Выключить его можно в разделе «Родителям» или запретив микрофон в браузере.",
        en: "An adult turns on voice input after reading where the sound goes and agreeing. It can be turned off in the parents' section or by blocking the microphone in the browser.",
      },
      {
        uz: "Iltimos, suratga faqat topshiriqni oling: yuzlar, ismlar va manzillar kadrga tushmasin.",
        ru: "Пожалуйста, фотографируйте только задание: чтобы в кадр не попадали лица, имена и адреса.",
        en: "Please photograph only the task, so that no faces, names or addresses get into the picture.",
      },
    ],
  },
  {
    id: "keep",
    h: { uz: "Qancha vaqt saqlaymiz", ru: "Сколько мы храним данные", en: "How long we keep data" },
    li: [
      {
        uz: "Hisob va o‘quv natijalari — hisob o‘chirilguncha.",
        ru: "Аккаунт и прогресс — пока аккаунт не удалён.",
        en: "Account and progress — until the account is deleted.",
      },
      {
        uz: "Topshiriq suratlari — saqlanmaydi.",
        ru: "Фото заданий — не хранятся.",
        en: "Photos of tasks — not stored.",
      },
      {
        uz: "Ovoz yozuvlari — bizda saqlanmaydi.",
        ru: "Записи голоса — у нас не хранятся.",
        en: "Voice recordings — not stored by us.",
      },
      {
        uz: "Hech kimga bog‘lanmagan topshiriq matnlari va darslar — boshqa bolalar uchun muddatsiz.",
        ru: "Тексты заданий и уроки, не связанные ни с кем, — бессрочно, для других детей.",
        en: "Task texts and lessons not linked to anyone — indefinitely, for other children.",
      },
      {
        uz: "PDF darsliklar va ulardan o‘qilgan topshiriqlar — siz darslikni yoki hisobni o‘chirguningizcha.",
        ru: "PDF-учебники и прочитанные из них задания — пока вы не удалите учебник или аккаунт.",
        en: "PDF textbooks and the exercises read from them — until you delete the textbook or the account.",
      },
      {
        uz: "Qurilmadagi ma’lumotlar — siz ularni tozalaguningizcha yoki ilovani o‘chirguningizcha.",
        ru: "Данные на устройстве — пока вы их не очистите или не удалите приложение.",
        en: "Data on your device — until you clear it or uninstall the app.",
      },
    ],
  },
  {
    id: "security",
    h: { uz: "Xavfsizlik", ru: "Безопасность", en: "Security" },
    p: [
      {
        uz: "Barcha ma’lumotlar himoyalangan ulanish (HTTPS) orqali uzatiladi. Bazaga faqat bizning server kira oladi, har bir oila faqat o‘z ma’lumotlarini ko‘radi.",
        ru: "Все данные передаются по защищённому соединению (HTTPS). Доступ к базе есть только у нашего сервера, каждая семья видит только свои данные.",
        en: "All data travels over an encrypted connection (HTTPS). Only our server can access the database, and each family sees only its own data.",
      },
    ],
  },
  {
    id: "delete",
    h: { uz: "Ma’lumotlarni o‘chirish", ru: "Удаление данных", en: "Deleting your data" },
    p: [
      {
        uz: "Hisob va unga bog‘liq barcha ma’lumotlarni (pochta, parol, o‘quv natijalari, «Mening topshiriqlarim», darsliklar) ilovaning o‘zida o‘chirish mumkin: «Natijalarni saqlash» bo‘limida «Hisobni o‘chirish» tugmasini bosing va tasdiqlang. Hammasi darhol o‘chiriladi, telefondagi ma’lumotlar ham tozalanadi.",
        ru: "Аккаунт и все связанные с ним данные (почту, пароль, прогресс, «Мои задания», учебники) можно удалить в самом приложении: в разделе «Сохранять прогресс» нажмите «Удалить аккаунт» и подтвердите. Всё удаляется сразу, данные на телефоне тоже очищаются.",
        en: "You can delete the account and all data linked to it (email, password, progress, “My tasks”, textbooks) in the app itself: in the “Save progress” section press “Delete account” and confirm. Everything is deleted at once, and the data on the phone is cleared too.",
      },
      {
        uz: `Ilovaga kira olmasangiz, hisob ochilgan pochtadan ${PRIVACY_EMAIL} manziliga «Hisobni o‘chirish» mavzusida xat yozing. Biz 30 kun ichida hammasini o‘chiramiz va javob yozamiz.`,
        ru: `Если войти в приложение не получается, напишите с почты аккаунта на ${PRIVACY_EMAIL} письмо с темой «Удалить аккаунт». Мы удалим всё в течение 30 дней и ответим вам.`,
        en: `If you cannot log in to the app, write from the account's email address to ${PRIVACY_EMAIL} with the subject “Delete my account”. We delete everything within 30 days and reply to you.`,
      },
      {
        uz: "Xuddi shu manzilga ma’lumotlaringiz nusxasini so‘rash yoki ularni tuzatish uchun ham yozishingiz mumkin. Qurilmadagi ma’lumotlarni brauzer sozlamalarida sayt ma’lumotlarini tozalab yoki ilovani o‘chirib o‘chirasiz.",
        ru: "На тот же адрес можно написать, чтобы получить копию своих данных или исправить их. Данные на устройстве удаляются очисткой данных сайта в настройках браузера или удалением приложения.",
        en: "You can also write to the same address to get a copy of your data or correct it. Data on your device is removed by clearing the site's data in the browser settings or by uninstalling the app.",
      },
    ],
  },
  {
    id: "changes",
    h: { uz: "O‘zgarishlar va aloqa", ru: "Изменения и контакты", en: "Changes and contact" },
    p: [
      {
        uz: `Siyosat o‘zgarsa, yangi matnni shu sahifada yangi sana bilan e’lon qilamiz. Savollar bo‘lsa: ${PRIVACY_EMAIL}. Ma’lumotlar O‘zbekiston Respublikasining «Shaxsga doir ma’lumotlar to‘g‘risida»gi Qonuniga muvofiq qayta ishlanadi.`,
        ru: `Если политика изменится, мы опубликуем новый текст на этой странице с новой датой. Вопросы: ${PRIVACY_EMAIL}. Данные обрабатываются в соответствии с Законом Республики Узбекистан «О персональных данных».`,
        en: `If this policy changes, we will publish the new text on this page with a new date. Questions: ${PRIVACY_EMAIL}. Data is processed in line with the Law of the Republic of Uzbekistan “On Personal Data”.`,
      },
    ],
  },
];
