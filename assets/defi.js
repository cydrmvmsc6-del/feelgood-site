// Défi « 30 jours sans téléphone au volant ». Les cases restent dans ce navigateur.
(function () {
  var b = document.getElementById('defi'); if (!b) return;
  var CLE = 'fg-defi-telephone', URL_ = 'https://feelgoodconduite.fr/guides/telephone-au-volant-defi-30-jours/', e = null;
  var $ = function (s) { return b.querySelector(s); };
  function suivi(n) { try { if (window.umami) window.umami.track('Défi téléphone : ' + n); } catch (x) {} }
  function garde() { try { e ? localStorage.setItem(CLE, JSON.stringify(e)) : localStorage.removeItem(CLE); } catch (x) {} }
  try { e = JSON.parse(localStorage.getItem(CLE)); } catch (x) {}
  if (!e || !/^\d{4}-\d\d-\d\d$/.test(e.d) || !Array.isArray(e.j)) e = null;
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function num(s) { var p = s.split('-'); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; }
  function jour() { return num(iso(new Date())) - num(e.d); }
  function rendu() {
    $('.df-go').hidden = !!e; $('.df-jeu').hidden = !e;
    $('[data-df=jan]').hidden = iso(new Date()) >= '2027-01-01';
    if (!e) return;
    var j = jour(), ok = 0, vus = 0, h = '';
    for (var i = 0; i < 30; i++) {
      var v = e.j[i]; if (v === 1) ok++; if (v) vus++;
      var etat = v === 1 ? 'tenu' : v === 2 ? 'raté' : i > j ? 'à venir' : 'à cocher';
      h += '<button type="button" data-i="' + i + '" class="' + (v === 1 ? 'ok' : v === 2 ? 'non' : '') + (i === j ? ' jour' : '') + '"' + (i > j ? ' disabled' : '') + ' aria-label="Jour ' + (i + 1) + ', ' + etat + '">' + (v === 1 ? '✓' : v === 2 ? '✗' : i + 1) + '</button>';
    }
    $('.df-g').innerHTML = h;
    var fini = vus === 30, s = ok > 1 ? 's' : '';
    $('.df-n').textContent = j < 0 ? (j === -1 ? 'Ça commence demain' : 'Ça commence dans ' + -j + ' jours') : fini || j > 29 ? ok + ' jour' + s + ' sur 30' : 'Jour ' + (j + 1) + ' sur 30';
    $('.df-m').textContent = j < 0 ? 'Le 1er janvier, reviens sur cette page pour cocher ta première case.'
      : fini ? (ok === 30 ? '30 sur 30. Ton téléphone a compris qui conduit.' : 'Défi terminé, ' + ok + ' jour' + s + ' tenu' + s + '. La prochaine fois, tu fais mieux.')
      : !e.j[Math.min(j, 29)] ? 'Touche la case du jour : une fois si tu as tenu, deux fois si tu as craqué.'
      : ok >= 21 ? ok + ' jours tenus. Tu n\'y penses presque plus, non ?'
      : ok >= 7 ? ok + ' jours tenus. Ça devient une habitude.'
      : ok ? ok + ' jour' + s + ' tenu' + s + '. À demain !' : 'Pas grave. Demain, il reste dans la boîte à gants.';
  }
  b.addEventListener('click', function (ev) {
    var t = ev.target.closest('button'); if (!t) return;
    var a = t.dataset.df;
    if (a === '0' || a === 'jan') { e = { d: a === 'jan' ? '2027-01-01' : iso(new Date()), j: [] }; garde(); rendu(); suivi('commencé'); $('.df-n').scrollIntoView({ block: 'center' }); return; }
    if (a === 'stop') { if (confirm('Effacer tes cases et recommencer le défi ?')) { e = null; garde(); rendu(); } return; }
    if (a === 'partage') {
      var m = '30 jours sans toucher mon téléphone au volant. Tu tiens avec moi ?'; suivi('partagé');
      if (navigator.share) navigator.share({ text: m, url: URL_ }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(m + ' ' + URL_).then(function () { t.textContent = 'Lien copié'; setTimeout(function () { t.textContent = 'Défier un pote'; }, 2500); }, function () {});
      return;
    }
    if (t.dataset.i) {
      var i = +t.dataset.i, avant = e.j.filter(Boolean).length; e.j[i] = ((e.j[i] || 0) + 1) % 3;
      garde(); rendu(); var n = $('[data-i="' + i + '"]'); if (n) n.focus();
      if (avant === 29 && e.j.filter(Boolean).length === 30) suivi('terminé');
    }
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) rendu(); });
  rendu();
})();
