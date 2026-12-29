/* Lecture d'une sourate : le texte suit la voix, et un clic sur un mot y place la voix */
(function () {
  var s = Math.min(114, Math.max(1, parseInt(M.param('s'), 10) || 1)), target = parseInt(M.param('a'), 10) || 0;
  var S = M.surahs[s - 1], data = null, box = M.$('#text'), cur = { a: 0, w: 0 }, holdUntil = 0;
  document.title = M.t('سورة ', 'Sourate ') + S.name + M.t('، منابر الإيمان', ', Manabir Al-Iman');
  var O = { mode: M.store.get('mode', 'ayah'), size: M.store.get('size', 32), tafsir: M.store.get('tafsir', false), tr: M.store.get('tr.' + (M.fr ? 'fr' : 'ar'), M.fr ? 'fr' : '') };

  M.$('#head').innerHTML = '<div class="sura-head">' + M.star(S.n) + M.t('<div><h1>سورة ', '<div><h1>Sourate ') + S.name + '</h1><p>' + (S.medinan ? M.t('مدنية', 'Médinoise') : M.t('مكية', 'Mecquoise')) + M.t('، ', ', ') + M.ayahCount(S.ayahs) + M.t('، الجزء ', ', juz ') + S.juz + M.t('، الصفحة ', ', page ') + S.page + '</p></div>' +
    '<div class="sura-act"><button class="btn btn-main" id="listen">' + M.icon('play') + '<span>' + M.t('استمع وتابع النص', 'Écouter et suivre le texte') + '</span></button><a class="btn" href="' + M.page('mushaf') + '?s=' + s + '">' + M.t('افتحها في الكتاب', 'Ouvrir dans le livre') + '</a><a class="btn" href="' + M.page('hifz') + '?s=' + s + '">' + M.t('احفظها', 'La mémoriser') + '</a><button class="btn" id="off"></button><button class="btn" id="done"></button></div></div>';
  M.$('#reciter').innerHTML = M.reciterOptions();
  M.$('#reciter').onchange = function () { M.player.setReciter(this.value); offBtn(); };
  M.$('#repeat').value = String(M.store.get('repeat', 1));
  M.$('#repeat').onchange = function () { M.store.set('repeat', +this.value); };
  M.$('#tr').value = O.tr;
  M.$('#tr').onchange = function () { O.tr = this.value; M.store.set('tr.' + (M.fr ? 'fr' : 'ar'), O.tr); apply(); };
  M.$('#tafsir').checked = O.tafsir;
  M.$('#tafsir').onchange = function () { O.tafsir = this.checked; M.store.set('tafsir', O.tafsir); apply(); };
  M.$$('[name=mode]').forEach(function (r) {
    r.checked = r.value === O.mode;
    r.onchange = function () { O.mode = this.value; M.store.set('mode', O.mode); var keep = cur.a || visible(); draw(); go(keep, true); };
  });
  function size(d) { O.size = Math.min(60, Math.max(22, O.size + d)); M.store.set('size', O.size); box.style.setProperty('--q', O.size + 'px'); }
  M.$('#bigger').onclick = function () { size(4); }; M.$('#smaller').onclick = function () { size(-4); };
  size(0);
  M.$('#jump').innerHTML = M.t('<option value="">الآية</option>', '<option value="">Verset</option>') + Array.from({ length: S.ayahs }, function (_, i) { return '<option>' + (i + 1) + '</option>'; }).join('');
  M.$('#jump').onchange = function () { if (this.value) go(+this.value); this.value = ''; };

  /* Garder la sourate dans l'appareil */
  var sizes = null;
  function offBtn() {
    var b = M.$('#off'), r = M.reciter().id, k = r + ':' + s, st = M.off.state(), on = st.now && st.now.k === k, have = M.off.has(r, s);
    b.innerHTML = on ? M.t('جارٍ التنزيل ', 'Téléchargement ') + Math.floor(st.now.p * 100) + '%' : have ? M.icon('check') + '<span>' + M.t('متاحة دون إنترنت', 'Disponible sans internet') + '</span>' : M.t('تنزيل', 'Télécharger') + (sizes ? ' (' + M.off.mb(sizes[r][s - 1] * 1e5) + ')' : '');
    b.onclick = function () { if (on) M.off.cancel(k); else if (have) location.href = M.page('offline'); else M.off.add(M.off.task(r, s, sizes ? sizes[r][s - 1] * 1e5 : 0)); };
  }
  offBtn(); document.addEventListener('off', offBtn);
  M.off.sizes().then(function (z) { sizes = z; offBtn(); }, function () {});

  /* Khatma : sourates terminées */
  function doneBtn() {
    var on = M.store.get('done', []).indexOf(s) > -1, b = M.$('#done');
    b.innerHTML = M.icon('check') + '<span>' + (on ? M.t('أتممتها', 'Terminée') : M.t('أتممت قراءتها', 'J\'ai fini de la lire')) + '</span>'; b.setAttribute('aria-pressed', on);
  }
  M.$('#done').onclick = function () {
    var d = M.store.get('done', []), on = d.indexOf(s) > -1;
    M.store.set('done', on ? d.filter(function (x) { return x !== s; }) : d.concat(s)); doneBtn();
    M.toast(on ? M.t('أُزيلت من ختمتك', 'Retirée de votre khatma') : M.t('سُجّلت في ختمتك', 'Ajoutée à votre khatma'));
  };
  doneBtn();

  function words(v) {
    return v.words.map(function (w, i) { return '<span class="w" data-w="' + (i + 1) + '">' + w + '</span>'; }).join(' ') +
      ' <span class="mark" data-end>' + '\u06dd' + M.arDigits(v.n) + '</span>';
  }
  function plain(v) { return '﴿' + v.words.join(' ') + '﴾ [' + S.name + ': ' + v.n + ']'; }
  function draw() {
    var bas = s !== 1 && s !== 9 ? M.t('<p class="basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>', '<p class="basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>') : '', html = '';
    box.className = 'reader mode-' + O.mode;
    if (O.mode === 'mushaf') {
      var page = 0;
      data.forEach(function (v) {
        if (v.page !== page) { html += (page ? '</div>' : '') + M.t('<div class="leaf"><span class="leaf-n">الصفحة ', '<div class="leaf"><span class="leaf-n">Page ') + v.page + M.t('، الجزء ', ', juz ') + v.juz + '</span>'; page = v.page; if (v.n === 1) html += bas; }
        html += '<span class="v" data-a="' + v.n + '">' + words(v) + '</span> ';
      });
      html += '</div>';
    } else {
      html = bas + data.map(function (v) {
        return '<article class="ayah" data-a="' + v.n + '" id="a' + v.n + '"><p class="q v">' + words(v) + '</p>' +
          '<p class="tr-fr" lang="fr" dir="ltr">' + M.esc(v.fr) + '</p><p class="tr-en" lang="en" dir="ltr">' + M.esc(v.en) + '</p>' +
          '<div class="taf"><p>' + M.esc(v.tafsir) + '</p></div>' +
          M.t('<div class="ayah-act"><span class="ayah-n">الآية ', '<div class="ayah-act"><span class="ayah-n">Verset ') + v.n + (v.sajda ? M.t('، سجدة تلاوة', ', prosternation') : '') + '</span>' +
          M.t('<button class="ib" data-do="play" aria-label="استمع إلى الآية ', '<button class="ib" data-do="play" aria-label="Écouter le verset ') + v.n + M.t('" title="استمع">', '" title="Écouter">') + M.icon('play') + '</button>' +
          M.t('<button class="tb" data-do="tafsir" aria-expanded="false">التفسير</button>', '<button class="tb" data-do="tafsir" aria-expanded="false">Tafsir</button>') +
          M.t('<button class="ib" data-do="save" aria-label="حفظ الآية ', '<button class="ib" data-do="save" aria-label="Enregistrer le verset ') + v.n + M.t('" title="حفظ" aria-pressed="', '" title="Enregistrer" aria-pressed="') + M.saved.has('ayah', s + ':' + v.n) + '">' + M.icon('save') + '</button>' +
          M.t('<button class="ib" data-do="copy" aria-label="نسخ الآية ', '<button class="ib" data-do="copy" aria-label="Copier le verset ') + v.n + M.t('" title="نسخ">', '" title="Copier">') + M.icon('copy') + '</button>' +
          M.t('<button class="ib" data-do="share" aria-label="مشاركة الآية ', '<button class="ib" data-do="share" aria-label="Partager le verset ') + v.n + M.t('" title="مشاركة">', '" title="Partager">') + M.icon('share') + '</button></div></article>';
      }).join('');
    }
    box.innerHTML = html;
    apply(); watch(); cur = { a: 0, w: 0 };
    var st = M.player.state(); if (st && st.surah === s) light(st.ayah, st.word, true);
  }
  function apply() {
    box.classList.toggle('show-taf', O.tafsir);
    box.classList.toggle('show-fr', O.tr === 'fr'); box.classList.toggle('show-en', O.tr === 'en');
    document.body.classList.toggle('is-mushaf', O.mode === 'mushaf');
  }
  function el(a) { return M.$('[data-a="' + a + '"]', box); }

  /* --- Voix -> texte --- */
  function light(a, w, noScroll) {
    if (cur.a !== a) {
      M.$$('.now', box).forEach(function (x) { x.classList.remove('now'); });
      M.$$('.w.on,.w.past', box).forEach(function (x) { x.classList.remove('on', 'past'); });
      var e = el(a);
      if (e) { e.classList.add('now'); if (!noScroll && Date.now() > holdUntil) follow(e); }
      cur.w = 0;
    }
    cur.a = a;
    var host = el(a); if (!host) return;
    M.$$('.w', host).forEach(function (x) {
      var i = +x.dataset.w;
      x.classList.toggle('on', i === w); x.classList.toggle('past', i < w);
    });
    if (O.mode === 'mushaf' && w && !noScroll && Date.now() > holdUntil) {
      var on = M.$('.w.on', host), r = on && on.getBoundingClientRect();
      if (r && (r.bottom > innerHeight - 170 || r.top < 150)) follow(on);
    }
    cur.w = w;
  }
  function smooth() { return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'; }
  function follow(e) {
    var r = e.getBoundingClientRect(), room = innerHeight - 260;
    var top = r.height < room ? r.top - 140 - (room - r.height) / 3 : r.top - 150;
    window.scrollBy({ top: top, behavior: smooth() });
  }
  document.addEventListener('playerword', function (e) {
    var d = e.detail;
    if (!data) return;
    if (!d || d.surah !== s) { M.$$('.now,.w.on,.w.past', box).forEach(function (x) { x.classList.remove('now', 'on', 'past'); }); cur = { a: 0, w: 0 }; return; }
    light(d.ayah, d.word);
  });
  document.addEventListener('player', function (e) {
    var d = e.detail, on = d && d.surah === s && d.playing;
    M.$('#listen').innerHTML = M.icon(on ? 'pause' : 'play') + '<span>' + (on ? M.t('إيقاف مؤقت', 'Pause') : M.t('استمع وتابع النص', 'Écouter et suivre le texte')) + '</span>';
    box.classList.toggle('playing', !!(d && d.surah === s));
  });
  /* Si le lecteur fait défiler lui-même, on suspend le suivi quelques secondes */
  ['wheel', 'touchmove'].forEach(function (ev) { window.addEventListener(ev, function () { holdUntil = Date.now() + 5000; }, { passive: true }); });

  /* --- Texte -> voix --- */
  M.$('#listen').onclick = function () {
    var st = M.player.state();
    if (st && st.surah === s) M.player.toggle(); else M.player.play(s, target || 1);
  };
  box.addEventListener('click', function (e) {
    var host = e.target.closest('[data-a]'); if (!host) return;
    var a = +host.dataset.a, v = data[a - 1], w = e.target.closest('.w'), b = e.target.closest('[data-do]');
    if (w && !String(getSelection())) { holdUntil = 0; M.player.play(s, a, +w.dataset.w); return; }
    if (!b) return;
    ({
      play: function () { holdUntil = 0; M.player.play(s, a); },
      tafsir: function () { b.setAttribute('aria-expanded', host.classList.toggle('open')); },
      save: function () { b.setAttribute('aria-pressed', M.saved.toggle({ type: 'ayah', id: s + ':' + a, title: M.t('سورة ', 'Sourate ') + S.name + M.t('، الآية ', ', verset ') + a, text: v.words.join(' '), s: s, a: a })); },
      copy: function () { M.copy(plain(v)); },
      share: function () { M.share(M.t('سورة ', 'Sourate ') + S.name, plain(v)); }
    })[b.dataset.do]();
  });
  document.addEventListener('keydown', function (e) {
    if (/INPUT|SELECT|TEXTAREA|BUTTON|A/.test(e.target.tagName) || e.ctrlKey || e.metaKey || M.$('dialog[open]')) return;
    if (e.code === 'Space') { e.preventDefault(); M.$('#listen').click(); }
  });

  /* Dernière position lue */
  var io;
  function visible() { var f = M.$$('[data-a]', box).find(function (x) { return x.getBoundingClientRect().bottom > 170; }); return f ? +f.dataset.a : 1; }
  function watch() {
    if (io) window.removeEventListener('scroll', io);
    var t; io = function () { clearTimeout(t); t = setTimeout(function () { M.store.set('last', { s: s, a: visible() }); }, 400); };
    window.addEventListener('scroll', io, { passive: true });
    if (!target) { var l = M.store.get('last', null); if (!l || l.s !== s) M.store.set('last', { s: s, a: 1 }); }
  }
  function go(a, quick) {
    var e = el(a); if (!e || (quick && a === 1)) return;
    window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 160, behavior: quick ? 'auto' : smooth() });
    if (!quick) { e.classList.add('flash'); setTimeout(function () { e.classList.remove('flash'); }, 1800); }
  }

  M.$('#pn').innerHTML = (s > 1 ? '<a class="btn" href="' + M.surahUrl(s - 1) + M.t('">السورة السابقة: ', '">Précédente : ') + M.surahs[s - 2].name + '</a>' : '<span></span>') +
    (s < 114 ? '<a class="btn" href="' + M.surahUrl(s + 1) + M.t('">السورة التالية: ', '">Suivante : ') + M.surahs[s].name + '</a>' : '');
  if (s === 1) M.$('#extra').innerHTML = '<a href="' + M.page('media') + M.t('#tafsir">شاهد تفسير سورة الفاتحة واقرأ شرحها آية بآية</a>', '#tafsir">Voir l\'explication en vidéo de la sourate Al-Fatiha</a>');

  function start() {
    M.loading(box);
    M.api.surah(s).then(function (d) { data = d; draw(); if (target) document.fonts.ready.then(function () { go(target); }); }, function () { M.failed(box, start); });
  }
  /* Lecture du jour : la page du verset lu ou écouté */
  M.wird.watch(function () { if (!data) return null; var v = data[(cur.a || visible()) - 1]; return v && v.page; });
  start();
})();
