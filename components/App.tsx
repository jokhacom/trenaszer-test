"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BackLevel, goBack, useBackSteps } from "@/lib/back";
import { catchUp, CLOTH_ROWS, clothOf, rowsWoven } from "@/lib/atlas";
import { gradeLabel, LANG_NAMES, tr, type Key } from "@/lib/i18n";
import { makeLesson, TOPIC_NAMES } from "@/lib/problems";
import { loadSession, startAutoSave, syncNow, takeLoginFromLink } from "@/lib/cloud";
import { loadProfile, recordResult, saveProfile, solvedCount, weakTopics, type Profile } from "@/lib/progress";
import { avatarsFor, loadRewards, onAward, type Rewards } from "@/lib/rewards";
import { stopSpeaking } from "@/lib/speech";
import { LANGS, type Grade, type Lang, type Lesson } from "@/lib/types";
import BarGame from "./BarGame";
import BondsGame from "./BondsGame";
import TimesGame from "./TimesGame";
import type { Game } from "./Ladder";
import Ladder from "./Ladder";
import Listen from "./Listen";
import PhotoFlow from "./PhotoFlow";
import ParentReport from "./ParentReport";
import ReadTogether from "./ReadTogether";
import Session from "./Session";
import Mirodil from "./Mirodil";
import CloudCard from "./CloudCard";
import Icon, { type IconName } from "./Icon";
import { BigLoom } from "./Loom";
import Spool, { THREADS } from "./Spool";
import RewardPop from "./RewardPop";
import RewardsAlbum from "./RewardsAlbum";

type Screen = "welcome" | "home" | "lessons" | "photo" | "session" | "bar" | "practice" | "read" | "parents" | "rewards" | "bonds" | "times";

/** Screens that keep the child's place while another one (a game, the rewards, the settings) is open over them. */
const KEEP: Screen[] = ["photo", "session", "practice", "read", "bar", "bonds", "times"];

/** The sections of the bar at the bottom. */
const TABS: { screen: Screen; icon: IconName; label: Key }[] = [
  { screen: "home", icon: "home", label: "navHome" },
  { screen: "lessons", icon: "book", label: "navLessons" },
  { screen: "rewards", icon: "star", label: "navRewards" },
  { screen: "parents", icon: "people", label: "navParents" },
];

const TITLES: Partial<Record<Screen, Key>> = {
  welcome: "settings",
  lessons: "navLessons",
  rewards: "navRewards",
  parents: "parentTitle",
  practice: "subjMath",
};

const AVATARS = ["🦁", "🐯", "🐼", "🦊", "🐰", "🦉", "🐢", "🐱"];
const FLAGS: Record<Lang, string> = { uz: "🇺🇿", ru: "🇷🇺", en: "🇬🇧" };

/** One open screen. A screen under another one is hidden; "back" closes the top one. */
function Layer({ level, on, onBack, children }: { level: number; on: boolean; onBack: () => void; children: ReactNode }) {
  return (
    <BackLevel.Provider value={level}>
      <CloseOnBack onBack={onBack} />
      <div className="screen" hidden={!on}>
        {children}
      </div>
    </BackLevel.Provider>
  );
}

