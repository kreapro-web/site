/* Injecté dans l'aperçu : modification sur place (textes, listes, photos, sections) et navigation entre les pages.
   Tout passe par postMessage vers l'éditeur, qui redessine l'aperçu. Hors du mode modification, seule la navigation marche.
   Les barres d'outils vivent dans une couche fixe du document : on ne touche ni à la position des éléments du modèle,
   ni à leur débordement. */
(function () {
  'use strict';

  var dernierTab = 0, surBarre = 0, actif = false, limites = {}, pageCourante = '', courant = null;
  var couche = null, barreItem = null, barreSection = null, ancreItem = null, ancreSection = null;
  var STYLE = '[data-edit],[data-champ]{cursor:text}' +
    '[data-edit]:empty::before,[data-champ]:empty::before{content:"Écrire ici…";font-style:italic;opacity:.65}' +
    '[data-edit]:hover,[data-champ]:hover{outline:2px dashed #7a3a8a;outline-offset:2px}' +
    '[data-edit]:focus,[data-champ]:focus,img[data-photo]:focus,[data-liste]:focus{outline:3px solid #0b57d0;outline-offset:2px}' +
    'img[data-photo]{cursor:pointer}img[data-photo]:hover{outline:3px solid #7a3a8a;outline-offset:-3px}.vide{cursor:pointer}' +
    '#kp-couche{position:fixed;inset:0;z-index:2147483000;pointer-events:none}' +
    '.kp-barre{position:absolute;pointer-events:auto;display:flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:10px;background:#3d0b37;box-shadow:0 4px 14px rgba(0,0,0,.35);font:600 15px/1 system-ui,sans-serif}' +
    '.kp-barre button{all:unset;box-sizing:border-box;min-width:44px;min-height:44px;padding:0 12px;display:inline-flex;align-items:center;justify-content:center;' +
    'border-radius:8px;background:#f3f9d2;color:#3d0b37;font:600 15px/1 system-ui,sans-serif;cursor:pointer}' +
    '.kp-barre button:focus-visible{outline:3px solid #0b57d0;outline-offset:1px}.kp-barre button[disabled]{opacity:.4;cursor:default}.kp-barre button[hidden]{display:none}';
  var TABULABLE = '[tabindex="0"],a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled])';

  // Les limites viennent de l'éditeur (LIMITES) ; ce tableau dit laquelle s'applique à quel champ.
  var PAR_CHAMP = { nom: 'element', question: 'element', titre: 'element', jours: 'element', heures: 'element', description: 'description',
    reponse: 'paragraphe', texte: 'paragraphe', prix: 'prix', date: 'prix' };
  function limiteDe(el) {
    var champ = el.getAttribute('data-champ'), cle = el.getAttribute('data-edit');
    var k = champ ? PAR_CHAMP[champ] || 'element' : cle === 'nom' ? 'nom' : cle === 'telephone' ? 'telephone' :
      /\.accroche$/.test(cle) ? 'accroche' : cle === 'accueil.intro' ? 'intro' : 'paragraphe';
    return limites[k] || 600;
  }

  function tous(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  // `focus` : clé de l'élément à retrouver après le redessin (seulement quand l'action vient du clavier).
  function envoyer(m, focus) { if (focus) m.focus = focus; parent.postMessage(m, '*'); }
  function texteDe(el) { return el.textContent.replace(/\s*[\r\n]+\s*/g, ' '); }

  /* ---------- Focus retrouvé après chaque redessin ---------- */

  function indexDe(item) { return Number(item.getAttribute('data-item')); }
  function listeDe(item) { return item.closest('[data-liste]'); }

  function cleDe(el) {
    if (!el || !el.closest) return '';
    var champ = el.closest('[data-champ]'), edit = el.closest('[data-edit]'), item = el.closest('[data-item]');
    if (champ && item) return 'f:' + listeDe(item).getAttribute('data-liste') + ':' + indexDe(item) + ':' + champ.getAttribute('data-champ');
    if (edit) return 't:' + edit.getAttribute('data-edit');
    if (el.closest('img[data-photo]')) return 'p:' + el.closest('img[data-photo]').getAttribute('data-photo');
    return '';
  }

  function retrouver(cle) {
    var p = String(cle).split(':'), el = null, item;
    function parIndex(l, i) { return document.querySelector('[data-liste="' + l + '"] [data-item="' + i + '"]'); }
    if (p[0] === 't') el = document.querySelector('[data-edit="' + p[1] + '"]');
    else if (p[0] === 'p') el = document.querySelector('img[data-photo="' + p[1] + '"]');
    else if (p[0] === 'f') el = document.querySelector('[data-liste="' + p[1] + '"] [data-item="' + p[2] + '"] [data-champ="' + p[3] + '"]');
    else if (p[0] === 'l') el = document.querySelector('[data-liste="' + p[1] + '"]');
    else if (p[0] === 'n') {
      var items = document.querySelectorAll('[data-liste="' + p[1] + '"] [data-item]');
      item = parIndex(p[1], p[2]) || items[items.length - 1];
      el = item ? item.querySelector('[data-champ]') : document.querySelector('[data-liste="' + p[1] + '"]');
    } else if (p[0] === 'b') {
      item = parIndex(p[1], p[2]);
      if (item) { montrerItem(item); el = barreItem.querySelector('[data-act="' + p[3] + '"]'); if (el.disabled) el = barreItem.querySelector('button:not([disabled]):not([hidden])'); }
    } else if (p[0] === 's') {
      var sec = document.querySelector('[data-section="' + p[1] + '"]');
      if (sec) { montrerSection(sec); el = barreSection.querySelector('[data-act="' + p[2] + '"]'); if (el.disabled) el = barreSection.querySelector('button:not([disabled])'); }
    }
    if (el && el.focus) el.focus();
  }

  /* ---------- Mode modification ---------- */

  function activer(l, page, focus) {
    limites = l || {}; pageCourante = page || '';
    if (actif) return;
    actif = true;
    var s = document.createElement('style');
    s.id = 'kp-edition'; s.textContent = STYLE;
    document.head.appendChild(s);
    couche = document.createElement('div');
    couche.id = 'kp-couche';
    document.body.appendChild(couche);
    tous('[data-edit],[data-champ]').forEach(function (el) {
      el.setAttribute('tabindex', '0'); el.setAttribute('data-kp', '');
      el.setAttribute('title', 'Cliquez pour modifier');
    });
    tous('img[data-photo]').forEach(function (img) {
      img.setAttribute('tabindex', '0'); img.setAttribute('role', 'button'); img.setAttribute('data-kp', '');
      img.setAttribute('aria-label', 'Changer la photo'); img.setAttribute('title', 'Cliquez pour changer la photo');
    });
    tous('[data-liste]').forEach(function (l2) {
      if (l2.querySelector('[data-item]')) return;
      l2.setAttribute('tabindex', '0'); l2.setAttribute('data-kp', ''); l2.setAttribute('aria-label', 'Ajouter un élément');
    });
    document.documentElement.dataset.editActif = 'oui';
    // La souris était déjà là quand l'aperçu a été redessiné : aucun survol ne sera signalé, on le lit.
    var sur = document.querySelectorAll(':hover');
    if (sur.length && sur[sur.length - 1].closest) montrerPour(sur[sur.length - 1]);
    if (focus) retrouver(focus);
  }

  function desactiver() {
    if (!actif) return;
    actif = false; courant = null;
    if (couche) couche.remove();
    couche = barreItem = barreSection = ancreItem = ancreSection = null;
    var s = document.getElementById('kp-edition');
    if (s) s.remove();
    tous('[data-kp]').forEach(function (el) {
      ['tabindex', 'title', 'role', 'aria-label', 'contenteditable', 'data-kp'].forEach(function (a) { el.removeAttribute(a); });
    });
    delete document.documentElement.dataset.editActif;
  }

  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== parent || !m || m.type !== 'edition') return;
    if (m.actif) activer(m.limites, m.page, m.focus); else desactiver();
  });

  /* ---------- Texte sur place ---------- */

  function commencer(el) {
    if (courant === el) return;
    if (courant) terminer(true);
    courant = el;
    el.setAttribute('data-avant', el.textContent);
    el.setAttribute('contenteditable', 'plaintext-only');
    if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
    el.focus();
    var r = document.createRange(), sel = getSelection();
    r.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(r);
  }

  function terminer(valider, clavier, versCle) {
    var el = courant;
    if (!el) return;
    courant = null;
    var avant = el.getAttribute('data-avant') || '', valeur = texteDe(el).trim();
    el.removeAttribute('contenteditable'); el.removeAttribute('data-avant');
    if (!valider || valeur === avant) { el.textContent = avant; return; }
    var champ = el.getAttribute('data-champ'), focus = clavier ? versCle || cleDe(el) : '';
    if (champ) {
      var item = el.closest('[data-item]'), liste = el.closest('[data-liste]');
      if (item && liste) envoyer({ type: 'liste', cle: liste.getAttribute('data-liste'), action: 'modifier',
        index: indexDe(item), champ: champ, valeur: valeur }, focus);
    } else {
      envoyer({ type: 'texte', cle: el.getAttribute('data-edit'), valeur: valeur }, focus);
    }
  }

  function couper(el) {
    var max = limiteDe(el), t = texteDe(el);
    if (t.length <= max && t === el.textContent) return;
    el.textContent = t.slice(0, max);
    var r = document.createRange(), sel = getSelection();
    r.selectNodeContents(el); r.collapse(false); sel.removeAllRanges(); sel.addRange(r);
  }

  // Collage : toujours du texte brut, sur une seule ligne, coupé à la limite.
  document.addEventListener('paste', function (ev) {
    if (!actif || ev.target !== courant) return;
    ev.preventDefault();
    var brut = (ev.clipboardData && ev.clipboardData.getData('text/plain')) || '';
    var t = brut.replace(/\s*[\r\n]+\s*/g, ' ');
    if (!document.execCommand('insertText', false, t)) courant.textContent += t;
    couper(courant);
  }, true);

  /* ---------- Barres d'éléments et de sections (couche fixe) ---------- */

  function faireBarre(classe, nom, boutons) {
    var d = document.createElement('div');
    d.className = 'kp-barre ' + classe;
    d.setAttribute('role', 'toolbar'); d.setAttribute('aria-label', nom);
    boutons.forEach(function (b) {
      var x = document.createElement('button');
      x.type = 'button'; x.setAttribute('data-act', b[0]); x.textContent = b[1]; x.setAttribute('aria-label', b[2]);
      d.appendChild(x);
    });
    return d;
  }

  function enlever(b) { if (b && b.parentNode) b.parentNode.removeChild(b); }
  function cacherBarres() { enlever(barreItem); enlever(barreSection); ancreItem = ancreSection = null; }

  // Place chaque barre contre son élément, dans la fenêtre (jamais rognée par le modèle).
  function placer() {
    var W = window.innerWidth, H = window.innerHeight;
    [[barreItem, ancreItem, true], [barreSection, ancreSection, false]].forEach(function (x) {
      var b = x[0], a = x[1];
      if (!b || !a || !b.parentNode) return;
      var r = a.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight;
      var gauche = r.right - w - (x[2] ? 0 : 6), haut = x[2] ? r.top - h + 2 : Math.min(r.bottom - h - 6, H - h - 6);
      if (x[2] && haut < 0) haut = r.top + 4;
      b.style.left = Math.max(4, Math.min(gauche, W - w - 4)) + 'px';
      b.style.top = Math.max(0, Math.min(haut, H - h)) + 'px';
      b.style.visibility = r.bottom < 0 || r.top > H ? 'hidden' : '';
    });
  }
  window.addEventListener('scroll', placer, true);
  window.addEventListener('resize', placer);

  function montrerItem(item) {
    var liste = listeDe(item) || item, vide = item === liste;
    if (!barreItem) barreItem = faireBarre('kp-barre-item', 'Cet élément', [['ajouter', 'Ajouter', 'Ajouter un élément après celui-ci'],
      ['supprimer', 'Supprimer', 'Supprimer cet élément'], ['monter', 'Haut', 'Monter cet élément'], ['descendre', 'Bas', 'Descendre cet élément']]);
    ancreItem = item;
    if (barreItem.parentNode !== couche) couche.appendChild(barreItem);
    var i = vide ? -1 : indexDe(item), n = liste.querySelectorAll('[data-item]').length;
    ['supprimer', 'monter', 'descendre'].forEach(function (a) { barreItem.querySelector('[data-act="' + a + '"]').hidden = vide; });
    barreItem.querySelector('[data-act="monter"]').disabled = i <= 0;
    barreItem.querySelector('[data-act="descendre"]').disabled = i >= n - 1;
    placer();
  }

  function montrerSection(sec) {
    if (!barreSection) barreSection = faireBarre('kp-barre-section', 'Cette section', [['cacher', 'Cacher', 'Cacher cette section'],
      ['monter', 'Haut', 'Monter cette section'], ['descendre', 'Bas', 'Descendre cette section']]);
    ancreSection = sec;
    if (barreSection.parentNode !== couche) couche.appendChild(barreSection);
    placer();
  }

  function montrerPour(cible) {
    var item = cible.closest('[data-item]');
    if (!item) { var l = cible.closest('[data-liste]'); if (l && !l.querySelector('[data-item]')) item = l; }
    var sec = cible.closest('[data-section]');
    if (item) montrerItem(item); else { enlever(barreItem); ancreItem = null; }
    if (sec) montrerSection(sec); else { enlever(barreSection); ancreSection = null; }
  }

  function actionBarre(bouton, clavier) {
    var act = bouton.getAttribute('data-act'), barre = bouton.closest('.kp-barre');
    if (barre === barreSection) {
      var sec = ancreSection, bloc = sec.closest('[data-page]');
      envoyer({ type: 'section', page: bloc ? bloc.getAttribute('data-page') : pageCourante, id: sec.getAttribute('data-section'), action: act },
        clavier && act !== 'cacher' ? 's:' + sec.getAttribute('data-section') + ':' + act : '');
    } else {
      var item = ancreItem, liste = listeDe(item) || item, nom = liste.getAttribute('data-liste');
      var i = item === liste ? -1 : indexDe(item), focus = '';
      if (clavier) focus = act === 'ajouter' ? 'n:' + nom + ':' + (i + 1) : act === 'supprimer' ? 'n:' + nom + ':' + i
        : act === 'monter' ? 'b:' + nom + ':' + (i - 1) + ':monter' : 'b:' + nom + ':' + (i + 1) + ':descendre';
      envoyer({ type: 'liste', cle: nom, action: act, index: i }, focus);
    }
  }

  /* ---------- Clavier : la barre se joint à l'ordre de tabulation de son élément ---------- */

  function visibles(racine) {
    return Array.prototype.filter.call(racine.querySelectorAll(TABULABLE), function (e) { return !e.hidden && !e.closest('#kp-couche[hidden]'); });
  }
  function boutons(barre) { return visibles(barre); }
  // Les éléments tabulables d'une ancre, elle-même comprise (une liste vide est focalisable).
  function dans(ancre) { var v = visibles(ancre); return ancre.matches(TABULABLE) ? [ancre].concat(v) : v; }
  function apres(ancre) {
    var tout = visibles(document.body).filter(function (e) { return !couche.contains(e); });
    var dedans = dans(ancre);
    var dernier = dedans[dedans.length - 1], i = tout.indexOf(dernier);
    return tout[i + 1] || null;
  }
  function toucheTab(ev) {
    var t = ev.target, barre = t.closest && t.closest('.kp-barre');
    if (barre) {
      var b = boutons(barre), ancre = barre === barreItem ? ancreItem : ancreSection;
      if (!ancre) return;
      if (!ev.shiftKey && t === b[b.length - 1]) {
        var suite = apres(ancre);
        // Après la barre de l'élément : la barre de la section si l'élément est son dernier champ.
        if (barre === barreItem && ancreSection && barreSection.parentNode && (!suite || !ancreSection.contains(suite))) suite = boutons(barreSection)[0];
        if (suite) { ev.preventDefault(); suite.focus(); }
      } else if (ev.shiftKey && t === b[0]) {
        var d = dans(ancre); if (d.length) { ev.preventDefault(); d[d.length - 1].focus(); }
      }
      return;
    }
    if (ev.shiftKey) return;
    var cibles = [[ancreItem, barreItem], [ancreSection, barreSection]];
    for (var k = 0; k < 2; k++) {
      var a = cibles[k][0], br = cibles[k][1];
      if (!a || !br || !br.parentNode || !a.contains(t)) continue;
      var f = dans(a);
      if (t === f[f.length - 1]) { ev.preventDefault(); boutons(br)[0].focus(); return; }
    }
  }

  /* ---------- Événements ---------- */

  // Capture : en mode modification, nos clics passent avant ceux de demo-base.js (appels, WhatsApp, menu).
  document.addEventListener('click', function (ev) {
    if (!actif || !ev.target.closest) return;
    var t = ev.target, bouton = t.closest('.kp-barre button');
    if (bouton) { ev.preventDefault(); ev.stopImmediatePropagation(); if (!bouton.disabled) actionBarre(bouton, ev.detail === 0); return; }
    var edit = t.closest('[data-edit],[data-champ]'), img = t.closest('img[data-photo]');
    if (edit) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      if (courant !== edit) commencer(edit);
    } else if (img) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      envoyer({ type: 'photo', emplacement: img.getAttribute('data-photo') });
    }
    if (courant && courant !== edit) terminer(true);
    if (t.closest('[data-item],[data-liste],[data-section]')) montrerPour(t); else cacherBarres();
  }, true);

  document.addEventListener('keydown', function (ev) {
    if (!actif) return;
    var t = ev.target;
    if (ev.key === 'Tab') dernierTab = Date.now();
    if (courant && t === courant) {
      if (ev.key === 'Enter') { ev.preventDefault(); terminer(true, true); }
      else if (ev.key === 'Escape') { ev.preventDefault(); terminer(false); }
      return;
    }
    if (ev.key === 'Tab') { dernierTab = Date.now(); toucheTab(ev); return; }
    if (ev.key === 'Escape') { cacherBarres(); return; }
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    if (t.matches && t.matches('[data-edit],[data-champ]') && ev.key === 'Enter') { ev.preventDefault(); commencer(t); }
    else if (t.matches && t.matches('img[data-photo]')) { ev.preventDefault(); envoyer({ type: 'photo', emplacement: t.getAttribute('data-photo') }, cleDe(t)); }
    else if (t.matches && t.matches('[data-liste][tabindex]')) {
      ev.preventDefault();
      envoyer({ type: 'liste', cle: t.getAttribute('data-liste'), action: 'ajouter', index: -1 }, 'n:' + t.getAttribute('data-liste') + ':0');
    }
  }, true);

  document.addEventListener('input', function (ev) { if (actif && ev.target === courant) couper(courant); });

  document.addEventListener('focusin', function (ev) {
    if (actif && ev.target.closest && !ev.target.closest('.kp-barre')) montrerPour(ev.target);
  });
  document.addEventListener('focusout', function (ev) {
    if (!actif) return;
    // Validé en sortant du champ avec Tab : le focus doit arriver là où Tab l'envoie (sinon, sur le champ édité).
    if (ev.target === courant) {
      var auClavier = Date.now() - dernierTab < 400;
      terminer(true, auClavier, auClavier && ev.relatedTarget ? cleDe(ev.relatedTarget) : '');
    }
    var vers = ev.relatedTarget;
    if (!vers && !document.hasFocus()) return; // c'est la fenêtre qui perd le focus, pas l'élément
    if (vers && vers.closest && vers.closest('.kp-barre,[data-item],[data-liste],[data-section]')) return;
    // Le focus quitte l'élément : on cache les barres, sauf si la souris ou un doigt vient d'appuyer sur une barre
    // (Safari ne donne pas le focus aux boutons).
    if (!document.querySelector('.kp-barre:hover') && Date.now() - surBarre > 700) cacherBarres();
  });
  document.addEventListener('pointerdown', function (ev) { if (ev.target.closest && ev.target.closest('.kp-barre')) surBarre = Date.now(); }, true);
  document.addEventListener('pointerover', function (ev) {
    // Une barre qui a le focus clavier ne saute pas sous la souris.
    if (actif && ev.pointerType === 'mouse' && ev.target.closest && !ev.target.closest('.kp-barre') && !couche.contains(document.activeElement)) montrerPour(ev.target);
  });

  // Navigation entre les pages (aussi hors du mode modification).
  document.addEventListener('click', function (ev) {
    var lien = ev.target.closest('[data-page-lien]');
    if (!lien) return;
    ev.preventDefault();
    parent.postMessage({ type: 'page', page: lien.getAttribute('data-page-lien') }, '*');
  });

  document.documentElement.dataset.edition = 'pret';
})();
