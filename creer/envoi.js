/* « Je veux ce site » : récapitulatif, envoi par mail (Web3Forms) et reprise d'un brouillon (?charger). */
(function () {
  'use strict';

  var C = window.Createur;
  var ENVOI = { url: 'https://api.web3forms.com/submit', cle: 'f712c610-b092-47c5-ab7f-7fc9a9440ce0' };
  var TXT_ABSENT = 'Ajoutez votre numéro, pour que je puisse vous rappeler.';
  var TXT_INCOMPLET = 'Ce numéro semble incomplet. Vérifiez-le, puis renvoyez.';
  var TXT_ECHEC = 'L\'envoi n\'a pas fonctionné. Vérifiez le réseau et réessayez, ou appelez-moi.';
  var TXT_OK = 'Merci ! Je vous rappelle sous 24 h pour le peaufiner avec vous.';
  var TXT_BLOC = 'Ce bloc n\'est pas un brouillon valide : collez-le en entier, de « --- CONFIGURATION --- » à « --- FIN --- ».';
  var LIENS = '<a href="tel:+262693860802">Appeler</a> <a href="https://wa.me/262693860802" target="_blank" rel="noopener">WhatsApp</a>';
  var ETIQUETTES = { nom: 'Nom affiché', telephone: 'Téléphone', 'accueil.accroche': 'Accroche', 'accueil.intro': 'Introduction', 'apropos.texte': 'À propos' };
  var TITRES_LISTES = { prestations: 'Prestations', faq: 'Questions', actus: 'Actus', horaires: 'Horaires' };
  var enCours = false, envoye = '', retour = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return C.esc(s); }
  function imports(e) {
    var vus = {};
    Object.keys(e.photos).forEach(function (k) { if (/^import:/.test(e.photos[k])) vus[e.photos[k]] = 1; });
    return Object.keys(vus).length;
  }
  function nomAffiche(e) { return (e.textes.nom != null ? e.textes.nom : e.nom).trim(); }
  function sansImports(e) {
    var c = JSON.parse(JSON.stringify(e));
    Object.keys(c.photos).forEach(function (k) { if (/^import:/.test(c.photos[k])) delete c.photos[k]; });
    return c;
  }

  /* ---------- Le mail ---------- */

  function resume(e) {
    var def = C.modeleDef(e.modele), M = C.METIERS[e.metier], f = C.formule(e);
    var pal = typeof e.palette === 'object' ? e.palette : { base: e.palette };
    var base = def && def.palettes.filter(function (p) { return p.id === pal.base; })[0];
    var couleurs = (base ? base.nom : pal.base) + (pal.principale ? ' modifiée (principale ' + pal.principale + ', accent ' + pal.accent + ')' : '');
    var police = e.police === 'modele' ? 'celle du modèle' : C.POLICES.filter(function (p) { return p.id === e.police; })[0].nom;
    var pages = C.pagesDuSite(e).map(function (id) {
      return id.indexOf('zone:') === 0 ? id.slice(5) : id === 'services' ? M.libelleServices : C.TITRES[id];
    });
    var cachees = [];
    C.pagesDuSite(e).forEach(function (id, i) {
      C.sectionsDe(e, id).forEach(function (s) { if (!s.visible) cachees.push(pages[i] + ' : ' + C.NOMS_SECTIONS[s.id]); });
    });
    return { def: def, f: f, nom: nomAffiche(e), modele: C.INFOS[e.modele].nom, metier: M.nom, couleurs: couleurs, police: police, pages: pages, cachees: cachees };
  }

  C.messageMail = function (e) {
    var r = resume(e), l = [];
    l.push('Métier : ' + r.metier, 'Nom : ' + (r.nom || '(sans nom)'), 'Modèle : ' + r.modele, 'Couleurs : ' + r.couleurs, 'Police : ' + r.police,
      'Pages (' + r.pages.length + ') : ' + r.pages.join(', '), 'Sections cachées : ' + (r.cachees.join(' ; ') || '(aucune)'), '');
    l.push('Textes modifiés :');
    var cles = Object.keys(e.textes);
    if (!cles.length) l.push('(aucun)');
    cles.forEach(function (k) { l.push('- ' + (ETIQUETTES[k] || k) + ' : ' + (e.textes[k] || '(vidé)')); });
    Object.keys(e.listes).forEach(function (k) {
      l.push('', (TITRES_LISTES[k] || k) + ' (liste modifiée) :');
      var n = 0;
      e.listes[k].forEach(function (it) {
        var champs = Object.keys(it).map(function (c) { return it[c]; }).filter(Boolean);
        if (champs.length) l.push((++n) + '. ' + champs.join(' | '));
      });
      if (!n) l.push('(aucune)');
    });
    var phs = Object.keys(e.photos).filter(function (k) { return !/^import:/.test(e.photos[k]); });
    if (phs.length) l.push('', 'Photos choisies :', phs.map(function (k) { return '- ' + k + ' : ' + e.photos[k]; }).join('\n'));
    l.push('', 'Photos importées : ' + imports(e), 'Formule : ' + r.f.offre.nom + ', ' + C.euros(r.f.offre.prix), 'Acompte : ' + C.euros(r.f.offre.acompte),
      '', '--- CONFIGURATION ---', JSON.stringify(sansImports(e), null, 1), '--- FIN ---');
    return l.join('\n');
  };

  /* ---------- Le dialogue ---------- */

  function numero(s) { return /^(0|\+?262)\d{9}$/.test(s.replace(/[\s.\-]/g, '')); }
  function etat(html, souci) {
    $('etat-envoi').setAttribute('role', souci ? 'alert' : 'status');
    $('etat-envoi').innerHTML = html;
    $('etat-envoi').classList.toggle('souci', !!souci);
  }
  function succes() { etat(esc(TXT_OK) + '<br>' + LIENS); }

  // L'éditeur derrière le dialogue ne reçoit ni focus ni clic.
  function derriere(inerte) {
    Array.prototype.forEach.call(document.querySelectorAll('header.haut,main,#onglets,#avis-stockage'), function (x) { x.inert = inerte; });
  }

  function ouvrir() {
    var e = C.etat();
    if (!e) return;
    var r = resume(e);
    retour = document.activeElement;
    $('recap-liste').innerHTML = [['Métier', r.metier], ['Nom', r.nom || '(sans nom)'], ['Modèle', r.modele],
      ['Formule', r.f.offre.nom + ' · ' + C.euros(r.f.offre.prix)], ['Acompte', C.euros(r.f.offre.acompte)],
      ['Pages', r.pages.length + ' : ' + r.pages.join(', ')]].map(function (x) { return '<li><b>' + x[0] + ' :</b> ' + esc(x[1]) + '</li>'; }).join('');
    $('recap-import').hidden = !imports(e);
    var deja = envoye && envoye === C.messageMail(e);
    $('envoyer').disabled = !!deja;
    if (deja) succes(); else etat('');
    $('telephone').removeAttribute('aria-invalid');
    $('recap').hidden = false;
    derriere(true);
    $('prenom').focus();
  }
  function fermer() {
    if (enCours) return;
    $('recap').hidden = true;
    derriere(false);
    if (retour && retour.focus && document.contains(retour)) retour.focus(); else $('je-veux').focus();
  }

  function piege(ev) {
    if ($('recap').hidden) return;
    if (ev.key === 'Escape') { ev.preventDefault(); return fermer(); }
    if (ev.key !== 'Tab') return;
    var f = Array.prototype.filter.call($('recap').querySelectorAll('input,textarea,button,a[href]'), function (x) {
      return x.id !== 'piege' && !x.disabled && x.offsetParent !== null;
    });
    var premier = f[0], dernier = f[f.length - 1], actif = document.activeElement;
    if (!$('recap').contains(actif) || (ev.shiftKey && actif === premier) || (!ev.shiftKey && actif === dernier)) {
      ev.preventDefault();
      (ev.shiftKey ? dernier : premier).focus();
    }
  }

  function envoyer(ev) {
    ev.preventDefault();
    var e = C.etat();
    if (enCours || $('envoyer').disabled || !e) return;
    var tel = $('telephone'), saisi = tel.value.trim(), prenom = $('prenom').value.trim();
    if (!saisi || !numero(saisi)) {
      etat(esc(saisi ? TXT_INCOMPLET : TXT_ABSENT), true);
      tel.setAttribute('aria-invalid', 'true');
      return tel.focus();
    }
    tel.removeAttribute('aria-invalid');
    var r = resume(e), mot = $('message').value.trim();
    var corps = C.messageMail(e), message = (mot ? 'Message : ' + mot + '\n\n' : '') + corps;
    var champs = {
      access_key: ENVOI.cle,
      from_name: 'Créez votre site',
      subject: 'Site composé : ' + (r.nom || 'sans nom (' + r.metier + ')') + ', offre ' + r.f.offre.nom,
      name: prenom || 'Non indiqué',
      phone: saisi,
      message: message
    };
    var envoi = new FormData();
    Object.keys(champs).forEach(function (k) { envoi.append(k, champs[k]); });
    if ($('piege').checked) envoi.append('botcheck', 'on');
    etat('Envoi en cours…');
    $('envoyer').disabled = enCours = true;
    var parti = false;
    fetch(ENVOI.url, { method: 'POST', headers: { Accept: 'application/json' }, body: envoi,
      signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined })
      .then(function (rep) { return rep.ok ? rep.json() : null; })
      .then(function (j) { parti = !!j && j.success === true; }, function () { /* réseau coupé */ })
      .then(function () {
        enCours = false;
        if (parti) {
          envoye = corps;
          succes();
          $('recap-fermer').focus();
        } else {
          etat(esc(TXT_ECHEC) + '<br>' + LIENS, true);
          $('envoyer').disabled = false;
          $('envoyer').focus();
        }
      });
  }

  /* ---------- La reprise : creer/?charger ---------- */

  function reprise() {
    $('charger-zone').hidden = false;
    $('charger-ok').addEventListener('click', function () {
      // Collé depuis un mail : espaces insécables, tirets typographiques dans les repères, BOM et CRLF sont tolérés.
      var texte = $('charger-bloc').value.replace(/^\uFEFF|\uFEFF/g, '').replace(/[\u00A0\u202F]/g, ' ').replace(/\r\n?/g, '\n')
        .replace(/^.*(?:CONFIGURATION|FIN).*$/gm, function (l) { return l.replace(/[\u2012\u2013\u2014]/g, '-'); });
      var m = /-+\s*CONFIGURATION\s*-+([\s\S]*?)-+\s*FIN\s*-+/.exec(texte), brut = null;
      try { brut = JSON.parse(m && m[1]); } catch (err) { /* bloc illisible */ }
      var msg = $('charger-message');
      msg.textContent = '';
      if (!brut || !C.normaliser(brut)) { msg.textContent = TXT_BLOC; return; }
      C.charger(brut).then(function (ok) {
        if (ok) $('charger-zone').hidden = true; else msg.textContent = TXT_BLOC;
      });
    });
  }

  $('je-veux').addEventListener('click', ouvrir);
  $('recap-fermer').addEventListener('click', fermer);
  document.addEventListener('keydown', piege);
  $('recap-form').addEventListener('submit', envoyer);
  if (/^\?(.*&)?charger(=|&|$)/.test(location.search)) reprise();
})();
