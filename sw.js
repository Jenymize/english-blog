// Offline: network first (4 s), then cache.
const C = 'jeny-03bad2f5', PRE = ['./', 'index.html', 'ru.html', 'ny.html', 'photo.html', 'zavtra.html', 'citaty.html', 'progulka.html', 'icon.png', 'manifest.json'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(PRE.map(u => c.add(u).catch(() => {}))))) });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k.startsWith('jeny-')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(new Promise(res => {
    let done = false; const fall = () => caches.match(r, {ignoreSearch: true}).then(m => { if (!done && m) { done = true; res(m) } return m });
    const t = setTimeout(fall, 4000);
    fetch(r).then(resp => { clearTimeout(t); if (resp.ok) { const cp = resp.clone(); caches.open(C).then(c => c.put(r, cp)) } if (!done) { done = true; res(resp) } })
      .catch(() => { clearTimeout(t); fall().then(m => { if (!done) { done = true; res(m || Response.error()) } }) });
  }));
});
