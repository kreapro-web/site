/* Les 10 métiers du créateur et leur contenu d'exemple (fictif : noms, téléphones et prix inventés). */
(function () {
  'use strict';

  function h(jours, heures) { return { jours: jours, heures: heures }; }
  function p(nom, description, prix) { return { nom: nom, description: description, prix: prix }; }
  function q(question, reponse) { return { question: question, reponse: reponse }; }
  function a(titre, date, texte) { return { titre: titre, date: date, texte: texte }; }

  var METIERS = {
    restaurant: {
      nom: "Restaurant", presentoir: "resto", libelleServices: "La carte",
      exemple: {
        nom: "Ti Kaz Lontan",
        accroche: "Cuisine créole de saison, faite maison, sur la route de la mer",
        intro: "Chez nous, on cuisine comme à la maison : cari du jour, rougail et poisson du marché. Les produits viennent des producteurs de l'Ouest, et la carte change avec les saisons. Venez en famille ou entre amis, la varangue vous attend.",
        prenom: "Nadia", commune: "Saint-Paul", telephone: "0262 00 00 21",
        horaires: [h("Mardi - Samedi", "11 h 30 - 14 h et 18 h 30 - 21 h 30"), h("Dimanche", "11 h 30 - 15 h"), h("Lundi", "Fermé")],
        prestations: [
          p("Cari poulet péï", "Poulet fermier, riz, grains et rougail tomate", "14 €"),
          p("Rougail saucisses", "Saucisses fumées, riz blanc et brèdes", "13 €"),
          p("Poisson grillé du jour", "Sauce chien et légumes de saison", "18 €"),
          p("Samoussas maison", "Les six, avec une sauce piment douce", "6 €"),
          p("Salade de palmiste", "Cœur de palmiste, mangue verte, citron vert", "12 €"),
          p("Gâteau patate douce", "Servi tiède avec une boule de vanille", "6 €")
        ],
        actus: [
          a("Nouvelle carte de saison", "Décembre", "Les letchis arrivent à la carte : salade, dessert et punch maison."),
          a("Repas de famille sur réservation", "Novembre", "Une table pour 12 personnes ou plus se réserve par téléphone, avec un menu à partager.")
        ],
        faq: [
          q("Faut-il réserver ?", "Le week-end, oui : appelez-moi pour être sûr d'avoir une table."),
          q("Avez-vous des plats végétariens ?", "Oui, un cari de légumes et un rougail bringelles sont toujours à la carte."),
          q("Peut-on emporter les plats ?", "Oui, tous les plats se prennent à emporter, à commander par téléphone."),
          q("Acceptez-vous les cartes ?", "Oui, cartes bancaires et espèces.")
        ],
        apropos: "Je m'appelle Nadia. J'ai ouvert Ti Kaz Lontan après des années passées dans les cuisines de l'île. Je cuisine ce que ma grand-mère m'a appris, avec des produits que je vais chercher moi-même chaque matin. Ici, on prend le temps."
      },
      photos: { accueil: "resto-hero", autres: ["resto-ambiance", "resto-plat-cari", "resto-plat-poisson", "resto-plat-rougail"] }
    },

    snack: {
      nom: "Snack, bar", presentoir: "resto", libelleServices: "La carte",
      exemple: {
        nom: "Le Coin Piment",
        accroche: "Samoussas, américains et jus frais, à emporter ou sur la terrasse",
        intro: "Un snack de quartier où l'on mange vite et bien. Samoussas dorés à la commande, américains bien garnis, barquettes de cari et jus frais pressés. Le soir, la terrasse s'allume et le rhum arrangé sort.",
        prenom: "Julien", commune: "Saint-Louis", telephone: "0692 00 00 32",
        horaires: [h("Lundi - Samedi", "10 h - 21 h"), h("Dimanche", "16 h - 21 h")],
        prestations: [
          p("Samoussas (les 6)", "Poulet, fromage ou légumes, frits à la commande", "5 €"),
          p("Américain", "Baguette, steaks hachés, fromage fondu et frites", "8 €"),
          p("Barquette cari poulet", "Riz, lentilles et rougail tomate", "9 €"),
          p("Frites maison", "Un cornet avec deux sauces au choix", "4 €"),
          p("Jus frais", "Fruit de saison pressé : 33 cl", "3 €"),
          p("Rhum arrangé", "Vanille, ananas ou letchi : le verre", "5 €")
        ],
        actus: [
          a("Soirée match sur la terrasse", "Décembre", "Le match est sur grand écran, avec la formule samoussas et boisson."),
          a("Nouveau : les bonbons piment", "Novembre", "Préparés par mes soins, à croquer en sachet, avec le goût de chez nous.")
        ],
        faq: [
          q("Peut-on commander à l'avance ?", "Oui, appelez-moi et votre sac est prêt à votre arrivée."),
          q("Faites-vous la livraison ?", "Pas pour le moment : tout se prend sur place ou à emporter."),
          q("Y a-t-il des options sans viande ?", "Oui, samoussas légumes et barquette de lentilles."),
          q("Peut-on réserver la terrasse ?", "Pour un groupe, oui : appelez-moi quelques jours avant.")
        ],
        apropos: "Je suis Julien. Je tiens Le Coin Piment depuis cinq ans, dans la rue où j'ai grandi. J'aime les plats simples, bien faits, et les clients qui reviennent par habitude. Passez, je vous sers un jus frais."
      },
      photos: { accueil: "ti-faim-accueil", autres: ["le-fanal-accueil", "bouchon-volant-accueil", "ti-faim-barquette", "ti-faim-samoussas", "le-fanal-frites", "bouchon-volant-americain"] }
    },

    pizzeria: {
      nom: "Pizzeria", presentoir: "resto", libelleServices: "La carte",
      exemple: {
        nom: "Pizza Bois Noir",
        accroche: "Pizzas au feu de bois, pâte levée 48 heures, garnitures péï",
        intro: "La pâte repose deux jours, le four monte à 400 degrés et la pizza cuit en deux minutes. Les garnitures sont d'ici : poulet au cari, saucisse fumée, achards, boucané. À manger sur place, à emporter ou à commander d'avance.",
        prenom: "Karim", commune: "Saint-Leu", telephone: "0262 00 00 43",
        horaires: [h("Mercredi - Dimanche", "18 h - 22 h"), h("Lundi - Mardi", "Fermé")],
        prestations: [
          p("Margarita", "Tomate, mozzarella, basilic", "9 €"),
          p("Rougail", "Saucisse fumée, oignons verts, piment frais", "13 €"),
          p("Kari", "Poulet au cari, oignon rouge, coriandre", "13 €"),
          p("Boucanée", "Base crème, poitrine fumée, cœur de palmiste", "14 €"),
          p("Achards", "Achards de légumes et poivrons rôtis", "12 €"),
          p("Tiramisu", "Fait maison, café et cacao", "5 €")
        ],
        actus: [
          a("La pizza du mois", "Décembre", "Une pizza combava, thon et câpres, à la carte jusqu'à fin janvier."),
          a("Commande à emporter", "Novembre", "Appelez avant 19 h : votre pizza est chaude à l'heure choisie.")
        ],
        faq: [
          q("Combien de temps pour une pizza ?", "Comptez dix minutes sur place, un peu plus le week-end."),
          q("Pouvez-vous faire une pizza sans gluten ?", "Pas pour le moment : la pâte est préparée avec de la farine de blé."),
          q("Peut-on commander pour un groupe ?", "Oui, à partir de six pizzas, prévenez-moi la veille."),
          q("Faites-vous des pizzas végétariennes ?", "Oui : margarita, achards et une pizza du jour sans viande.")
        ],
        apropos: "Je suis Karim, pizzaïolo depuis quinze ans. J'ai monté mon four à bois près de Saint-Leu pour faire des pizzas qui ont du goût. La pâte, la sauce, tout est fait ici, chaque jour."
      },
      photos: { accueil: "four-des-hauts-accueil", autres: ["pizza-kamion-accueil", "kreol-pizza-accueil", "four-des-hauts-pizza", "kreol-pizza-pizza-cari", "pizza-kamion-four", "kreol-pizza-salle"] }
    },

    traiteur: {
      nom: "Traiteur, camion", presentoir: "traiteur", libelleServices: "La carte",
      exemple: {
        nom: "Case Lontan Traiteur",
        accroche: "Cari, rougail et samoussas pour vos repas de famille et vos fêtes",
        intro: "Je prépare chaque jour des plats créoles à emporter ou à livrer : caris, rougails, bouchons, samoussas. Pour un anniversaire, un mariage ou un repas d'entreprise, je compose avec vous un menu à votre goût, de dix à deux cents personnes.",
        prenom: "Marie-Line", commune: "Saint-Pierre", telephone: "0692 00 00 54",
        horaires: [h("Lundi - Samedi", "7 h - 18 h"), h("Dimanche", "Sur commande")],
        prestations: [
          p("Cari poulet (la part)", "Riz, grains et rougail", "8 €"),
          p("Rougail saucisses (la part)", "Riz et brèdes", "8 €"),
          p("Samoussas (la douzaine)", "Poulet, fromage ou légumes", "10 €"),
          p("Bouchons (les 12)", "Vapeur, avec sauce soja et piment", "9 €"),
          p("Menu fête (par personne)", "Entrée, plat, dessert : à partir de 18 personnes", "à partir de 22 €")
        ],
        actus: [
          a("Menus de fin d'année", "Décembre", "Les commandes sont ouvertes pour Noël et le nouvel an : réservez avant le 15."),
          a("Le camion sur le marché", "Novembre", "Je vous retrouve le samedi matin sur le marché, de 7 h à 12 h.")
        ],
        faq: [
          q("Livrez-vous à domicile ?", "Oui, dans un rayon de 20 km, à partir de dix parts."),
          q("Combien de temps à l'avance commander ?", "48 heures pour un repas, une semaine pour une fête."),
          q("Faites-vous des plats sans porc ?", "Oui, dites-le-moi à la commande, je prépare autrement."),
          q("Peut-on goûter avant de choisir ?", "Oui, passez au laboratoire, je vous fais goûter les plats.")
        ],
        apropos: "Je m'appelle Marie-Line. Depuis dix ans, je cuisine pour les fêtes et les repas de famille. Mon camion sillonne le Sud, et mon laboratoire est à Saint-Pierre. Chaque plat est fait le jour même."
      },
      photos: { accueil: "traiteur-hero", autres: ["traiteur-plat-cari", "traiteur-plat-rougail", "traiteur-plat-samoussas", "traiteur-ambiance", "traiteur-marche", "bouchon-volant-samoussas"] }
    },

    gite: {
      nom: "Gîte, chambres d'hôtes", presentoir: "gite", libelleServices: "Les chambres",
      exemple: {
        nom: "Kaz Vanille",
        accroche: "Trois chambres dans une case créole, au calme, avec petit-déjeuner",
        intro: "Une vieille case créole à lambrequins, entourée d'un jardin de letchis et de brèdes. Trois chambres simples et confortables, un petit-déjeuner maison servi sur la varangue et, sur réservation, une table d'hôtes le soir.",
        prenom: "Sylvie", commune: "Salazie", telephone: "0262 00 00 65",
        horaires: [h("Arrivée", "À partir de 15 h"), h("Départ", "Avant 11 h"), h("Accueil", "Tous les jours, 8 h - 20 h")],
        prestations: [
          p("Chambre Goyavier", "Lit double, armoire ancienne, vue sur le manguier", "80 € la nuit"),
          p("Chambre Letchi", "Lit à baldaquin, accès direct à la varangue", "90 € la nuit"),
          p("Chambre Famille", "Un lit double et deux lits simples", "120 € la nuit"),
          p("Petit-déjeuner", "Pain, confitures maison, fruits, café", "inclus"),
          p("Table d'hôtes", "Cari du jour, sur réservation la veille", "25 € par personne")
        ],
        actus: [
          a("Les letchis sont mûrs", "Décembre", "Le jardin est plein de fruits : vous les trouverez à la table du petit-déjeuner."),
          a("Randonnée au départ de la case", "Novembre", "Un sentier part du jardin et rejoint la rivière en une heure de marche.")
        ],
        faq: [
          q("Peut-on venir avec des enfants ?", "Oui, avec plaisir : la chambre Famille est faite pour cela."),
          q("Y a-t-il du réseau et du wifi ?", "Le wifi fonctionne dans la salle commune, le réseau mobile est correct."),
          q("Comment arriver à la case ?", "Je vous envoie le plan et mon numéro à la réservation, je vous attends."),
          q("Que se passe-t-il si je dois annuler ?", "Prévenez-moi : une annulation à plus de sept jours n'est pas facturée.")
        ],
        apropos: "Je m'appelle Sylvie. La case a appartenu à ma famille, je l'ai rénovée pour recevoir des voyageurs. Je vous accueille moi-même, je prépare le petit-déjeuner et je vous conseille les balades autour de Salazie."
      },
      photos: { accueil: "kaz-bardeaux-accueil", autres: ["gite-ti-sentier-accueil", "kaz-bardeaux-varangue", "kaz-bardeaux-chambre-goyavier", "kaz-bardeaux-petit-dejeuner", "gite-ti-sentier-gite", "kaz-bardeaux-jardin"] }
    },

    location: {
      nom: "Location, villa", presentoir: "gite", libelleServices: "Les logements",
      exemple: {
        nom: "Villa Filao Bleu",
        accroche: "Studios et villa à deux pas du lagon, pour des vacances sans souci",
        intro: "Des logements propres et lumineux, à quelques minutes à pied de la plage. Chaque studio a sa kitchenette et sa terrasse. Pour les familles, la villa dispose d'une piscine et de trois chambres. Je vous remets les clés et je reste joignable tout le séjour.",
        prenom: "Éric", commune: "L'Hermitage", telephone: "0692 00 00 76",
        horaires: [h("Arrivée", "15 h - 19 h"), h("Départ", "Avant 10 h"), h("Contact", "Tous les jours, 8 h - 20 h")],
        prestations: [
          p("Studio Corail", "Lit double, kitchenette, terrasse sur les filaos", "75 € la nuit"),
          p("Studio Filao", "Lit double et canapé-lit, table à manger", "85 € la nuit"),
          p("Studio Récif", "Lit double, balcon sur les arbres", "70 € la nuit"),
          p("Villa avec piscine", "Trois chambres, jardin, jusqu'à 6 personnes", "260 € la nuit"),
          p("Ménage de fin de séjour", "Linge de maison et nettoyage", "40 €")
        ],
        actus: [
          a("Calendrier ouvert pour l'été", "Décembre", "Les réservations de janvier à mars sont ouvertes, avec un tarif de bienvenue."),
          a("Nouvelle terrasse au studio Filao", "Novembre", "Une terrasse plus grande, avec transats, face aux filaos.")
        ],
        faq: [
          q("À quelle distance est la plage ?", "Comptez cinq minutes à pied pour rejoindre le lagon."),
          q("Le linge est-il fourni ?", "Oui, draps et serviettes sont fournis pour tout le séjour."),
          q("Acceptez-vous les animaux ?", "Pas dans les studios. Pour la villa, appelez-moi pour en parler."),
          q("Quelle durée minimale de séjour ?", "Trois nuits, et sept nuits pendant les vacances scolaires.")
        ],
        apropos: "Je suis Éric. Je loue mes logements moi-même, sans intermédiaire, pour que vous ayez un contact direct. Je connais bien le coin : plages, restaurants et bons plans, je vous les partage avec plaisir."
      },
      photos: { accueil: "quatre-benitiers-accueil", autres: ["quatre-benitiers-residence", "quatre-benitiers-studio-corail", "quatre-benitiers-terrasse", "villa-hero", "villa-chambre-1", "villa-exterieur"] }
    },

    commerce: {
      nom: "Commerce", presentoir: "commerce", libelleServices: "Les produits",
      exemple: {
        nom: "Épicerie Pei Bio",
        accroche: "Les produits des producteurs de l'île, en direct et sans détour",
        intro: "Une petite épicerie où je rassemble ce que cultivent et fabriquent les producteurs réunionnais : confitures, miel, épices, huiles et fruits de saison. Je connais chacun d'eux, et je vous dis d'où vient ce que vous achetez.",
        prenom: "Corinne", commune: "Saint-Denis", telephone: "0262 00 00 87",
        horaires: [h("Lundi - Vendredi", "8 h - 18 h"), h("Samedi", "8 h - 13 h"), h("Dimanche", "Fermé")],
        prestations: [
          p("Confiture de letchi", "Pot de 250 g, faite à la bassine", "6 €"),
          p("Confiture de passion", "Pot de 250 g, peu sucrée", "6 €"),
          p("Miel de la montagne", "Pot de 250 g, récolte locale", "9 €"),
          p("Huile de coco", "Flacon de 25 cl, première pression", "8 €"),
          p("Épices en bocal", "Curcuma, safran péï, piment : le bocal", "4 €"),
          p("Panier du producteur", "Fruits et légumes de la semaine", "15 €")
        ],
        actus: [
          a("Les confitures de Noël", "Décembre", "Coffrets de trois pots, à offrir : letchi, passion et ananas."),
          a("Nouveau producteur de miel", "Novembre", "Un apiculteur des Hauts rejoint l'épicerie avec un miel de forêt.")
        ],
        faq: [
          q("Vos produits sont-ils tous bio ?", "Beaucoup le sont, et c'est écrit sur l'étiquette de chaque produit."),
          q("Peut-on commander à l'avance ?", "Oui, appelez-moi et votre commande vous attend au comptoir."),
          q("Faites-vous des coffrets cadeaux ?", "Oui, à composer selon votre budget, je les prépare sous deux jours."),
          q("Livrez-vous ?", "À Saint-Denis, oui, pour toute commande à partir de 30 €.")
        ],
        apropos: "Je m'appelle Corinne. J'ai ouvert cette épicerie pour faire connaître ceux qui travaillent la terre ici. Je goûte tout avant de le mettre en rayon, et j'aime raconter l'histoire des produits."
      },
      photos: { accueil: "epicerie-hero", autres: ["epicerie-interieur", "epicerie-bocaux", "epicerie-miel", "epicerie-confiture-letchi", "epicerie-producteurs"] }
    },

    coiffure: {
      nom: "Coiffure, beauté", presentoir: "coiffure", libelleServices: "Les tarifs",
      exemple: {
        nom: "Salon Fleur de Sel",
        accroche: "Coupes, couleurs et soins, dans un salon chaleureux au cœur de la ville",
        intro: "Un salon où l'on prend le temps : un conseil pour votre coupe, une couleur qui vous ressemble, des soins pour des cheveux en pleine santé. Les produits sont choisis avec soin, et vous repartez détendu.",
        prenom: "Laetitia", commune: "Saint-Pierre", telephone: "0262 00 00 98",
        horaires: [h("Mardi - Vendredi", "9 h - 18 h"), h("Samedi", "8 h - 17 h"), h("Dimanche - Lundi", "Fermé")],
        prestations: [
          p("Coupe femme", "Shampoing, coupe et coiffage", "à partir de 35 €"),
          p("Coupe homme", "Shampoing, coupe et finition", "22 €"),
          p("Coloration", "Racines ou longueurs, produits doux", "à partir de 45 €"),
          p("Balayage", "Éclaircissement naturel, soin inclus", "à partir de 80 €"),
          p("Soin profond", "Masque et massage du cuir chevelu", "25 €"),
          p("Coiffure de fête", "Chignon ou ondulations, sur rendez-vous", "à partir de 50 €")
        ],
        actus: [
          a("Offre de fin d'année", "Décembre", "Un soin offert pour toute coloration réservée avant les fêtes."),
          a("De nouveaux produits en boutique", "Novembre", "Des soins aux huiles locales, en vente au salon.")
        ],
        faq: [
          q("Faut-il prendre rendez-vous ?", "C'est préférable, surtout le samedi : appelez-moi ou passez au salon."),
          q("Combien de temps dure une coloration ?", "Comptez environ deux heures, soin compris."),
          q("Travaillez-vous tous les types de cheveux ?", "Oui, cheveux lisses, bouclés ou crépus : je m'adapte."),
          q("Puis-je annuler mon rendez-vous ?", "Oui, prévenez-moi la veille, c'est tout ce que je demande.")
        ],
        apropos: "Je suis Laetitia, coiffeuse depuis dix-sept ans. J'ai ouvert mon salon pour travailler à mon rythme, avec des produits que j'aime et des clientes que je suis depuis des années. On se sent bien ici, je veille à cela."
      },
      photos: { accueil: "coiffure-hero", autres: ["coiffure-ambiance", "coiffure-coupe", "coiffure-coloration", "coiffure-produits", "coiffure-decoration"] }
    },

    artisan: {
      nom: "Artisan", presentoir: "artisan", libelleServices: "Les prestations",
      exemple: {
        nom: "Plomberie Vidal",
        accroche: "Dépannage, installation et rénovation, par un artisan de proximité",
        intro: "Une fuite, un chauffe-eau en panne, une salle de bain à refaire : j'interviens vite et proprement, avec un devis clair avant de commencer. Je travaille seul, donc c'est toujours moi qui viens chez vous.",
        prenom: "Thierry", commune: "Saint-Pierre", telephone: "0692 00 00 19",
        horaires: [h("Lundi - Vendredi", "7 h - 18 h"), h("Samedi", "7 h - 12 h"), h("Urgences", "Sur appel, tous les jours")],
        prestations: [
          p("Dépannage fuite", "Recherche et réparation, intervention rapide", "dès 70 €"),
          p("Chauffe-eau", "Pose ou remplacement, mise en service", "sur devis"),
          p("Robinetterie", "Installation d'un mitigeur, d'un évier, d'une vasque", "dès 90 €"),
          p("Salle de bain", "Rénovation complète, de la dépose à la finition", "sur devis"),
          p("Débouchage", "Canalisations, siphons et colonnes", "dès 80 €")
        ],
        actus: [
          a("Remplacer son chauffe-eau avant l'été", "Décembre", "Je propose un contrôle gratuit pour savoir s'il tiendra la saison chaude."),
          a("Un chantier de salle de bain terminé", "Novembre", "Vasque, douche et robinetterie neuves en trois jours, à Saint-Pierre.")
        ],
        faq: [
          q("Le devis est-il gratuit ?", "Oui, je me déplace et je vous donne un prix avant de commencer."),
          q("Intervenez-vous le week-end ?", "Pour une urgence, oui : appelez-moi, je vous réponds vite."),
          q("Quelle zone couvrez-vous ?", "Le Sud, de Saint-Pierre à Saint-Joseph, et jusqu'à l'Entre-Deux."),
          q("Êtes-vous assuré ?", "Oui, je suis assuré, et je peux vous remettre une attestation.")
        ],
        apropos: "Je m'appelle Thierry, plombier depuis vingt ans. Je me suis mis à mon compte pour travailler comme je l'entends : honnête, soigné et à l'heure. Mes clients me rappellent d'une année sur l'autre, c'est ma fierté."
      },
      photos: { accueil: "plombier-hero", autres: ["plombier-service-1", "plombier-service-2", "plombier-service-4"] }
    },

    conseil: {
      nom: "Conseil, profession libérale", presentoir: "conseil", libelleServices: "Les prestations",
      exemple: {
        nom: "Cabinet Horizon Conseil",
        accroche: "Un regard clair sur votre activité, pour décider avec méthode",
        intro: "J'accompagne les dirigeants de petites entreprises qui veulent y voir plus clair : un diagnostic, un plan d'action, puis un suivi à votre rythme. Pas de jargon, juste des étapes concrètes et des décisions que vous prenez en confiance.",
        prenom: "Anne", commune: "Saint-Denis", telephone: "0262 00 00 30",
        horaires: [h("Lundi - Vendredi", "9 h - 17 h"), h("Rendez-vous", "Au cabinet, chez vous ou en visio")],
        prestations: [
          p("Premier échange", "Quarante-cinq minutes pour comprendre votre besoin", "offert"),
          p("Diagnostic", "État des lieux de votre activité et pistes d'amélioration", "à partir de 450 €"),
          p("Plan d'action", "Priorités, calendrier et indicateurs de suivi", "à partir de 600 €"),
          p("Accompagnement mensuel", "Une rencontre par mois et un appui entre deux", "dès 300 € par mois"),
          p("Atelier d'équipe", "Une demi-journée pour aligner votre équipe", "sur devis")
        ],
        actus: [
          a("Préparer son année 2027", "Décembre", "Trois questions à se poser avant de fixer ses objectifs de l'année."),
          a("Un atelier pour les dirigeants", "Novembre", "Une matinée pour revoir ses priorités, ouverte à six personnes.")
        ],
        faq: [
          q("Comment se passe le premier rendez-vous ?", "Nous parlons de votre activité, puis je vous dis si je peux vous aider."),
          q("Combien de temps dure un accompagnement ?", "En général de trois à six mois, selon votre besoin."),
          q("Travaillez-vous avec les indépendants ?", "Oui, avec les indépendants comme avec les petites entreprises."),
          q("Mes informations restent-elles confidentielles ?", "Toujours : tout ce que vous me confiez reste entre nous.")
        ],
        apropos: "Je suis Anne. Après quinze ans en entreprise, j'ai créé mon cabinet pour aider les dirigeants à prendre de bonnes décisions. Je travaille seule, avec une méthode simple, et je reste à vos côtés jusqu'au résultat."
      },
      photos: { accueil: "conseil-methode", autres: [] }
    }
  };

  var api = { METIERS: METIERS };
  if (typeof window !== 'undefined') {
    window.Createur = window.Createur || {};
    for (var cle in api) window.Createur[cle] = api[cle];
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
