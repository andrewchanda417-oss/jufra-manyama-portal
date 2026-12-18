/* JUFRA Manyama Web Push service worker */
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = { body: event.data?.text() || 'You have a new portal notification.' }; }
  const title = data.title || 'JUFRA Manyama';
  const options = {
    body: data.body || 'You have a new portal notification.',
    icon: '/images/tau-logo.webp',
    badge: '/images/tau-logo.webp',
    tag: data.notificationId || 'jufra-notification',
    renotify: true,
    data: { url: data.url || '/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const clientsList = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientsList) {
      if (new URL(client.url).origin === self.location.origin) {
        await client.focus();
        if ('navigate' in client && client.url !== target) await client.navigate(target);
        return;
      }
    }
    await clients.openWindow(target);
  })());
});
