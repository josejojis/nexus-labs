const CACHE_NAME = "nexus-labs-shell-v7";
const APP_SHELL = [
  "./",
  "./index.html",
  "./whatsapp-payments.html",
  "./paypal-payments.html",
  "./whatsapp-authentication.html",
  "./whatsapp-marketing.html",
  "./auth.js",
  "./auth-config.js",
  "./design.css",
  "./demo.css",
  "./demo.js",
  "./pwa.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith("nexus-labs-shell-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            await caches.open(CACHE_NAME).then(cache => cache.put("./index.html", response.clone()));
          }
          return response;
        } catch {
          return (await caches.match(request)) || caches.match("./index.html");
        }
      })()
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(async response => {
        if (response.ok && response.type === "basic") {
          await caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
        }
        return response;
      });
    })
  );
});
