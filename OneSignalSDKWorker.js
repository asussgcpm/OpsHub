importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
/* OpsHub: keep this site's own files (page, icons, manifest) so OpsHub opens even with a weak or no connection. */
var OPSHUB_STATIC = 'opshub-static';
/* 2026-12-25 speed: product and promotion pictures (Drive thumbnails) are kept on the device too — shown at once from the
   saved copy, refreshed in the background. At most IMG_MAX pictures; the oldest go first. */
var OPSHUB_IMG = 'opshub-img', IMG_MAX = 80;
function opsIsImg(r, u) {
  return r.method === 'GET' && r.destination === 'image' &&
    ((/(^|\.)drive\.google\.com$/.test(u.hostname) && /\/thumbnail/.test(u.pathname)) || /(^|\.)googleusercontent\.com$/.test(u.hostname));
}
function opsImgTrim(c) { c.keys().then(function (ks) { for (var i = 0; i < ks.length - IMG_MAX; i++) c.delete(ks[i]); }); }
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (opsIsImg(r, u)) {
    e.respondWith(caches.open(OPSHUB_IMG).then(function (c) {
      return c.match(r).then(function (hit) {
        var net = fetch(r).then(function (res) {
          if (res && (res.ok || res.type === 'opaque')) { c.put(r, res.clone()).then(function () { opsImgTrim(c); }); }
          return res;
        }).catch(function () { return hit || new Response('', { status: 504 }); });
        if (hit) { e.waitUntil(net.then(function () {}, function () {})); return hit; }
        return net;
      });
    }));
    return;
  }
  if (r.method !== 'GET' || u.origin !== self.location.origin || /OneSignal/i.test(u.pathname)) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var c = res.clone(); caches.open(OPSHUB_STATIC).then(function (k) { k.put(r.mode === 'navigate' ? './' : r, c); }); }
    return res;
  }).catch(function () {
    return caches.open(OPSHUB_STATIC).then(function (k) { return k.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true }); })
      .then(function (hit) { return hit || new Response('Offline', { status: 503 }); });
  }));
});
