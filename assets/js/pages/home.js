/* Accueil : ciel calculé d'après la vraie hauteur du soleil, prochaine prière, verset et hadith du jour */
(function () {
  var sky = M.$('#sky'), city, shown = null, day, alt = [], top = 1, low = -1, HORIZON = 80, PEAK = 16;
  /* Couleurs du ciel selon la hauteur du soleil : [degrés, haut, milieu, horizon] */
  var TINTS = [
    [-18, '#071226', '#122546', '#24406a'], [-11, '#0c1b3a', '#2a3766', '#665683'], [-4, '#1a2c5b', '#5b4a7a', '#d2876c'],
    [2, '#1d4a78', '#62597f', '#eea45c'], [13, '#13587d', '#2a7690', '#e6d3a0'], [35, '#0c5a80', '#1f7a98', '#a5d6dc']
  ];
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function tint(h) {
    var a = TINTS[0], b = TINTS[TINTS.length - 1];
    if (h <= a[0]) b = a; else if (h >= b[0]) a = b;
    else for (var i = 1; i < TINTS.length; i++) if (h <= TINTS[i][0]) { a = TINTS[i - 1]; b = TINTS[i]; break; }
    var k = a === b ? 0 : (h - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map(function (c) { var x = rgb(a[c]), y = rgb(b[c]); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * k); }).join(',') + ')'; });
  }
  function X(min) { return M.fr ? min / 14.4 : 100 - min / 14.4; } /* la journée suit le sens de lecture */
  function Y(h) { return h >= 0 ? HORIZON - (HORIZON - PEAK) * h / top : HORIZON + 18 * h / low; }
  function altAt(min) { return M.sun.altitude(day.y, day.m, day.d, min, city); }

  function buildDay() {
    var n = M.sun.now(city.tz); day = { y: n.y, m: n.m, d: n.d };
    alt = []; for (var i = 0; i <= 1440; i += 20) alt.push(altAt(i));
    top = Math.max.apply(0, alt); low = Math.min.apply(0, alt);
    M.$('#curve').setAttribute('d', alt.map(function (h, i) { return (i ? 'L' : 'M') + X(i * 20).toFixed(2) + ' ' + Y(h).toFixed(2); }).join(''));
    var t = M.sun.times(day.y, day.m, day.d, city);
    M.$('#marks').innerHTML = M.sun.KEYS.map(function (k) { return '<i data-k="' + k + '" style="left:' + X(t[k]) + '%;top:' + Math.min(HORIZON, Y(altAt(t[k]))) + '%"></i>'; }).join('');
    M.$('#strip').innerHTML = M.sun.KEYS.map(function (k) { return '<li><button data-k="' + k + '" data-min="' + t[k] + '"><span>' + M.sun.NAMES[k] + '</span><b>' + M.sun.hm(t[k]) + '</b></button></li>'; }).join('');
    M.$('#date').textContent = M.sun.greg(day) + M.t('، الموافق ', ', soit le ') + M.sun.hijri(day);
    moon(M.sun.hijriDay(day));
  }
  function moon(d) {
    /* Phase du jour hégirien : croissant, pleine lune, puis décroissance */
    var p = d / 29.53, k = Math.cos(2 * Math.PI * p), right = p < 0.5, r = 20;
    M.$('#moon path').setAttribute('d', 'M24 4 A' + r + ' ' + r + ' 0 0 ' + (right ? 1 : 0) + ' 24 44 A' + (r * Math.abs(k)).toFixed(1) + ' ' + r + ' 0 0 ' + ((k > 0) === right ? 0 : 1) + ' 24 4Z');
  }
  function paint(min) {
    var h = altAt(min), c = tint(h);
    sky.style.setProperty('--s1', c[0]); sky.style.setProperty('--s2', c[1]); sky.style.setProperty('--s3', c[2]);
    sky.style.setProperty('--stars', Math.max(0, Math.min(1, (-h - 5) / 10)));
    var sun = M.$('#sun'), mo = M.$('#moon');
    sun.style.left = X(min) + '%'; sun.style.top = Y(h) + '%'; sun.style.opacity = h > -7 ? 1 : 0;
    mo.style.opacity = h < -7 ? 1 : 0; mo.style.left = X(min) + '%';
    M.$('#lamps').style.opacity = h < 0 ? 1 : 0;
  }
  function tick() {
    var nx = M.sun.next(city), l = nx.left;
    if (nx.now.d !== day.d) buildDay();
    M.$('#next-name').textContent = M.t('تبقّى على صلاة ', 'Prochaine prière : ') + M.sun.NAMES[nx.key] + (nx.tomorrow ? M.t(' غدًا', ' (demain)') : '');
    M.$('#left').textContent = M.pad(Math.floor(l / 3600)) + ':' + M.pad(Math.floor(l % 3600 / 60)) + ':' + M.pad(l % 60);
    M.$$('#strip button').forEach(function (b) {
      b.classList.toggle('next', b.dataset.k === nx.key); b.setAttribute('aria-pressed', shown === b.dataset.k);
    });
    if (!shown) paint(nx.now.min + nx.now.sec / 60);
  }
  M.$('#strip').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    shown = shown === b.dataset.k ? null : b.dataset.k;
    if (shown) paint(+b.dataset.min);
    M.$('#to-now').hidden = !shown; tick();
  });
  M.$('#to-now').onclick = function () { shown = null; this.hidden = true; tick(); };
  function setCity() { city = M.city(); buildDay(); tick(); dhikr(); }
  M.$('#city').innerHTML = M.cityOptions();
  M.$('#city').onchange = function () { M.store.set('city', this.value); setCity(); };

  /* Adhkar proposés selon l'heure */
  function dhikr() {
    var n = M.sun.now(city.tz).min, t = M.sun.times(day.y, day.m, day.d, city), x;
    if (n >= t.isha || n < t.fajr) x = [28, M.t('أذكار النوم', 'Adhkar du sommeil'), M.t('حان وقت الراحة، فاختم يومك بذكر الله.', 'C\'est l\'heure du repos : terminez la journée par le rappel d\'Allah.')];
    else if (n < t.dhuhr) x = ['morning', M.t('أذكار الصباح', 'Adhkar du matin'), M.t('ابدأ يومك بذكر الله، مع عدّاد لكل ذكر.', 'Commencez la journée par le rappel d\'Allah, avec un compteur pour chaque invocation.')];
    else if (n >= t.asr) x = ['evening', M.t('أذكار المساء', 'Adhkar du soir'), M.t('وقت أذكار المساء من العصر إلى الليل.', 'C\'est le moment des adhkar du soir, de l\'Asr à la nuit.')];
    else x = [25, M.t('أذكار بعد الصلاة', 'Adhkar après la prière'), M.t('ما يُقال بعد السلام من الفريضة.', 'Ce que l\'on dit après le salut final de la prière obligatoire.')];
    M.$('#dhikr').innerHTML = '<h2>' + x[1] + '</h2><p>' + x[2] + '</p><a class="btn" href="' + M.page('adhkar') + '?c=' + x[0] + M.t('">افتح ', '">Ouvrir : ') + x[1] + '</a>';
  }
  setCity(); setInterval(tick, 1000);

  /* Reprise de lecture */
  M.wird.panel(M.$('#wird'));
  var at = M.store.get('book', 0);
  if (at > 1) M.$('#go-read').textContent = M.t('تابع المصحف من الصفحة ', 'Reprendre le mushaf, page ') + at;

  /* Passages à réviser aujourd'hui */
  var due = M.hifz.due().length;
  if (due) M.$('#hifz-due').textContent = M.fr ? due + (due > 1 ? ' passages à réviser' : ' passage à réviser') + ' aujourd\'hui.' : 'للمراجعة اليوم: ' + M.hifz.parts(due) + '.';

  /* Verset et hadith du jour */
  var A = [[2, 286], [13, 28], [94, 5], [39, 53], [65, 3], [2, 152], [14, 7], [29, 69], [17, 23], [49, 13], [16, 97], [20, 114], [2, 186], [40, 60], [33, 41], [59, 18], [25, 63], [31, 18], [3, 159], [2, 153], [16, 90], [49, 10], [3, 200], [41, 34], [57, 4], [64, 11], [2, 261], [35, 5], [50, 16], [99, 7], [28, 77]];
  var nday = Math.floor(Date.UTC(day.y, day.m - 1, day.d) / 864e5), v = A[nday % A.length], vb = M.$('#verse');
  function verse() {
    M.loading(vb);
    M.api.ayah(v[0], v[1]).then(function (r) {
      var ref = M.t('سورة ', 'Sourate ') + M.surahs[v[0] - 1].name + M.t('، الآية ', ', verset ') + v[1];
      vb.innerHTML = M.verse.html(r.text, v[0], v[1]) + '<p class="taf-line">' + M.esc(M.fr ? r.fr : r.tafsir) + '</p><div class="row"><span class="ref">' + ref + '</span>' +
        M.verse.button(v[0], v[1]) + '<a class="btn" href="' + M.surahUrl(v[0], v[1]) + M.t('">اقرأها في سورتها</a><button class="ib" data-v="copy" aria-label="نسخ الآية" title="نسخ">', '">Lire dans la sourate</a><button class="ib" data-v="copy" aria-label="Copier le verset" title="Copier">') + M.icon('copy') + '</button></div>';
      M.$('[data-v=copy]', vb).onclick = function () { M.copy('﴿' + r.text + '﴾ [' + ref + ']'); };
    }, function () { M.failed(vb, verse); });
  }
  verse();
  var hb = M.$('#hadith');
  function hadith() {
    M.loading(hb);
    M.api.hadiths('nawawi', M.fr ? 'fra' : 'ara').then(function (L) {
      var h = L[nday % L.length];
      hb.innerHTML = '<p class="hadith-t clamp">' + M.esc(M.cleanHadith(h.text)) + M.t('</p><div class="row"><span class="ref">الأربعون النووية، الحديث ', '</p><div class="row"><span class="ref">40 hadiths de Nawawi, hadith ') + h.n + '</span><a class="btn" href="' + M.page('hadith') + '#h' + h.n + M.t('">اقرأ الحديث كاملًا</a></div>', '">Lire le hadith en entier</a></div>');
      var ht = M.$('.hadith-t', hb), hr = M.$('.row', hb); M.voice.attach(hr, ht, { type: M.fr ? '' : 'hadith', id: h.n, lang: M.fr ? 'fr' : '', label: M.t('استمع', 'Écouter (voix automatique)'), reveal: function () { ht.classList.remove('clamp'); } });
    }, function () { M.failed(hb, hadith); });
  }
  hadith();
  M.$('#quick').addEventListener('click', function (e) { var b = e.target.closest('[data-play]'); if (b) M.player.play(+b.dataset.play); });
  M.$('#quick').innerHTML = [1, 18, 36, 55, 56, 67, 112, 114].map(function (n) {
    var s = M.surahs[n - 1];
    return '<li><a class="sura" href="' + M.surahUrl(n) + '">' + M.star(n) + '<span class="sura-name">' + s.name + '</span><span class="sura-meta">' + M.ayahCount(s.ayahs) + '</span></a><button class="ib" data-play="' + n + M.t('" aria-label="استمع إلى سورة ', '" aria-label="Écouter la sourate ') + s.name + M.t('" title="استمع">', '" title="Écouter">') + M.icon('play') + '</button></li>';
  }).join('');
})();
