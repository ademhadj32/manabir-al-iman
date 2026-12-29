/* Page « Sans internet » : installer le site et choisir ce qu'on garde dans l'appareil */
(function () {
  var F = M.off, sizes = null, rid = M.reciter().id, root = M.$('#off');
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);

  /* Exécute f sur chaque élément, n à la fois, avec quelques reprises */
  function all(L, n, f, p, sig) {
    var i = 0, done = 0;
    function one(x, k) { return f(x).catch(function (e) { if (sig.aborted || e.name === 'QuotaExceededError' || k > 3) throw e; return new Promise(function (r) { setTimeout(r, 1500 * k); }).then(function () { return one(x, k + 1); }); }); }
    function lane() { if (sig.aborted) throw new DOMException('arrêt', 'AbortError'); if (i >= L.length) return; return one(L[i++], 1).then(function () { p(++done / L.length); return lane(); }); }
    return Promise.all(Array.from({ length: n }, function () { return Promise.resolve().then(lane); }));
  }
  var PACKS = [
    { k: 'textes', name: M.t('نصوص الموقع', 'Tous les textes'), about: M.t('السور كلها مع التفسير والترجمة، والأذكار والأحاديث.', 'Toutes les sourates avec tafsir et traduction, les adhkar et les hadiths.'), bytes: 7e6, run: function (p, sig) {
      var L = M.surahs.map(function (s) { return function () { return M.api.surah(s.n); }; });
      M.hisnIndex.forEach(function (h) { var id = h[0] === 'morning' || h[0] === 'evening' ? 27 : h[0]; L.push(function () { return M.api.hisn(id); }); });
      ['nawawi', 'qudsi'].forEach(function (b) { ['ara', 'fra'].forEach(function (l) { L.push(function () { return M.api.hadiths(b, l); }); }); });
      L.push(function () { return M.api.fullText(); });
      return all(L, 3, function (f) { return f(); }, p, sig);
    } },
    { k: 'voix', name: M.t('أصوات الأذكار والأحاديث', 'Sons des adhkar et hadiths'), about: M.t('267 تسجيلًا للأذكار و42 للأربعين النووية.', '267 enregistrements d\'adhkar et 42 de Nawawi.'), bytes: 152.4e6, run: function (p, sig) {
      return Promise.all([M.api.marks('dhikr'), M.api.marks('hadith')]).then(function (m) {
        var L = Object.keys(m[0]).map(function (n) { return ['dhikr', n]; }).concat(Object.keys(m[1]).map(function (n) { return ['hadith', n]; }));
        return all(L, 3, function (x) { var k = 'v-' + x[0] + '-' + x[1]; return F.hasVoice(k).then(function (h) { return h || F.voice(k, M.voice.url(x[0], x[1]), sig); }); }, p, sig);
      });
    }, drop: function () { return F.dropVoices(); } },
    { k: 'livre', name: M.t('المصحف كتابًا', 'Le mushaf en livre'), about: M.t('صفحات مصحف المدينة الـ604.', 'Les 604 pages du mushaf de Médine.'), bytes: 1e8, run: function (p, sig) {
      return caches.open('manabir-mushaf').then(function (c) {
        return all(Array.from({ length: 604 }, function (_, i) { return i + 1; }), 4, function (n) {
          var u = M.api.fontUrl(n);
          return Promise.all([M.api.page(n), c.match(u).then(function (h) { return h || fetch(u, { signal: sig }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return c.put(u, r); }); })]);
        }, p, sig);
      });
    }, drop: function () { return caches.delete('manabir-mushaf').then(function () { F.note(function (i) { delete i.livre; }); }); } }
  ];
  function task(P) { return { k: P.k, name: P.name, bytes: P.bytes, run: function (p, sig) { return P.run(p, sig).then(function () { F.note(function (i) { i[P.k] = true; }); }); } }; }

  root.innerHTML = '<section class="block of-in" id="of-in"></section>' +
    '<section class="block"><div class="block-h"><h2>' + M.t('ما تحتاجه في كل مكان', 'L\'essentiel') + '</h2></div><p class="ref" id="of-use"></p><ul class="hz-list" id="of-packs"></ul></section>' +
    '<section class="block"><div class="block-h"><h2>' + M.t('تلاوات السور', 'Récitations des sourates') + '</h2></div>' +
    '<div class="tools"><label class="pick"><span>' + M.t('القارئ', 'Récitateur') + '</span><select id="of-rec">' + M.reciterOptions() + '</select></label><button class="btn" data-g="amma"></button><button class="btn" data-g="all"></button></div>' +
    '<ul class="of-s" id="of-s"></ul></section>' +
    '<div class="hz-act of-now" id="of-now" role="status" hidden></div>';

  function button(k, bytes, have, name) {
    var st = F.state(), on = st.now && st.now.k === k;
    if (on || st.wait.indexOf(k) > -1) return '<button class="btn" data-x="' + k + '" aria-label="' + M.t('إلغاء ', 'Annuler ') + name + '">' + (on ? '<b class="of-p">' + Math.floor(st.now.p * 100) + '%</b>' : M.t('في الانتظار', 'En attente')) + M.icon('close') + '</button>';
    if (have) return '<button class="btn of-ok" data-d="' + k + '" aria-label="' + M.t('حذف ', 'Supprimer ') + name + '">' + M.icon('check') + '<span>' + M.t('محمّلة', 'Prêt') + '</span></button>';
    return '<button class="btn" data-a="' + k + '" aria-label="' + M.t('تنزيل ', 'Télécharger ') + name + '">' + M.t('تنزيل', 'Télécharger') + '</button>';
  }
  function draw() {
    var i = F.index();
    M.$('#of-packs').innerHTML = PACKS.map(function (P) { return '<li><span><b>' + P.name + '</b>' + P.about + ' ' + M.t('نحو ', 'Environ ') + F.mb(P.bytes) + '</span>' + button(P.k, P.bytes, i[P.k], P.name) + '</li>'; }).join('');
    if (!sizes) return;
    var Z = sizes[rid], amma = 0, tot = 0, na = 0, nt = 0;
    M.$('#of-s').innerHTML = M.surahs.map(function (S) {
      var h = i.son[rid + ':' + S.n], b = h || Z[S.n - 1] * 1e5;
      if (!h) { tot += b; nt++; if (S.n > 77) { amma += b; na++; } }
      return '<li><span><b>' + S.n + '. ' + S.name + '</b>' + F.mb(b) + '</span>' + button(rid + ':' + S.n, b, h, S.name) + '</li>';
    }).join('');
    [['amma', na, amma, M.t('جزء عمّ', 'Juz Amma')], ['all', nt, tot, M.t('القرآن كله', 'Tout le Coran')]].forEach(function (g) {
      var e = M.$('[data-g=' + g[0] + ']'); e.disabled = !g[1]; e.innerHTML = g[1] ? M.t('تنزيل ', 'Télécharger : ') + g[3] + ' (' + F.mb(g[2]) + ')' : M.icon('check') + '<span>' + g[3] + '</span>';
    });
  }
  function usage() {
    if (!navigator.storage || !navigator.storage.estimate) return;
    navigator.storage.estimate().then(function (e) { M.$('#of-use').textContent = M.t('المستخدم في جهازك: ', 'Utilisé dans votre appareil : ') + F.mb(e.usage || 0); });
  }
  function install() {
    var h, p, b = '';
    if (F.installed) { h = M.t('الموقع مثبّت على جهازك', 'Le site est installé'); p = M.t('افتحه من أيقونته حتى دون إنترنت.', 'Ouvrez-le depuis son icône, même sans internet.'); }
    else {
      h = M.t('ثبّت الموقع كتطبيق', 'Installer le site comme une application');
      p = F.prompt ? M.t('تظهر أيقونته على شاشتك، ويفتح دون إنترنت.', 'Son icône apparaît sur votre écran, et il s\'ouvre sans internet.') :
        ios ? M.t('في سفاري: اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية». على آيفون قد يحذف النظام ما نزّلته إن لم تثبّته.', 'Dans Safari : touchez Partager, puis « Sur l\'écran d\'accueil ». Sur iPhone, sans cela, le système peut effacer vos téléchargements.') :
        M.t('افتح قائمة المتصفح، ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'Ouvrez le menu du navigateur, puis « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».');
      if (F.prompt) b = '<button class="btn btn-main" id="of-b">' + M.t('تثبيت', 'Installer') + '</button>';
    }
    M.$('#of-in').innerHTML = '<img src="' + M.root + 'assets/images/icon-192.png" alt="" width="72" height="72"><div><h2>' + h + '</h2><p>' + p + '</p></div>' + b;
    if (b) M.$('#of-b').onclick = function () { var e = F.prompt; F.prompt = null; e.prompt(); e.userChoice.then(install, install); };
  }
  function find(k) { return PACKS.find(function (P) { return P.k === k; }); }
  function sura(n) { return F.task(rid, n, sizes[rid][n - 1] * 1e5); }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a],[data-x],[data-d],[data-g]'); if (!b) return;
    var d = b.dataset, P;
    if (d.a) { P = find(d.a); F.add(P ? task(P) : sura(+d.a.split(':')[1])); }
    if (d.x) F.cancel(d.x === '*' ? '' : d.x);
    if (d.g) {
      var L = M.surahs.filter(function (S) { return (d.g === 'all' || S.n > 77) && !F.has(rid, S.n); });
      if (d.g === 'all' && !confirm(M.t('سيُنزَّل القرآن كاملًا، وهو ملف كبير. يفضَّل الاتصال بالواي فاي. هل تتابع؟', 'Tout le Coran sera téléchargé, c\'est lourd : le Wi-Fi est conseillé. Continuer ?'))) return;
      F.add(L.map(function (S) { return sura(S.n); }));
    }
    if (d.d) {
      P = find(d.d); var k = d.d.split(':'), name = P ? P.name : M.t('سورة ', 'Sourate ') + M.surahs[k[1] - 1].name;
      if (P && !P.drop) return M.toast(M.t('النصوص محفوظة في جهازك.', 'Les textes sont gardés dans votre appareil.'));
      if (confirm(M.t('حذف من الجهاز: ', 'Supprimer de l\'appareil : ') + name + M.t('؟', ' ?'))) (P ? P.drop() : F.drop(+k[0], +k[1])).then(function () { draw(); usage(); });
    }
  });
  M.$('#of-rec').onchange = function () { rid = +this.value; draw(); };

  var was = '';
  document.addEventListener('off', function () {
    var st = F.state(), sig = (st.now ? st.now.k : '') + '|' + st.left, bar = M.$('#of-now');
    bar.hidden = !st.now;
    if (sig !== was) { was = sig; draw(); usage(); if (st.now) bar.innerHTML = '<div class="wrap row"><b>' + st.now.name + '</b><span class="of-p"></span><span class="bar"><i></i></span>' + (st.left ? '<span>' + M.t('ثم ', 'puis ') + st.left + M.t(' في الانتظار', ' en attente') + '</span>' : '') + '<button class="btn" data-x="*">' + M.t('إيقاف', 'Arrêter') + '</button><p class="note">' + M.t('أبقِ هذه الصفحة مفتوحة حتى ينتهي التنزيل.', 'Gardez cette page ouverte jusqu\'à la fin.') + '</p></div>'; }
    if (st.now) { M.$$('.of-p', root).forEach(function (e) { e.textContent = Math.floor(st.now.p * 100) + '%'; }); M.$('.bar i', bar).style.inlineSize = st.now.p * 100 + '%'; }
  });
  document.addEventListener('install', install);
  install(); draw(); usage();
  F.sizes().then(function (z) { sizes = z; draw(); }, function () { M.$('#of-s').innerHTML = '<li class="note">' + M.t('تظهر قائمة السور عند الاتصال بالإنترنت.', 'La liste apparaît avec une connexion internet.') + '</li>'; });
})();
