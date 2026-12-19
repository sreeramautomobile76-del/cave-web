// CAVE push service worker (iPhone PWA). Flutter ke cache service
// worker se alag hai; ye sirf push notification dikhata hai.
self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {}
  var title = data.title || 'New order in CAVE';
  var options = {
    body: data.body || 'Open CAVE to see the new order.',
    icon: 'icons/Icon-192.png',
    badge: 'icons/Icon-192.png',
    tag: 'cave-order-' + (data.orderId || 'new'),
    data: { orderId: data.orderId || '', url: data.url || './' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) return list[i].focus();
      }
      if (clients.openWindow) return clients.openWindow(target);
    })
  );
});
