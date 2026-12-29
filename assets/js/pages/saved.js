(function () {
  var N = { ayah: M.t('آيات', 'Versets'), hadith: M.t('أحاديث', 'Hadiths'), dhikr: M.t('أذكار', 'adhkar') };
  function url(x) { return x.type === 'ayah' ? M.surahUrl(x.s, x.a) : x.type === 'hadith' ? M.page('hadith') + '?b=' + x.b + '#h' + x.n : M.page('adhkar') + '?c=' + x.c; }
  function draw() {
    M.voice.stop();
    var d = M.store.get('done', []), verses = d.reduce(function (t, n) { return t + M.surahs[n - 1].ayahs; }, 0), pc = Math.round(verses / 62.36 * 10) / 10;
    var nx = M.surahs.find(function (s) { return d.indexOf(s.n) < 0; });
    M.$('#khatma').innerHTML = M.t('<h2>ختمتك</h2><p>', '<h2>Votre khatma</h2><p>') + (d.length ? M.t('أتممت ', 'Terminé : ') + (M.fr ? d.length + (d.length > 1 ? ' sourates' : ' sourate') : M.count(d.length, ['سورة', 'سورتين', 'سور', 'سورة'])) + M.t(' من 114، أي ', ' sur 114, soit ') + pc + M.t('٪ من آيات القرآن.', ' % des versets du Coran.') : M.t('اضغط «أتممت قراءتها» في صفحة أي سورة ليظهر تقدّمك هنا.', 'Appuyez sur « J\'ai fini de la lire » dans une sourate pour suivre votre progression ici.')) + M.t('</p><div class="bar" role="progressbar" aria-label="تقدّم الختمة" aria-valuenow="', '</p><div class="bar" role="progressbar" aria-label="Progression de la khatma" aria-valuenow="') + pc + '" aria-valuemin="0" aria-valuemax="100"><i style="inline-size:' + pc + '%"></i></div><div class="row">' +
      (nx ? '<a class="btn btn-main" href="' + M.surahUrl(nx.n) + M.t('">اقرأ سورة ', '">Lire la sourate ') + nx.name + '</a>' : M.t('<strong>أتممت القرآن كاملًا، تقبّل الله منك.</strong>', '<strong>Vous avez terminé le Coran, qu\'Allah l\'accepte de vous.</strong>')) + (d.length ? M.t('<button class="btn" id="again">ابدأ ختمة جديدة</button>', '<button class="btn" id="again">Commencer une nouvelle khatma</button>') : '') + '</div>';
    if (d.length) M.$('#again').onclick = function () { if (confirm(M.t('سيُمحى تقدّم الختمة الحالية. هل تبدأ ختمة جديدة؟', 'La progression actuelle sera effacée. Commencer une nouvelle khatma ?'))) { M.store.set('done', []); draw(); } };
    var L = M.saved.all();
    M.$('#list').innerHTML = L.length ? Object.keys(N).map(function (t) {
      var I = L.filter(function (x) { return x.type === t; });
      return I.length ? '<section><h2>' + N[t] + '</h2>' + I.map(function (x) {
        return '<article class="saved">' + (t === 'ayah' ? M.verse.html(x.text, x.s, x.a) : '<p class="hadith-t">' + M.esc(x.text) + '</p>') + '<div class="row">' + (t === 'ayah' ? M.verse.button(x.s, x.a) : '') + '<a class="ref" href="' + url(x) + '">' + M.esc(x.title) + '</a><button class="tb" data-t="' + t + '" data-id="' + M.esc(x.id) + M.t('">إزالة</button></div></article>', '">Retirer</button></div></article>');
      }).join('') + '</section>' : '';
    }).join('') : M.t('<div class="state"><p><strong>لا محفوظات بعد.</strong><br>اضغط علامة الحفظ بجانب أي آية أو حديث أو ذكر لتجده هنا.</p><a class="btn" href="', '<div class="state"><p><strong>Aucun favori pour l\'instant.</strong><br>Appuyez sur le marque-page à côté d\'un verset, d\'un hadith ou d\'une invocation pour le retrouver ici.</p><a class="btn" href="') + M.page('quran') + M.t('">افتح المصحف</a></div>', '">Ouvrir le Coran</a></div>');
    M.$$('.saved', M.$('#list')).forEach(function (c) {
      var b = M.$('[data-t]', c), p = M.$('.hadith-t', c), row = M.$('.row', c); if (!p) return;
      var x = L.find(function (y) { return y.type === b.dataset.t && String(y.id) === b.dataset.id; }), ar = /[\u0621-\u064a]/.test(x.text), n = parseInt(String(x.id).replace(/\D/g, ''), 10);
      var rec = ar && (x.type === 'dhikr' ? !(x.c === 'evening' && [77, 80, 81, 89, 90].indexOf(n) > -1) : x.b === 'nawawi');
      M.voice.attach(row, p, { type: rec ? x.type : '', id: n, lang: rec ? '' : ar ? 'ar' : 'fr', label: rec ? M.t('استمع', 'Écouter') : M.t('استمع (صوت آلي)', 'Écouter (voix automatique)') });
    });
  }
  M.$('#list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    var x = M.saved.all().find(function (y) { return y.type === b.dataset.t && String(y.id) === b.dataset.id; }); if (x) { M.saved.toggle(x); draw(); }
  });
  draw();
})();
