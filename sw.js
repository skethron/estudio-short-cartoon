// sw.js — deixa o Estúdio instalável e abrindo rápido no celular (PWA).
// HTML/JS/JSON: busca na rede primeiro (para receber atualizações) e guarda uma cópia;
// imagens, wasm e bibliotecas: usa a cópia guardada. O modelo de voz (voz/kokoro-modelo.*) já é guardado pelo próprio Estúdio.
const C = 'ssc-v2';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html', './ia.js', './ui.js', './manifest.webmanifest']).catch(() => {}))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || /kokoro-modelo/.test(u.pathname)) return;
  const meu = u.origin === location.origin, cdn = /cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (!meu && !cdn) return;                                   // APIs das IAs: nunca passam pelo cache
  const redePrimeiro = meu && /\.(html|js|json|webmanifest)$|\/$/.test(u.pathname);
  e.respondWith((async () => {
    const cache = await caches.open(C);
    if (redePrimeiro) { try { const n = await fetch(r.url, { cache: 'no-cache' }); if (n.ok) cache.put(r, n.clone()); return n; } catch (x) { return (await cache.match(r)) || Response.error(); } }
    const g = await cache.match(r); if (g) return g;
    const n = await fetch(r); if (n.ok || n.type === 'opaque') cache.put(r, n.clone()); return n;
  })());
});
