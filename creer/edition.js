/* Injecté dans l'aperçu : modification sur place (textes, listes, photos, sections) et navigation entre les pages.
   Tout passe par postMessage vers l'éditeur, qui redessine l'aperçu. Hors du mode modification, seule la navigation marche. */
(function () {
  'use strict';

  var surBarre = 0, actif = false, limites = {}, pageCourante = '', courant = null, barreItem = null, barreSection = null;
  var STYLE = '[data-edit],[data-champ]{cursor:text}' +
    '[data-edit]:empty::before,[data-champ]:empty::before{content:"Écrire ici…";font-style:italic;opacity:.65}' +
    '[data-edit]:hover,[data-champ]:hover{outline:2px dashed #7a3a8a;outline-offset:2px}' +
    '[data-edit]:focus,[data-champ]:focus,img[data-photo]:focus,[data-liste]:focus{outline:3px solid #0b57d0;outline-offset:2px}' +
    'img[data-photo]{cursor:pointer}img[data-photo]:hover{outline:3px solid #7a3a8a;outline-offset:-3px}' +
    '[data-item],[data-section],[data-liste]{position:relative}.vide{cursor:pointer}' +
    '.kp-barre{position:absolute;z-index:2147483000;display:flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:10px;background:#3d0b37;box-shadow:0 4px 14px rgba(0,0,0,.35);font:600 15px/1 system-ui,sans-serif}' +
    '.kp-barre-item{top:-4px;right:0;transform:translateY(-100%)}.kp-barre-section{bottom:6px;right:6px}' +
    '.kp-barre button{all:unset;box-sizing:border-box;min-width:44px;min-height:44px;padding:0 12px;display:inline-flex;align-items:center;justify-content:center;' +
    'border-radius:8px;background:#f3f9d2;color:#3d0b37;font:600 15px/1 system-ui,sans-serif;cursor:pointer}' +
    '.kp-barre button:focus-visible{outline:3px solid #0b57d0;outline-offset:1px}.kp-barre button[disabled]{opacity:.4;cursor:default}.kp-barre button[hidden]{display:none}';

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
  function envoyer(m) { parent.postMessage(m, '*'); }
  function texteDe(el) { return el.textContent.replace(/\s*[\r\n]+\s*/g, ' '); }

  /* ---------- Mode modification ---------- */

  function activer(l, page) {
    limites = l || {}; pageCourante = page || '';
    if (actif) return;
    actif = true;
    var s = document.createElement('style');
    s.id = 'kp-edition'; s.textContent = STYLE;
    document.head.appendChild(s);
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
  }

  function desactiver() {
    if (!actif) return;
    actif = false; courant = null;
    cacherBarres();
    var s = document.getElementById('kp-edition');
    if (s) s.remove();
    tous('[data-kp]').forEach(function (el) {
      ['tabindex', 'title', 'role', 'aria-label', 'contenteditable', 'data-kp'].forEach(function (a) { el.removeAttribute(a); });
    });
    document.documentElement.removeAttribute('data-edit-actif');
  }

  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== parent || !m || m.type !== 'edition') return;
    if (m.actif) activer(m.limites, m.page); else desactiver();
  });

  /* ---------- Texte sur place ---------- */

  function commencer(el) {
    if (courant === el) return;
    if (courant) terminer(true);
    courant = el;
    el.setAttribute('data-avant', el.textContent);
    el.setAttribute('contenteditable', 'plaintext-only');
    if (el.contentEditable !== 'plaintext-only') {
      // Navigateur sans « plaintext-only » : on accepte le texte riche, mais on ne garde que le texte.
      el.setAttribute('contenteditable', 'true');
    }
    el.focus();
    var r = document.createRange(), sel = getSelection();
    r.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(r);
  }

  function terminer(valider) {
    var el = courant;
    if (!el) return;
    courant = null;
    var avant = el.getAttribute('data-avant') || '', valeur = texteDe(el).trim();
    el.removeAttribute('contenteditable'); el.removeAttribute('data-avant');
    if (!valider) { el.textContent = avant; return; }
    if (valeur === avant) { el.textContent = avant; return; }
    var champ = el.getAttribute('data-champ');
    if (champ) {
      var item = el.closest('[data-item]'), liste = el.closest('[data-liste]');
      if (item && liste) envoyer({ type: 'liste', cle: liste.getAttribute('data-liste'), action: 'modifier',
        index: Number(item.getAttribute('data-item')), champ: champ, valeur: valeur });
    } else {
      envoyer({ type: 'texte', cle: el.getAttribute('data-edit'), valeur: valeur });
    }
  }

  function couper(el) {
    var max = limiteDe(el), t = texteDe(el);
    if (t.length <= max && t === el.textContent) return;
    el.textContent = t.slice(0, max);
    var r = document.createRange(), sel = getSelection();
    r.selectNodeContents(el); r.collapse(false); sel.removeAllRanges(); sel.addRange(r);
  }

  /* ---------- Barres d'éléments et de sections ---------- */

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

  function cacherBarres() {
    [barreItem, barreSection].forEach(function (b) { if (b && b.parentNode) b.parentNode.removeChild(b); });
  }

  function montrerItem(item) {
    var liste = item.closest ? item.closest('[data-liste]') : null;
    if (!liste) return;
    var vide = item === liste, items = liste.querySelectorAll('[data-item]');
    if (!barreItem) barreItem = faireBarre('kp-barre-item', 'Cet élément', [['ajouter', 'Ajouter', 'Ajouter un élément après celui-ci'],
      ['supprimer', 'Supprimer', 'Supprimer cet élément'], ['monter', 'Haut', 'Monter cet élément'], ['descendre', 'Bas', 'Descendre cet élément']]);
    if (barreItem.parentNode !== item) item.appendChild(barreItem);
    var i = vide ? -1 : Number(item.getAttribute('data-item'));
    barreItem.querySelector('[data-act="supprimer"]').hidden = vide;
    barreItem.querySelector('[data-act="monter"]').hidden = vide;
    barreItem.querySelector('[data-act="descendre"]').hidden = vide;
    barreItem.querySelector('[data-act="monter"]').disabled = i <= 0;
    barreItem.querySelector('[data-act="descendre"]').disabled = i >= items.length - 1;
  }

  function montrerSection(sec) {
    if (!barreSection) barreSection = faireBarre('kp-barre-section', 'Cette section', [['cacher', 'Cacher', 'Cacher cette section'],
      ['monter', 'Haut', 'Monter cette section'], ['descendre', 'Bas', 'Descendre cette section']]);
    if (barreSection.parentNode !== sec) sec.appendChild(barreSection);
  }

  function montrerPour(cible) {
    var item = cible.closest('[data-item]') || (cible.matches && cible.matches('[data-liste]') && !cible.querySelector('[data-item]') ? cible : null);
    if (!item) { var l = cible.closest('[data-liste]'); if (l && !l.querySelector('[data-item]')) item = l; }
    var sec = cible.closest('[data-section]');
    if (item) montrerItem(item); else if (barreItem && barreItem.parentNode) barreItem.parentNode.removeChild(barreItem);
    if (sec) montrerSection(sec);
  }

  function actionBarre(bouton) {
    var act = bouton.getAttribute('data-act'), barre = bouton.closest('.kp-barre');
    if (barre === barreSection) {
      var sec = barre.parentNode, bloc = sec.closest('[data-page]');
      envoyer({ type: 'section', page: bloc ? bloc.getAttribute('data-page') : pageCourante, id: sec.getAttribute('data-section'), action: act });
    } else {
      var item = barre.parentNode, liste = item.closest('[data-liste]');
      envoyer({ type: 'liste', cle: liste.getAttribute('data-liste'), action: act,
        index: item === liste ? -1 : Number(item.getAttribute('data-item')) });
    }
  }

  /* ---------- Événements ---------- */

  // Capture : en mode modification, nos clics passent avant ceux de demo-base.js (appels, WhatsApp, menu).
  document.addEventListener('click', function (ev) {
    if (!actif || !ev.target.closest) return;
    var t = ev.target, bouton = t.closest('.kp-barre button');
    if (bouton) { ev.preventDefault(); ev.stopImmediatePropagation(); if (!bouton.disabled) actionBarre(bouton); return; }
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
    if (courant && t === courant) {
      if (ev.key === 'Enter') { ev.preventDefault(); terminer(true); t.blur(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); terminer(false); t.blur(); }
      return;
    }
    if (ev.key === 'Escape') { cacherBarres(); return; }
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    if (t.matches && t.matches('[data-edit],[data-champ]') && ev.key === 'Enter') { ev.preventDefault(); commencer(t); }
    else if (t.matches && t.matches('img[data-photo]')) { ev.preventDefault(); envoyer({ type: 'photo', emplacement: t.getAttribute('data-photo') }); }
    else if (t.matches && t.matches('[data-liste][tabindex]')) { ev.preventDefault(); envoyer({ type: 'liste', cle: t.getAttribute('data-liste'), action: 'ajouter', index: -1 }); }
  }, true);

  document.addEventListener('input', function (ev) { if (actif && ev.target === courant) couper(courant); });

  document.addEventListener('focusin', function (ev) {
    if (actif && ev.target.closest && !ev.target.closest('.kp-barre')) montrerPour(ev.target);
  });
  document.addEventListener('focusout', function (ev) {
    if (!actif) return;
    if (ev.target === courant) terminer(true);
    var vers = ev.relatedTarget;
    if (!vers || !vers.closest || !vers.closest('[data-item],[data-liste],[data-section]')) {
      // Le focus quitte l'élément : on cache les barres (sauf si la souris est dessus).
      // Sauf si la souris ou un doigt vient d'appuyer sur une barre (Safari ne donne pas le focus aux boutons).
      if (!document.querySelector('.kp-barre:hover') && Date.now() - surBarre > 700) cacherBarres();
    }
  });
  document.addEventListener('pointerdown', function (ev) { if (ev.target.closest && ev.target.closest('.kp-barre')) surBarre = Date.now(); }, true);
  document.addEventListener('pointerover', function (ev) {
    if (actif && ev.pointerType === 'mouse' && ev.target.closest && !ev.target.closest('.kp-barre')) montrerPour(ev.target);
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
