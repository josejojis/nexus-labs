import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

function lightweightPwa() {
  return {
    name: "lightweight-pwa-shell",
    apply: "build",
    generateBundle(_options, bundle) {
      const entry = Object.values(bundle).find(item => item.type === "chunk" && item.isEntry);
      if (!entry) throw new Error("The PWA entry bundle was not generated.");
      const homeChunk = Object.values(bundle).find(item => item.type === "chunk" && item.name === "HomeView");
      if (!homeChunk) throw new Error("The offline home view was not generated.");

      const cachedChunks = new Set();
      const cachedCss = new Set();
      function includeChunk(chunk) {
        if (cachedChunks.has(chunk.fileName)) return;
        cachedChunks.add(chunk.fileName);
        for (const cssFile of chunk.viteMetadata?.importedCss || []) cachedCss.add(cssFile);
        for (const importedFile of chunk.imports) {
          const importedChunk = bundle[importedFile];
          if (importedChunk?.type === "chunk") includeChunk(importedChunk);
        }
      }
      includeChunk(entry);
      includeChunk(homeChunk);
      const coreFiles = [...new Set([
        "./",
        "./index.html",
        "./manifest.webmanifest",
        "./icon.svg",
        "./fonts/dm-sans-400.ttf",
        "./fonts/dm-sans-500.ttf",
        "./fonts/dm-sans-600.ttf",
        "./fonts/dm-sans-700.ttf",
        "./auth-config.js",
        ...[...cachedChunks].map(file => `./${file}`),
        ...[...cachedCss].map(file => `./${file}`)
      ])];
      const buildSeed = Object.values(bundle)
        .map(item => `${item.fileName}:${item.type === "chunk" ? item.code : String(item.source)}`)
        .join("\n");
      const buildId = createHash("sha256")
        .update(buildSeed)
        .update(readFileSync(new URL("./auth.js", import.meta.url)))
        .update(readFileSync(new URL("./auth-config.js", import.meta.url)))
        .update(readFileSync(new URL("./public/manifest.webmanifest", import.meta.url)))
        .update(readFileSync(new URL("./public/icon.svg", import.meta.url)))
        .digest("hex")
        .slice(0, 12);

      const serviceWorker = `
const CACHE_NAME = "jose-tech-shell-${buildId}";
const CORE_FILES = ${JSON.stringify(coreFiles)};
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith("jose-tech-shell-") || key.startsWith("nexus-labs-shell-")) && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    let response;
    try {
      response = await fetch(request);
    } catch (error) {
      if (request.mode === "navigate") return (await caches.match(request)) || caches.match("./index.html");
      throw error;
    }
    if (response.ok && response.type === "basic") {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      } catch (error) {
        console.error("Could not cache the Jose Tech response for offline use.", error);
      }
    }
    return response;
  })());
});
`;
      this.emitFile({ type: "asset", fileName: "sw.js", source: serviceWorker.trim() });
      this.emitFile({ type: "asset", fileName: "auth.js", source: readFileSync(new URL("./auth.js", import.meta.url), "utf8") });
      this.emitFile({ type: "asset", fileName: "auth-config.js", source: readFileSync(new URL("./auth-config.js", import.meta.url), "utf8") });
    }
  };
}

export default defineConfig({
  base: "./",
  plugins: [vue(), lightweightPwa()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/vue/")) return "vue";
        }
      }
    }
  }
});
