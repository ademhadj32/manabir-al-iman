/* Garde le site dans l'appareil pour l'ouvrir sans internet. Fichier généré : la liste suit chaque version.
   Les sons ne passent pas par ici (voir assets/js/core/offline.js). */
var SITE = 'manabir-site-97552bce', FONTS = 'manabir-polices', BOOK = 'manabir-mushaf';
var LIST = [
"index.html",
"pages/adhkar.html",
"pages/companions.html",
"pages/hadith.html",
"pages/hajj.html",
"pages/hifz.html",
"pages/media.html",
"pages/mushaf.html",
"pages/offline.html",
"pages/prayer.html",
"pages/prophets.html",
"pages/quran.html",
"pages/saved.html",
"pages/surah.html",
"assets/js/core/api.js?v=92bab6e6",
"assets/js/core/hadith-text.js?v=92bab6e6",
"assets/js/core/hifz.js?v=92bab6e6",
"assets/js/core/layout.js?v=92bab6e6",
"assets/js/core/offline.js?v=92bab6e6",
"assets/js/core/player.js?v=92bab6e6",
"assets/js/core/store.js?v=92bab6e6",
"assets/js/core/sun.js?v=92bab6e6",
"assets/js/core/video.js?v=92bab6e6",
"assets/js/core/voice.js?v=92bab6e6",
"assets/js/core/wird.js?v=92bab6e6",
"assets/js/data/adhkar-fr.js?v=92bab6e6",
"assets/js/data/cities.js?v=92bab6e6",
"assets/js/data/companions.js?v=92bab6e6",
"assets/js/data/hajj.js?v=92bab6e6",
"assets/js/data/hisn-index.js?v=92bab6e6",
"assets/js/data/pages-fr.js?v=92bab6e6",
"assets/js/data/people-fr.js?v=92bab6e6",
"assets/js/data/prophets.js?v=92bab6e6",
"assets/js/data/quiz.js?v=92bab6e6",
"assets/js/data/reciters.js?v=92bab6e6",
"assets/js/data/scenes.js?v=92bab6e6",
"assets/js/data/surahs.js?v=92bab6e6",
"assets/js/data/tafsir-fatiha.js?v=92bab6e6",
"assets/js/data/videos.js?v=92bab6e6",
"assets/js/pages/adhkar.js?v=92bab6e6",
"assets/js/pages/companions.js?v=92bab6e6",
"assets/js/pages/hadith.js?v=92bab6e6",
"assets/js/pages/hajj.js?v=92bab6e6",
"assets/js/pages/hifz.js?v=92bab6e6",
"assets/js/pages/home.js?v=92bab6e6",
"assets/js/pages/media.js?v=92bab6e6",
"assets/js/pages/mushaf.js?v=92bab6e6",
"assets/js/pages/offline.js?v=92bab6e6",
"assets/js/pages/prayer.js?v=92bab6e6",
"assets/js/pages/prophets.js?v=92bab6e6",
"assets/js/pages/quran.js?v=92bab6e6",
"assets/js/pages/saved.js?v=92bab6e6",
"assets/js/pages/surah.js?v=92bab6e6",
"assets/css/base.css?v=92bab6e6",
"assets/css/mushaf.css?v=92bab6e6",
"assets/css/pages.css?v=92bab6e6",
"assets/data/tailles.json",
"assets/data/temps-10.json",
"assets/data/temps-12.json",
"assets/data/temps-2.json",
"assets/data/temps-3.json",
"assets/data/temps-4.json",
"assets/data/temps-5.json",
"assets/data/temps-6.json",
"assets/data/temps-7.json",
"assets/data/temps-9.json",
"assets/data/temps-97.json",
"assets/data/voix-adhkar.json",
"assets/data/voix-hadiths.json",
"assets/images/hadith.png",
"assets/images/icon-180.png",
"assets/images/icon-192.png",
"assets/images/icon-512.png",
"assets/images/logo.png",
"assets/images/partage.png",
"assets/images/prophets-tree.png",
"assets/images/prophets.png",
"assets/images/sahaba.png",
"assets/images/mushaf.jpg",
"assets/images/zellige.jpg",
"assets/images/logo.svg",
"site.webmanifest"
];
var CSS = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Ruwudu:wght@400;500;600;700&display=swap';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SITE).then(function (c) {
    return c.addAll(LIST.map(function (u) { return new Request(u, { cache: 'no-cache' }); }));
  }).then(function () { return fonts().catch(function () { /* polices : au prochain passage */ }); }).then(function () { return self.skipWaiting(); }));
});
function fonts() {
  return caches.open(FONTS).then(function (c) {
    return c.match(CSS).then(function (h) {
      if (h) return;
      return fetch(CSS).then(function (r) {
        if (!r.ok) throw new Error('polices');
        return r.clone().text().then(function (t) {
          /* arabe et latin seulement */
          var L = t.split('/*').filter(function (b) { return /^ (arabic|latin) /.test(b); }).map(function (b) { return (b.match(/https:[^)]+/) || [])[0]; }).filter(function (u, i, A) { return u && A.indexOf(u) === i; });
          return c.addAll(L).then(function () { return c.put(CSS, r); });
        });
      });
    });
  });
}
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (K) {
    return Promise.all(K.filter(function (k) { return k.indexOf('manabir-site-') === 0 && k !== SITE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Internet d'abord ; sans réponse en 4 s, la copie gardée */
function fresh(req, key) {
  return caches.open(SITE).then(function (c) {
    return c.match(key).then(function (kept) {
      var net = fetch(req).then(function (r) { if (r.ok && r.type === 'basic') c.put(key, r.clone()); return r; });
      if (!kept) return net;
      return new Promise(function (res) {
        var t = setTimeout(function () { res(kept); }, 4000);
        net.then(function (r) { clearTimeout(t); res(r.ok ? r : kept); }, function () { clearTimeout(t); res(kept); });
      });
    });
  });
}
function kept(req, store, any) {
  return caches.open(store).then(function (c) {
    return c.match(req, { ignoreVary: true }).then(function (h) {
      return h || fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; }).catch(function (e) {
        return (any ? c.match(req, { ignoreSearch: true }) : Promise.resolve()).then(function (x) { if (x) return x; throw e; });
      });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url), base = new URL(self.registration.scope);
  if (r.method !== 'GET' || r.headers.has('range')) return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return e.respondWith(kept(r.mode === 'no-cors' ? r.url : r, FONTS));
  if (u.hostname === 'verses.quran.foundation') return e.respondWith(kept(r, BOOK));
  if (u.origin !== base.origin || u.pathname.indexOf(base.pathname) !== 0 || /\/assets\/(video|audio)\//.test(u.pathname)) return;
  if (r.mode === 'navigate') return e.respondWith(fresh(r, u.origin + (/\/$/.test(u.pathname) ? u.pathname + 'index.html' : u.pathname)));
  if (/\.(js|css)$/.test(u.pathname)) { if (u.pathname !== base.pathname + 'sw.js') e.respondWith(kept(r, SITE, true)); return; }
  if (/\.json$/.test(u.pathname)) return e.respondWith(fresh(r, u.origin + u.pathname));
  if (/\.(png|jpg|svg|webmanifest)$/.test(u.pathname)) e.respondWith(kept(r, SITE, true));
});
