/* Index des sourates et recherche dans le texte */
(function () {
  var grid = M.$('#grid'), q = M.$('#q'), out = M.$('#found'), done = M.store.get('done', []), job = 0;
  function list() {
    var f = M.$('[name=kind]:checked').value, sort = M.$('#sort').value, k = M.normName(q.value).trim();
    var L = M.surahs.filter(function (s) {
      if (f === 'mk' && s.medinan || f === 'md' && !s.medinan) return false;
      if (f === 'left' && done.indexOf(s.n) > -1) return false;
      return !k || M.normName(s.ar).indexOf(k.replace(/^سوره /, '')) > -1 || String(s.n) === k || s.latin.toLowerCase().replace(/[^a-z]/g, '').indexOf(k.replace(/^sourate /, '').replace(/[^a-z]/g, '') || '\0') > -1;
    });
    if (sort === 'short') L = L.slice().sort(function (a, b) { return a.ayahs - b.ayahs || a.n - b.n; });
    grid.innerHTML = L.map(function (s) {
      return '<li><a class="sura" href="' + M.surahUrl(s.n) + '">' + M.star(s.n) + '<span class="sura-name">' + s.name + '</span><span class="sura-meta">' + (s.medinan ? M.t('مدنية', 'Médinoise') : M.t('مكية', 'Mecquoise')) + M.t('، ', ', ') + M.ayahCount(s.ayahs) + '</span>' +
        (done.indexOf(s.n) > -1 ? '<span class="sura-done">' + M.icon('check') + M.t('أتممتها</span>', 'Terminée</span>') : '') + '</a>' +
        '<button class="ib" data-play="' + s.n + M.t('" aria-label="استمع إلى سورة ', '" aria-label="Écouter la sourate ') + s.name + M.t('" title="استمع">', '" title="Écouter">') + M.icon('play') + '</button></li>';
    }).join('');
    M.$('#none').hidden = !!L.length;
  }
  function deep() {
    var term = q.value.trim(), k = M.norm(term), id = ++job;
    if (k.length < 3) { out.innerHTML = ''; return; }
    M.loading(out, M.t('جارٍ البحث في نص القرآن', 'Recherche dans le Coran'));
    M.api.fullText().then(function (all) {
      if (id !== job) return;
      var hits = all.filter(function (v) { return M.norm(v[2]).indexOf(k) > -1; });
      out.innerHTML = '<h2>' + (hits.length ? M.t('وردت في ', 'Trouvé dans ') + M.ayahCount(hits.length) : M.t('لم ترد «', '« ') + M.esc(term) + M.t('» في نص القرآن بهذا اللفظ', ' » n\'apparaît pas sous cette forme')) + '</h2>' +
        (hits.length ? '<ol class="hits">' + hits.slice(0, 60).map(function (v) {
          return '<li><a href="' + M.surahUrl(v[0], v[1]) + '"><span class="q">' + mark(v[2], k) + '</span><span class="ref">' + M.surahs[v[0] - 1].name + M.t('، الآية ', ', verset ') + v[1] + '</span></a></li>';
        }).join('') + '</ol>' + (hits.length > 60 ? M.t('<p class="note">تُعرض أول 60 آية. أضف كلمة أخرى لتضييق البحث.</p>', '<p class="note">Les 60 premiers versets sont affichés. Ajoutez un mot pour préciser.</p>') : '') : M.t('<p class="note">جرّب جذرًا أقصر أو كلمة واحدة، من دون تشكيل.</p>', '<p class="note">Essayez un seul mot, ou une forme plus courte.</p>'));
    }, function () { if (id === job) M.failed(out, deep); });
  }
  /* Surligne les mots contenant l'expression, sans toucher aux lettres */
  function mark(text, k) {
    var w = text.split(' '), n = w.map(M.norm), hit = {};
    for (var i = 0; i < w.length; i++) for (var j = i; j < Math.min(w.length, i + 12); j++) {
      var part = n.slice(i, j + 1).join(' ').replace(/\s+/g, ' ');
      if (part.indexOf(k) > -1) { if (n.slice(i + 1, j + 1).join(' ').indexOf(k) < 0) for (var x = i; x <= j; x++) hit[x] = 1; break; }
    }
    return w.map(function (x, i) { return hit[i] ? '<mark>' + x + '</mark>' : x; }).join(' ');
  }
  var t;
  q.value = M.param('q') || '';
  q.oninput = function () { list(); out.innerHTML = ''; job++; clearTimeout(t); t = setTimeout(deep, 700); };
  M.$$('[name=kind]').forEach(function (r) { r.onchange = list; }); M.$('#sort').onchange = list;
  grid.addEventListener('click', function (e) { var b = e.target.closest('[data-play]'); if (b) M.player.play(+b.dataset.play); });
  var last = M.store.get('last', null);
  if (last) M.$('#resume').innerHTML = '<a class="btn btn-main" href="' + M.surahUrl(last.s, last.a) + M.t('">تابع القراءة: ', '">Reprendre : ') + M.surahs[last.s - 1].name + M.t('، الآية ', ', verset ') + last.a + '</a>';
  list(); if (q.value) deep();
})();
