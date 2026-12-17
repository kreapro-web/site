/* Comportements communs des démos du portfolio KréaPro : rien n'est jamais envoyé ni appelé. */
(() => {
  const ENVOI = "Démo : rien n'est envoyé. Sur votre site, cette demande arrive directement dans votre boîte mail.";
  const APPEL = "Démo : sur votre site, ce bouton lance l'appel directement.";
  const WHATSAPP = "Démo : sur votre site, ce bouton ouvre une conversation WhatsApp avec vous.";
  let minuteur;

  const noteDans = (form, texte) => {
    let n = form.querySelector('.demo-note');
    if (!n) {
      n = document.createElement('p');
      n.className = 'demo-note';
      n.setAttribute('role', 'status');
      form.append(n);
    }
    n.textContent = texte;
    n.hidden = false;
    n.scrollIntoView({ block: 'nearest' });
  };

  const toast = texte => {
    let n = document.querySelector('.demo-toast');
    if (!n) {
      n = document.createElement('p');
      n.className = 'demo-note demo-toast';
      n.setAttribute('role', 'status');
      document.body.append(n);
    }
    n.textContent = texte;
    n.hidden = false;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { n.hidden = true; }, 4500);
  };

  document.addEventListener('submit', e => {
    e.preventDefault();
    noteDans(e.target, ENVOI);
  });

  document.addEventListener('click', e => {
    const wa = e.target.closest('[data-demo-whatsapp]');
    if (wa) {
      e.preventDefault();
      toast(WHATSAPP);
      return;
    }
    const appel = e.target.closest('[data-demo-call]');
    if (appel) {
      e.preventDefault();
      toast(APPEL);
      return;
    }
    const menu = e.target.closest('[data-menu]');
    if (menu) {
      const ouvert = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(ouvert));
      document.getElementById(menu.getAttribute('aria-controls'))?.toggleAttribute('data-ouvert', ouvert);
      return;
    }
    const lien = e.target.closest('[data-ouvert] a');
    if (lien) {
      const nav = lien.closest('[data-ouvert]');
      nav.removeAttribute('data-ouvert');
      document.querySelector(`[aria-controls="${nav.id}"]`)?.setAttribute('aria-expanded', 'false');
    }
  });

  for (const img of document.querySelectorAll('.ph img')) {
    const cacher = () => { img.hidden = true; };
    img.addEventListener('error', cacher);
    if (img.complete && img.naturalWidth === 0) {
      // Déjà en erreur, ou pas encore chargée (lazy) : on vérifie avec un essai.
      const essai = new Image();
      essai.onerror = cacher;
      essai.src = img.currentSrc || img.src;
    }
  }
})();
