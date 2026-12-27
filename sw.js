// Nest service worker: the app opens instantly from the phone, and updates itself in the background.
const CACHE = 'domo-v176';
const WAKE_CACHE = 'wake-model-1'; // the 17 MB wake-word model: kept across app versions
const WORLD_CACHE = 'world-1'; // the 3D Domo and his views: each file has its own unchanging name, so it is downloaded once and kept
const WORLD_FILES = ["three-1cf3b209.js","domo-make-5bdda191.js","domo-shape-da7b8990.js","domo-skin-fc7bf85a.js","domo-fedea9f0.js","domo-pace-fedea9f0.js","domo-arms-fedea9f0.js","domo-place-fedea9f0.js","domo-light-fedea9f0.js","domo-snow-fedea9f0.js","domo-food-fedea9f0.js","domo-snack-fedea9f0.js","domo-wear-fedea9f0.js","domo-work-fedea9f0.js","domo-sky-fedea9f0.js","domo-cat-fedea9f0.js","domo-pal-fedea9f0.js","domo-kitty-fedea9f0.js","domo-forms-fedea9f0.js","domo-soft-fedea9f0.js","domo-beasts-fedea9f0.js","domo-guests-fedea9f0.js","domo-fridge-fedea9f0.js","domo-sound-fedea9f0.js","domo-play-fedea9f0.js","domo-hobby-fedea9f0.js","domo-finds-fedea9f0.js","domo-grow-fedea9f0.js","domo-tree-fedea9f0.js","domo-letters-fedea9f0.js","domo-talk-fedea9f0.js","domo-out-fedea9f0.js","domo-cart-fedea9f0.js","domo-road-fedea9f0.js","domo-yule-fedea9f0.js","domo-gift-fedea9f0.js","domo-eve-fedea9f0.js","domo-card-fedea9f0.js","domo-paper-fedea9f0.js","domo-cook-fedea9f0.js","kitchen-fedea9f0.js","domo-hug-fedea9f0.js","hug-fedea9f0.js","domo-hide-fedea9f0.js","hide-fedea9f0.js","domo-cake-fedea9f0.js","cake-fedea9f0.js","domo-fresh-fedea9f0.js","larder-fedea9f0.js","domo-jar-fedea9f0.js","dress-fedea9f0.js","card-fedea9f0.js","gifts-fedea9f0.js","cart-fedea9f0.js","tongue-fedea9f0.js","aloud-fedea9f0.js","talk-fedea9f0.js","finds-fedea9f0.js","grow-fedea9f0.js","guests-fedea9f0.js","letters-fedea9f0.js","tree-fedea9f0.js","today-fedea9f0.js","cooler-fedea9f0.js","week-fedea9f0.js","paper-fedea9f0.js","scene-fedea9f0.js"]; // written by tools/build-world.mjs
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'domo.png', 'nest.png', 'domo-face.webp',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'skylab-logo.png', 'onest-latin.woff2', 'onest-cyrillic.woff2', 'caveat-latin.woff2', 'caveat-cyrillic.woff2', 'wake-local.js', 'wake-microphone.js', 'wake-detector.js', 'voice-start.wav', 'voice-end.wav', 'voice-wake.wav', 'qr.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.indexOf('domo-') === 0).map(k => caches.delete(k)))).then(tidyWorld).then(() => self.clients.claim()).then(()=>tell('nest-updated')));
});

// Scripts of an older Domo go; his pictures stay.
async function tidyWorld() {
  const c = await caches.open(WORLD_CACHE);
  for (const r of await c.keys()) { const f = new URL(r.url).pathname.split('/world/')[1] || ''; if (/^[\w-]+-[0-9a-f]{8}\.js$/.test(f) && !WORLD_FILES.includes(f)) await c.delete(r); }
}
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

  if (/\/(card|app)\.html$/.test(u.pathname)) return; // small pages of their own: the finished New Year card, and how to install the app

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

  if (/\/(wake|world)\//.test(u.pathname)) {
    e.respondWith(caches.open(u.pathname.includes('/wake/') ? WAKE_CACHE : WORLD_CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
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
