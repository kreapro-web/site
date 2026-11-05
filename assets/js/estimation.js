// Simulateur de prix — estimation.html.
//
// ─── TOUS LES PRIX SONT DANS CE BLOC ────────────────────────────────────
// Les trois formules et les abonnements reprennent prix.html : à modifier
// aux deux endroits si les tarifs changent. Les options sont des ordres de
// prix : [min, max] en euros TTC (min === max = prix fixe affiché tel quel).
// ─────────────────────────────────────────────────────────────────────────
const KREAPRO_TARIFS = {
  // Ordre croissant obligatoire : le simulateur retient la formule la moins
  // chère qui couvre le nombre de pages et les options choisies.
  formules: [
    { id: "salazie", nom: "Salazie", prix: 790, pagesLabel: "1 page", pagesIncluses: 1, pagesMax: 3, delai: [2, 3], inclus: [] },
    { id: "cilaos", nom: "Cilaos", prix: 1490, pagesLabel: "4 à 6 pages", pagesIncluses: 6, pagesMax: 6, delai: [3, 5], inclus: ["devis", "galerie", "avis"] },
    { id: "mafate", nom: "Mafate", prix: 2690, pagesLabel: "8 à 12 pages", pagesIncluses: 12, pagesMax: Infinity, delai: [6, 8], inclus: ["devis", "galerie", "avis", "rdv", "blog", "suivi", "design", "formation"] },
  ],
  // Prix d'une page au-delà de celles incluses dans la formule.
  pageSupplementaire: 150,
  toujoursInclus: ["Adapté au mobile", "Formulaire de contact", "Bouton WhatsApp", "Google Maps", "SEO local", "Tous les accès remis"],

  pages: [
    { id: "1", label: "1 page", desc: "Tout sur une seule page qui défile", min: 1, max: 1 },
    { id: "2-3", label: "2 à 3 pages", desc: "Accueil, services, contact", min: 2, max: 3 },
    { id: "4-6", label: "4 à 6 pages", desc: "Une page par service", min: 4, max: 6 },
    { id: "7-12", label: "7 à 12 pages", desc: "Services, zones, actualités…", min: 7, max: 12 },
    { id: "12+", label: "Plus de 12 pages", desc: "Grand site, chiffré sur devis", min: 13, max: 16, surDevis: true },
  ],

  // delai = semaines ajoutées au délai de la formule.
  // parPage = prix par page [min, max], avec un plancher.
  options: [
    { id: "devis", label: "Demande de devis en ligne", court: "Formulaire de devis", desc: "Vos clients décrivent leur besoin, vous recevez une demande prête à chiffrer.", prix: [90, 90] },
    { id: "galerie", label: "Galerie photos", court: "Galerie photos", desc: "Vos réalisations, plats, produits ou locaux mis en valeur.", prix: [90, 90] },
    { id: "avis", label: "Avis clients", court: "Avis clients", desc: "Vos meilleurs avis Google affichés pour rassurer.", prix: [60, 60] },
    { id: "menu", label: "Menu, carte ou catalogue", court: "Menu / catalogue", desc: "Vos plats ou produits présentés clairement (sans paiement en ligne).", prix: [150, 250] },
    { id: "rdv", label: "Réservation ou rendez-vous", court: "Réservation en ligne", desc: "Vos clients réservent une table, un créneau ou un séjour, 24 h/24.", prix: [250, 350] },
    { id: "boutique", label: "Vente en ligne", court: "Boutique en ligne", desc: "Paiement par carte et gestion des commandes. Chiffrage précis sur devis.", prix: [900, 1800], surDevis: true, delai: 2 },
    { id: "blog", label: "Actualités / blog", court: "Blog / actualités", desc: "Publiez nouveautés, événements et conseils. Apprécié par Google.", prix: [250, 250] },
    { id: "bilingue", label: "Version anglaise", court: "Version anglaise", desc: "Pour la clientèle touristique ou internationale.", parPage: [50, 70], plancher: 200, delai: 1 },
    { id: "design", label: "Design 100 % sur mesure", court: "Design sur mesure", desc: "Un graphisme unique, pensé autour de votre marque.", prix: [400, 400] },
    { id: "suivi", label: "Statistiques de visites", court: "Suivi des visites et contacts", desc: "Savoir d'où viennent vos visiteurs et combien vous contactent.", prix: [90, 90] },
    { id: "formation", label: "Formation pour modifier le site", court: "Formation", desc: "Une séance pour changer vous-même textes, photos et horaires.", prix: [120, 120] },
  ],

  contenus: {
    logo: [
      { id: "ok", label: "J'ai déjà un logo", desc: "On l'intègre tel quel.", prix: [0, 0] },
      { id: "logo", label: "Créer mon logo", court: "Création du logo", desc: "Un logo pro, décliné pour le web et l'impression.", prix: [250, 400], delai: 1 },
      { id: "identite", label: "Logo + identité visuelle", court: "Logo + identité visuelle", desc: "Logo, couleurs, typographies et cartes de visite.", prix: [450, 750], delai: 2 },
    ],
    textes: [
      { id: "moi", label: "Je fournis mes textes", desc: "On les relit et on les met en forme.", prix: [0, 0] },
      { id: "kreapro", label: "Vous rédigez les textes", court: "Rédaction des textes", desc: "Écrits pour vos clients et pour Google.", parPage: [40, 60], plancher: 80 },
    ],
    photos: [
      { id: "moi", label: "J'ai mes photos", desc: "On les retouche et on les optimise.", prix: [0, 0] },
      { id: "libres", label: "Photos libres de droits", desc: "Choisies pour vous, incluses dans le prix.", prix: [0, 0] },
    ],
  },

  abonnements: [
    { id: "hebergement", nom: "Takamaka", label: "Hébergement & nom de domaine", desc: "Hébergement performant, nom de domaine et renouvellement.", prix: 120, periode: "an" },
    { id: "maintenance", nom: "Langevin", label: "Maintenance technique", desc: "Sécurité, sauvegardes, mises à jour et corrections.", prix: 29, periode: "mois" },
    { id: "seo", nom: "Grand Étang", label: "Accompagnement & SEO", desc: "Optimisation Google, améliorations et suivi des résultats.", prix: 99, periode: "mois" },
  ],

  // Suggestions appliquées quand le visiteur choisit son activité.
  activites: [
    { id: "artisan", label: "Artisan, BTP", desc: "Plombier, électricien, maçon…", pages: "4-6", options: ["devis", "galerie", "avis"] },
    { id: "restauration", label: "Restaurant, traiteur", desc: "Snack, food truck, traiteur…", pages: "2-3", options: ["menu", "galerie", "avis"] },
    { id: "commerce", label: "Commerce, boutique", desc: "Épicerie, magasin, artisanat…", pages: "4-6", options: ["menu", "galerie", "avis"] },
    { id: "beaute", label: "Beauté, bien-être", desc: "Coiffure, esthétique, massage…", pages: "2-3", options: ["rdv", "galerie", "avis"] },
    { id: "hebergement", label: "Hébergement, location", desc: "Gîte, chambre d'hôtes, villa…", pages: "4-6", options: ["rdv", "galerie", "avis", "bilingue"] },
    { id: "liberal", label: "Profession libérale", desc: "Conseil, santé, coaching…", pages: "2-3", options: ["rdv", "avis"] },
    { id: "association", label: "Association, club", desc: "Sport, culture, quartier…", pages: "2-3", options: ["blog", "galerie"] },
    { id: "autre", label: "Autre activité", desc: "On s'adapte à votre métier.", pages: null, options: [] },
  ],

  projets: [
    { id: "creation", label: "Créer mon premier site" },
    { id: "refonte", label: "Refaire mon site actuel" },
  ],

  urlPublique: "https://kreapro.re/estimation.html",
  whatsapp: "262693860802",
};

