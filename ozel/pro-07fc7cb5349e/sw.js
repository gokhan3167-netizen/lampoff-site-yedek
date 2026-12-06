// Özel web: şifresi bu cihazda çözülmüş dosyaları önbellekten verir. Sır içermez.
const META = 'lo-ozel-meta';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const scope = () => new URL(self.registration.scope);
async function cur() { const m = await caches.open(META), r = await m.match(new URL('surum', scope())); return r ? (await r.text()).trim() : null; }
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== scope().origin || !u.pathname.startsWith(scope().pathname)) return;
  if (/\/(surum\.txt|veri\.bin|anahtar\.json|sw\.js)$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const v = await cur(); if (!v) return fetch(r);
    if (r.mode === 'navigate') {   // yeni sürüm yayındaysa giriş sayfası açılır, o da yenisini çözer
      try { const n = await fetch(new URL('surum.txt', scope()), { cache: 'no-store' }); if (n.ok && (await n.text()).trim() !== v) return fetch(r); } catch (_) {}
    }
    const c = await caches.open('lo-ozel-' + v);
    const hit = await c.match(r, { ignoreSearch: true }) || (r.mode === 'navigate' && u.pathname.endsWith('/') ? await c.match(new URL('index.html', scope())) : null);
    return hit || fetch(r);
  })());
});
