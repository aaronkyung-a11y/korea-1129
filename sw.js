/* 1129일 — 서비스 워커. 게임 파일을 전부 받아 두어 인터넷이 없어도 열린다.
   MAN 은 build_pwa.py 가 채운다(경로: 내용의 지문). 지문이 바뀐 파일만 새로 받는다. */
var VER = '0.3', MAN = {"index.html": "eccd02672b", "manifest.webmanifest": "002de3d327", "lib/three.min.js": "ccabb6c3b0", "assets/a3/body.webp": "b50593b202", "assets/a3/bodyn.jpg": "79404461c9", "assets/a3/hand.webp": "d17aa08cb9", "assets/a3/handn.jpg": "b1967d8d23", "assets/a3/people.bin": "f4cec4cec2", "assets/a3/people.json": "092b5fc52c", "assets/a3/vcloth.webp": "ee391d7190", "assets/a3/vclothn.jpg": "d05bdddf8f", "assets/a3/vmetn.jpg": "e2ce22d912", "assets/a3/vwood.webp": "322924f987", "assets/a3/vwoodn.jpg": "dca060cf79", "assets/a3/wcol.webp": "68121733b0", "assets/a3/wnrm.jpg": "7071feb39b", "fonts/pen.woff2": "53769c5133", "fonts/plex400.woff2": "66f1b53afd", "fonts/plex500.woff2": "05ead5f4cd", "fonts/plex700.woff2": "e140186d77", "fonts/song.woff2": "b76bf9e01e", "icons/icon-180.png": "11fb33d67b", "icons/icon-192.png": "dc50b2cb7c", "icons/icon-512.png": "3f1d080f33"}, NAME = 'korea-1129';
var key = function (p) { return new URL(p, registration.scope).href + '?h=' + MAN[p]; };
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(NAME).then(function (c) {
    return Promise.all(Object.keys(MAN).map(function (p) { return c.match(key(p)).then(function (r) { return r || fetch(new URL(p, registration.scope).href, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(p + ' ' + r.status); return c.put(key(p), r); }); }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.open(NAME).then(function (c) { var ok = Object.keys(MAN).map(key); return c.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return ok.indexOf(k.url) < 0 ? c.delete(k) : 0; })); }); }).then(function () { return self.clients.claim(); }));
});
var kept = function (p) { return caches.open(NAME).then(function (c) { return c.match(key(p)); }); };
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), s = registration.scope; if (e.request.method !== 'GET' || u.href.indexOf(s) !== 0) return; var p = u.origin + u.pathname; p = p.slice(s.length);
  // 화면은 새 판을 먼저 찾고, 3초 안에 안 오면 받아 둔 것을 연다
  if (e.request.mode === 'navigate' && (p === '' || p === 'index.html')) {
    e.respondWith(new Promise(function (ok) { var done = 0, t = setTimeout(function () { kept('index.html').then(function (r) { if (r && !done) { done = 1; ok(r); } }); }, 3000); fetch(u.origin + u.pathname, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; clearTimeout(t); if (!done) { done = 1; ok(r); } }).catch(function () { clearTimeout(t); if (done) return; kept('index.html').then(function (r) { done = 1; ok(r || Response.error()); }); }); })); return;
  }
  if (MAN[p]) e.respondWith(kept(p).then(function (r) { return r || fetch(e.request); }));
});
