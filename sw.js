// Nest service worker: the app opens instantly from the phone, and updates itself in the background.
const CACHE = 'domo-v171';
const WAKE_CACHE = 'wake-model-1'; // the 17 MB wake-word model: kept across app versions
const WORLD_CACHE = 'world-1'; // the 3D Domo and his views: each file has its own unchanging name, so it is downloaded once and kept
const WORLD_FILES = ["three-1cf3b209.js","domo-make-5bdda191.js","domo-shape-da7b8990.js","domo-skin-fc7bf85a.js","domo-c3ca450f.js","domo-pace-c3ca450f.js","domo-arms-c3ca450f.js","domo-place-c3ca450f.js","domo-light-c3ca450f.js","domo-snow-c3ca450f.js","domo-food-c3ca450f.js","domo-snack-c3ca450f.js","domo-wear-c3ca450f.js","domo-work-c3ca450f.js","domo-sky-c3ca450f.js","domo-cat-c3ca450f.js","domo-pal-c3ca450f.js","domo-kitty-c3ca450f.js","domo-forms-c3ca450f.js","domo-soft-c3ca450f.js","domo-beasts-c3ca450f.js","domo-guests-c3ca450f.js","domo-fridge-c3ca450f.js","domo-sound-c3ca450f.js","domo-play-c3ca450f.js","domo-hobby-c3ca450f.js","domo-finds-c3ca450f.js","domo-grow-c3ca450f.js","domo-tree-c3ca450f.js","domo-letters-c3ca450f.js","domo-talk-c3ca450f.js","domo-out-c3ca450f.js","domo-cart-c3ca450f.js","domo-road-c3ca450f.js","domo-yule-c3ca450f.js","domo-gift-c3ca450f.js","domo-eve-c3ca450f.js","domo-card-c3ca450f.js","domo-paper-c3ca450f.js","domo-cook-c3ca450f.js","kitchen-c3ca450f.js","domo-hug-c3ca450f.js","hug-c3ca450f.js","domo-hide-c3ca450f.js","hide-c3ca450f.js","domo-cake-c3ca450f.js","cake-c3ca450f.js","domo-fresh-c3ca450f.js","larder-c3ca450f.js","domo-jar-c3ca450f.js","dress-c3ca450f.js","card-c3ca450f.js","gifts-c3ca450f.js","cart-c3ca450f.js","tongue-c3ca450f.js","aloud-c3ca450f.js","talk-c3ca450f.js","finds-c3ca450f.js","grow-c3ca450f.js","guests-c3ca450f.js","letters-c3ca450f.js","tree-c3ca450f.js","today-c3ca450f.js","cooler-c3ca450f.js","week-c3ca450f.js","paper-c3ca450f.js","scene-c3ca450f.js"]; // written by tools/build-world.mjs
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
