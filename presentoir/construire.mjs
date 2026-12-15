// Fabrique tout ce dont le présentoir a besoin pour marcher sans réseau :
//   presentoir/demos/*.html   copies autonomes des démos du site
//   presentoir/polices/*      polices des démos
//   presentoir/sw.js          liste des fichiers gardés sur l'appareil
// À relancer après une modification des démos ou du présentoir :
//   node presentoir/construire.mjs
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const postcss = require("postcss");
const tailwind = require("tailwindcss");

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.dirname(ici);

// Ce qui est remplacé par le nom et la commune du client.
const DEMOS = {
  plombier: { nom: "Plomberie Durand", commune: "Saint-Pierre" },
  restaurant: { nom: "Ti Kaz Gourmande", commune: "Saint-Denis" },
  coiffure: { nom: "Salon du Soleil", commune: "Saint-Denis", titre: true },
  epicerie: { nom: "Épicerie Peï Bio", commune: "Saint-André" },
  traiteur: { nom: "Case Créole", commune: "Saint-Pierre" },
  villa: { nom: "Villa Bleu Lagon", commune: "Saint-Leu" },
  conseil: { nom: "Clairvoie Conseil", commune: "" },
};

const polices = new Map(); // adresse Google -> nom du fichier local

async function policesLocales(url) {
  const css = await (
    await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36" },
    })
  ).text();
  // Google sépare la feuille par alphabet : seul le latin sert ici.
  const blocs = [...css.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face \{[^}]+\})/g)].filter((b) => b[1] === "latin").map((b) => b[2]);
  if (!blocs.length) throw new Error("Aucune police latine trouvée : " + url);
  let sortie = "";
  for (let bloc of blocs) {
    const source = bloc.match(/url\((https:[^)]+)\)/)[1];
    if (!polices.has(source)) {
      const famille = bloc.match(/font-family: '([^']+)'/)[1].toLowerCase().replace(/\W+/g, "-");
      const nom = `${famille}-${createHash("sha1").update(source).digest("hex").slice(0, 6)}.woff2`;
      await writeFile(path.join(ici, "polices", nom), Buffer.from(await (await fetch(source)).arrayBuffer()));
      polices.set(source, nom);
    }
    sortie += bloc.replace(source, "../polices/" + polices.get(source)).replace(/\s+/g, " ") + "\n";
  }
  return sortie;
}

async function tailwindFige(html) {
  const script = html.match(/<script>\s*(tailwind\.config\s*=[\s\S]*?)<\/script>/);
  const bac = { tailwind: {} };
  vm.runInNewContext(script[1], bac);
  const config = JSON.parse(JSON.stringify(bac.tailwind.config));
  const { css } = await postcss([tailwind({ ...config, content: [{ raw: html, extension: "html" }] })]).process(
    "@tailwind base;@tailwind components;@tailwind utilities;",
    { from: undefined },
  );
  return { script: script[0], css };
}

// Ajouté à chaque démo : reçoit le nom du client et rend les boutons inoffensifs.
function dansLaDemo(modele) {
  const textes = [];
  const marche = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (marche.nextNode()) {
    const n = marche.currentNode;
    if (/\u2011/.test(n.data)) n.data = n.data.replace(/\u2011/g, "-"); // tiret insécable : « Saint‑Pierre »
    if (n.parentElement.closest("script,style")) continue;
    if (n.data.includes(modele.nom) || (modele.commune && n.data.toLowerCase().includes(modele.commune.toLowerCase()))) textes.push([n, n.data]);
  }
  const h1 = modele.titre && document.querySelector("h1");
  const h1Origine = h1 && h1.innerHTML;
  let nomAffiche = modele.nom;

  function lieu(texte, commune) {
    const article = commune.match(/^(Le|Les) (.+)$/);
    if (article) {
      const [un, reste] = [article[1] === "Le", article[2]];
      texte = texte
        .replaceAll("à " + modele.commune, (un ? "au " : "aux ") + reste)
        .replaceAll("À " + modele.commune, (un ? "Au " : "Aux ") + reste)
        .replaceAll("de " + modele.commune, (un ? "du " : "des ") + reste);
    }
    return texte
      .replaceAll(modele.commune, commune)
      .replaceAll(modele.commune.toUpperCase(), commune.toUpperCase())
      .replaceAll(`${commune}, ${commune}`, commune);
  }
  const nommer = (texte, nom) => (/^chez /i.test(nom) ? texte.replace(/chez (?=chez )/gi, "") : texte);

  addEventListener("message", (e) => {
    if (e.source !== parent || !e.data || e.data.type !== "client") return;
    const nom = String(e.data.nom || "");
    const commune = String(e.data.commune || "");
    nomAffiche = nom || modele.nom;
    for (const [n, origine] of textes) {
      let t = origine;
      if (commune && modele.commune) t = lieu(t, commune);
      if (nom) t = nommer(t.replaceAll(modele.nom, nom), nom);
      n.data = t;
    }
    if (h1) {
      if (nom) h1.textContent = nom;
      else h1.innerHTML = h1Origine;
    }
  });

  const bulle = document.createElement("div");
  bulle.setAttribute("role", "status");
  bulle.style.cssText =
    "position:fixed;left:16px;right:16px;bottom:88px;z-index:99999;margin:auto;max-width:360px;padding:14px 18px;border-radius:14px;background:#1a1a1a;color:#fff;font:600 16px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px #0006;transition:opacity .2s;opacity:0;pointer-events:none";
  document.body.append(bulle);
  let minuteur;
  const dire = (texte) => {
    bulle.textContent = texte;
    bulle.style.opacity = 1;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => (bulle.style.opacity = 0), 3200);
  };
  const demande = "Démo : ici, la demande arriverait directement chez ";
  window.alert = () => dire(demande + nomAffiche + ".");
  document.addEventListener("submit", (e) => {
    if (e.defaultPrevented) return;
    e.preventDefault();
    dire(demande + nomAffiche + ".");
  });
  document.addEventListener(
    "click",
    (e) => {
      const a = e.target.closest("a[href]");
      if (!a || a.getAttribute("href").startsWith("#")) return;
      e.preventDefault();
      const h = a.getAttribute("href");
      dire(
        h.startsWith("tel:") ? "Démo : ici, le téléphone appellerait " + nomAffiche + "."
        : h.includes("wa.me") ? "Démo : ici, WhatsApp s'ouvrirait avec " + nomAffiche + "."
        : "Démo : ce lien n'est pas actif.",
      );
    },
    true,
  );
  if (parent !== window) parent.postMessage({ type: "demo-prete" }, "*");
}

