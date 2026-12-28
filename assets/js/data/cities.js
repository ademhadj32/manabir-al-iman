/* [id, nom, latitude, longitude, fuseau, méthode de calcul] */
M.cityGroups = [
  [M.t('الجزائر', 'Algérie'), [
    ['alger', M.t('الجزائر العاصمة', 'Alger'), 36.7538, 3.0588], ['oran', M.t('وهران', 'Oran'), 35.6971, -0.6308], ['constantine', M.t('قسنطينة', 'Constantine'), 36.365, 6.6147],
    ['annaba', M.t('عنابة', 'Annaba'), 36.9, 7.7667], ['blida', M.t('البليدة', 'Blida'), 36.47, 2.8277], ['batna', M.t('باتنة', 'Batna'), 35.5559, 6.1741],
    ['setif', M.t('سطيف', 'Sétif'), 36.1898, 5.4108], ['tlemcen', M.t('تلمسان', 'Tlemcen'), 34.8783, -1.315], ['sba', M.t('سيدي بلعباس', 'Sidi Bel Abbès'), 35.1899, -0.6308],
    ['mostaganem', M.t('مستغانم', 'Mostaganem'), 35.9311, 0.0892], ['mascara', M.t('معسكر', 'Mascara'), 35.3966, 0.1403], ['chlef', M.t('الشلف', 'Chlef'), 36.1647, 1.3317],
    ['tiaret', M.t('تيارت', 'Tiaret'), 35.371, 1.317], ['bejaia', M.t('بجاية', 'Béjaïa'), 36.7509, 5.0567], ['tizi', M.t('تيزي وزو', 'Tizi Ouzou'), 36.7118, 4.0459],
    ['djelfa', M.t('الجلفة', 'Djelfa'), 34.6728, 3.263], ['biskra', M.t('بسكرة', 'Biskra'), 34.8504, 5.7281], ['ghardaia', M.t('غرداية', 'Ghardaïa'), 32.4909, 3.6735],
    ['ouargla', M.t('ورقلة', 'Ouargla'), 31.9493, 5.325], ['bechar', M.t('بشار', 'Béchar'), 31.6167, -2.2167], ['adrar', M.t('أدرار', 'Adrar'), 27.8743, -0.2939],
    ['tamanrasset', M.t('تمنراست', 'Tamanrasset'), 22.785, 5.5228]
  ].map(function (c) { return c.concat('Africa/Algiers', 'algeria'); })],
  [M.t('مدن أخرى', 'Autres villes'), [
    ['makkah', M.t('مكة المكرمة', 'La Mecque'), 21.4225, 39.8262, 'Asia/Riyadh', 'makkah'], ['madinah', M.t('المدينة المنورة', 'Médine'), 24.4686, 39.6142, 'Asia/Riyadh', 'makkah'],
    ['quds', M.t('القدس', 'Jérusalem (Al-Quds)'), 31.7683, 35.2137, 'Asia/Jerusalem', 'mwl'], ['cairo', M.t('القاهرة', 'Le Caire'), 30.0444, 31.2357, 'Africa/Cairo', 'egypt'],
    ['tunis', M.t('تونس', 'Tunis'), 36.8065, 10.1815, 'Africa/Tunis', 'tunisia'], ['rabat', M.t('الرباط', 'Rabat'), 34.0209, -6.8416, 'Africa/Casablanca', 'morocco'],
    ['istanbul', M.t('إسطنبول', 'Istanbul'), 41.0082, 28.9784, 'Europe/Istanbul', 'turkey'], ['paris', M.t('باريس', 'Paris'), 48.8566, 2.3522, 'Europe/Paris', 'france'],
    ['marseille', M.t('مرسيليا', 'Marseille'), 43.2965, 5.3698, 'Europe/Paris', 'france'], ['brussels', M.t('بروكسل', 'Bruxelles'), 50.8503, 4.3517, 'Europe/Brussels', 'mwl'],
    ['london', M.t('لندن', 'Londres'), 51.5074, -0.1278, 'Europe/London', 'mwl'], ['montreal', M.t('مونتريال', 'Montréal'), 45.5017, -73.5673, 'America/Toronto', 'isna']
  ]]
];
(function () {
  function obj(c) { return { id: c[0], name: c[1], lat: c[2], lng: c[3], tz: c[4], method: c[5] }; }
  /* Ville choisie, position GPS, ou Alger par défaut */
  M.city = function () {
    var id = M.store.get('city', 'alger'), c;
    if (id === 'gps') c = M.store.get('gps', null);
    M.cityGroups.forEach(function (g) { g[1].forEach(function (x) { if (x[0] === id) c = obj(x); }); });
    c = c || obj(M.cityGroups[0][1][0]);
    var m = M.store.get('method', '');
    if (m && M.sun.METHODS[m]) c.method = m;
    return c;
  };
  M.cityOptions = function () {
    var id = M.store.get('city', 'alger');
    return (id === 'gps' ? M.t('<option value="gps" selected>موقعي الحالي</option>', '<option value="gps" selected>Ma position</option>') : '') + M.cityGroups.map(function (g) {
      return '<optgroup label="' + g[0] + '">' + g[1].map(function (c) {
        return '<option value="' + c[0] + '"' + (c[0] === id ? ' selected' : '') + '>' + c[1] + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
  };
  M.locate = function (done) {
    if (!navigator.geolocation) return M.toast(M.t('متصفحك لا يدعم تحديد الموقع. اختر مدينتك من القائمة.', 'Votre navigateur ne gère pas la localisation. Choisissez votre ville dans la liste.'));
    navigator.geolocation.getCurrentPosition(function (p) {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      M.store.set('gps', { id: 'gps', name: M.t('موقعي الحالي', 'Ma position'), lat: +p.coords.latitude.toFixed(3), lng: +p.coords.longitude.toFixed(3), tz: tz, method: /Algiers/.test(tz) ? 'algeria' : 'mwl' });
      M.store.set('city', 'gps'); done();
    }, function () { M.toast(M.t('لم نتمكن من تحديد موقعك. اختر مدينتك من القائمة.', 'Position introuvable. Choisissez votre ville dans la liste.')); }, { timeout: 10000 });
  };
})();
