"use client";

import { useState } from "react";
import { gradeLabel, tr, type Key } from "@/lib/i18n";
import { makeLesson, TOPIC_NAMES, TOPICS_BY_GRADE, UNITS_BY_GRADE } from "@/lib/problems";
import { subjectProgress, TOPIC_GOAL, topicShare, weakTopics, type Profile } from "@/lib/progress";
import type { Lesson } from "@/lib/types";
import { Bar, Tile, Trophy, type Tone } from "./Art";
import Icon, { type IconName } from "./Icon";

export type Activity = "topics" | "session" | "bar" | "bonds" | "times" | "read" | "english" | "world" | "photo" | "books";

/** Every activity with its picture and colour. */
export const ACTIVITIES: Record<Activity, { icon: IconName; tone: Tone; title: Key; text: Key }> = {
  topics: { icon: "math", tone: "violet", title: "subjMath", text: "sessionDesc" },
  session: { icon: "timer", tone: "violet", title: "sessionTitle", text: "sessionDesc" },
  read: { icon: "book", tone: "blue", title: "subjReading", text: "readDesc" },
  english: { icon: "letters", tone: "amber", title: "subjEnglish", text: "englishDesc" },
  world: { icon: "leaf", tone: "green", title: "subjWorld", text: "worldDesc" },
  photo: { icon: "photo", tone: "green", title: "photoShort", text: "photoDesc" },
  books: { icon: "book", tone: "violet", title: "bookTitle", text: "bookLead" },
  bar: { icon: "bar", tone: "pink", title: "barTitle", text: "barDesc" },
  bonds: { icon: "bonds", tone: "amber", title: "bondsTitle", text: "bondsDesc" },
  times: { icon: "times", tone: "blue", title: "timesTitle", text: "timesDesc" },
};

const fill = (text: string, a: number, b?: number) => text.replace("{a}", String(a)).replace("{b}", String(b));

/** The subjects of the app, with how far the child is in each. */
export function SubjectCards({ profile, onOpen, small }: { profile: Profile; onOpen: (a: Activity) => void; small?: boolean }) {
  const { lang, grade } = profile;
  const p = subjectProgress(grade);
  const cards: { id: Activity; note: string; share?: number }[] = [
    { id: "topics", note: fill(tr(lang, "topicsDone"), p.math.done, p.math.total), share: p.math.share },
    { id: "read", note: fill(tr(lang, "storiesDone"), p.reading.done, p.reading.total), share: p.reading.share },
    { id: "world", note: fill(tr(lang, "topicsDone"), p.world.done, p.world.total), share: p.world.share },
    // For grades that have books.
    ...(p.english.total ? [{ id: "english" as const, note: fill(tr(lang, "englishDone"), p.english.done, p.english.total), share: p.english.share }] : []),
    // On the home screen the photo task and the textbooks have their own big cards.
    ...(small
      ? []
      : [
          { id: "photo" as const, note: tr(lang, "photoDesc") },
          { id: "books" as const, note: tr(lang, "bookLead") },
        ]),
  ];
  return (
    <div className={small ? "subjects small" : "subjects"}>
      {cards.map((c) => {
        const a = ACTIVITIES[c.id];
        return (
          <button key={c.id} className={`subject wash-${a.tone}`} onClick={() => onOpen(c.id)}>
            <Tile icon={a.icon} tone={a.tone} size={small ? 50 : 62} />
            <span className="list-words">
              <b>{tr(lang, a.title)}</b>
              <span className="muted">{c.note}</span>
              {c.share !== undefined && <Bar share={c.share} label={!small} />}
            </span>
            {!small && <Icon name="next" />}
          </button>
        );
      })}
    </div>
  );
}

/** The lessons section: subjects, or games that teach the same ideas. */
export default function Lessons({ profile, onOpen, onPractice }: { profile: Profile; onOpen: (a: Activity) => void; onPractice: (l: Lesson) => void }) {
  const { lang, grade } = profile;
  const [tab, setTab] = useState<"subjects" | "games">("subjects");
  const weak = weakTopics(grade);
  // Multiplication starts in grade 2.
  const games = (["bar", "bonds", "times"] as const).filter((g) => g !== "times" || grade > 1);

  return (
    <div className="stack">
      <div className="segments" role="group">
        {(["subjects", "games"] as const).map((x) => (
          <button key={x} className={x === tab ? "on" : undefined} aria-pressed={x === tab} onClick={() => setTab(x)}>
            {tr(lang, x)}
          </button>
        ))}
      </div>
      {tab === "subjects" ? (
        <SubjectCards profile={profile} onOpen={onOpen} />
      ) : (
        <div className="subjects">
          {games.map((g) => (
            <ActivityCard key={g} id={g} profile={profile} onOpen={onOpen} />
          ))}
        </div>
      )}
      {tab === "subjects" && weak.length > 0 && (
        <section className="card stack">
          <h2>{tr(lang, "repeatTitle")}</h2>
          <div className="row">
            {weak.map((t) => (
              <button key={t} className="btn btn-light btn-small" onClick={() => onPractice(makeLesson(t, lang, grade))}>
                {TOPIC_NAMES[t][lang]}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ActivityCard({ id, profile, onOpen }: { id: Activity; profile: Profile; onOpen: (a: Activity) => void }) {
  const a = ACTIVITIES[id];
  return (
    <button className={`subject wash-${a.tone}`} onClick={() => onOpen(id)}>
      <Tile icon={a.icon} tone={a.tone} size={62} />
      <span className="list-words">
        <b>{tr(profile.lang, a.title)}</b>
        <span className="muted">{tr(profile.lang, a.text)}</span>
      </span>
      <Icon name="next" />
    </button>
  );
}

/** Maths: the 10-minute lesson and every topic of the grade with its progress. */
export function Topics({ profile, onOpen, onPractice }: { profile: Profile; onOpen: (a: Activity) => void; onPractice: (l: Lesson) => void }) {
  const { lang, grade } = profile;
  return (
    <div className="stack with-side">
      <div className="stack">
        <ActivityCard id="session" profile={profile} onOpen={onOpen} />
        <h2>{gradeLabel(lang, grade)}</h2>
        {UNITS_BY_GRADE[grade].map((u) => (
          <section key={u.title.en} className="stack unit">
            <h3>{u.title[lang]}</h3>
            {u.topics.map((t) => {
              const share = topicShare(t);
              return (
                <button key={t} className="subject topic" onClick={() => onPractice(makeLesson(t, lang, grade))}>
                  <span className={`topic-n${share >= 1 ? " done" : ""}`}>{share >= 1 ? <Icon name="check" size={26} /> : TOPICS_BY_GRADE[grade].indexOf(t) + 1}</span>
                  <span className="list-words">
                    <b>{TOPIC_NAMES[t][lang]}</b>
                    <Bar share={share} label />
                  </span>
                  <Icon name="next" />
                </button>
              );
            })}
          </section>
        ))}
        <p className="muted small-note">{tr(lang, "topicGoal").replace("{n}", String(TOPIC_GOAL))}</p>
      </div>
      <aside className="prize">
        <Trophy size={130} />
        <b>{tr(lang, "topicPrize")}</b>
      </aside>
    </div>
  );
}