const PLAN =
  '<div style="display:grid;place-items:center;min-height:260px;height:100%;padding:24px;border-radius:16px;background:#dfe7d2;color:#2d3a24;font:600 17px/1.5 system-ui,sans-serif;text-align:center">Ici, le plan Google Maps<br>avec votre adresse</div>';

for (const d of ["demos", "polices"]) {
  await rm(path.join(ici, d), { recursive: true, force: true });
  await mkdir(path.join(ici, d));
}

for (const [fichier, modele] of Object.entries(DEMOS)) {
  let html = (await readFile(path.join(racine, "demos", fichier + ".html"), "utf8")).replace(/^﻿/, "");
  const remplacer = (motif, par) => {
    if (!motif.test(html)) throw new Error(`${fichier} : ${motif} introuvable`);
    html = html.replace(motif, par);
  };

  let css = "";
  for (const [, url] of html.matchAll(/<link href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/g)) css += await policesLocales(url.replaceAll("&amp;", "&"));
  let apres = "";
  if (html.includes("cdn.tailwindcss.com")) {
    const t = await tailwindFige(html);
    html = html.replace(t.script, "").replace(/<script src="https:\/\/cdn\.tailwindcss\.com"><\/script>/, "");
    apres = `<style>${t.css}</style>`;
  }

  remplacer(/<!-- Bandeau retour vers le portfolio -->[\s\S]*?paddingTop="52px";<\/script>/, "");
  html = html
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
    .replace(/<link rel="(canonical|manifest|preconnect|icon|apple-touch-icon)"[^>]*>\s*/g, "")
    .replace(/<link href="https:\/\/fonts\.googleapis[^>]*>\s*/g, "")
    .replace(/<meta (property="og|name="twitter)[^>]*>\s*/g, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/g, PLAN)
    .replaceAll("../assets/", "../../assets/");
  remplacer(/<head>/, `<head>\n<!-- Fichier fabriqué par presentoir/construire.mjs : modifier plutôt demos/${fichier}.html -->\n<style>${css}html{scrollbar-width:none}header a[href^="tel:"]{flex:none;white-space:nowrap}</style>`);
  remplacer(/<\/head>/, `${apres}\n</head>`);
  remplacer(/<\/body>/, `<script>(${dansLaDemo})(${JSON.stringify(modele)});</script>\n</body>`);

  const dehors = html.match(/(?:src|href)="https?:\/\/(?!wa\.me)[^"]+"/g);
  if (dehors) throw new Error(`${fichier} dépend encore d'internet : ${dehors.join(", ")}`);
  await writeFile(path.join(ici, "demos", fichier + ".html"), html);
}

// Service worker : tout ce que le présentoir et ses démos affichent.
const liste = new Set(["./", "manifest.webmanifest"]);
const pages = ["index.html", ...Object.keys(DEMOS).map((d) => `demos/${d}.html`)];
const empreinte = createHash("sha1");
for (const p of pages) {
  const html = await readFile(path.join(ici, p), "utf8");
  empreinte.update(html);
  if (p !== "index.html") liste.add(p);
  for (const [, f] of html.matchAll(/((?:\.\.\/)+assets\/[\w./-]+\.(?:webp|svg|css|woff2|png))/g)) liste.add("../" + f.replace(/^(\.\.\/)+/, ""));
}
for (const f of await readdir(path.join(racine, "assets/img/demos"))) liste.add("../assets/img/demos/" + f);
for (const f of await readdir(path.join(ici, "polices"))) liste.add("polices/" + f);
liste.add("../assets/fonts/source-sans-3-latin.woff2").add("../assets/fonts/space-grotesk-latin.woff2");
for (const f of liste) if (f !== "./") empreinte.update(await readFile(path.join(ici, f)));

await writeFile(
  path.join(ici, "sw.js"),
  `// Fichier fabriqué par presentoir/construire.mjs. Garde le présentoir sur l'appareil.
const CACHE = "presentoir-${empreinte.digest("hex").slice(0, 10)}";
const FICHIERS = ${JSON.stringify([...liste].sort(), null, 1)};
self.addEventListener("install", (e) => {
  self.skipWaiting();
  // Un fichier manquant ne doit pas empêcher de garder les autres.
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FICHIERS.map((f) => c.add(new Request(f, { cache: "reload" }))))));
});
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((n) => n.startsWith("presentoir-") && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
`,
);
console.log(`${Object.keys(DEMOS).length} démos, ${polices.size} polices, ${liste.size} fichiers disponibles sans réseau.`);
