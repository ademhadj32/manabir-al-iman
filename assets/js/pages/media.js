(function () {
  var T = M.tafsirFatiha;
  M.$('#explain').innerHTML = '<p>' + M.esc(T.intro) + '</p><ol>' + T.ayahs.map(function (a, i) { return '<li><p class="q">' + a[0] + ' <span class="mark">\u06dd' + M.arDigits(i + 1) + '</span></p><p>' + M.esc(a[1]) + '</p></li>'; }).join('') + '</ol>';
  var V = M.videos, lg = M.fr ? 'fr' : 'ar', seen = {};
  function vids(sel, list) { M.$(sel).innerHTML = list.filter(function (v) { var n = !seen[v[0]]; seen[v[0]] = 1; return n; }).map(function (v) { return M.video(v[0], v[1], v[2]); }).join(''); }
  vids('#v-hajj', V.umra[lg].concat(V.hajj[lg])); vids('#v-adhkar', [V.adhkar.morning, V.adhkar.evening]);
  vids('#v-prophets', M.prophets.map(function (p) { return V.prophets[lg][p.id]; }).filter(Boolean));
  var L = M.$$('video,audio');
  L.forEach(function (m) { m.addEventListener('play', function () { M.player.pause(); L.forEach(function (o) { if (o !== m) o.pause(); }); }); });
  document.addEventListener('player', function (e) { if (e.detail && e.detail.playing) L.forEach(function (m) { m.pause(); }); });
})();
