/* Polices communes aux modèles et calculs de contraste (AA : 4,5 pour du texte). */
(function () {
  'use strict';

  var POLICES = [
    { id: 'f1', nom: 'Classique', titres: "'Playfair Display', Georgia, serif", texte: "'Source Sans 3', system-ui, sans-serif",
      google: 'family=Playfair+Display:wght@500;700&family=Source+Sans+3:wght@400;600&display=swap' },
    { id: 'f2', nom: 'Moderne', titres: "'Space Grotesk', system-ui, sans-serif", texte: "'Inter', system-ui, sans-serif",
      google: 'family=Space+Grotesk:wght@500;700&family=Inter:wght@400;600&display=swap' },
    { id: 'f3', nom: 'Chaleureux', titres: "'Fraunces', Georgia, serif", texte: "'Nunito', system-ui, sans-serif",
      google: 'family=Fraunces:wght@500;700&family=Nunito:wght@400;700&display=swap' },
    { id: 'f4', nom: 'Net', titres: "'Poppins', system-ui, sans-serif", texte: "'Open Sans', system-ui, sans-serif",
      google: 'family=Poppins:wght@500;700&family=Open+Sans:wght@400;600&display=swap' },
    { id: 'f5', nom: 'Éditorial', titres: "'DM Serif Display', Georgia, serif", texte: "'DM Sans', system-ui, sans-serif",
      google: 'family=DM+Serif+Display&family=DM+Sans:wght@400;600&display=swap' },
    { id: 'f6', nom: 'Affiche', titres: "'Bebas Neue', Impact, sans-serif", texte: "'Lato', system-ui, sans-serif",
      google: 'family=Bebas+Neue&family=Lato:wght@400;700&display=swap' }
  ];

  var HEX = /^#[0-9a-f]{6}$/i;

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; });
  }

  function luminance(hex) {
    var c = rgb(hex).map(function (v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function ratio(a, b) {
    var x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  // Le noir ou le blanc le plus lisible sur tous ces fonds à la fois : toujours au moins 4,5 (le gris #111 ne suffit pas sur les gris moyens).
  function lisible() {
    var fonds = Array.prototype.slice.call(arguments);
    function pire(t) { return Math.min.apply(null, fonds.map(function (f) { return ratio(t, f); })); }
    var nuit = pire('#111111') >= 4.5 ? '#111111' : '#000000';
    return pire(nuit) >= pire('#ffffff') ? nuit : '#ffffff';
  }

  function melange(a, b, t) {
    var x = rgb(a), y = rgb(b);
    return '#' + x.map(function (v, i) {
      return ('0' + Math.round((v * (1 - t) + y[i] * t) * 255).toString(16)).slice(-2);
    }).join('');
  }

  // paletteOuPerso : un id ('p1'…), un objet { base, principale, accent } (base : la palette de départ, p1 par défaut)
  // ou une palette complète du modèle.
  function couleursFinales(paletteOuPerso, modele) {
    var palettes = (modele && modele.palettes) || [];
    var depart = palettes[0] && palettes[0].couleurs || {};
    var c = {};
    var choix = paletteOuPerso;
    var id = typeof choix === 'string' ? choix : choix && typeof choix === 'object' ? choix.base : null;
    var p = palettes.filter(function (x) { return x.id === id; })[0];
    for (var k in depart) c[k] = depart[k];
    if (p) for (var k1 in p.couleurs) c[k1] = p.couleurs[k1];
    // Seules les couleurs #RRGGBB valides passent : le reste retombe sur la palette de base.
    if (choix && typeof choix === 'object') {
      for (var k2 in choix) if (HEX.test(choix[k2])) c[k2] = choix[k2];
    }
    c.surface = c.surface || c.fond;
    if (ratio(c.texte, c.fond) < 4.5 || ratio(c.texte, c.surface) < 4.5) c.texte = lisible(c.fond, c.surface);
    c.surPrincipale = lisible(c.principale);
    // Texte en couleur d'accent : l'accent éclairci ou assombri (vers le texte) jusqu'à 4,5 sur le fond et la surface.
    var at = c.accent;
    for (var t = 0.05; t <= 1.001 && (ratio(at, c.fond) < 4.5 || ratio(at, c.surface) < 4.5); t += 0.05) at = melange(c.accent, c.texte, t);
    return { fond: c.fond, surface: c.surface, texte: c.texte, principale: c.principale, surPrincipale: c.surPrincipale, accent: c.accent, accentTexte: at };
  }

  var api = { POLICES: POLICES, ratio: ratio, couleursFinales: couleursFinales };
  if (typeof window !== 'undefined') {
    window.Createur = window.Createur || {};
    for (var cle in api) window.Createur[cle] = api[cle];
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
