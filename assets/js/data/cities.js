/* [id, nom, latitude, longitude, fuseau, méthode de calcul]
   Algérie : les 69 wilayas, dans l'ordre des numéros officiels (chef-lieu de chaque wilaya). */
M.cityGroups = [
  [M.t('ولايات الجزائر (69)', 'Algérie (69 wilayas)'), [
    ['adrar', M.t('01. أدرار', '01. Adrar'), 27.8743, -0.2972],
    ['chlef', M.t('02. الشلف', '02. Chlef'), 36.1647, 1.3317],
    ['w3', M.t('03. الأغواط', '03. Laghouat'), 33.8, 2.875],
    ['w4', M.t('04. أم البواقي', '04. Oum El Bouaghi'), 35.8706, 7.117],
    ['batna', M.t('05. باتنة', '05. Batna'), 35.556, 6.1741],
    ['bejaia', M.t('06. بجاية', '06. Béjaïa'), 36.7509, 5.0567],
    ['biskra', M.t('07. بسكرة', '07. Biskra'), 34.8509, 5.7291],
    ['bechar', M.t('08. بشار', '08. Béchar'), 31.6167, -2.2167],
    ['blida', M.t('09. البليدة', '09. Blida'), 36.47, 2.8319],
    ['w10', M.t('10. البويرة', '10. Bouira'), 36.3776, 3.8962],
    ['tamanrasset', M.t('11. تمنراست', '11. Tamanrasset'), 22.7888, 5.5228],
    ['w12', M.t('12. تبسة', '12. Tébessa'), 35.4056, 8.1242],
    ['tlemcen', M.t('13. تلمسان', '13. Tlemcen'), 34.8828, -1.3167],
    ['tiaret', M.t('14. تيارت', '14. Tiaret'), 35.3667, 1.3167],
    ['tizi', M.t('15. تيزي وزو', '15. Tizi Ouzou'), 36.7333, 4.05],
    ['alger', M.t('16. الجزائر العاصمة', '16. Alger'), 36.7763, 3.0582],
    ['djelfa', M.t('17. الجلفة', '17. Djelfa'), 34.6728, 3.25],
    ['w18', M.t('18. جيجل', '18. Jijel'), 36.8205, 5.7667],
    ['setif', M.t('19. سطيف', '19. Sétif'), 36.1911, 5.4151],
    ['w20', M.t('20. سعيدة', '20. Saïda'), 34.8333, 0.15],
    ['w21', M.t('21. سكيكدة', '21. Skikda'), 36.8762, 6.9],
    ['sba', M.t('22. سيدي بلعباس', '22. Sidi Bel Abbès'), 35.2022, -0.6299],
    ['annaba', M.t('23. عنابة', '23. Annaba'), 36.9, 7.7667],
    ['w24', M.t('24. قالمة', '24. Guelma'), 36.466, 7.4206],
    ['constantine', M.t('25. قسنطينة', '25. Constantine'), 36.3642, 6.6084],
    ['w26', M.t('26. المدية', '26. Médéa'), 36.2675, 2.75],
    ['mostaganem', M.t('27. مستغانم', '27. Mostaganem'), 35.9247, 0.09],
    ['w28', M.t('28. المسيلة', '28. M\'Sila'), 35.71, 4.5472],
    ['mascara', M.t('29. معسكر', '29. Mascara'), 35.4, 0.1333],
    ['ouargla', M.t('30. ورقلة', '30. Ouargla'), 31.95, 5.3167],
    ['oran', M.t('31. وهران', '31. Oran'), 35.7083, -0.6331],
    ['w32', M.t('32. البيض', '32. El Bayadh'), 33.6843, 1.0182],
    ['w33', M.t('33. إليزي', '33. Illizi'), 26.4833, 8.4833],
    ['w34', M.t('34. برج بوعريريج', '34. Bordj Bou Arreridj'), 36.0704, 4.7667],
    ['w35', M.t('35. بومرداس', '35. Boumerdès'), 36.766, 3.477],
    ['w36', M.t('36. الطارف', '36. El Tarf'), 36.7667, 8.317],
    ['w37', M.t('37. تندوف', '37. Tindouf'), 27.6706, -8.1272],
    ['w38', M.t('38. تيسمسيلت', '38. Tissemsilt'), 35.6072, 1.8108],
    ['w39', M.t('39. الوادي', '39. El Oued'), 33.3611, 6.8606],
    ['w40', M.t('40. خنشلة', '40. Khenchela'), 35.4358, 7.1433],
    ['w41', M.t('41. سوق أهراس', '41. Souk Ahras'), 36.2864, 7.9508],
    ['w42', M.t('42. تيبازة', '42. Tipaza'), 36.5919, 2.443],
    ['w43', M.t('43. ميلة', '43. Mila'), 36.4503, 6.2644],
    ['w44', M.t('44. عين الدفلى', '44. Aïn Defla'), 36.2652, 1.9703],
    ['w45', M.t('45. النعامة', '45. Naâma'), 33.2667, -0.3167],
    ['w46', M.t('46. عين تموشنت', '46. Aïn Témouchent'), 35.297, -1.1333],
    ['ghardaia', M.t('47. غرداية', '47. Ghardaïa'), 32.4833, 3.6667],
    ['w48', M.t('48. غليزان', '48. Relizane'), 35.7333, 0.5589],
    ['w49', M.t('49. تيميمون', '49. Timimoun'), 29.25, 0.2286],
    ['w50', M.t('50. برج باجي مختار', '50. Bordj Badji Mokhtar'), 21.3292, 0.9542],
    ['w51', M.t('51. أولاد جلال', '51. Ouled Djellal'), 34.4254, 5.0644],
    ['w52', M.t('52. بني عباس', '52. Béni Abbès'), 30.1317, -2.169],
    ['w53', M.t('53. عين صالح', '53. In Salah'), 27.1935, 2.4833],
    ['w54', M.t('54. عين قزام', '54. In Guezzam'), 19.5697, 5.7681],
    ['w55', M.t('55. تقرت', '55. Touggourt'), 33.1, 6.058],
    ['w56', M.t('56. جانت', '56. Djanet'), 24.5527, 9.4842],
    ['w57', M.t('57. المغير', '57. El M\'Ghair'), 33.953, 5.9242],
    ['w58', M.t('58. المنيعة', '58. El Meniaa'), 30.5756, 2.8858],
    ['w59', M.t('59. آفلو', '59. Aflou'), 34.1128, 2.1019],
    ['w60', M.t('60. الأبيض سيدي الشيخ', '60. El Abiodh Sidi Cheikh'), 32.8986, 0.5444],
    ['w61', M.t('61. العريشة', '61. El Aricha'), 34.2226, -1.257],
    ['w62', M.t('62. القنطرة', '62. El Kantara'), 35.2231, 5.7093],
    ['w63', M.t('63. بريكة', '63. Barika'), 35.3972, 5.3658],
    ['w64', M.t('64. بوسعادة', '64. Bou Saâda'), 35.2192, 4.174],
    ['w65', M.t('65. بئر العاتر', '65. Bir El Ater'), 34.7449, 8.06],
    ['w66', M.t('66. قصر البخاري', '66. Ksar El Boukhari'), 35.8889, 2.749],
    ['w67', M.t('67. قصر الشلالة', '67. Ksar Chellala'), 35.2122, 2.3189],
    ['w68', M.t('68. عين وسارة', '68. Aïn Oussera'), 35.4543, 2.9044],
    ['w69', M.t('69. مسعد', '69. Messaad'), 34.1543, 3.5031]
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
  function obj(c) { return { id: c[0], name: c[1].replace(/^\d+\. /, ''), lat: c[2], lng: c[3], tz: c[4], method: c[5] }; }
  /* Ville choisie, position GPS, ou Alger par défaut */
  M.city = function () {
    var id = M.store.get('city', 'alger'), c;
    if (id === 'gps') c = M.store.get('gps', null);
    M.cityGroups.forEach(function (g) { g[1].forEach(function (x) { if (x[0] === id) c = obj(x); }); });
    c = c || obj(M.cityGroups[0][1][15]); /* 16. Alger */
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