function initEstimateur() {
  const root = document.querySelector("[data-estimateur]");
  if (!root) return;

  const T = KREAPRO_TARIFS;
  const parId = (liste, id) => liste.find((x) => x.id === id);
  const ecartGrand = 300; // € : en dessous, on suggère la formule supérieure.
  const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const etatInitial = () => ({
    projet: "creation",
    activite: null,
    pages: null,
    options: new Set(),
    logo: "ok",
    textes: "moi",
    photos: "moi",
    abonnements: new Set(),
    optionsModifiees: false,
    pagesModifiees: false,
  });
  let etat = etatInitial();

  // ── Format ────────────────────────────────────────────────────────────
  const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
  const euros = (n) => `${nf.format(n)} €`;
  const fourchette = ([a, b]) => (a === b ? euros(a) : `${nf.format(a)} – ${euros(b)}`);
  const semaines = ([a, b]) => (a === b ? `${a} semaines` : `${a} à ${b} semaines`);
  const milieu = (d) => (d.min + d.max) / 2;

  // ── Rendu des choix (une seule source : KREAPRO_TARIFS) ───────────────
  const choix = ({ type, name, value, titre, desc, prixPour, tag }) => `
    <label class="est-choice">
      <input type="${type}" name="${name}" value="${value}" />
      <span class="est-choice-box">
        <span class="est-choice-head">
          <span class="est-choice-title">${titre}</span>
          <span class="est-tick" aria-hidden="true"></span>
        </span>
        ${desc ? `<span class="est-choice-desc">${desc}</span>` : ""}
        ${prixPour || tag ? `<span class="est-choice-foot">${prixPour ? `<span class="est-choice-price" data-prix-pour="${prixPour}"></span>` : ""}${tag ? `<span class="est-tag" data-tag-pour="${value}" hidden>Conseillé</span>` : ""}</span>` : ""}
      </span>
    </label>`;

  const remplir = (sel, html) => {
    const el = root.querySelector(sel);
    if (el) el.innerHTML = html;
  };

  remplir("[data-est-projets]", T.projets.map((p) => choix({ type: "radio", name: "projet", value: p.id, titre: p.label })).join(""));
  remplir("[data-est-activites]", T.activites.map((a) => choix({ type: "radio", name: "activite", value: a.id, titre: a.label, desc: a.desc })).join(""));
  remplir("[data-est-pages]", T.pages.map((p) => choix({ type: "radio", name: "pages", value: p.id, titre: p.label, desc: p.desc, prixPour: `pages:${p.id}` })).join(""));
  remplir("[data-est-options]", T.options.map((o) => choix({ type: "checkbox", name: "options", value: o.id, titre: o.label, desc: o.desc, prixPour: `options:${o.id}`, tag: true })).join(""));
  ["logo", "textes", "photos"].forEach((k) => {
    remplir(`[data-est-${k}]`, T.contenus[k].map((c) => choix({ type: "radio", name: k, value: c.id, titre: c.label, desc: c.desc, prixPour: `${k}:${c.id}` })).join(""));
  });
  remplir("[data-est-abonnements]", T.abonnements.map((a) => choix({ type: "checkbox", name: "abonnements", value: a.id, titre: a.label, desc: a.desc, prixPour: `abonnements:${a.id}` })).join(""));

  // ── Calcul ────────────────────────────────────────────────────────────
  const pagesChoisies = () => parId(T.pages, etat.pages) || T.pages[0];

  const prixDe = (item, pages) => {
    if (item.parPage) {
      return [Math.max(item.plancher, item.parPage[0] * pages.min), Math.max(item.plancher, item.parPage[1] * pages.max)];
    }
    return item.prix;
  };

  const chiffrer = (formule, pages) => {
    if (pages.max > formule.pagesMax) return null;
    const lignes = [{ label: `Formule ${formule.nom} · ${formule.pagesLabel}`, prix: [formule.prix, formule.prix] }];
    const supMin = Math.max(0, pages.min - formule.pagesIncluses);
    const supMax = Math.max(0, pages.max - formule.pagesIncluses);
    if (supMax > 0) {
      const label = supMin === supMax
        ? `${supMin} page${supMin > 1 ? "s" : ""} supplémentaire${supMin > 1 ? "s" : ""}`
        : `${supMin} à ${supMax} pages supplémentaires`;
      lignes.push({ label, prix: [supMin * T.pageSupplementaire, supMax * T.pageSupplementaire] });
    }
    const inclus = [];
    const delai = formule.delai.slice();
    let surDevis = Boolean(pages.surDevis);
    const ajouterDelai = (s) => { if (s) { delai[0] += s; delai[1] += s; } };

    T.options.forEach((o) => {
      if (!etat.options.has(o.id)) return;
      if (formule.inclus.includes(o.id)) {
        inclus.push(o.court);
        return;
      }
      lignes.push({ label: o.court, prix: prixDe(o, pages), surDevis: o.surDevis });
      if (o.surDevis) surDevis = true;
      ajouterDelai(o.delai);
    });
    ["logo", "textes"].forEach((k) => {
      const c = parId(T.contenus[k], etat[k]);
      const p = prixDe(c, pages);
      if (p[1] > 0) lignes.push({ label: c.court || c.label, prix: p });
      ajouterDelai(c.delai);
    });

    const min = lignes.reduce((s, l) => s + l.prix[0], 0);
    const max = lignes.reduce((s, l) => s + l.prix[1], 0);
    return { formule, lignes, inclus, min, max, surDevis, delai };
  };

  const calculer = () => {
    const pages = pagesChoisies();
    const candidats = T.formules.map((f) => chiffrer(f, pages)).filter(Boolean);
    let retenu = candidats[0];
    candidats.forEach((c) => { if (milieu(c) < milieu(retenu)) retenu = c; });
    const suivant = candidats[candidats.indexOf(retenu) + 1] || null;
    return { pages, retenu, suivant };
  };

  // ── Récapitulatif texte (formulaire + WhatsApp) ───────────────────────
  const lienEstimation = () => {
    const p = [];
    if (etat.projet !== "creation") p.push(`projet=${etat.projet}`);
    if (etat.activite) p.push(`activite=${etat.activite}`);
    if (etat.pages) p.push(`pages=${encodeURIComponent(etat.pages)}`);
    if (etat.options.size) p.push(`options=${[...etat.options].join(",")}`);
    if (etat.logo !== "ok") p.push(`logo=${etat.logo}`);
    if (etat.textes !== "moi") p.push(`textes=${etat.textes}`);
    if (etat.photos !== "moi") p.push(`photos=${etat.photos}`);
    if (etat.abonnements.size) p.push(`abonnements=${[...etat.abonnements].join(",")}`);
    return p.length ? `?${p.join("&")}` : "";
  };

  const texteAbonnements = () => {
    const choisis = T.abonnements.filter((a) => etat.abonnements.has(a.id));
    if (!choisis.length) return "aucun";
    return choisis.map((a) => `${a.label} (${euros(a.prix)}/${a.periode})`).join(", ");
  };

  const recapitulatif = (r) => {
    const d = r.retenu;
    const act = parId(T.activites, etat.activite);
    const opts = T.options.filter((o) => etat.options.has(o.id)).map((o) => (d.formule.inclus.includes(o.id) ? `${o.court} (inclus)` : `${o.court} (${fourchette(prixDe(o, r.pages))})`));
    return [
      `Projet : ${parId(T.projets, etat.projet).label}`,
      `Activité : ${act ? act.label : "non précisée"}`,
      `Taille : ${etat.pages ? r.pages.label : "non précisée (1 page par défaut)"}`,
      `Formule conseillée : ${d.formule.nom} (${euros(d.formule.prix)})`,
      `Options : ${opts.length ? opts.join(", ") : "aucune"}`,
      `Logo : ${parId(T.contenus.logo, etat.logo).label}`,
      `Textes : ${parId(T.contenus.textes, etat.textes).label}`,
      `Photos : ${parId(T.contenus.photos, etat.photos).label}`,
      `Abonnements : ${texteAbonnements()}`,
      `Estimation création : ${fourchette([d.min, d.max])} TTC${d.surDevis ? " (à affiner sur devis)" : ""}`,
      `Délai estimé : ${semaines(d.delai)}`,
      `Lien : ${T.urlPublique}${lienEstimation()}`,
    ].join("\n");
  };

  // ── Affichage ─────────────────────────────────────────────────────────
  const $$ = (sel) => document.querySelectorAll(sel);
  const ecrire = (sel, txt) => $$(sel).forEach((el) => { el.textContent = txt; });

  let affiche = null;
  let animation = 0;
  const afficherTotal = (cible) => {
    const pose = (v) => ecrire("[data-est-total]", fourchette(v));
    if (!affiche || reduit) {
      affiche = cible.slice();
      pose(cible);
      return;
    }
    const depart = affiche.slice();
    if (depart[0] === cible[0] && depart[1] === cible[1]) return;
    const t0 = performance.now();
    cancelAnimationFrame(animation);
    const pas = (t) => {
      const k = Math.min(1, (t - t0) / 450);
      const e = 1 - (1 - k) ** 3;
      affiche = [0, 1].map((i) => depart[i] + (cible[i] - depart[i]) * e);
      if (k < 1) {
        pose(affiche.map((v) => Math.round(v / 10) * 10));
        animation = requestAnimationFrame(pas);
      } else {
        affiche = cible.slice();
        pose(cible);
      }
    };
    animation = requestAnimationFrame(pas);
    $$("[data-est-bump]").forEach((el) => {
      el.classList.remove("is-bump");
      void el.offsetWidth;
      el.classList.add("is-bump");
    });
  };

  const liste = (el, items) => {
    el.innerHTML = "";
    items.forEach(({ label, valeur, classe }) => {
      const li = document.createElement("li");
      if (classe) li.className = classe;
      const l = document.createElement("span");
      l.textContent = label;
      li.appendChild(l);
      if (valeur) {
        const v = document.createElement("span");
        v.className = "est-line-price";
        v.textContent = valeur;
        li.appendChild(v);
      }
      el.appendChild(li);
    });
  };

  let annonce = 0;
  const mettreAJour = () => {
    const r = calculer();
    const d = r.retenu;
    const act = parId(T.activites, etat.activite);

    // Prix affichés sur chaque carte, relatifs à la formule retenue.
    root.querySelectorAll("[data-prix-pour]").forEach((el) => {
      const [groupe, id] = el.getAttribute("data-prix-pour").split(":");
      let txt = "";
      let inclus = false;
      if (groupe === "pages") {
        const p = parId(T.pages, id);
        const bases = T.formules
          .filter((f) => p.max <= f.pagesMax)
          .map((f) => f.prix + Math.max(0, p.min - f.pagesIncluses) * T.pageSupplementaire);
        txt = `${p.surDevis ? "dès" : "à partir de"} ${euros(Math.min(...bases))}`;
      } else if (groupe === "options") {
        const o = parId(T.options, id);
        inclus = d.formule.inclus.includes(id);
        txt = inclus ? `Inclus dans ${d.formule.nom}` : `${o.surDevis ? "dès " + euros(o.prix[0]) : "+ " + fourchette(prixDe(o, r.pages))}`;
      } else if (groupe === "abonnements") {
        const a = parId(T.abonnements, id);
        txt = `${euros(a.prix)} / ${a.periode}`;
      } else {
        const c = parId(T.contenus[groupe], id);
        const p = prixDe(c, r.pages);
        inclus = p[1] === 0;
        txt = inclus ? "Inclus" : `+ ${fourchette(p)}`;
      }
      el.textContent = txt;
      el.classList.toggle("is-included", inclus);
    });

    // Badges « Conseillé » selon l'activité.
    root.querySelectorAll("[data-tag-pour]").forEach((el) => {
      el.hidden = !(act && act.options.includes(el.getAttribute("data-tag-pour")));
    });

    // Bouton « appliquer les suggestions » si le visiteur a déjà touché aux options.
    const suggerer = root.querySelector("[data-est-suggest]");
    if (suggerer) {
      const differe = act && act.options.length && (act.options.length !== etat.options.size || act.options.some((id) => !etat.options.has(id)));
      suggerer.hidden = !(etat.optionsModifiees && differe);
      if (act) suggerer.querySelector("[data-est-suggest-label]").textContent = act.label;
    }
    const note = root.querySelector("[data-est-note]");
    if (note) {
      note.hidden = !(act && act.options.length && !etat.optionsModifiees);
      if (act) note.querySelector("[data-est-note-label]").textContent = act.label;
    }

    // Résumé.
    afficherTotal([d.min, d.max]);
    ecrire("[data-est-prefix]", etat.pages ? "" : "dès ");
    ecrire("[data-est-formule]", d.formule.nom);
    ecrire("[data-est-formule-pages]", etat.pages ? r.pages.label : d.formule.pagesLabel);
    ecrire("[data-est-delai]", semaines(d.delai));

    $$("[data-est-lignes]").forEach((el) => liste(el, d.lignes.map((l) => ({ label: l.label, valeur: l.surDevis ? `dès ${euros(l.prix[0])}` : fourchette(l.prix) }))));
    $$("[data-est-inclus]").forEach((el) => liste(el, [...d.inclus, ...T.toujoursInclus].map((label) => ({ label }))));
    $$("[data-est-surdevis]").forEach((el) => { el.hidden = !d.surDevis; });

    const abos = T.abonnements.filter((a) => etat.abonnements.has(a.id));
    const parMois = abos.filter((a) => a.periode === "mois").reduce((s, a) => s + a.prix, 0);
    const parAn = abos.filter((a) => a.periode === "an").reduce((s, a) => s + a.prix, 0);
    const recurrent = [parMois && `${euros(parMois)} / mois`, parAn && `${euros(parAn)} / an`].filter(Boolean).join(" + ");
    ecrire("[data-est-abonnements-total]", recurrent ? `+ ${recurrent}` : "Aucun : le site est à vous");

    // Suggestion de la formule supérieure quand l'écart est faible.
    const coup = root.querySelector("[data-est-nudge]");
    if (coup) {
      const s = r.suivant;
      const ecart = s ? Math.round((milieu(s) - milieu(d)) / 10) * 10 : Infinity;
      const gains = s ? s.formule.inclus.filter((id) => !d.formule.inclus.includes(id) && !etat.options.has(id)).map((id) => parId(T.options, id).court.toLowerCase()) : [];
      if (s && s.formule.pagesIncluses > r.pages.max) gains.unshift(`jusqu'à ${s.formule.pagesIncluses} pages`);
      coup.hidden = !(s && ecart > 0 && ecart <= ecartGrand && gains.length);
      if (!coup.hidden) {
        coup.querySelector("[data-est-nudge-ecart]").textContent = euros(ecart);
        coup.querySelector("[data-est-nudge-formule]").textContent = s.formule.nom;
        coup.querySelector("[data-est-nudge-gains]").textContent = gains.join(", ");
      }
    }

    // Formulaire, WhatsApp, lien partageable.
    const texte = recapitulatif(r);
    ecrire("[data-est-recap]", texte);
    const champ = (nom, v) => root.ownerDocument.querySelectorAll(`[data-est-form] [name="${nom}"]`).forEach((el) => { el.value = v; });
    champ("estimation", `${fourchette([d.min, d.max])} TTC — formule ${d.formule.nom}`);
    champ("recapitulatif", texte);
    champ("subject", `Estimation ${fourchette([d.min, d.max])} (${d.formule.nom}) — simulateur KréaPro`);
    const wa = `https://wa.me/${T.whatsapp}?text=${encodeURIComponent(`Bonjour KréaPro, j'ai fait une estimation sur votre site :\n\n${texte}`)}`;
    $$("[data-est-whatsapp]").forEach((a) => a.setAttribute("href", wa));

    try {
      history.replaceState(null, "", `${location.pathname}${lienEstimation()}${location.hash}`);
    } catch (e) {}

    // Annonce discrète pour les lecteurs d'écran, une fois les clics terminés.
    clearTimeout(annonce);
    annonce = setTimeout(() => {
      ecrire("[data-est-live]", `Estimation : ${fourchette([d.min, d.max])}, formule ${d.formule.nom}.`);
    }, 600);
  };

  // ── Synchronisation état → cases cochées ─────────────────────────────
  const synchroniser = () => {
    root.querySelectorAll("input[name]").forEach((input) => {
      const n = input.name;
      if (n === "options" || n === "abonnements") input.checked = etat[n].has(input.value);
      else if (n in etat) input.checked = etat[n] === input.value;
    });
  };

  const appliquerActivite = (id, forcer) => {
    const a = parId(T.activites, id);
    if (!a) return;
    if (a.pages && (forcer || !etat.pagesModifiees)) etat.pages = a.pages;
    if (forcer || !etat.optionsModifiees) {
      etat.options = new Set(a.options);
      etat.optionsModifiees = false;
    }
  };

  root.addEventListener("change", (e) => {
    const input = e.target;
    if (!input.name) return;
    const n = input.name;
    if (n === "options" || n === "abonnements") {
      etat[n][input.checked ? "add" : "delete"](input.value);
      if (n === "options") etat.optionsModifiees = true;
    } else if (n === "activite") {
      etat.activite = input.value;
      appliquerActivite(input.value, false);
    } else if (n in etat) {
      etat[n] = input.value;
      if (n === "pages") etat.pagesModifiees = true;
    } else {
      return;
    }
    synchroniser();
    mettreAJour();
  });

  root.querySelectorAll("[data-est-suggest]").forEach((btn) => btn.addEventListener("click", () => {
    appliquerActivite(etat.activite, true);
    synchroniser();
    mettreAJour();
  }));

  $$("[data-est-reset]").forEach((btn) => btn.addEventListener("click", () => {
    etat = etatInitial();
    synchroniser();
    mettreAJour();
    root.scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "start" });
  }));

  $$("[data-est-share]").forEach((btn) => btn.addEventListener("click", async () => {
    const libelle = btn.textContent;
    const lien = `${T.urlPublique}${lienEstimation()}`;
    try {
      await navigator.clipboard.writeText(lien);
      btn.textContent = "Lien copié !";
    } catch (e) {
      btn.textContent = "Copiez l'adresse de la page";
    }
    setTimeout(() => { btn.textContent = libelle; }, 2200);
  }));

  // ── Lecture d'une estimation partagée (?activite=…&options=…) ────────
  const lireURL = () => {
    const q = new URLSearchParams(location.search);
    const un = (cle, liste) => { const v = q.get(cle); return liste.some((x) => x.id === v) ? v : null; };
    const plusieurs = (cle, liste) => (q.get(cle) || "").split(",").filter((v) => liste.some((x) => x.id === v));
    etat.projet = un("projet", T.projets) || etat.projet;
    etat.activite = un("activite", T.activites);
    etat.pages = un("pages", T.pages);
    etat.logo = un("logo", T.contenus.logo) || etat.logo;
    etat.textes = un("textes", T.contenus.textes) || etat.textes;
    etat.photos = un("photos", T.contenus.photos) || etat.photos;
    etat.abonnements = new Set(plusieurs("abonnements", T.abonnements));
    if (q.has("options")) {
      etat.options = new Set(plusieurs("options", T.options));
      etat.optionsModifiees = true;
    } else if (etat.activite) {
      appliquerActivite(etat.activite, false);
    }
    if (etat.pages) etat.pagesModifiees = true;
  };

  // ── Barre mobile : visible tant que le résumé et le formulaire sont hors écran.
  const barre = document.querySelector("[data-est-mobilebar]");
  const resume = root.querySelector("[data-est-summary]");
  const formulaire = document.querySelector("#devis");
  if (barre && resume && "IntersectionObserver" in window) {
    const visibles = new Set();
    const io = new IntersectionObserver((entrees) => {
      entrees.forEach((en) => (en.isIntersecting ? visibles.add(en.target) : visibles.delete(en.target)));
      const montrer = visibles.has(root) && !visibles.has(resume) && !(formulaire && visibles.has(formulaire));
      barre.classList.toggle("is-visible", montrer);
      document.body.classList.toggle("est-has-bar", montrer);
    }, { threshold: 0 });
    [root, resume, formulaire].filter(Boolean).forEach((el) => io.observe(el));
  }
  $$("[data-est-voir]").forEach((btn) => btn.addEventListener("click", () => {
    resume.scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "start" });
  }));

  lireURL();
  synchroniser();
  mettreAJour();
  root.classList.add("is-ready");
}

document.addEventListener("DOMContentLoaded", initEstimateur);
