/* Accès aux textes. Tout ce qui est lu une fois est gardé dans IndexedDB :
   une sourate déjà ouverte reste lisible sans connexion. */
(function () {
  var dbp = new Promise(function (res) {
    try {
      var r = indexedDB.open('manabir', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('texts'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = r.onblocked = function () { res(null); };
    } catch (e) { res(null); }
  });
  function read(key) {
    return dbp.then(function (db) {
      if (!db) return undefined;
      return new Promise(function (res) {
        var q = db.transaction('texts').objectStore('texts').get(key);
        q.onsuccess = function () { res(q.result); };
        q.onerror = function () { res(undefined); };
      });
    });
  }
  function write(key, val) {
    return dbp.then(function (db) {
      if (db) try { db.transaction('texts', 'readwrite').objectStore('texts').put(val, key); } catch (e) { /* non bloquant */ }
    });
  }
  function fetchJson(url) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 30000);
    return fetch(url, { signal: ctl.signal }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (t) { return JSON.parse(t.replace(/^\ufeff/, '')); })
      .finally(function () { clearTimeout(timer); });
  }
  function cached(key, url, pick) {
    return read(key).then(function (v) {
      if (v !== undefined) return v;
      return fetchJson(url).then(function (j) { var out = pick(j); write(key, out); return out; });
    });
  }

  var QDC = 'https://api.qurancdn.com/api/qdc/';
  var AQ = 'https://api.alquran.cloud/v1/';
  var HADITH = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/';
  var BASMALA = 'بسم الله الرحمن الرحيم';

  /* La source colle la basmala au premier verset : on l'en sépare (sauf Fatiha, où elle est un verset) */
  function stripBasmala(text, surah) {
    text = text.replace(/\ufeff/g, '');
    if (surah === 1 || surah === 9) return text;
    var w = text.split(' ');
    return M.norm(w.slice(0, 4).join(' ')) === BASMALA && w.length > 4 ? w.slice(4).join(' ') : text;
  }

  /* Découpe un verset de Tanzil en mots récités : les signes isolés (pauses, ۞, ۩) restent avec leur mot */
  function splitWords(text) {
    var out = [], lead = '';
    text.split(/\s+/).forEach(function (w) {
      if (!w) return;
      if (/[\u0621-\u064a\u0671]/.test(w)) { out.push(lead + w); lead = ''; }
      else if (out.length && w !== '\u06de') out[out.length - 1] += ' ' + w;
      else lead += w + ' ';
    });
    return out;
  }

  /* Corrections du minutage (assets/data) : mots oubliés ou mal datés par la source, repris de
     l'autre minutage de Quran.com. {sourate: {verset: [début, "mot.décalage mot.décalage …"]}} */
  var self = document.currentScript.src, fixes = {};
  function fixesOf(reciter) {
    return fixes[reciter] || (fixes[reciter] = fetchJson(self.replace(/js\/core\/api\.js/, 'data/temps-' + reciter + '.json')).catch(function () { delete fixes[reciter]; return {}; }));
  }
  /* Minutage des hadiths et des adhkar -> {numéro: "mot centième mot centième …"} */
  var marks = {};
  function marksOf(type) {
    var f = type === 'dhikr' ? 'voix-adhkar' : 'voix-hadiths';
    return marks[f] || (marks[f] = fetchJson(self.replace(/js\/core\/api\.js/, 'data/' + f + '.json')).catch(function (e) { delete marks[f]; throw e; }));
  }
  function mend(t, fix) {
    if (!fix) return t;
    return { url: t.url, v: t.v.map(function (v, i) {
      var f = fix[i + 1]; if (!f) return v;
      return [f[0], v[1], f[1].split(' ').map(function (x) { var k = x.split('.'), at = f[0] + +k[1]; return [+k[0], at, at]; })];
    }) };
  }

  /* Sans internet : un verset isolé se lit dans sa sourate, si elle est déjà dans l'appareil */
  function offline(s, a, e) { return read('surah4.' + s).then(function (d) { if (!d) throw e; return d[a - 1]; }); }

  M.api = {
    marks: marksOf,
    splitWords: splitWords,
    stripBasmala: stripBasmala,
    /* Texte découpé en mots (même découpage que le minutage audio), tafsir et traductions
       -> [{n, words, tafsir, fr, en, page, juz, sajda}] */
    surah: function (s) {
      var key = 'surah4.' + s;
      return read(key).then(function (v) {
        if (v !== undefined) return v;
        return Promise.all([
          fetchJson(QDC + 'verses/by_chapter/' + s + '?words=true&word_fields=text_uthmani,char_type_name&per_page=300'),
          fetchJson(AQ + 'surah/' + s + '/editions/quran-uthmani,ar.muyassar,fr.hamidullah,en.sahih')
        ]).then(function (r) {
          var vs = r[0].verses, e = r[1].data, count = M.surahs[s - 1].ayahs;
          if (vs.length !== count || e.length !== 4 || e[0].ayahs.length !== count) throw new Error('réponse incomplète');
          var out = vs.map(function (v, i) {
            /* Le texte affiché est celui de Tanzil ; le découpage de Quran.com sert de contrôle.
               12:39 et 12:41 : Tanzil écrit un mot autrement que le mushaf du Complexe du Roi Fahd, on prend donc l'autre source */
            var ref = v.words.filter(function (w) { return w.char_type_name === 'word'; }).map(function (w) { return w.text_uthmani; });
            var words = splitWords(stripBasmala(e[0].ayahs[i].text, i ? 1 : s));
            return {
              n: v.verse_number, page: v.page_number, juz: v.juz_number, sajda: !!v.sajdah_number,
              words: words.length === ref.length && !(s === 12 && (v.verse_number === 39 || v.verse_number === 41)) ? words : ref,
              tafsir: e[1].ayahs[i].text, fr: e[2].ayahs[i].text, en: e[3].ayahs[i].text
            };
          });
          write(key, out);
          return out;
        });
      });
    },
    /* Minutage d'une récitation, en millisecondes
       -> {url, v: [[début, fin, [[mot, début, fin], …]], …]} */
    timings: function (reciter, s) {
      return Promise.all([cached('time.' + reciter + '.' + s, QDC + 'audio/reciters/' + reciter + '/audio_files?chapter=' + s + '&segments=true', function (j) {
        var f = j.audio_files[0];
        if (!f || f.verse_timings.length !== M.surahs[s - 1].ayahs) throw new Error('minutage incomplet');
        return {
          url: f.audio_url.replace(/([^:])\/\//g, '$1/'),
          v: f.verse_timings.map(function (t) {
            return [t.timestamp_from, t.timestamp_to, (t.segments || []).filter(function (x) { return x.length >= 3; })];
          })
        };
      }), fixesOf(reciter)]).then(function (r) { return mend(r[0], r[1][s]); });
    },
    /* Une page du mushaf de Médine (glyphes du Complexe du Roi Fahd, une police par page)
       -> [[sourate, verset, mot (0 = numéro du verset), glyphe, ligne], …] et le juz */
    page: function (p) {
      return cached('page1.' + p, QDC + 'verses/by_page/' + p + '?words=true&word_fields=code_v2&per_page=all&mushaf=1', function (j) {
        var w = [];
        j.verses.forEach(function (v) {
          var k = v.verse_key.split(':');
          v.words.forEach(function (x) { if (x.page_number === p) w.push([+k[0], +k[1], x.char_type_name === 'end' ? 0 : x.position, x.code_v2, x.line_number]); });
        });
        if (!w.length) throw new Error('page vide');
        return { juz: j.verses[0].juz_number, w: w };
      });
    },
    pageOf: function (s, a) {
      return cached('pageof.' + s + '.' + a, QDC + 'verses/by_key/' + s + ':' + a + '?mushaf=1', function (j) { return j.verse.page_number; }).catch(function (e) { return offline(s, a, e).then(function (v) { return v.page; }); });
    },
    fontUrl: function (p) { return 'https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p' + p + '.woff2'; },
    pageFont: function (p) {
      var f = new FontFace('qcf' + p, 'url(' + M.api.fontUrl(p) + ')');
      return f.load().then(function (x) { document.fonts.add(x); });
    },
    ayah: function (s, a) {
      return cached('ayah2.' + s + '.' + a, AQ + 'ayah/' + s + ':' + a + '/editions/quran-uthmani,ar.muyassar,fr.hamidullah', function (j) {
        return { text: a === 1 ? stripBasmala(j.data[0].text, s) : j.data[0].text, tafsir: j.data[1].text, fr: j.data[2].text };
      }).catch(function (e) { return offline(s, a, e).then(function (v) { return { text: v.words.join(' '), tafsir: v.tafsir, fr: v.fr }; }); });
    },
    /* Texte simple de tout le Coran, pour la recherche -> [[sourate, verset, texte], …] */
    fullText: function () {
      return cached('quran.simple', AQ + 'quran/quran-simple', function (j) {
        var out = [];
        j.data.surahs.forEach(function (s) {
          s.ayahs.forEach(function (a) {
            out.push([s.number, a.numberInSurah, a.numberInSurah === 1 ? stripBasmala(a.text, s.number) : a.text]);
          });
        });
        return out;
      });
    },
    hadiths: function (book, lang) {
      lang = lang || 'ara';
      return cached('hadith.' + lang + '.' + book, HADITH + lang + '-' + book + '.min.json', function (j) {
        return j.hadiths.filter(function (h) { return h.text; }).map(function (h) { return { n: h.hadithnumber, text: h.text }; });
      });
    },
    hisn: function (id) {
      return cached('hisn.' + id, 'https://www.hisnmuslim.com/api/ar/' + id + '.json', function (j) {
        return j[Object.keys(j)[0]].map(function (x) { return { id: +x.ID, text: x.ARABIC_TEXT, repeat: +x.REPEAT || 1 }; });
      });
    }
  };

  /* États communs de chargement et d'erreur */
  M.loading = function (el, label) {
    el.innerHTML = '<div class="state" role="status"><span class="spinner" aria-hidden="true"></span>' + (label || M.t('جارٍ تحميل النص', 'Chargement du texte')) + '</div>';
  };
  M.failed = function (el, retry) {
    el.innerHTML = M.t('<div class="state"><p><strong>لم يكتمل تحميل النص.</strong><br>تحقّق من اتصالك بالإنترنت ثم أعد المحاولة.</p><button class="btn">إعادة المحاولة</button></div>', '<div class="state"><p><strong>Le texte n\'a pas pu être chargé.</strong><br>Vérifiez votre connexion, puis réessayez.</p><button class="btn">Réessayer</button></div>');
    M.$('button', el).onclick = retry;
  };
})();
