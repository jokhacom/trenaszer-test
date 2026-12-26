"use client";

import { useState } from "react";
import { tr, type Key } from "@/lib/i18n";
import { makeLesson, TOPIC_NAMES, TOPICS_BY_GRADE, UNITS_BY_GRADE } from "@/lib/problems";
import { subjectProgress, TOPIC_GOAL, topicShare, weakTopics, type Profile } from "@/lib/progress";
import type { Lesson, Topic } from "@/lib/types";
import { Bar, Tile, type Tone } from "./Art";
import { LiveHero } from "./Hero";
import type { LiveName } from "./live";
import Icon, { type IconName } from "./Icon";

export type Activity = "topics" | "session" | "bar" | "bonds" | "times" | "read" | "english" | "world" | "photo" | "books";

/** Every activity with its picture and colour. */
export const ACTIVITIES: Record<Activity, { icon: IconName; tone: Tone; title: Key; text: Key }> = {
  topics: { icon: "math", tone: "amber", title: "subjMath", text: "sessionDesc" },
  session: { icon: "timer", tone: "amber", title: "sessionTitle", text: "sessionDesc" },
  read: { icon: "book", tone: "teal", title: "subjReading", text: "readDesc" },
  english: { icon: "letters", tone: "orange", title: "subjEnglish", text: "englishDesc" },
  world: { icon: "leaf", tone: "blue", title: "subjWorld", text: "worldDesc" },
  photo: { icon: "photo", tone: "violet", title: "photoShort", text: "photoDesc" },
  books: { icon: "book", tone: "violet", title: "bookTitle", text: "bookLead" },
  bar: { icon: "bar", tone: "pink", title: "barTitle", text: "barDesc" },
  bonds: { icon: "bonds", tone: "amber", title: "bondsTitle", text: "bondsDesc" },
  times: { icon: "times", tone: "blue", title: "timesTitle", text: "timesDesc" },
};

/** The hero of each subject. */
const TEACHERS: Partial<Record<Activity, LiveName>> = { topics: "kubik", read: "kitob", world: "globusik", english: "karavan" };

const fill = (text: string, a: number, b?: number) => text.replace("{a}", String(a)).replace("{b}", String(b));

/** The subjects of the app with their heroes, and how far the child is in each. */
export function SubjectCards({ profile, onOpen, small }: { profile: Profile; onOpen: (a: Activity) => void; small?: boolean }) {
  const { lang, grade } = profile;
  const p = subjectProgress(grade);
  const cards: { id: Activity; note: string; share?: number }[] = [
    { id: "topics", note: fill(tr(lang, "topicsDone"), p.math.done, p.math.total), share: p.math.share },
    { id: "read", note: fill(tr(lang, "storiesDone"), p.reading.done, p.reading.total), share: p.reading.share },
    { id: "world", note: fill(tr(lang, "topicsDone"), p.world.done, p.world.total), share: p.world.share },
    // For grades that have books.
    ...(p.english.total ? [{ id: "english" as const, note: fill(tr(lang, "englishDone"), p.english.done, p.english.total), share: p.english.share }] : []),
    ...(small ? [] : [{ id: "books" as const, note: tr(lang, "bookLead") }]),
  ];
  return (
    <div className={small ? "subjects small" : "subjects"}>
      {cards.map((c) => {
        const a = ACTIVITIES[c.id];
        const hero = TEACHERS[c.id];
        return (
          <button key={c.id} className={`subject wash-${a.tone}`} onClick={() => onOpen(c.id)}>
            <span className="subject-pic">{hero ? <LiveHero id={hero} /> : <img src="/heroes/page1.webp" alt="" />}</span>
            <span className="list-words">
              <b>{tr(lang, a.title)}</b>
              <span>{c.note}</span>
              {c.share !== undefined && <Bar share={c.share} />}
            </span>
            {!small && <Icon name="next" />}
          </button>
        );
      })}
    </div>
  );
}

