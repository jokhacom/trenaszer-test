"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BackLevel, goBack, useBackSteps } from "@/lib/back";
import { catchUp, CLOTH_ROWS, clothOf, rowsWoven } from "@/lib/atlas";
import { goalsToday, type Goal } from "@/lib/daily";
import { gradeLabel, LANG_NAMES, tr, type Key } from "@/lib/i18n";
import { makeLesson } from "@/lib/problems";
import { loadSession, startAutoSave, syncNow, takeLoginFromLink } from "@/lib/cloud";
import { loadProfile, onSaved, recordResult, saveProfile, solvedCount, type Profile } from "@/lib/progress";
import { AVATARS, guideOf, hasPicture, HERO_NAMES, heroOf } from "@/lib/heroes";
import { avatarsFor, candiesKept } from "@/lib/rewards";
import { beginStickers, collection, nearest, STICKERS, type StickerId, type StickerState } from "@/lib/stickers";
import { playRight, setSounds, soundsOn } from "@/lib/sound";
import { stopSpeaking } from "@/lib/speech";
import { LANGS, type Grade, type Lang, type Lesson } from "@/lib/types";
import BookAdmin from "./BookAdmin";
import BarGame from "./BarGame";
import BondsGame from "./BondsGame";
import Textbooks from "./Textbooks";
import TimesGame from "./TimesGame";
import type { Game } from "./Ladder";
import Ladder from "./Ladder";
import EnglishLesson from "./EnglishLesson";
import Listen from "./Listen";
import PhotoFlow, { type Begin, type PhotoStep } from "./PhotoFlow";
import ParentReport from "./ParentReport";
import ProfilePage from "./ProfilePage";
import ReadTogether from "./ReadTogether";
import Session from "./Session";
import Mirodil, { GuideHero } from "./Mirodil";
import CloudCard from "./CloudCard";
import Icon, { type IconName } from "./Icon";
import { Tile, type Tone } from "./Art";
import { Avatar } from "./Hero";
import Lessons, { ACTIVITIES, SubjectCards, Topics, type Activity } from "./Lessons";
import Loom from "./Loom";
import Parents, { ParentGate } from "./Parents";
import Results, { LearningHistory } from "./Results";
import WorldLesson from "./WorldLesson";
import RewardPop from "./RewardPop";
import RewardsAlbum from "./RewardsAlbum";
import Sticker, { Me } from "./Sticker";

type Screen = "welcome" | "home" | "lessons" | "practice" | "profile" | "parents" | "report" | "history" | "results" | "rewards" | "mybooks" | Activity;

/** Screens that keep the child's place while another one (a game, the rewards, the settings) is open over them. */
const KEEP: Screen[] = ["photo", "books", "session", "practice", "read", "english", "world", "bar", "bonds", "times"];

interface Section {
  screen: Screen;
  icon: IconName;
  label: Key;
}
const HOME: Section = { screen: "home", icon: "home", label: "navHome" };
const LESSONS: Section = { screen: "lessons", icon: "book", label: "navLessons" };
const REWARDS: Section = { screen: "rewards", icon: "trophy", label: "navRewards" };

/** The bar at the bottom of a phone: the photo task stands in the middle. */
const TABS: Section[] = [HOME, LESSONS, { screen: "photo", icon: "photo", label: "navPhoto" }, REWARDS, { screen: "profile", icon: "user", label: "navProfile" }];

/** The side menu of a wide screen shows what the phone keeps in the profile. */
const SIDE: Section[] = [HOME, LESSONS, REWARDS, { screen: "results", icon: "chart", label: "resultsTitle" }, { screen: "parents", icon: "people", label: "navParents" }];

/** The first screens of the app: with the menu, not inside a task. */
const SECTIONS: Screen[] = [...SIDE.map((x) => x.screen), "profile"];

const TITLES: Partial<Record<Screen, Key>> = {
  welcome: "settings",
  lessons: "navLessons",
  rewards: "navRewards",
  results: "resultsTitle",
  profile: "navProfile",
  parents: "parentTitle",
  report: "reportTitle",
  mybooks: "bookShelf",
  history: "historyTitle",
  practice: "subjMath",
  session: "subjMath",
};

