// RT VIBES service worker — keeps things simple on purpose:
// - Caches just the app shell (the page itself + icons) so the site
//   still opens (with a "you're offline" fallback if needed) without
//   a connection.
// - Everything else (songs, API calls, admin data, Firebase) always
//   goes to the network — we never want to serve stale music data,
//   playlists, or chat messages from a cache.

const CACHE_NAME = "rtvibes-shell-v1";
const SHELL_FILES = [
  "/",
  "/index.html",
  "/manifest.json",
  "/images/icons/icon-192.png",
  "/images/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only handle GET requests for our own origin — never intercept
  // API calls, audio files, or third-party requests (Firebase, CDNs).
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) {
    return;
  }
  if (request.url.includes("/api/")) {
    return; // always live data
  }

  // Page navigations: try the network first so you always get the
  // latest build; fall back to the cached shell only if fully offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match("/index.html"))
    );
    return;
  }

  // Static shell assets (icons, manifest): cache-first, network fallback.
  if (SHELL_FILES.includes(new URL(request.url).pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
  }
});
