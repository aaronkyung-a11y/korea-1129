/* 1129일 — 서비스 워커. 게임 파일을 전부 받아 두어 인터넷이 없어도 열린다.
   MAN 은 build_pwa.py 가 채운다(경로: 내용의 지문). 지문이 바뀐 파일만 새로 받는다. */
var VER = '0.4.0', MAN = {"index.html": "cbc0c7e484", "manifest.webmanifest": "002de3d327", "lib/three.min.js": "ccabb6c3b0", "assets/a4/body.webp": "9bc53eca45", "assets/a4/bodyn.jpg": "4b1b901396", "assets/a4/flora.webp": "c4b37c6a48", "assets/a4/fx.webp": "fd828cbacc", "assets/a4/g_ash.webp": "76db6c394f", "assets/a4/g_asp.webp": "c9a243e882", "assets/a4/g_cob.webp": "e9b0c3f155", "assets/a4/g_drt.webp": "4c5c40ab39", "assets/a4/g_grs.webp": "25b55dec28", "assets/a4/g_mud.webp": "c099cf5463", "assets/a4/g_rub.webp": "11e18ab165", "assets/a4/g_snd.webp": "07ed4cb9e9", "assets/a4/g_snw.webp": "ef50afed1d", "assets/a4/g_wal.webp": "4821424009", "assets/a4/hand.webp": "d17aa08cb9", "assets/a4/handn.jpg": "b1967d8d23", "assets/a4/n_ash.webp": "475fb56d91", "assets/a4/n_asp.webp": "dd0991d2a0", "assets/a4/n_cob.webp": "373c8dde1a", "assets/a4/n_drt.webp": "6b10b43c4e", "assets/a4/n_grs.webp": "5eb1a7e423", "assets/a4/n_mud.webp": "09179241d1", "assets/a4/n_rub.webp": "bbe2a6bc56", "assets/a4/n_snd.webp": "bded1455cc", "assets/a4/n_snw.webp": "f7a8805cde", "assets/a4/n_wal.webp": "d56369493b", "assets/a4/people.bin": "b434d665e2", "assets/a4/people.json": "e16379d711", "assets/a4/s_belf.webp": "73498c69f1", "assets/a4/s_indu.webp": "6542ed0730", "assets/a4/s_kl06.webp": "cf195cb243", "assets/a4/s_kloo.webp": "7619631d9b", "assets/a4/s_over.webp": "fddf46e86f", "assets/a4/scan.bin": "ca612ab515", "assets/a4/scan.json": "45f704d8ea", "assets/a4/scan.webp": "cd82736c31", "assets/a4/scann.webp": "5459a189f3", "assets/a4/vcloth.webp": "ee391d7190", "assets/a4/vclothn.jpg": "d05bdddf8f", "assets/a4/vmetn.jpg": "e2ce22d912", "assets/a4/vwood.webp": "322924f987", "assets/a4/vwoodn.jpg": "dca060cf79", "assets/a4/wcol.webp": "68121733b0", "assets/a4/wnrm.jpg": "7071feb39b", "fonts/pen.woff2": "12a276393c", "fonts/plex400.woff2": "41be5647fe", "fonts/plex500.woff2": "7078cce8f3", "fonts/plex700.woff2": "41ab3f6e2a", "fonts/song.woff2": "7432ea653c", "icons/icon-180.png": "11fb33d67b", "icons/icon-192.png": "dc50b2cb7c", "icons/icon-512.png": "3f1d080f33"}, NAME = 'korea-1129';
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
