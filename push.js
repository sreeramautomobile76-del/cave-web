// CAVE iPhone PWA web-push registration.
// Dart side (lib/push_platform_web.dart) window.cavePushSubscribe() call
// karta hai. Permission user ke tap se maangna chahiye (Settings toggle).
(function () {
  function urlBase64ToUint8Array(base64String) {
    var padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(base64);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  window.cavePushSubscribe = async function (vapidPublicKey) {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) ||
          !('Notification' in window)) {
        return null; // purana iOS / Home Screen app nahi hai
      }
      var permission = await Notification.requestPermission();
      if (permission !== 'granted') return null;
      // Flutter ke apne service worker se takraav na ho, isliye alag
      // chhota scope. Push event isi registration ko milta hai.
      var registration = await navigator.serviceWorker.register(
        'cave-push-sw.js',
        { scope: 'push-scope/' }
      );
      await navigator.serviceWorker.ready;
      var existing = await registration.pushManager.getSubscription();
      var subscription = existing || await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
      return JSON.stringify(subscription.toJSON());
    } catch (e) {
      return null;
    }
  };
})();
