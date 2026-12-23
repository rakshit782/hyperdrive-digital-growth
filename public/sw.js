// The site no longer uses a service worker. This removes the one older visits may have installed,
// together with its cached pages. Keep this file: browsers with the old one check here for updates.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.map((name) => caches.delete(name))))
      .then(() => self.registration.unregister())
  );
});