function CloseOnBack({ onBack }: { onBack: () => void }) {
  useBackSteps(0, 1, onBack);
  return null;
}

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  // The screens opened over the first one (home, or the welcome screen for a new family), the last on top.
  const [open, setOpen] = useState<Screen[]>([]);
  const screen: Screen = open[open.length - 1] ?? (profile ? "home" : "welcome");
  const [ready, setReady] = useState(false);
  const [ai, setAi] = useState(false);
  const [practice, setPractice] = useState<Lesson | null>(null);
  const [cloud, setCloud] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  // Logged in by a "forgot password" letter: ask for the new password.
  const [newPassword, setNewPassword] = useState(false);
  // The language of the login screen when there is no profile yet (a new phone or a new site address).
  const [loginLang, setLoginLang] = useState<Lang | undefined>(undefined);
  const [rewards, setRewards] = useState<Rewards>({ candies: 0 });

  useEffect(() => {
    setRewards(loadRewards());
    return onAward(() => setRewards(loadRewards()));
  }, []);

  useEffect(() => {
    const p = loadProfile();
    if (p) setProfile(p);
    catchUp(solvedCount());
    // Without a profile (a new phone, a new site address) the first screen is
    // the parent login, when it is set up: the family's tasks come back at once.
    // A short limit: without a profile the first screen waits for this answer.
    fetch("/api/status", { signal: AbortSignal.timeout(6000) })
      .then((r) => r.json())
      .then((d) => {
        setAi(Boolean(d.ai));
        setCloud(Boolean(d.cloud));
      })
      .catch(() => setAi(false))
      .finally(() => setReady(true));

    // A parent came back from the login link, or was logged in before:
    // join this phone's progress with the cloud copy.
    function checkLogin(first: boolean) {
      const login = takeLoginFromLink();
      if (login === "error") {
        setNotice(tr(loadProfile()?.lang ?? "ru", "cloudBadLink"));
        if (loadProfile()) setOpen(["parents"]);
      } else if (login) afterLogin(login);
      else if (first && loadSession()) afterLogin(null);
    }
    checkLogin(true);
    // The link may open in a tab where the site is already open.
    const onHash = () => checkLogin(false);
    window.addEventListener("hashchange", onHash);
    const stopAutoSave = startAutoSave();
    return () => {
      window.removeEventListener("hashchange", onHash);
      stopAutoSave();
    };
  }, []);

  useEffect(() => {
    if (profile) document.documentElement.lang = profile.lang;
  }, [profile]);

  /**
   * After a login (link, password, or a "forgot password" link), or on start
   * when logged in before (`login` null): join this phone's progress with the
   * cloud copy.
   */
  function afterLogin(login: "ok" | "recovery" | null) {
    const lang = loadProfile()?.lang ?? "ru";
    syncNow().then((r) => {
      const synced = loadProfile();
      if (synced) setProfile(synced);
      catchUp(solvedCount());
      setRewards(loadRewards());
      if (login === "recovery") {
        // Logged in by the reset letter: the parents' screen asks for the new password.
        setNewPassword(true);
        setNotice(tr(synced?.lang ?? lang, "pwChooseNew"));
        setOpen(synced ? ["parents"] : []);
      } else if (login === "ok" && r) {
        // Straight to the child's home (or the first screen for a new family), with a clear "you are in".
        const email = loadSession()?.email;
        setNotice(`✅ ${tr(synced?.lang ?? lang, "cloudWelcome")}${email ? ` · ${email}` : ""}`);
        setOpen([]);
      } else if (login === "ok") {
        // The login worked but the cloud did not answer: say so instead of staying silent.
        setNotice(`${tr(lang, "cloudSyncFailed")} (${tr(lang, "errorCode")}: sync)`);
        if (loadProfile()) setOpen(["parents"]);
      }
    });
  }

  // The "you are in" note is for the first screen after login only.
  useEffect(() => {
    if (screen !== "home" && screen !== "welcome") setNotice((n) => (n?.startsWith("✅") ? null : n));
  }, [screen]);

  // A new screen starts at the top, not where the previous one was scrolled.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  if (!ready) return null;

  // With email login set up, the app opens only for a logged-in family.
  const mustLogin = cloud && !loadSession();

  const home = () => {
    stopSpeaking();
    setOpen([]);
  };
  // Opens over the current screen; one that is already open comes back to the top.
  const show = (s: Screen) => {
    stopSpeaking();
    setOpen((xs) => (xs.includes(s) ? xs.slice(0, xs.indexOf(s) + 1) : [...xs, s]));
  };
  // A section of the bottom bar opens over the home screen, in place of all others.
  const openTab = (s: Screen) => {
    stopSpeaking();
    setOpen(s === "home" ? [] : [s]);
  };
  const showPractice = (lesson: Lesson) => {
    setPractice(lesson);
    show("practice");
  };
  // A child stuck on a task goes to a game that teaches the same idea another way,
  // and "back" returns to the task as it was.
  const openGame = (g: Game) => show(g);

  function render(s: Screen, p: Profile) {
    const { lang, grade } = p;
    switch (s) {
      case "welcome":
        return welcome;
      case "times":
        return <TimesGame lang={lang} grade={grade} onHome={home} />;
      case "bonds":
        return <BondsGame lang={lang} grade={grade} onHome={home} />;
      case "rewards":
        return <RewardsAlbum lang={lang} rewards={rewards} />;
      case "lessons":
        return <Lessons profile={p} onOpen={show} onPractice={showPractice} />;
      case "photo":
        return <PhotoFlow lang={lang} grade={grade} ai={ai} onHome={home} onGame={openGame} />;
      case "session":
        return <Session lang={lang} grade={grade} onHome={home} onGame={openGame} />;
      case "read":
        return <ReadTogether lang={lang} grade={grade} />;
      case "parents":
        return (
          <ParentReport
            lang={lang}
            grade={grade}
            cloud={cloud}
            notice={notice}
            askPassword={newPassword}
            onLoggedIn={() => afterLogin("ok")}
            onPractice={showPractice}
          />
        );
      case "bar":
        return <BarGame lang={lang} grade={grade} />;
      case "practice":
        return (
          practice && (
            <Ladder
              key={practice.id}
              lesson={practice}
              grade={grade}
              onGame={openGame}
              onDone={(r) => practice.topic !== "other" && recordResult(practice.topic, r.solved, r.maxLevel)}
              onNext={() => practice.topic !== "other" && setPractice(makeLesson(practice.topic, lang, grade))}
            />
          )
        );
      default:
        return null;
    }
  }

  const tabs = !!profile && !mustLogin && TABS.some((x) => x.screen === screen);
  const thing = screen === "practice" ? THINGS.find((x) => x.screen === "session") : THINGS.find((x) => x.screen === screen);
  const title = TITLES[screen] ?? (screen === "session" ? "subjMath" : screen === "read" ? "subjReading" : thing?.title);
  const setLang = (lang: Lang) => {
    if (!profile) return;
    stopSpeaking();
    const p = { ...profile, lang };
    saveProfile(p);
    setProfile(p);
  };

  const welcome = (
    <Welcome
      initial={profile}
      extraAvatars={avatarsFor(rewards.candies)}
      defaultLang={loginLang}
      onStart={(p) => {
        saveProfile(p);
        setProfile(p);
        home();
      }}
    />
  );

  return (
    <>
      <div className={`silk${!profile || mustLogin || screen === "home" ? "" : " low"}`} aria-hidden />
      <main className={`shell${tabs ? " with-nav" : ""}`}>
        {!profile || mustLogin || screen === "home" ? (
          <header className="topbar">
            <span className="brand">Mirodil</span>
            {profile && !mustLogin && <LangPill lang={profile.lang} onPick={setLang} />}
          </header>
        ) : (
          <header className="topbar">
            <button className="round-btn" onClick={goBack} aria-label={tr(profile.lang, "back")}>
              <Icon name="back" />
            </button>
            <h1 className="top-title">
              {thing && <Spool color={thing.color} size={34} />}
              {title && tr(profile.lang, title)}
            </h1>
            {screen === "welcome" ? (
              <span className="round-space" />
            ) : (
              <button className="round-btn" onClick={() => show("welcome")} aria-label={tr(profile.lang, "settings")}>
                <Icon name="gear" />
              </button>
            )}
          </header>
        )}

        {mustLogin && (
          <div className="stack">
            <div className="row" style={{ justifyContent: "center" }}>
              {LANGS.map((l) => (
                <button
                  key={l}
                  className={`chip${(loginLang ?? profile?.lang ?? "uz") === l ? " chip-on" : ""}`}
                  onClick={() => setLoginLang(l)}
                  aria-pressed={(loginLang ?? profile?.lang ?? "uz") === l}
                >
                  {FLAGS[l]} {LANG_NAMES[l]}
                </button>
              ))}
            </div>
            <div className="mirodil-row">
              <Mirodil size={80} mood="wave" />
              <div className="bubble">
                <b>{tr(loginLang ?? profile?.lang ?? "uz", "loginFirstTitle")}</b>
              </div>
            </div>
            <CloudCard lang={loginLang ?? profile?.lang ?? "uz"} notice={notice} onSynced={() => undefined} onLoggedIn={() => afterLogin("ok")} />
            <a className="muted" style={{ textAlign: "center", fontSize: 15 }} href={`/privacy?lang=${loginLang ?? profile?.lang ?? "uz"}`}>
              {tr(loginLang ?? profile?.lang ?? "uz", "privacyLink")}
            </a>
          </div>
        )}

        {!mustLogin && notice && (screen === "home" || screen === "welcome") && (
          <div className="bubble bubble-good row" role="status" style={{ justifyContent: "space-between", flexWrap: "nowrap" }}>
            <span>{notice}</span>
            <button className="link-btn" style={{ margin: 0 }} onClick={() => setNotice(null)} aria-label="OK">
              ✕
            </button>
          </div>
        )}

        {!mustLogin && !profile && welcome}

        {!mustLogin && profile && screen === "home" && <Home profile={profile} onOpen={show} onTab={openTab} />}

        {!mustLogin &&
          profile &&
          open.map((s, i) => (
            <Layer key={s} level={i + 1} on={s === screen} onBack={() => setOpen((xs) => xs.slice(0, -1))}>
              {(s === screen || KEEP.includes(s)) && render(s, profile)}
            </Layer>
          ))}
      </main>
      {tabs && profile && (
        <nav className="tabs">
          {TABS.map((x) => (
            <button key={x.screen} className={x.screen === screen ? "on" : undefined} aria-current={x.screen === screen ? "page" : undefined} onClick={() => openTab(x.screen)}>
              <Icon name={x.icon} size={26} />
              {tr(profile.lang, x.label)}
            </button>
          ))}
        </nav>
      )}
      {profile && (
        // Above every screen: "back" first closes the reward card.
        <BackLevel.Provider value={100}>
          <RewardPop lang={profile.lang} />
        </BackLevel.Provider>
      )}
    </>
  );
}

