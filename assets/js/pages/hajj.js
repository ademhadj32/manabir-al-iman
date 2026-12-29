/* Guide de la Omra et du Hajj : carte animée, étapes à cocher, compteur de tours */
(function () {
  var SITES = { miqat: [90, 96], makkah: [250, 236], mina: [440, 160], muzdalifa: [570, 214], arafat: [706, 116] };
  var NAMES = { miqat: M.t('الميقات', 'Miqat'), makkah: M.t('مكة', 'La Mecque'), mina: M.t('منى', 'Mina'), muzdalifa: M.t('مزدلفة', 'Muzdalifa'), arafat: M.t('عرفات', 'Arafat') };
  var kind = location.hash === '#hajj' ? 'hajj' : 'umra', at = 0, box = M.$('#steps'), map = M.$('#map'), F = M.hajjFacts, anim = 0, pos = SITES.miqat, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function done() { return M.store.get('rites', {}); }

  map.innerHTML = '<svg viewBox="0 0 800 330" role="img" aria-label="' + M.t('خريطة المشاعر', 'Carte des lieux') + '"><defs><linearGradient id="mapg" x2="0" y2="1"><stop stop-color="#f3d9a4"/><stop offset="1" stop-color="#d9ab6b"/></linearGradient></defs><rect width="800" height="330" fill="url(#mapg)"/>' +
    '<g fill="#c4915a"><path d="M0 330l60-86 44 40 60-74 70 120zM330 330l70-60 40 26 50-52 90 86z"/><path d="M600 330l80-92 46 40 74-60v112z"/></g><g fill="#a97546" opacity=".6"><path d="M164 210l70 120h-40zM490 244l90 86h-52z"/></g>' +
    '<path id="way-all" d="" fill="none" stroke="#fff7df" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><path id="way" d="" fill="none" stroke="#00757a" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round" class="dash"/>' +
    Object.keys(SITES).map(function (k) {
      var x = SITES[k][0], y = SITES[k][1], art = { miqat: '<path d="M-16 6V-20h32V6zM-20 -20h40M-5 6v-14h10V6z" fill="#fff" stroke="#0b4a4e" stroke-width="2.5"/>', makkah: '<path d="M-24 10V-26h48V10z" fill="#16181b"/><path d="M-24 -17h48v7h-48z" fill="#e2ad39"/>', mina: '<path d="M-34 10l14 -24 14 24zM-12 10l14 -28 14 28zM10 10l14 -24 14 24z" fill="#fff" stroke="#0b4a4e" stroke-width="2"/>', muzdalifa: '<path d="M4 -24a16 16 0 1 0 12 24 13 13 0 0 1 -12 -24z" fill="#fff3cf" stroke="#0b4a4e" stroke-width="2"/>', arafat: '<path d="M-38 12L-8 -28 6 -14 14 -22 38 12z" fill="#8c5f3a"/><path d="M-3 -26h6v-20h-6z" fill="#fff" stroke="#0b4a4e" stroke-width="1.5"/>' }[k];
      return '<g class="site" data-at="' + k + '" transform="translate(' + x + ' ' + y + ')"><circle r="43" class="site-c"/>' + art + '<text y="66" text-anchor="middle">' + NAMES[k] + '</text></g>';
    }).join('') + '<g id="me"><circle r="17" fill="#f0b93a" opacity=".45" class="echo-s"/><circle r="9" fill="#f0b93a" stroke="#fff" stroke-width="3"/></g></svg>';

  function route() {
    var pts = kind === 'umra' ? ['miqat', 'makkah'] : ['makkah', 'mina', 'arafat', 'muzdalifa', 'mina', 'makkah'], d = pts.map(function (k, i) {
      var p = SITES[k], q = i && SITES[pts[i - 1]]; return i ? 'Q' + (p[0] + q[0]) / 2 + ' ' + ((p[1] + q[1]) / 2 + (i % 2 ? -34 : 34)) + ' ' + p[0] + ' ' + p[1] : 'M' + p[0] + ' ' + p[1];
    }).join('');
    M.$('#way').setAttribute('d', d); M.$('#way-all').setAttribute('d', d);
  }
  function move(k) {
    var from = pos.slice(), to = SITES[k], t0 = performance.now(), id = ++anim, me = M.$('#me');
    M.$$('.site', map).forEach(function (s) { s.classList.toggle('here', s.dataset.at === k); });
    function put(x, y) { pos = [x, y]; me.setAttribute('transform', 'translate(' + x + ' ' + (y - 40) + ')'); }
    map.scrollTo({ left: map.scrollWidth * to[0] / 800 - map.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
    if (calm || (from[0] === to[0] && from[1] === to[1])) return put(to[0], to[1]);
    requestAnimationFrame(function f(t) {
      if (id !== anim) return;
      var x = Math.min(1, Math.max(0, (t - t0) / 1100)), e = x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      put(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e - Math.sin(e * Math.PI) * 24); if (x < 1) requestAnimationFrame(f);
    });
  }
  function draw() {
    var L = M.rites[kind], c = done(); route();
    M.$$('#kind input').forEach(function (r) { r.checked = r.value === kind; });
    box.innerHTML = '<ol class="rites">' + L.map(function (s, i) {
      return '<li class="rite" data-i="' + i + '"><button class="rite-h" aria-expanded="false">' + M.star(i + 1) + '<span>' + s.t + '</span></button><div class="rite-b" hidden><ul>' + s.x.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul><div class="row rite-s"></div>' +
        (s.turns ? '<div class="turns" data-t="' + s.id + '"><svg viewBox="0 0 120 120" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map(function (n) { var a = function (k) { var r = (n * 360 / 7 + k - 90) * Math.PI / 180; return (60 + 50 * Math.cos(r)).toFixed(1) + ' ' + (60 + 50 * Math.sin(r)).toFixed(1); }; return '<path d="M' + a(4) + 'A50 50 0 0 1 ' + a(47) + '"/>'; }).join('') + '<rect x="46" y="46" width="28" height="28" fill="#16181b"/><path d="M46 52h28" style="stroke:#e2ad39;stroke-width:4"/></svg><div><p role="status"></p><button class="btn btn-main" data-do="turn">' + M.t('أتممت شوطًا', 'Un tour de plus') + '</button> <button class="tb" data-do="zero">' + M.t('من جديد', 'Remettre à zéro') + '</button></div></div>' : '') +
        '<div class="rite-v"></div><div class="rite-d"></div><button class="btn" data-do="ok" aria-pressed="' + !!c[s.id] + '">' + M.icon('check') + '<span>' + M.t('أتممت هذه الخطوة', 'Étape faite') + '</span></button></div></li>';
    }).join('') + '</ol>';
    M.$('#vids').innerHTML = M.videos[kind][M.fr ? 'fr' : 'ar'].map(function (v) { return M.video(v[0], v[1], v[2]); }).join('');
    at = -1; open(0, true); marks();
  }
  function marks() { var c = done(); M.$$('.rite', box).forEach(function (li, i) { li.classList.toggle('ok', !!c[M.rites[kind][i].id]); }); M.$$('.turns', box).forEach(turns); }
  function turns(el) {
    var n = (M.store.get('turns', {}))[el.dataset.t] || 0;
    M.$$('svg path', el).slice(0, 7).forEach(function (p, i) { p.classList.toggle('on', i < n); });
    M.$('p', el).textContent = n >= 7 ? M.t('أتممت الأشواط السبعة، تقبّل الله.', 'Les sept tours sont faits, qu\'Allah accepte.') : M.t('الأشواط: ', 'Tours faits : ') + n + ' / 7'; M.$('[data-do=turn]', el).disabled = n >= 7;
  }
  function open(i, quiet) {
    var L = M.rites[kind], s = L[i], shut = i === at; at = shut ? -1 : i;
    M.$$('.rite', box).forEach(function (li, n) { var on = n === at; M.$('.rite-b', li).hidden = !on; M.$('.rite-h', li).setAttribute('aria-expanded', on); });
    M.voice.stop(); if (shut) return;
    move(s.at);
    var li = M.$$('.rite', box)[i], say = M.$('.rite-s', li); if (!say.firstChild) M.voice.attach(say, M.$('.rite-b ul', li), { lang: M.fr ? 'fr' : 'ar', label: M.t('استمع إلى الشرح (صوت آلي)', 'Écouter l\'explication (voix automatique)') });
    var v = M.$('.rite-v', li), d = M.$('.rite-d', li);
    if (s.v && !v.firstChild) M.api.ayah(s.v[0], s.v[1]).then(function (r) { v.innerHTML = verse(r, s.v); }, function () {});
    if (s.d && !d.firstChild) M.api.hisn(s.d).then(function (l) {
      d.innerHTML = '<h4>' + M.t('الدعاء والذكر', 'Invocation (à dire en arabe)') + '</h4>' + l.map(function (x) { return '<p lang="ar" dir="rtl">' + M.esc(x.text.replace(/\(\(|\)\)/g, '').replace(/\s+/g, ' ').trim()) + '</p><div class="row"></div>'; }).join('') + '<a href="' + M.page('adhkar') + '?c=' + s.d + '">' + M.t('افتحه في الأذكار', 'Ouvrir dans les adhkar') + '</a>';
      M.$$('p', d).forEach(function (t, i) { M.voice.attach(t.nextElementSibling, t, { type: 'dhikr', id: l[i].id, label: M.t('استمع', 'Écouter en arabe') }); });
    }, function () {});
    if (!quiet) li.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }
  function verse(r, k) { return M.verse.html(r.text, k[0], k[1]) + (M.fr ? '<p class="taf-line">' + M.esc(r.fr) + '</p>' : '') + '<div class="row"><span class="ref">' + M.t('سورة ', 'Sourate ') + M.surahs[k[0] - 1].name + M.t('، الآية ', ', verset ') + k[1] + '</span>' + M.verse.button(k[0], k[1]) + '</div>'; }

  box.addEventListener('click', function (e) {
    var li = e.target.closest('.rite'), b = e.target.closest('button'); if (!b) return;
    var s = M.rites[kind][+li.dataset.i];
    if (b.classList.contains('rite-h')) return open(+li.dataset.i);
    if (b.dataset.do === 'ok') { var c = done(); c[s.id] = !c[s.id]; M.store.set('rites', c); b.setAttribute('aria-pressed', c[s.id]); marks(); if (c[s.id] && at + 1 < M.rites[kind].length) open(at + 1); }
    if (b.dataset.do === 'turn' || b.dataset.do === 'zero') { var t = M.store.get('turns', {}); t[s.id] = b.dataset.do === 'zero' ? 0 : Math.min(7, (t[s.id] || 0) + 1); M.store.set('turns', t); turns(M.$('.turns', li)); if (navigator.vibrate) navigator.vibrate(20); }
  });
  M.$('#kind').onchange = function (e) { kind = e.target.value; history.replaceState(null, '', '#' + kind); draw(); };
  M.$('#wipe').onclick = function () { M.store.set('rites', {}); M.store.set('turns', {}); draw(); M.toast(M.t('بدأت من جديد', 'Remis à zéro')); };
  function li(a) { return a.map(function (x) { return '<li>' + x + '</li>'; }).join(''); }
  M.$('#cond').innerHTML = li(F.cond); M.$('#pillars').innerHTML = li(F.pillars); M.$('#ban').innerHTML = li(F.ban);
  M.$('#miqat').innerHTML = F.miqat.map(function (m) { return '<div><dt>' + M.t(m[0], m[1]) + '</dt><dd>' + m[2] + '</dd></div>'; }).join('');
  M.$('#kinds').innerHTML = F.kinds.map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + m[1] + '</dd></div>'; }).join('');
  draw();
  M.api.ayah(3, 97).then(function (r) { M.$('#hajj-v').innerHTML = verse(r, [3, 97]); }, function () {});
})();
