/* Modèle « La Colonne » : barre latérale fixe à gauche (nom, menu, téléphone, horaires du jour)
   et colonne de contenu étroite à droite, comme un CV. Sous 760 px, la barre devient un bandeau et le menu un tiroir. */
(function () {
  'use strict';

  var esc = function (s) { return window.Createur.esc(s); };
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var AVIS_VIDE = 'L\'avis d\'un de vos clients s\'affichera ici.';

  // La ligne d'horaires qui concerne aujourd'hui : « Lundi - Samedi », « Dimanche »… (sinon la première).
  function horaireDuJour(horaires) {
    var d = new Date().getDay();
    for (var i = 0; i < horaires.length; i++) {
      var t = String(horaires[i].jours).toLowerCase();
      var vus = JOURS.map(function (j, n) { return { n: n, p: t.indexOf(j) }; }).filter(function (x) { return x.p > -1; })
        .sort(function (a, b) { return a.p - b.p; });
      if (!vus.length) continue;
      var dedans = vus.length === 2 && /\s(-|au)\s/.test(t)
        ? (d - vus[0].n + 7) % 7 <= (vus[1].n - vus[0].n + 7) % 7
        : vus.some(function (x) { return x.n === d; });
      if (dedans) return horaires[i];
    }
    return null;
  }

  function chiffres(tel) { return String(tel).replace(/\D/g, ''); }
  function lien(tel) { return 'tel:+262' + chiffres(tel).replace(/^0/, ''); }
  function wa(tel) { return 'https://wa.me/262' + chiffres(tel).replace(/^0/, ''); }

  function photo(site, emplacement, classe) {
    var p = site.photo(emplacement);
    return '<picture class="' + classe + '"><source media="(max-width:760px)" srcset="' + esc(p.srcMobile) + '">' +
      '<img data-photo="' + emplacement + '" src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy"></picture>';
  }

  function vide(site, texte) { return site.edition ? '<li class="vide">' + texte + '</li>' : ''; }

  function liste(site, cle, vides, fabrique) {
    var items = site.liste(cle);
    if (!items.length && !site.edition) return '';
    return '<ul class="liste" data-liste="' + cle + '">' + items.map(function (it, i) {
      return '<li data-item="' + i + '">' + fabrique(it) + '</li>';
    }).join('') + (items.length ? '' : vide(site, vides)) + '</ul>';
  }

  var rendus = {
    hero: function (s) {
      return '<p class="kicker">' + esc(s.metier.nom) + ' · ' + esc(s.commune) + '</p>' +
        '<h1 data-edit="accueil.accroche">' + esc(s.texte('accueil.accroche')) + '</h1>' +
        photo(s, 'accueil.hero', 'grande') +
        '<p class="actions"><a class="btn" data-demo-call href="' + lien(s.telephone) + '">Appeler</a>' +
        '<a class="btn contour" data-page-lien="services" href="#">' + esc(s.metier.libelleServices) + '</a></p>';
    },
    presentation: function (s) {
      return '<h2>Présentation</h2><p data-edit="accueil.intro">' + esc(s.texte('accueil.intro')) + '</p>';
    },
    prestations: function (s) {
      return '<h2>' + esc(s.metier.libelleServices) + '</h2>' + liste(s, 'prestations', 'Ajoutez une prestation', function (it) {
        return '<p class="tete"><b data-champ="nom">' + esc(it.nom) + '</b><span class="prix" data-champ="prix">' + esc(it.prix) + '</span></p>' +
          '<p data-champ="description">' + esc(it.description) + '</p>';
      });
    },
    galerie: function (s) {
      var h = '';
      for (var i = 0; i < 6; i++) h += photo(s, 'galerie.' + i, 'vignette');
      return '<h2>Galerie</h2><div class="grille">' + h + '</div>';
    },
    avis: function () {
      return '<h2>Avis de vos clients</h2><blockquote class="avis">' + AVIS_VIDE + '</blockquote>' +
        '<blockquote class="avis">' + AVIS_VIDE + '</blockquote>';
    },
    horaires: function (s) {
      return '<h2>Horaires</h2>' + liste(s, 'horaires', 'Ajoutez des horaires', function (it) {
        return '<span data-champ="jours">' + esc(it.jours) + '</span><span data-champ="heures">' + esc(it.heures) + '</span>';
      });
    },
    plan: function (s) {
      return '<h2>Nous trouver</h2><p class="adresse">' + esc(s.nom) + '<br>' + esc(s.commune) + '</p>';
    },
    contact: function (s) {
      return '<h2>Contact</h2><p>Un appel, un message : je réponds vite.</p><p class="actions">' +
        '<a class="btn" data-demo-call href="' + lien(s.telephone) + '">Appeler</a>' +
        '<a class="btn contour" data-demo-whatsapp href="' + wa(s.telephone) + '">WhatsApp</a></p>';
    },
    faq: function (s) {
      return '<h2>Questions fréquentes</h2>' + liste(s, 'faq', 'Ajoutez une question', function (it) {
        return '<b data-champ="question">' + esc(it.question) + '</b><span data-champ="reponse">' + esc(it.reponse) + '</span>';
      });
    },
    actus: function (s) {
      return '<h2>Actus</h2>' + liste(s, 'actus', 'Ajoutez une actu', function (it) {
        return '<b data-champ="titre">' + esc(it.titre) + '</b><span class="date" data-champ="date">' + esc(it.date) + '</span>' +
          '<span data-champ="texte">' + esc(it.texte) + '</span>';
      });
    },
    devis: function () {
      return '<h2>Demander un devis</h2><form class="formulaire"><label>Votre nom<input name="nom" autocomplete="name"></label>' +
        '<label>Votre téléphone<input name="tel" type="tel" autocomplete="tel"></label>' +
        '<label>Votre besoin<textarea name="besoin" rows="4"></textarea></label><button class="btn" type="submit">Envoyer ma demande</button></form>';
    },
    reservation: function () {
      return '<h2>Réserver</h2><form class="formulaire"><label>Date<input name="date" type="date"></label>' +
        '<label>Heure<input name="heure" type="time"></label>' +
        '<label>Nombre de personnes<input name="nombre" type="number" min="1" max="30" value="2"></label>' +
        '<label>Votre nom<input name="nom" autocomplete="name"></label>' +
        '<label>Votre téléphone<input name="tel" type="tel" autocomplete="tel"></label>' +
        '<button class="btn" type="submit">Réserver</button></form>';
    },
    apropos: function (s) {
      return '<h2>À propos</h2><p data-edit="apropos.texte">' + esc(s.texte('apropos.texte')) + '</p>';
    },
    zone: function (s, pageTitre) {
      return '<h2>' + esc(s.metier.nom) + ' à ' + esc(pageTitre) + '</h2><p>Vous êtes à ' + esc(pageTitre) +
        ' ? Appelez-moi : on voit ensemble ce que je peux faire pour vous.</p><p class="actions">' +
        '<a class="btn" data-demo-call href="' + lien(s.telephone) + '">Appeler</a></p>';
    }
  };

  function rendre(site, pageId) {
    var page = site.pages.filter(function (p) { return p.id === pageId; })[0] || site.pages[0];
    var jour = horaireDuJour(site.horaires);
    var menu = site.pages.map(function (p) {
      return '<li><a data-page-lien="' + esc(p.id) + '" href="#"' + (p.id === page.id ? ' aria-current="page"' : '') + '>' + esc(p.titre) + '</a></li>';
    }).join('');
    var sections = page.sections.filter(function (sec) { return !window.Createur.sectionVide(site, sec.type); }).map(function (sec, i) {
      var html = rendus[sec.type] ? rendus[sec.type](site, page.titre) : '';
      var titre = '<h2>' + esc(page.titre) + '</h2>';
      // Le titre de la page est déjà un h1 : pas de répétition sur la première section.
      if (i === 0 && page.id !== 'accueil' && html.indexOf(titre) === 0) html = html.slice(titre.length);
      return '<section class="bloc" data-section="' + sec.id + '">' + html + '</section>';
    }).join('');
    return '<div class="page"><header class="lat"><div class="lat-haut"><p class="logo" data-edit="nom">' + esc(site.nom) + '</p>' +
      '<button class="burger" type="button" data-menu aria-expanded="false" aria-controls="menu">Menu</button></div>' +
      '<nav id="menu" aria-label="Pages"><ul>' + menu + '</ul></nav>' +
      '<div class="lat-bas"><a class="tel" data-demo-call href="' + lien(site.telephone) + '"><span data-edit="telephone">' + esc(site.telephone) + '</span></a>' +
      (jour ? '<p class="jour">Aujourd\'hui : ' + esc(jour.heures) + '</p>' : '') + '</div></header>' +
      '<main class="col"><div class="contenu">' + (page.id === 'accueil' ? '' : '<h1 class="titre-page">' + esc(page.titre) + '</h1>') +
      sections + '</div></main></div>';
  }

  var css = '' +
    'html{scroll-behavior:smooth}' +
    'body{background:var(--fond);color:var(--texte);font:400 18px/1.6 var(--police-texte);overflow-wrap:anywhere}' +
    'h1,h2{font-family:var(--police-titres);font-weight:400;line-height:1.1;margin:0}' +
    'h1{font-size:clamp(34px,4.4vw,50px);margin:0 0 20px;text-wrap:balance}' +
    'h2{margin:0 0 16px;font-size:15px;font-family:var(--police-texte);font-weight:700;letter-spacing:.14em;text-transform:uppercase}' +
    'h2::after{content:"";display:block;width:36px;height:4px;margin-top:8px;background:var(--accent)}' +
    'p{margin:0 0 14px}a{color:inherit}' +
    ':focus-visible{outline:3px solid var(--texte);outline-offset:3px}' +
    '.lat :focus-visible{outline-color:var(--sur-principale)}' +
    '.lat{position:fixed;inset:0 auto 0 0;z-index:5;display:flex;flex-direction:column;gap:28px;width:min(280px,30vw);padding:32px 24px;overflow:auto;background:var(--principale);color:var(--sur-principale)}' +
    '.logo{margin:0;font:400 30px/1.1 var(--police-titres)}' +
    '.burger{display:none}' +
    '#menu ul{display:grid;gap:2px;margin:0;padding:0;list-style:none}' +
    '#menu a{display:block;padding:9px 12px;border-radius:4px;text-decoration:none;font-weight:600}' +
    '#menu a:hover{text-decoration:underline}' +
    '#menu a[aria-current]{box-shadow:inset 4px 0 0 var(--sur-principale);text-decoration:underline;text-underline-offset:4px}' +
    '.lat-bas{margin-top:auto;font-size:16px}.lat-bas p{margin:6px 0 0}' +
    '.tel{font-weight:700;font-size:20px;text-decoration:none}' +
    '.col{margin-left:min(280px,30vw);padding:56px clamp(20px,5vw,64px) 90px}' +
    '.contenu{max-width:620px;margin:0 auto}' +
    '.titre-page{margin-bottom:28px}' +
    '.bloc{padding:0 0 34px;margin:0 0 34px;border-bottom:1px solid color-mix(in srgb,var(--texte) 22%,transparent)}.bloc:last-child{border-bottom:0}' +
    '.kicker{margin:0 0 10px;font-size:15px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}' +
    '.grande,.vignette{display:block}' +
    '.grande img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:6px;margin:6px 0 22px}' +
    '.grille{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
    '.vignette img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px}' +
    '.actions{display:flex;flex-wrap:wrap;gap:10px;margin:0}' +
    '.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:8px 22px;border:0;border-radius:4px;background:var(--principale);color:var(--sur-principale);font:700 17px/1.2 var(--police-texte);text-decoration:none;cursor:pointer}' +
    '.btn.contour{background:transparent;color:var(--texte);box-shadow:inset 0 0 0 2px var(--texte)}' +
    '.liste{margin:0;padding:0;list-style:none}' +
    '.liste>li{padding:12px 0;border-top:1px solid color-mix(in srgb,var(--texte) 22%,transparent)}.liste>li:first-child{border-top:0;padding-top:0}' +
    '.liste p{margin:0}.tete{display:flex;justify-content:space-between;gap:16px}.prix{font-weight:700;max-width:55%;text-align:right}' +
    '.liste [data-champ=description],.liste [data-champ=reponse],.liste [data-champ=texte]{display:block}' +
    '.liste b{display:block}.date{display:block;font-size:15px;font-style:italic}' +
    '[data-section=horaires] .liste>li{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}' +
    '.vide{font-style:italic}' +
    '.avis{margin:0 0 12px;padding:16px 18px;border-left:4px solid var(--accent);background:var(--surface);font-style:italic}' +
    '.adresse{font-size:20px}' +
    '.formulaire{display:grid;gap:14px}.formulaire label{display:grid;gap:4px;font-weight:600}' +
    '.formulaire input,.formulaire textarea{width:100%;padding:10px 12px;border:2px solid var(--texte);border-radius:4px;background:var(--surface);color:var(--texte);font:inherit}' +
    '.formulaire .btn{justify-self:start}' +
    '@media (max-width:760px){' +
      'body{font-size:17px}' +
      '.lat{position:sticky;top:0;inset:auto;width:auto;display:block;padding:0}' +
      '.lat-haut{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px}' +
      '.logo{font-size:24px;min-width:0}' +
      '.burger{display:inline-flex;align-items:center;min-height:44px;padding:4px 16px;border:0;border-radius:4px;background:var(--sur-principale);color:var(--principale);font:700 16px var(--police-texte)}' +
      '#menu{display:none;padding:0 16px 12px}#menu[data-ouvert]{display:block}' +
      '.lat-bas{display:none}' +
      '.page{display:block}' +
      '.col{margin-left:0;padding:28px 16px 70px}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}';

  function palette(id, nom, fond, surface, texte, principale, accent) {
    return { id: id, nom: nom, couleurs: { fond: fond, surface: surface, texte: texte, principale: principale, accent: accent } };
  }

  window.Createur.enregistrerModele({
    id: 'colonne',
    nom: 'La Colonne',
    resume: 'Une barre latérale fixe et une colonne de contenu étroite, comme un CV.',
    mode: 'page',
    palettes: [
      palette('p1', 'Encre et sable', '#f6f1e7', '#ffffff', '#1f1b16', '#23394d', '#d9822b'),
      palette('p2', 'Forêt', '#f1f5ee', '#ffffff', '#17241b', '#1f4d36', '#e0a526'),
      palette('p3', 'Lagon', '#eff6f7', '#ffffff', '#12262b', '#0f5c6e', '#f06a4d'),
      palette('p4', 'Rhum', '#f8f0ea', '#ffffff', '#2a1a14', '#7a2e1d', '#e4a11b'),
      palette('p5', 'Prune', '#f6eff5', '#ffffff', '#25122a', '#4b1f55', '#e8a33d'),
      palette('p6', 'Nuit', '#181b22', '#232832', '#f1ede6', '#e8c27a', '#7fc4b0')
    ],
    police: { titres: "'Instrument Serif', Georgia, serif", texte: "'Instrument Sans', system-ui, sans-serif",
      google: 'family=Instrument+Serif&family=Instrument+Sans:wght@400;600;700&display=swap' },
    css: css,
    rendre: rendre
  });
})();
