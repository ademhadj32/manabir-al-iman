/* Usage sans internet : sons gardés dans l'appareil (base « manabir-son ») et file de téléchargement.
   Le site lui-même est gardé par sw.js ; les textes par api.js.
   Un son téléchargé est lu depuis l'appareil, sinon depuis internet. */
(function () {
  var dbp = null, last = '', voices = {};
  function db() {
    return dbp || (dbp = new Promise(function (res, rej) {
      var r = indexedDB.open('manabir-son', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('files'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = r.onblocked = function () { dbp = null; rej(r.error || new Error('base bloquée')); };
    }));
  }
  function act(mode, f) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction('files', mode), q = f(t.objectStore('files'));
        t.oncomplete = function () { res(q.result); };
        t.onerror = t.onabort = function () { rej(t.error || q.error || new Error('écriture refusée')); };
      });
    });
  }
  function idx() { var i = M.store.get('off', {}); i.son = i.son || {}; return i; }
  function note(f) { var i = idx(); f(i); M.store.set('off', i); }

  /* Télécharge un fichier en entier ; en cas de coupure, reprend là où il s'est arrêté */
  function grab(url, onp, signal) {
    var parts = [], got = 0, total = 0, tries = 0, type = 'audio/mpeg';
    function again(e) {
      if (signal && signal.aborted || ++tries > 4) throw e;
      return new Promise(function (r) { setTimeout(r, 1200 * tries); }).then(leg);
    }
    function leg() {
      return fetch(url, { signal: signal, cache: 'no-store', headers: got ? { Range: 'bytes=' + got + '-' } : {} }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        if (got && r.status !== 206) { parts = []; got = 0; }
        var n = +r.headers.get('content-length') || 0; if (n) total = got + n;
        type = r.headers.get('content-type') || type;
        if (!r.body || !r.body.getReader) return r.blob().then(function (b) { parts.push(b); got += b.size; });
        var rd = r.body.getReader(), buf = [], size = 0;
        function flush() { if (size) { parts.push(new Blob(buf)); buf = []; size = 0; } } /* par morceaux : la mémoire du téléphone reste libre */
        return (function pump() {
          return rd.read().then(function (x) {
            if (x.done) return flush();
            buf.push(x.value); size += x.value.length; got += x.value.length; tries = 0;
            if (size > 4e6) flush();
            if (onp) onp(got, total);
            return pump();
          }, function (e) { flush(); throw e; });
        })();
      }).then(function () { if (total && got < total) throw new Error('fichier incomplet'); if (!got) throw new Error('fichier vide'); }).catch(again);
    }
    return leg().then(function () { return new Blob(parts, { type: type }); });
  }

  var F = M.off = {
    index: idx,
    note: note,
    has: function (r, s) { return !!idx().son[r + ':' + s]; },
    who: function (s) { return M.reciters.filter(function (r) { return F.has(r.id, s); }); },
    /* Adresse à donner au lecteur : le fichier de l'appareil s'il y est */
    src: function (r, s, url) {
      if (!F.has(r, s)) return Promise.resolve(url);
      return act('readonly', function (o) { return o.get(r + ':' + s); }).then(function (b) {
        if (!b) { note(function (i) { delete i.son[r + ':' + s]; }); return url; } /* effacé par le navigateur */
        if (last) URL.revokeObjectURL(last);
        return (last = URL.createObjectURL(b));
      }, function () { return url; });
    },
    sura: function (r, s, onp, signal) {
      return Promise.all([M.api.surah(s), M.api.timings(r, s)]).then(function (x) {
        return grab(x[1].url, onp, signal).then(function (b) {
          return act('readwrite', function (o) { return o.put(b, r + ':' + s); }).then(function () { note(function (i) { i.son[r + ':' + s] = b.size; }); });
        });
      });
    },
    drop: function (r, s) { return act('readwrite', function (o) { return o.delete(r + ':' + s); }).then(function () { note(function (i) { delete i.son[r + ':' + s]; }); }); },
    /* Petits enregistrements (adhkar, hadiths). preload prépare l'adresse pour que le clic lance le son aussitôt */
    voice: function (k, url, signal) { return grab(url, null, signal).then(function (b) { return act('readwrite', function (o) { return o.put(b, k); }).then(function () { return b.size; }); }); },
    hasVoice: function (k) { return act('readonly', function (o) { return o.count(k); }).then(Boolean); },
    dropVoices: function () { voices = {}; return act('readwrite', function (o) { return o.delete(IDBKeyRange.bound('v-', 'v-\uffff')); }).then(function () { note(function (i) { delete i.voix; }); }); },
    preload: function (k) {
      if (!idx().voix || voices[k]) return;
      act('readonly', function (o) { return o.get(k); }).then(function (b) { if (b) voices[k] = URL.createObjectURL(b); }, function () {});
    },
    voiceUrl: function (k) { return voices[k]; },
    mb: function (bytes) { var m = bytes / 1e6; return m >= 1000 ? (m / 1000).toFixed(1).replace('.', M.t('.', ',')) + M.t(' غ.ب', ' Go') : (m < 10 ? m.toFixed(1).replace('.', M.t('.', ',')) : Math.round(m)) + M.t(' م.ب', ' Mo'); },
    sizes: function () { return fetch(M.root + 'assets/data/tailles.json').then(function (r) { return r.json(); }); }
  };

  /* --- File : une tâche à la fois. {k, name, bytes, run(progrès 0..1, signal)} --- */
  var Q = [], now = null, ctl = null, lock = null;
  function tell() { document.dispatchEvent(new CustomEvent('off', { detail: F.state() })); }
  function warn(e) { e.preventDefault(); e.returnValue = ''; }
  function awake(on) {
    if (on && navigator.wakeLock && !lock) navigator.wakeLock.request('screen').then(function (l) { if (now) { lock = l; l.addEventListener('release', function () { lock = null; }); } else l.release(); }, function () {});
    if (!on && lock) { lock.release(); lock = null; }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && now) awake(true); });
  function why(e) {
    if (e && e.name === 'QuotaExceededError') return M.t('لا توجد مساحة كافية في جهازك.', 'Il n\'y a plus assez de place dans votre appareil.');
    return M.t('لم يكتمل التنزيل. تحقّق من اتصالك ثم أعد المحاولة.', 'Le téléchargement n\'a pas abouti. Vérifiez votre connexion, puis réessayez.');
  }
  function next() {
    now = Q.shift() || null;
    if (!now) { awake(false); window.removeEventListener('beforeunload', warn); return tell(); }
    now.p = 0; ctl = new AbortController(); awake(true); tell();
    var t = now, seen = 0;
    room(t.bytes).then(function () {
      return t.run(function (p) { t.p = p; var n = Date.now(); if (n - seen > 200) { seen = n; tell(); } }, ctl.signal);
    }).then(next, function (e) {
      if (!ctl.signal.aborted) { Q = []; M.toast(why(e)); } /* une panne arrête la file, ce qui est fini reste */
      next();
    });
  }
  function room(n) {
    if (!n || !navigator.storage || !navigator.storage.estimate) return Promise.resolve();
    return navigator.storage.estimate().then(function (e) { if (e.quota && e.quota - e.usage < n * 1.1) { var x = new Error('place'); x.name = 'QuotaExceededError'; throw x; } });
  }
  F.state = function () { return { now: now && { k: now.k, name: now.name, p: now.p }, left: Q.length, wait: Q.map(function (t) { return t.k; }) }; };
  F.add = function (L) {
    L = [].concat(L).filter(function (t) { return !(now && now.k === t.k) && !Q.some(function (x) { return x.k === t.k; }); });
    if (!L.length) return;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    Q = Q.concat(L);
    if (!now) { window.addEventListener('beforeunload', warn); next(); } else tell();
  };
  F.cancel = function (k) {
    if (!k) Q = []; else Q = Q.filter(function (t) { return t.k !== k; });
    if (now && (!k || now.k === k)) ctl.abort(); else tell();
  };
  F.task = function (r, s, bytes) {
    return { k: r + ':' + s, name: M.t('سورة ', 'Sourate ') + M.surahs[s - 1].name, bytes: bytes, run: function (p, sig) { return F.sura(r, s, function (a, b) { p(b ? a / b : 0); }, sig); } };
  };

  /* --- Installation --- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register(M.root + 'sw.js', { updateViaCache: 'none' }).catch(function () {});
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); F.prompt = e; document.dispatchEvent(new CustomEvent('install')); });
  window.addEventListener('appinstalled', function () { F.prompt = null; F.installed = true; document.dispatchEvent(new CustomEvent('install')); });
  F.installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
})();