/** The lessons section: subjects and games; on a wide screen the tower of maths stands beside them. */
export default function Lessons({ profile, onOpen, onPractice }: { profile: Profile; onOpen: (a: Activity) => void; onPractice: (l: Lesson) => void }) {
  const { lang, grade } = profile;
  const weak = weakTopics(grade);
  // Multiplication starts in grade 2.
  const games = (["bar", "bonds", "times"] as const).filter((g) => g !== "times" || grade > 1);

  return (
    <div className="lessons">
      <div className="stack">
        <SubjectCards profile={profile} onOpen={onOpen} />
        <section className="games">
          <h2>{tr(lang, "games")}</h2>
          <div>
            {games.map((g) => (
              <button key={g} onClick={() => onOpen(g)}>
                <Tile icon={ACTIVITIES[g].icon} tone={ACTIVITIES[g].tone} size={66} />
                {tr(lang, ACTIVITIES[g].title)}
              </button>
            ))}
          </div>
        </section>
        {weak.length > 0 && (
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
      <div className="wide-only">
        <Topics profile={profile} onOpen={onOpen} onPractice={onPractice} />
      </div>
    </div>
  );
}

/** Colours of the cubes in the tower, one after another. */
const CUBES: Tone[] = ["violet", "green", "pink", "blue", "teal", "orange"];
/** Topics that wait above Kubik before "more topics" is tapped. */
const AHEAD = 2;

/**
 * Maths as a tower of cubes that Kubik builds from the ground up: learned
 * topics are clay cubes, he stands on the last one with the topic of now, the
 * next ones wait above him. A child may open any of them.
 */
export function Topics({ profile, onOpen, onPractice }: { profile: Profile; onOpen: (a: Activity) => void; onPractice: (l: Lesson) => void }) {
  const { lang, grade } = profile;
  const [all, setAll] = useState(false);
  const topics = TOPICS_BY_GRADE[grade];
  const shares = topics.map(topicShare);
  const learned = shares.filter((x) => x >= 1).length;
  const at = shares.findIndex((x) => x < 1);
  const finished = at < 0;
  const go = (t: Topic) => onPractice(makeLesson(t, lang, grade));
  const unit = (t: Topic) => UNITS_BY_GRADE[grade].find((u) => u.topics.includes(t))?.title[lang];

  const ahead = finished ? [] : topics.slice(at + 1);
  const shown = (all ? ahead : ahead.slice(0, AHEAD)).slice().reverse();
  const below = (finished ? topics : topics.slice(0, at)).slice().reverse();

  const cube = (t: Topic, i: number, list: Topic[]) => {
    const n = topics.indexOf(t);
    const done = shares[n] >= 1;
    return (
      <div key={t}>
        {all && unit(t) !== (i ? unit(list[i - 1]) : null) && <h3>{unit(t)}</h3>}
        <button className={done ? "cube-row done" : "cube-row"} onClick={() => go(t)}>
          {done ? (
            <Tile tone={CUBES[n % CUBES.length]} size={68}>
              {n + 1}
            </Tile>
          ) : (
            <span className="cube-next" aria-hidden>
              {n + 1}
            </span>
          )}
          <span className="list-words">
            <b>{TOPIC_NAMES[t][lang]}</b>
            {!done && shares[n] > 0 && <Bar share={shares[n]} />}
          </span>
          {done && <Icon name="check" />}
        </button>
      </div>
    );
  };

  return (
    <div className="tower">
      <button className="subject ten-minutes wash-amber" onClick={() => onOpen("session")}>
        <Tile icon="timer" tone="amber" size={58} />
        <span className="list-words">
          <b>{tr(lang, "sessionTitle")}</b>
          <span>{tr(lang, "sessionDesc")}</span>
        </span>
        <Icon name="next" />
      </button>
      <h2 className="head-line">
        {tr(lang, "tower")}
        <span>{fill(tr(lang, "topicsDone"), learned, topics.length)}</span>
      </h2>
      {ahead.length > AHEAD && (
        <button className="btn btn-light btn-small" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? tr(lang, "towerLess") : tr(lang, "towerMore").replace("{n}", String(ahead.length - AHEAD))}
        </button>
      )}
      {shown.map(cube)}
      <section className="tower-now">
        <LiveHero id="kubik-joy" />
        <div>
          {finished ? (
            <b>{tr(lang, "towerDone")}</b>
          ) : (
            <>
              <span className="list-words">
                <span>{tr(lang, "topicNow").replace("{n}", String(at + 1))}</span>
                <b>{TOPIC_NAMES[topics[at]][lang]}</b>
                {shares[at] > 0 && <Bar share={shares[at]} />}
              </span>
              <button className="btn btn-primary" onClick={() => go(topics[at])}>
                {tr(lang, "topicSolve")}
              </button>
            </>
          )}
        </div>
      </section>
      {below.map(cube)}
      <p className="muted small-note">{tr(lang, "topicGoal").replace("{n}", String(TOPIC_GOAL))}</p>
    </div>
  );
}
