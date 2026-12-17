/* Ébauche (tâche 3) : la modification sur place arrive à la tâche 4, qui remplace ce fichier.
   Pour l'instant : mode modification reçu de l'éditeur, et navigation entre les pages. */
(function () {
  'use strict';
  var actif = false;
  window.addEventListener('message', function (ev) {
    if (ev.data && ev.data.type === 'edition') actif = !!ev.data.actif;
  });
  document.addEventListener('click', function (ev) {
    var lien = ev.target.closest('[data-page-lien]');
    if (!lien) return;
    ev.preventDefault();
    parent.postMessage({ type: 'page', page: lien.getAttribute('data-page-lien') }, '*');
  });
  document.documentElement.dataset.edition = 'pret';
})();
