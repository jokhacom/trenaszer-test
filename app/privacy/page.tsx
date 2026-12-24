import type { Metadata } from "next";
import { LANG_NAMES } from "@/lib/i18n";
import { PRIVACY, PRIVACY_BACK, PRIVACY_EMAIL, PRIVACY_INTRO, PRIVACY_TITLE, PRIVACY_UPDATED, PRIVACY_UPDATED_LABEL } from "@/lib/privacy";
import { LANGS, type Lang } from "@/lib/types";

export const metadata: Metadata = {
  title: "Maxfiylik siyosati · Политика конфиденциальности · Privacy policy — Mirodil",
  description: "Mirodil: qanday ma’lumotlar yig‘iladi va qanday o‘chiriladi. Какие данные собирает Mirodil и как их удалить. What data Mirodil collects and how to delete it.",
};

/** Turns the contact address inside a sentence into a mail link. */
function withMail(text: string) {
  const parts = text.split(PRIVACY_EMAIL);
  return parts.flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a key={i} href={`mailto:${PRIVACY_EMAIL}`}>
            {PRIVACY_EMAIL}
          </a>,
          part,
        ],
  );
}

/**
 * The privacy policy, for parents and for Google Play: mirodil.site/privacy.
 * Plain server-rendered text, so it opens fast and reads without JavaScript.
 * The language comes from ?lang=uz|ru|en; Uzbek by default.
 */
export default async function Privacy({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const asked = (await searchParams).lang as Lang;
  const lang: Lang = LANGS.includes(asked) ? asked : "uz";
  return (
    <div lang={lang}>
      <div className="atlas-band" />
      <main className="shell stack privacy">
        <nav className="row" style={{ justifyContent: "space-between" }}>
          <a href="/">← {PRIVACY_BACK[lang]}</a>
          <span className="row" style={{ gap: 8 }}>
            {LANGS.map((l) => (
              <a key={l} href={`/privacy?lang=${l}`} className={`chip${l === lang ? " chip-on" : ""}`} aria-current={l === lang ? "page" : undefined}>
                {LANG_NAMES[l]}
              </a>
            ))}
          </span>
        </nav>
        <h1>{PRIVACY_TITLE[lang]}</h1>
        <p className="muted" style={{ margin: 0 }}>
          {PRIVACY_UPDATED_LABEL[lang]}: {PRIVACY_UPDATED[lang]}
        </p>
        <p>{PRIVACY_INTRO[lang]}</p>
        {PRIVACY.map((b) => (
          <section key={b.id} id={b.id} className="card">
            <h2>{b.h[lang]}</h2>
            {b.li && (
              <ul>
                {b.li.map((x, i) => (
                  <li key={i}>{withMail(x[lang])}</li>
                ))}
              </ul>
            )}
            {b.p?.map((x, i) => <p key={i}>{withMail(x[lang])}</p>)}
          </section>
        ))}
      </main>
    </div>
  );
}
