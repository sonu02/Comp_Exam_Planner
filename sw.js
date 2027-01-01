const CACHE_NAME = 'reet-planner-v68-cycle-start-min';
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

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SHOW_TODAY_TARGET_DRAWER') {
    const payload = e.data.payload || {};
    e.waitUntil(
      self.registration.showNotification(payload.title || "Today's Target • REET Planner", {
        body: payload.body || 'Aaj ke topics complete karein.',
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: 'reet-daily-target',
        renotify: true,
        requireInteraction: true,
        vibrate: [250, 120, 250],
        data: { url: './index.html', dateStr: payload.dateStr || '' },
        actions: [
          { action: 'open-app', title: 'Open Target' },
          { action: 'dismiss', title: 'Baad Mein' }
        ]
      })
    );
  }
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  if (e.action === 'dismiss') return;
  const targetUrl = (e.notification.data && e.notification.data.url) || './index.html';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({ type: 'OPEN_TODAY_TARGET' });
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'daily-target-reminder') {
    const line = MOTIVATION_LINES[new Date().getDate() % MOTIVATION_LINES.length];
    e.waitUntil(
      self.registration.showNotification("Today's Target • REET Planner", {
        body: `App open karke aaj ke topics check karein.\n💡 ${line}`,
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: 'reet-daily-target',
        renotify: true,
        requireInteraction: true
      })
    );
  }
});
