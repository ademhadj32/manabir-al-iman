/* Lecteur audio commun, synchronisé avec le texte.
   Un seul fichier par sourate ; le minutage donne à chaque instant le verset et le mot récités.
   Événements : « player » (état) et « playerword » {surah, ayah, word} à chaque nouveau mot.
   L'état survit au changement de page (sessionStorage). */
(function () {
  var audio = new Audio(), st = null, tm = null, bar, job = 0, loops = 0, lastSave = 0, raf = 0, word = 0, aim = 0, pending = false, pass = 0, resend = 0;
  audio.preload = 'auto';

  /* Pendant un déplacement le navigateur peut annoncer 0 : la position demandée (st.t) fait foi */
  function at() { return pending || audio.seeking ? st.t : audio.currentTime; }
  function move(t) { st.t = t; resend = 3; audio.currentTime = t; }
  function save() {
    try {
      if (!st) return sessionStorage.removeItem('manabir.player');
      sessionStorage.setItem('manabir.player', JSON.stringify({ surah: st.surah, ayah: st.ayah, t: at(), playing: !audio.paused, only: st.only }));
    } catch (e) { /* non bloquant */ }
  }
  function emit() { document.dispatchEvent(new CustomEvent('player', { detail: M.player.state() })); }
  function emitWord() { document.dispatchEvent(new CustomEvent('playerword', { detail: st ? { surah: st.surah, ayah: st.ayah, word: word } : null })); }
  function fmt(t) { return isFinite(t) ? Math.floor(t / 60) + ':' + M.pad(Math.floor(t % 60)) : '0:00'; }

  /* Verset récité à l'instant ms (recherche dichotomique) */
  function ayahAt(ms) {
    var lo = 0, hi = tm.v.length - 1;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (tm.v[mid][0] <= ms) lo = mid; else hi = mid - 1; }
    return lo + 1;
  }
  function wordAt(a, ms) {
    var seg = tm.v[a - 1][2], w = 0;
    for (var i = 0; i < seg.length && seg[i][1] <= ms; i++) w = seg[i][0];
    return w;
  }
  function sync() {
    if (!st || !tm || pending) return;
    var ms = at() * 1000 + 40;
    /* Le navigateur se place parfois un peu avant le point demandé : on ne revient pas au verset précédent */
    if (aim && ms < aim) { if (aim - ms < 700) ms = aim; } else aim = 0;
    var a = ayahAt(ms);
    if (a === st.ayah + 1 && !audio.paused && !audio.seeking) {
      var rep = times();
      if (rep === 0 || ++loops < rep) { move(tm.v[st.ayah - 1][0] / 1000); return; }
      if (st.only.to) { if (a > st.only.to) { again(); return; } }
      else if (st.only) return M.player.close(); /* verset isolé : on ne continue pas sans son texte */
    }
    if (st.only.to && !audio.paused && !audio.seeking && (a < st.only.from || a > st.only.to)) { seekTo(st.only.from); return; } /* curseur sorti du passage */
    var w = wordAt(a, ms), changed = a !== st.ayah;
    if (changed) { loops = 0; st.ayah = a; paint(); }
    if (changed || w !== word) { word = w; emitWord(); }
  }
  /* Passage à mémoriser : st.only = {from, to, each (fois par verset), times (fois le passage, 0 = sans fin)} */
  function times() { return st.only.to ? st.only.each : M.store.get('repeat', 1); }
  function again() {
    if (st.only.times === 0 || ++pass < st.only.times) { seekTo(st.only.from); sync(); emit(); if (audio.paused) play(); }
    else M.player.close();
  }
  function loop() { sync(); raf = audio.paused ? 0 : requestAnimationFrame(loop); }

  function build() {
    if (bar) return;
    bar = document.createElement('section');
    bar.className = 'player'; bar.setAttribute('aria-label', M.t('مشغّل التلاوة', 'Lecteur de récitation'));
    bar.innerHTML =
      '<div class="player-in"><div class="player-now"><a class="player-title"></a><span class="player-sub"></span></div>' +
      M.t('<div class="player-ctl"><button class="ib" data-p="prev" aria-label="الآية السابقة" title="الآية السابقة">', '<div class="player-ctl"><button class="ib" data-p="prev" aria-label="Verset précédent" title="Verset précédent">') + M.icon(M.fr ? 'prev' : 'next') + '</button>' +
      M.t('<button class="ib ib-main" data-p="toggle" aria-label="تشغيل">', '<button class="ib ib-main" data-p="toggle" aria-label="Lire">') + M.icon('play') + '</button>' +
      M.t('<button class="ib" data-p="next" aria-label="الآية التالية" title="الآية التالية">', '<button class="ib" data-p="next" aria-label="Verset suivant" title="Verset suivant">') + M.icon(M.fr ? 'next' : 'prev') + '</button></div>' +
      M.t('<div class="player-seek"><span class="t0">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="موضع التلاوة"><span class="t1">0:00</span></div>', '<div class="player-seek"><span class="t0">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="Position dans la récitation"><span class="t1">0:00</span></div>') +
      M.t('<select class="player-rate" aria-label="سرعة التلاوة"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select>', '<select class="player-rate" aria-label="Vitesse de récitation"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select>') +
      M.t('<button class="ib" data-p="close" aria-label="إغلاق المشغّل">', '<button class="ib" data-p="close" aria-label="Fermer le lecteur">') + M.icon('close') + '</button></div>';
    document.body.appendChild(bar);
    document.body.classList.add('has-player');
    M.$('.player-rate', bar).value = String(M.store.get('rate', 1));
    M.$('.player-rate', bar).onchange = function () { M.store.set('rate', +this.value); audio.playbackRate = +this.value; };
    M.$('input', bar).oninput = function () { if (audio.duration) { loops = 0; aim = 0; st.ayah = 0; move(audio.duration * this.value / 1000); } };
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]'); if (!b) return;
      ({ prev: function () { step(-1); }, next: function () { step(1); }, toggle: M.player.toggle, close: M.player.close })[b.dataset.p]();
    });
  }
  function paint() {
    if (!bar || !st) return;
    var s = M.surahs[st.surah - 1], a = M.$('.player-title', bar), t = M.$('[data-p=toggle]', bar);
    a.textContent = M.t('سورة ', 'Sourate ') + s.name; a.href = M.surahUrl(st.surah, st.ayah > 1 ? st.ayah : 0);
    M.$('.player-sub', bar).textContent = (st.ayah ? M.t('الآية ', 'Verset ') + st.ayah + M.t('، ', ', ') : '') + M.reciter().name;
    t.innerHTML = M.icon(audio.paused ? 'play' : 'pause');
    t.setAttribute('aria-label', audio.paused ? M.t('تشغيل', 'Lire') : M.t('إيقاف مؤقت', 'Pause'));
  }
  function seekTo(ayah, w) {
    var v = tm.v[ayah - 1], from = v[0];
    if (w) { var s = v[2].filter(function (x) { return x[0] >= w; })[0]; if (s) from = Math.max(from, s[1]); }
    loops = 0; st.ayah = ayah; word = -1;
    move(from / 1000); aim = from + 1;
  }
  function away(s) {
    var L = M.off.who(s);
    if (navigator.onLine !== false) return M.t('تعذّر تحميل التلاوة. تحقّق من اتصالك بالإنترنت.', 'La récitation n\'a pas pu être chargée. Vérifiez votre connexion.');
    return L.length ? M.t('دون إنترنت، هذه السورة محمّلة بصوت: ', 'Sans internet, cette sourate est disponible avec : ') + L.map(function (r) { return r.name; }).join(M.t('، ', ', ')) : M.t('هذه السورة غير محمّلة على جهازك.', 'Cette sourate n\'est pas téléchargée dans votre appareil.');
  }
  function play() { return audio.play().catch(function () { paint(); }); }

  /* Charge une sourate et se place sur un verset, un mot ou une seconde précise */
  function open(surah, ayah, w, opt) {
    opt = opt || {};
    var id = ++job, rid = M.reciter().id, only = opt.only && opt.only.to ? opt.only : !!opt.only;
    pass = 0;
    build();
    if (st && tm && st.surah === surah && st.reciter === rid) {
      st.only = only; seekTo(ayah || 1, w); sync(); paint(); emit(); if (!opt.paused) play();
      return;
    }
    audio.pause(); tm = null; word = 0; pending = true; /* tant que le fichier n'est pas placé au bon verset */
    st = { surah: surah, ayah: ayah || 1, reciter: rid, only: only, t: opt.t || 0 }; /* t : position à garder tant que le son n'est pas placé */
    bar.classList.add('busy'); paint(); emit();
    M.api.timings(rid, surah).then(function (t) { return M.off.src(rid, surah, t.url).then(function (u) { return { url: u, v: t.v }; }); }).then(function (t) {
      if (id !== job) return;
      tm = t;
      audio.src = t.url;
      audio.defaultPlaybackRate = audio.playbackRate = M.store.get('rate', 1);
      audio.addEventListener('loadedmetadata', function () {
        if (id !== job) return;
        pending = false;
        if (opt.t) move(opt.t); else if (ayah > 1 || w > 1) seekTo(ayah, w);
        sync();
      }, { once: true });
      if (!opt.paused) play();
      save();
    }).catch(function () {
      if (id === job) { M.toast(away(surah)); M.player.close(); }
    });
  }
  function step(d) {
    if (!st) return;
    var a = st.ayah + d, r = st.only.to ? st.only : null;
    if (r) { var keep = pass; open(st.surah, a > r.to ? r.from : Math.max(r.from, a), 0, { paused: audio.paused, only: r }); pass = keep; return; }
    if (a > M.surahs[st.surah - 1].ayahs) return nextSurah();
    open(st.surah, Math.max(1, a), 0, { paused: audio.paused });
  }
  function nextSurah() {
    if (!st) return;
    if (st.surah === 114) return M.player.close();
    var n = st.surah + 1, reading = document.body.dataset.page === 'surah' && +M.param('s') === st.surah;
    if (reading) {
      st = null;
      sessionStorage.setItem('manabir.player', JSON.stringify({ surah: n, ayah: 1, t: 0, playing: true }));
      location.href = M.surahUrl(n);
    } else open(n, 1);
  }

  audio.addEventListener('ended', function () {
    var rep = st ? times() : 1;
    if (st && tm && (rep === 0 || ++loops < rep)) { var keep = loops; seekTo(st.ayah); loops = keep; play(); return; }
    if (st && st.only.to) return again();
    if (st && st.only) return M.player.close();
    nextSurah();
  });
  audio.addEventListener('play', function () { if (!raf) raf = requestAnimationFrame(loop); });
  ['play', 'pause'].forEach(function (ev) { audio.addEventListener(ev, function () { paint(); if (st) save(); emit(); }); });
  audio.addEventListener('seeked', function () {
    /* Une pause pendant le placement peut faire oublier la position à Chrome : on la redemande */
    if (st && tm && !pending && resend && st.t - audio.currentTime > 1.5) { resend--; audio.currentTime = st.t; return; }
    resend = 0;
    if (audio.paused) sync();
  });
  audio.addEventListener('playing', function () { if (bar) bar.classList.remove('busy'); });
  audio.addEventListener('waiting', function () { if (bar) bar.classList.add('busy'); });
  audio.addEventListener('canplay', function () { if (bar) bar.classList.remove('busy'); });
  audio.addEventListener('timeupdate', function () {
    if (!bar) return;
    if (document.hidden) sync(); /* requestAnimationFrame dort quand l'onglet est masqué */
    M.$('.t0', bar).textContent = fmt(audio.currentTime); M.$('.t1', bar).textContent = fmt(audio.duration);
    if (audio.duration) M.$('input', bar).value = Math.round(audio.currentTime / audio.duration * 1000);
    if (Date.now() - lastSave > 1500) { lastSave = Date.now(); if (st) save(); }
  });
  audio.addEventListener('error', function () {
    if (st && audio.getAttribute('src')) { bar.classList.remove('busy'); M.toast(navigator.onLine === false ? away(st.surah) : M.t('تعذّر تشغيل التلاوة. تحقّق من الاتصال أو اختر قارئًا آخر.', 'Lecture impossible. Vérifiez la connexion ou choisissez un autre récitateur.')); }
  });
  /* Le son n'arrive plus (réseau coupé ou serveur muet) : on rouvre le fichier au même endroit */
  var still = 0, lastAt = -1, tries = 0;
  setInterval(function () {
    if (!st || !tm || audio.paused || audio.currentTime !== lastAt) { if (st && tm && !audio.paused && audio.currentTime > lastAt && lastAt > 0) tries = 0; lastAt = audio.currentTime; still = 0; return; }
    if (++still < (audio.readyState ? 7 : 3) || tries > 5) return;
    still = 0; tries++;
    var id = job, to = at();
    if (!pending) {
      pending = true; st.t = to;
      audio.addEventListener('loadedmetadata', function () { if (id !== job) return; pending = false; move(to); sync(); }, { once: true });
    }
    audio.src = tm.url + (/^blob:/.test(tm.url) ? '' : '?r=' + tries); audio.playbackRate = M.store.get('rate', 1); play();
  }, 1000);
  /* En quittant la page on lâche le fichier : sinon le navigateur fait attendre la page suivante
     qui demande le même son (verrou du cache). Au retour en arrière, on reprend. */
  window.addEventListener('pagehide', function () {
    if (st) save();
    job++; st = null; tm = null; audio.pause(); audio.removeAttribute('src'); audio.load();
  });
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    if (sessionStorage.getItem('manabir.player')) M.player.restore(); else if (bar) M.player.close();
  });

  M.player = {
    play: function (surah, ayah, w, only) { open(surah, ayah || 1, w || 0, { only: only }); },
    toggle: function () { if (st && tm) audio.paused ? play() : audio.pause(); },
    pause: function () { audio.pause(); },
    range: function (r) { if (st && st.only.to) st.only = r; }, /* réglages changés pendant l'écoute */
    close: function () {
      job++; st = null; tm = null; audio.pause(); audio.removeAttribute('src'); audio.load();
      if (bar) { bar.remove(); bar = null; document.body.classList.remove('has-player'); }
      save(); emit(); emitWord();
    },
    setReciter: function (id) {
      M.store.set('reciter', +id);
      if (st) { var a = st.ayah, p = audio.paused; open(st.surah, a, 0, { paused: p, only: st.only }); }
    },
    state: function () { return st ? { surah: st.surah, ayah: st.ayah, word: word, playing: !audio.paused, time: at(), only: st.only, pass: pass } : null; },
    restore: function () {
      try {
        var s = JSON.parse(sessionStorage.getItem('manabir.player'));
        if (s && s.surah) open(s.surah, s.ayah || 1, 0, { t: s.t, paused: !s.playing, only: s.only });
      } catch (e) { /* rien à reprendre */ }
    }
  };
})();
