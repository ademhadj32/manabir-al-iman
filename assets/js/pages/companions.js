(function () {
  var G = [['ten', M.t('العشرة المبشّرون بالجنة', 'Les dix promis au Paradis'), M.t('عشرة بشّرهم النبي ﷺ بالجنة في حديث واحد.', 'Le Prophète ﷺ leur a annoncé le Paradis dans un même hadith.')], ['house', M.t('من بيت النبي ﷺ', 'La famille du Prophète ﷺ'), M.t('من زوجاته وبناته وأعمامه.', 'Parmi ses épouses, ses filles et ses oncles.')], ['more', M.t('صحابة آخرون', 'Autres compagnons'), M.t('قرّاء ومعلّمون وقادة ورواة حديث.', 'Lecteurs du Coran, enseignants, chefs et transmetteurs de hadiths.')]];
  M.$('#list').innerHTML = G.map(function (g) {
    return '<section class="group"><div class="group-h"><h2>' + g[1] + '</h2><p>' + g[2] + '</p></div><div class="people">' + M.companions.filter(function (c) { return c.g === g[0]; }).map(function (c) {
      return '<article class="person" id="' + c.id + '"><h3>' + c.name + '</h3><p class="p-title">' + c.title + '</p><p>' + c.text + M.t('</p><p class="p-death">الوفاة: ', '</p><p class="p-death">Mort : ') + c.death + '</p></article>';
    }).join('') + '</div></section>';
  }).join('');
  M.$$('.person').forEach(function (c) { var r = document.createElement('div'); r.className = 'row'; c.appendChild(r); M.voice.attach(r, M.$('p:not([class])', c), { lang: M.fr ? 'fr' : 'ar', label: M.t('استمع (صوت آلي)', 'Écouter (voix automatique)') }); });
  M.$('#q').oninput = function () {
    var k = M.normName(this.value), n = 0;
    M.$$('.person').forEach(function (e) { var on = !k || M.normName(e.textContent).indexOf(k) > -1; e.hidden = !on; n += on; });
    M.$$('.group').forEach(function (g) { g.hidden = !M.$('.person:not([hidden])', g); });
    M.$('#none').hidden = !!n;
  };
  var t = location.hash && document.getElementById(location.hash.slice(1)); if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('flash'); }
})();
