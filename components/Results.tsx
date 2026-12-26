"use client";

import { lastDays, loadDaily, tasksOf } from "@/lib/daily";
import { gradeLabel, tr } from "@/lib/i18n";
import { collection } from "@/lib/stickers";
import { loadPhotoStat, practiceDays, tasksSolved, subjectProgress, type Profile } from "@/lib/progress";
import type { Lang } from "@/lib/types";
import { Bar, Tile } from "./Art";
import Icon, { type IconName } from "./Icon";

const LOCALE: Record<Lang, string> = { uz: "uz-Latn-UZ", ru: "ru-RU", en: "en-GB" };
const WEEKDAYS_UZ = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];
const MONTHS_UZ = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

// Uzbek names are written here: not every phone knows them.
const weekday = (day: string, lang: Lang) => {
  const d = new Date(`${day}T12:00:00Z`);
  return lang === "uz" ? WEEKDAYS_UZ[d.getUTCDay()] : d.toLocaleDateString(LOCALE[lang], { weekday: "short", timeZone: "UTC" });
};
const date = (day: string, lang: Lang) => {
  const d = new Date(`${day}T12:00:00Z`);
  return lang === "uz" ? `${d.getUTCDate()}-${MONTHS_UZ[d.getUTCMonth()]}` : d.toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", timeZone: "UTC" });
};

/** The child's results in numbers: all together, by subject, and the last week. */
export default function Results({ profile }: { profile: Profile }) {
  const { lang, grade } = profile;
  const stickers = collection();
  const p = subjectProgress(grade);
  const percent = Math.round(p.all * 100);
  const week = lastDays(7);
  const most = Math.max(...week.map((d) => d.tasks), 1);
  const subjects = [
    { icon: "math", tone: "amber", name: tr(lang, "subjMath"), share: p.math.share },
    { icon: "book", tone: "teal", name: tr(lang, "subjReading"), share: p.reading.share },
    { icon: "letters", tone: "orange", name: tr(lang, "subjEnglish"), share: p.english.share },
    { icon: "leaf", tone: "blue", name: tr(lang, "subjWorld"), share: p.world.share },
  ] as const;
  const stats: [IconName, string, string][] = [
    ["check", tr(lang, "statSolved"), String(tasksSolved())],
    ["book", tr(lang, "statTopics"), `${p.math.done} / ${p.math.total}`],
    ["trophy", tr(lang, "statStickers"), `${stickers.filter((s) => s.look > 0).length} / ${stickers.length}`],
  ];

  return (
    <div className="results">
      <section className="card overall">
        <h2>
          {tr(lang, "overall")} <span className="muted">· {gradeLabel(lang, grade)}</span>
        </h2>
        <div>
          <svg viewBox="0 0 100 100" className="ring" role="img" aria-label={`${percent}%`}>
            <circle cx="50" cy="50" r="42" />
            {percent > 0 && <circle className="on" cx="50" cy="50" r="42" pathLength="100" strokeDasharray={`${percent} 100`} transform="rotate(-90 50 50)" />}
            <text x="50" y="58" textAnchor="middle">
              {percent}%
            </text>
          </svg>
          <ul className="stats">
            {stats.map(([icon, name, n]) => (
              <li key={name}>
                <Icon name={icon} size={22} />
                <span>{name}</span>
                <b>{n}</b>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="card stack">
        <h2>{tr(lang, "week")}</h2>
        <div className="week">
          {week.map((d) => (
            <div key={d.day}>
              <b>{d.tasks || ""}</b>
              <i style={{ height: `${(d.tasks / most) * 90}px` }} />
              <span>{weekday(d.day, lang)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2>{tr(lang, "bySubject")}</h2>
        {subjects.map((s) => (
          <div key={s.icon} className="by-subject">
            <Tile icon={s.icon} tone={s.tone} size={44} />
            <span>{s.name}</span>
            <Bar share={s.share} label />
          </div>
        ))}
        <div className="by-subject">
          <Tile icon="photo" tone="green" size={44} />
          <span>{tr(lang, "photoShort")}</span>
          <span className="muted">{tr(lang, "photoDone").replace("{a}", String(loadPhotoStat().selfSolved))}</span>
        </div>
      </section>
    </div>
  );
}

/** Every day with practice, the newest first. */
export function LearningHistory({ lang }: { lang: Lang }) {
  const daily = loadDaily();
  const days = [...new Set([...practiceDays(), ...Object.keys(daily).filter((d) => tasksOf(daily[d]) > 0)])].sort().reverse();
  if (!days.length) return <p className="card">{tr(lang, "historyEmpty")}</p>;
  return (
    <ul className="card day-list">
      {days.map((day) => {
        const d = daily[day];
        return (
          <li key={day}>
            <Icon name="calendar" />
            <span>
              <b>{date(day, lang)}</b>
              <span className="muted">
                {/* Days before the counts began are known only as days. */}
                {tasksOf(d) > 0
                  ? tr(lang, "historyDay").replace("{m}", String(d?.math ?? 0)).replace("{r}", String(d?.read ?? 0)).replace("{p}", String(d?.photo ?? 0)) +
                    (d?.english ? `, ${tr(lang, "subjEnglish").toLowerCase()} ${d.english}` : "") +
                    (d?.world ? `, ${tr(lang, "subjWorld").toLowerCase()} ${d.world}` : "")
                  : tr(lang, "historyThatDay")}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