function Welcome({
  initial,
  extraAvatars,
  defaultLang,
  onStart,
}: {
  initial: Profile | null;
  /** Avatars unlocked with a level (bronze, silver, gold). */
  extraAvatars: string[];
  onStart: (p: Profile) => void;
  /** The language chosen before going to the login screen and back. */
  defaultLang?: Lang;
}) {
  const [lang, setLang] = useState<Lang>(initial?.lang ?? defaultLang ?? "uz");
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATARS[0]);
  const [grade, setGrade] = useState<Grade>(initial?.grade ?? 2);
  const greeting = `${tr(lang, "hello")} ${tr(lang, "helloMore")}`;

  return (
    <div className="stack">
      <div className="mirodil-row" style={{ alignItems: "center" }}>
        <Mirodil size={120} mood="wave" />
        <div className="bubble">
          <h1 style={{ marginBottom: 6 }}>{tr(lang, "hello")}</h1>
          {tr(lang, "helloMore")}
          <div style={{ marginTop: 8 }}>
            <Listen text={greeting} lang={lang} label />
          </div>
        </div>
      </div>

      <section className="card stack">
        <h2>{tr(lang, "chooseLang")}</h2>
        <div className="pick-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
          {LANGS.map((l) => (
            <button key={l} className={`pick${l === lang ? " on" : ""}`} onClick={() => setLang(l)} aria-pressed={l === lang}>
              {FLAGS[l]} {LANG_NAMES[l]}
            </button>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2>{tr(lang, "chooseAvatar")}</h2>
        <div className="pick-grid">
          {[...AVATARS, ...extraAvatars].map((a) => (
            <button key={a} className={`pick${a === avatar ? " on" : ""}`} onClick={() => setAvatar(a)} aria-pressed={a === avatar}>
              <span className="big">{a}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2>{tr(lang, "chooseGrade")}</h2>
        <div className="pick-grid">
          {([1, 2, 3, 4] as Grade[]).map((g) => (
            <button key={g} className={`pick${g === grade ? " on" : ""}`} onClick={() => setGrade(g)} aria-pressed={g === grade}>
              {gradeLabel(lang, g)}
            </button>
          ))}
        </div>
      </section>

      <button className="btn btn-primary btn-wide" style={{ minHeight: 76, fontSize: 26 }} onClick={() => onStart({ lang, avatar, grade })}>
        {tr(lang, "start")}
      </button>
    </div>
  );
}

/** Everything a child can do, each with the colour of its thread. */
const THINGS: { screen: Screen; icon: IconName; color: string; title: Key; text: Key; subject: Key }[] = [
  { screen: "session", icon: "timer", color: THREADS.violet, title: "sessionTitle", text: "sessionDesc", subject: "subjMath" },
  { screen: "bar", icon: "bar", color: THREADS.terracotta, title: "barTitle", text: "barDesc", subject: "subjMath" },
  { screen: "bonds", icon: "bonds", color: THREADS.saffron, title: "bondsTitle", text: "bondsDesc", subject: "subjMath" },
  { screen: "times", icon: "times", color: THREADS.turquoise, title: "timesTitle", text: "timesDesc", subject: "subjMath" },
  { screen: "read", icon: "book", color: THREADS.indigo, title: "readTitle", text: "readDesc", subject: "subjReading" },
  { screen: "photo", icon: "photo", color: THREADS.jade, title: "photoTitle", text: "photoDesc", subject: "anySubject" },
];

/** The four spools of the home screen; the games are in the lessons section. */
const SPOOLS: { screen: Screen; icon: IconName; color: string; label: Key }[] = [
  { screen: "session", icon: "math", color: THREADS.violet, label: "subjMath" },
  { screen: "read", icon: "book", color: THREADS.indigo, label: "subjReading" },
  { screen: "photo", icon: "photo", color: THREADS.jade, label: "photoShort" },
  { screen: "lessons", icon: "games", color: THREADS.saffron, label: "games" },
];

function LangPill({ lang, onPick }: { lang: Lang; onPick: (l: Lang) => void }) {
  return (
    <label className="lang-pill">
      <Icon name="globe" size={22} />
      {lang.toUpperCase()}
      <Icon name="down" size={18} />
      <select value={lang} onChange={(e) => onPick(e.target.value as Lang)} aria-label={tr(lang, "chooseLang")}>
        {LANGS.map((l) => (
          <option key={l} value={l}>
            {LANG_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}

function Home({ profile, onOpen, onTab }: { profile: Profile; onOpen: (s: Screen) => void; onTab: (s: Screen) => void }) {
  const { lang } = profile;
  const cloth = clothOf(rowsWoven());

  return (
    <div className="stack home">
      <div className="mirodil-row hero">
        <Mirodil size={148} mood="wave" />
        <div className="bubble">
          <b>{tr(lang, "greet")}</b> {tr(lang, "greetMore")}
        </div>
        <button className="card atlas-card" onClick={() => onTab("rewards")}>
          <b>{tr(lang, "atlasTitle")}</b>
          <BigLoom share={cloth.rows / CLOTH_ROWS} />
          <span>
            {tr(lang, "atlasRows")}:{" "}
            <b>
              {cloth.rows} / {CLOTH_ROWS}
            </b>
          </span>
          <span className="level-track" aria-hidden>
            <i style={{ width: `${(cloth.rows / CLOTH_ROWS) * 100}%` }} />
          </span>
        </button>
      </div>

      <h2>{tr(lang, "pickActivity")}</h2>
      <div className="spools">
        {SPOOLS.map((x) => (
          <button key={x.screen} className="spool-card" onClick={() => (x.screen === "lessons" ? onTab : onOpen)(x.screen)}>
            <Spool icon={x.icon} color={x.color} />
            {tr(lang, x.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Every activity, by subject, and the topics worth another look. */
function Lessons({ profile, onOpen, onPractice }: { profile: Profile; onOpen: (s: Screen) => void; onPractice: (l: Lesson) => void }) {
  const { lang, grade } = profile;
  const weak = weakTopics(grade);
  // Multiplication starts in grade 2.
  const things = THINGS.filter((x) => x.screen !== "times" || grade > 1);

  return (
    <div className="stack">
      {[...new Set(things.map((x) => x.subject))].map((subject) => (
        <section key={subject} className="stack lesson-group">
          <h2>{tr(lang, subject)}</h2>
          {things
            .filter((x) => x.subject === subject)
            .map((x) => (
              <button key={x.screen} className="list-card" onClick={() => onOpen(x.screen)}>
                <Spool icon={x.icon} color={x.color} size={54} />
                <span className="list-words">
                  <b>{tr(lang, x.title)}</b>
                  <span className="muted">{tr(lang, x.text)}</span>
                </span>
                <Icon name="next" />
              </button>
            ))}
        </section>
      ))}

      {weak.length > 0 && (
        <section className="card stack">
          <h2>{tr(lang, "repeatTitle")}</h2>
          <div className="row">
            {weak.map((t) => (
              <button key={t} className="btn btn-light" onClick={() => onPractice(makeLesson(t, lang, grade))}>
                {TOPIC_NAMES[t][lang]}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
