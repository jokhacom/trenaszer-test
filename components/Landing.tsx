"use client";

import { useEffect } from "react";
import { LANDING, type LandingKey } from "@/lib/landing";
import { LANGS } from "@/lib/types";
import "@/app/landing.css";

const T = LANDING.uz;

// The engine of the clay heroes, the main hero and the page's own script, in this order.
// The scenes themselves (data-src) are loaded by page.js when they come near.
const SCRIPTS = ["clay", "mirodil-hero", "page"];

/** A text the page script can put into another language. */
const say = (k: LandingKey) => ({ "data-t": k, children: T[k] });

/** A scene: the block that says where the hero stands, and the canvas over the whole section. */
function Stage({ id, src = id, label }: { id: string; src?: string; label: LandingKey }) {
  return (
    <>
      <div className="stage" />
      <canvas id={id} data-src={`/landing/${src}.js`} role="img" data-al={label} aria-label={T[label]} />
    </>
  );
}

/** One screen: a few words on one side, a hero on the other. */
function Scene({ id, title, text, className = "", hero, label }: { id?: string; title: LandingKey; text: LandingKey; className?: string; hero: string; label: LandingKey }) {
  return (
    <section className={`scene ${className}`} id={id}>
      {!className.includes("join") && <i className="edge" />}
      <div className="say">
        <h2 {...say(title)} />
        <p {...say(text)} />
      </div>
      <Stage id={hero} label={label} />
    </section>
  );
}

/**
 * The landing page (www.mirodil.site); the app itself lives at /app.
 * React draws it once, in Uzbek. After that public/landing/page.js owns it:
 * the language, the letters that jump and the heroes. So no state here.
 */
export default function Landing() {
  useEffect(() => {
    // The email login link comes back to the site's main address: hand it to the app.
    if (/access_token=|error_description=/.test(window.location.hash)) {
      window.location.replace(`/app${window.location.hash}`);
      return;
    }
    const w = window as Window & { MIRODIL_LANDING?: typeof LANDING };
    if (w.MIRODIL_LANDING) return;
    w.MIRODIL_LANDING = LANDING;
    for (const name of SCRIPTS) {
      const s = document.createElement("script");
      s.src = `/landing/${name}.js`;
      s.async = false;
      document.body.append(s);
    }
  }, []);

  return (
    <div className="lp">
      <header className="top">
        <a className="logo" href="#boshi">
          <img src="/brand/logo-row.svg" alt="Mirodil" />
        </a>
        <nav>
          <a href="#qanday" {...say("n1")} />
          <a href="#usul" {...say("n2")} />
          <a href="#ota-ona" {...say("n3")} />
        </nav>
        <div className="langs" role="group" aria-label="Til / Язык / Language">
          {LANGS.map((l) => (
            <button key={l} data-l={l} aria-pressed={l === "uz"}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <a className="login" href="/app" {...say("login")} />
      </header>

      <main>
        <section className="scene first" id="boshi">
          <img className="city" src="/landing/img/city.svg" alt="" />
          <div className="say">
            <h1 data-t="h1a">
              {T.h1a} <mark>{T.h1b}</mark>
            </h1>
            <div className="under">
              <p {...say("h1p")} />
              <a className="cta" href="/app" {...say("cta")} />
              <small {...say("free")} />
            </div>
          </div>
          <Stage id="hero" src="sahna" label="a0" />
        </section>

        {/* The passage into the phone, moved by the scroll */}
        <section className="flow">
          <i className="edge" />
          <b id="qanday" />
          <div className="pin">
            <div className="phone">
              <img src="/landing/img/phone.webp" alt="" />
              <div className="ptask">
                8 + 5 = <b>?</b>
              </div>
              <i />
            </div>
            <h2 className="how" {...say("how")} />
          </div>
        </section>

        <Scene className="join" title="s1" text="s1p" hero="karavan" label="a1" />
        <Scene className="flip" title="s2" text="s2p" hero="yulduz" label="a2" />
        <Scene title="s3" text="s3p" hero="kubik" label="a3" />

        {/* The Singapore method: cubes, a drawing, numbers */}
        <section className="method" id="usul">
          <i className="edge" />
          <h2 {...say("m")} />
          <p className="lead" {...say("mp")} />
          <ol className="three">
            <li>
              <div className="box ten" aria-hidden />
              <h3 {...say("m1")} />
              <p className="cap">
                <span {...say("m1a")} />
                <span {...say("m1b")} />
              </p>
            </li>
            <li>
              <div className="box parts" aria-hidden>
                <div>
                  <b style={{ flex: 8 }}>8</b>
                  <b style={{ flex: 5 }}>5</b>
                </div>
                <svg viewBox="0 0 260 34" preserveAspectRatio="none">
                  <path
                    d="M4 4c0 14 8 14 20 14h86c12 0 20 2 20 13 0-11 8-13 20-13h86c12 0 20 0 20-14"
                    fill="none"
                    stroke="#4a2d96"
                    strokeWidth="5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <em>?</em>
              </div>
              <h3 {...say("m2")} />
              <p className="cap" {...say("m2a")} />
            </li>
            <li>
              <form className="box eq" autoComplete="off">
                <label htmlFor="ans">8 + 5 =</label>
                <input id="ans" inputMode="numeric" maxLength={2} placeholder="?" data-al="inp" aria-label={T.inp} />
              </form>
              <h3 {...say("m3")} />
              <p className="cap" id="say" aria-live="polite" {...say("m3a")} />
            </li>
          </ol>
        </section>

        <Scene title="z" text="zp" hero="nolik" label="a4" />
        <Scene className="flip" title="f" text="fp" hero="kitob" label="a5" />
        <Scene id="ota-ona" title="p" text="pp" hero="globusik" label="a6" />

        <section className="end">
          <i className="edge" />
          <h2 {...say("e")} />
          <a className="cta" href="/app" {...say("cta")} />
          <Stage id="final" label="a7" />
        </section>
      </main>

      <footer>
        <img src="/brand/logo-row.svg" alt="Mirodil" />
        <span {...say("slogan")} />
        <a href="/privacy?lang=uz" data-privacy="" {...say("priv")} />
      </footer>
    </div>
  );
}
