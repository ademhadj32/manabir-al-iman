/* Voix et texte liés, hors du lecteur de sourates : hadiths, adhkar, récits, versets isolés.
   Le mot prononcé s'éclaire ; un clic sur un mot place la voix sur ce mot.
   Deux sources : un enregistrement avec son minutage (assets/data/voix-*.json), ou la voix de l'appareil. */
(function () {
  var audio = new Audio(), synth = window.speechSynthesis, cur = null, raf = 0, hold = 0, turn = 0, pace = { ar: 88, fr: 66 };
  audio.preload = 'none';
  var SRC = {
    dhikr: function (id) { return 'https://www.hisnmuslim.com/audio/ar/' + id + '.mp3'; },
    hadith: function (id) { return 'https://archive.org/download/hadits_10/hadits_' + M.pad(id) + '.mp3'; }
  };
  function voice(lang) {
    var v = synth ? synth.getVoices().filter(function (x) { return x.lang.toLowerCase().replace('_', '-').indexOf(lang) === 0; }) : [];
    return v.find(function (x) { return x.localService; }) || v[0];
  }

  /* --- Texte découpé en mots --- */
  function words(text, from) {
    var i = from || 0;
    return String(text).split(/(\s+)/).map(function (w) {
      return /[\u0621-\u064a\u0671a-zÀ-ÿœ0-9\u0660-\u0669ﷺ]/i.test(w) ? '<span class="w" data-w="' + (++i) + '">' + M.esc(w) + '</span>' : M.esc(w);
    }).join('');
  }
  /* Met chaque mot d'un élément déjà affiché dans un <span>, sans toucher à sa mise en forme */
  function wrap(el) {
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = [], n, i = 0;
    while ((n = walk.nextNode())) L.push(n);
    L.forEach(function (t) {
      if (!t.data.trim()) return;
      var box = document.createElement('span'); box.innerHTML = words(t.data, i); i += M.$$('.w', box).length;
      while (box.firstChild) t.parentNode.insertBefore(box.firstChild, t); t.remove();
    });
  }
  function bare(w) { return M.norm(w).replace(/[^\u0621-\u064a]/g, '').replace(/[ءا]/g, ''); }
  /* Rapproche les mots affichés des mots enregistrés (plus longue suite commune)
     -> {t: [[début, mot], …] dans l'ordre, from, to} en secondes */
  function match(host, marks) {
    var W = M.$$('.w', host).map(function (e) { return bare(e.textContent); }), k = marks.split(' '), R = [], i, j;
    for (i = 0; i < k.length; i += 2) R.push([k[i] === '-' ? '-' : bare(k[i]), k[i + 1] / 100]);
    var n = W.length, m = R.length, L = [];
    for (i = 0; i <= n; i++) L.push(new Uint16Array(m + 1));
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = W[i] === R[j][0] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var t = [], J = [], last = -1, first = -1, got = 0;
    for (i = j = 0; i < n && j < m;) {
      if (W[i] === R[j][0] && L[i][j] === L[i + 1][j + 1] + 1) { t.push([R[j][1], i + 1]); J.push(j); if (first < 0) first = j; last = j; got++; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
    /* Un mot répété dans l'enregistrement : on garde l'occurrence collée à la suite du passage */
    for (i = J.length - 2; i >= 0; i--) for (j = J[i + 1] - 1; j > J[i]; j--) if (R[j][0] === W[t[i][1] - 1]) { J[i] = j; t[i][0] = R[j][1]; break; }
    if (J.length) first = J[0];
    /* Le même texte suit parfois une autre version (soir, après matin) : on s'arrête à la fin du passage affiché */
    var end = last + 1 < m ? R[last + 1][1] : R[m - 1][1], lead = R.slice(0, first).some(function (x) { return x[0] !== '-'; });
    return { t: t, from: lead ? Math.max(0, R[first][1] - .15) : 0, to: last + 2 < m ? end : 0, share: n ? got / n : 0 };
  }

  /* --- Mise en lumière --- */
  function light(w) {
    if (!cur || cur.w === w) return;
    cur.w = w;
    M.$$('.w', cur.host).forEach(function (x) { var i = +x.dataset.w; x.classList.toggle('on', i === w); x.classList.toggle('past', i < w); });
    var on = w && M.$('.w.on', cur.host); if (!on || Date.now() < hold) return;
    var r = on.getBoundingClientRect();
    if (r.top < 110 || r.bottom > innerHeight - 120) window.scrollBy({ top: r.top - innerHeight * .38, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  ['wheel', 'touchmove'].forEach(function (ev) { window.addEventListener(ev, function () { hold = Date.now() + 5000; }, { passive: true }); });
  function state(s) { if (cur) { cur.state = s; if (cur.on) cur.on(s); } }
  function stop(ended) {
    if (!cur) return;
    var c = cur; turn++; cur = null; audio.pause(); if (synth) synth.cancel();
    c.host.classList.remove('live'); M.$$('.w.on,.w.past', c.host).forEach(function (x) { x.classList.remove('on', 'past'); });
    if (c.on) c.on('stop'); if (ended && c.end) c.end();
  }
  function failed() { stop(); M.toast(M.t('تعذّر تشغيل الصوت. تحقق من الاتصال ثم أعد المحاولة.', 'Le son n\'a pas pu démarrer. Vérifiez la connexion, puis réessayez.')); }

  /* --- Enregistrement --- */
  function tick() {
    raf = 0; if (!cur || !cur.map) return;
    var now = audio.currentTime + .04, t = cur.map.t, w = 0;
    if (cur.aim && now < cur.aim) { if (cur.aim - now < .8) now = cur.aim; } else cur.aim = 0;
    if (cur.map.to && now >= cur.map.to && !audio.seeking) return stop(true);
    for (var i = 0; i < t.length && t[i][0] <= now; i++) w = t[i][1];
    light(w);
    if (cur.bar && audio.duration) cur.bar.style.width = Math.min(100, (audio.currentTime - cur.map.from) / ((cur.map.to || audio.duration) - cur.map.from) * 100) + '%';
    if (!audio.paused) raf = requestAnimationFrame(tick);
  }
  function seek(w) {
    var t = cur.map.t, x = null;
    if (w) x = t.filter(function (k) { return k[1] >= w; })[0] || t[t.length - 1];
    audio.currentTime = x ? x[0] : cur.map.from; cur.aim = x ? x[0] + .001 : 0; cur.w = -1;
  }
  function record(c, w) {
    var my = turn; state('wait');
    /* Le clic doit lancer le son tout de suite : iPhone refuse un démarrage différé */
    audio.src = M.off.voiceUrl('v-' + c.type + '-' + c.id) || SRC[c.type](c.id); audio.load();
    var ready = M.api.marks(c.type).then(function (all) { if (my === turn) { c.map = match(c.host, all[c.id] || ''); } }, function () { if (my === turn) c.map = { t: [], from: 0, to: 0 }; });
    var go = function () { if (my !== turn || !c.map || audio.readyState < 1 || c.set) return; c.set = true; if (w || c.map.from) seek(w); audio.muted = false; if (!audio.paused) { state('play'); if (!raf) tick(); } };
    ready.then(go); audio.onloadedmetadata = go;
    audio.muted = !!w; /* silence jusqu'au mot choisi */
    audio.play().catch(function (e) { if (my === turn && e.name !== 'AbortError') failed(); });
  }
  audio.onplaying = function () { if (cur && cur.set) { state('play'); if (!raf) tick(); } };
  audio.onpause = function () { if (cur && cur.map && !audio.ended) state('pause'); };
  audio.onseeked = function () { if (audio.paused) tick(); };
  audio.ontimeupdate = function () { if (document.hidden) tick(); };
  audio.onended = function () { stop(true); };
  audio.onerror = function () { if (cur && !cur.lang) failed(); };

  /* --- Voix de l'appareil --- */
  function speak(c, w) {
    var my = ++turn, W = M.$$('.w', c.host), v = voice(c.lang), i = Math.max(0, (w || 1) - 1); c.set = true;
    /* Phrases courtes : certains navigateurs coupent les longs textes */
    var parts = [], p = [];
    for (; i < W.length; i++) {
      var tx = W[i].textContent; p.push([i + 1, tx]);
      if (/[.،,;:!?؟…]["»)\]]*$/.test(tx) && p.length > 2 || p.length > 17) { parts.push(p); p = []; }
    }
    if (p.length) parts.push(p);
    var n = 0; state('wait');
    (function next() {
      if (my !== turn) return;
      if (n >= parts.length) return stop(true);
      var part = parts[n++], at = [], text = '', real = false, t0 = 0;
      part.forEach(function (x) { at.push(text.length); text += x[1] + ' '; });
      var u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v ? v.lang : c.lang; u.rate = .9;
      function guess() { /* sans repères de la voix : on avance selon la longueur des mots */
        if (my !== turn || real || !t0) return;
        var ch = (performance.now() - t0) / pace[c.lang], k = 0; while (k + 1 < at.length && at[k + 1] <= ch) k++;
        light(part[k][0]); if (synth.speaking) setTimeout(guess, 60);
      }
      u.onstart = function () { if (my !== turn) return; state('play'); t0 = performance.now(); light(part[0][0]); setTimeout(guess, 250); };
      u.onboundary = function (e) {
        if (my !== turn || e.name && e.name !== 'word') return;
        real = true; var k = 0; while (k + 1 < at.length && at[k + 1] <= e.charIndex) k++; light(part[k][0]);
        if (c.bar) c.bar.style.width = part[k][0] / W.length * 100 + '%';
      };
      u.onend = function () { if (t0 && text.length > 15) pace[c.lang] = pace[c.lang] * .4 + (performance.now() - t0) / text.length * .6; t0 = 0; next(); };
      u.onerror = function () { if (my === turn) failed(); };
      c.u = u; synth.speak(u);
    })();
  }

  /* c : {key, host, type+id (enregistrement) ou lang (voix), on(état), end(), bar} */
  function play(c, w) {
    if (cur && cur.key === c.key) {
      if (w) { hold = 0; if (cur.lang) { synth.cancel(); return speak(cur, w); } if (cur.set) { seek(w); if (audio.paused) audio.play(); } return; }
      if (cur.lang) {
        if (cur.state === 'pause') return speak(cur, cur.w);
        turn++; synth.cancel(); return state('pause');
      }
      if (audio.paused) audio.play(); else audio.pause();
      return;
    }
    stop(); if (M.player.state()) M.player.pause();
    cur = c; c.w = -1; c.set = false; c.map = undefined; hold = 0; turn++; c.host.classList.add('live');
    if (c.lang) speak(c, w); else record(c, w);
  }

  /* Bouton d'écoute posé sur un texte. o : {type,id} ou {lang}, label, onend, reveal() */
  function attach(row, host, o) {
    if (!M.$('.w', host)) wrap(host);
    if (o.type) M.off.preload('v-' + o.type + '-' + o.id);
    if (o.lang && !voice(o.lang)) { /* la liste des voix arrive parfois après la page */
      if (synth && !o.late) { o.late = true; document.addEventListener('voices', function () { if (row.isConnected) attach(row, host, o); }, { once: true }); }
      return null;
    }
    var b = document.createElement('button'), bar = document.createElement('span'), key = Math.random();
    b.type = 'button'; b.className = 'btn h-play'; b.innerHTML = M.icon('play') + '<span>' + o.label + '</span>'; b.title = o.lang ? M.t('صوت آلي من جهازك', 'Voix automatique de votre appareil') : M.t('تسجيل صوتي', 'Enregistrement');
    bar.className = 'h-bar'; bar.hidden = true; bar.innerHTML = '<i></i>';
    host.classList.add('vt');
    var c = { key: key, host: host, type: o.type, id: o.id, lang: o.lang, bar: bar.firstChild, end: o.end, on: function (s) {
      b.setAttribute('aria-pressed', s !== 'stop'); b.classList.toggle('wait', s === 'wait'); b.firstElementChild.outerHTML = M.icon(s === 'play' || s === 'wait' ? 'pause' : 'play');
      bar.hidden = s === 'stop'; if (s === 'stop') bar.firstChild.style.width = 0;
    } };
    function start(w) { if (o.reveal) o.reveal(); host.vk = start; play(c, w); }
    b.onclick = function () { start(0); }; if (!host.vk) host.vk = start; /* un clic sur un mot suit la dernière voix choisie */
    var at = M.$$('.h-bar', row).pop(); if (at) at.after(b); else row.insertBefore(b, row.firstChild); b.after(bar); b.start = start;
    return b;
  }
  document.addEventListener('click', function (e) {
    var w = e.target.closest('.vt .w'); if (!w || String(getSelection())) return;
    var h = w.closest('.vt'); if (h.vk) h.vk(+w.dataset.w);
  });

  document.addEventListener('player', function (e) { if (e.detail && e.detail.playing) stop(); });
  window.addEventListener('pagehide', function () { if (synth) synth.cancel(); });
  if (synth) { synth.getVoices(); if (synth.addEventListener) synth.addEventListener('voiceschanged', function () { document.dispatchEvent(new CustomEvent('voices')); }); }

  M.voice = { url: function (type, id) { return SRC[type](id); }, words: words, wrap: wrap, match: match, attach: attach, stop: stop, has: function (l) { return !!voice(l); }, state: function () { return cur && { key: cur.key, w: cur.w, state: cur.state, time: audio.currentTime, map: cur.map }; } };

  /* --- Verset isolé, lié au lecteur de sourates --- */
  M.verse = {
    html: function (text, s, a) {
      return '<p class="q v" data-k="' + s + ':' + a + '">' + M.api.splitWords(text).map(function (w, i) { return '<span class="w" data-w="' + (i + 1) + '">' + M.esc(w) + '</span>'; }).join(' ') + ' <span class="mark">\u06dd' + M.arDigits(a) + '</span></p>';
    },
    play: function (s, a, w) {
      var st = M.player.state(); stop();
      if (!w && st && st.surah === s && st.ayah === a) return M.player.toggle();
      M.player.play(s, a, w || 0, true);
    }
  };
  function verses() {
    var st = M.player.state(), k = st && st.surah + ':' + st.ayah;
    M.$$('.v[data-k]').forEach(function (v) {
      var on = v.dataset.k === k; v.classList.toggle('live', on);
      M.$$('.w', v).forEach(function (x) { var i = +x.dataset.w; x.classList.toggle('on', on && i === st.word); x.classList.toggle('past', on && i < st.word); });
    });
    M.$$('[data-verse]').forEach(function (b) { var on = b.dataset.verse === k && st.playing; if (b.getAttribute('aria-pressed') !== String(on)) { b.setAttribute('aria-pressed', on); b.firstElementChild.outerHTML = M.icon(on ? 'pause' : 'play'); } });
  }
  M.verse.button = function (s, a) { return '<button class="btn h-play" aria-pressed="false" data-verse="' + s + ':' + a + '">' + M.icon('play') + '<span>' + M.t('استمع', 'Écouter') + '</span></button>'; };
  document.addEventListener('playerword', verses); document.addEventListener('player', verses);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-verse]'), w = b ? null : e.target.closest('.v[data-k] .w'); if (!b && !w || w && String(getSelection())) return;
    var k = (b ? b.dataset.verse : w.closest('.v').dataset.k).split(':'); M.verse.play(+k[0], +k[1], w ? +w.dataset.w : 0);
  });
})();
