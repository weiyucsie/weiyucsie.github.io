const prefix = "weiyucsie-markdown-reader-";
const version = prefix + "v1";
const assets = [
  "./",
  "index.html",
  "reader.css",
  "reader.js",
  "vendor/marked.umd.js",
  "vendor/purify.min.js",
  "manifest.webmanifest",
  "book-192.png",
  "book-512.png",
].map((path) => new URL(path, self.registration.scope).href);
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          assets.map((url) => new Request(url, { cache: "reload" })),
        ),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate") url.search = "";
  if (!assets.includes(url.href)) return;
  event.respondWith(
    caches
      .open(version)
      .then((cache) => cache.match(url.href))
      .then((hit) => hit || fetch(request)),
  );
});
