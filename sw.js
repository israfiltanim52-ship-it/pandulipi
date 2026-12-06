const CACHE = 'pandulipi-v5';
const FILES = ['./', './index.html', './manifest.json', './assets/icon.svg', './assets/developer.jpg',
  './assets/covers/rain.svg', './assets/covers/book.svg', './assets/covers/tea.svg',
  './assets/covers/village.svg', './assets/covers/sky.svg', './assets/covers/river.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

// শুধু নিজের সাইটের ফাইল ক্যাশ হবে। Firebase-এর অনুরোধ সবসময় নেটওয়ার্ক থেকে যাবে।
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
