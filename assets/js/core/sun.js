/* Calcul astronomique local : heures de prière, hauteur du soleil, qibla.
   Aucune position n'est envoyée sur Internet. */
(function () {
  var D = Math.PI / 180;
  function sin(x) { return Math.sin(x * D); } function cos(x) { return Math.cos(x * D); }
  function asin(x) { return Math.asin(x) / D; } function acos(x) { return Math.acos(x) / D; }
  function fix(a, b) { a -= b * Math.floor(a / b); return a < 0 ? a + b : a; }

  function julian(y, m, d) {
    if (m <= 2) { y--; m += 12; }
    var a = Math.floor(y / 100);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + 2 - a + Math.floor(a / 4) - 1524.5;
  }
  function sunPos(jd) {
    var n = jd - 2451545, g = fix(357.529 + 0.98560028 * n, 360), q = fix(280.459 + 0.98564736 * n, 360);
    var L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360), e = 23.439 - 0.00000036 * n;
    var ra = fix(Math.atan2(cos(e) * sin(L), cos(L)) / D / 15, 24);
    var eqt = q / 15 - ra;
    if (eqt > 12) eqt -= 24; if (eqt < -12) eqt += 24;
    return { decl: asin(sin(e) * sin(L)), eqt: eqt };
  }

  /* [nom, angle Fajr, angle Isha, minutes fixes pour Isha, minutes ajoutées au Maghrib]
     Algérie : règle retrouvée à partir du tableau du ministère (Ramadan 1447, 19/02/2026, 61 localités) :
     Fajr à 18° arrondi à la minute suivante, Maghrib = coucher du soleil arrondi à la minute suivante + 3. */
  var METHODS = {
    algeria: [M.t('وزارة الشؤون الدينية، الجزائر', 'Ministère des Affaires religieuses, Algérie'), 18, 17, 0, 3], mwl: [M.t('رابطة العالم الإسلامي', 'Ligue islamique mondiale'), 18, 17],
    makkah: [M.t('أم القرى، مكة المكرمة', 'Umm al-Qura, La Mecque'), 18.5, 0, 90], egypt: [M.t('الهيئة المصرية العامة للمساحة', 'Autorité égyptienne de topographie'), 19.5, 17.5],
    morocco: [M.t('وزارة الأوقاف، المغرب', 'Ministère des Habous, Maroc'), 19, 17], tunisia: [M.t('تونس', 'Tunis'), 18, 18],
    turkey: [M.t('رئاسة الشؤون الدينية، تركيا', 'Diyanet, Turquie'), 18, 17], france: [M.t('مسلمو فرنسا (12°)', 'Musulmans de France (12°)'), 12, 12],
    isna: [M.t('أمريكا الشمالية (ISNA)', 'Amérique du Nord (ISNA)'), 15, 15]
  };

  /* Décalage horaire (heures) d'un fuseau à midi ce jour-là */
  function tzOffset(tz, y, m, d) {
    var u = Date.UTC(y, m - 1, d, 12), p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(u).forEach(function (x) { p[x.type] = +x.value; });
    return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - u) / 36e5;
  }

  /* Minutes depuis minuit local pour chaque prière */
  function times(y, m, d, city) {
    var me = METHODS[city.method] || METHODS.mwl, lat = city.lat;
    var jd = julian(y, m, d) - city.lng / 360, off = tzOffset(city.tz, y, m, d) - city.lng / 15;
    function noon(t) { return fix(12 - sunPos(jd + t).eqt, 24); }
    function at(angle, t, before) {
      var dec = sunPos(jd + t).decl;
      var x = (-sin(angle) - sin(dec) * sin(lat)) / (cos(dec) * cos(lat));
      if (x < -1 || x > 1) return NaN;
      var h = acos(x) / 15; return noon(t) + (before ? -h : h);
    }
    function asr(t) {
      var dec = sunPos(jd + t).decl;
      return at(-Math.atan(1 / (1 + Math.tan(Math.abs(lat - dec) * D))) / D, t, false);
    }
    var g = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 15, maghrib: 18, isha: 18 };
    for (var i = 0; i < 3; i++) {
      var r = {
        fajr: at(me[1], g.fajr / 24, true), sunrise: at(0.833, g.sunrise / 24, true), dhuhr: noon(g.dhuhr / 24),
        asr: asr(g.asr / 24), maghrib: at(0.833, g.maghrib / 24, false), isha: at(me[2], g.isha / 24, false)
      };
      for (var k in r) if (!isNaN(r[k])) g[k] = r[k];
    }
    if (me[3]) r.isha = r.maghrib + me[3] / 60;
    /* Hautes latitudes : si le crépuscule ne finit pas, on prend une part de la nuit */
    var night = 24 - (r.maghrib - r.sunrise);
    if (isNaN(r.fajr) || r.sunrise - r.fajr > night * me[1] / 60) r.fajr = r.sunrise - night * me[1] / 60;
    if (!me[3] && (isNaN(r.isha) || r.isha - r.maghrib > night * me[2] / 60)) r.isha = r.maghrib + night * me[2] / 60;
    var out = {};
    /* Ajustement personnel, en minutes, pour coller à la mosquée du quartier */
    var adj = M.store.get('adjust', {});
    for (var j in r) {
      var x = (r[j] + off) * 60;
      out[j] = (me[4] && j !== 'sunrise' ? (j === 'maghrib' ? Math.ceil(x) + me[4] : Math.ceil(x - .05)) : Math.round(x)) + (adj[j] || 0);
    }
    return out;
  }

  /* Hauteur du soleil (degrés) à une minute locale donnée */
  function altitude(y, m, d, min, city) {
    var utc = min / 60 - tzOffset(city.tz, y, m, d), p = sunPos(julian(y, m, d) + utc / 24);
    var H = (utc + city.lng / 15 + p.eqt - 12) * 15;
    return asin(sin(city.lat) * sin(p.decl) + cos(city.lat) * cos(p.decl) * cos(H));
  }

  function now(tz) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { y: p.year, m: p.month, d: p.day, min: p.hour * 60 + p.minute, sec: p.second };
  }
  function shift(t, days) {
    var x = new Date(Date.UTC(t.y, t.m - 1, t.d + days));
    return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() };
  }

  var KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  M.sun = {
    METHODS: METHODS, KEYS: KEYS, times: times, altitude: altitude, now: now, shift: shift,
    NAMES: { fajr: M.t('الفجر', 'Fajr'), sunrise: M.t('الشروق', 'Lever du soleil'), dhuhr: M.t('الظهر', 'Dhuhr'), asr: M.t('العصر', 'Asr'), maghrib: M.t('المغرب', 'Maghrib'), isha: M.t('العشاء', 'Isha') },
    hm: function (min) { min = ((min % 1440) + 1440) % 1440; return M.pad(Math.floor(min / 60)) + ':' + M.pad(min % 60); },
    /* Prochaine prière : {key, left (secondes), tomorrow} */
    next: function (city) {
      var n = now(city.tz), t = times(n.y, n.m, n.d, city), s = n.min * 60 + n.sec;
      for (var i = 0; i < KEYS.length; i++) {
        if (KEYS[i] !== 'sunrise' && t[KEYS[i]] * 60 > s) return { key: KEYS[i], left: t[KEYS[i]] * 60 - s, today: t, now: n };
      }
      var a = shift(n, 1);
      return { key: 'fajr', left: times(a.y, a.m, a.d, city).fajr * 60 + 86400 - s, tomorrow: true, today: t, now: n };
    },
    qibla: function (lat, lng) {
      var kl = 21.4225, kg = 39.8262, dg = kg - lng;
      return fix(Math.atan2(sin(dg), cos(lat) * Math.tan(kl * D) - sin(lat) * cos(dg)) / D, 360);
    },
    distance: function (lat, lng) {
      return Math.round(6371 * Math.acos(sin(lat) * sin(21.4225) + cos(lat) * cos(21.4225) * cos(39.8262 - lng)));
    },
    /* Date hégirienne (calendrier Umm al-Qura) d'un jour civil */
    hijri: function (t) {
      var d = new Date(Date.UTC(t.y, t.m - 1, t.d, 12)), o = { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' };
      if (M.fr) return new Intl.DateTimeFormat('fr-u-ca-islamic-umalqura', o).format(d).replace(/(\d{4}).*$/, '$1') + ' H';
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', o).format(d).replace(/\s*هـ$/, '') + ' هـ';
    },
    hijriDay: function (t) {
      return +new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric' }).format(new Date(Date.UTC(t.y, t.m - 1, t.d, 12)));
    },
    greg: function (t) {
      return new Intl.DateTimeFormat(M.fr ? 'fr' : 'ar-DZ-u-nu-latn', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Date.UTC(t.y, t.m - 1, t.d, 12)));
    }
  };
})();
