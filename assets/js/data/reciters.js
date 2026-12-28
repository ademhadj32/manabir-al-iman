/* Récitateurs disposant d'un minutage mot par mot (id = identifiant Quran.com) */
M.reciters = [
  { id: 7, name: M.t('مشاري العفاسي', 'Mishary Al-Afasy') },
  { id: 6, name: M.t('محمود خليل الحصري', 'Mahmoud Khalil Al-Husary') },
  { id: 12, name: M.t('الحصري، المصحف المعلّم', 'Al-Husary, version pédagogique') },
  { id: 2, name: M.t('عبد الباسط عبد الصمد', 'Abdul Basit Abdus Samad') },
  { id: 9, name: M.t('محمد صديق المنشاوي', 'Mohamed Siddiq Al-Minshawi') },
  { id: 3, name: M.t('عبد الرحمن السديس', 'Abdur-Rahman As-Sudais') },
  { id: 10, name: M.t('سعود الشريم', 'Saoud Ash-Shuraim') },
  { id: 4, name: M.t('أبو بكر الشاطري', 'Abu Bakr Ash-Shatri') },
  { id: 5, name: M.t('هاني الرفاعي', 'Hani Ar-Rifai') },
  { id: 97, name: M.t('ياسر الدوسري', 'Yasser Ad-Dussary') }
];
M.reciter = function () {
  var id = +M.store.get('reciter', 7);
  return M.reciters.find(function (r) { return r.id === id; }) || M.reciters[0];
};
M.reciterOptions = function () {
  var cur = M.reciter().id;
  return M.reciters.map(function (r) { return '<option value="' + r.id + '"' + (r.id === cur ? ' selected' : '') + '>' + r.name + '</option>'; }).join('');
};
