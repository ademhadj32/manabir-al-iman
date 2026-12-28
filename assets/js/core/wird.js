/* Lecture quotidienne : chaque page lue ou écoutée est comptée ; l'objectif atteint allume la lanterne du jour */
(function () {
  function key(d) { return d.getFullYear() + '-' + M.pad(d.getMonth() + 1) + '-' + M.pad(d.getDate()); }
  function shift(n) { var d = new Date(); d.setDate(d.getDate() + n); return d; }
  function log() { return M.store.get('log', {}); }
  var W = M.wird = {
    goal: function () { return M.store.get('goal', 2); },
    count: function (d) { return (log()[key(d || new Date())] || []).length; },
    lit: function (d) { return W.count(d) >= W.goal(); },
    streak: function () { var n = 0, i = W.lit() ? 0 : -1; while (W.lit(shift(i))) { n++; i--; } return n; },
    read: function (p) {
      var l = log(), k = key(new Date()), t = l[k] || [], was = t.length;
      if (t.indexOf(p) > -1) return;
      l[k] = t.concat(p);
      var old = key(shift(-400)); Object.keys(l).forEach(function (x) { if (x < old) delete l[x]; });
      M.store.set('log', l);
      if (was < W.goal() && was + 1 >= W.goal()) M.toast(M.t('أضأت فانوس اليوم، تقبّل الله منك', 'La lanterne du jour est allumée, qu\'Allah l\'accepte de vous'));
      document.dispatchEvent(new CustomEvent('wird'));
    },
    /* Compte la page que get() renvoie si elle reste à l'écran assez longtemps */
    watch: function (get) {
      var last = 0, since = 0;
      setInterval(function () {
        if (document.hidden) { since = 0; return; }
        var p = [].concat(get() || []), k = p.join();
        if (!k) return;
        if (k !== last) { last = k; since = 0; }
        if (++since === 12) p.forEach(W.read);
      }, 1000);
    },
    week: function () { return [-6, -5, -4, -3, -2, -1, 0].map(function (n) { var d = shift(n); return { d: d, n: W.count(d), lit: W.lit(d), today: !n }; }); }
  };
  W.lantern = function (on) {
    return '<svg class="lan' + (on ? ' on' : '') + '" viewBox="0 0 60 104" aria-hidden="true"><path class="lan-r" d="M30 0v14"/><circle class="lan-g" cx="30" cy="58" r="29"/><path class="lan-b" d="M30 12a4 4 0 010 8 4 4 0 010-8zM18 32q12-20 24 0zM14 32h32l6 14v24l-6 14H14L8 70V46zM18 84h24l-4 8H22zM30 92v8"/><path class="lan-w" d="M17 39h26l3 9v20l-3 9H17l-3-9V48z"/><path class="lan-l" d="M30 39v38M14 48l32 20M46 48L14 68"/></svg>';
  };
  W.panel = function (box) {
    function draw() {
      var n = W.count(), g = W.goal(), s = W.streak(), at = M.store.get('book', 0), left = Math.ceil((604 - (at || 0)) / g), wk = W.week();
      box.innerHTML = '<div class="wird-t"><h2>' + M.t('وردك اليومي', 'Votre lecture du jour') + '</h2><p class="wird-n">' +
        (n >= g ? M.t('أضأت فانوس اليوم.', 'La lanterne du jour est allumée.') : M.t('قرأت ' + n + ' من ' + g + ' اليوم. أكمل لتضيء فانوسك.', n + ' page' + (n > 1 ? 's' : '') + ' sur ' + g + ' aujourd\'hui. Continuez pour allumer la lanterne.')) + '</p>' +
        '<p>' + (s ? M.t('أيام متتالية: ', 'Jours de suite : ') + '<b>' + s + '</b>. ' : '') + M.t('بهذا الورد تختم القرآن خلال نحو ' + left + ' يومًا.', 'À ce rythme, vous finissez le Coran dans environ ' + left + ' jours.') + '</p>' +
        '<div class="row"><a class="btn btn-sun" href="' + M.page('mushaf') + '">' + (at > 1 ? M.t('تابع من الصفحة ', 'Reprendre page ') + at : M.t('ابدأ القراءة', 'Commencer à lire')) + '</a><label class="pick"><span>' + M.t('هدفي كل يوم', 'Mon objectif') + '</span><select>' +
        [1, 2, 4, 5, 10, 20].map(function (x) { return '<option value="' + x + '"' + (x === g ? ' selected' : '') + '>' + (M.fr ? x + (x > 1 ? ' pages' : ' page') + (x === 20 ? ' (1 juz)' : '') : x === 20 ? 'جزء (20 صفحة)' : M.count(x, ['صفحة', 'صفحتان', 'صفحات', 'صفحة'])) + '</option>'; }).join('') + '</select></label></div></div>' +
        '<ol class="wird-w">' + wk.map(function (x) {
          return '<li' + (x.today ? ' class="today"' : '') + '>' + W.lantern(x.lit) + '<span>' + (x.today ? M.t('اليوم', 'Auj.') : new Intl.DateTimeFormat(M.fr ? 'fr' : 'ar', { weekday: M.fr ? 'short' : 'long' }).format(x.d)) + '</span><span class="vh">' + (x.lit ? M.t('مضاء', 'allumée') : M.t('غير مضاء', 'éteinte')) + '</span></li>';
        }).join('') + '</ol>';
      M.$('select', box).onchange = function () { M.store.set('goal', +this.value); draw(); };
    }
    draw(); document.addEventListener('wird', draw); window.addEventListener('pageshow', draw);
  };
})();
