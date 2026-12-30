// FeelGood Conduite — site vitrine. Deux petites choses : la vidéo du téléphone et les chiffres réels.

// 1. Vidéo du téléphone : elle démarre seule, muette. Si le téléphone refuse le démarrage automatique
//    (mode économie d'énergie, par exemple), le bouton devient « Lire la vidéo » et un appui sur
//    l'image la lance. Une fois lancée, le bouton sert à activer ou couper le son.
(function () {
  var film = document.getElementById('film'), son = document.getElementById('son');
  if (!film) return;
  film.muted = true;
  var lancer = function () { var p = film.play(); if (p && p.catch) p.catch(function () {}); };
  var libelle = function () {
    if (!son) return;
    son.textContent = film.paused ? '\u25B6 Lire la vidéo' : (film.muted ? 'Activer le son' : 'Couper le son');
  };
  ['playing', 'pause', 'volumechange'].forEach(function (e) { film.addEventListener(e, libelle); });
  film.addEventListener('click', function () { if (film.paused) lancer(); else film.pause(); });
  if (son) son.addEventListener('click', function () {
    if (film.paused) { lancer(); return; }
    film.muted = !film.muted;
  });
  if (document.readyState === 'complete') lancer(); else window.addEventListener('load', lancer);
  setTimeout(libelle, 1500);
})();

// 2. Chiffres de la communauté : totaux publics servis par le serveur de l'app, recalculés une fois
//    par jour. Si le serveur ne répond pas, on reprend le dernier relevé gardé dans le navigateur ;
//    sinon la page garde ce qui est écrit dans le HTML. Aucun chiffre n'est inventé ici.
(function () {
  var bloc = document.getElementById('chiffres');
  if (!bloc) return;
  var URL_STATS = 'https://app.feelgoodconduite.fr/api/public/stats';
  var CLE = 'fg-chiffres';
  var COULEURS = { km: '#C8F230', trips: '#2bc48a', indice: '#8b85ff', phoneFreePct: '#e0a63a' };
  var fr = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); };
  var entier = function (v) { return typeof v === 'number' && isFinite(v) && v >= 0; };

  function courbe(vals, couleur, id) {
    var pts = (vals || []).filter(entier);
    if (pts.length < 4 || pts.length !== vals.length) return '';
    var W = 200, H = 54, lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts), d = hi - lo || 1;
    var xy = pts.map(function (v, i) { return (i * W / (pts.length - 1)).toFixed(1) + ',' + (H - 6 - (v - lo) / d * (H - 14)).toFixed(1); }).join(' ');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + couleur + '" stop-opacity=".35"/><stop offset="1" stop-color="' + couleur + '" stop-opacity="0"/></linearGradient></defs>' +
      '<polygon points="0,' + H + ' ' + xy + ' ' + W + ',' + H + '" fill="url(#' + id + ')"/><polyline points="' + xy + '" fill="none" stroke="' + couleur + '" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  }

  function afficher(s) {
    if (!s || !entier(s.km) || s.km < 1000) return false; // réponse vide ou incomplète : on ne touche à rien
    var visibles = 0;
    ['km', 'trips', 'indice', 'phoneFreePct'].forEach(function (k) {
      var carte = bloc.querySelector('[data-kpi="' + k + '"]');
      if (!carte) return;
      var v = s[k];
      if (!entier(v) || (k === 'trips' && v < 10)) { if (k !== 'km') carte.hidden = true; return; }
      carte.querySelector('[data-val]').textContent = fr(v);
      if (k === 'trips') {
        var cmp = carte.querySelector('[data-cmp]');
        cmp.innerHTML = entier(s.autoPct) ? '<b>' + fr(s.autoPct) + '\u00a0%</b> détectés tout seuls' : 'depuis le lancement';
      }
      var ancienne = carte.querySelector('svg');
      if (ancienne) ancienne.remove();
      carte.insertAdjacentHTML('beforeend', courbe(s.spark && s.spark[k], COULEURS[k], 'fg-' + k));
      carte.hidden = false;
      visibles++;
    });
    // Les deux cartes fixes (0 €, 0 boîtier) laissent la place quand les quatre chiffres sont là.
    bloc.querySelectorAll('[data-fixe]').forEach(function (c) { c.hidden = visibles >= 4; });
    var date = document.getElementById('chiffres-date');
    var jour = /^\d{4}-\d{2}-\d{2}$/.test(s.updatedAt || '') ? new Date(s.updatedAt + 'T12:00:00Z') : null;
    if (date && jour) {
      date.innerHTML = '<i></i>Chiffres réels, mis à jour le ' + jour.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
    }
    bloc.hidden = false; // bloc « en direct seulement » (page Qui sommes-nous) : visible une fois les vrais chiffres reçus
    return true;
  }

  var memoire = null;
  try { memoire = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}
  if (memoire) afficher(memoire);
  if (!window.fetch) return;
  fetch(URL_STATS, { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (s) { if (afficher(s)) { try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} } })
    .catch(function () {});
})();

