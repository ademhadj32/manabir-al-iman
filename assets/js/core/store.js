/* Noyau : espace de noms M, réglages, utilitaires.
   Chargé dans <head> pour appliquer le thème avant l'affichage. */
(function () {
  var root = document.documentElement.getAttribute('data-root') || '';
  var PREFIX = 'manabir.';

  var M = (window.M = {
    root: root,
    page: function (name) { return name === 'index' ? root + 'index.html' : root + 'pages/' + name + '.html'; },
    surahUrl: function (s, a) { return M.page('surah') + '?s=' + s + (a ? '&a=' + a : ''); },
    param: function (k) { return new URLSearchParams(location.search).get(k); }
  });

  M.store = {
    get: function (k, def) {
      try { var v = localStorage.getItem(PREFIX + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
    },
    set: function (k, v) {
      try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* stockage plein ou bloqué */ }
    }
  };

  /* Langue : arabe par défaut, français au choix (bouton d'en-tête ou ?lang=fr) */
  var asked = M.param('lang');
  if (asked === 'fr' || asked === 'ar') M.store.set('lang', asked);
  M.fr = M.store.get('lang', 'ar') === 'fr';
  document.documentElement.lang = M.fr ? 'fr' : 'ar';
  document.documentElement.dir = M.fr ? 'ltr' : 'rtl';
  M.t = function (ar, fr) { return M.fr ? fr : ar; };
  /* Complète une liste de données avec ses textes français : {id: [nom, sous-titre, texte]} */
  M.frMerge = function (list, map, keys) {
    if (M.fr) list.forEach(function (x) { if (map[x.id]) keys.forEach(function (k, i) { x[k] = map[x.id][i]; }); });
  };

  /* Thème */
  M.applyTheme = function () {
    var t = M.store.get('theme', null);
    if (!t) t = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    return t;
  };
  M.applyTheme();

  /* Utilitaires */
  M.$ = function (s, el) { return (el || document).querySelector(s); };
  M.$$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  M.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  M.arDigits = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  M.pad = function (n, l) { return String(n).padStart(l || 2, '0'); };

  /* Texte arabe sans voyelles ni variantes, pour comparer et chercher */
  M.norm = function (s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\ufeff]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
  };
  M.normName = function (s) { return M.norm(s).replace(/(^|\s)ال/g, '$1'); };

  /* Accord du nombre en arabe : M.count(3, ['آية','آيتان','آيات','آية']) */
  M.count = function (n, f) {
    if (n === 1) return f[0] + ' واحدة';
    if (n === 2) return f[1];
    var r = n % 100;
    return n + ' ' + (r >= 3 && r <= 10 ? f[2] : f[3]);
  };
  M.ayahCount = function (n) { return M.fr ? n + (n > 1 ? ' versets' : ' verset') : M.count(n, ['آية', 'آيتان', 'آيات', 'آية']); };

  /* Favoris : {type:'ayah'|'hadith'|'dhikr', id, title, text, url} */
  M.saved = {
    all: function () { return M.store.get('saved', []); },
    has: function (type, id) { return M.saved.all().some(function (x) { return x.type === type && x.id === id; }); },
    toggle: function (item) {
      var list = M.saved.all(), had = M.saved.has(item.type, item.id);
      list = list.filter(function (x) { return !(x.type === item.type && x.id === item.id); });
      if (!had) list.unshift(item);
      M.store.set('saved', list);
      M.toast(had ? M.t('أُزيل من المحفوظات', 'Retiré des favoris') : M.t('أُضيف إلى المحفوظات', 'Ajouté aux favoris'));
      return !had;
    }
  };
})();
