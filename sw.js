/* ============================================================================
   Rephidim Prayer-mate — service worker
   ============================================================================

   It does one job: it lets the page put a real notification on the phone.

   Android Chrome refuses `new Notification()` from a page — only a service
   worker may show one. Without this file the app's test button (and a new
   prayer request arriving) stays silent on a phone, even with permission
   granted.

   Upload this next to index.html, in the same folder:

       index.html
       sw.js          <-- this file

   Nothing else changes. The page registers it on load by itself, and the
   app's build check unregisters it once after an update, then it comes back
   on the next load.
   ========================================================================== */

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

/* tapping the notification brings the app to the front */
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(self.registration.scope);
    })
  );
});

/* no fetch handler on purpose: the app must always load from the network,
   otherwise a new build would be hidden behind a cached copy */