/** A line under the title, on a wide screen. */
const NOTES: Partial<Record<Screen, Key>> = { lessons: "lessonsMore", rewards: "rewardsMore", parents: "parentMore" };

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
  const [stickers, setStickers] = useState<StickerState[]>([]);
  // How many stickers came from the work done before there were stickers.
  const [helloStickers, setHelloStickers] = useState(0);
  // The first step of the photo screen has its own quiet page; the steps after it look like a lesson.
  const [photoStep, setPhotoStep] = useState<PhotoStep>("start");
  const [begin, setBegin] = useState<Begin | undefined>(undefined);
  const photoOpen = open.includes("photo");
  useEffect(() => {
    if (!photoOpen) setBegin(undefined);
  }, [photoOpen]);
  const [album, setAlbum] = useState<StickerId | undefined>(undefined);
  // The parents' section is open until they leave it.
  const [adult, setAdult] = useState(false);
  const inParents = open.includes("parents") || open.includes("mybooks");
  useEffect(() => {
    if (!inParents) setAdult(false);
  }, [inParents]);

  // Every saved piece of work can move a sticker on.
  useEffect(() => {
    setStickers(collection());
    return onSaved(() => setStickers(collection()));
  }, []);

  useEffect(() => {
    const p = loadProfile();
    if (p) {
      setProfile(p);
      const n = beginStickers();
      if (n) setHelloStickers(n);
    }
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
        if (loadProfile()) {
          setAdult(true);
          setOpen(["parents"]);
        }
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
      if (synced) {
        setProfile(synced);
        const n = beginStickers();
        if (n) setHelloStickers(n);
      }
      catchUp(solvedCount());
      setStickers(collection());
      if (login === "recovery") {
        // Logged in by the reset letter: the parents' screen asks for the new password.
        setNewPassword(true);
        setAdult(true);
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
        if (loadProfile()) {
          setAdult(true);
          setOpen(["parents"]);
        }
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
        return <RewardsAlbum key={album} profile={p} all={stickers} first={album} onFavourite={(sticker) => change({ sticker })} />;
      case "lessons":
        return <Lessons profile={p} onOpen={show} onPractice={showPractice} />;
      case "topics":
        return <Topics profile={p} onOpen={show} onPractice={showPractice} />;
      case "results":
        return <Results profile={p} />;
      case "profile":
        return <ProfilePage profile={p} all={stickers} onChange={change} onOpen={show} />;
      case "report":
        return <ParentReport lang={lang} grade={grade} onPractice={showPractice} />;
      case "history":
        return <LearningHistory lang={lang} />;
      case "photo":
        return <PhotoFlow lang={lang} grade={grade} ai={ai} onHome={home} onGame={openGame} onStep={setPhotoStep} onBooks={() => show("books")} begin={begin} />;
      case "books":
        return <Textbooks lang={lang} grade={grade} ai={ai} onAsk={() => show("mybooks")} onHome={home} onGame={openGame} />;
      case "mybooks":
        return adult ? <BookAdmin lang={lang} grade={grade} /> : <ParentGate lang={lang} onOpen={() => setAdult(true)} />;
      case "session":
        return <Session lang={lang} grade={grade} onHome={home} onGame={openGame} />;
      case "read":
        return <ReadTogether lang={lang} grade={grade} />;
      case "english":
        return <EnglishLesson lang={lang} grade={grade} />;
      case "world":
        return <WorldLesson lang={lang} grade={grade} />;
      case "parents":
        return adult ? (
          <Parents profile={p} cloud={cloud} notice={notice} askPassword={newPassword} onLoggedIn={() => afterLogin("ok")} onOpen={show} />
        ) : (
          <ParentGate lang={lang} onOpen={() => setAdult(true)} />
        );
      case "bar":
        return <BarGame lang={lang} grade={grade} />;
      case "practice":
        return (
          practice && (
            <Ladder
              key={practice.id}
              lesson={practice}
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

  const inside = !!profile && !mustLogin;
  const tabs = inside && SECTIONS.includes(screen);
  const activity = screen in ACTIVITIES ? ACTIVITIES[screen as Activity] : null;
  const reading = screen === "photo" && photoStep === "voice";
  const title = reading ? "voiceTitle" : (TITLES[screen] ?? activity?.title);
  const photoPage = inside && screen === "photo" && photoStep === "start";
  const note = photoPage ? "photoLead" : NOTES[screen];
  // Which section of the menu the open screen belongs to.
  const section = screen === "welcome" ? null : screen === "mybooks" ? "parents" : open.find((s) => SIDE.some((x) => x.screen === s)) ?? (open.length ? "lessons" : "home");
  const tab = screen === "results" || screen === "parents" ? "profile" : screen;
  const change = (part: Partial<Profile>) => {
    if (!profile) return;
    stopSpeaking();
    const p = { ...profile, ...part };
    saveProfile(p);
    setProfile(p);
  };

  const welcome = (
    <Welcome
      initial={profile}
      extraAvatars={avatarsFor(candiesKept())}
      defaultLang={loginLang}
      onStart={(p) => {
        saveProfile(p);
        beginStickers();
        setProfile(p);
        home();
      }}
    />
  );

  return (
    <>
      {photoPage && <div className="photo-ground" aria-hidden />}
      {inside && (
        <nav className="side">
          <a className="brand" href="/">
            <img src="/brand/logo-light.svg" alt="Mirodil" width={118} height={98} />
          </a>
          {SIDE.map((x) => (
            <button key={x.screen} className={x.screen === section ? "on" : undefined} aria-current={x.screen === screen ? "page" : undefined} onClick={() => openTab(x.screen)}>
              <Icon name={x.icon} size={26} />
              {tr(profile.lang, x.label)}
            </button>
          ))}
          <button className={screen === "welcome" ? "on" : undefined} onClick={() => show("welcome")}>
            <Icon name="gear" size={26} />
            {tr(profile.lang, "settings")}
          </button>
        </nav>
      )}
      <main data-screen={screen} className={`shell app${tabs ? " with-nav" : ""}${inside ? " beside" : ""}${photoPage ? " photo-page" : ""}`}>
        {!inside || screen === "home" ? (
          <header className="topbar">
            <a className="brand" href="/">
              <img src="/brand/logo-row.svg" alt="Mirodil" width={149} height={42} />
            </a>
            {inside && (
              <TopChips profile={profile} stickers={stickers} onChange={change} onMe={() => (hasPicture(profile.avatar) ? openTab("rewards") : show("welcome"))} />
            )}
          </header>
        ) : (
          <header className="topbar">
            <button className={`round-btn${tabs ? " tab-back" : ""}`} onClick={goBack} aria-label={tr(profile.lang, "back")}>
              <Icon name="back" />
            </button>
            <div className="top-title">
              <h1>{title && tr(profile.lang, title)}</h1>
              {note && <p>{tr(profile.lang, note)}</p>}
            </div>
            {((tabs && screen !== "profile") || photoPage) && (
              <TopChips profile={profile} stickers={stickers} onChange={change} onMe={() => (hasPicture(profile.avatar) ? openTab("rewards") : show("welcome"))}>
                {photoPage && (
                  <button className="round-btn profile-btn" onClick={() => show("welcome")} aria-label={tr(profile.lang, "settings")}>
                    <Avatar avatar={profile.avatar} />
                  </button>
                )}
              </TopChips>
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

        {!mustLogin && profile && screen === "home" && (
          <Home
            profile={profile}
            stickers={stickers}
            onOpen={show}
            onPhoto={(b) => {
              setBegin(b);
              show("photo");
            }}
            onAlbum={(id) => {
              setAlbum(id);
              openTab("rewards");
            }}
          />
        )}

        {!mustLogin &&
          profile &&
          open.map((s, i) => (
            <Layer key={s} level={i + 1} on={s === screen} onBack={() => setOpen((xs) => xs.slice(0, -1))}>
              <GuideHero.Provider value={guideOf(s)}>{(s === screen || KEEP.includes(s)) && render(s, profile)}</GuideHero.Provider>
            </Layer>
          ))}
      </main>
      {tabs && profile && (
        <nav className="tabs">
          {TABS.map((x) => (
            <button key={x.screen} className={x.screen === "photo" ? "tab-photo" : x.screen === tab ? "on" : undefined} aria-current={x.screen === screen ? "page" : undefined} onClick={() => openTab(x.screen)}>
              {x.screen === "photo" ? (
                <Tile icon={x.icon} tone="violet" size={64} />
              ) : (
                <Icon name={x.icon} size={26} />
              )}
              {tr(profile.lang, x.label)}
            </button>
          ))}
        </nav>
      )}
      {profile && (
        // Above every screen: "back" first closes the reward card.
        <BackLevel.Provider value={100}>
          <RewardPop
            profile={profile}
            hello={inside ? helloStickers : 0}
            onHello={() => setHelloStickers(0)}
            onFavourite={(sticker) => change({ sticker })}
            onAlbum={() => {
              setAlbum(undefined);
              openTab("rewards");
            }}
          />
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
  /** Avatars unlocked with the old levels. */
  extraAvatars: string[];
  onStart: (p: Profile) => void;
  /** The language chosen before going to the login screen and back. */
  defaultLang?: Lang;
}) {
  const [lang, setLang] = useState<Lang>(initial?.lang ?? defaultLang ?? "uz");
  const [avatar, setAvatar] = useState<string>(initial ? heroOf(initial.avatar) ?? initial.avatar : AVATARS[0]);
  const [grade, setGrade] = useState<Grade>(initial?.grade ?? 2);
  const [sounds, setSoundsOn] = useState(true);
  useEffect(() => setSoundsOn(soundsOn()), []);
  const chooseSounds = (on: boolean) => {
    setSounds(on);
    setSoundsOn(on);
    if (on) playRight();
  };
  const greeting = `${tr(lang, "hello")} ${tr(lang, "helloMore")}`;

  return (
    <div className="stack">
      <div className="mirodil-row" style={{ alignItems: "center" }}>
        <Mirodil size={130} mood="wave" live />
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
          {[...new Set([...AVATARS, ...extraAvatars, avatar])].map((a) => (
            <button key={a} className={`pick${a === avatar ? " on" : ""}`} onClick={() => setAvatar(a)} aria-pressed={a === avatar} aria-label={heroOf(a) ? HERO_NAMES[heroOf(a)!][lang] : undefined}>
              <span className="big">
                <Avatar avatar={a} />
              </span>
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

      {initial && (
        <section className="card stack">
          <h2>{tr(lang, "sounds")}</h2>
          <div className="pick-grid">
            {[true, false].map((on) => (
              <button key={String(on)} className={`pick${on === sounds ? " on" : ""}`} onClick={() => chooseSounds(on)} aria-pressed={on === sounds}>
                {tr(lang, on ? "soundsOn" : "soundsOff")}
              </button>
            ))}
          </div>
        </section>
      )}

      <button className="btn btn-primary btn-wide" style={{ minHeight: 76, fontSize: 26 }} onClick={() => onStart({ ...initial, lang, avatar, grade })}>
        {tr(lang, "start")}
      </button>
    </div>
  );
}

/** On a wide screen: the child's hero with the favourite sticker, the grade and the language. */
function TopChips({ profile, stickers, onChange, onMe, children }: { profile: Profile; stickers: StickerState[]; onChange: (p: Partial<Profile>) => void; onMe: () => void; children?: ReactNode }) {
  const { lang, grade } = profile;
  return (
    <div className="top-chips">
      <Me className="pill wide-only" profile={profile} all={stickers} onOpen={onMe} />
      <label className="pill wide-only">
        {gradeLabel(lang, grade)}
        <Icon name="down" size={18} />
        <select value={grade} onChange={(e) => onChange({ grade: Number(e.target.value) as Grade })} aria-label={tr(lang, "chooseGrade")}>
          {([1, 2, 3, 4] as Grade[]).map((g) => (
            <option key={g} value={g}>
              {gradeLabel(lang, g)}
            </option>
          ))}
        </select>
      </label>
      <label className="pill wide-only">
        <Icon name="globe" size={20} />
        {lang.toUpperCase()}
        <Icon name="down" size={18} />
        <select value={lang} onChange={(e) => onChange({ lang: e.target.value as Lang })} aria-label={tr(lang, "chooseLang")}>
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {LANG_NAMES[l]}
            </option>
          ))}
        </select>
      </label>
      {children}
    </div>
  );
}

const GOAL_TEXT: Record<Goal["id"], Key> = { math: "goalMath", read: "goalRead", sticker: "goalSticker", photo: "photoShort" };

/** The first thing on the home screen: Mirodil says hello and asks for a photo of the task. */
function PhotoCard({ lang, onPhoto }: { lang: Lang; onPhoto: (b: Begin) => void }) {
  const gallery = useRef<HTMLInputElement>(null);
  return (
    <section className="mirodil-row photo-card">
      <Mirodil size={260} mood="wave" live />
      <h1>{tr(lang, "hi")}</h1>
      <p>{tr(lang, "hiMore")}</p>
      <button className="btn btn-primary" onClick={() => onPhoto("camera")}>
        <Icon name="photo" size={28} /> {tr(lang, "takePhoto")}
      </button>
      <div className="photo-card-more">
        <button className="btn btn-light" onClick={() => onPhoto("voice")}>
          <Icon name="mic" /> {tr(lang, "byVoice")}
        </button>
        <button className="btn btn-light" onClick={() => gallery.current?.click()}>
          <Icon name="image" /> {tr(lang, "orGallery")}
        </button>
      </div>
      <input
        ref={gallery}
        className="file-hidden"
        type="file"
        accept="image/*"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPhoto(file);
        }}
      />
    </section>
  );
}

function Home({
  profile,
  stickers,
  onOpen,
  onPhoto,
  onAlbum,
}: {
  profile: Profile;
  stickers: StickerState[];
  onOpen: (s: Screen) => void;
  onPhoto: (b: Begin) => void;
  onAlbum: (id?: StickerId) => void;
}) {
  const { lang } = profile;
  const cloth = clothOf(rowsWoven());
  const close = nearest(stickers);
  const goals = goalsToday(!close);
  const looks: Record<Goal["id"], { icon: IconName; tone: Tone; name: Key; note: ReactNode; go: () => void; picture?: ReactNode }> = {
    math: { icon: "math", tone: "amber", name: "goalMath", note: tr(lang, "goalMathWaits"), go: () => onOpen("session") },
    read: { icon: "book", tone: "teal", name: "goalRead", note: tr(lang, "goalReadWaits"), go: () => onOpen("read") },
    sticker: {
      icon: "star",
      tone: "violet",
      name: "goalSticker",
      note: close && (close.waits ? tr(lang, "goalWakes") : tr(lang, "goalLeft").replace("{n}", String(close.next! - close.have))),
      // The sticker as it is now: white ones wait for their first deed.
      picture: close && <Sticker id={close.id} look={close.look} still />,
      go: () => onAlbum(close?.id),
    },
    photo: { icon: "photo", tone: "green", name: "photoShort", note: tr(lang, "goalPhotoWaits"), go: () => onPhoto("camera") },
  };

  return (
    <div className="home">
      <Me className="home-me" profile={profile} all={stickers} onOpen={() => (hasPicture(profile.avatar) ? onAlbum() : onOpen("profile"))} />
      <PhotoCard lang={lang} onPhoto={onPhoto} />

      <section className="goals">
        <h2 className="head-line">
          {tr(lang, "goalsTitle")}
          <span>
            {goals.filter((g) => g.done).length} / {goals.length}
          </span>
        </h2>
        <div className="card">
          {goals.map((g) => {
            const x = looks[g.id];
            return (
              <button key={g.id} onClick={x.go}>
                <span className="goal-tile">
                  {x.picture ?? <Tile icon={x.icon} tone={x.tone} size={64} />}
                  {g.done && (
                    <i>
                      <Icon name="check" size={18} />
                    </i>
                  )}
                </span>
                <b>{x.picture && close ? STICKERS[close.id].name[lang] : tr(lang, x.name)}</b>
                <span className="muted">{g.done ? tr(lang, "goalDone") : x.note}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="home-subjects">
        <h2>{tr(lang, "pickActivity")}</h2>
        <SubjectCards profile={profile} onOpen={onOpen} small />
      </section>

      <section className="atlas-card">
        <h2 className="head-line">
          {tr(lang, "atlasTitle")}
          <span>
            {tr(lang, "atlasRows").replace("{a}", String(cloth.rows)).replace("{b}", String(CLOTH_ROWS))}
            {cloth.finished > 0 && <small>{tr(lang, "atlasFinished").replace("{n}", String(cloth.finished))}</small>}
          </span>
        </h2>
        <Loom share={cloth.rows / CLOTH_ROWS} />
      </section>
    </div>
  );
}
