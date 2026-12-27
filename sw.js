/* 1129일 — 서비스 워커. 게임 파일을 전부 받아 두어 인터넷이 없어도 열린다.
   MAN 은 build_pwa.py 가 채운다(경로: 내용의 지문). 지문이 바뀐 파일만 새로 받는다. */
var VER = '0.5.0', MAN = {"index.html": "8b001d710f", "manifest.webmanifest": "002de3d327", "lib/three.min.js": "ccabb6c3b0", "assets/a5/ao.bin": "11e8334d7a", "assets/a5/ao.json": "49d91d695c", "assets/a5/body.webp": "725a5e4a1a", "assets/a5/bodyn.jpg": "35b40adeec", "assets/a5/flora.webp": "c4b37c6a48", "assets/a5/fx.webp": "fd828cbacc", "assets/a5/g_ash.webp": "76db6c394f", "assets/a5/g_asp.webp": "c9a243e882", "assets/a5/g_cob.webp": "e9b0c3f155", "assets/a5/g_drt.webp": "4c5c40ab39", "assets/a5/g_grs.webp": "25b55dec28", "assets/a5/g_mud.webp": "c099cf5463", "assets/a5/g_rub.webp": "11e18ab165", "assets/a5/g_snd.webp": "07ed4cb9e9", "assets/a5/g_snw.webp": "ef50afed1d", "assets/a5/g_wal.webp": "4821424009", "assets/a5/hand.webp": "d17aa08cb9", "assets/a5/handn.jpg": "b1967d8d23", "assets/a5/n_ash.webp": "475fb56d91", "assets/a5/n_asp.webp": "dd0991d2a0", "assets/a5/n_cob.webp": "373c8dde1a", "assets/a5/n_drt.webp": "6b10b43c4e", "assets/a5/n_grs.webp": "5eb1a7e423", "assets/a5/n_mud.webp": "09179241d1", "assets/a5/n_rub.webp": "bbe2a6bc56", "assets/a5/n_snd.webp": "bded1455cc", "assets/a5/n_snw.webp": "f7a8805cde", "assets/a5/n_wal.webp": "d56369493b", "assets/a5/people.bin": "f4567ab158", "assets/a5/people.json": "9d26b1db32", "assets/a5/s_belf.webp": "73498c69f1", "assets/a5/s_indu.webp": "6542ed0730", "assets/a5/s_kl06.webp": "cf195cb243", "assets/a5/s_kloo.webp": "7619631d9b", "assets/a5/s_over.webp": "fddf46e86f", "assets/a5/scan.bin": "ca612ab515", "assets/a5/scan.json": "45f704d8ea", "assets/a5/scan.webp": "cd82736c31", "assets/a5/scann.webp": "5459a189f3", "assets/a5/vcloth.webp": "ee391d7190", "assets/a5/vclothn.jpg": "d05bdddf8f", "assets/a5/vmetn.jpg": "e2ce22d912", "assets/a5/vwood.webp": "322924f987", "assets/a5/vwoodn.jpg": "dca060cf79", "assets/a5/wcol.webp": "68121733b0", "assets/a5/wnrm.jpg": "7071feb39b", "fonts/pen.woff2": "ce1996af31", "fonts/plex400.woff2": "bd61722daa", "fonts/plex500.woff2": "964e837049", "fonts/plex700.woff2": "cf0050b6c2", "fonts/song.woff2": "a871be6111", "icons/icon-180.png": "11fb33d67b", "icons/icon-192.png": "dc50b2cb7c", "icons/icon-512.png": "3f1d080f33"}, NAME = 'korea-1129';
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
