/* Quarante hadiths de Nawawi et quarante hadiths qudsi */
(function () {
  var B = { nawawi: M.t('الأربعون النووية', 'Les 40 hadiths de Nawawi'), qudsi: M.t('الأربعون القدسية', 'Les 40 hadiths qudsi') }, box = M.$('#list'), data = [], book;
  /* --- Écoute : enregistrement pour les 40 hadiths de Nawawi, voix de l'appareil pour le reste --- */
  var AUDIO = 'https://archive.org/download/hadits_10/hadits_', audio = new Audio(), playing = '', synth = window.speechSynthesis, turn = 0;
  audio.preload = 'none';
  function voice(lang) {
    var v = synth ? synth.getVoices().filter(function (x) { return x.lang.toLowerCase().replace('_', '-').indexOf(lang) === 0; }) : [];
    return v.find(function (x) { return x.localService; }) || v[0];
  }
  function button(mode, text, title) {
    return '<button class="btn h-play" data-do="' + mode + '" title="' + title + '">' + M.icon('play') + '<span>' + text + '</span></button>';
  }
  function listen(h) {
    var auto = M.t('صوت آلي من جهازك', 'Voix automatique de votre appareil');
    return (book === 'nawawi' ? button('rec', M.t('استمع', 'Écouter en arabe'), M.t('تسجيل صوتي', 'Enregistrement')) : voice('ar') ? button('ar', M.t('استمع (صوت آلي)', 'Arabe (voix automatique)'), auto) : '') +
      (h.fr && voice('fr') ? button('fr', 'Français (voix automatique)', auto) : '') + '<span class="h-bar" hidden><i></i></span>';
  }
  function mark(state) {
    M.$$('.h-play', box).forEach(function (b) {
      var card = b.closest('.hadith'), on = playing === card.dataset.n + b.dataset.do;
      b.setAttribute('aria-pressed', on); b.classList.toggle('wait', on && state === 'wait');
      b.firstElementChild.outerHTML = M.icon(on && state !== 'pause' ? 'pause' : 'play');
      if (on) card.classList.add('reading');
    });
  }
  function stop() {
    turn++; playing = ''; audio.pause(); if (synth) synth.cancel(); mark();
    M.$$('.reading', box).forEach(function (x) { x.classList.remove('reading'); });
    M.$$('.h-bar', box).forEach(function (x) { x.hidden = true; });
  }
  function failed() { stop(); M.toast(M.t('تعذّر تشغيل الصوت. تحقق من الاتصال ثم أعد المحاولة.', 'Le son n\'a pas pu démarrer. Vérifiez la connexion, puis réessayez.')); }
  function hear(h, mode) {
    var id = h.n + mode;
    if (playing === id) {
      if (mode !== 'rec') return stop();
      if (audio.paused) { audio.play(); mark(); } else { audio.pause(); mark('pause'); }
      return;
    }
    stop(); if (M.player.state()) M.player.pause();
    playing = id; mark('wait');
    if (mode === 'rec') { audio.src = AUDIO + M.pad(h.n) + '.mp3'; audio.play().catch(function (e) { if (e.name !== 'AbortError') failed(); }); return; }
    /* Phrases courtes : certains navigateurs coupent les longs textes */
    var my = turn, parts = (mode === 'fr' ? h.fr : h.text).match(/[^.،,;:!?؟\n]+[.،,;:!?؟\n]*/g) || [], i = 0;
    (function next() {
      if (my !== turn) return;
      if (i >= parts.length) return stop();
      var u = new SpeechSynthesisUtterance(parts[i++]); u.voice = voice(mode); u.lang = u.voice ? u.voice.lang : mode; u.rate = .9;
      u.onstart = function () { if (my === turn) mark(); }; u.onend = next;
      u.onerror = function () { if (my === turn) failed(); };
      synth.speak(u);
    })();
  }
  audio.onplaying = function () { mark(); };
  audio.onerror = function () { if (/rec$/.test(playing)) failed(); };
  audio.onended = stop;
  audio.ontimeupdate = function () {
    var c = playing && M.$('#h' + parseInt(playing, 10)), b = c && M.$('.h-bar', c);
    if (!b || !audio.duration) return;
    b.hidden = false; b.firstElementChild.style.width = audio.currentTime / audio.duration * 100 + '%';
  };
  document.addEventListener('player', function (e) { if (e.detail && e.detail.playing && playing) stop(); });
  window.addEventListener('pagehide', function () { if (synth) synth.cancel(); });
  if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', function () { if (data.length && !playing) draw(); });

  function draw() {
    if (playing) stop();
    var k = M.norm(M.$('#q').value), L = data.filter(function (h) { return !k || M.norm(h.text + ' ' + h.fr).indexOf(k) > -1 || String(h.n) === k; });
    box.innerHTML = L.map(function (h) {
      return '<article class="hadith" id="h' + h.n + '" data-n="' + h.n + M.t('"><h2>الحديث ', '"><h2>Hadith ') + h.n + '</h2>' + (h.fr ? '<p class="hadith-t">' + M.esc(h.fr) + '</p><details class="h-ar"><summary>Lire le texte arabe</summary>' : '') + '<p class="hadith-t" lang="ar" dir="rtl">' + M.esc(h.text) + '</p>' + (h.fr ? '</details>' : '') + '<div class="row">' + listen(h) +
        M.t('<button class="ib" data-do="save" aria-label="حفظ الحديث" title="حفظ" aria-pressed="', '<button class="ib" data-do="save" aria-label="Enregistrer ce hadith" title="Enregistrer" aria-pressed="') + M.saved.has('hadith', book + h.n) + '">' + M.icon('save') + '</button>' +
        M.t('<button class="ib" data-do="copy" aria-label="نسخ الحديث" title="نسخ">', '<button class="ib" data-do="copy" aria-label="Copier ce hadith" title="Copier">') + M.icon('copy') + M.t('</button><button class="ib" data-do="share" aria-label="مشاركة الحديث" title="مشاركة">', '</button><button class="ib" data-do="share" aria-label="Partager ce hadith" title="Partager">') + M.icon('share') + '</button></div></article>';
    }).join('') || M.t('<p class="note">لا يوجد حديث بهذه الكلمة في ', '<p class="note">Aucun résultat dans ') + B[book] + M.t('. جرّب كلمة أخرى أو رقم الحديث.</p>', '. Essayez un autre mot ou un numéro.</p>');
    if (L.length && book === 'nawawi') box.insertAdjacentHTML('beforeend', '<p class="note">' + M.t('التسجيلات: ', 'Enregistrements : ') + '<a href="https://archive.org/details/hadits_10" target="_blank" rel="noopener">Bismillah Hadith, archive.org</a> (CC BY-SA 4.0).</p>');
  }
  function load() {
    book = M.$('[name=book]:checked').value; M.loading(box);
    var b = book;
    Promise.all([M.api.hadiths(b), M.fr ? M.api.hadiths(b, 'fra') : []]).then(function (r) {
      if (b !== book) return;
      var F = {}; r[1].forEach(function (h) { F[h.n] = M.cleanHadith(h.text); });
      data = r[0].map(function (h) { return { n: h.n, text: M.cleanHadith(h.text), fr: F[h.n] || '' }; }); draw();
      var t = location.hash && M.$(location.hash.replace(/[^#\w]/g, '')); if (t) t.scrollIntoView();
    }, function () { M.failed(box, load); });
  }
  M.$('#q').oninput = draw;
  M.$$('[name=book]').forEach(function (r) { if (r.value === M.param('b')) r.checked = true; r.onchange = function () { history.replaceState(null, '', location.pathname + '?b=' + this.value); load(); }; });
  M.$('#random').onclick = function () {
    if (!data.length) return; M.$('#q').value = ''; draw();
    var e = M.$('#h' + data[Math.floor(Math.random() * data.length)].n);
    e.scrollIntoView({ block: 'center' }); e.classList.add('flash'); setTimeout(function () { e.classList.remove('flash'); }, 1800);
  };
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do]'); if (!b) return;
    var h = data.find(function (x) { return x.n === +b.closest('.hadith').dataset.n; }), t = B[book] + M.t('، الحديث ', ', hadith ') + h.n;
    if (/^(rec|ar|fr)$/.test(b.dataset.do)) return hear(h, b.dataset.do);
    ({ save: function () { b.setAttribute('aria-pressed', M.saved.toggle({ type: 'hadith', id: book + h.n, title: t, text: h.fr || h.text, b: book, n: h.n })); },
      copy: function () { M.copy((h.fr ? h.fr + '\n\n' : '') + h.text + '\n[' + t + ']'); }, share: function () { M.share(t, h.fr || h.text); } })[b.dataset.do]();
  });
  load();
})();