// 3. Menu sur téléphone : il défile de côté ; on amène la page en cours au centre.
(function () {
  var a = document.querySelector('.liens a[aria-current]');
  if (!a) return;
  var n = a.parentElement;
  if (n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2;
})();

// 5. Barre « Télécharger » en bas de l'écran sur mobile (22/12/2026) :
//    apparaît après le haut de page, se cache quand la partie Télécharger ou le pied de page est à l'écran,
//    envoie vers Google Play sur Android, et peut être fermée (pour la visite en cours).
(function () {
  var b = document.getElementById('barre-dl');
  if (!b) return;
  var a = b.querySelector('a');
  if (/Android/i.test(navigator.userAgent)) {
    a.href = 'https://play.google.com/store/apps/details?id=com.base6a0378f1a863c7c3ea00c725.app';
  }
  var ferme = false;
  try { ferme = sessionStorage.getItem('fg-barre') === '0'; } catch (e) {}
  var cibles = [document.getElementById('telecharger'), document.querySelector('footer.pied')].filter(Boolean);
  var aLEcran = 0;
  function maj() {
    b.classList.toggle('visible', !ferme && window.scrollY > 500 && aLEcran === 0);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { e.target.fgVisible = e.isIntersecting; });
      aLEcran = cibles.filter(function (c) { return c.fgVisible; }).length;
      maj();
    });
    cibles.forEach(function (c) { io.observe(c); });
  }
  window.addEventListener('scroll', maj, { passive: true });
  b.querySelector('button').addEventListener('click', function () {
    ferme = true;
    try { sessionStorage.setItem('fg-barre', '0'); } catch (e) {}
    maj();
  });
  maj();
})();

// 6. Baromètre (22/12/2026) : km, trajets et détection automatique lus au même endroit que l'accueil,
//    pour que les deux pages affichent toujours la même chose. Sans réponse, la page garde son texte.
(function () {
  var cases = document.querySelectorAll('[data-stat]');
  if (!cases.length || !window.fetch) return;
  fetch('https://app.feelgoodconduite.fr/api/public/stats', { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (s) {
      if (!s || !(s.km >= 1000)) return;
      cases.forEach(function (c) {
        var v = s[c.getAttribute('data-stat')];
        if (typeof v === 'number' && isFinite(v) && v > 0) c.textContent = String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
      });
    })
    .catch(function () {});
})();

// 7. Bandeau « 100 000 km » : seulement quand le vrai compteur a passé le cap, et jusqu'à la date de fin.
(function () {
  var c = document.getElementById('cap');
  if (!c || !window.fetch || new Date() >= new Date(c.getAttribute('data-fin') + 'T00:00:00')) return;
  fetch('https://app.feelgoodconduite.fr/api/public/stats', { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (s) { if (s && s.km >= Number(c.getAttribute('data-cap'))) c.hidden = false; })
    .catch(function () {});
})();

// 8. Menu fixe : une ombre quand on a défilé ; sur téléphone, le menu se referme si on touche un lien ou la page.
(function () {
  var f = document.querySelector('.tete-fixe');
  if (!f) return;
  var h = f.querySelector('.tete'), b = f.querySelector('.menu-btn');
  function maj() { f.classList.toggle('decolle', window.scrollY > 8); }
  function fermer() { if (h.classList.contains('ouvert')) { h.classList.remove('ouvert'); b.setAttribute('aria-expanded', 'false'); } }
  window.addEventListener('scroll', maj, { passive: true });
  document.addEventListener('click', function (e) { if (!f.contains(e.target) || e.target.closest('a')) fermer(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
  maj();
})();

// 9. Boutons « Télécharger » (30/12/2026) : comptés aussi dans notre page de suivi, onglet « Provenance ».
//    Un total par page et par jour ; aucun identifiant n'est envoyé ni gardé.
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href*="apps.apple.com"], a[href*="play.google.com/store"]');
  if (!a || !navigator.sendBeacon) return;
  try { navigator.sendBeacon('https://app.feelgoodconduite.fr/api/public/provenance?k=site&r=' + encodeURIComponent(location.pathname.replace(/index\.html$/, ''))); } catch (err) {}
}, true);
