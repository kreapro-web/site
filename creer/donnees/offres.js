/* Règles de prix du créateur : mêmes besoins, offres et prix que presentoir/index.html et prix.html. */
(function () {
  'use strict';

  // niveau : première offre qui comprend la demande (0 Salazie, 1 Cilaos, 2 Mafate).
  var BESOINS = {
    devis: { nom: "Recevoir des demandes de devis", quoi: "Un formulaire de devis sur votre site", niveau: 1 },
    photos: { nom: "Montrer mon travail en photos", quoi: "Une galerie photos", niveau: 1 },
    avis: { nom: "Rassurer avec mes avis clients", quoi: "Les avis de vos clients, bien en vue", niveau: 1 },
    resa: { nom: "Prendre des réservations, même la nuit", quoi: "La réservation en ligne", niveau: 2 },
    zones: { nom: "Qu'on me trouve dans plusieurs communes", quoi: "Une page par service et par zone", niveau: 2 },
    suivi: { nom: "Savoir combien de demandes viennent du site", quoi: "Le suivi des demandes reçues", niveau: 2 },
    seul: { nom: "Gérer mon site sans aide", quoi: "Une formation complète", niveau: 2 }
  };
  var OFFRES = [
    { nom: "Salazie", prix: 790, acompte: 237 },
    { nom: "Cilaos", prix: 1490, acompte: 447 },
    { nom: "Mafate", prix: 2690, acompte: 807 }
  ];

  var MAX_PAGES = 12;
  var MAX_ZONES = 6;
  var PAGES_BASE = ['accueil', 'services', 'contact'];
  var PAGE_DU_BESOIN = { photos: 'galerie', devis: 'devis', resa: 'reserver' };
  var PAGES_LIBRES = ['apropos', 'faq', 'actus'];

  function liste(x) { return Array.isArray(x) ? x : []; }

  // Même rendu que euros() du présentoir : espaces insécables avant « € » et dans les milliers.
  function euros(n) {
    return n.toLocaleString('fr-FR', { minimumFractionDigits: n % 1 ? 2 : 0 }).replace(/\s/g, '\u00a0') + '\u00a0€';
  }

  function pagesDuSite(etat) {
    var besoins = liste(etat && etat.besoins);
    var libres = liste(etat && etat.pagesLibres);
    var zones = liste(etat && etat.zones);
    var pages = ['accueil', 'services'];
    ['photos', 'devis', 'resa'].forEach(function (b) {
      if (besoins.indexOf(b) > -1) pages.push(PAGE_DU_BESOIN[b]);
    });
    PAGES_LIBRES.forEach(function (p) {
      if (libres.indexOf(p) > -1) pages.push(p);
    });
    if (besoins.indexOf('zones') > -1) {
      zones.slice(0, MAX_ZONES).forEach(function (z) { pages.push('zone:' + z); });
    }
    pages.push('contact');
    return pages;
  }

  function niveauPages(n) { return n >= 7 ? 2 : n >= 4 ? 1 : 0; }

  function niveauBesoins(besoins) {
    return Math.max.apply(null, [0].concat(besoins.map(function (b) { return BESOINS[b] ? BESOINS[b].niveau : 0; })));
  }

  function niveauEtat(etat) {
    return Math.max(niveauBesoins(liste(etat.besoins)), niveauPages(pagesDuSite(etat).length));
  }

  function formule(etat) {
    etat = etat || {};
    var besoins = liste(etat.besoins);
    var nbPages = pagesDuSite(etat).length;
    var niveau = niveauEtat(etat);
    var offre = OFFRES[niveau];
    var raison = null;
    if (niveau > 0) {
      var haut = besoins.filter(function (b) { return BESOINS[b] && BESOINS[b].niveau === niveau; });
      var sans = null;
      if (haut.length) {
        var reste = {};
        for (var k in etat) reste[k] = etat[k];
        reste.besoins = besoins.filter(function (b) { return haut.indexOf(b) < 0; });
        if (niveauEtat(reste) < niveau) sans = OFFRES[niveauEtat(reste)];
      }
      if (sans && haut.length === 1) {
        raison = 'C\'est « ' + BESOINS[haut[0]].nom.toLowerCase() + ' » qui demande cette offre. Sans ça, ' +
          sans.nom + ' suffit, à ' + euros(sans.prix) + '.';
      } else if (sans) {
        raison = 'C\'est la plus petite offre qui comprend tout ce que vous avez choisi.';
      } else {
        raison = 'C\'est le nombre de pages (' + nbPages + ') qui demande cette offre.';
      }
    }
    return { niveau: niveau, offre: offre, nbPages: nbPages, raison: raison };
  }

  function peutAjouterPage(etat) { return pagesDuSite(etat).length < MAX_PAGES; }

  var api = {
    BESOINS: BESOINS, OFFRES: OFFRES, MAX_PAGES: MAX_PAGES, MAX_ZONES: MAX_ZONES,
    PAGES_BASE: PAGES_BASE, PAGE_DU_BESOIN: PAGE_DU_BESOIN, PAGES_LIBRES: PAGES_LIBRES,
    euros: euros, pagesDuSite: pagesDuSite, formule: formule, peutAjouterPage: peutAjouterPage
  };

  if (typeof window !== 'undefined') {
    window.Createur = window.Createur || {};
    for (var cle in api) window.Createur[cle] = api[cle];
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
