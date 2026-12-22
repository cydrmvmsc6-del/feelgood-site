// Test « Quel conducteur es-tu ? ». Tout se passe dans la page : seuls le score et le profil sont comptés dans Umami, sans nom.
(function () {
  var boite = document.getElementById('test');
  if (!boite) return;
  var D = JSON.parse(document.getElementById('tq-data').textContent);
  var intro = boite.querySelector('.tq-intro'), jeu = boite.querySelector('.tq-jeu'), fin = boite.querySelector('.tq-fin');
  var ADRESSE = 'https://feelgoodconduite.fr/quel-conducteur-es-tu/';
  var i = 0, total = 0, axes = {};
  function suivi(nom, d) { try { if (window.umami) window.umami.track(nom, d); } catch (e) {} }
  function el(tag, classe, texte) { var e = document.createElement(tag); if (classe) e.className = classe; if (texte != null) e.textContent = texte; return e; }
  function melange(t) { t = t.slice(); for (var k = t.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), x = t[k]; t[k] = t[j]; t[j] = x; } return t; }
  function haut() { if (boite.getBoundingClientRect().top < 0) boite.scrollIntoView({ block: 'start' }); }

  // Lien envoyé par un ami : ?defi=85
  var defi = parseInt(new URLSearchParams(location.search).get('defi'), 10);
  if (!(defi >= 0 && defi <= 100)) defi = null;
  if (defi != null) {
    var d = boite.querySelector('.tq-defi');
    d.textContent = 'On te défie : ' + defi + '/100 à battre';
    d.hidden = false;
  }

  function commencer() {
    i = 0; total = 0; axes = {};
    intro.hidden = true; fin.hidden = true; jeu.hidden = false;
    suivi('Test : commencé');
    question();
  }

  function question() {
    var q = D.q[i];
    jeu.textContent = '';
    var h = el('div', 'tq-haut'), b = el('div', 'tq-barre'), r = el('i');
    r.style.width = (100 * i / D.q.length) + '%';
    b.appendChild(r); h.appendChild(b); h.appendChild(el('span', '', (i + 1) + ' / ' + D.q.length));
    var t = el('h2', '', q.t); t.tabIndex = -1;
    var liste = el('div', 'tq-rep');
    melange(q.r).forEach(function (rep) {
      var bt = el('button', '', rep[0]); bt.type = 'button'; bt.fgPoints = rep[1];
      bt.addEventListener('click', function () { repondre(q, bt, liste, r); });
      liste.appendChild(bt);
    });
    jeu.appendChild(h); jeu.appendChild(t); jeu.appendChild(liste);
    haut(); t.focus({ preventScroll: true });
  }

  function repondre(q, choisi, liste, barre) {
    total += choisi.fgPoints;
    axes[q.a] = (axes[q.a] || 0) + choisi.fgPoints;
    barre.style.width = (100 * (i + 1) / D.q.length) + '%';
    liste.querySelectorAll('button').forEach(function (b) {
      b.disabled = true;
      if (b.fgPoints === 10) { b.classList.add('bon'); b.appendChild(el('small', '', b === choisi ? 'Bien vu, +10' : 'Le bon réflexe')); }
      else if (b === choisi) { b.classList.add('faux'); b.appendChild(el('small', '', 'Ta réponse, +' + b.fgPoints)); }
    });
    jeu.appendChild(el('p', 'tq-exp', q.e));
    var s = el('button', 'btn tq-suite', i + 1 < D.q.length ? 'Situation suivante' : 'Voir mon profil'); s.type = 'button';
    s.addEventListener('click', function () { i++; if (i < D.q.length) question(); else resultat(); });
    jeu.appendChild(s);
    s.focus({ preventScroll: true });
    if (s.getBoundingClientRect().bottom > window.innerHeight) s.scrollIntoView({ block: 'end' });
  }

  function resultat() {
    var p = D.profils.filter(function (x) { return total >= x[0]; })[0];
    suivi('Test : terminé', { profil: p[1], score: total });
    var cles = Object.keys(D.axes), pire = cles.slice().sort(function (a, b) { return axes[a] - axes[b]; })[0];
    jeu.hidden = true; fin.hidden = false; fin.textContent = '';
    var c = el('div', 'tq-carte');
    var n = el('div', 'tq-note', String(total)); n.appendChild(el('small', '', ' /100'));
    var t = el('h2', '', p[1]); t.tabIndex = -1;
    var ph = el('img', 'tq-photo'); ph.src = '/assets/profil-' + p[3] + '.webp'; ph.alt = ''; ph.width = 720; ph.height = 720;
    c.appendChild(ph); c.appendChild(n); c.appendChild(t); c.appendChild(el('p', '', p[2]));
    if (defi != null) c.appendChild(el('p', 'tq-defi', total > defi ? 'Défi gagné : tu bats les ' + defi + '/100 !' : total === defi ? 'Égalité parfaite : ' + defi + '/100 aussi !' : 'Raté : il fallait battre ' + defi + '/100. Une revanche ?')).style.margin = '18px auto 0';
    var u = el('ul', 'tq-axes');
    cles.forEach(function (k) {
      var li = el('li'), s = el('span'), j = el('i');
      j.style.width = (axes[k] * 5) + '%'; s.appendChild(j);
      li.appendChild(document.createTextNode(D.axes[k][0])); li.appendChild(s); li.appendChild(el('b', '', axes[k] + '/20')); u.appendChild(li);
    });
    c.appendChild(u); fin.appendChild(c);
    if (axes[pire] < 20) {
      var a = D.axes[pire], co = el('p', 'tq-conseil');
      co.appendChild(el('b', '', 'Le conseil de Milo : ')); co.appendChild(document.createTextNode(a[1] + ' '));
      var l = el('a', 'lien', a[3]); l.href = a[2]; co.appendChild(l); fin.appendChild(co);
    }

    // Partage
    var lien = ADRESSE + '?defi=' + total;
    var texte = 'J\u2019ai fait ' + total + '/100 au test \u00ab\u00a0Quel conducteur es-tu\u00a0?\u00a0\u00bb. Mon profil : ' + p[1] + '. Tu fais mieux ?';
    var z = el('div', 'tq-part');
    var dfr = el('button', 'btn btn-citron', 'Défier mes amis'); dfr.type = 'button';
    var cop = el('button', 'btn btn-contour', 'Copier le lien'); cop.type = 'button';
    function copier(bt, avant) {
      var ok = function () { bt.textContent = 'Lien copié'; setTimeout(function () { bt.textContent = avant; }, 2500); };
      var secours = function () { window.prompt('Copie ce lien :', texte + ' ' + lien); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte + ' ' + lien).then(ok, secours); else secours();
    }
    dfr.addEventListener('click', function () {
      suivi('Test : partagé', { moyen: navigator.share ? 'partage' : 'copie' });
      if (navigator.share) navigator.share({ title: 'Quel conducteur es-tu ?', text: texte, url: lien }).catch(function () {});
      else copier(dfr, 'Défier mes amis');
    });
    cop.addEventListener('click', function () { suivi('Test : partagé', { moyen: 'copie' }); copier(cop, 'Copier le lien'); });
    var wa = el('a', 'btn btn-contour', 'WhatsApp'); wa.href = 'https://wa.me/?text=' + encodeURIComponent(texte + ' ' + lien); wa.target = '_blank'; wa.rel = 'noopener';
    wa.addEventListener('click', function () { suivi('Test : partagé', { moyen: 'whatsapp' }); });
    z.appendChild(dfr); z.appendChild(wa); z.appendChild(cop); fin.appendChild(z);

    // Vers l'appli
    var v = el('div', 'tq-vrai');
    v.appendChild(el('h3', '', 'Et en vrai, tu ferais combien ?'));
    v.appendChild(el('p', '', 'FeelGood Conduite note chacun de tes trajets sur 100, sans boîtier et sans rien lancer. Gratuit.'));
    var st = el('div', 'stores');
    [['btn btn-citron', 'https://apps.apple.com/fr/app/feelgood-conduite/id6808385275', 'Télécharger sur', 'l\u2019App Store', 'Test : App Store'],
     ['btn btn-contour', 'https://play.google.com/store/apps/details?id=com.base6a0378f1a863c7c3ea00c725.app', 'Disponible sur', 'Google Play', 'Test : Google Play']].forEach(function (x) {
      var a = el('a', x[0]); a.href = x[1]; a.appendChild(el('small', '', x[2])); a.appendChild(document.createTextNode(x[3]));
      a.addEventListener('click', function () { suivi(x[4]); }); st.appendChild(a);
    });
    v.appendChild(st); fin.appendChild(v);
    var re = el('button', 'tq-re', 'Refaire le test'); re.type = 'button'; re.addEventListener('click', commencer); fin.appendChild(re);
    haut(); t.focus({ preventScroll: true });
  }

  boite.querySelector('.tq-go').addEventListener('click', commencer);
})();
