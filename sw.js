// Nest service worker: the app opens instantly from the phone, and updates itself in the background.
const CACHE = 'domo-v143';
const WAKE_CACHE = 'wake-model-1'; // the 17 MB wake-word model: kept across app versions
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'domo.png', 'nest.png', 'domo-poster.jpg',
  'domo-192.mp4', 'domo-192.webm', 'domo-360.mp4', 'domo-360.webm', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'skylab-logo.png', 'nunito-latin.woff2', 'nunito-cyrillic.woff2', 'wake-local.js', 'wake-microphone.js', 'wake-detector.js', 'voice-start.wav', 'voice-end.wav', 'voice-wake.wav', 'qr.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.indexOf('domo-') === 0).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(()=>tell('nest-updated')));
});

async function tell(msg) {
  (await self.clients.matchAll({ includeUncontrolled: true })).forEach(c => c.postMessage(msg));
}

// Ask only for the version number (a few KB, past GitHub's 10-minute cache). true: this phone has the newest page.
// Anything unclear answers undefined, and the whole page is compared as before.
async function sameVersion(saved) {
  try {
    const r = await fetch(new URL('android/manifest.json?fresh=' + Date.now(), self.registration.scope), { cache: 'no-store' });
    const live = r.ok && (await r.json()).version, mine = (await saved.text()).match(/const APP_VERSION = 'app ([^']+)'/)?.[1];
    return live && mine ? live === mine : undefined;
  } catch (e) { return undefined; }
}

// fetch the newest page past GitHub's 10-minute cache; tell the app when it changed
async function checkFresh(cache, saved) {
  cache = cache || await caches.open(CACHE); if (saved === undefined) saved = await cache.match('index.html');
  if (saved) {
    saved = saved.clone(); // copied before the page starts reading it: a response can only be copied while it is unread
    const same = await sameVersion(saved.clone());
    if (same) return null;
    if (same === false) { await self.registration.update().catch(()=>{}); return null; }
  }
  try {
    const r = await fetch(new URL('index.html?fresh=' + Date.now(), self.registration.scope), { cache: 'no-store' });
    if (!r.ok) return r;
    const text = await r.clone().text(), old = saved ? await saved.clone().text() : '';
    if (!text.includes("const APP_VERSION = 'app ")) return null;
    if (old && old !== text) { await self.registration.update().catch(()=>{}); return r; }
    await cache.put('index.html', r.clone());

    return r;
  } catch (e) { return null; }
}
self.addEventListener('message', e => {
  if(e.data === 'domo-version' && e.ports[0]) e.waitUntil(caches.open(CACHE).then(c=>c.match('index.html')).then(r=>r?.text()).then(html=>e.ports[0].postMessage(html?.match(/const APP_VERSION = '([^']+)'/)?.[1] || '')));
  if(e.data === 'check') e.waitUntil(self.registration.update().catch(()=>{}));
}); // the app asks when you come back to it

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { // the Nunito font: keep it on the phone
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r; })));
    return;
  }
  if (u.origin !== location.origin) return; // data comes straight from the server

  if (e.request.mode === 'navigate') {
    // The page: show the saved copy right away, fetch the newest one in the background for next time.
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const saved = await cache.match('index.html');
      // a unique address skips GitHub's 10-minute cache, so a new version shows up right after it's published
      const fresh = checkFresh(cache, saved);
      if (saved) { e.waitUntil(fresh); return saved; }
      return (await fresh) || new Response('Offline', { status: 503 });
    })());
    return;
  }

  if (u.pathname.includes('/wake/')) {
    e.respondWith(caches.open(WAKE_CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }))));
    return;
  }

  // Pictures, video, icons: from the phone if we have them, otherwise download and keep.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  })));
});


self.addEventListener('push', event => {
  let message = {};
  try { message = event.data?.json() || {}; } catch (_) {}
  event.waitUntil(self.registration.showNotification('DOMO', {
    body: typeof message.body === 'string' ? message.body : 'You have a new alert.',
    icon: new URL('icon-192.png', self.registration.scope).href,
    tag: typeof message.tag === 'string' ? message.tag : undefined
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find(client => client.url.startsWith(self.registration.scope));
    if (existing) return existing.focus();
    return self.clients.openWindow(self.registration.scope);
  })());
});
