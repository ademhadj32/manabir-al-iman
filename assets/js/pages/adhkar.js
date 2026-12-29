/* Hisn al-Muslim avec compteurs, et tasbih */
(function () {
  var list = M.$('#list'), body = M.$('#body'), today = new Date().toDateString();
  /* Nettoie la mise en forme de la source, sans changer les mots */
  function clean(t) { return t.replace(/\(\(|\)\)/g, '').replace(/\s+([،.:])/g, '$1').replace(/\s+/g, ' ').replace(/^\((.*)\)$/, '$1').trim(); }
  function repeat(x) {
    if (x.repeat > 1) return x.repeat;
    var n = M.norm(x.text), R = [['مائه مره', 100], ['عشر مرات', 10], ['سبع مرات', 7], ['اربع مرات', 4], ['ثلاث مرات', 3]];
    for (var i = 0; i < R.length; i++) if (n.indexOf(R[i][0]) > -1) return R[i][1];
    return 1;
  }
  /* Le chapitre 27 mêle matin et soir : on le sépare en suivant les indications de la source elle-même */
  var V = '[\\u064b-\\u0652\\u0670]*';
  function re(w) { return new RegExp(w.split('').join(V) + V, 'g'); }
  function forTime(L, t) {
    var out = [];
    L.forEach(function (x) {
      if (t === 'morning' && x.id === 97 || t === 'evening' && [93, 94, 95].indexOf(x.id) > -1) return;
      var br = [], text = x.text.replace(/\[([^\]]*)\]/g, function (_, b) { br.push(b); return ''; });
      if (t === 'evening') {
        if (x.id === 78 || x.id === 89) text = br[0].replace(/^[^:]*:\s*/, '');
        else if (x.id === 77) {
          text = text.replace(re('أصبحنا'), 'أَمْسَيْنَا').replace(re('وأصبح'), 'وَأَمْسَى');
          var night = br.map(function (b) { return b.replace(/^[^:]*:\s*/, ''); }).filter(function (b) { return M.norm(b).indexOf('الليله') > -1; })[0];
          if (night) text = text.replace(new RegExp(re('رب').source + '\\s+' + re('أسألك').source + '[\\s\\S]*?' + re('بعده').source + '\\s*،[\\s\\S]*?' + re('بعده').source), night.replace(/[.\s]+$/, ''));
        }
        else if (x.id === 80) text = text.replace(re('أصبحت'), 'أَمْسَيْتُ');
        else if (x.id === 81) text = text.replace(re('أصبح'), 'أَمْسَى');
        else if (x.id === 90) text = text.replace(re('أصبحنا'), 'أَمْسَيْنَا');
      }
      text = text.replace(/\([^()]*إذا (أصبح|أمسى)[^()]*\)/g, '');
      out.push({ id: x.id, k: t[0] + x.id, text: text, repeat: repeat(x) });
    });
    return out;
  }
  function counts() { var c = M.store.get('counts', {}); return c.day === today ? c : { day: today }; }

  function menu(q) {
    var k = M.normName(q || ''), cur = M.param('c');
    list.innerHTML = M.hisnGroups.map(function (g) {
      var items = g[1].filter(function (x) { return !k || M.normName(x[1]).indexOf(k) > -1; });
      return items.length ? '<h3>' + g[0] + '</h3><ul>' + items.map(function (x) { return '<li><a href="?c=' + x[0] + '"' + (String(x[0]) === cur ? ' aria-current="page"' : '') + '>' + x[1] + '</a></li>'; }).join('') + '</ul>' : '';
    }).join('') || M.t('<p class="note">لا يوجد باب بهذا الاسم. جرّب كلمة مثل «السفر» أو «النوم».</p>', '<p class="note">Aucun chapitre à ce nom. Essayez « voyage » ou « sommeil ».</p>');
  }
  M.$('#q').oninput = function () { menu(this.value); };

  function open(id) {
    M.voice.stop();
    var ch = M.hisnIndex.find(function (x) { return String(x[0]) === id; }), vid = M.videos.adhkar[id], split = id === 'morning' || id === 'evening';
    if (!ch) return;
    document.title = ch[1] + M.t('، منابر الإيمان', ', Manabir Al-Iman');
    M.loading(body);
    M.api.hisn(split ? 27 : id).then(function (L) {
      L = split ? forTime(L, id) : L.map(function (x) { return { id: x.id, k: x.id, text: x.text, repeat: repeat(x) }; });
      body.innerHTML = '<div class="dh-head"><h2>' + ch[1] + '</h2><button class="btn h-play" id="all">' + M.icon('play') + '<span>' + M.t('استمع إلى الباب كله', 'Tout écouter') + '</span></button><button class="tb" id="reset">' + M.icon('reset') + M.t('ابدأ من جديد</button></div><div class="bar" role="progressbar" aria-label="التقدّم" aria-valuemin="0" aria-valuemax="', 'Recommencer</button></div><div class="bar" role="progressbar" aria-label="Progression" aria-valuemin="0" aria-valuemax="') + L.length + '"><i></i></div>' +
        L.map(function (x) {
          return '<article class="dhikr" data-id="' + x.k + '" data-n="' + x.repeat + '"><p lang="ar" dir="rtl">' + M.esc(clean(x.text)) + '</p>' + (M.fr && M.dhikrFr[x.id] ? '<p class="dh-fr">' + M.dhikrFr[x.id] + '</p>' : '') + '<div class="row"><button class="count"><b></b><span></span></button>' +
            M.t('<button class="ib" data-do="save" aria-label="حفظ الذكر" title="حفظ" aria-pressed="', '<button class="ib" data-do="save" aria-label="Enregistrer cette invocation" title="Enregistrer" aria-pressed="') + M.saved.has('dhikr', x.k) + '">' + M.icon('save') + M.t('</button><button class="ib" data-do="copy" aria-label="نسخ الذكر" title="نسخ">', '</button><button class="ib" data-do="copy" aria-label="Copier cette invocation" title="Copier">') + M.icon('copy') + '</button></div></article>';
        }).join('') + (M.fr && L.some(function (x) { return M.dhikrFr[x.id]; }) ? '<p class="note">Le français donne le sens approché, pour comprendre. L\'invocation se dit en arabe.</p>' : '') +
        (vid ? '<h2 class="vid-h">' + M.t('استمع إليها', 'Les écouter') + '</h2>' + M.video(vid[0], vid[1], vid[2]) : '');
      function paint() {
        var c = counts(), done = 0;
        M.$$('.dhikr', body).forEach(function (a) {
          var n = +a.dataset.n, k = c[a.dataset.id] || 0, left = Math.max(0, n - k), b = M.$('.count', a);
          if (!left) done++;
          a.classList.toggle('done', !left); b.disabled = !left;
          M.$('b', b).textContent = left || ''; M.$('span', b).innerHTML = left ? (n > 1 ? M.t('متبقٍّ من ', 'restants sur ') + n : M.t('قلته', 'Je l\'ai dite')) : M.icon('check') + M.t('تم', 'Terminé');
        });
        M.$('.bar i', body).style.inlineSize = done / L.length * 100 + '%';
        M.$('.bar', body).setAttribute('aria-valuenow', done);
      }
      paint();
      /* Écoute : la voix éclaire chaque mot, et un clic sur un mot y place la voix */
      var cards = M.$$('.dhikr', body), all = false, plays = [];
      function next(i) { return function () { if (!all) return; for (i++; i < plays.length; i++) if (plays[i]) { cards[i].scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return plays[i].start(0); } all = false; }; }
      cards.forEach(function (c, i) {
        var x = L[i], row = M.$('.row', c), ar = M.$('[lang=ar]', c), fr = M.$('.dh-fr', c);
        if (fr) M.voice.attach(row, fr, { lang: 'fr', label: 'Français (voix automatique)' });
        /* L'enregistrement de ces invocations dit la version du matin */
        var morning = id === 'evening' && [77, 80, 81, 89, 90].indexOf(x.id) > -1;
        plays[i] = morning ? M.voice.attach(row, ar, { lang: 'ar', label: M.t('استمع (صوت آلي)', 'Arabe (voix automatique)'), end: next(i) }) : M.voice.attach(row, ar, { type: 'dhikr', id: x.id, label: M.t('استمع', 'Écouter en arabe'), end: next(i) });
        if (morning && !plays[i]) row.insertAdjacentHTML('afterend', '<p class="note">' + M.t('التسجيل المتوفر لهذا الذكر بصيغة الصباح فقط.', 'Pour cette invocation, seul l\'enregistrement du matin existe.') + '</p>');
      });
      body.insertAdjacentHTML('beforeend', '<p class="note">' + M.t('التسجيلات: ', 'Enregistrements : ') + '<a href="https://www.hisnmuslim.com" target="_blank" rel="noopener">hisnmuslim.com</a>.</p>');
      M.$('#all').onclick = function () { M.voice.stop(); var f = plays.findIndex(Boolean); all = true; if (f > -1) { cards[f].scrollIntoView({ block: 'center' }); plays[f].start(0); } };
      body.onclick = function (e) {
        var a = e.target.closest('.dhikr'), c = counts();
        if (e.target.closest('#reset')) { L.forEach(function (x) { delete c[x.k]; }); M.store.set('counts', c); return paint(); }
        if (!a) return;
        var x = L.find(function (y) { return String(y.k) === a.dataset.id; }), d = e.target.closest('[data-do]');
        if (d && d.dataset.do === 'copy') return M.copy(clean(x.text));
        if (d) return d.setAttribute('aria-pressed', M.saved.toggle({ type: 'dhikr', id: x.k, title: ch[1], text: clean(x.text), c: id }));
        if (e.target.closest('.count')) {
          c[x.k] = (c[x.k] || 0) + 1; M.store.set('counts', c); paint();
          if (navigator.vibrate) navigator.vibrate(15);
          if (c[x.k] >= +a.dataset.n) { var nx = a.nextElementSibling; if (nx && nx.className === 'dhikr') nx.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }
        }
      };
    }, function () { M.failed(body, function () { open(id); }); });
  }

  /* Tasbih */
  var T = M.store.get('tasbih', { n: 0, p: 0, goal: 33 }), P = [M.t('سبحان الله', 'Subhan Allah'), M.t('الحمد لله', 'Al-hamdu lillah'), M.t('الله أكبر', 'Allahu akbar'), M.t('لا إله إلا الله', 'La ilaha illa Allah'), M.t('أستغفر الله', 'Astaghfirullah'), M.t('اللهم صلِّ على محمد', 'Allahumma salli ala Muhammad')];
  var ring = M.$('#ring'), len = 2 * Math.PI * 92;
  M.$('#phrase').innerHTML = P.map(function (x, i) { return '<option value="' + i + '"' + (i === T.p ? ' selected' : '') + '>' + x + '</option>'; }).join('');
  M.$('#goal').value = String(T.goal);
  function beads() {
    M.store.set('tasbih', T);
    M.$('#t-n').textContent = T.n; M.$('#t-p').textContent = P[T.p];
    var k = T.goal ? (T.n % T.goal || (T.n ? T.goal : 0)) / T.goal : 0;
    ring.style.strokeDasharray = len; ring.style.strokeDashoffset = len * (1 - k);
  }
  M.$('#tap').onclick = function () {
    T.n++; beads();
    if (navigator.vibrate) navigator.vibrate(T.goal && T.n % T.goal === 0 ? [60, 40, 60] : 12);
    if (T.goal && T.n % T.goal === 0) M.toast(M.t('أتممت ', 'Objectif atteint : ') + T.goal + M.t(' تسبيحة', ' tasbihs'));
  };
  M.$('#t-reset').onclick = function () { T.n = 0; beads(); };
  M.$('#phrase').onchange = function () { T.p = +this.value; T.n = 0; beads(); };
  M.$('#goal').onchange = function () { T.goal = +this.value; T.n = 0; beads(); };
  beads();

  var c = M.param('c') === '27' ? 'morning' : M.param('c');
  menu(); if (c) open(c);
  document.body.classList.toggle('has-chapter', !!c);
})();
