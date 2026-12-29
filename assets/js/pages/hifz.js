/* Mémoriser le Coran. Sans paramètre : révisions du jour et choix d'un passage.
   ?s=&f=&t= : le passage, qu'on écoute en boucle puis dont on cache les mots. */
(function () {
  var H = M.hifz, root = M.$('#hifz'), s = parseInt(M.param('s'), 10) || 0;
  function opts(L, on) { return L.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === on ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); }
  function range(f, t) { return f === t ? M.t('الآية ', 'verset ') + f : M.t('الآيات ', 'versets ') + f + '–' + t; }
  function sura(n) { return M.t('سورة ', 'Sourate ') + M.surahs[n - 1].name; }
  function len() { return M.store.get('hifz.len', 5); }
  function end(n, f, l) { return Math.min(M.surahs[n - 1].ayahs, f + (l || len()) - 1); }
  function follow(n) { var f = H.next(n) || 1; return H.url(n, f, end(n, f)); }

  if (s >= 1 && s <= 114) lesson(); else home();

  /* ---------- Accueil de la mémorisation ---------- */
  function home() {
    var cur = M.store.get('hifz.last', 114);
    root.innerHTML = '<div class="wrap page-head"><h1>' + M.t('حفظ القرآن الكريم', 'Mémoriser le Coran') + '</h1><p>' +
      M.t('استمع إلى المقطع مكرّرًا، ثم أخفِ كلماته شيئًا فشيئًا حتى تقرأه من حفظك.', 'Écoutez un passage en boucle, puis cachez ses mots peu à peu jusqu\'à le réciter de mémoire.') + '</p></div>' +
      '<div class="wrap"><section id="hz-due" class="block"></section><section class="block"><div class="block-h"><h2>' + M.t('ابدأ مقطعًا', 'Commencer un passage') + '</h2></div>' +
      '<form class="tools" id="hz-new"><label class="pick"><span>' + M.t('السورة', 'Sourate') + '</span><select name="s">' + opts(M.surahs.map(function (x) { return [x.n, x.n + '. ' + x.name]; }), cur) + '</select></label>' +
      '<label class="pick"><span>' + M.t('من الآية', 'À partir du verset') + '</span><select name="f"></select></label>' +
      '<label class="pick"><span>' + M.t('عدد الآيات', 'Nombre de versets') + '</span><select name="l">' + opts([1, 2, 3, 5, 7, 10, 15, 20].map(function (n) { return [n, n]; }), len()) + '</select></label>' +
      '<button class="btn btn-main">' + M.t('ابدأ', 'Commencer') + '</button></form></section>' +
      '<section class="block" id="hz-mine"></section>' +
      '<section class="block"><div class="block-h"><h2>' + M.t('سور قصيرة للبداية', 'Sourates courtes pour débuter') + '</h2></div><ul class="suras">' + [1, 112, 113, 114, 108, 103, 110, 111, 109, 105, 106, 97].map(card).join('') + '</ul></section></div>';
    var F = M.$('#hz-new');
    function from() { var n = +F.s.value; F.f.innerHTML = opts(Array.from({ length: M.surahs[n - 1].ayahs }, function (_, i) { return [i + 1, i + 1]; }), H.next(n) || 1); }
    from(); F.s.onchange = from;
    F.onsubmit = function (e) { e.preventDefault(); M.store.set('hifz.len', +F.l.value); location.href = H.url(+F.s.value, +F.f.value, end(+F.s.value, +F.f.value, +F.l.value)); };
    lists(); window.addEventListener('pageshow', lists);
    M.$('#hz-mine').addEventListener('click', function (e) {
      var b = e.target.closest('[data-del]'); if (!b) return;
      var k = b.dataset.del.split(':').map(Number);
      if (confirm(M.t('هل تحذف هذا المقطع من محفوظاتك؟', 'Retirer ce passage de votre mémorisation ?'))) { H.remove(k[0], k[1], k[2]); lists(); }
    });
  }
  function card(n) {
    var S = M.surahs[n - 1], k = H.count(n);
    return '<li><a class="sura" href="' + follow(n) + '">' + M.star(n) + '<span class="sura-name">' + S.name + '</span><span class="sura-meta">' + (k ? M.t('حفظت ' + k + ' من ' + S.ayahs, k + ' sur ' + S.ayahs + ' appris') : M.ayahCount(S.ayahs)) + '</span></a></li>';
  }
  function lists() {
    var due = H.due(), L = H.all(), by = {}, total = 0;
    M.$('#hz-due').innerHTML = !L.length ? '' : '<div class="block-h"><h2>' + M.t('مراجعة اليوم', 'À réviser aujourd\'hui') + '</h2></div>' + (due.length ?
      '<ul class="hz-list">' + due.map(function (p) { return '<li><span><b>' + sura(p.s) + '</b>' + range(p.f, p.t) + '</span><a class="btn btn-main" href="' + H.url(p.s, p.f, p.t, 3) + '">' + M.t('راجع', 'Réviser') + '</a></li>'; }).join('') + '</ul>' :
      '<p class="note">' + M.t('لا مراجعة اليوم. موعدك القادم ', 'Rien à réviser aujourd\'hui. Prochaine révision ') + H.when(L.map(function (p) { return p.due; }).sort()[0]) + '.</p>');
    L.forEach(function (p) { (by[p.s] = by[p.s] || []).push(p); });
    var keys = Object.keys(by); keys.forEach(function (n) { total += H.count(+n); });
    M.$('#hz-mine').innerHTML = !L.length ? '' : '<div class="block-h"><h2>' + M.t('محفوظاتي', 'Ce que j\'ai appris') + '</h2><span class="ref">' + M.t(total + ' من 6236 آية', total + ' versets sur 6236') + '</span></div>' + keys.map(function (n) {
      var S = M.surahs[n - 1], k = H.count(+n), nx = H.next(+n);
      return '<details class="hz-s"><summary><b>' + S.name + '</b><span>' + k + M.t(' من ', ' sur ') + S.ayahs + '</span><span class="bar"><i style="inline-size:' + (k / S.ayahs * 100) + '%"></i></span></summary><ul class="hz-list">' +
        by[n].sort(function (a, b) { return a.f - b.f; }).map(function (p) {
          return '<li><span><b>' + range(p.f, p.t) + '</b>' + (p.lv ? M.t('المراجعة ', 'Révision ') + H.when(p.due) : M.t('يحتاج إلى إعادة الحفظ', 'À réapprendre')) + '</span><a class="btn" href="' + H.url(p.s, p.f, p.t, 3) + '">' + M.t('راجع', 'Réviser') + '</a><button class="ib" data-del="' + p.s + ':' + p.f + ':' + p.t + '" aria-label="' + M.t('حذف المقطع ', 'Retirer le passage ') + p.f + '–' + p.t + '" title="' + M.t('حذف', 'Retirer') + '">' + M.icon('close') + '</button></li>';
        }).join('') + '</ul>' + (nx ? '<a class="btn" href="' + H.url(+n, nx, end(+n, nx)) + '">' + M.t('تابع من الآية ', 'Continuer au verset ') + nx + '</a>' : '<p class="note">' + M.t('أتممت حفظ هذه السورة، بارك الله لك.', 'Vous connaissez toute cette sourate, qu\'Allah vous bénisse.') + '</p>') + '</details>';
    }).join('');
  }

  /* ---------- Un passage ---------- */
  function lesson() {
    var S = M.surahs[s - 1], f = Math.min(S.ayahs, Math.max(1, parseInt(M.param('f'), 10) || H.next(s) || 1)), t = Math.min(S.ayahs, Math.max(f, parseInt(M.param('t'), 10) || end(s, f)), f + 39);
    var mode = Math.min(3, Math.max(0, parseInt(M.param('m'), 10) || 0)), turn = 0, helps = 0, data = null, cur = { a: 0, w: 0 };
    var each = M.store.get('hifz.each', 1), times = M.store.get('hifz.times', 3);
    M.store.set('hifz.last', s); M.voice.stop();
    document.title = M.t('حفظ سورة ', 'Mémoriser ') + S.name + M.t('، منابر الإيمان', ', Manabir Al-Iman');
    var N = [1, 2, 3, 5, 7, 10, 20].map(function (n) { return [n, M.fr ? n + ' fois' : n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n + (n > 10 ? ' مرة' : ' مرات')]; });
    root.innerHTML = '<div class="wrap"><div class="sura-head">' + M.star(s) + '<div><h1>' + sura(s) + '</h1><p>' + range(f, t) + '</p></div><div class="sura-act"><a class="btn" href="' + M.page('hifz') + '">' + M.t('كل محفوظاتي', 'Tous mes passages') + '</a></div></div></div>' +
      '<div class="wrap"><div class="tools hz-set"><label class="pick"><span>' + M.t('تكرار كل آية', 'Répéter chaque verset') + '</span><select id="hz-each">' + opts(N, each) + '</select></label>' +
      '<label class="pick"><span>' + M.t('تكرار المقطع', 'Répéter le passage') + '</span><select id="hz-times">' + opts(N.concat([[0, M.t('بلا توقف', 'Sans arrêt')]]), times) + '</select></label>' +
      '<label class="pick"><span>' + M.t('القارئ', 'Récitateur') + '</span><select id="hz-rec">' + M.reciterOptions() + '</select></label></div></div>' +
      '<div class="reader-bar"><div class="wrap reader-tools"><fieldset class="seg"><legend class="vh">' + M.t('ما يظهر من النص', 'Ce qui reste visible') + '</legend>' +
      [M.t('النص كله', 'Tout le texte'), M.t('نصف الكلمات', 'Un mot sur deux'), M.t('أول كلمة', 'Le premier mot'), M.t('من الحفظ', 'De mémoire')].map(function (x, i) { return '<label><input type="radio" name="hm" value="' + i + '"' + (i === mode ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</fieldset></div></div>' +
      '<div class="wrap"><p class="hint" id="hz-hint"></p><div id="hz-text" class="reader"></div><section id="hz-rate" class="hz-rate" hidden></section></div>' +
      '<div class="hz-act" id="hz-act" hidden><div class="wrap row"><button class="btn btn-main" data-h="listen"></button><button class="btn" data-h="word">' + M.t('اكشف كلمة', 'Montrer un mot') + '</button><button class="btn" data-h="verse">' + M.t('اكشف آية', 'Montrer un verset') + '</button><button class="tb" data-h="again">' + M.icon('reset') + '<span>' + M.t('أخفِ من جديد', 'Tout recacher') + '</span></button></div></div>';
    var box = M.$('#hz-text'), act = M.$('#hz-act'), rate = M.$('#hz-rate');
    box.style.setProperty('--q', M.store.get('size', 32) + 'px');
    function only() { return { from: f, to: t, each: each, times: times }; }
    function mine(st) { return st && st.surah === s && st.only && st.only.from === f && st.only.to === t; }

    /* --- Cacher et montrer --- */
    function hidden(i, a) { return mode === 3 || (mode === 2 && i > 1) || (mode === 1 && (i + a + turn) % 2 === 0); }
    function veil(e, on) { if (e.classList.contains('veil') === on) return; e.classList.toggle('veil', on); on ? e.setAttribute('aria-hidden', 'true') : e.removeAttribute('aria-hidden'); }
    function cover(host, after) { M.$$('.w', host).forEach(function (e) { var i = +e.dataset.w; if (i > (after || 0)) veil(e, hidden(i, +host.dataset.a)); }); }
    function coverAll() { M.$$('.v', box).forEach(function (v) { cover(v); }); }
    function hint() {
      M.$('#hz-hint').textContent = mode ? M.t('اقرأ من حفظك، واضغط على كلمة مخفية لتظهر. وإن شغّلت التلاوة ظهرت كل كلمة عند قراءتها.', 'Récitez à voix haute. Touchez un mot caché pour le voir. Si vous lancez la voix, chaque mot apparaît quand il est lu.') : M.t('استمع وكرّر مع القارئ. اضغط على أي كلمة لتبدأ التلاوة منها.', 'Écoutez et répétez avec le récitateur. Touchez un mot pour écouter à partir de lui.');
      ['word', 'verse', 'again'].forEach(function (k) { M.$('[data-h=' + k + ']', act).hidden = !mode; });
    }
    function setMode(m) { if (m === mode && m === 1) turn++; mode = m; helps = 0; hint(); coverAll(); note(); }
    M.$$('[name=hm]').forEach(function (r) { r.onchange = function () { setMode(+r.value); }; });
    function help() { helps++; note(); }
    function first() { return M.$('.w.veil', box); }
    function seen(e) { var r = e.getBoundingClientRect(); if (r.bottom > innerHeight - act.offsetHeight - 90 || r.top < 140) window.scrollBy({ top: r.top - innerHeight * .4, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }

    /* --- Note du passage --- */
    function note(done) {
      if (!data) return;
      rate.hidden = false;
      if (done !== undefined) {
        var due = H.due().filter(function (p) { return !(p.s === s && p.f === f && p.t === t); })[0], nx = t < S.ayahs && H.next(s, t + 1);
        rate.innerHTML = '<h2>' + (done ? M.t('سُجّل حفظك، بارك الله لك', 'C\'est noté, qu\'Allah vous bénisse') : M.t('لا بأس، أعد الاستماع', 'Ce n\'est pas grave, réécoutez')) + '</h2><p>' + (done ? M.t('مراجعتك القادمة ', 'Prochaine révision ') + H.when(H.find(s, f, t).due) + '.' : M.t('استمع إلى المقطع مرات أخرى ثم أخفِ كلماته تدريجيًا.', 'Écoutez encore le passage, puis cachez les mots petit à petit.')) + '</p><div class="row">' +
          (done ? (due ? '<a class="btn btn-main" href="' + H.url(due.s, due.f, due.t, 3) + '">' + M.t('المراجعة التالية: ', 'Révision suivante : ') + M.surahs[due.s - 1].name + '</a>' : '') + (nx ? '<a class="btn' + (due ? '' : ' btn-main') + '" href="' + H.url(s, nx, end(s, nx)) + '">' + M.t('المقطع التالي: ', 'Passage suivant : ') + range(nx, end(s, nx)) + '</a>' : '') + '<a class="btn" href="' + M.page('hifz') + '">' + M.t('كل محفوظاتي', 'Tous mes passages') + '</a>' : '<button class="btn btn-main" data-r="restart">' + M.t('أعد من البداية', 'Reprendre au début') + '</button>') + '</div>';
        return;
      }
      rate.innerHTML = '<h2>' + M.t('كيف كان حفظك؟', 'Comment était votre récitation ?') + '</h2><p>' + (mode && helps ? M.t('كلمات كشفتها: ', 'Mots que vous avez dû regarder : ') + helps + '.' : M.t('بجوابك يُحدَّد موعد المراجعة القادمة.', 'Votre réponse fixe la date de la prochaine révision.')) + '</p><div class="row"><button class="btn" data-r="2">' + M.t('حفظته جيدًا', 'Je le connais bien') + '</button><button class="btn" data-r="1">' + M.t('ترددت فيه', 'J\'ai hésité') + '</button><button class="btn" data-r="0">' + M.t('لم أحفظه بعد', 'Pas encore') + '</button></div>';
    }
    rate.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      if (b.dataset.r === 'restart') { M.$('[name=hm][value="0"]').checked = true; setMode(0); window.scrollTo({ top: 0 }); return; }
      H.rate(s, f, t, +b.dataset.r); if (mine(M.player.state())) M.player.pause(); note(+b.dataset.r);
    });

    /* --- Texte -> voix --- */
    function listen(a, w) { M.player.play(s, a || f, w || 0, only()); }
    box.addEventListener('click', function (e) {
      var w = e.target.closest('.w'); if (!w || String(getSelection())) return;
      if (w.classList.contains('veil')) { veil(w, false); help(); } else listen(+w.closest('.v').dataset.a, +w.dataset.w);
    });
    act.addEventListener('click', function (e) {
      var b = e.target.closest('[data-h]'); if (!b) return;
      var w = first(), st = M.player.state();
      ({
        listen: function () { if (mine(st)) M.player.toggle(); else listen(); },
        word: function () { if (w) { veil(w, false); seen(w); help(); } },
        verse: function () { if (w) { var v = w.closest('.v'); M.$$('.veil', v).forEach(function (x) { veil(x, false); }); seen(v); } },
        again: function () { if (mode === 1) turn++; helps = 0; coverAll(); note(); }
      })[b.dataset.h]();
    });
    M.$('#hz-each').onchange = function () { each = +this.value; M.store.set('hifz.each', each); if (mine(M.player.state())) M.player.range(only()); };
    M.$('#hz-times').onchange = function () { times = +this.value; M.store.set('hifz.times', times); if (mine(M.player.state())) { M.player.range(only()); button(); } };
    M.$('#hz-rec').onchange = function () { M.player.setReciter(this.value); };
    document.addEventListener('keydown', function (e) {
      if (e.code !== 'Space' || /INPUT|SELECT|TEXTAREA|BUTTON|^A$|SUMMARY/.test(e.target.tagName) || e.ctrlKey || e.metaKey || M.$('dialog[open]')) return;
      e.preventDefault(); M.$('[data-h=' + (mode ? 'word' : 'listen') + ']', act).click();
    });

    /* --- Voix -> texte --- */
    function button() {
      var st = M.player.state(), me = mine(st), on = me && st.playing;
      M.$('[data-h=listen]', act).innerHTML = M.icon(on ? 'pause' : 'play') + '<span>' + (on ? M.t('إيقاف', 'Pause') : M.t('استمع', 'Écouter')) + (me && times !== 1 ? ' (' + (st.pass + 1) + (times ? '/' + times : '') + ')' : '') + '</span>';
      var p = M.$('.player'); act.style.bottom = (p ? p.offsetHeight : 0) + 'px';
    }
    document.addEventListener('player', button); window.addEventListener('resize', button);
    document.addEventListener('playerword', function (e) {
      var d = e.detail, here = d && d.surah === s && d.ayah >= f && d.ayah <= t; if (!data) return;
      if (!here) { M.$$('.v', box).forEach(function (v) { v.classList.remove('live'); M.$$('.on,.past', v).forEach(function (x) { x.classList.remove('on', 'past'); }); }); cur = { a: 0, w: 0 }; return; }
      var host = M.$('[data-a="' + d.ayah + '"]', box);
      if (mode) { if (d.ayah < cur.a) coverAll(); else if (d.ayah === cur.a && d.word < cur.w) cover(host, Math.max(0, d.word)); }
      if (d.ayah !== cur.a) M.$$('.v', box).forEach(function (v) { v.classList.toggle('live', v === host); if (v !== host) M.$$('.on,.past', v).forEach(function (x) { x.classList.remove('on', 'past'); }); });
      M.$$('.w', host).forEach(function (x) { var i = +x.dataset.w; x.classList.toggle('on', i === d.word); x.classList.toggle('past', i < d.word); if (i <= d.word) veil(x, false); });
      cur = { a: d.ayah, w: d.word };
      var on = M.$('.w.on', host); if (on) seen(on);
    });

    function start() {
      M.loading(box);
      M.api.surah(s).then(function (d) {
        data = d.slice(f - 1, t);
        box.innerHTML = (f === 1 && s !== 1 && s !== 9 ? '<p class="basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>' : '') + data.map(function (v) {
          return '<div class="hz-v"><p class="q v" data-a="' + v.n + '">' + v.words.map(function (w, i) { return '<span class="w" data-w="' + (i + 1) + '">' + M.esc(w) + '</span>'; }).join(' ') + ' <span class="mark">\u06dd' + M.arDigits(v.n) + '</span></p>' + (M.fr ? '<p class="hz-tr" dir="ltr">' + M.esc(v.fr) + '</p>' : '') + '</div>';
        }).join('');
        act.hidden = false; hint(); coverAll(); button(); note();
        var pages = data.map(function (v) { return v.page; }).filter(function (p, i, L) { return L.indexOf(p) === i; });
        M.wird.watch(function () { return mode ? null : pages[0]; });
      }, function () { M.failed(box, start); });
    }
    start();
  }
})();
