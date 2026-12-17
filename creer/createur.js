/* « Créez votre site » : état du brouillon, historique, stockage, aperçu en direct et panneaux. */
(function () {
  'use strict';

  var C = window.Createur = window.Createur || {};
  var CLE = 'kreapro-createur';
  var MAX_HISTO = 50;
  var TXT_METIER = 'Changer de métier remplace vos textes et vos photos. Continuer ?';
  var TXT_RECOMMENCER = 'Recommencer efface votre brouillon. Continuer ?';

  C.LIMITES = { nom: 60, accroche: 90, intro: 600, paragraphe: 600, element: 50, description: 160, prix: 20, telephone: 20 };
  // Les modèles proposés : chaque modèle ajoute son id ici et son nom ci-dessous.
  C.MODELES = ['colonne'];
  var INFOS = {
    colonne: { nom: 'La Colonne', resume: 'Une barre latérale fixe et une colonne de contenu étroite, comme un CV.' },
    ruban: { nom: 'Le Ruban', resume: 'Les pages défilent à l\'horizontale, panneau après panneau.' },
    mur: { nom: 'Le Mur', resume: 'Un mur de photos en colonnes décalées, avec des tuiles de texte.' },
    conversation: { nom: 'La Conversation', resume: 'Le site est une conversation de messagerie, en bulles.' },
    depliant: { nom: 'Le Dépliant', resume: 'Un dépliant à trois volets, côte à côte.' },
    diapos: { nom: 'Les Diapos', resume: 'Chaque section occupe tout l\'écran, comme un diaporama.' },
    manifeste: { nom: 'Le Manifeste', resume: 'De grandes phrases, avec les photos glissées dans le texte.' },
    index: { nom: 'L\'Index', resume: 'Un sommaire numéroté en très grand, qui s\'ouvre sur place.' },
    classeur: { nom: 'Le Classeur', resume: 'Des onglets de classeur : une page à la fois.' },
    cadre: { nom: 'Le Cadre', resume: 'Tout le site dans un cadre épais qui porte le menu et le téléphone.' }
  };

  var SECTIONS = {
    accueil: ['hero', 'presentation', 'avis'], services: ['prestations'], galerie: ['galerie'], devis: ['devis'],
    reserver: ['reservation'], apropos: ['apropos'], faq: ['faq'], actus: ['actus'], contact: ['contact', 'horaires', 'plan']
  };
  var TITRES = { accueil: 'Accueil', galerie: 'Galerie', devis: 'Devis', reserver: 'Réserver', apropos: 'À propos',
    faq: 'Questions fréquentes', actus: 'Actus', contact: 'Contact' };

  var etat = null, passe = [], futur = [], pageCourante = 'accueil', edition = true, vue = 'apercu';
  var modeles = {}, chargements = {}, choixMetier = null, retour = null, derniere = null;
  C.importees = {}; // photos importées ('import:<n>' → données), gardées en mémoire seulement
  C.surMessage = { page: function (m) { aller(m.page); } };

  function $(id) { return document.getElementById(id); }
  function copie(x) { return JSON.parse(JSON.stringify(x)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  C.esc = esc;

  /* ---------- État ---------- */

  C.nouvelEtat = function (metierId, nom) {
    var m = C.METIERS[metierId] || C.METIERS.restaurant;
    return { v: 1, metier: C.METIERS[metierId] ? metierId : 'restaurant', modele: 'colonne', nom: nom || m.exemple.nom,
      besoins: [], pagesLibres: [], zones: [], textes: {}, listes: {}, photos: {}, sections: {}, palette: 'p1', police: 'modele' };
  };
  C.etat = function () { return etat; };

  function aDesModifs(e) {
    return Object.keys(e.textes).length > 0 || Object.keys(e.listes).length > 0 || Object.keys(e.photos).length > 0 ||
      e.nom !== C.METIERS[e.metier].exemple.nom;
  }

  /* ---------- Site résolu ---------- */

  function sectionsDe(e, pageId) {
    var base = (pageId.indexOf('zone:') === 0 ? ['zone'] : SECTIONS[pageId] || []).filter(function (t) {
      return t !== 'avis' || e.besoins.indexOf('avis') > -1;
    });
    var vus = {}, ordre = [];
    (e.sections[pageId] || []).forEach(function (s) {
      if (base.indexOf(s.id) > -1 && !vus[s.id]) { vus[s.id] = 1; ordre.push({ id: s.id, visible: s.visible !== false }); }
    });
    base.forEach(function (t) { if (!vus[t]) ordre.push({ id: t, visible: true }); });
    return ordre;
  }
  C.sectionsDe = sectionsDe;

  function photoPar(e, emplacement) {
    var id = e.photos[emplacement];
    if (id && id.indexOf('import:') === 0 && C.importees[id]) {
      return { src: C.importees[id], srcMobile: C.importees[id], alt: '' };
    }
    if (!id || !C.PHOTOS[id]) {
      var liste = C.photosDuMetier(e.metier), n = /\.(\d+)$/.exec(emplacement);
      var i = emplacement === 'accueil.hero' ? 0 : n ? Number(n[1]) + 1 : emplacement.split('').reduce(function (a, c) { return a + c.charCodeAt(0); }, 0);
      id = liste[i % liste.length];
    }
    var p = C.PHOTOS[id], src = '../' + p.fichier;
    return { src: src, srcMobile: p.mobile ? src.replace(/\.webp$/, '-mobile.webp') : src, alt: p.alt };
  }

  C.resoudre = function (e) {
    var M = C.METIERS[e.metier], x = M.exemple, def = modeles[e.modele] || null;
    var defauts = { nom: e.nom, prenom: x.prenom, telephone: x.telephone, commune: x.commune,
      'accueil.accroche': x.accroche, 'accueil.intro': x.intro, 'apropos.texte': x.apropos };
    var ids = C.pagesDuSite(e);
    return {
      nom: e.textes.nom != null ? e.textes.nom : e.nom,
      metier: { id: e.metier, nom: M.nom, libelleServices: M.libelleServices },
      prenom: defauts.prenom,
      telephone: e.textes.telephone != null ? e.textes.telephone : x.telephone,
      commune: x.commune,
      horaires: copie(e.listes.horaires || x.horaires),
      couleurs: C.couleursFinales(e.palette, def),
      pages: ids.map(function (id) {
        var zone = id.indexOf('zone:') === 0;
        return { id: id, titre: zone ? id.slice(5) : id === 'services' ? M.libelleServices : TITRES[id],
          sections: sectionsDe(e, id).filter(function (s) { return s.visible; }).map(function (s) { return { id: s.id, type: s.id }; }) };
      }),
      texte: function (cle) {
        if (e.textes[cle] != null) return e.textes[cle];
        return defauts[cle] != null ? defauts[cle] : '';
      },
      liste: function (cle) { return copie(e.listes[cle] || x[cle] || []); },
      photo: function (emplacement) { return photoPar(e, emplacement); },
      edition: edition
    };
  };

  /* ---------- Historique et stockage ---------- */

  function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify(etat)); $('avis-stockage').hidden = true; }
    catch (err) { $('avis-stockage').hidden = false; }
  }
  function lire() {
    try {
      var e = JSON.parse(localStorage.getItem(CLE));
      return e && e.v === 1 && C.METIERS[e.metier] ? e : null;
    } catch (err) { return null; }
  }

  C.modifier = function (fn) {
    var suivant = copie(etat);
    fn(suivant);
    if (JSON.stringify(suivant) === JSON.stringify(etat)) return;
    passe.push(JSON.stringify(etat));
    if (passe.length > MAX_HISTO) passe.shift();
    futur = [];
    etat = suivant;
    sauver();
    maj();
  };
  function deplacer(de, vers) {
    if (!de.length) return;
    vers.push(JSON.stringify(etat));
    etat = JSON.parse(de.pop());
    sauver();
    maj();
  }
  C.annuler = function () { deplacer(passe, futur); };
  C.refaire = function () { deplacer(futur, passe); };

  function changerMetier(id) {
    C.modifier(function (e) {
      var n = C.nouvelEtat(id, e.nom === C.METIERS[e.metier].exemple.nom ? '' : e.nom);
      ['modele', 'palette', 'police', 'besoins', 'pagesLibres', 'zones', 'sections'].forEach(function (k) { n[k] = e[k]; });
      Object.keys(e).forEach(function (k) { delete e[k]; });
      Object.keys(n).forEach(function (k) { e[k] = n[k]; });
    });
  }

  /* ---------- Aperçu ---------- */

  var BASE = '*{box-sizing:border-box;min-width:0}body{margin:0}img{display:block;max-width:100%}[hidden]{display:none!important}' +
    '.demo-note{margin:14px 0 0;padding:12px 16px;border:2px solid var(--accent);border-radius:12px;background:#fff;color:#1a1a1a;font:600 15px/1.45 var(--police-texte)}' +
    '.demo-toast{position:fixed;left:50%;bottom:20px;z-index:1001;width:min(92vw,460px);transform:translateX(-50%);box-shadow:0 10px 30px rgb(0 0 0/.25)}';

  function policeDe(def) {
    var p = C.POLICES.filter(function (x) { return x.id === etat.police; })[0];
    return p || def.police;
  }

  function documentApercu(site, def, page) {
    var c = site.couleurs, p = policeDe(def);
    var vars = ':root{--fond:' + c.fond + ';--surface:' + c.surface + ';--texte:' + c.texte + ';--principale:' + c.principale +
      ';--sur-principale:' + c.surPrincipale + ';--accent:' + c.accent + ';--police-titres:' + p.titres + ';--police-texte:' + p.texte + '}';
    return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<base href="' + esc(new URL('./', location.href).href) + '">' +
      '<link href="https://fonts.googleapis.com/css2?' + p.google + '" rel="stylesheet" media="print" onload="this.media=\'all\'">' +
      '<style>' + BASE + vars + def.css + '</style></head><body>' + def.rendre(site, page) +
      '<script src="../assets/js/demo-base.js"></script><script src="edition.js"></script></body></html>';
  }

  function rendreApercu() {
    if (!etat) return;
    var def = modeles[etat.modele];
    if (!def) { chargerModele(etat.modele).then(rendreApercu, function () { return choisirModele('colonne'); }); return; }
    var site = C.resoudre(etat);
    if (!site.pages.some(function (p) { return p.id === pageCourante; })) pageCourante = 'accueil';
    var cadre = $('apercu'), scroll = 0;
    try { if (derniere === etat.modele + pageCourante) scroll = cadre.contentWindow.scrollY; } catch (err) { /* pas d'accès */ }
    derniere = etat.modele + pageCourante;
    cadre.onload = function () {
      try { cadre.contentWindow.scrollTo(0, scroll); } catch (err) { /* pas d'accès */ }
      envoyerEdition();
    };
    cadre.srcdoc = documentApercu(site, def, pageCourante);
  }

  function envoyerEdition() {
    var f = $('apercu').contentWindow;
    if (f) f.postMessage({ type: 'edition', actif: edition }, '*');
  }
  C.modeEdition = function (actif) { edition = !!actif; rendreApercu(); envoyerEdition(); };

  function aller(page) { pageCourante = page; rendreApercu(); }

  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== $('apercu').contentWindow || !m || typeof m !== 'object') return;
    if (C.surMessage[m.type]) C.surMessage[m.type](m);
  });

  /* ---------- Modèles chargés à la demande ---------- */

  C.enregistrerModele = function (def) {
    modeles[def.id] = def;
    if (etat && etat.modele === def.id) rendreApercu();
  };

  function chargerModele(id) {
    if (modeles[id]) return Promise.resolve();
    if (!chargements[id]) {
      chargements[id] = new Promise(function (ok, ko) {
        var s = document.createElement('script');
        s.src = 'modeles/' + id + '.js';
        s.onload = function () { return modeles[id] ? ok() : ko(new Error(id)); };
        s.onerror = function () { delete chargements[id]; ko(new Error(id)); };
        document.head.appendChild(s);
      });
    }
    return chargements[id];
  }

  function choisirModele(id) {
    $('message-modele').hidden = true;
    return chargerModele(id).then(function () { C.modifier(function (e) { e.modele = id; }); }, function () {
      $('message-modele').hidden = false;
    });
  }

  /* ---------- Interface ---------- */

  function maj() {
    var f = C.formule(etat || {});
    $('barre-prix').textContent = 'Votre site : ' + f.offre.nom + ' · ' + C.euros(f.offre.prix);
    $('raison').textContent = f.raison || 'C\'est l\'offre de départ : elle comprend tout ce que vous avez choisi.';
    $('annuler').disabled = !passe.length;
    $('refaire').disabled = !futur.length;
    Array.prototype.forEach.call(document.querySelectorAll('[data-metier]'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.metier === (etat ? etat.metier : choixMetier)));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-modele]'), function (b) {
      b.setAttribute('aria-pressed', String(!!etat && b.dataset.modele === etat.modele));
    });
    rendreApercu();
  }

  function montrerVue(v) {
    vue = v;
    document.body.dataset.vue = v;
    $('onglet-modifier').setAttribute('aria-pressed', String(v === 'modifier'));
    $('onglet-apercu').setAttribute('aria-pressed', String(v === 'apercu'));
  }

  function afficher(editeur) {
    $('accueil').hidden = editeur;
    $('editeur').hidden = !editeur;
    $('onglets').hidden = !editeur;
    (editeur ? $('metiers-panneau') : $('metiers-accueil')).appendChild($('metiers'));
    if (editeur) montrerVue('apercu');
  }

  function demander(texte, action) {
    retour = document.activeElement;
    $('confirmation-texte').textContent = texte;
    $('confirmation').hidden = false;
    $('confirmer').onclick = function () { fermer(); action(); };
    $('garder').focus();
  }
  function fermer() {
    $('confirmation').hidden = true;
    if (retour && retour.focus && document.contains(retour)) retour.focus();
  }

  function commencer(nom) {
    etat = C.nouvelEtat(choixMetier, nom.trim());
    passe = []; futur = []; pageCourante = 'accueil'; derniere = null;
    sauver();
    afficher(true);
    maj();
  }

  function recommencer() {
    etat = null; passe = []; futur = []; choixMetier = null; derniere = null;
    try { localStorage.removeItem(CLE); } catch (err) { /* stockage indisponible */ }
    $('nom-commerce').value = '';
    $('etape-nom').hidden = true;
    $('apercu').removeAttribute('srcdoc');
    afficher(false);
    maj();
  }

  function remplir() {
    $('metiers').innerHTML = Object.keys(C.METIERS).map(function (id) {
      return '<button type="button" data-metier="' + id + '" aria-pressed="false">' + esc(C.METIERS[id].nom) + '</button>';
    }).join('');
    $('modeles').innerHTML = C.MODELES.map(function (id) {
      return '<button type="button" data-modele="' + id + '" aria-pressed="false"><img src="vignettes/' + id + '.webp" alt="" width="320" height="200" loading="lazy">' +
        '<b>' + esc(INFOS[id].nom) + '</b><span>' + esc(INFOS[id].resume) + '</span></button>';
    }).join('');
  }

  function brancher() {
    $('metiers').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-metier]');
      if (!b) return;
      var id = b.dataset.metier;
      if (!etat) {
        choixMetier = id;
        $('etape-nom').hidden = false;
        $('nom-commerce').focus();
        maj();
      } else if (id !== etat.metier) {
        if (aDesModifs(etat)) demander(TXT_METIER, function () { changerMetier(id); });
        else changerMetier(id);
      }
    });
    $('modeles').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-modele]');
      if (b && etat && b.dataset.modele !== etat.modele) choisirModele(b.dataset.modele);
    });
    $('commencer').addEventListener('click', function () { commencer($('nom-commerce').value); });
    $('passer').addEventListener('click', function () { commencer(''); });
    $('nom-commerce').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') commencer(this.value); });
    $('annuler').addEventListener('click', C.annuler);
    $('refaire').addEventListener('click', C.refaire);
    $('recommencer').addEventListener('click', function () { demander(TXT_RECOMMENCER, recommencer); });
    $('garder').addEventListener('click', fermer);
    $('confirmation').addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermer(); });
    $('pourquoi').addEventListener('click', function () {
      var ouvert = $('raison').hidden;
      $('raison').hidden = !ouvert;
      this.setAttribute('aria-expanded', String(ouvert));
    });
    $('onglet-modifier').addEventListener('click', function () { montrerVue('modifier'); });
    $('onglet-apercu').addEventListener('click', function () { montrerVue('apercu'); });
  }

  function demarrer() {
    remplir();
    brancher();
    etat = lire();
    $('nom-commerce').maxLength = C.LIMITES.nom;
    afficher(!!etat);
    maj();
  }

  demarrer();
})();
