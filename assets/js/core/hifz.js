/* Mémorisation : passages appris et date de leur prochaine révision.
   Un passage = {s, f, t, lv, due, last} ; lv 0 = à reprendre, puis l'écart entre deux révisions grandit. */
(function () {
  var GAP = [1, 3, 7, 14, 30, 60];
  function day(n) { var d = new Date(); d.setDate(d.getDate() + (n || 0)); return d.getFullYear() + '-' + M.pad(d.getMonth() + 1) + '-' + M.pad(d.getDate()); }
  function all() { return M.store.get('hifz', []); }
  function same(s, f, t) { return function (p) { return p.s === s && p.f === f && p.t === t; }; }
  var H = M.hifz = {
    all: all,
    day: day,
    find: function (s, f, t) { return all().find(same(s, f, t)); },
    due: function () { var d = day(); return all().filter(function (p) { return p.due <= d; }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : a.s - b.s || a.f - b.f; }); },
    /* Note : 2 = su, 1 = hésitant, 0 = oublié. Renvoie le nombre de jours avant la prochaine révision */
    rate: function (s, f, t, note) {
      var L = all(), p = L.find(same(s, f, t)), today = day(), gap;
      if (!p) { p = { s: s, f: f, t: t, lv: 0 }; L.push(p); }
      if (note === 2) { if (!p.lv || p.last !== today) p.lv = Math.min(GAP.length, p.lv + 1); gap = GAP[p.lv - 1]; }
      else if (note === 1) { p.lv = 1; gap = 1; }
      else { p.lv = 0; gap = 0; }
      p.last = today; p.due = day(gap);
      M.store.set('hifz', L);
      return gap;
    },
    remove: function (s, f, t) { var is = same(s, f, t); M.store.set('hifz', all().filter(function (p) { return !is(p); })); },
    /* Versets sus d'une sourate -> {numéro: true} */
    known: function (s) {
      var k = {};
      all().forEach(function (p) { if (p.s === s && p.lv) for (var a = p.f; a <= p.t; a++) k[a] = true; });
      return k;
    },
    count: function (s) { return Object.keys(H.known(s)).length; },
    /* Premier verset pas encore su à partir de `from`, 0 si tout est su */
    next: function (s, from) {
      var k = H.known(s), n = M.surahs[s - 1].ayahs;
      for (var a = from || 1; a <= n; a++) if (!k[a]) return a;
      return from > 1 ? H.next(s, 1) : 0;
    },
    url: function (s, f, t, m) { return M.page('hifz') + '?s=' + s + '&f=' + f + '&t=' + t + (m ? '&m=' + m : ''); },
    parts: function (n) { return M.fr ? n + (n > 1 ? ' passages' : ' passage') : n === 1 ? 'مقطع واحد' : M.count(n, ['مقطع', 'مقطعان', 'مقاطع', 'مقطعًا']); },
    when: function (d) {
      var n = Math.round((new Date(d + 'T12:00') - new Date(day() + 'T12:00')) / 864e5);
      if (n <= 0) return M.t('اليوم', 'aujourd\'hui');
      if (n === 1) return M.t('غدًا', 'demain');
      return M.fr ? 'dans ' + n + ' jours' : 'بعد ' + M.count(n, ['يوم', 'يومين', 'أيام', 'يومًا']);
    }
  };
})();
