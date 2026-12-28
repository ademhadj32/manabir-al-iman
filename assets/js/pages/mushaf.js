/* Le mushaf en livre : couverture, doubles pages que l'on tourne, et voix qui suit les mots.
   Une « vue » i = la couverture (0), une double page (grand écran) ou une page (téléphone). */
(function () {
  var LAST = 604, STRIPS = 7, BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  var JUZ = Array.from({ length: 30 }, function (_, i) { return i === 0 ? 1 : i === 6 ? 121 : i === 10 ? 201 : i * 20 + 2; });
  var book = M.$('#book'), R = M.$('#half-r'), L = M.$('#half-l'), leaf = M.$('#leaf'), stage = M.$('#stage');
  var single, view = 0, flip = null, nodes = {}, order = [], fonts = {}, hold = 0, opened = false;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Correspondance vue <-> pages --- */
  function right(i) { return single ? -1 : i * 2 - 1; }
  function left(i) { return single ? i : i * 2; }
  function viewOf(p) { return single ? p : Math.ceil(p / 2); }
  function max() { return viewOf(LAST); }
  var target = { p: 0, s: 0 };
  function focusPage() { return target.p && viewOf(target.p) === view ? target.p : pageNow(); }
  function focusSura() {
    var p = focusPage(), n = nodes[p];
    if (target.s && target.p === p) return target.s;
    return n && n.data ? n.data[0][0] : surahAt(p).n;
  }
  function pageNow() { return Math.max(1, single ? view : view * 2 - 1); }

  /* --- Contenu d'une page --- */
  function starts(w) { return w.filter(function (x) { return x[1] === 1 && x[2] === 1; }).map(function (x) { return { s: x[0], l: x[4] }; }); }
  function band(s) { return '<div class="ln band-s"><span>سورة ' + M.surahs[s - 1].ar + '</span></div>'; }
  function render(el, p, d) {
    var lines = {}, extra = {}, first = p < 3 ? 8 : 1, used = d.w.map(function (x) { return x[4]; }), lastS = d.w[d.w.length - 1][0];
    d.w.forEach(function (x) { (lines[x[4]] = lines[x[4]] || []).push(x); });
    starts(d.w).forEach(function (o) {
      var bas = o.s !== 1 && o.s !== 9;
      if (bas) extra[o.l - 1] = '<div class="ln bas">' + BASMALA + '</div>';
      extra[o.l - (bas ? 2 : 1)] = band(o.s);
    });
    /* Le titre d'une sourate peut finir la page qui précède son premier verset */
    var end = Math.max.apply(0, used);
    if (end < 15 && lastS < 114) { extra[end + 1] = band(lastS + 1); if (end < 14) extra[end + 2] = '<div class="ln bas">' + BASMALA + '</div>'; }
    /* Largeur naturelle de chaque ligne, mesurée une fois dans la police de la page */
    var probe = document.createElement('div'), wide = 0, W = {};
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;direction:rtl;font:100px qcf' + p; document.body.appendChild(probe);
    Object.keys(lines).forEach(function (l) {
      probe.innerHTML = lines[l].map(function (x) { return '<span style="display:inline-block">' + x[3] + '</span>'; }).join('');
      W[l] = probe.offsetWidth / 100; wide = Math.max(wide, W[l]);
    });
    probe.remove();
    var html = '';
    for (var l = first; l <= 15; l++) {
      html += extra[l] || '<div class="ln' + (W[l] > wide * .86 && p > 2 ? ' full' : '') + '">' + (lines[l] || []).map(function (x) {
        return '<span class="' + (x[2] ? 'w' : 'n') + '" data-k="' + x[0] + ':' + x[1] + '"' + (x[2] ? ' data-w="' + x[2] + '"' : '') + '>' + x[3] + '</span>';
      }).join('') + '</div>';
    }
    el.innerHTML = '<div class="pg-h"><span>سورة ' + M.surahs[d.w[0][0] - 1].ar + '</span><span>الجزء ' + M.arDigits(d.juz) + '</span></div>' +
      '<div class="pg-t" style="font-family:qcf' + p + ';font-size:' + ((p < 3 ? 66 : 84) / wide).toFixed(3) + 'cqw">' + html + '</div><div class="pg-n">' + M.arDigits(p) + '</div>';
    el.setAttribute('aria-label', M.t('الصفحة ', 'Page ') + p);
  }
  function page(p) {
    if (p < 0 || p > LAST) return null;
    if (nodes[p]) return nodes[p];
    var el = nodes[p] = document.createElement('div');
    order.push(p);
    el.className = 'pg' + (p === 0 ? ' cover' : p < 3 ? ' pg-open' : '') + (p % 2 ? ' odd' : ' even'); el.dataset.p = p;
    if (p === 0) {
      el.innerHTML = '<div class="cv"><svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 6l27.500 27.500H166.500V72.500L194 100l-27.500 27.500v39h-39L100 194l-27.500-27.500h-39v-39L6 100l27.500-27.500v-39h39z"/><path d="M100 22l22.800 22.800h32.300v32.300L178 100l-22.900 22.900v32.300h-32.300L100 178l-22.800-22.800H44.900v-32.300L22 100l22.900-22.900V44.800h32.300z"/></svg><b>القرآن الكريم</b><i>' + M.t('افتح المصحف', 'Ouvrir le mushaf') + '</i></div>';
      el.ready = Promise.resolve(); return el;
    }
    (function load() {
      el.innerHTML = '<div class="pg-wait"><span class="spinner"></span></div>';
      fonts[p] = fonts[p] || M.api.pageFont(p);
      el.ready = Promise.all([M.api.page(p), fonts[p]]).then(function (r) { render(el, p, r[0]); el.data = r[0].w; paint(); }, function () {
        fonts[p] = null; M.failed(el, load);
      });
    })();
    return el;
  }
  function trim() {
    /* On garde une vingtaine de pages en mémoire */
    while (order.length > 22) {
      var i = order.findIndex(function (p) { return p && Math.abs(viewOf(p) - view) > 3; });
      if (i < 0) return; delete nodes[order.splice(i, 1)[0]];
    }
  }
  function put(host, p) { var n = page(p); if (host.firstChild !== n) host.replaceChildren.apply(host, n ? [n] : []); }

  /* --- Mémoire : page, verset et date de la dernière lecture --- */
  function surahAt(p) { var r = M.surahs[0]; M.surahs.forEach(function (x) { if (x.page <= p) r = x; }); return r; }
  function remember(p) {
    var l = M.store.get('place', {}), same = l.v && viewOf(l.p) === viewOf(p);
    M.store.set('book', p);
    M.store.set('place', { p: p, t: Date.now(), v: same ? l.v : null });
  }
  function rememberVerse(s, a) { M.store.set('place', { p: focusPage(), t: Date.now(), v: s + ':' + a }); }
  function when(t) {
    var d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
    return new Intl.RelativeTimeFormat(M.fr ? 'fr' : 'ar', { numeric: 'auto' }).format(-d, 'day');
  }

  /* --- Affichage d'une vue --- */
  function show(i) {
    view = i; flip = null; leaf.hidden = true; leaf.replaceChildren();
    put(R, right(i)); put(L, left(i));
    book.classList.toggle('closed', i === 0);
    opened = i > 0;
    var p = pageNow(), k = i ? p / LAST : 0;
    book.style.setProperty('--er', (1 + k * 13).toFixed(1) + 'px'); book.style.setProperty('--el', (1 + (1 - k) * 13).toFixed(1) + 'px');
    if (i) { remember(focusPage()); [i - 1, i + 1].forEach(function (v) { if (v > 0 && v <= max()) { page(right(v)); page(left(v)); } }); }
    controls(); paint(); trim();
  }
  function controls() {
    var p = focusPage();
    M.$('#pnum').value = view ? p : ''; M.$('#slide').value = view ? p : 1;
    M.$('#slide').setAttribute('aria-valuetext', M.t('الصفحة ', 'Page ') + p);
    M.$('#b-sura').value = view ? focusSura() : '';
    var j = 1; JUZ.forEach(function (x, n) { if (x <= p) j = n + 1; }); M.$('#b-juz').value = view ? j : '';
    M.$('#fwd').disabled = view >= max(); M.$('#back').disabled = view <= 0;
    var m = M.store.get('marks', []).indexOf(p) > -1; M.$('#mark').setAttribute('aria-pressed', !!view && m); M.$('#mark').disabled = !view; M.$('#listen').disabled = !view;
    book.classList.toggle('marked', !!view && m);
  }

  /* --- La feuille qui tourne : des bandes articulées qui courbent le papier --- */
  function build(lo, hi) {
    leaf.replaceChildren(); leaf.hidden = false;
    var A = page(left(lo)), B = single ? null : page(right(hi)), host = leaf;
    put(L, left(hi)); put(R, right(lo));
    flip = { lo: lo, hi: hi, s: [], a: 0 };
    function side(src, cls, j) {
      var f = document.createElement('div'), c; f.className = 'face ' + cls;
      if (src) { c = src.cloneNode(true); c.removeAttribute('aria-label'); c.style.setProperty(cls === 'fr' ? 'right' : 'left', 'calc(var(--pw) / ' + STRIPS + ' * -' + j + ')'); f.appendChild(c); }
      return f;
    }
    for (var j = 0; j < STRIPS; j++) {
      var st = document.createElement('div'); st.className = 'strip3';
      st.append(side(A, 'fr', j), side(B, 'bk', j));
      host.appendChild(st); flip.s.push(st); host = st;
    }
    book.classList.toggle('closed', false);
  }
  function angle(a) {
    flip.a = a = Math.max(0, Math.min(180, a));
    var bend = calm ? 0 : Math.sin(a * Math.PI / 180) * 62, k = Math.sin(a * Math.PI / 180);
    flip.s.forEach(function (st, j) { st.style.transform = 'rotateY(' + (j ? bend / STRIPS : Math.max(0, a - bend / 2)) + 'deg)'; });
    book.style.setProperty('--sh', k.toFixed(3)); book.style.setProperty('--t', (a / 180).toFixed(3));
    /* Le livre fermé est centré, puis glisse à sa place quand la couverture s'ouvre */
    if (flip.lo === 0) book.style.setProperty('--open', (a / 180).toFixed(3));
  }
  function finish(to) {
    var f = flip, from = f.a, end = to === f.hi ? 180 : 0, t0 = performance.now(), ms = Math.max(160, Math.abs(end - from) / 180 * (f.lo === 0 ? 1300 : 820));
    f.busy = true;
    return new Promise(function (res) {
      function step(t) {
        var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        angle(from + (end - from) * e);
        if (k < 1) return requestAnimationFrame(step);
        book.style.setProperty('--sh', 0); book.style.setProperty('--open', to === 0 ? 0 : 1); show(to); res();
      }
      requestAnimationFrame(step);
    });
  }
  var going = 0;
  function go(i) {
    i = Math.max(0, Math.min(max(), i));
    if (flip || i === view) return Promise.resolve();
    if (calm) { book.style.setProperty('--open', i ? 1 : 0); show(i); return Promise.resolve(); }
    var id = ++going, w = [page(right(i)), page(left(i))].filter(Boolean).map(function (n) { return n.ready; });
    return Promise.race([Promise.all(w), new Promise(function (r) { setTimeout(r, 1800); })]).then(function () {
      if (id !== going || flip) return;
      var next = i > view; build(Math.min(i, view), Math.max(i, view)); angle(next ? 0 : 180);
      return finish(i);
    });
  }
  /* Page (et sourate) demandée : elle peut être à gauche de la double page */
  function goPage(p, sura) {
    p = Math.max(1, Math.min(LAST, p)); target = { p: p, s: sura || 0 };
    if (viewOf(p) === view) { remember(focusPage()); controls(); }
    return go(viewOf(p));
  }

  /* --- Voix <-> texte --- */
  function paint() {
    var st = M.player.state();
    M.$$('.on,.past,.now', book).forEach(function (x) { x.classList.remove('on', 'past', 'now'); });
    if (!st || !st.ayah) return;
    M.$$('.left-at', book).forEach(function (x) { x.classList.remove('left-at'); });
    M.$$('[data-k="' + st.surah + ':' + st.ayah + '"]', book).forEach(function (x) {
      var w = +x.dataset.w || 999; x.classList.add('now');
      if (w === st.word) x.classList.add('on'); else if (w < st.word) x.classList.add('past');
    });
  }
  function onView(k) { return !!M.$('.half [data-k="' + k + '"]', book); }
  var seeking = '', free = false; /* free : page choisie par un lien, la voix en cours ne la change pas */
  document.addEventListener('playerword', function (e) {
    var d = e.detail; paint();
    if (d && d.ayah && d.word === 1 && view && !flip && onView(d.surah + ':' + d.ayah)) rememberVerse(d.surah, d.ayah);
    if (!d || !d.ayah || flip || Date.now() < hold) return;
    var k = d.surah + ':' + d.ayah;
    if (onView(k)) free = false;
    if (free || onView(k) || seeking === k) return;
    seeking = k;
    var near = Object.keys(nodes).find(function (p) { return nodes[p].data && nodes[p].data.some(function (x) { return x[0] === d.surah && x[1] === d.ayah; }); });
    (near ? Promise.resolve(+near) : M.api.pageOf(d.surah, d.ayah)).then(function (p) { return goPage(p); }).catch(function () {}).then(function () { seeking = ''; });
  });
  document.addEventListener('player', function (e) {
    var d = e.detail, on = d && d.playing;
    M.$('#listen').innerHTML = M.icon(on ? 'pause' : 'play') + '<span>' + (on ? M.t('إيقاف مؤقت', 'Pause') : M.t('استمع', 'Écouter')) + '</span>';
    book.classList.toggle('playing', !!d); paint();
  });
  M.$('#listen').onclick = function () {
    var st = M.player.state(); hold = 0; free = false;
    if (st && st.playing) return M.player.pause();
    if (st && onView(st.surah + ':' + st.ayah)) return M.player.toggle();
    var n = page(pageNow()); if (n && n.data) M.player.play(n.data[0][0], n.data[0][1]);
  };

  M.$('#listen').innerHTML = M.icon('play') + '<span>' + M.t('استمع', 'Écouter') + '</span>';

  /* --- Gestes : glisser pour tourner, toucher un mot pour l'écouter --- */
  var g = null;
  book.addEventListener('pointerdown', function (e) {
    if (flip || e.button || e.target.closest('button')) return;
    g = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, el: e.target };
  });
  window.addEventListener('pointermove', function (e) {
    if (!g || e.pointerId !== g.id) return;
    var dx = e.clientX - g.x;
    if (!g.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
      var to = view + (dx > 0 ? 1 : -1);
      if (to < 0 || to > max()) { g = null; return; }
      g.on = true; g.next = dx > 0; g.to = to; g.x0 = e.clientX; hold = Date.now() + 12000; going++;
      build(Math.min(to, view), Math.max(to, view)); angle(g.next ? 0 : 180);
      try { book.setPointerCapture(g.id); } catch (x) { /* facultatif */ }
    }
    var span = L.offsetWidth * (single ? .95 : 1.7), k = (e.clientX - g.x0) / span * 180;
    angle(g.next ? k : 180 + k);
  });
  function drop(e) {
    if (!g || e.pointerId !== g.id) return;
    var was = g; g = null;
    if (was.on) {
      var done = was.next ? flip.a : 180 - flip.a, fast = Math.abs(e.clientX - was.x) / Math.max(1, e.timeStamp - was.t) > .45;
      finish(e.type !== 'pointercancel' && (done > 50 || (fast && done > 6)) ? was.to : view); return;
    }
    if (e.type === 'pointercancel' || Math.abs(e.clientX - was.x) > 8 || Math.abs(e.clientY - was.y) > 8) return;
    var w = was.el.closest('.w'), b = book.getBoundingClientRect(), pos = (e.clientX - b.left) / b.width;
    if (!view) return start();
    if (w) { var k = w.dataset.k.split(':'); hold = 0; free = false; return M.player.play(+k[0], +k[1], +w.dataset.w); }
    if (pos < (single ? .12 : .08)) { hold = Date.now() + 12000; go(view + 1); } else if (pos > (single ? .88 : .92)) { hold = Date.now() + 12000; go(view - 1); }
  }
  window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);

  function manual(f) { return function () { hold = Date.now() + 12000; f.call(this); }; }
  M.$('#fwd').onclick = manual(function () { go(view + 1); });
  M.$('#back').onclick = manual(function () { go(view - 1); });
  document.addEventListener('keydown', function (e) {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || M.$('dialog[open]')) return;
    /* Livre arabe : la page suivante est à gauche */
    if (e.key === 'ArrowLeft' || e.key === 'PageDown') { e.preventDefault(); M.$('#fwd').click(); }
    if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); M.$('#back').click(); }
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); M.$('#listen').click(); }
  });
  M.$('#b-sura').innerHTML = '<option value="" hidden></option>' + M.surahs.map(function (s) { return '<option value="' + s.n + '">' + s.n + '. ' + s.name + '</option>'; }).join('');
  M.$('#b-juz').innerHTML = '<option value="" hidden></option>' + JUZ.map(function (_, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '</option>'; }).join('');
  M.$('#b-sura').onchange = manual(function () { goPage(M.surahs[this.value - 1].page, +this.value); });
  M.$('#b-juz').onchange = manual(function () { goPage(JUZ[this.value - 1]); });
  M.$('#pnum').onchange = manual(function () { if (+this.value) goPage(Math.round(+this.value)); });
  M.$('#slide').oninput = function () { M.$('#pnum').value = this.value; };
  M.$('#slide').onchange = manual(function () { goPage(+this.value); });
  M.$('#reciter').innerHTML = M.reciterOptions(); M.$('#reciter').onchange = function () { M.player.setReciter(this.value); };
  M.$('#mark').innerHTML = M.icon('save');
  M.$('#mark').onclick = function () {
    var p = focusPage(), l = M.store.get('marks', []), had = l.indexOf(p) > -1;
    M.store.set('marks', had ? l.filter(function (x) { return x !== p; }) : l.concat(p).sort(function (a, b) { return a - b; }));
    M.toast(had ? M.t('أُزيلت العلامة', 'Marque-page retiré') : M.t('وُضعت علامة على الصفحة ', 'Marque-page posé à la page ') + p); controls();
  };
  /* --- Index du livre : sourates, juz, marque-pages et lectures récentes --- */
  var dlg = M.$('#toc'), tab = 'sura';
  function row(p, t, sub, n) {
    return '<li><button data-p="' + p + '"' + (n ? ' data-n="' + n + '"' : '') + '>' + (n ? M.star(n) : '') + '<span class="toc-n"><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><i>' + M.t('ص ', 'p. ') + p + '</i></button></li>';
  }
  function head(t) { return '<li class="toc-h">' + t + '</li>'; }
  function named(p, sub) { return row(p, M.t('سورة ', 'Sourate ') + surahAt(p).name, sub); }
  function found(x, k) {
    var lat = k.toLowerCase().replace(/[^a-z]/g, '');
    return !k || String(x.n) === k || M.normName(x.ar).indexOf(M.normName(k)) > -1 || (lat && x.latin.toLowerCase().replace(/[^a-z]/g, '').indexOf(lat) > -1);
  }
  function toc() {
    var k = M.$('#toc-q').value.trim(), html = '';
    M.$('#toc-q').parentNode.hidden = tab !== 'sura';
    if (tab === 'sura') html = M.surahs.filter(function (x) { return found(x, k); }).map(function (x) { return row(x.page, x.name, M.ayahCount(x.ayahs), x.n); }).join('') || '<li class="note">' + M.t('لا توجد سورة بهذا الاسم.', 'Aucune sourate à ce nom.') + '</li>';
    if (tab === 'juz') html = JUZ.map(function (p, i) { return row(p, M.t('الجزء ', 'Juz ') + (i + 1), M.t('سورة ', 'Sourate ') + surahAt(p).name, i + 1); }).join('');
    if (tab === 'mine') {
      var l = M.store.get('place', null), m = M.store.get('marks', []), r = M.store.get('recent', []);
      html = (l ? head(M.t('آخر قراءة', 'Dernière lecture')) + named(l.p, when(l.t)) : '') + head(M.t('علاماتك', 'Vos marque-pages')) +
        (m.length ? m.map(function (p) { return named(p, ''); }).join('') : '<li class="note">' + M.t('اضغط العلامة أعلى الكتاب لتحفظ الصفحة هنا.', 'Touchez le marque-page au-dessus du livre pour garder une page ici.') + '</li>') +
        (r.length ? head(M.t('قراءات سابقة', 'Lectures précédentes')) + r.map(function (x) { return named(x.p, when(x.t)); }).join('') : '');
    }
    M.$('#toc-l').innerHTML = html;
    var cur = focusSura();
    if (tab === 'juz') JUZ.forEach(function (p, i) { if (p <= focusPage()) cur = i + 1; });
    if (view && tab !== 'mine') { var h = M.$('[data-n="' + cur + '"]', dlg); if (h) h.classList.add('here'); }
  }
  function reveal() { var h = M.$('.here', dlg), l = M.$('#toc-l'); l.scrollTop = h ? h.offsetTop - l.offsetTop - 120 : 0; }
  M.$('#index').onclick = function () { dlg.showModal(); toc(); reveal(); };
  M.$('#toc-x').onclick = function () { dlg.close(); };
  M.$('#toc-q').oninput = toc;
  M.$$('[name=toc]').forEach(function (r) { r.onchange = function () { tab = this.value; toc(); reveal(); }; });
  dlg.addEventListener('click', function (e) {
    var b = e.target.closest('[data-p]');
    if (e.target === dlg) dlg.close();
    if (b) { dlg.close(); hold = Date.now() + 12000; goPage(+b.dataset.p, tab === 'sura' ? +b.dataset.n : 0); }
  });
  M.$('#full').onclick = function () { document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen && stage.requestFullscreen(); };
  if (!stage.requestFullscreen) M.$('#full').hidden = true;

  /* --- Lecture du jour --- */
  M.wird.watch(function () { return !view || flip ? null : single ? view : [view * 2 - 1, view * 2]; });
  function daily() {
    var n = M.wird.count(), g = M.wird.goal();
    M.$('#daily').innerHTML = M.wird.lantern(n >= g) + '<span>' + M.t('ورد اليوم ', 'Aujourd\'hui ') + '<b>' + n + ' / ' + g + '</b></span>';
  }
  document.addEventListener('wird', daily); daily();

  /* --- Taille : le livre remplit l'écran sans défiler --- */
  function size() {
    var full = document.fullscreenElement === stage, one = innerWidth < 860 && innerWidth < innerHeight * 1.15;
    var h = innerHeight - (full ? 150 : one ? 250 : 215) - (document.body.classList.contains('has-player') && !full ? 84 : 0);
    var w = Math.min((stage.clientWidth - (one ? 44 : 60)) / (one ? 1 : 2), Math.max(h, 420) / 1.5);
    book.style.setProperty('--pw', Math.floor(w) + 'px');
    if (one !== single) {
      var p = view ? focusPage() : 0; single = one; book.classList.toggle('single', one);
      if (flip) { flip = null; } g = null; show(p ? viewOf(p) : 0);
    }
  }
  window.addEventListener('resize', size); document.addEventListener('fullscreenchange', function () { setTimeout(size, 60); });
  new MutationObserver(size).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  /* --- Ouverture --- */
  var want = +M.param('p') || 0, s = +M.param('s'), a = +M.param('a');
  var old = M.store.get('place', null);
  if ((want || s) && old) {
    /* Un lien direct vers une sourate ne fait pas perdre la lecture en cours */
    M.store.set('recent', [{ p: old.p, t: old.t }].concat(M.store.get('recent', []).filter(function (x) { return x.p !== old.p; })).slice(0, 6));
  }
  function start() {
    var back = want ? null : old; old = null; free = !!want;
    return goPage(want || M.store.get('book', 1), want ? s : 0).then(function () {
      if (!back || !view) return;
      M.toast(M.t('عدت إلى حيث توقفت: سورة ', 'Vous reprenez où vous étiez : sourate ') + surahAt(back.p).name + M.t('، الصفحة ', ', page ') + back.p);
      if (back.v && !M.player.state()) M.$$('.half [data-k="' + back.v + '"]', book).forEach(function (x) { x.classList.add('left-at'); });
    });
  }
  single = undefined; book.style.setProperty('--open', 0); size();
  var ready = Promise.resolve();
  if (!want && s >= 1 && s <= 114) ready = a > 1 ? M.api.pageOf(s, a).then(function (p) { want = p; }, function () { want = M.surahs[s - 1].page; }) : Promise.resolve(want = M.surahs[s - 1].page);
  free = !!(want || s);
  ready.then(function () {
    page(right(viewOf(want || M.store.get('book', 1)))); page(left(viewOf(want || M.store.get('book', 1))));
    setTimeout(function () { if (!view && !flip && !g) start(); }, calm ? 0 : 1100);
  });
})();
