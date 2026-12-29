/* En-tête, pied de page, recherche rapide et notifications, partagés par toutes les pages */
(function () {
  var P = {
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" stroke="none"/>',
    next: '<path d="M6 5l9 7-9 7zM18 5v14"/>', prev: '<path d="M18 5l-9 7 9 7zM6 5v14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', save: '<path d="M6.5 4h11v16L12 15.5 6.5 20z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
    moon: '<path d="M19.5 14.5A8 8 0 019.5 4.500a8 8 0 1010 10z"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.500h-9a2 2 0 00-2 2v9"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="6" r="2.5"/><circle cx="17.5" cy="18" r="2.5"/><path d="M8.2 10.800l7-3.600M8.2 13.200l7 3.6"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    check: '<path d="M5 12.500l4.5 4.500L19 7.5"/>', reset: '<path d="M5 12a7 7 0 107-7H8M8 5l3-3M8 5l3 3"/>'
  };
  M.icon = function (n) {
    return '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>';
  };
  /* Étoile à huit branches (khatam), qui porte les numéros de sourate comme dans le mushaf */
  M.star = function (n) {
    return '<span class="star"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l6.44 6.44H39.56V17.56L46 24l-6.44 6.44V39.56H30.44L24 46l-6.44-6.44H8.44V30.44L2 24l6.44-6.44V8.44H17.56z"/></svg><b>' + n + '</b></span>';
  };

  M.nav = [
    ['quran', M.t('المصحف', 'Coran')], ['hifz', M.t('الحفظ', 'Mémoriser')], ['prayer', M.t('مواقيت الصلاة', 'Prières')], ['adhkar', M.t('الأذكار', 'Adhkar')], ['hajj', M.t('الحج والعمرة', 'Hajj et Omra')], ['hadith', M.t('الأحاديث', 'Hadiths')],
    ['prophets', M.t('قصص الأنبياء', 'Prophètes')], ['companions', M.t('الصحابة', 'Compagnons')], ['media', M.t('المرئيات', 'Vidéos')]
  ];

  M.toast = function (msg) {
    var t = M.$('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2600);
  };
  M.copy = function (text) {
    function fallback() {
      var a = document.createElement('textarea'); a.value = text; a.style.position = 'fixed'; a.style.opacity = 0;
      document.body.appendChild(a); a.select();
      var ok = document.execCommand('copy'); a.remove();
      M.toast(ok ? M.t('نُسخ النص', 'Texte copié') : M.t('لم يسمح المتصفح بالنسخ', 'Le navigateur n\'a pas autorisé la copie'));
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { M.toast(M.t('نُسخ النص', 'Texte copié')); }, fallback);
    else fallback();
  };
  M.share = function (title, text) {
    if (navigator.share) navigator.share({ title: title, text: text }).catch(function () {});
    else M.copy(text);
  };

  function header() {
    var here = document.body.dataset.page, h = document.createElement('header');
    h.className = 'top';
    h.innerHTML =
      '<div class="wrap top-in"><a class="brand" href="' + M.page('index') + '"><span class="brand-mark"><img src="' + M.root + M.t('assets/images/logo.svg" alt="" width="46" height="46"></span><span>منابر الإيمان</span></a>', 'assets/images/logo.svg" alt="" width="46" height="46"></span><span>Manabir Al-Iman</span></a>') +
      M.t('<nav class="nav" id="nav" aria-label="القائمة الرئيسية">', '<nav class="nav" id="nav" aria-label="Menu principal">') + M.nav.map(function (n) {
        var on = n[0] === here || ((here === 'surah' || here === 'mushaf') && n[0] === 'quran');
        return '<a href="' + M.page(n[0]) + '"' + (on ? ' aria-current="page"' : '') + '>' + n[1] + '</a>';
      }).join('') + '<a class="only-small" href="' + M.page('saved') + '">' + M.t('المحفوظات', 'Favoris') + '</a><a class="only-small" href="' + M.page('offline') + '">' + M.t('دون إنترنت', 'Sans internet') + '</a></nav><div class="top-act">' +
      M.t('<button class="ib" id="b-search" aria-label="بحث" title="بحث (Ctrl+K)">', '<button class="ib" id="b-search" aria-label="Rechercher" title="Rechercher (Ctrl+K)">') + M.icon('search') + '</button>' +
      '<a class="ib b-saved" href="' + M.page('saved') + M.t('" aria-label="المحفوظات" title="المحفوظات"', '" aria-label="Favoris" title="Favoris"') + (here === 'saved' ? ' aria-current="page"' : '') + '>' + M.icon('save') + '</a>' +
      '<a class="ib b-lang" id="b-lang" lang="' + M.t('fr', 'ar') + '" hreflang="' + M.t('fr', 'ar') + '" title="' + M.t('Français', 'العربية') + '" aria-label="' + M.t('Lire le site en français', 'اقرأ الموقع بالعربية') + '">' + M.t('FR', 'ع') + '</a><button class="ib" id="b-theme"></button>' +
      M.t('<button class="ib only-small" id="b-menu" aria-label="القائمة" aria-expanded="false" aria-controls="nav">', '<button class="ib only-small" id="b-menu" aria-label="Menu" aria-expanded="false" aria-controls="nav">') + M.icon('menu') + '</button></div></div>';
    document.body.prepend(h);

    var skip = document.createElement('a');
    skip.className = 'skip'; skip.href = '#main'; skip.textContent = M.t('تخطَّ إلى المحتوى', 'Aller au contenu');
    document.body.prepend(skip);

    function themeBtn() {
      var dark = document.documentElement.dataset.theme === 'dark', b = M.$('#b-theme');
      b.innerHTML = M.icon(dark ? 'sun' : 'moon');
      b.setAttribute('aria-label', dark ? M.t('الوضع الفاتح', 'Mode clair') : M.t('الوضع الداكن', 'Mode sombre')); b.title = b.getAttribute('aria-label');
    }
    themeBtn();
    M.$('#b-theme').onclick = function () {
      M.store.set('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
      M.applyTheme(); themeBtn();
    };
    M.$('#b-menu').onclick = function () {
      var open = h.classList.toggle('open');
      this.setAttribute('aria-expanded', open); this.innerHTML = M.icon(open ? 'close' : 'menu');
      this.setAttribute('aria-label', open ? M.t('إغلاق القائمة', 'Fermer le menu') : M.t('القائمة', 'Menu'));
    };
    M.$('#b-search').onclick = openSearch;
    M.$('#b-lang').onclick = function (e) { e.preventDefault(); M.store.set('lang', M.fr ? 'ar' : 'fr'); var u = new URL(location.href); u.searchParams.delete('lang'); if (u.href === location.href) location.reload(); else location.replace(u.href); };
    M.$('#b-lang').href = '?lang=' + M.t('fr', 'ar');
  }

  function footer() {
    var f = document.createElement('footer');
    f.className = 'foot';
    f.innerHTML =
      M.t('<div class="wrap foot-in"><div><p class="foot-brand">منابر الإيمان</p><p>موقع للقرآن الكريم والأذكار والسيرة، أنشأه<br><bdi>Adem Hadj Abderrahmane</bdi></p></div>', '<div class="wrap foot-in"><div><p class="foot-brand">Manabir Al-Iman</p><p>Le Coran, les adhkar et la vie des prophètes. Site créé par<br><bdi>Adem Hadj Abderrahmane</bdi></p></div>') +
      M.t('<nav aria-label="روابط الموقع">', '<nav aria-label="Liens du site">') + M.nav.concat([['mushaf', M.t('كتاب المصحف', 'Le mushaf en livre')], ['saved', M.t('المحفوظات', 'Favoris')], ['offline', M.t('دون إنترنت', 'Sans internet')]]).map(function (n) { return '<a href="' + M.page(n[0]) + '">' + n[1] + '</a>'; }).join('') + '</nav>' +
      M.t('<div class="foot-contact" id="contact"><p class="foot-h">تواصل معنا</p><a href="tel:+213675119743" dir="ltr">+213 675 11 97 43</a><a href="mailto:ademhadj40@gmail.com" dir="ltr">ademhadj40@gmail.com</a>', '<div class="foot-contact" id="contact"><p class="foot-h">Contact</p><a href="tel:+213675119743" dir="ltr">+213 675 11 97 43</a><a href="mailto:ademhadj40@gmail.com" dir="ltr">ademhadj40@gmail.com</a>') +
      M.t('<a href="https://www.instagram.com/adem__hdj/" target="_blank" rel="noopener">إنستغرام</a><a href="https://www.facebook.com/profile.php?id=100073032054924" target="_blank" rel="noopener">فيسبوك</a></div></div>', '<a href="https://www.instagram.com/adem__hdj/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/profile.php?id=100073032054924" target="_blank" rel="noopener">Facebook</a></div></div>') +
      M.t('<p class="wrap foot-src">نص القرآن (تنزيل) والتفسير الميسّر: alquran.cloud. صفحات المصحف بخط مجمع الملك فهد لطباعة المصحف الشريف، والتلاوات وتوقيتها: Quran.com. الأحاديث: hadith-api. الأذكار: حصن المسلم.</p>', '<p class="wrap foot-src">Texte du Coran (Tanzil), tafsir et traduction de Muhammad Hamidullah : alquran.cloud. Pages du mushaf : écriture du Complexe du Roi Fahd (Médine), récitations et minutage : Quran.com. Hadiths : hadith-api. Adhkar : Hisn al-Muslim.</p>');
    document.body.appendChild(f);
  }

  /* Recherche rapide */
  var dlg;
  function index() {
    var out = M.surahs.map(function (s) {
      return { t: M.t('سورة ', 'Sourate ') + s.name, k: M.normName('سورة ' + s.ar) + ' ' + M.normName(s.ar) + ' sourate ' + M.norm(s.latin) + ' ' + s.latin.toLowerCase().replace(/[^a-z]/g, '') + ' ' + s.n, g: M.t('سورة', 'sourate'), u: M.surahUrl(s.n) };
    });
    M.nav.concat([['mushaf', M.t('كتاب المصحف', 'Le mushaf en livre')], ['saved', M.t('المحفوظات', 'Favoris')], ['offline', M.t('دون إنترنت', 'Sans internet')]]).forEach(function (n) { out.push({ t: n[1], k: M.normName(n[1]), g: M.t('صفحة', 'page'), u: M.page(n[0]) }); });
    (M.prophets || []).forEach(function (p) { out.push({ t: p.name, k: M.normName(p.name), g: M.t('نبي', 'prophète'), u: M.page('prophets') + '#' + p.id }); });
    (M.companions || []).forEach(function (p) { out.push({ t: p.name, k: M.normName(p.name + ' ' + p.title), g: M.t('صحابي', 'compagnon'), u: M.page('companions') + '#' + p.id }); });
    (M.hisnIndex || []).forEach(function (p) { out.push({ t: p[1], k: M.normName(p[1]), g: M.t('أذكار', 'adhkar'), u: M.page('adhkar') + '?c=' + p[0] }); });
    return out;
  }
  function openSearch() {
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'search'; dlg.setAttribute('aria-label', M.t('بحث في الموقع', 'Rechercher dans le site'));
      dlg.innerHTML = '<form method="dialog"><div class="field">' + M.icon('search') + M.t('<input type="search" placeholder="سورة، نبي، صحابي، ذكر…" aria-label="كلمة البحث" autocomplete="off"><button class="ib" value="x" aria-label="إغلاق">', '<input type="search" placeholder="Sourate, prophète, compagnon, invocation…" aria-label="Mot recherché" autocomplete="off"><button class="ib" value="x" aria-label="Fermer">') + M.icon('close') + '</button></div></form><div class="search-res"></div>';
      document.body.appendChild(dlg);
      var inp = M.$('input', dlg), res = M.$('.search-res', dlg), idx = index();
      var draw = function () {
        var q = M.normName(inp.value).trim();
        var list = q ? idx.filter(function (x) { return x.k.indexOf(q) > -1; }).slice(0, 9) : [1, 18, 36, 55, 67].map(function (n) { return idx[n - 1]; });
        res.innerHTML = list.map(function (x) { return '<a href="' + x.u + '"><span>' + M.esc(x.t) + '</span><small>' + x.g + '</small></a>'; }).join('') +
          (q ? '<a class="deep" href="' + M.page('quran') + '?q=' + encodeURIComponent(inp.value.trim()) + M.t('">ابحث عن «', '">Chercher « ') + M.esc(inp.value.trim()) + M.t('» في نص القرآن</a>', ' » dans le texte du Coran</a>') : '');
      };
      inp.oninput = draw; draw();
      dlg.addEventListener('keydown', function (e) {
        var links = M.$$('a', res), i = links.indexOf(document.activeElement);
        if (e.key === 'Enter' && document.activeElement === inp) { e.preventDefault(); if (links[0]) links[0].click(); }
        if (e.key === 'ArrowDown') { e.preventDefault(); (links[i + 1] || links[0]).focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); (links[i - 1] || inp).focus(); }
      });
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.search-res a')) dlg.close(); });
    }
    dlg.showModal(); M.$('input', dlg).select();
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') { e.preventDefault(); openSearch(); }
  });

  /* Version française des textes écrits dans les pages */
  function translate() {
    var D = M.pagesFr, w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT), n, k;
    function fr(s) { k = s.replace(/\s+/g, ' ').trim(); return D[k] ? s.replace(/^(\s*)[\s\S]*?(\s*)$/, function (_, a, b) { return a + D[k] + b; }) : null; }
    while ((n = w.nextNode())) { if (/SCRIPT|STYLE/.test(n.parentNode.tagName)) continue; var t = fr(n.nodeValue); if (t !== null) n.nodeValue = t; }
    M.$$('[placeholder],[aria-label],[title],[alt]').forEach(function (e) {
      ['placeholder', 'aria-label', 'title', 'alt'].forEach(function (a) { var v = e.getAttribute(a), t = v && fr(v); if (t) e.setAttribute(a, t); });
    });
  }
  if (M.fr) translate();
  header(); footer();
  M.player.restore();
})();
