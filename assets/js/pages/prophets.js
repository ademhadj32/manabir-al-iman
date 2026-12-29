/* Récits : une scène animée par prophète, une frise pour passer de l'un à l'autre, puis un quiz */
(function () {
  var P = M.prophets, cur = -1, job = 0, box = M.$('#story'), rail = M.$('#rail'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function first(p) { return p.name.replace(' عليه السلام', '').replace(/ \(.*/, ''); }
  rail.innerHTML = P.map(function (p, i) { return '<li><a href="#' + p.id + '">' + M.star(i + 1) + '<span>' + first(p) + '</span></a></li>'; }).join('');

  /* Amène la scène à l'écran, puis vérifie qu'elle est bien entière (sauf si le visiteur a bougé la page) */
  var moved = 0; ['wheel', 'touchmove', 'keydown'].forEach(function (e) { addEventListener(e, function () { moved = job; }, { passive: true }); });
  function show(id) {
    var s = M.$('#scene'); s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    setTimeout(function () { if (id !== job || moved === id) return; var r = s.getBoundingClientRect(); if (r.top < 70 || r.top > innerHeight * .75) s.scrollIntoView({ behavior: 'auto', block: 'center' }); }, 1300);
  }
  /* Hors de l'écran, la scène se met en pause */
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { M.$('#scene').classList.toggle('still', !e[e.length - 1].isIntersecting); }).observe(M.$('#scene'));

  function open(i, scroll) {
    i = (i + P.length) % P.length; if (i === cur) return;
    cur = i; var p = P[i], id = ++job, prev = P[(i + P.length - 1) % P.length], next = P[(i + 1) % P.length];
    var V = M.videos.prophets, v = V[M.fr ? 'fr' : 'ar'][p.id], other = M.fr && !v ? V.ar[p.id] : null;
    M.$('#scene').innerHTML = M.scene(p.id) + '<div class="sc-t"><h2 tabindex="-1">' + p.name + '</h2><p>' + p.people + '</p></div>';
    M.$('#sc-cap').textContent = M.sceneText(p.id);
    box.innerHTML = '<div class="st-main"><p class="st-text">' + p.text + '</p><div class="row st-row"></div><div class="p-verse"></div>' +
      '<p class="p-refs"><span>' + M.t('اقرأ قصته في القرآن:', 'Son histoire dans le Coran :') + '</span>' + p.refs.map(function (r) { return '<a href="' + M.surahUrl(r[0], r[1]) + '">' + M.surahs[r[0] - 1].name + ' ' + r[1] + '</a>'; }).join('') + '</p></div>' +
      '<aside>' + (v ? M.video(v[0], v[1], v[2]) : other ? M.video(other[0], 'Vidéo en arabe : ' + p.name, 'Cheikh Nabil Al-Awadi') : '') + '</aside>' +
      '<nav class="pn"><a class="btn" href="#' + prev.id + '">' + M.t('السابق: ', 'Précédent : ') + first(prev) + '</a><a class="btn btn-main" href="#' + next.id + '">' + M.t('التالي: ', 'Suivant : ') + first(next) + '</a></nav>';
    M.voice.stop(); M.voice.attach(M.$('.st-row', box), M.$('.st-text', box), { lang: M.fr ? 'fr' : 'ar', label: M.t('استمع إلى القصة (صوت آلي)', 'Écouter le récit (voix automatique)') });
    M.$$('a', rail).forEach(function (a, n) { n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    var on = M.$('[aria-current]', rail); rail.scrollTo({ left: on.offsetLeft - rail.clientWidth / 2 + on.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
    if (scroll) show(id);
    var vb = M.$('.p-verse', box), k = p.key;
    M.loading(vb, M.t('جارٍ تحميل الآية', 'Chargement du verset'));
    M.api.ayah(k[0], k[1]).then(function (r) {
      if (id !== job) return;
      vb.innerHTML = M.verse.html(r.text, k[0], k[1]) + (M.fr ? '<p class="taf-line">' + M.esc(r.fr) + '</p>' : '') + '<div class="row"><span class="ref">' + M.t('سورة ', 'Sourate ') + M.surahs[k[0] - 1].name + M.t('، الآية ', ', verset ') + k[1] + '</span>' + M.verse.button(k[0], k[1]) + '</div>';
    }, function () { if (id === job) vb.textContent = ''; });
  }
  function hash(e) { var i = P.findIndex(function (p) { return '#' + p.id === location.hash; }); if (i > -1) open(i, true); else if (!e) open(0); }
  window.addEventListener('hashchange', hash); hash();

  M.$('#q').oninput = function () {
    var k = M.normName(this.value), n = 0;
    M.$$('li', rail).forEach(function (li, i) { var p = P[i], on = !k || M.normName(p.name + ' ' + p.id + ' ' + p.people + ' ' + p.text).indexOf(k) > -1; li.hidden = !on; n += on; });
    M.$('#none').hidden = !!n;
  };
  /* Balayage du doigt sur la scène */
  var x0 = null, sc = M.$('#scene');
  sc.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  sc.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) location.hash = P[(cur + ((d > 0) !== M.fr ? 1 : -1) + P.length) % P.length].id; });

  /* --- Quiz --- */
  var Q = M.$('#quiz'), set, at, good;
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function start() { set = mix(M.quiz).slice(0, 8); at = good = 0; ask(); }
  function by(id) { return P.find(function (p) { return p.id === id; }); }
  function ask() {
    var q = set[at], opts = mix([q[1]].concat(mix(P.filter(function (p) { return p.id !== q[1]; })).slice(0, 3).map(function (p) { return p.id; })));
    Q.innerHTML = '<p class="qz-n">' + M.t('السؤال ', 'Question ') + (at + 1) + M.t(' من ', ' sur ') + set.length + '</p><h3 tabindex="-1">' + q[0] + '</h3><div class="qz-o">' + opts.map(function (o) { return '<button class="btn" data-o="' + o + '">' + by(o).name + '</button>'; }).join('') + '</div><div class="qz-a" role="status"></div>';
  }
  Q.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go === 'start') { start(); M.$('h3', Q).focus({ preventScroll: true }); return; }
    if (b.dataset.go === 'next') { at++; if (at < set.length) { ask(); M.$('h3', Q).focus({ preventScroll: true }); return; } return end(); }
    var q = set[at], ok = b.dataset.o === q[1]; good += ok;
    M.$$('.qz-o button', Q).forEach(function (x) { x.disabled = true; if (x.dataset.o === q[1]) x.classList.add('yes'); else if (x === b) x.classList.add('no'); });
    M.$('.qz-a', Q).innerHTML = '<p>' + (ok ? M.t('إجابة صحيحة.', 'Bonne réponse.') : M.t('الجواب: ', 'La réponse : ') + by(q[1]).name + '.') + ' <a href="' + M.surahUrl(q[2][0], q[2][1]) + '">' + M.t('اقرأ الدليل: ', 'Lire le verset : ') + M.surahs[q[2][0] - 1].name + ' ' + q[2][1] + '</a></p><button class="btn btn-main" data-go="next">' + (at + 1 < set.length ? M.t('السؤال التالي', 'Question suivante') : M.t('النتيجة', 'Voir le résultat')) + '</button>';
  });
  function end() {
    var best = Math.max(good, M.store.get('quiz', 0)); M.store.set('quiz', best);
    Q.innerHTML = '<h3 tabindex="-1">' + good + ' / ' + set.length + '</h3><p>' + (good === set.length ? M.t('ما شاء الله، كل الإجابات صحيحة.', 'Ma sha Allah, tout est juste.') : M.t('اقرأ القصص من جديد ثم أعد المحاولة.', 'Relisez les récits, puis réessayez.')) + ' ' + M.t('أفضل نتيجة لك: ', 'Votre meilleur score : ') + best + '.</p><button class="btn btn-main" data-go="start">' + M.t('العب من جديد', 'Rejouer') + '</button>';
  }
  Q.innerHTML = '<p>' + M.t('ثمانية أسئلة، وجواب كل سؤال آية من القرآن.', 'Huit questions, et chaque réponse se trouve dans un verset du Coran.') + '</p><button class="btn btn-main" data-go="start">' + M.t('ابدأ الاختبار', 'Commencer le quiz') + '</button>';
})();
