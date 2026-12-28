/* Vidéos YouTube : une vignette, et le lecteur (sans cookies) seulement au clic */
M.video = function (id, title, by) {
  return '<figure class="vid" data-v="' + id + '"><button class="vid-b" aria-label="' + M.t('شغّل الفيديو: ', 'Lire la vidéo : ') + M.esc(title) + '"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" width="480" height="270"><span>' + M.icon('play') + '</span></button><figcaption><b>' + M.esc(title) + '</b>' + (by ? '<span>' + M.esc(by) + '</span>' : '') +
    '<a href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">' + M.t('افتحه في يوتيوب', 'Ouvrir sur YouTube') + '</a></figcaption></figure>';
};
document.addEventListener('click', function (e) {
  var b = e.target.closest('.vid-b'); if (!b) return;
  var f = document.createElement('iframe'), v = b.closest('.vid').dataset.v;
  M.player.pause();
  f.src = 'https://www.youtube-nocookie.com/embed/' + v + '?autoplay=1&rel=0'; f.title = b.getAttribute('aria-label');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  b.replaceWith(f); f.focus();
});
