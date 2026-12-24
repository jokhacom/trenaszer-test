"use client";

import { useEffect } from "react";

// Registers public/sw.js, which makes the site installable as an app.
// Only in production: in `next dev` a cache would hide code changes.
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // The site works without it; nothing to tell the user.
    });
  }, []);

  // An installed app can stay open for days. When the child comes back to it
  // and stands on the home screen, it moves to the newest version by itself;
  // a lesson is never interrupted.
  useEffect(() => {
    const build = process.env.NEXT_PUBLIC_BUILD;
    if (!build) return;
    const idle = () => document.visibilityState === "visible" && document.querySelector(".home") !== null;
    const check = async () => {
      if (!idle()) return;
      try {
        const live = (await (await fetch("/api/version", { cache: "no-store" })).json()).build;
        // Once for each version, so that a page kept by a cache cannot reload forever.
        if (!live || live === build || sessionStorage.getItem("mirodil:build") === live || !idle()) return;
        sessionStorage.setItem("mirodil:build", live);
        location.reload();
      } catch {
        // No connection: the next check will do.
      }
    };
    document.addEventListener("visibilitychange", check);
    const timer = setInterval(check, 10 * 60 * 1000);
    return () => {
      document.removeEventListener("visibilitychange", check);
      clearInterval(timer);
    };
  }, []);
  return null;
}
