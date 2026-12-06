importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
/* OpsHub: keep this site's own files (page, icons, manifest) so OpsHub opens even with a weak or no connection. */
var OPSHUB_STATIC = 'opshub-static';
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || /OneSignal/i.test(u.pathname)) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var c = res.clone(); caches.open(OPSHUB_STATIC).then(function (k) { k.put(r.mode === 'navigate' ? './' : r, c); }); }
    return res;
  }).catch(function () {
    return caches.open(OPSHUB_STATIC).then(function (k) { return k.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true }); })
      .then(function (hit) { return hit || new Response('Offline', { status: 503 }); });
  }));
});
