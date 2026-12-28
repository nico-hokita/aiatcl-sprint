const CACHE = "aiatcl-sprint-v14";
const ASSETS = ["./", "./index.html", "./manifest.json"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(ASSETS.map(path => new Request(path, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith("aiatcl-sprint-") && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin ||
      !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (e.request.mode === "navigate" && url.searchParams.has("u")) {
      try {
        const live = await fetch(e.request, { cache: "reload" });
        if (live.ok) return live;
      } catch {}
    }
    return await cache.match(e.request, { ignoreSearch: true }) ||
      (e.request.mode === "navigate" ? cache.match("./index.html") : fetch(e.request));
  })());
});
