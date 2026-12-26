// Mirodil service worker: makes the site installable and quick to open.
// - App code (/_next/static, hashed and never changing), icons, the logo, the heroes, the stickers and the atlas: from cache first.
// - Pages: from the network first, so the newest version always wins;
//   the last copy is kept for a weak connection, and with no connection
//   at all a friendly "no internet" page is shown.
// - /api (AI, sync, sign-in) is never cached.
// Bump VERSION to drop old caches.
const VERSION = "v14";
const STATIC = `mirodil-static-${VERSION}`;
const PAGES = `mirodil-pages-${VERSION}`;
const OFFLINE = "/offline.html";
const PRECACHE = [OFFLINE, "/icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC && k !== PAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function fromCacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(STATIC)).put(request, response.clone());
  return response;
}

async function page(request) {
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      (await caches.open(PAGES)).put(request, response.clone());
    }
    return response;
  } catch {
    return (await caches.match(request, { ignoreSearch: true })) || (await caches.match(OFFLINE));
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(page(request));
  } else if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/brand/") || (url.pathname.startsWith("/heroes/") && !url.pathname.endsWith(".js")) || (url.pathname.startsWith("/stickers/") && !url.pathname.endsWith(".js")) || url.pathname.startsWith("/landing/img/") || url.pathname.startsWith("/atlas/")) {
    event.respondWith(fromCacheFirst(request));
  }
});
