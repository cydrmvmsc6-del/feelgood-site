// Calculateur du guide alcool. Tout reste dans la page : ni verres, ni poids, ni heure ne sont envoyés.
(function () {
  var boite = document.getElementById('calculateur'); if (!boite) return;
  var $ = function (i) { return document.getElementById(i); }, compte = false;
  var h0 = new Date(); $('al-h').value = ('0' + h0.getHours()).slice(-2) + ':' + ('0' + h0.getMinutes()).slice(-2);
  function verres() { var n = 0; boite.querySelectorAll('.al-pm output').forEach(function (o) { n += o.textContent * o.dataset.u; }); return n; }
  // L'heure saisie est rattachée au moment le plus proche de maintenant (hier soir, ou ce soir).
  function dernier(m) {
    var p = $('al-h').value.split(':'); if (p.length < 2) return null;
    var d = new Date(m); d.setHours(+p[0], +p[1], 0, 0);
    if (d - m > 432e5) d.setDate(d.getDate() - 1); else if (m - d > 432e5) d.setDate(d.getDate() + 1);
    return d;
  }
  function heure(d) { return d.getHours() + '\u00a0h' + (d.getMinutes() ? ' ' + ('0' + d.getMinutes()).slice(-2) : ''); }
  // Toujours la date complète : « demain » serait ambigu à 1 h du matin.
  function jour(d) { return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er '); }
  function permis() { return boite.querySelector('[name=al-permis]:checked').value; }
  function calc() {
    var pro = permis() === 'p';
    $('al-lim').textContent = pro ? 'Ta limite\u00a0: 0,2 g/l. Un seul verre peut suffire à la dépasser.' : 'Ta limite\u00a0: 0,5 g/l. Deux verres peuvent suffire à la dépasser.';
    var r = $('al-r'), n = verres(), kg = +$('al-p').value, m = new Date(), d = dernier(m);
    $('al-pv').textContent = kg + ' kg';
    r.className = 'al-r' + (n ? ' stop' : '');
    if (!n) { r.innerHTML = "<p class=\"al-k\">Zéro verre</p><p class=\"al-g\">C'est la seule façon d'être sûr.</p><p>Ajoute tes verres pour voir ton délai minimum.</p>"; return; }
    if (!d) { r.innerHTML = '<p class="al-k">Il manque une heure</p><p>Indique l\'heure de ton dernier verre.</p>'; return; }
    var h = Math.ceil(n * Math.max(0.25, 10 / (0.6 * kg)) / 0.10 * 2 - 1e-9) / 2;
    var f = new Date(Math.ceil((+d + h * 36e5) / 18e5) * 18e5);
    if (!f.getHours() && !f.getMinutes()) f = new Date(+f + 18e5);
    // Limite légale du permis choisi : même calcul prudent, jamais moins de 1 h 30 (pic d'alcool possible jusqu'à 90 min).
    var lim = pro ? 0.2 : 0.5, dose = n * Math.max(0.25, 10 / (0.6 * kg)), txt = pro ? '0,2' : '0,5', risque;
    var l = new Date(Math.ceil((+d + Math.max(1.5, (dose - lim) / 0.10) * 36e5) / 18e5) * 18e5);
    if (!l.getHours() && !l.getMinutes()) l = new Date(+l + 18e5);
    if (l > f) l = f;
    if (dose >= lim && l > m) risque = '<p><b>Avant ' + jour(l) + ' à\u00a0' + heure(l) + '</b>, tu risques d\'être encore au-dessus de ta limite de ' + txt + '\u00a0g/l\u00a0: 135\u00a0€ d\'amende en général et 6 points en moins' + (pro ? ', donc tout ton permis la première année.' : ', la moitié de tes 12 points.') + '</p>';
    else risque = '<p>Même sous ta limite de ' + txt + '\u00a0g/l, l\'alcool ralentit déjà tes réflexes.</p>';
    var duree = Math.floor(h) + '\u00a0h' + (h % 1 ? ' 30' : '');
    var aide = n >= 8 ? "<p>Quelqu'un a trop bu, ne répond plus ou respire mal ? Couche-le sur le côté, reste avec lui et appelle le 15 ou le 112.</p>" : '';
    if (f > m) r.innerHTML = '<p class="al-k">Retour à zéro alcool, au plus tôt</p><p class="al-g">' + jour(f) + ' à\u00a0' + heure(f) + '</p><p>Pas de volant avant. C\'est ' + duree + ' après ton dernier verre. Si tu bois encore, tout est à recalculer.</p>' + risque + '<p>Même revenu à zéro, si tu es fatigué ou au moindre doute, tu ne conduis pas : dors sur place, appelle un proche ou un taxi.</p>' + aide;
    else r.innerHTML = '<p class="al-k">Le délai minimum est passé</p><p class="al-g">Mais ce n\'est pas un feu vert.</p><p>Seul un éthylotest mesure ton taux. Fatigue, gueule de bois, doute, ou autre chose que de l\'alcool : tu ne conduis pas.</p>' + aide;
    if (!compte) { compte = true; try { window.umami && window.umami.track('Calculateur alcool : utilisé'); } catch (e) {} }
  }
  boite.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-al]'); if (!b) return;
    var o = $('al-' + b.dataset.al); o.textContent = Math.max(0, Math.min(20, +o.textContent + +b.dataset.d)); calc();
  });
  boite.querySelectorAll('[name=al-permis]').forEach(function (r) { r.addEventListener('change', calc); });
  $('al-p').addEventListener('input', calc); $('al-h').addEventListener('input', calc);
  setInterval(function () { if (verres()) calc(); }, 60000);
})();
