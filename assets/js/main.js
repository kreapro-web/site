// Navigation mobile (menu burger)
function initMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");
  const icon = toggle ? toggle.querySelector("use") : null;
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("flex");
    menu.classList.toggle("hidden");
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (icon) icon.setAttribute("href", isOpen ? "#icon-close" : "#icon-menu");
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.add("hidden");
      menu.classList.remove("flex");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Filtres de la galerie Portfolio
function initPortfolioFilters() {
  const buttons = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll("[data-category]");
  if (!buttons.length || !cards.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute("data-filter");

      buttons.forEach((btn) => {
        const isActive = btn === button;
        btn.setAttribute("aria-pressed", String(isActive));
        btn.classList.toggle("bg-willow-green", isActive);
        btn.classList.toggle("text-midnight-violet", isActive);
        btn.classList.toggle("bg-white/70", !isActive);
        btn.classList.toggle("text-midnight-violet/70", !isActive);
      });

      cards.forEach((card) => {
        const categories = (card.getAttribute("data-category") || "").split(" ");
        const show = filter === "tous" || categories.includes(filter);
        card.classList.toggle("hidden", !show);
      });
    });
  });
}

// One orchestrated hero entrance. The DOM remains readable before enhancement.
function initHeroEntrance() {
  const hero = document.querySelector(".hero-3d");
  const heading = hero && hero.querySelector("[data-hero-title]");
  if (!hero || !heading || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const titleText = heading.textContent.replace(/\s+/g, " ").trim();
  heading.setAttribute("aria-label", titleText);

  const wrapWords = (node, startIndex) => {
    if (!node || node.nodeType !== Node.TEXT_NODE) return 0;
    const parts = node.textContent.match(/\s+|[^\s]+/g) || [];
    const fragment = document.createDocumentFragment();
    let count = 0;

    parts.forEach((part) => {
      if (/^\s+$/.test(part)) {
        fragment.appendChild(document.createTextNode(part));
        return;
      }
      const word = document.createElement("span");
      word.className = "hero-word";
      word.setAttribute("aria-hidden", "true");
      word.style.setProperty("--word-delay", `${(startIndex + count) * 20}ms`);
      word.textContent = part;
      fragment.appendChild(word);
      count += 1;
    });

    node.replaceWith(fragment);
    return count;
  };

  let nextWord = 0;
  Array.from(heading.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) nextWord += wrapWords(node, nextWord);
    if (node.nodeType === Node.ELEMENT_NODE && node.matches(".hero-highlight")) {
      nextWord += wrapWords(node.firstChild, nextWord);
      node.setAttribute("aria-hidden", "true");
    }
  });

  heading.classList.add("hero-title-motion");
  hero.querySelectorAll("[data-hero-in]").forEach((item, index) => {
    item.style.setProperty("--hero-delay", `${280 + index * 90}ms`);
  });
  hero.classList.add("hero-motion-ready");
}

