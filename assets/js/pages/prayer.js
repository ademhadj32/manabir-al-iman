/* Horaires du jour, du mois, et direction de la qibla */
(function () {
  var city, shownDay;
  M.$('#city').onchange = function () { M.store.set('city', this.value); draw(); };
  M.$('#method').onchange = function () { M.store.set('method', this.value); draw(); };
  M.$('#gps').onclick = function () { M.locate(draw); };
  function draw() {
    city = M.city();
    M.$('#city').innerHTML = M.cityOptions();
    var base = M.store.get('method', '');
    M.$('#method').innerHTML = M.t('<option value="">حسب المدينة</option>', '<option value="">Selon la ville</option>') + Object.keys(M.sun.METHODS).map(function (k) { return '<option value="' + k + '"' + (k === base ? ' selected' : '') + '>' + M.sun.METHODS[k][0] + '</option>'; }).join('');
    var n = M.sun.now(city.tz), t = M.sun.times(n.y, n.m, n.d, city);
    shownDay = n.d; adjusters();
    M.$('#today').innerHTML = M.sun.KEYS.map(function (k) { return '<li data-k="' + k + '"><span>' + M.sun.NAMES[k] + '</span><b>' + M.sun.hm(t[k]) + '</b></li>'; }).join('');
    M.$('#date').textContent = M.sun.greg(n) + M.t('، الموافق ', ', soit le ') + M.sun.hijri(n);
    var len = new Date(Date.UTC(n.y, n.m, 0)).getUTCDate(), rows = '';
    for (var d = 1; d <= len; d++) {
      var x = M.sun.times(n.y, n.m, d, city);
      rows += '<tr' + (d === n.d ? ' class="is-today" aria-current="date"' : '') + '><th scope="row">' + d + '</th><td>' + M.sun.hijri({ y: n.y, m: n.m, d: d }).replace(/\s+\d{4}.*$/, '') + '</td>' + M.sun.KEYS.map(function (k) { return '<td>' + M.sun.hm(x[k]) + '</td>'; }).join('') + '</tr>';
    }
    M.$('#month').innerHTML = rows;
    M.$('#month-title').textContent = M.t('مواقيت ', 'Horaires de ') + new Intl.DateTimeFormat(M.fr ? 'fr' : 'ar-DZ-u-nu-latn', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(n.y, n.m - 1, 15))) + M.t(' في ', ' à ') + city.name;
    var q = M.sun.qibla(city.lat, city.lng);
    M.$('#needle').style.transform = 'rotate(' + q + 'deg)';
    M.$('#qibla-t').textContent = Math.round(q) + M.t('° من الشمال باتجاه عقارب الساعة. المسافة إلى الكعبة نحو ', '° depuis le nord, dans le sens horaire. La Kaaba est à environ ') + M.sun.distance(city.lat, city.lng) + M.t(' كم.', ' km.');
    tick();
  }
  /* Réglage de quelques minutes par prière */
  function adjusters() {
    var a = M.store.get('adjust', {});
    M.$('#adjust').innerHTML = M.sun.KEYS.map(function (k) {
      var v = a[k] || 0;
      return '<li><span>' + M.sun.NAMES[k] + '</span><button class="ib" data-k="' + k + '" data-d="-1" aria-label="' + M.t('إنقاص دقيقة من ', 'Retirer une minute : ') + M.sun.NAMES[k] + '">−</button><b dir="ltr">' + (v > 0 ? '+' : '') + v + '</b><button class="ib" data-k="' + k + '" data-d="1" aria-label="' + M.t('زيادة دقيقة في ', 'Ajouter une minute : ') + M.sun.NAMES[k] + '">+</button></li>';
    }).join('');
  }
  M.$('#adjust').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var a = M.store.get('adjust', {}), k = b.dataset.k, d = b.dataset.d;
    a[k] = Math.max(-30, Math.min(30, (a[k] || 0) + +d)); M.store.set('adjust', a); draw();
    M.$('#adjust [data-k=' + k + '][data-d="' + d + '"]').focus();
  });
  function tick() {
    var x = M.sun.next(city), l = x.left;
    if (x.now.d !== shownDay) return draw(); /* minuit passé : nouvelle journée */
    M.$('#next').textContent = M.t('صلاة ', 'Prière : ') + M.sun.NAMES[x.key] + M.t(' بعد ', ' dans ') + M.pad(Math.floor(l / 3600)) + ':' + M.pad(Math.floor(l % 3600 / 60)) + ':' + M.pad(l % 60);
    M.$$('#today li').forEach(function (li) { li.classList.toggle('next', li.dataset.k === x.key); });
  }
  draw(); setInterval(tick, 1000);
  /* Boussole : sur téléphone, le cadran tourne avec l'appareil */
  M.$('#compass').onclick = function () {
    var D = window.DeviceOrientationEvent, btn = this;
    if (!D || !matchMedia('(pointer: coarse)').matches) return M.toast(M.t('البوصلة تعمل على الهاتف. على الحاسوب، اتبع الزاوية المكتوبة.', 'La boussole marche sur téléphone. Sur ordinateur, suivez l\'angle indiqué.'));
    function turn(e) {
      var h = e.webkitCompassHeading; if (h === undefined && e.absolute && e.alpha !== null) h = 360 - e.alpha;
      if (h !== undefined && h !== null) { M.$('#dial').style.transform = 'rotate(' + -h + 'deg)'; btn.hidden = true; }
    }
    function on() { window.addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', turn); M.toast(M.t('أدر هاتفك حتى يتجه السهم إلى الأعلى.', 'Tournez le téléphone jusqu\'à ce que la flèche pointe vers le haut.')); }
    if (D.requestPermission) D.requestPermission().then(function (r) { if (r === 'granted') on(); }, function () {}); else on();
  };
})();
