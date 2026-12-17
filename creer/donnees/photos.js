/* Bibliothèque de photos du créateur : les images de assets/img/demos/, sans aucun visage.
   Exclues : conseil-avis-1 et conseil-avis-2 (portraits), plombier-portrait, plombier-service-3,
   coiffure-equipe et coiffure-detente (personnes reconnaissables). */
(function () {
  'use strict';

  var PHOTOS = {
    "bouchon-volant-accueil": { fichier: 'assets/img/demos/bouchon-volant-accueil.webp', mobile: true, alt: "Un camion jaune garé au bord de la mer sous de grands arbres, volet de service ouvert", metiers: ["snack", "traiteur"] },
    "bouchon-volant-americain": { fichier: 'assets/img/demos/bouchon-volant-americain.webp', mobile: false, alt: "Un américain : une baguette garnie de saucisses grillées et de frites, à moitié sortie de son papier", metiers: ["snack", "traiteur"] },
    "bouchon-volant-bouchons": { fichier: 'assets/img/demos/bouchon-volant-bouchons.webp', mobile: false, alt: "Une barquette de bouchons fumants avec un pot de sauce soja et de la pâte de piment", metiers: ["snack", "traiteur"] },
    "bouchon-volant-samoussas": { fichier: 'assets/img/demos/bouchon-volant-samoussas.webp', mobile: false, alt: "Un cornet de samoussas dorés posé à côté de deux grands verres de jus frais", metiers: ["snack", "traiteur"] },
    "coiffure-ambiance": { fichier: 'assets/img/demos/coiffure-ambiance.webp', mobile: false, alt: "L'intérieur lumineux d'un salon de coiffure, avec ses fauteuils et ses plantes", metiers: ["coiffure"] },
    "coiffure-coloration": { fichier: 'assets/img/demos/coiffure-coloration.webp', mobile: false, alt: "Des pots de soins et de colorations sur une étagère de salon, avec des fleurs", metiers: ["coiffure"] },
    "coiffure-coupe": { fichier: 'assets/img/demos/coiffure-coupe.webp', mobile: false, alt: "Le salon de coiffure vu depuis l'entrée, miroirs arrondis et fauteuils en rotin", metiers: ["coiffure"] },
    "coiffure-decoration": { fichier: 'assets/img/demos/coiffure-decoration.webp', mobile: false, alt: "Un détail de la décoration du salon : plantes, objets en bois et lumière chaude", metiers: ["coiffure"] },
    "coiffure-hero": { fichier: 'assets/img/demos/coiffure-hero.webp', mobile: false, alt: "La façade d'un salon de coiffure, vue de la rue", metiers: ["coiffure"] },
    "coiffure-produits": { fichier: 'assets/img/demos/coiffure-produits.webp', mobile: false, alt: "Des produits capillaires alignés sur une étagère en bois", metiers: ["coiffure"] },
    "conseil-methode": { fichier: 'assets/img/demos/conseil-methode.webp', mobile: false, alt: "Un tableau blanc couvert de notes et de schémas lors d'une séance de travail", metiers: ["conseil"] },
    "epicerie-bocaux": { fichier: 'assets/img/demos/epicerie-bocaux.webp', mobile: false, alt: "Des bocaux d'épices alignés sur une étagère", metiers: ["commerce"] },
    "epicerie-confiture-letchi": { fichier: 'assets/img/demos/epicerie-confiture-letchi.webp', mobile: false, alt: "Un pot de confiture de letchi", metiers: ["commerce"] },
    "epicerie-confiture-passion": { fichier: 'assets/img/demos/epicerie-confiture-passion.webp', mobile: false, alt: "Un pot de confiture de fruit de la passion", metiers: ["commerce"] },
    "epicerie-hero": { fichier: 'assets/img/demos/epicerie-hero.webp', mobile: false, alt: "La devanture d'une épicerie bio, étals de produits locaux", metiers: ["commerce"] },
    "epicerie-huile-coco": { fichier: 'assets/img/demos/epicerie-huile-coco.webp', mobile: false, alt: "Un flacon d'huile de coco", metiers: ["commerce"] },
    "epicerie-interieur": { fichier: 'assets/img/demos/epicerie-interieur.webp', mobile: false, alt: "L'intérieur d'une boutique d'épicerie, rayons de produits locaux", metiers: ["commerce"] },
    "epicerie-miel": { fichier: 'assets/img/demos/epicerie-miel.webp', mobile: false, alt: "Des pots de miel bio", metiers: ["commerce"] },
    "epicerie-producteurs": { fichier: 'assets/img/demos/epicerie-producteurs.webp', mobile: false, alt: "Des produits de producteurs locaux disposés sur une table", metiers: ["commerce"] },
    "four-des-hauts-accueil": { fichier: 'assets/img/demos/four-des-hauts-accueil.webp', mobile: true, alt: "La bouche d'un four à bois en pierres de basalte, avec une pizza qui cuit dans les flammes", metiers: ["pizzeria"] },
    "four-des-hauts-pate": { fichier: 'assets/img/demos/four-des-hauts-pate.webp', mobile: false, alt: "Des pâtons de pâte à pizza qui lèvent dans un bac en bois fariné", metiers: ["pizzeria"] },
    "four-des-hauts-pizza": { fichier: 'assets/img/demos/four-des-hauts-pizza.webp', mobile: false, alt: "Une pizza tomate, mozzarella et basilic sur une pelle en bois, devant le four", metiers: ["pizzeria"] },
    "four-des-hauts-salle": { fichier: 'assets/img/demos/four-des-hauts-salle.webp', mobile: false, alt: "Une salle aux tables en bois, aux grandes fenêtres ouvertes sur les prairies", metiers: ["pizzeria"] },
    "gite-ti-sentier-accueil": { fichier: 'assets/img/demos/gite-ti-sentier-accueil.webp', mobile: true, alt: "Un village au fond de sa vallée, au petit matin", metiers: ["gite"] },
    "gite-ti-sentier-dortoir": { fichier: 'assets/img/demos/gite-ti-sentier-dortoir.webp', mobile: false, alt: "Un dortoir : deux lits superposés en bois et des couvertures pliées", metiers: ["gite"] },
    "gite-ti-sentier-gite": { fichier: 'assets/img/demos/gite-ti-sentier-gite.webp', mobile: false, alt: "Une petite case aux volets verts, avec des chaussures de marche sur les marches de la varangue", metiers: ["gite"] },
    "gite-ti-sentier-table": { fichier: 'assets/img/demos/gite-ti-sentier-table.webp', mobile: false, alt: "Un repas du soir : cari, riz, grains et rougail sur une toile cirée", metiers: ["gite"] },
    "kaz-bardeaux-accueil": { fichier: 'assets/img/demos/kaz-bardeaux-accueil.webp', mobile: true, alt: "Une case créole au toit de bardeaux, aux lambrequins blancs et aux volets verts, avec les montagnes derrière", metiers: ["gite"] },
    "kaz-bardeaux-chambre-goyavier": { fichier: 'assets/img/demos/kaz-bardeaux-chambre-goyavier.webp', mobile: false, alt: "Une chambre avec un lit double sous un plaid vert, une armoire ancienne et un fauteuil en rotin", metiers: ["gite"] },
    "kaz-bardeaux-chambre-letchi": { fichier: 'assets/img/demos/kaz-bardeaux-chambre-letchi.webp', mobile: false, alt: "Une chambre avec un lit à baldaquin en bois sombre, une moustiquaire et une porte-fenêtre sur la varangue", metiers: ["gite"] },
    "kaz-bardeaux-jardin": { fichier: 'assets/img/demos/kaz-bardeaux-jardin.webp', mobile: false, alt: "Un jardin au pied de la case : un letchi chargé de fruits, des rangs de brèdes et un vieux bassin en pierre", metiers: ["gite"] },
    "kaz-bardeaux-petit-dejeuner": { fichier: 'assets/img/demos/kaz-bardeaux-petit-dejeuner.webp', mobile: false, alt: "Un petit-déjeuner sur la varangue : pain, confitures, papaye, ananas et letchis", metiers: ["gite"] },
    "kaz-bardeaux-varangue": { fichier: 'assets/img/demos/kaz-bardeaux-varangue.webp', mobile: false, alt: "Une varangue au plancher de bois, avec des fauteuils en rotin, des fougères et des lambrequins blancs", metiers: ["gite"] },
    "kreol-pizza-accueil": { fichier: 'assets/img/demos/kreol-pizza-accueil.webp', mobile: true, alt: "Une pizza à la saucisse fumée, aux oignons verts et aux piments frais, vue de dessus sur une table jaune", metiers: ["pizzeria"] },
    "kreol-pizza-livraison": { fichier: 'assets/img/demos/kreol-pizza-livraison.webp', mobile: false, alt: "Un scooter garé la nuit dans une rue, avec un coffre de livraison jaune", metiers: ["pizzeria"] },
    "kreol-pizza-pizza-achards": { fichier: 'assets/img/demos/kreol-pizza-pizza-achards.webp', mobile: false, alt: "Une pizza aux achards de légumes et aux poivrons rôtis, vue de dessus", metiers: ["pizzeria"] },
    "kreol-pizza-pizza-boucane": { fichier: 'assets/img/demos/kreol-pizza-pizza-boucane.webp', mobile: false, alt: "Une pizza à la poitrine fumée croustillante et au cœur de palmiste, vue de dessus", metiers: ["pizzeria"] },
    "kreol-pizza-pizza-cari": { fichier: 'assets/img/demos/kreol-pizza-pizza-cari.webp', mobile: false, alt: "Une pizza au poulet au cari, à l'oignon rouge et à la coriandre, avec un petit bol de pâte de piment", metiers: ["pizzeria"] },
    "kreol-pizza-pizza-combava": { fichier: 'assets/img/demos/kreol-pizza-pizza-combava.webp', mobile: false, alt: "Une pizza au thon, aux rondelles de citron vert et aux câpres, vue de dessus", metiers: ["pizzeria"] },
    "kreol-pizza-salle": { fichier: 'assets/img/demos/kreol-pizza-salle.webp', mobile: false, alt: "Une salle de pizzeria : un four recouvert de carreaux bleu lagon, un comptoir jaune et des chaises roses", metiers: ["pizzeria"] },
    "le-fanal-accueil": { fichier: 'assets/img/demos/le-fanal-accueil.webp', mobile: true, alt: "La façade d'un petit bar peint en vert bouteille, à la nuit tombée, lanternes allumées et terrasse sur le trottoir", metiers: ["snack"] },
    "le-fanal-comptoir": { fichier: 'assets/img/demos/le-fanal-comptoir.webp', mobile: false, alt: "Un comptoir en bois et pierre, avec des étagères de verres et de bouteilles et une lanterne allumée", metiers: ["snack"] },
    "le-fanal-frites": { fichier: 'assets/img/demos/le-fanal-frites.webp', mobile: false, alt: "Un cornet de frites maison dans du papier kraft, posé sur une table en bois avec deux petites sauces", metiers: ["snack"] },
    "le-fanal-rhums": { fichier: 'assets/img/demos/le-fanal-rhums.webp', mobile: false, alt: "Quatre grands bocaux de rhum arrangé alignés sur un comptoir", metiers: ["snack"] },
    "le-fanal-rougail": { fichier: 'assets/img/demos/le-fanal-rougail.webp', mobile: false, alt: "Une assiette de rougail saucisses avec du riz et des grains rouges, posée sur une table en bois", metiers: ["snack"] },
    "le-fanal-soiree": { fichier: 'assets/img/demos/le-fanal-soiree.webp', mobile: false, alt: "Une terrasse de nuit, des guirlandes allumées au-dessus des tables", metiers: ["snack"] },
    "pizza-kamion-accueil": { fichier: 'assets/img/demos/pizza-kamion-accueil.webp', mobile: true, alt: "Un camion pizza vert et blanc garé sur une place de village à la tombée du jour, son four allumé", metiers: ["pizzeria"] },
    "pizza-kamion-boites": { fichier: 'assets/img/demos/pizza-kamion-boites.webp', mobile: false, alt: "Une pile de boîtes à pizza sur une table pliante, la première ouverte sur une pizza au jambon", metiers: ["pizzeria"] },
    "pizza-kamion-four": { fichier: 'assets/img/demos/pizza-kamion-four.webp', mobile: false, alt: "L'intérieur d'un camion pizza : un four à bois allumé, un plan de travail en inox et des bacs de garnitures", metiers: ["pizzeria"] },
    "pizza-kamion-pizza-barbecue": { fichier: 'assets/img/demos/pizza-kamion-pizza-barbecue.webp', mobile: false, alt: "Une pizza au poulet grillé, à l'oignon rouge et aux poivrons, vue du dessus sur une planche en bois", metiers: ["pizzeria"] },
    "pizza-kamion-pizza-saint-leu": { fichier: 'assets/img/demos/pizza-kamion-pizza-saint-leu.webp', mobile: false, alt: "Une pizza au jambon, aux champignons et aux câpres, vue du dessus sur une planche en bois", metiers: ["pizzeria"] },
    "pizza-kamion-route": { fichier: 'assets/img/demos/pizza-kamion-route.webp', mobile: false, alt: "Un camion vert vu de dos sur une petite route de la côte, entre l'océan et des champs de canne à sucre", metiers: ["pizzeria"] },
    "plombier-hero": { fichier: 'assets/img/demos/plombier-hero.webp', mobile: false, alt: "Un plombier au travail sous un évier", metiers: ["artisan"] },
    "plombier-service-1": { fichier: 'assets/img/demos/plombier-service-1.webp', mobile: false, alt: "Des mains qui réparent une fuite sur une tuyauterie", metiers: ["artisan"] },
    "plombier-service-2": { fichier: 'assets/img/demos/plombier-service-2.webp', mobile: false, alt: "Une salle de bain avec une vasque et une robinetterie neuves", metiers: ["artisan"] },
    "plombier-service-4": { fichier: 'assets/img/demos/plombier-service-4.webp', mobile: false, alt: "Une salle de bain en cours de rénovation, avec une lampe de chantier et des outils", metiers: ["artisan"] },
    "quatre-benitiers-accueil": { fichier: 'assets/img/demos/quatre-benitiers-accueil.webp', mobile: true, alt: "Un lagon calme et clair, une plage de sable pâle bordée de filaos et la barrière de corail au loin", metiers: ["location"] },
    "quatre-benitiers-residence": { fichier: 'assets/img/demos/quatre-benitiers-residence.webp', mobile: false, alt: "Un petit bâtiment blanc à deux niveaux aux volets en bois, avec un latanier et un vacoa", metiers: ["location"] },
    "quatre-benitiers-studio-corail": { fichier: 'assets/img/demos/quatre-benitiers-studio-corail.webp', mobile: false, alt: "Un studio avec un lit double sous un plaid corail, une kitchenette et une baie vitrée sur la terrasse", metiers: ["location"] },
    "quatre-benitiers-studio-filao": { fichier: 'assets/img/demos/quatre-benitiers-studio-filao.webp', mobile: false, alt: "Un studio avec un lit double, un canapé-lit, une table à manger et une terrasse avec des transats", metiers: ["location"] },
    "quatre-benitiers-studio-galet": { fichier: 'assets/img/demos/quatre-benitiers-studio-galet.webp', mobile: false, alt: "Un studio avec un lit sous un plaid gris, une table en bois et des persiennes", metiers: ["location"] },
    "quatre-benitiers-studio-recif": { fichier: 'assets/img/demos/quatre-benitiers-studio-recif.webp', mobile: false, alt: "Un studio avec un lit sous un plaid bleu profond, un plafond en bois et un petit balcon sur les arbres", metiers: ["location"] },
    "quatre-benitiers-terrasse": { fichier: 'assets/img/demos/quatre-benitiers-terrasse.webp', mobile: false, alt: "Une terrasse : une table en bois avec deux verres de jus de fruit et un bol de letchis, face au lagon", metiers: ["location"] },
    "resto-ambiance": { fichier: 'assets/img/demos/resto-ambiance.webp', mobile: false, alt: "Une salle de restaurant avec vue sur les montagnes", metiers: ["restaurant"] },
    "resto-hero": { fichier: 'assets/img/demos/resto-hero.webp', mobile: false, alt: "Un cari poulet servi sur une table en bois", metiers: ["restaurant"] },
    "resto-plat-cari": { fichier: 'assets/img/demos/resto-plat-cari.webp', mobile: false, alt: "Un cari poulet avec riz, grains et rougail tomate", metiers: ["restaurant"] },
    "resto-plat-poisson": { fichier: 'assets/img/demos/resto-plat-poisson.webp', mobile: false, alt: "Un poisson grillé avec sauce chien et légumes de saison", metiers: ["restaurant"] },
    "resto-plat-rougail": { fichier: 'assets/img/demos/resto-plat-rougail.webp', mobile: false, alt: "Un rougail bringelles avec riz et samoussas", metiers: ["restaurant"] },
    "ti-faim-accueil": { fichier: 'assets/img/demos/ti-faim-accueil.webp', mobile: true, alt: "Un comptoir sur rue au mur orange, avec une vitrine de samoussas et une pile de sacs en papier kraft", metiers: ["snack"] },
    "ti-faim-americain": { fichier: 'assets/img/demos/ti-faim-americain.webp', mobile: false, alt: "Un américain, baguette garnie de steaks hachés, de fromage fondu et de frites, sur du papier kraft", metiers: ["snack"] },
    "ti-faim-barquette": { fichier: 'assets/img/demos/ti-faim-barquette.webp', mobile: false, alt: "Une barquette ouverte vue du dessus : cari de poulet, riz, lentilles et rougail tomate", metiers: ["snack"] },
    "ti-faim-bonbons-piment": { fichier: 'assets/img/demos/ti-faim-bonbons-piment.webp', mobile: false, alt: "Un sachet kraft renversé de bonbons piment dorés, avec des piments verts et de la coriandre", metiers: ["snack"] },
    "ti-faim-jus": { fichier: 'assets/img/demos/ti-faim-jus.webp', mobile: false, alt: "Trois jus frais à emporter dans des gobelets à paille en papier : un rose, un orange et un blanc", metiers: ["snack"] },
    "ti-faim-retrait": { fichier: 'assets/img/demos/ti-faim-retrait.webp', mobile: false, alt: "Une étagère de retrait bleu nuit avec quatre sacs en papier kraft fermés", metiers: ["snack"] },
    "ti-faim-samoussas": { fichier: 'assets/img/demos/ti-faim-samoussas.webp', mobile: false, alt: "Des samoussas dorés dans une barquette en carton, certains coupés en deux", metiers: ["snack"] },
    "traiteur-ambiance": { fichier: 'assets/img/demos/traiteur-ambiance.webp', mobile: false, alt: "Des mains qui pilent des épices dans un grand mortier, dans une cuisine créole", metiers: ["traiteur"] },
    "traiteur-hero": { fichier: 'assets/img/demos/traiteur-hero.webp', mobile: false, alt: "Des samoussas dorés et leur sauce, sur une feuille de bananier", metiers: ["traiteur"] },
    "traiteur-marche": { fichier: 'assets/img/demos/traiteur-marche.webp', mobile: false, alt: "Un gâteau, des fruits tropicaux et des fleurs sur une table de cuisine créole", metiers: ["traiteur"] },
    "traiteur-plat-cari": { fichier: 'assets/img/demos/traiteur-plat-cari.webp', mobile: false, alt: "Un cari de poulet servi dans un plat", metiers: ["traiteur"] },
    "traiteur-plat-rougail": { fichier: 'assets/img/demos/traiteur-plat-rougail.webp', mobile: false, alt: "Un rougail saucisse servi dans un plat", metiers: ["traiteur"] },
    "traiteur-plat-samoussas": { fichier: 'assets/img/demos/traiteur-plat-samoussas.webp', mobile: false, alt: "Des samoussas dorés et leur sauce, sur une feuille de bananier", metiers: ["traiteur"] },
    "villa-ambiance": { fichier: 'assets/img/demos/villa-ambiance.webp', mobile: false, alt: "Une grande villa entourée de jardins, vue du ciel au coucher du soleil", metiers: ["location"] },
    "villa-chambre-1": { fichier: 'assets/img/demos/villa-chambre-1.webp', mobile: false, alt: "Une chambre avec un lit à baldaquin ouvert sur une terrasse et la piscine", metiers: ["location"] },
    "villa-chambre-2": { fichier: 'assets/img/demos/villa-chambre-2.webp', mobile: false, alt: "Une chambre à baldaquin avec une baignoire ronde face au jardin tropical", metiers: ["location"] },
    "villa-chambre-3": { fichier: 'assets/img/demos/villa-chambre-3.webp', mobile: false, alt: "Une chambre à baldaquin ouverte sur la verdure, avec un hamac sur la terrasse", metiers: ["location"] },
    "villa-exterieur": { fichier: 'assets/img/demos/villa-exterieur.webp', mobile: false, alt: "Les fonds marins : du corail coloré et des poissons dans l'eau claire du lagon", metiers: ["location"] },
    "villa-hero": { fichier: 'assets/img/demos/villa-hero.webp', mobile: false, alt: "Une villa avec sa piscine à débordement face à l'océan, au coucher du soleil", metiers: ["location"] },
    "villa-quartier": { fichier: 'assets/img/demos/villa-quartier.webp', mobile: false, alt: "Une baie au coucher du soleil : plage, palmiers et montagnes", metiers: ["location"] },
    "villa-valeur-1": { fichier: 'assets/img/demos/villa-valeur-1.webp', mobile: false, alt: "Une piscine à débordement face à l'océan", metiers: ["location"] },
    "villa-valeur-2": { fichier: 'assets/img/demos/villa-valeur-2.webp', mobile: false, alt: "Une plage et un village au pied des montagnes", metiers: ["location"] },
    "villa-valeur-3": { fichier: 'assets/img/demos/villa-valeur-3.webp', mobile: false, alt: "Une chambre confortable aux grandes baies vitrées", metiers: ["location"] }
  };

  // Les photos du métier d'abord (accueil, puis les autres), puis toutes les photos restantes.
  function photosDuMetier(id) {
    var M = (typeof window !== 'undefined' && window.Createur && window.Createur.METIERS) ||
      (typeof require !== 'undefined' ? require('./metiers.js').METIERS : {});
    var m = M[id], tete = [];
    if (m && m.photos) tete = [m.photos.accueil].concat(m.photos.autres || []);
    var propres = Object.keys(PHOTOS).filter(function (k) { return PHOTOS[k].metiers.indexOf(id) !== -1 && tete.indexOf(k) === -1; });
    var reste = Object.keys(PHOTOS).filter(function (k) { return tete.indexOf(k) === -1 && propres.indexOf(k) === -1; });
    return tete.filter(function (k) { return PHOTOS[k]; }).concat(propres, reste);
  }

  var api = { PHOTOS: PHOTOS, photosDuMetier: photosDuMetier };
  if (typeof window !== 'undefined') {
    window.Createur = window.Createur || {};
    for (var cle in api) window.Createur[cle] = api[cle];
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
