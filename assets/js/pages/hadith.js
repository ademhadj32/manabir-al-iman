/* Quarante hadiths de Nawawi et quarante hadiths qudsi */
(function () {
  var B = { nawawi: M.t('الأربعون النووية', 'Les 40 hadiths de Nawawi'), qudsi: M.t('الأربعون القدسية', 'Les 40 hadiths qudsi') }, box = M.$('#list'), data = [], book;
  /* Écoute : enregistrement pour les 40 hadiths de Nawawi, voix de l'appareil pour le reste */
  function listen(card, h) {
    var row = M.$('.row', card), ar = M.$('[lang=ar]', card), fr = h.fr && M.$('.h-fr', card), open = function () { var d = M.$('details', card); if (d) d.open = true; };
    if (fr) M.voice.attach(row, fr, { lang: 'fr', label: 'Français (voix automatique)' });
    if (book === 'nawawi') M.voice.attach(row, ar, { type: 'hadith', id: h.n, label: M.t('استمع', 'Écouter en arabe'), reveal: open });
    else M.voice.attach(row, ar, { lang: 'ar', label: M.t('استمع (صوت آلي)', 'Arabe (voix automatique)'), reveal: open });
  }

  function draw() {
    M.voice.stop();
    var k = M.norm(M.$('#q').value), L = data.filter(function (h) { return !k || M.norm(h.text + ' ' + h.fr).indexOf(k) > -1 || String(h.n) === k; });
    box.innerHTML = L.map(function (h) {
      return '<article class="hadith" id="h' + h.n + '" data-n="' + h.n + M.t('"><h2>الحديث ', '"><h2>Hadith ') + h.n + '</h2>' + (h.fr ? '<p class="hadith-t h-fr">' + M.esc(h.fr) + '</p><details class="h-ar"><summary>Lire le texte arabe</summary>' : '') + '<p class="hadith-t" lang="ar" dir="rtl">' + M.esc(h.text) + '</p>' + (h.fr ? '</details>' : '') + '<div class="row">' +
        M.t('<button class="ib" data-do="save" aria-label="حفظ الحديث" title="حفظ" aria-pressed="', '<button class="ib" data-do="save" aria-label="Enregistrer ce hadith" title="Enregistrer" aria-pressed="') + M.saved.has('hadith', book + h.n) + '">' + M.icon('save') + '</button>' +
        M.t('<button class="ib" data-do="copy" aria-label="نسخ الحديث" title="نسخ">', '<button class="ib" data-do="copy" aria-label="Copier ce hadith" title="Copier">') + M.icon('copy') + M.t('</button><button class="ib" data-do="share" aria-label="مشاركة الحديث" title="مشاركة">', '</button><button class="ib" data-do="share" aria-label="Partager ce hadith" title="Partager">') + M.icon('share') + '</button></div></article>';
    }).join('') || M.t('<p class="note">لا يوجد حديث بهذه الكلمة في ', '<p class="note">Aucun résultat dans ') + B[book] + M.t('. جرّب كلمة أخرى أو رقم الحديث.</p>', '. Essayez un autre mot ou un numéro.</p>');
    M.$$('.hadith', box).forEach(function (c, i) { listen(c, L[i]); });
    if (L.length && book === 'nawawi') box.insertAdjacentHTML('beforeend', '<p class="note">' + M.t('التسجيلات: ', 'Enregistrements : ') + '<a href="https://archive.org/details/hadits_10" target="_blank" rel="noopener">Bismillah Hadith, archive.org</a> (CC BY-SA 4.0).</p>');
  }
  function load() {
    book = M.$('[name=book]:checked').value; M.loading(box);
    var b = book;
    Promise.all([M.api.hadiths(b), M.fr ? M.api.hadiths(b, 'fra') : []]).then(function (r) {
      if (b !== book) return;
      var F = {}; r[1].forEach(function (h) { F[h.n] = M.cleanHadith(h.text); });
      data = r[0].map(function (h) { return { n: h.n, text: M.cleanHadith(h.text), fr: F[h.n] || '' }; }); draw();
      var t = location.hash && M.$(location.hash.replace(/[^#\w]/g, '')); if (t) t.scrollIntoView();
    }, function () { M.failed(box, load); });
  }
  M.$('#q').oninput = draw;
  M.$$('[name=book]').forEach(function (r) { if (r.value === M.param('b')) r.checked = true; r.onchange = function () { history.replaceState(null, '', location.pathname + '?b=' + this.value); load(); }; });
  M.$('#random').onclick = function () {
    if (!data.length) return; M.$('#q').value = ''; draw();
    var e = M.$('#h' + data[Math.floor(Math.random() * data.length)].n);
    e.scrollIntoView({ block: 'center' }); e.classList.add('flash'); setTimeout(function () { e.classList.remove('flash'); }, 1800);
  };
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]'); if (!b) return;
    var h = data.find(function (x) { return x.n === +b.closest('.hadith').dataset.n; }), t = B[book] + M.t('، الحديث ', ', hadith ') + h.n;
    ({ save: function () { b.setAttribute('aria-pressed', M.saved.toggle({ type: 'hadith', id: book + h.n, title: t, text: h.fr || h.text, b: book, n: h.n })); },
      copy: function () { M.copy((h.fr ? h.fr + '\n\n' : '') + h.text + '\n[' + t + ']'); }, share: function () { M.share(t, h.fr || h.text); } })[b.dataset.do]();
  });
  load();
})();
