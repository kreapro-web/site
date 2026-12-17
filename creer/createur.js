/* « Créez votre site » : état du brouillon, historique, stockage, aperçu en direct et panneaux. */
(function () {
  'use strict';

  var C = window.Createur = window.Createur || {};
  var CLE = 'kreapro-createur';
  var MAX_HISTO = 50;
  var TXT_METIER = 'Changer de métier remplace vos textes et vos photos. Continuer ?';
  var TXT_RECOMMENCER = 'Recommencer efface votre brouillon. Continuer ?';
  var TXT_12 = 'Plus de 12 pages ? On en parle au téléphone.';
  var TXT_PAS_PHOTO = 'Ce fichier n\'est pas une photo.';
  var TXT_FORMAT = 'Ce format n\'est pas pris en charge : enregistrez la photo en JPEG ou PNG.';
  var TXT_LOURDE = 'Cette photo est trop lourde (plus de 20 Mo) : choisissez-en une plus légère.';
  var PHOTO_OCTETS = 20 * 1024 * 1024;
  var PHOTO_MAX = 1600, MAX_ELEMENTS = 30;

  C.LIMITES = { nom: 60, accroche: 90, intro: 600, paragraphe: 600, element: 50, description: 160, prix: 20, telephone: 20 };
  // Les modèles proposés : chaque modèle ajoute son id ici et son nom ci-dessous.
  C.MODELES = ['colonne'];
  var INFOS = C.INFOS = {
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
  var TITRES = C.TITRES = { accueil: 'Accueil', galerie: 'Galerie', devis: 'Devis', reserver: 'Réserver', apropos: 'À propos',
    faq: 'Questions fréquentes', actus: 'Actus', contact: 'Contact' };

  var minuteurFocus = 0, cleRetour = '', focusApercu = '', fusion = null, retourPhoto = null, emplacementPhoto = null, numeroImport = 0;
  var etat = null, passe = [], futur = [], pageCourante = 'accueil', edition = true, vue = 'apercu';
  var modeles = {}, chargements = {}, choixMetier = null, retour = null, derniere = null;
  C.importees = {}; // photos importées ('import:<n>' → données), gardées en mémoire seulement
  C.surMessage = { page: function (m) { if (typeof m.page === 'string') aller(m.page); } };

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
    var ok = propre(C.METIERS, metierId);
    var m = ok ? C.METIERS[metierId] : C.METIERS.restaurant;
    return { v: 1, metier: ok ? metierId : 'restaurant', modele: 'colonne', nom: nom || m.exemple.nom,
      besoins: [], pagesLibres: [], zones: [], textes: {}, listes: {}, photos: {}, sections: {}, palette: 'p1', police: 'modele' };
  };
  C.etat = function () { return etat; };

  /* Un état venu du stockage (ou d'un bloc collé) est toujours remis en forme ici : rien n'est interpolé sans contrôle. */
  function propre(o, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); }
  function objet(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function chaines(x, max) {
    return (Array.isArray(x) ? x : []).filter(function (v) { return typeof v === 'string' && v; }).map(function (v) { return v.slice(0, max || 80); });
  }

  C.normaliser = function (brut) {
    if (!brut || typeof brut !== 'object' || brut.v !== 1 || !propre(C.METIERS, brut.metier)) return null;
    var e = C.nouvelEtat(brut.metier, '');
    if (typeof brut.nom === 'string') e.nom = brut.nom.slice(0, C.LIMITES.nom);
    e.modele = C.MODELES.indexOf(brut.modele) > -1 ? brut.modele : 'colonne';
    e.besoins = chaines(brut.besoins).filter(function (b) { return propre(C.BESOINS, b); });
    e.pagesLibres = chaines(brut.pagesLibres).filter(function (p) { return C.PAGES_LIBRES.indexOf(p) > -1; });
    e.zones = C.nettoyerZones(brut.zones);
    var t = objet(brut.textes);
    Object.keys(t).forEach(function (k) { if (typeof t[k] === 'string') e.textes[k] = t[k].slice(0, 2000); });
    var l = objet(brut.listes);
    ['prestations', 'faq', 'actus', 'horaires'].forEach(function (k) {
      if (!Array.isArray(l[k])) return;
      e.listes[k] = l[k].filter(function (it) { return it && typeof it === 'object' && !Array.isArray(it); }).map(function (it) {
        var n = {};
        Object.keys(it).forEach(function (c) { if (typeof it[c] === 'string') n[c] = it[c].slice(0, 2000); });
        return n;
      });
    });
    var ph = objet(brut.photos);
    // Une photo : un id de la bibliothèque, ou une photo importée (gardée en mémoire seulement, donc possiblement perdue).
    Object.keys(ph).forEach(function (k) {
      if (typeof ph[k] === 'string' && (propre(C.PHOTOS, ph[k]) || /^import:\d+$/.test(ph[k]))) e.photos[k] = ph[k];
    });
    var se = objet(brut.sections);
    Object.keys(se).forEach(function (k) {
      if (!Array.isArray(se[k])) return;
      e.sections[k] = se[k].filter(function (x) { return x && typeof x.id === 'string'; })
        .map(function (x) { return { id: x.id, visible: x.visible !== false }; });
    });
    var pa = brut.palette, hex = /^#[0-9a-f]{6}$/i;
    e.palette = typeof pa === 'string' && /^p[1-6]$/.test(pa) ? pa
      : pa && typeof pa === 'object' && hex.test(pa.principale) && hex.test(pa.accent)
        ? { base: /^p[1-6]$/.test(pa.base) ? pa.base : 'p1', principale: pa.principale, accent: pa.accent } : 'p1';
    e.police = brut.police === 'modele' || C.POLICES.some(function (f) { return f.id === brut.police; }) ? brut.police : 'modele';
    return e;
  };

  // Les communes saisies : sans vides ni doublons (casse ignorée), 6 au plus.
  C.nettoyerZones = function (x) {
    var vus = {};
    return chaines(Array.isArray(x) ? x.map(function (z) { return typeof z === 'string' ? z.replace(/\s+/g, ' ').trim() : ''; }) : [], 40)
      .filter(function (z) { var k = z.toLowerCase(); if (vus[k]) return false; vus[k] = 1; return true; }).slice(0, C.MAX_ZONES);
  };

  // Liste vide : en mode modification on montre « Ajoutez … » ; sinon la section entière (titre compris) disparaît.
  var LISTES = { prestations: 'prestations', faq: 'faq', actus: 'actus', horaires: 'horaires' };
  C.sectionVide = function (site, type) {
    return !site.edition && propre(LISTES, type) && !site.liste(LISTES[type]).length;
  };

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
      return C.normaliser(JSON.parse(localStorage.getItem(CLE)));
    } catch (err) { return null; }
  }

  // `groupe` : des modifications de suite portant la même étiquette (saisie des communes) ne font qu'un pas d'historique.
  C.modifier = function (fn, groupe) { viderCouleur(); faire(fn, groupe); };
  function faire(fn, groupe) {
    var suivant = copie(etat);
    fn(suivant);
    if (JSON.stringify(suivant) === JSON.stringify(etat)) return;
    if (!(groupe && fusion === groupe && passe.length)) {
      passe.push(JSON.stringify(etat));
      if (passe.length > MAX_HISTO) passe.shift();
    }
    fusion = groupe || null;
    futur = [];
    etat = suivant;
    sauver();
    maj();
  }
  function deplacer(de, vers) {
    if (!de.length) return;
    fusion = null;
    vers.push(JSON.stringify(etat));
    etat = JSON.parse(de.pop());
    sauver();
    maj();
  }
  C.annuler = function () { viderCouleur(); deplacer(passe, futur); };
  C.refaire = function () { viderCouleur(); deplacer(futur, passe); };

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

  // Les couleurs en variables CSS : une seule fonction pour le rendu complet et pour la mise à jour sur place.
  function variables(c) {
    return { '--fond': c.fond, '--surface': c.surface, '--texte': c.texte, '--principale': c.principale,
      '--sur-principale': c.surPrincipale, '--accent': c.accent, '--accent-texte': c.accentTexte };
  }

  function documentApercu(site, def, page) {
    var c = site.couleurs, p = policeDe(def);
    var v = variables(c);
    var vars = ':root{' + Object.keys(v).map(function (k) { return k + ':' + v[k]; }).join(';') +
      ';--police-titres:' + p.titres + ';--police-texte:' + p.texte + '}';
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
    var cadre = $('apercu'), scroll = 0, continu = def.mode === 'continu';
    // Mode continu : toute la page défile, on garde la position (même modèle) ou on saute à la page courante.
    var cle = continu ? etat.modele : etat.modele + pageCourante;
    try { if (derniere === cle) scroll = cadre.contentWindow.scrollY; } catch (err) { /* pas d'accès */ }
    var ancre = continu && derniere !== cle;
    derniere = cle;
    cadre.dataset.charge = '';
    cadre.onload = function () {
      cadre.dataset.charge = '1';
      if (ancre) defiler(false);
      else try { cadre.contentWindow.scrollTo(0, scroll); } catch (err) { /* pas d'accès */ }
      envoyerEdition();
    };
    cadre.srcdoc = documentApercu(site, def, pageCourante);
  }

  // Mode continu : fait défiler l'aperçu jusqu'au bloc [data-page] de la page courante, sans le redessiner.
  function defiler(doux) {
    try {
      var blocs = $('apercu').contentDocument.querySelectorAll('[data-page]');
      for (var i = 0; i < blocs.length; i++) {
        if (blocs[i].getAttribute('data-page') === pageCourante) {
          var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          blocs[i].scrollIntoView({ behavior: doux && !calme ? 'smooth' : 'auto', block: 'start', inline: 'start' });
        }
      }
    } catch (err) { /* pas d'accès */ }
  }

  function envoyerEdition() {
    var f = $('apercu').contentWindow;
    if (focusApercu) $('apercu').focus(); // le redessin a repris le focus : on le rend à l'aperçu, puis à l'élément
    if (f) f.postMessage({ type: 'edition', actif: edition, limites: C.LIMITES, page: pageCourante, focus: focusApercu }, '*');
    focusApercu = '';
  }
  C.modeEdition = function (actif) { edition = !!actif; rendreApercu(); envoyerEdition(); };

  function aller(page) {
    var def = etat && modeles[etat.modele];
    pageCourante = page;
    majPanneau();
    if (def && def.mode === 'continu') defiler(true);
    else rendreApercu();
  }

  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== $('apercu').contentWindow || !m || typeof m !== 'object') return;
    // Action au clavier dans l'aperçu : on garde la clé de l'élément focalisé pour la lui rendre après le redessin.
    if (typeof m.focus === 'string' && /^[a-z]:[\w.:-]{0,80}$/.test(m.focus)) {
      focusApercu = m.focus;
      clearTimeout(minuteurFocus);
      minuteurFocus = setTimeout(function () { focusApercu = ''; }, 2000);
    }
    if (C.surMessage[m.type]) C.surMessage[m.type](m);
  });

  /* ---------- Modèles chargés à la demande ---------- */

  C.modeleDef = function (id) { return modeles[id] || null; };
  C.enregistrerModele = function (def) {
    modeles[def.id] = def;
    if (etat && etat.modele === def.id) { rendreApercu(); majStyle(); }
  };

  function chargerModele(id) {
    if (modeles[id]) return Promise.resolve();
    if (C.MODELES.indexOf(id) < 0) return Promise.reject(new Error(id));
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

  /* ---------- Modifier sur place : les messages de l'aperçu ---------- */

  var CHAMPS = { prestations: ['nom', 'description', 'prix'], faq: ['question', 'reponse'], actus: ['titre', 'date', 'texte'], horaires: ['jours', 'heures'] };
  var NOUVEAU = {
    prestations: { nom: 'Nouvelle prestation', description: 'Décrivez-la en une phrase.', prix: 'Sur devis' },
    faq: { question: 'Nouvelle question', reponse: 'Votre réponse.' },
    actus: { titre: 'Nouvelle actu', date: 'Aujourd\'hui', texte: 'Racontez-la en quelques mots.' },
    horaires: { jours: 'Jours', heures: '9h - 17h' }
  };
  var PAR_CHAMP = { nom: 'element', question: 'element', titre: 'element', jours: 'element', heures: 'element', description: 'description',
    reponse: 'paragraphe', texte: 'paragraphe', prix: 'prix', date: 'prix' };

  function limiteDe(cle, champ) {
    var L = C.LIMITES;
    if (champ) return L[PAR_CHAMP[champ] || 'element'];
    return cle === 'nom' ? L.nom : cle === 'telephone' ? L.telephone : /\.accroche$/.test(cle) ? L.accroche : cle === 'accueil.intro' ? L.intro : L.paragraphe;
  }
  function saisie(v, max) { return String(v).replace(/\s*[\r\n]+\s*/g, ' ').trim().slice(0, max); }

  C.surMessage.texte = function (m) {
    if (typeof m.cle !== 'string' || typeof m.valeur !== 'string' || !/^[a-z]+(\.[a-z]+)?$/.test(m.cle)) return;
    var v = saisie(m.valeur, limiteDe(m.cle));
    C.modifier(function (e) {
      e.textes[m.cle] = v;
      if (m.cle === 'nom') e.nom = v;
    });
  };

  C.surMessage.liste = function (m) {
    if (!propre(CHAMPS, m.cle) || !etat) return;
    var l = copie(etat.listes[m.cle] || C.METIERS[etat.metier].exemple[m.cle] || []);
    var i = Math.floor(Number(m.index)), n = l.length;
    var dedans = i >= 0 && i < n;
    if (m.action === 'ajouter') {
      if (n >= MAX_ELEMENTS) return;
      l.splice(dedans ? i + 1 : n, 0, copie(NOUVEAU[m.cle]));
    } else if (!dedans) {
      return;
    } else if (m.action === 'supprimer') {
      l.splice(i, 1);
    } else if (m.action === 'monter' || m.action === 'descendre') {
      var j = m.action === 'monter' ? i - 1 : i + 1;
      if (j < 0 || j >= n) return;
      var t = l[i]; l[i] = l[j]; l[j] = t;
    } else if (m.action === 'modifier') {
      if (CHAMPS[m.cle].indexOf(m.champ) < 0 || typeof m.valeur !== 'string') return;
      l[i] = objet(l[i]);
      l[i][m.champ] = saisie(m.valeur, limiteDe(m.cle, m.champ));
    } else return;
    C.modifier(function (e) { e.listes[m.cle] = l; });
  };

  C.surMessage.photo = function (m) {
    if (typeof m.emplacement === 'string' && /^[a-z]+\.[a-z0-9]+$/.test(m.emplacement)) ouvrirPhotos(m.emplacement);
  };

  var NOMS_SECTIONS = C.NOMS_SECTIONS = { hero: 'Titre et photo', presentation: 'Présentation', prestations: 'Prestations', galerie: 'Galerie', avis: 'Avis',
    horaires: 'Horaires', plan: 'Plan', contact: 'Contact', faq: 'Questions', actus: 'Actus', devis: 'Formulaire de devis',
    reservation: 'Réservation', zone: 'Page de la commune', apropos: 'À propos' };

  C.surMessage.section = function (m) {
    var page = typeof m.page === 'string' ? m.page : pageCourante;
    if (!etat || C.pagesDuSite(etat).indexOf(page) < 0) return;
    var l = sectionsDe(etat, page), i = -1;
    l.forEach(function (s, k) { if (s.id === m.id) i = k; });
    if (i < 0) return;
    if (m.action === 'cacher' || m.action === 'montrer') l[i].visible = m.action === 'montrer';
    else if (m.action === 'monter' || m.action === 'descendre') {
      var pas = m.action === 'monter' ? -1 : 1, j = i + pas;
      // Une section visible passe par-dessus les sections cachées : on voit toujours le changement.
      while (j >= 0 && j < l.length && l[i].visible && !l[j].visible) j += pas;
      if (j < 0 || j >= l.length) return;
      var t = l[i]; l[i] = l[j]; l[j] = t;
    } else return;
    C.modifier(function (e) { e.sections[page] = l; });
  };

  /* ---------- Photos : choix dans la bibliothèque ou import ---------- */

  function lireFichier(fichier) {
    return new Promise(function (ok, ko) {
      var r = new FileReader();
      r.onload = function () { ok(r.result); };
      r.onerror = function () { ko(new Error(TXT_FORMAT)); };
      r.readAsDataURL(fichier);
    });
  }

  // Réduit la photo à 1 600 px au plus (grand côté), en JPEG 0,82 ; elle reste en mémoire, jamais dans localStorage.
  C.importerPhoto = function (fichier) {
    var nom = String(fichier && fichier.name || ''), type = String(fichier && fichier.type || '').toLowerCase();
    var ext = /\.(jpe?g|png|webp|gif)$/i.test(nom), autre = /\.(svg|heic|heif|bmp|tiff?|avif|ico)$/i.test(nom);
    // Seuls JPEG, PNG, WebP et GIF (par le type, ou par l'extension quand le type est vide).
    if (type ? type.indexOf('image/') !== 0 : !ext && !autre) return Promise.reject(new Error(TXT_PAS_PHOTO));
    if (type ? !/^image\/(jpeg|png|webp|gif)$/.test(type) : autre) return Promise.reject(new Error(TXT_FORMAT));
    if (fichier.size > PHOTO_OCTETS) return Promise.reject(new Error(TXT_LOURDE));
    return lireFichier(fichier).then(function (url) {
      return new Promise(function (ok, ko) {
        var img = new Image();
        img.onerror = function () { ko(new Error(TXT_FORMAT)); };
        img.onload = function () {
          try {
            var k = Math.min(1, PHOTO_MAX / Math.max(img.naturalWidth, img.naturalHeight));
            var cv = document.createElement('canvas');
            cv.width = Math.max(1, Math.round(img.naturalWidth * k)); cv.height = Math.max(1, Math.round(img.naturalHeight * k));
            var g = cv.getContext('2d');
            g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
            g.drawImage(img, 0, 0, cv.width, cv.height);
            var sortie = cv.toDataURL('image/jpeg', 0.82);
            if (sortie.indexOf('data:image/jpeg') !== 0) throw new Error('canvas');
            var max = numeroImport;
            Object.keys(C.importees).concat(Object.keys(etat ? etat.photos : {}).map(function (c) { return etat.photos[c]; })).forEach(function (c) {
              var n = /^import:(\d+)$/.exec(c); if (n) max = Math.max(max, Number(n[1]));
            });
            numeroImport = max + 1;
            C.importees['import:' + numeroImport] = sortie;
            ok('import:' + numeroImport);
          } catch (err) { ko(new Error(TXT_FORMAT)); }
        };
        img.src = url;
      });
    });
  };

  function ouvrirPhotos(emplacement) {
    if (!etat) return;
    emplacementPhoto = emplacement;
    retourPhoto = document.activeElement;
    cleRetour = focusApercu; focusApercu = '';
    var actuelle = etat.photos[emplacement];
    $('photos-choix').innerHTML = C.photosDuMetier(etat.metier).map(function (id) {
      var p = C.PHOTOS[id];
      return '<button type="button" data-photo-id="' + id + '" aria-pressed="' + (id === actuelle) + '"><img src="../' + esc(p.fichier) +
        '" alt="' + esc(p.alt) + '" loading="lazy" width="160" height="110"></button>';
    }).join('');
    $('message-photo').textContent = '';
    $('photos').hidden = false;
    $('photos-choix').scrollTop = 0;
    $('photos-fermer').focus();
  }
  function fermerPhotos() {
    $('photos').hidden = true;
    emplacementPhoto = null;
    if (retourPhoto && retourPhoto.focus && document.contains(retourPhoto)) retourPhoto.focus();
  }
  function choisirPhoto(valeur) {
    var emplacement = emplacementPhoto;
    if (!emplacement) return;
    focusApercu = cleRetour;
    C.modifier(function (e) { e.photos[emplacement] = valeur; });
    fermerPhotos();
  }

  /* ---------- Pages et sections dans le panneau ---------- */

  // Combien de communes tiennent encore dans les 12 pages.
  function zonesPermises(e) {
    var sans = copie(e);
    sans.zones = [];
    return Math.max(0, Math.min(C.MAX_ZONES, C.MAX_PAGES - C.pagesDuSite(sans).length));
  }

  /* ---------- Couleurs et polices ---------- */

  var modelePalettes = '', gesteCouleur = 0, minuteurCouleur = 0, attente = null;
  var PERSO = ['perso-principale', 'perso-accent'];

  // Les pastilles ne sont refaites que si le modèle change : le focus clavier reste sur la pastille choisie.
  function majStyle() {
    var def = etat && modeles[etat.modele];
    if (!def) return;
    if (modelePalettes !== def.id) {
      modelePalettes = def.id;
      $('palettes').innerHTML = def.palettes.map(function (p) {
        var c = p.couleurs;
        return '<button type="button" data-palette="' + p.id + '" aria-pressed="false" aria-label="' + esc(p.nom) + '" title="' + esc(p.nom) + '">' +
          '<span class="chip" aria-hidden="true"><i style="background:' + c.principale + '"></i><i style="background:' + c.accent + '"></i><i style="background:' + c.fond + '"></i></span>' +
          '<span>' + esc(p.nom) + '</span></button>';
      }).join('');
    }
    Array.prototype.forEach.call(document.querySelectorAll('#palettes [data-palette]'), function (b) {
      b.setAttribute('aria-pressed', String(etat.palette === b.dataset.palette));
    });
    Array.prototype.forEach.call(document.querySelectorAll('#polices [data-police]'), function (b) {
      b.setAttribute('aria-pressed', String(etat.police === b.dataset.police));
    });
    // Les sélecteurs de couleur montrent la couleur en vigueur, sauf pendant qu'on les manipule.
    var p = typeof etat.palette === 'object' ? etat.palette : def.palettes.filter(function (x) { return x.id === etat.palette; })[0].couleurs;
    [p.principale, p.accent].forEach(function (v, i) {
      var el = $(PERSO[i]);
      if (el.value !== v.toLowerCase() && document.activeElement !== el) el.value = v.toLowerCase();
    });
  }

  // Pendant un glissé de couleur, l'aperçu change sur place (toutes les variables CSS, comme au rendu complet) sans être redessiné ;
  // l'état et l'historique suivent 250 ms après. Tout autre changement (annuler, modifier, recommencer, quitter) vide d'abord l'attente.
  function persoActuel() {
    var base = typeof etat.palette === 'string' ? etat.palette : etat.palette.base;
    return { base: base, principale: $(PERSO[0]).value, accent: $(PERSO[1]).value };
  }
  function viderCouleur() {
    clearTimeout(minuteurCouleur);
    var a = attente;
    attente = null;
    if (a && etat) faire(function (e) { e.palette = a.perso; }, a.groupe);
  }
  function couleursPerso() {
    var perso = persoActuel();
    try {
      var v = variables(C.couleursFinales(perso, modeles[etat.modele])), st = $('apercu').contentDocument.documentElement.style;
      Object.keys(v).forEach(function (k) { st.setProperty(k, v[k]); });
    } catch (err) { /* pas d'accès */ }
    clearTimeout(minuteurCouleur);
    attente = { perso: perso, groupe: 'couleurs' + gesteCouleur };
    minuteurCouleur = setTimeout(viderCouleur, 250);
  }

  function brancherStyle() {
    $('palettes').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-palette]');
      if (b) C.modifier(function (e) { e.palette = b.dataset.palette; });
    });
    $('polices').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-police]');
      if (b) C.modifier(function (e) { e.police = b.dataset.police; });
    });
    PERSO.forEach(function (id) {
      $(id).addEventListener('input', couleursPerso);
      // Fin du geste : on enregistre tout de suite, et le geste suivant fera un nouveau pas d'historique.
      $(id).addEventListener('change', function () {
        if (!attente) couleursPerso();
        viderCouleur();
        gesteCouleur++;
      });
    });
    window.addEventListener('pagehide', viderCouleur);
    // Les 6 polices du panneau en une seule requête Google Fonts.
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.media = 'print'; l.onload = function () { l.media = 'all'; };
    l.href = 'https://fonts.googleapis.com/css2?' + C.POLICES.map(function (f) { return f.google.replace(/&display=swap$/, ''); }).join('&') + '&display=swap';
    document.head.appendChild(l);
    $('polices').innerHTML = '<button type="button" data-police="modele" aria-pressed="false">Celle du modèle</button>' + C.POLICES.map(function (f) {
      return '<button type="button" data-police="' + f.id + '" aria-pressed="false" style="font-family:' + f.titres + '">' + esc(f.nom) + '</button>';
    }).join('');
  }

  function majPanneau() {
    if (!etat) return;
    majStyle();
    var plein = !C.peutAjouterPage(etat);
    Array.prototype.forEach.call(document.querySelectorAll('#pages [data-besoin]'), function (c) {
      var b = c.dataset.besoin, coche = etat.besoins.indexOf(b) > -1;
      c.checked = coche;
      c.disabled = !coche && plein && !!C.PAGE_DU_BESOIN[b];
    });
    Array.prototype.forEach.call(document.querySelectorAll('#pages [data-page-libre]'), function (c) {
      var coche = etat.pagesLibres.indexOf(c.dataset.pageLibre) > -1;
      c.checked = coche;
      c.disabled = !coche && plein;
    });
    $('message-pages').hidden = !plein;
    if (document.activeElement !== $('zones')) $('zones').value = etat.zones.join(', ');
    var page = C.pagesDuSite(etat).indexOf(pageCourante) > -1 ? pageCourante : 'accueil';
    var l = sectionsDe(etat, page), titre = page.indexOf('zone:') === 0 ? page.slice(5) : TITRES[page] || C.METIERS[etat.metier].libelleServices;
    $('sections-titre').textContent = 'Les sections : ' + titre;
    $('sections').innerHTML = l.map(function (s, i) {
      var nom = esc(s.id === 'prestations' ? C.METIERS[etat.metier].libelleServices : NOMS_SECTIONS[s.id] || s.id);
      return '<li data-section-id="' + s.id + '"' + (s.visible ? '' : ' class="cachee"') + '><span>' + nom + (s.visible ? '' : ' (cachée)') + '</span>' +
        '<button type="button" data-action="monter" aria-label="Monter : ' + nom + '"' + (i ? '' : ' disabled') + '>Haut</button>' +
        '<button type="button" data-action="descendre" aria-label="Descendre : ' + nom + '"' + (i < l.length - 1 ? '' : ' disabled') + '>Bas</button>' +
        '<button type="button" data-action="' + (s.visible ? 'cacher' : 'montrer') + '" aria-label="' + (s.visible ? 'Cacher' : 'Afficher') + ' : ' + nom + '">' +
        (s.visible ? 'Cacher' : 'Afficher') + '</button></li>';
    }).join('');
  }

  function basculer(liste, valeur, coche) {
    var i = liste.indexOf(valeur);
    if (coche && i < 0) liste.push(valeur);
    if (!coche && i > -1) liste.splice(i, 1);
  }

  function brancherPanneau() {
    $('pages').addEventListener('change', function (ev) {
      var c = ev.target;
      if (c.dataset.besoin) {
        C.modifier(function (e) {
          basculer(e.besoins, c.dataset.besoin, c.checked);
          if (c.dataset.besoin === 'zones') e.zones = e.zones.slice(0, zonesPermises(e));
        });
      } else if (c.dataset.pageLibre) {
        if (c.checked && !C.peutAjouterPage(etat)) { majPanneau(); return; }
        C.modifier(function (e) { basculer(e.pagesLibres, c.dataset.pageLibre, c.checked); });
      }
    });
    $('zones').addEventListener('input', function () {
      var v = this.value.split(/[,;\n]/);
      C.modifier(function (e) { e.zones = C.nettoyerZones(v).slice(0, zonesPermises(e)); }, 'zones');
    });
    $('zones').addEventListener('change', function () { this.value = etat.zones.join(', '); });
    $('sections').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-action]'), li = ev.target.closest('[data-section-id]');
      if (!b || !li) return;
      var page = C.pagesDuSite(etat).indexOf(pageCourante) > -1 ? pageCourante : 'accueil';
      C.surMessage.section({ page: page, id: li.dataset.sectionId, action: b.dataset.action });
    });
    $('photos-choix').addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-photo-id]');
      if (b) choisirPhoto(b.dataset.photoId);
    });
    $('importer-bouton').addEventListener('click', function () { $('importer').click(); });
    $('importer').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (!f) return;
      $('message-photo').textContent = 'Un instant…';
      C.importerPhoto(f).then(choisirPhoto, function (err) { $('message-photo').textContent = err.message; });
    });
    $('photos-fermer').addEventListener('click', fermerPhotos);
    $('photos').addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); fermerPhotos(); return; }
      if (ev.key !== 'Tab') return;
      var f = Array.prototype.filter.call($('photos').querySelectorAll('button'), function (b) { return !b.disabled; });
      var premier = f[0], dernier = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === premier) { ev.preventDefault(); dernier.focus(); }
      else if (!ev.shiftKey && document.activeElement === dernier) { ev.preventDefault(); premier.focus(); }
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
    majPanneau();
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
    $('je-veux').hidden = !editeur;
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

  // Reprise d'un brouillon (bloc collé) : remis en forme, puis chargé comme n'importe quelle modification (annulable, gardé, affiché).
  C.charger = function (brut) {
    var e = C.normaliser(brut);
    if (!e) return Promise.resolve(false);
    Object.keys(e.photos).forEach(function (k) { if (/^import:/.test(e.photos[k]) && !C.importees[e.photos[k]]) delete e.photos[k]; });
    return chargerModele(e.modele).then(function () {
      if (!etat) {
        etat = e; passe = []; futur = []; pageCourante = 'accueil'; derniere = null;
        sauver(); afficher(true); maj();
      } else {
        C.modifier(function (x) { Object.keys(x).forEach(function (k) { delete x[k]; }); Object.keys(e).forEach(function (k) { x[k] = e[k]; }); });
      }
      return true;
    }, function () { return false; });
  };

  function recommencer() {
    clearTimeout(minuteurCouleur); attente = null;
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
    var besoins = Object.keys(C.BESOINS).map(function (b) {
      return '<label class="case"><input type="checkbox" data-besoin="' + b + '"><span>' + esc(C.BESOINS[b].nom) + '</span></label>';
    }).join('');
    var libres = C.PAGES_LIBRES.map(function (p) {
      return '<label class="case"><input type="checkbox" data-page-libre="' + p + '"><span>Une page « ' + esc(TITRES[p]) + ' »</span></label>';
    }).join('');
    $('pages').innerHTML = '<fieldset><legend>Ce que votre site doit faire</legend>' + besoins + '</fieldset>' +
      '<fieldset><legend>Des pages en plus</legend>' + libres + '</fieldset>' +
      '<label for="zones" class="champ">Vos communes <small>(séparées par une virgule, 6 au plus ; cochez « Qu\'on me trouve dans plusieurs communes » pour en faire des pages)</small></label>' +
      '<input id="zones" type="text" autocomplete="off">' +
      '<p id="message-pages" role="status" hidden>' + TXT_12 + '</p>';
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
    brancherPanneau();
    brancherStyle();
    etat = lire();
    $('nom-commerce').maxLength = C.LIMITES.nom;
    afficher(!!etat);
    maj();
  }

  demarrer();
})();
