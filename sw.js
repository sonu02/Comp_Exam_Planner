const CACHE_NAME = 'reet-planner-v51-pwa';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

const MOTIVATION_LINES = [
  "Roz ki chhoti mehnat hi aapko 3rd Grade Teacher banayegi!",
  "Aaj ka target complete karo — selection pakka hoga.",
  "Consistency hi asli jeet hai. Aaj ka din waste mat hone do.",
  "Har ek topic aapko apni manzil ke aur kareeb le ja raha hai.",
  "Thakan aaye to yaad karo kyun shuru kiya tha. Aaj ka target zaroor pura karo!"
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('script.google.com') || e.request.url.includes('script.googleusercontent.com')) {
    return;
  }
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('./index.html');
    })
  );
});

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'daily-target-reminder') {
    const line = MOTIVATION_LINES[new Date().getDate() % MOTIVATION_LINES.length];
    e.waitUntil(
      self.registration.showNotification('Aaj ka REET Target Ready Hai!', {
        body: `App open karke aaj ke topics check karein.\n💡 ${line}`,
        tag: 'reet-daily-target',
        renotify: true
      })
    );
  }
});
