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

  // Le noir ou le blanc, selon le plus lisible sur ce fond : toujours au moins 4,5 (le gris #111 ne suffit pas sur les gris moyens).
  function lisible(fond) {
    var nuit = ratio('#111111', fond) >= 4.5 ? '#111111' : '#000000';
    return ratio(nuit, fond) >= ratio('#ffffff', fond) ? nuit : '#ffffff';
  }

  // paletteOuPerso : un id ('p1'…), un objet { principale, accent } ou une palette complète du modèle.
  function couleursFinales(paletteOuPerso, modele) {
    var palettes = (modele && modele.palettes) || [];
    var base = palettes[0] && palettes[0].couleurs || {};
    var c = {};
    var choix = paletteOuPerso;
    if (typeof choix === 'string') {
      var p = palettes.filter(function (x) { return x.id === choix; })[0];
      choix = p ? p.couleurs : base;
    }
    for (var k in base) c[k] = base[k];
    // Seules les couleurs #RRGGBB valides passent : le reste retombe sur la palette p1 du modèle.
    if (choix && typeof choix === 'object') {
      for (var k2 in choix) if (HEX.test(choix[k2])) c[k2] = choix[k2];
    }
    c.surface = c.surface || c.fond;
    if (ratio(c.texte, c.fond) < 4.5) c.texte = lisible(c.fond);
    if (ratio(c.texte, c.surface) < 4.5) c.texte = lisible(c.fond);
    c.surPrincipale = lisible(c.principale);
    return { fond: c.fond, surface: c.surface, texte: c.texte, principale: c.principale, surPrincipale: c.surPrincipale, accent: c.accent };
  }

  var api = { POLICES: POLICES, ratio: ratio, couleursFinales: couleursFinales };
  if (typeof window !== 'undefined') {
    window.Createur = window.Createur || {};
    for (var cle in api) window.Createur[cle] = api[cle];
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
