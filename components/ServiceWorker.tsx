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
  return null;
}