// Scroll reveals are progressive enhancement only: content starts visible.
function initScrollReveal() {
  const items = document.querySelectorAll("[data-reveal], .scroll-card, .scroll-clip");
  if (!items.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const group = entry.target.parentElement && entry.target.parentElement.closest("[data-reveal-group]");
        if (group) {
          const siblings = Array.from(group.children).filter((item) => item.matches("[data-reveal], .scroll-card"));
          const index = Math.max(0, siblings.indexOf(entry.target));
          entry.target.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 55}ms`);
        }

        entry.target.classList.add("motion-enter");
        entry.target.addEventListener("animationend", () => {
          entry.target.classList.remove("motion-enter");
          entry.target.style.removeProperty("--reveal-delay");
        }, { once: true });
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
  );

  items.forEach((item) => observer.observe(item));
}

// Feuillage : des plantes de l'île sortent des bords à la jonction des blocs et
// repartent vers les côtés. Elles sont posées dans un calque unique, au-dessus du
// contenu, pour n'être jamais coupées par la fin d'un bloc. Décor pur : invisible
// aux lecteurs d'écran et sans effet sur les clics.
function initFeuillage() {
  const main = document.querySelector("main");
  if (!main || !("IntersectionObserver" in window)) return;

  let sections = Array.from(main.querySelectorAll(":scope > section"));
  if (!sections.length) {
    // Les pages légales (simple colonne de texte) restent nues ; la 404 est un seul bloc.
    if (main.classList.contains("container-page")) return;
    sections = [main];
  }

  // Chaque page commence par une plante différente, puis elles se suivent sans se répéter.
  const plants = ["fanjan", "crosses", "latanier", "frondes", "nid", "vacoa"];
  const page = window.location.pathname.split("/").pop() || "index.html";
  let next = Array.from(page).reduce((sum, letter) => sum + letter.charCodeAt(0), 0);

  const layer = document.createElement("div");
  layer.className = "feuillage-calque";
  layer.setAttribute("aria-hidden", "true");
  const groups = [];
  // where : { joint: i } = entre les blocs i et i+1 ; { section: i, at } = dans la marge du bloc i.
  const addGroup = (side, where, extra = "") => {
    const element = document.createElement("div");
    element.className = `feuillage feuillage--${side} plante--${plants[next % plants.length]} ${extra}`.trim();
    next += 1;
    for (let i = 0; i < 3; i += 1) {
      const sprout = document.createElement("span");
      sprout.className = "pousse";
      sprout.appendChild(document.createElement("i"));
      element.appendChild(sprout);
    }
    layer.appendChild(element);
    groups.push({ element, where });
  };

  const heights = sections.map((section) => section.offsetHeight);
  addGroup("droite", { section: 0, at: 0.2 }, "feuillage--large");
  addGroup("gauche", { section: 0, at: 0.52 }, "feuillage--large");
  if (sections.length === 1) {
    addGroup("gauche", { section: 0, at: 0 }, "feuillage--etroit");
    addGroup("droite", { section: 0, at: 0 }, "feuillage--etroit");
  }
  let left = false;
  for (let i = 0; i < sections.length; i += 1) {
    if (i > 0 && heights[i] > 1300) {
      const count = Math.min(2, Math.floor(heights[i] / 1300));
      for (let k = 1; k <= count; k += 1) {
        addGroup(left ? "gauche" : "droite", { section: i, at: k / (count + 1) }, "feuillage--large");
        left = !left;
      }
    }
    // Pas de plante juste avant une barre basse (filtres du portfolio).
    if (i + 1 < sections.length && heights[i + 1] >= 200) {
      addGroup(left ? "gauche" : "droite", { joint: i });
      left = !left;
      if (i === 0) addGroup("gauche", { joint: 0 }, "feuillage--etroit");
    }
  }
  main.classList.add("a-feuillage");
  main.appendChild(layer);

  // Espace vide en haut ou en bas d'un bloc (porté par le bloc ou par son conteneur).
  const blank = (section, side) => {
    const read = (element) => (element ? parseFloat(getComputedStyle(element)[`padding${side}`]) || 0 : 0);
    const inner = side === "Top" ? section.firstElementChild : section.lastElementChild;
    return Math.min(96, read(section) || read(inner));
  };
  const place = () => {
    const spots = groups.map(({ where }) => {
      if (where.joint === undefined) {
        const section = sections[where.section];
        const top = section === main ? 0 : section.offsetTop;
        return { y: where.at ? top + section.offsetHeight * where.at : top + 40, band: 80, scale: 0.7 };
      }
      // Sous une grande image d'ouverture, la plante peut mordre un peu sur l'image.
      const overImage = sections[where.joint].querySelector(".hero-duo-media") ? 40 : 0;
      const above = blank(sections[where.joint], "Bottom") + overImage;
      const below = blank(sections[where.joint + 1], "Top");
      const band = above + below;
      return { y: sections[where.joint + 1].offsetTop + (below - above) / 2, band, scale: band < 120 ? 0.82 : 1, joint: true };
    });
    spots.forEach(({ y, band, scale, joint }, index) => {
      const { element } = groups[index];
      element.style.setProperty("--y", `${Math.round(y)}px`);
      element.style.setProperty("--bande", `${Math.round(band)}px`);
      element.style.setProperty("--echelle", scale);
      // Trop peu d'espace vide : la plante est réservée aux grands écrans.
      if (joint) element.classList.toggle("feuillage--large", band < 56);
    });
  };
  place();
  if ("ResizeObserver" in window) {
    let waiting = false;
    new ResizeObserver(() => {
      if (waiting) return;
      waiting = true;
      window.requestAnimationFrame(() => {
        waiting = false;
        place();
      });
    }).observe(main);
  }

  const elements = groups.map(({ element }) => element);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach((element) => element.classList.add("est-prete", "est-sorti"));
    return;
  }

  // Les images ne sont chargées qu'à l'approche de la plante.
  const loader = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add("est-prete");
        loader.unobserve(target);
      });
    },
    { rootMargin: "700px 0px" }
  );
  const visible = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, intersectionRatio }) => {
        const isOut = intersectionRatio >= 0.35;
        target.classList.toggle("est-sorti", isOut);
        if (isOut) {
          visible.add(target);
        } else {
          visible.delete(target);
          target.style.removeProperty("--vent");
        }
      });
    },
    { threshold: [0, 0.35], rootMargin: "-12% 0px -6% 0px" }
  );
  elements.forEach((element) => {
    loader.observe(element);
    observer.observe(element);
  });

  // Un léger coup de vent suit le défilement, puis retombe.
  let lastY = window.scrollY;
  let ticking = false;
  let calm;
  const blow = (degrees) => visible.forEach((group) => group.style.setProperty("--vent", `${degrees}deg`));
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const delta = window.scrollY - lastY;
        lastY = window.scrollY;
        ticking = false;
        blow(Math.max(-7, Math.min(7, delta * 0.2)).toFixed(1));
        clearTimeout(calm);
        calm = setTimeout(() => blow(0), 140);
      });
    },
    { passive: true }
  );
}

// Compact the sticky header visually without changing its layout box.
function initCompactHeader() {
  const header = document.querySelector("header");
  if (!header) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    header.classList.toggle("is-compact", window.scrollY > 32);
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  update();
}

// Marque le lien de navigation actif selon la page courante
function initActiveNavLink() {
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav-link]").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === current) {
      link.classList.add("text-midnight-violet", "is-active");
      link.setAttribute("aria-current", "page");
    }
  });
}

// Mode sombre — l'état initial est déjà posé avant le rendu par le script
// inline dans <head> de chaque page (évite le flash au chargement). Cette
// fonction ne fait que brancher le(s) bouton(s) (nav + menu mobile) et
// mémoriser le choix.
function initDarkMode() {
  const toggles = document.querySelectorAll("[data-theme-toggle]");
  if (!toggles.length) return;

  function apply(isDark) {
    document.documentElement.classList.toggle("dark", isDark);
    toggles.forEach((btn) => btn.setAttribute("aria-pressed", String(isDark)));
    try {
      localStorage.setItem("kreapro-theme", isDark ? "dark" : "light");
    } catch (e) {
      // Stockage indisponible (navigation privée, quota) : le choix ne sera
      // pas mémorisé d'une visite à l'autre, sans conséquence bloquante.
    }
  }

  toggles.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(document.documentElement.classList.contains("dark")));
    btn.addEventListener("click", () => apply(!document.documentElement.classList.contains("dark")));
  });
}

// Barre de progression de lecture, épinglée en haut de la fenêtre.
function initScrollProgress() {
  const fill = document.querySelector("[data-progress-fill]");
  if (!fill) return;

  let ticking = false;
  function update() {
    ticking = false;
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - doc.clientHeight;
    const progress = scrollable > 0 ? doc.scrollTop / scrollable : 0;
    fill.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

// Bouton retour en haut de page.
function initBackToTop() {
  const btn = document.querySelector("[data-back-to-top]");
  if (!btn) return;
  if (document.querySelector(".contact-page")) {
    btn.classList.add("hidden");
    return;
  }

  let ticking = false;
  function update() {
    ticking = false;
    btn.classList.toggle("is-visible", window.scrollY > 500);
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  update();

  btn.addEventListener("click", () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });
}

// Bouton de contact flottant extensible (WhatsApp / e-mail / téléphone).
function initContactFab() {
  const toggle = document.querySelector("[data-fab-toggle]");
  const menu = document.querySelector("[data-fab-menu]");
  const icon = toggle ? toggle.querySelector("use") : null;
  if (!toggle || !menu) return;

  function setOpen(isOpen) {
    menu.classList.toggle("flex", isOpen);
    menu.classList.toggle("hidden", !isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (icon) icon.setAttribute("href", isOpen ? "#icon-close" : "#icon-chat");
  }

  toggle.addEventListener("click", () => setOpen(menu.classList.contains("hidden")));

  const hero = document.querySelector(".hero-3d");
  const floatingFab = document.querySelector(".contact-fab");
  if (floatingFab && document.querySelector(".contact-page")) {
    floatingFab.classList.add("is-muted");
    floatingFab.inert = true;
  }
  if (hero && floatingFab && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const overlapsHero = entry.isIntersecting;
        floatingFab.classList.toggle("is-muted", overlapsHero);
        floatingFab.inert = overlapsHero;
      });
    }, { threshold: 0.12 });
    heroObserver.observe(hero);
  }

  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !toggle.contains(event.target) && !menu.classList.contains("hidden")) {
      setOpen(false);
    }
  });
}

// Recherche du site — fenêtre modale filtrant assets/js/search-index.js
// (chargé avant ce script ; voir index.html et al.).
function initSiteSearch() {
  const triggers = document.querySelectorAll("[data-search-open]");
  const backdrop = document.querySelector("[data-search-backdrop]");
  const input = document.querySelector("[data-search-input]");
  const results = document.querySelector("[data-search-results]");
  if (!triggers.length || !backdrop || !input || !results) return;

  const index = window.KREAPRO_SEARCH_INDEX || [];
  // Le site n'a qu'un seul niveau d'imbrication (racine + projets/ + guides/) :
  // l'index stocke des chemins depuis la racine, on ajoute "../" au besoin plutôt
  // que des chemins absolus (le site reste ainsi déplaçable dans un sous-dossier).
  const basePrefix = /\/(projets|guides)\//.test(window.location.pathname) ? "../" : "";
  let lastFocused = null;

  function render(items) {
    results.innerHTML = "";
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "px-4 py-3 text-sm text-ink/70 dark:text-cream/70";
      empty.textContent = "Aucun résultat. Essayez un autre mot-clé.";
      results.appendChild(empty);
      return;
    }
    items.forEach((item) => {
      const a = document.createElement("a");
      a.href = basePrefix + item.url;
      a.className = "search-result";
      const titleEl = document.createElement("span");
      titleEl.className = "block font-heading text-sm font-semibold text-midnight-violet dark:text-cream";
      titleEl.textContent = item.title;
      const descEl = document.createElement("span");
      descEl.className = "mt-0.5 block text-sm text-ink/70";
      descEl.textContent = item.description;
      a.append(titleEl, descEl);
      results.appendChild(a);
    });
  }

  function filter(query) {
    const q = query.trim().toLowerCase();
    if (!q) return render(index);
    render(
      index.filter(
        (item) => item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
      )
    );
  }

  function open() {
    lastFocused = document.activeElement;
    backdrop.classList.remove("hidden");
    backdrop.classList.add("flex");
    input.value = "";
    render(index);
    document.body.style.overflow = "hidden";
    input.focus();
  }

  function close() {
    backdrop.classList.add("hidden");
    backdrop.classList.remove("flex");
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
  }

  triggers.forEach((btn) => btn.addEventListener("click", open));
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  input.addEventListener("input", () => filter(input.value));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !backdrop.classList.contains("hidden")) close();
  });
}

// Bandeau d'information sur le stockage local (préférence de thème),
// affiché une seule fois puis mémorisé comme lu.
function initStorageNotice() {
  const notice = document.querySelector("[data-storage-notice]");
  const dismiss = document.querySelector("[data-storage-dismiss]");
  if (!notice || !dismiss) return;

  let seen;
  try {
    seen = localStorage.getItem("kreapro-storage-notice-seen");
  } catch (e) {
    seen = "1"; // pas de stockage disponible : inutile d'afficher un message à ce sujet
  }
  if (seen) return; // reste masqué (classe "hidden" déjà posée dans le HTML)

  notice.classList.remove("hidden");
  notice.classList.add("flex");
  dismiss.addEventListener("click", () => {
    notice.classList.add("hidden");
    notice.classList.remove("flex");
    try {
      localStorage.setItem("kreapro-storage-notice-seen", "1");
    } catch (e) {
      // rien à faire : le bandeau réapparaîtra simplement à la prochaine visite
    }
  });
}

// Envoi de formulaire via Web3Forms (https://web3forms.com), sans backend.
// Réutilisé par le formulaire de contact (contact.html) et la newsletter
// (pied de page) — même service, clé publique dans le champ caché
// "access_key" de chaque formulaire.
function initWeb3Form(formSelector, confirmationSelector, errorSelector) {
  const form = document.querySelector(formSelector);
  const confirmation = document.querySelector(confirmationSelector);
  const errorBox = errorSelector ? document.querySelector(errorSelector) : null;
  if (!form || !confirmation) return;

  const endpoint = form.getAttribute("action") || "https://api.web3forms.com/submit";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    const label = button ? button.textContent : "";
    if (button) {
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
      button.textContent = button.getAttribute("data-loading-label") || "Envoi en cours…";
    }
    if (errorBox) errorBox.classList.add("hidden");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        form.classList.add("hidden");
        confirmation.classList.remove("hidden");
        confirmation.focus();
      } else {
        throw new Error(data.message || "Échec de l'envoi");
      }
    } catch (err) {
      if (errorBox) {
        errorBox.classList.remove("hidden");
      } else {
        window.alert(
          "L'envoi a échoué. Merci de nous écrire directement sur WhatsApp ou à contact@kreapro.re."
        );
      }
    } finally {
      if (button) {
        button.disabled = false;
        button.removeAttribute("aria-busy");
        button.textContent = label;
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initPortfolioFilters();
  initHeroEntrance();
  initScrollReveal();
  initFeuillage();
  initCompactHeader();
  initActiveNavLink();
  initDarkMode();
  initScrollProgress();
  initBackToTop();
  initContactFab();
  initSiteSearch();
  initStorageNotice();
  initWeb3Form("[data-contact-form]", "[data-contact-confirmation]", "[data-contact-error]");
  initWeb3Form("[data-newsletter-form]", "[data-newsletter-confirmation]", "[data-newsletter-error]");
});
