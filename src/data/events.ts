// Contenu du musée : 44 articles sur 32 années (texte v3 de l'équipe contenu, `musee_2046_articles_v3.txt`).
// FICHIER GÉNÉRÉ : corriger contenu/contenu_par_annee.json puis lancer contenu/generer_events.py (voir README).
// Images : une par paragraphe (4 max par article), pixel art 1280×720 dans le bucket S3,
// sous `musee/` : `mediaUrl('musee/' + paragraphe.image)`. Une image peut couvrir plusieurs paragraphes.
// Années sans article (2009, 2010, 2013, 2014, 2017, 2018, 2019, 2023, 2025) : fiche de culture pop et fun facts (popculture.ts).

export interface EventParagraph {
  text: string
  image: string // chemin relatif à musee/ dans le bucket
}

export interface EventChapter {
  id: string
  title: string
  kind: 'reel' | 'anticipation' // [R] fait réel, [F] anticipation
  secret?: boolean // salle secrète (la Jalapéine) : bonus de la fiche
  exit?: boolean // article de la sortie
  paragraphs: EventParagraph[]
}

export interface EventEntry {
  short: string // titre court (plaque de la salle)
  title: string // titre complet (cartel)
  chapters: EventChapter[]
}

export const EVENTS: Record<number, EventEntry> = {
  2006: {
    short: "Twitter : le monde en 140 caractères",
    title: "Twitter : le monde en 140 caractères",
    chapters: [
      { id: "01-2006-twitter-le-monde-en-140-caracteres", title: "Twitter : le monde en 140 caractères", kind: "reel", paragraphs: [
        { text: "Le 21 mars 2006, Jack Dorsey publie le premier message d'un petit service qu'il développe avec Biz Stone, Evan Williams et Noah Glass. L'idée tient en une phrase : dire ce que l'on fait, tout de suite, en quelques mots. La limite de 140 caractères, héritée des contraintes du SMS, aurait pu être un défaut. Elle devient la signature du réseau.", image: "images/01-2006-twitter-le-monde-en-140-caracteres/1.png" },
        { text: "Ouvert au public à l'été 2006, Twitter change peu à peu la circulation de l'information. Un témoin sur place peut publier avant les journalistes. En 2007, un utilisateur, Chris Messina, propose d'utiliser le symbole # pour regrouper les messages : le mot-dièse est né, et il sortira vite du réseau pour envahir les affiches, les plateaux de télévision et les conversations.", image: "images/01-2006-twitter-le-monde-en-140-caracteres/2.png" },
        { text: "Cette rapidité a deux visages. Elle permet d'alerter, d'organiser l'entraide, de donner une voix à des personnes que l'on n'écoutait pas. Elle propage aussi les rumeurs, les insultes et les fausses informations à la même vitesse.", image: "images/01-2006-twitter-le-monde-en-140-caracteres/3.png" },
        { text: "En 2023, Twitter est rebaptisé X. Mais son héritage demeure : l'habitude de commenter le monde en direct, à des millions de voix à la fois.", image: "images/01-2006-twitter-le-monde-en-140-caracteres/4.png" },
      ] },
    ],
  },
  2007: {
    short: "L'iPhone : Internet entre dans la poche",
    title: "L'iPhone : Internet entre dans la poche",
    chapters: [
      { id: "02-2007-l-iphone-internet-entre-dans-la-po", title: "L'iPhone : Internet entre dans la poche", kind: "reel", paragraphs: [
        { text: "Le 9 janvier 2007, à San Francisco, Steve Jobs monte sur scène et annonce qu'Apple va présenter trois appareils : un baladeur à grand écran, un téléphone et un outil pour naviguer sur Internet. Il répète la liste, puis révèle qu'il s'agit d'un seul objet. L'iPhone est né.", image: "images/02-2007-l-iphone-internet-entre-dans-la-po/1.png" },
        { text: "Les téléphones connectés existaient déjà. La rupture vient de la manière de s'en servir. Plus de clavier physique occupant la moitié de la façade, plus de stylet : un grand écran tactile que l'on commande avec les doigts. On agrandit une photo en écartant deux doigts, on fait défiler une page d'un simple geste. Un enfant comprend en quelques secondes.", image: "images/02-2007-l-iphone-internet-entre-dans-la-po/2.png" },
        { text: "Mis en vente aux États-Unis le 29 juin 2007, puis en France à l'automne, l'appareil est cher et imparfait. En 2008 arrive l'App Store, une boutique où des développeurs du monde entier peuvent proposer leurs applications. C'est là que tout s'accélère. La carte, l'appareil photo, la banque, le jeu, le billet de train : tout se retrouve dans le même rectangle de verre.", image: "images/02-2007-l-iphone-internet-entre-dans-la-po/3.png" },
        { text: "Les concurrents suivent, notamment avec le système Android, et le smartphone se répand sur tous les continents. Dans des régions où les lignes fixes étaient rares, il devient souvent le premier accès à Internet. Les réseaux sociaux, jusque-là consultés sur ordinateur, accompagnent désormais chacun du réveil au coucher.", image: "images/02-2007-l-iphone-internet-entre-dans-la-po/4.png" },
        { text: "Cette révolution pose aussi des questions qui traverseront tout le musée : attention captée en permanence, collecte des données personnelles, dépendance aux composants électroniques fabriqués dans quelques usines seulement. Gardez ce dernier point en mémoire. Il pèsera très lourd en 2029.", image: "images/02-2007-l-iphone-internet-entre-dans-la-po/4.png" },
      ] },
      { id: "03-2007-la-premiere-nuit-de-l-info", title: "La première Nuit de l'Info", kind: "reel", paragraphs: [
        { text: "En 2007, des enseignants de Mulhouse et de Sophia Antipolis lancent un pari un peu fou : réunir des étudiants en informatique pour qu'ils conçoivent une application en une seule nuit. Pas un examen, pas un cours. Un sujet commun, des défis proposés par des partenaires, une échéance au petit matin.", image: "images/03-2007-la-premiere-nuit-de-l-info/1.png" },
        { text: "Cette première édition rassemble 202 étudiants. Il faut se répartir les rôles, choisir ses défis, coder, dessiner, tester, se tromper, recommencer. Vers trois heures du matin, les idées brillantes du début de soirée se heurtent à la réalité. C'est souvent là que l'équipe se révèle.", image: "images/03-2007-la-premiere-nuit-de-l-info/2.png" },
        { text: "Le succès ne tient pas à un grand siège central : l'événement est décentralisé, porté par des bénévoles et par les établissements qui ouvrent leurs salles. Chaque site a son ambiance, ses habitudes, ses réserves de café.", image: "images/03-2007-la-premiere-nuit-de-l-info/3.png" },
        { text: "En 2019, pour sa treizième édition, la Nuit réunit plus de 4 000 participants venus de 110 écoles, autour d'une cinquantaine de défis. En 2026, elle fête sa vingtième édition.", image: "images/03-2007-la-premiere-nuit-de-l-info/4.png" },
        { text: "Vous la visitez peut-être en ce moment même, à quelques heures du rendu. Alors, un conseil venu de 2046 : sauvegardez, buvez de l'eau, et déployez avant qu'il soit trop tard.", image: "images/03-2007-la-premiere-nuit-de-l-info/4.png" },
      ] },
    ],
  },
  2008: {
    short: "Pékin : un géant de 19 ans entre en scène",
    title: "Pékin : un géant de 19 ans entre en scène",
    chapters: [
      { id: "04-2008-pekin-un-geant-de-19-ans-entre-en", title: "Pékin : un géant de 19 ans entre en scène", kind: "reel", paragraphs: [
        { text: "Aux Jeux olympiques de Pékin, en août 2008, un judoka français de 19 ans se présente chez les poids lourds, la catégorie des plus de 100 kg. Teddy Riner, né en Guadeloupe en avril 1989 et formé en région parisienne, n'est déjà plus un inconnu : l'année précédente, il est devenu champion du monde.", image: "images/04-2008-pekin-un-geant-de-19-ans-entre-en/1.png" },
        { text: "L'attente est immense. En quart de finale, l'Ouzbek Abdullo Tangriev l'arrête. Le rêve d'or s'envole. Pour beaucoup de jeunes athlètes, la compétition serait terminée dans la tête avant de l'être sur le tapis.", image: "images/04-2008-pekin-un-geant-de-19-ans-entre-en/2.png" },
        { text: "Riner repart par les repêchages et remporte ses combats suivants. Au bout de la journée, il décroche la médaille de bronze.", image: "images/04-2008-pekin-un-geant-de-19-ans-entre-en/3.png" },
        { text: "Sur le moment, il est surtout déçu de ne pas être au sommet. Avec le recul, cette médaille raconte quelque chose d'essentiel : la capacité de se relever quelques heures après une défaite, et de transformer une déception en moteur.", image: "images/04-2008-pekin-un-geant-de-19-ans-entre-en/4.png" },
        { text: "Quatre ans plus tard, à Londres, il aura une revanche à prendre sur le destin. La suite se trouve quelques salles plus loin.", image: "images/04-2008-pekin-un-geant-de-19-ans-entre-en/4.png" },
      ] },
    ],
  },
  2011: {
    short: "Fukushima : quand la terre et la mer frappent",
    title: "Fukushima : quand la terre et la mer frappent",
    chapters: [
      { id: "05-2011-fukushima-quand-la-terre-et-la-mer", title: "Fukushima : quand la terre et la mer frappent", kind: "reel", paragraphs: [
        { text: "Le 11 mars 2011, un séisme de magnitude 9 se produit au large du nord-est du Japon. C'est l'un des plus puissants jamais mesurés. Les normes de construction japonaises permettent à de nombreux bâtiments de tenir, mais un tsunami suit. Par endroits, l'eau franchit les digues et emporte des quartiers entiers. Environ 18 000 personnes sont mortes ou portées disparues.", image: "images/05-2011-fukushima-quand-la-terre-et-la-mer/1.png" },
        { text: "À la centrale nucléaire de Fukushima Daiichi, la vague noie les équipements qui assurent le refroidissement des réacteurs. Trois cœurs entrent en fusion, des explosions soufflent des bâtiments et des matières radioactives s'échappent. L'accident est classé au niveau 7, le plus élevé de l'échelle internationale. Plus de 150 000 habitants quittent leur domicile.", image: "images/05-2011-fukushima-quand-la-terre-et-la-mer/2.png" },
        { text: "Face à la catastrophe, des employés, des pompiers, des militaires et des bénévoles se relaient. Des habitants organisent l'entraide dans les refuges. La reconstruction prendra des années, et le démantèlement de la centrale, des décennies.", image: "images/05-2011-fukushima-quand-la-terre-et-la-mer/3.png" },
        { text: "Dans de nombreux pays, la sûreté des installations nucléaires est réexaminée. Certains décident de sortir de cette énergie, d'autres de renforcer les protections.", image: "images/05-2011-fukushima-quand-la-terre-et-la-mer/4.png" },
        { text: "La leçon exposée dans cette salle n'est pas celle d'une victoire. C'est celle d'une société qui apprend, parfois très durement, à prévoir l'imprévisible.", image: "images/05-2011-fukushima-quand-la-terre-et-la-mer/4.png" },
      ] },
    ],
  },
  2012: {
    short: "Le boson de Higgs : cinquante ans d'attente",
    title: "Le boson de Higgs : cinquante ans d'attente",
    chapters: [
      { id: "06-2012-le-boson-de-higgs-cinquante-ans-d", title: "Le boson de Higgs : cinquante ans d'attente", kind: "reel", paragraphs: [
        { text: "Le 4 juillet 2012, au CERN, près de Genève, une salle comble retient son souffle. Les équipes de deux grandes expériences, ATLAS et CMS, annoncent avoir observé une nouvelle particule. Elle correspond au boson de Higgs, recherché depuis près d'un demi-siècle.", image: "images/06-2012-le-boson-de-higgs-cinquante-ans-d/1.png" },
        { text: "En 1964, plusieurs physiciens, dont Robert Brout, François Englert et Peter Higgs, avaient proposé un mécanisme expliquant pourquoi certaines particules élémentaires possèdent une masse. Imaginez un champ présent partout dans l'Univers : plus une particule interagit avec lui, plus elle est lourde. Le boson est la trace observable de ce champ.", image: "images/06-2012-le-boson-de-higgs-cinquante-ans-d/2.png" },
        { text: "Pour le débusquer, il a fallu construire le LHC, un anneau souterrain de 27 kilomètres où des protons se percutent à une vitesse proche de celle de la lumière. Des milliers de scientifiques et d'ingénieurs de nombreux pays ont analysé des quantités gigantesques de collisions pour isoler quelques signaux.", image: "images/06-2012-le-boson-de-higgs-cinquante-ans-d/3.png" },
        { text: "En 2013, François Englert et Peter Higgs reçoivent le prix Nobel de physique.", image: "images/06-2012-le-boson-de-higgs-cinquante-ans-d/4.png" },
        { text: "La découverte complète un édifice appelé le Modèle standard, mais ne répond pas à tout. La matière noire, par exemple, reste un mystère. Elle attendra la fin de votre visite.", image: "images/06-2012-le-boson-de-higgs-cinquante-ans-d/4.png" },
      ] },
      { id: "07-2012-londres-la-premiere-couronne", title: "Londres : la première couronne", kind: "reel", paragraphs: [
        { text: "Quatre ans après le bronze de Pékin, Teddy Riner arrive aux Jeux de Londres avec un statut différent. Plusieurs fois champion du monde, il est le grand favori des poids lourds. Être favori n'a rien de confortable : chaque adversaire a étudié ses habitudes, et toute autre couleur que l'or sera vécue comme un échec.", image: "images/07-2012-londres-la-premiere-couronne/1.png" },
        { text: "Le judo se joue en quelques secondes d'inattention. Il faut saisir le kimono, déséquilibrer, résister, ne pas s'exposer. Avec ses 2,04 mètres, Riner impose sa garde, mais la taille ne suffit pas : à ce niveau, la technique, la patience et la tête font la différence.", image: "images/07-2012-londres-la-premiere-couronne/2.png" },
        { text: "Il franchit les tours un à un. En finale, face au Russe Alexander Mikhaylin, il maîtrise le combat et l'emporte. À 23 ans, il est champion olympique.", image: "images/07-2012-londres-la-premiere-couronne/3.png" },
        { text: "Cette victoire change sa place dans le sport français. Le judo, déjà très populaire dans les clubs, trouve un visage connu bien au-delà des tatamis. Des milliers d'enfants nouent leur première ceinture en pensant à lui.", image: "images/07-2012-londres-la-premiere-couronne/4.png" },
        { text: "Pour Riner, ce n'est pas une arrivée. Entre 2010 et 2020, il va construire une série d'invincibilité de 154 combats.", image: "images/07-2012-londres-la-premiere-couronne/4.png" },
      ] },
      { id: "08-2012-crispr-des-ciseaux-pour-l-adn", title: "CRISPR : des ciseaux pour l'ADN", kind: "reel", paragraphs: [
        { text: "En 2012, deux chercheuses, la Française Emmanuelle Charpentier et l'Américaine Jennifer Doudna, publient avec leurs collègues un article qui va bouleverser la biologie. Elles montrent qu'un système de défense découvert chez des bactéries, appelé CRISPR-Cas9, peut être programmé pour couper l'ADN à un endroit choisi.", image: "images/08-2012-crispr-des-ciseaux-pour-l-adn/1.png" },
        { text: "Chez la bactérie, ce système garde la mémoire de virus déjà rencontrés et les découpe lorsqu'ils reviennent. En laboratoire, il suffit de fournir un petit guide d'ARN pour indiquer à la protéine Cas9 la séquence visée. L'outil est plus simple, plus rapide et moins coûteux que les méthodes précédentes.", image: "images/08-2012-crispr-des-ciseaux-pour-l-adn/2.png" },
        { text: "Les laboratoires du monde entier s'en emparent. On l'utilise pour comprendre le rôle des gènes, améliorer des plantes et chercher des traitements. En 2020, Charpentier et Doudna reçoivent le prix Nobel de chimie. Fin 2023, un premier traitement fondé sur CRISPR est autorisé contre des maladies héréditaires du sang.", image: "images/08-2012-crispr-des-ciseaux-pour-l-adn/3.png" },
        { text: "La puissance de ces ciseaux impose des limites. Modifier les cellules d'un malade n'a pas les mêmes conséquences que modifier un embryon, dont les changements pourraient se transmettre. Où s'arrêter ? La question reviendra en 2046, avec le projet Prométhée.", image: "images/08-2012-crispr-des-ciseaux-pour-l-adn/4.png" },
      ] },
    ],
  },
  2015: {
    short: "L'Accord de Paris : un cap commun pour le climat",
    title: "L'Accord de Paris : un cap commun pour le climat",
    chapters: [
      { id: "09-2015-l-accord-de-paris-un-cap-commun-po", title: "L'Accord de Paris : un cap commun pour le climat", kind: "reel", paragraphs: [
        { text: "Le 12 décembre 2015, au Bourget, un coup de marteau déclenche une ovation. Après deux semaines de négociations à la COP21, les délégations adoptent l'Accord de Paris.", image: "images/09-2015-l-accord-de-paris-un-cap-commun-po/1.png" },
        { text: "L'objectif : contenir le réchauffement bien en dessous de 2 °C par rapport à l'ère préindustrielle, et poursuivre les efforts pour le limiter à 1,5 °C. Quelques dixièmes de degré peuvent sembler minuscules. À l'échelle de la planète, ils changent la fréquence des canicules, la montée des mers, la survie des récifs coralliens et les récoltes.", image: "images/09-2015-l-accord-de-paris-un-cap-commun-po/2.png" },
        { text: "La méthode est originale. Chaque pays définit sa propre contribution, la publie, puis est invité à la renforcer régulièrement. Les pays les plus riches s'engagent aussi à aider financièrement les plus vulnérables. L'accord entre en vigueur dès novembre 2016, avec une rapidité rare pour un texte international.", image: "images/09-2015-l-accord-de-paris-un-cap-commun-po/3.png" },
        { text: "Ses faiblesses sont connues : les engagements ne suffisent pas toujours, et aucun gendarme mondial ne peut contraindre un État à tenir parole. Les émissions n'ont pas disparu par magie.", image: "images/09-2015-l-accord-de-paris-un-cap-commun-po/4.png" },
        { text: "Pourquoi l'exposer dans un musée des réussites ? Parce que presque tous les pays du monde ont reconnu, ensemble, un même problème et un même horizon. C'est un point de départ, pas une ligne d'arrivée. Chaque dixième de degré évité compte, et les générations qui visiteront ce musée jugeront sur les actes.", image: "images/09-2015-l-accord-de-paris-un-cap-commun-po/4.png" },
      ] },
    ],
  },
  2016: {
    short: "Rio : confirmer, le plus difficile",
    title: "Rio : confirmer, le plus difficile",
    chapters: [
      { id: "10-2016-rio-confirmer-le-plus-difficile", title: "Rio : confirmer, le plus difficile", kind: "reel", paragraphs: [
        { text: "En août 2016, Teddy Riner entre dans le stade Maracanã en tête de la délégation française : il en est le porte-drapeau. L'honneur est grand, la pression aussi.", image: "images/10-2016-rio-confirmer-le-plus-difficile/1.png" },
        { text: "Depuis son titre de Londres, il est l'homme à battre chez les poids lourds. Gagner une première fois demande de dépasser les autres. Gagner de nouveau demande de rester motivé après avoir déjà tout obtenu, de soigner son corps, de renouveler son judo alors que le monde entier l'analyse.", image: "images/10-2016-rio-confirmer-le-plus-difficile/2.png" },
        { text: "Aux Jeux de Rio, ses adversaires multiplient les stratégies pour casser son rythme. La finale l'oppose au Japonais Hisayoshi Harasawa. Le combat est tactique, serré, loin de la démonstration. Riner le contrôle et décroche son deuxième titre olympique.", image: "images/10-2016-rio-confirmer-le-plus-difficile/3.png" },
        { text: "Cette salle parle d'une réussite moins spectaculaire que la première fois : la régularité. Derrière quelques minutes sur le tapis se cachent des années d'entraînement, des blessures soignées, des matins sans envie et une équipe entière qui travaille dans l'ombre.", image: "images/10-2016-rio-confirmer-le-plus-difficile/4.png" },
        { text: "Dans le labyrinthe, ce titre ouvre un tir puissant. Dans la vie réelle, il a surtout installé Riner parmi les plus grands judokas de l'histoire.", image: "images/10-2016-rio-confirmer-le-plus-difficile/4.png" },
      ] },
    ],
  },
  2020: {
    short: "Covid-19 : le monde à l'arrêt, la science en course",
    title: "Covid-19 : le monde à l'arrêt, la science en course",
    chapters: [
      { id: "11-2020-covid-19-le-monde-a-l-arret-la-sci", title: "Covid-19 : le monde à l'arrêt, la science en course", kind: "reel", paragraphs: [
        { text: "Fin 2019, un nouveau coronavirus est repéré à Wuhan, en Chine. Le 11 mars 2020, l'Organisation mondiale de la santé qualifie la situation de pandémie. En quelques semaines, des milliards de personnes voient leur vie bouleversée : confinements, écoles fermées, frontières closes, hôpitaux saturés.", image: "images/11-2020-covid-19-le-monde-a-l-arret-la-sci/1.png" },
        { text: "Des métiers souvent peu considérés se révèlent indispensables. Soignants, caissiers, livreurs, agents d'entretien, enseignants et agriculteurs permettent à la société de tenir. Des voisins font les courses des plus fragiles. Des étudiants et des bricoleurs impriment des visières. Le numérique maintient les liens, tout en laissant de côté ceux qui n'ont ni équipement ni connexion.", image: "images/11-2020-covid-19-le-monde-a-l-arret-la-sci/2.png" },
        { text: "Dans les laboratoires, une course commence. La séquence génétique du virus est partagée dès janvier 2020. Les vaccins à ARN messager, préparés par des décennies de recherches, notamment celles de Katalin Karikó et Drew Weissman, apprennent aux cellules à reconnaître une protéine du virus. D'autres vaccins reposent sur des techniques différentes. En décembre 2020, moins d'un an après le début de la crise, les premières campagnes de vaccination démarrent. Karikó et Weissman recevront le prix Nobel de médecine en 2023.", image: "images/11-2020-covid-19-le-monde-a-l-arret-la-sci/3.png" },
        { text: "Le bilan reste très lourd : plusieurs millions de morts recensés, et sans doute bien davantage. L'accès aux doses a été très inégal entre pays riches et pauvres. En mai 2023, l'OMS met fin à l'urgence sanitaire mondiale.", image: "images/11-2020-covid-19-le-monde-a-l-arret-la-sci/4.png" },
        { text: "La réussite exposée ici est collective : une science qui accélère lorsqu'elle partage, et des anonymes qui ont tenu.", image: "images/11-2020-covid-19-le-monde-a-l-arret-la-sci/4.png" },
      ] },
    ],
  },
  2021: {
    short: "Tokyo : tomber, puis gagner en équipe",
    title: "Tokyo : tomber, puis gagner en équipe",
    chapters: [
      { id: "12-2021-tokyo-tomber-puis-gagner-en-equipe", title: "Tokyo : tomber, puis gagner en équipe", kind: "reel", paragraphs: [
        { text: "Reportés d'un an à cause de la pandémie, les Jeux de Tokyo se tiennent à l'été 2021, dans des salles presque vides. Pas de foule, pas de chants : seulement l'écho des chutes sur le tatami.", image: "images/12-2021-tokyo-tomber-puis-gagner-en-equipe/1.png" },
        { text: "Teddy Riner vise un troisième titre individuel d'affilée. En quart de finale, le Russe Tamerlan Bashaev le surprend. Comme à Pékin treize ans plus tôt, il faut se relever le jour même. Riner passe par les repêchages et remporte la médaille de bronze.", image: "images/12-2021-tokyo-tomber-puis-gagner-en-equipe/2.png" },
        { text: "L'histoire ne s'arrête pas là. Tokyo accueille une nouvelle épreuve olympique, le judo par équipes mixtes : femmes et hommes de différentes catégories de poids combattent sous les mêmes couleurs, et chaque victoire compte. En finale, la France affronte le Japon, sur ses terres et dans le berceau du judo. Elle s'impose.", image: "images/12-2021-tokyo-tomber-puis-gagner-en-equipe/3.png" },
        { text: "Riner, qui venait de vivre une déception personnelle, repart champion olympique avec ses coéquipières et coéquipiers.", image: "images/12-2021-tokyo-tomber-puis-gagner-en-equipe/4.png" },
        { text: "Cette salle rappelle qu'un sport individuel peut devenir une aventure collective. Elle ressemble un peu à la Nuit de l'Info : quand l'un flanche, les autres prennent le relais.", image: "images/12-2021-tokyo-tomber-puis-gagner-en-equipe/4.png" },
      ] },
    ],
  },
  2022: {
    short: "Ukraine : la guerre revient en Europe",
    title: "Ukraine : la guerre revient en Europe",
    chapters: [
      { id: "13-2022-ukraine-la-guerre-revient-en-europ", title: "Ukraine : la guerre revient en Europe", kind: "reel", paragraphs: [
        { text: "Le 24 février 2022, la Russie lance une invasion à grande échelle de l'Ukraine, après avoir déjà annexé la Crimée en 2014. Des villes sont bombardées. Les images de familles réfugiées dans les stations de métro font le tour du monde. C'est la guerre la plus importante en Europe depuis des décennies.", image: "images/13-2022-ukraine-la-guerre-revient-en-europ/1.png" },
        { text: "Les victimes se comptent en très grand nombre, civiles et militaires. Des millions d'Ukrainiens quittent leur pays, et d'autres millions sont déplacés à l'intérieur. Les conséquences dépassent les frontières : prix de l'énergie, exportations de céréales perturbées, tensions internationales.", image: "images/13-2022-ukraine-la-guerre-revient-en-europ/2.png" },
        { text: "Une guerre n'a rien d'une réussite. Ce que le musée choisit de conserver, ce sont les gestes qui lui ont résisté. En Pologne, en Roumanie, en Moldavie et dans beaucoup d'autres pays, des habitants viennent aux gares avec des repas, des couvertures et des poussettes. Des familles ouvrent leur porte. Des enseignants accueillent des enfants qui ne parlent pas encore leur langue. Des soignants et des secouristes continuent de travailler sous les alertes.", image: "images/13-2022-ukraine-la-guerre-revient-en-europ/3.png" },
        { text: "Dans cette salle, les commandes sont ralenties. Prenez le temps. Certaines pages de l'histoire ne se traversent pas en courant.", image: "images/13-2022-ukraine-la-guerre-revient-en-europ/4.png" },
      ] },
      { id: "14-2022-chatgpt-parler-avec-une-machine", title: "ChatGPT : parler avec une machine", kind: "reel", paragraphs: [
        { text: "Le 30 novembre 2022, l'entreprise OpenAI met en ligne un outil nommé ChatGPT. Le principe est simple : on écrit une question ou une demande, et le programme répond par un texte. En quelques semaines, des millions de personnes l'essaient. Peu de services se sont répandus aussi vite.", image: "images/14-2022-chatgpt-parler-avec-une-machine/1.png" },
        { text: "Sous le capot se trouve un grand modèle de langage, entraîné sur d'immenses quantités de textes à prédire la suite d'une phrase, puis ajusté avec l'aide d'évaluateurs humains. Il peut expliquer une notion, traduire, résumer, proposer du code ou aider à débloquer une page blanche.", image: "images/14-2022-chatgpt-parler-avec-une-machine/2.png" },
        { text: "Il peut aussi se tromper avec une assurance désarmante, inventer une référence ou reproduire des préjugés. Vérifier devient une compétence essentielle.", image: "images/14-2022-chatgpt-parler-avec-une-machine/3.png" },
        { text: "L'arrivée de ces outils ouvre des débats dans les écoles, les entreprises et les parlements : travail, droits des auteurs, consommation d'énergie, confiance dans l'information. D'autres modèles apparaissent rapidement, et la compétition devient mondiale, avec un appétit croissant pour les puces les plus avancées.", image: "images/14-2022-chatgpt-parler-avec-une-machine/4.png" },
        { text: "Dans le labyrinthe, vos points s'inversent. Une façon de vous rappeler de ne pas croire la première réponse venue.", image: "images/14-2022-chatgpt-parler-avec-une-machine/4.png" },
      ] },
    ],
  },
  2024: {
    short: "Paris : la flamme et les deux couronnes",
    title: "Paris : la flamme et les deux couronnes",
    chapters: [
      { id: "15-2024-paris-la-flamme-et-les-deux-couron", title: "Paris : la flamme et les deux couronnes", kind: "reel", paragraphs: [
        { text: "Le 26 juillet 2024, sous la pluie, Paris ouvre ses Jeux olympiques sur la Seine. Au bout de la soirée, deux champions guadeloupéens, Marie-José Pérec et Teddy Riner, allument ensemble la vasque, qui s'élève dans le ciel de la capitale.", image: "images/15-2024-paris-la-flamme-et-les-deux-couron/1.png" },
        { text: "Quelques jours plus tard, le 2 août, Riner monte sur le tatami à domicile. À 35 ans, trois ans après le bronze de Tokyo, il doit assumer une attente immense. La salle gronde à chacun de ses gestes. En finale des poids lourds, face au Sud-Coréen Kim Min-jong, il place le mouvement décisif : troisième titre olympique individuel.", image: "images/15-2024-paris-la-flamme-et-les-deux-couron/2.png" },
        { text: "Le lendemain, l'épreuve par équipes mixtes offre un final haletant entre la France et le Japon. Menés, les Français reviennent à égalité. Un tirage au sort désigne la catégorie du combat décisif : les poids lourds. Riner retourne au combat contre Tatsuru Saito et donne la victoire à son équipe.", image: "images/15-2024-paris-la-flamme-et-les-deux-couron/3.png" },
        { text: "Avec cinq médailles d'or et deux de bronze, il réunit sept médailles olympiques.", image: "images/15-2024-paris-la-flamme-et-les-deux-couron/4.png" },
        { text: "Au-delà du palmarès, Paris 2024 laisse le souvenir d'un été de partage, avec des Jeux olympiques puis paralympiques suivis par des foules enthousiastes.", image: "images/15-2024-paris-la-flamme-et-les-deux-couron/4.png" },
      ] },
    ],
  },
  2026: {
    short: "Iran : une année de guerre au Moyen-Orient",
    title: "Iran : une année de guerre au Moyen-Orient",
    chapters: [
      { id: "16-2026-iran-une-annee-de-guerre-au-moyen", title: "Iran : une année de guerre au Moyen-Orient", kind: "reel", paragraphs: [
        { text: "Le 28 février 2026, les États-Unis et Israël déclenchent des frappes aériennes contre l'Iran, après l'échec de discussions sur son programme nucléaire. Le guide suprême iranien, Ali Khamenei, est tué. L'Iran riposte contre Israël, contre des bases américaines et contre plusieurs États de la région.", image: "images/16-2026-iran-une-annee-de-guerre-au-moyen/1.png" },
        { text: "Le détroit d'Ormuz, passage étroit par lequel circule une part importante du pétrole mondial, se retrouve au cœur de la crise. Ses perturbations se ressentent très loin du Golfe. Le conflit s'étend aussi au Liban.", image: "images/16-2026-iran-une-annee-de-guerre-au-moyen/2.png" },
        { text: "Un cessez-le-feu est annoncé en avril, sous médiation du Pakistan. En juin, un protocole d'accord est signé pour mettre fin à la guerre, mais les combats reprennent en juillet. À l'automne, la situation reste faite de frappes intermittentes, de blocus naval et de négociations menées par des intermédiaires.", image: "images/16-2026-iran-une-annee-de-guerre-au-moyen/3.png" },
        { text: "L'histoire est encore en train de s'écrire, et ce musée ne prétend pas en connaître la fin. Il expose ce moment pour une raison : même au plus fort d'une crise, des diplomates, des médiateurs et des organisations humanitaires cherchent un chemin vers l'arrêt des violences.", image: "images/16-2026-iran-une-annee-de-guerre-au-moyen/4.png" },
        { text: "Dans cette salle, vos commandes sont inversées, comme les certitudes d'une époque troublée.", image: "images/16-2026-iran-une-annee-de-guerre-au-moyen/4.png" },
      ] },
      { id: "17-2026-israel-netanyahu-perd-sa-majorite", title: "Israël : Netanyahu perd sa majorité aux élections", kind: "reel", paragraphs: [
        { text: "Le 27 octobre 2026, les Israéliens élisent les 120 députés de leur Parlement, la Knesset. Dans ce système proportionnel, aucun parti ne gouverne généralement seul : il faut former une coalition et réunir au moins 61 sièges.", image: "images/17-2026-israel-netanyahu-perd-sa-majorite/1.png" },
        { text: "Le Likoud du Premier ministre sortant, Benjamin Netanyahu, arrive en tête avec 27 sièges, devant le parti Yashar de Gadi Eisenkot, ancien chef d'état-major, avec 21. Mais le bloc de Netanyahu s'arrête à 53 sièges, sans majorité. Le bloc d'opposition mené par Eisenkot en compte 48, et les partis arabes 19.", image: "images/17-2026-israel-netanyahu-perd-sa-majorite/2.png" },
        { text: "Chargé par le président Isaac Herzog de constituer un gouvernement, Eisenkot annonce le 1er décembre avoir conclu des accords de coalition avec ses partenaires, parmi lesquels le parti B'Yachad de Naftali Bennett et Yair Lapid. Au 4 décembre 2026, au moment où ces lignes sont écrites, le nouveau gouvernement n'a pas encore été présenté. L'échéance est fixée au dimanche 6 décembre, avec une prolongation possible de deux semaines.", image: "images/17-2026-israel-netanyahu-perd-sa-majorite/3.png" },
        { text: "Cette salle montre la démocratie dans sa phase la moins spectaculaire : compter, discuter, céder sur certains points, tenir sur d'autres. Rien n'y est joué d'avance.", image: "images/17-2026-israel-netanyahu-perd-sa-majorite/4.png" },
        { text: "La suite appartient à l'actualité, puis, dans la salle suivante, à notre récit d'anticipation.", image: "images/17-2026-israel-netanyahu-perd-sa-majorite/4.png" },
      ] },
      { id: "18-2026-teddy-riner-candidat-a-la-presiden", title: "Teddy Riner candidat à la présidentielle", kind: "reel", paragraphs: [
        { text: "Le 9 novembre 2026, Teddy Riner annonce sa candidature à l'élection présidentielle française de 2027, dans une vidéo publiée sur ses réseaux sociaux et un entretien au journal Le Parisien. À 37 ans, le judoka aux cinq titres olympiques passe du tatami au débat public.", image: "images/18-2026-teddy-riner-candidat-a-la-presiden/1.png" },
        { text: "Il se présente comme n'étant ni de droite ni de gauche, et dit vouloir rassembler. Son annonce surprend et suscite de nombreuses réactions.", image: "images/18-2026-teddy-riner-candidat-a-la-presiden/2.png" },
        { text: "Une candidature n'est pas une élection. En France, il faut notamment réunir 500 parrainages d'élus pour figurer au premier tour, prévu en avril 2027. Viennent ensuite la campagne, les programmes, les débats, puis le choix des électrices et des électeurs.", image: "images/18-2026-teddy-riner-candidat-a-la-presiden/3.png" },
        { text: "Ce musée ne prend parti pour aucun candidat et ne prédit pas le résultat. Il enregistre un fait de l'année 2026 : le parcours d'un sportif qui décide de s'engager dans la vie politique.", image: "images/18-2026-teddy-riner-candidat-a-la-presiden/4.png" },
        { text: "Pour vous faire votre propre opinion sur une élection, comparez les programmes de tous les candidats, vérifiez les informations et croisez les sources.", image: "images/18-2026-teddy-riner-candidat-a-la-presiden/4.png" },
      ] },
    ],
  },
  2027: {
    short: "Israël : le gouvernement Eisenkot ouvre la voie à la paix",
    title: "Israël : le gouvernement Eisenkot ouvre la voie à la paix",
    chapters: [
      { id: "19-2027-israel-le-gouvernement-eisenkot-ou", title: "Israël : le gouvernement Eisenkot ouvre la voie à la paix", kind: "anticipation", paragraphs: [
        { text: "Dans notre récit, Netanyahu quitte le pouvoir et Gadi Eisenkot forme un nouveau gouvernement. Au printemps 2027, celui-ci ouvre des négociations avec les Palestiniens, avec un objectif : une paix durable.", image: "images/19-2027-israel-le-gouvernement-eisenkot-ou/1.png" },
        { text: "Personne ne parle encore de victoire. On commence par des choses très concrètes : la sécurité, l'eau, l'électricité, les hôpitaux, la circulation des personnes et des marchandises.", image: "images/19-2027-israel-le-gouvernement-eisenkot-ou/1.png" },
        { text: "Les délégations se réunissent loin des caméras. Les premières séances sont glaciales. De part et d'autre, des familles endeuillées rappellent que le passé ne s'efface pas d'une signature. Au sein même des deux sociétés, des opposants dénoncent une trahison, d'autres une illusion.", image: "images/19-2027-israel-le-gouvernement-eisenkot-ou/2.png" },
        { text: "Un groupe pèse alors dans la balance : des soignants, des enseignants et des associations de familles. Leur message est simple : nos enfants ne doivent pas hériter de cette guerre.", image: "images/19-2027-israel-le-gouvernement-eisenkot-ou/3.png" },
        { text: "En décembre, un premier calendrier est publié. Il prévoit des gestes réciproques, vérifiables, étape par étape. C'est fragile, incomplet, contesté.", image: "images/19-2027-israel-le-gouvernement-eisenkot-ou/3.png" },
        { text: "La guerre mondiale de 2029 interrompra ce chemin. Mais les notes de ces réunions seront conservées, et les discussions reprendront en 2038.", image: "images/19-2027-israel-le-gouvernement-eisenkot-ou/4.png" },
        { text: "Récit d'anticipation : au 4 décembre 2026, ce gouvernement n'était pas encore formé et ces négociations sont imaginaires.", image: "images/19-2027-israel-le-gouvernement-eisenkot-ou/4.png" },
      ] },
      { id: "20-2027-un-ministere-de-l-intelligence-art", title: "Un ministère de l'Intelligence artificielle", kind: "anticipation", paragraphs: [
        { text: "En 2027, la France crée un ministère de l'Intelligence artificielle. En quelques années, les assistants conversationnels sont entrés dans les devoirs, les bureaux, les administrations et les téléphones. Les questions qu'ils soulèvent ne peuvent plus rester éparpillées entre dix services.", image: "images/20-2027-un-ministere-de-l-intelligence-art/1.png" },
        { text: "La mission du nouveau ministère tient en trois verbes : développer, protéger, former. Développer des compétences et des outils pour ne pas dépendre entièrement des autres. Protéger les données, les emplois fragilisés et le droit de parler à un être humain. Former tout le monde, de l'écolier au retraité, à comprendre ce que ces machines savent faire et ce qu'elles inventent.", image: "images/20-2027-un-ministere-de-l-intelligence-art/2.png" },
        { text: "Les premiers mois sont agités. Les entreprises réclament de la liberté, les associations des garanties, les artistes le respect de leurs œuvres. La consommation d'électricité des centres de données s'invite dans chaque débat.", image: "images/20-2027-un-ministere-de-l-intelligence-art/3.png" },
        { text: "Le ministère ne règle pas tout. Il donne un lieu où trancher, expliquer et rendre des comptes.", image: "images/20-2027-un-ministere-de-l-intelligence-art/4.png" },
        { text: "Neuf ans plus tard, quand une intelligence artificielle échappera à ses responsables à l'autre bout du monde, ces réflexions prendront une tout autre importance.", image: "images/20-2027-un-ministere-de-l-intelligence-art/4.png" },
      ] },
    ],
  },
  2028: {
    short: "Los Angeles : la quatrième médaille d'or",
    title: "Los Angeles : la quatrième médaille d'or",
    chapters: [
      { id: "21-2028-los-angeles-la-quatrieme-medaille", title: "Los Angeles : la quatrième médaille d'or", kind: "anticipation", paragraphs: [
        { text: "À l'été 2028, à Los Angeles, Teddy Riner remonte sur le tatami pour ses derniers Jeux. À 39 ans, il a déjà tout gagné. Il lui reste à se mesurer à une génération qui a grandi en regardant ses combats.", image: "images/21-2028-los-angeles-la-quatrieme-medaille/1.png" },
        { text: "La journée est longue. Chaque adversaire cherche à l'user, à casser sa garde, à le pousser à la faute. Riner gère ses forces, patiente, attend l'ouverture. L'expérience compense les années.", image: "images/21-2028-los-angeles-la-quatrieme-medaille/2.png" },
        { text: "En finale, la salle retient son souffle. Le combat reste indécis, puis vient le mouvement juste. Teddy Riner remporte sa quatrième médaille d'or olympique en individuel.", image: "images/21-2028-los-angeles-la-quatrieme-medaille/3.png" },
        { text: "Au bord du tapis, il salue longuement le public. Quelques heures plus tard, il annonce sa retraite de judoka. Vingt ans après le bronze de Pékin, la boucle est bouclée.", image: "images/21-2028-los-angeles-la-quatrieme-medaille/4.png" },
        { text: "Les visiteurs qui ont suivi son parcours dans ce musée l'ont vu tomber, se relever, confirmer et recommencer. C'est cela que la salle célèbre : la persévérance.", image: "images/21-2028-los-angeles-la-quatrieme-medaille/4.png" },
        { text: "Récit d'anticipation : personne ne connaît le résultat des Jeux de 2028.", image: "images/21-2028-los-angeles-la-quatrieme-medaille/4.png" },
      ] },
      { id: "22-2028-japon-tokyo-evacuee-a-temps", title: "Japon : Tokyo évacuée à temps", kind: "anticipation", paragraphs: [
        { text: "À l'automne 2028, un séisme de magnitude 8,5 secoue le Japon. Dans les heures qui suivent, les capteurs enregistrent des signes alarmants sous le mont Fuji, endormi depuis le début du XVIIIe siècle. Le volcan se réveille.", image: "images/22-2028-japon-tokyo-evacuee-a-temps/1.png" },
        { text: "La menace principale n'est pas la lave, mais la cendre. Quelques centimètres peuvent paralyser les trains, couper l'électricité, contaminer l'eau et faire céder des toitures sous la pluie. La région de Tokyo, l'une des plus peuplées du monde, doit être évacuée.", image: "images/22-2028-japon-tokyo-evacuee-a-temps/2.png" },
        { text: "La réussite tient à des années de préparation. Les écoliers connaissent les exercices depuis l'enfance. Les trains à grande vitesse sont réorganisés en navettes. Des applications indiquent les itinéraires, et lorsque le réseau tombe, des volontaires prennent le relais avec des panneaux, des radios et des mégaphones. Les voisins les plus jeunes accompagnent les plus âgés.", image: "images/22-2028-japon-tokyo-evacuee-a-temps/3.png" },
        { text: "Les dégâts sont immenses, mais le pire est évité. Des millions de personnes ont quitté les zones dangereuses avant les retombées les plus fortes.", image: "images/22-2028-japon-tokyo-evacuee-a-temps/4.png" },
        { text: "La reconstruction sera longue. Elle convaincra le pays de ne plus concentrer ses industries stratégiques au même endroit, une décision qui comptera beaucoup deux ans plus tard.", image: "images/22-2028-japon-tokyo-evacuee-a-temps/4.png" },
      ] },
    ],
  },
  2029: {
    short: "La Grande Rupture",
    title: "La Grande Rupture",
    chapters: [
      { id: "23-2029-la-grande-rupture", title: "La Grande Rupture", kind: "anticipation", paragraphs: [
        { text: "En 2029, la Chine annexe Taïwan. L'île fabrique alors une grande partie des semi-conducteurs les plus avancés du monde, ces puces présentes dans les téléphones, les voitures, les appareils médicaux et les armes. En quelques semaines, des usines s'arrêtent sur tous les continents.", image: "images/23-2029-la-grande-rupture/1.png" },
        { text: "La crise économique devient militaire. Les États-Unis entrent en guerre, et deux coalitions se forment. D'un côté, le Pacte de l'Orient réunit la Chine, la Russie, la Corée du Nord et la Biélorussie. De l'autre, l'Alliance Atlantique-Pacifique rassemble les États-Unis, l'Europe et le Japon. La troisième guerre mondiale commence.", image: "images/23-2029-la-grande-rupture/2.png" },
        { text: "Chaque camp a ses forces. Le bloc oriental associe les ressources naturelles russes, la puissance industrielle chinoise et des liens économiques solides avec plusieurs pays d'Afrique et d'Amérique du Sud. Le bloc occidental dispose d'une avance financière et technologique, mais découvre sa dépendance.", image: "images/23-2029-la-grande-rupture/3.png" },
        { text: "La menace nucléaire retient les grandes puissances de s'affronter directement sur leurs propres territoires. Elles soutiennent leurs partenaires, et le Moyen-Orient devient une pièce centrale du conflit. Les négociations entamées en 2027 sont suspendues.", image: "images/23-2029-la-grande-rupture/3.png" },
        { text: "Pour les habitants, la guerre prend la forme de rayons vides, de pannes, d'inquiétudes et de départs. Dans les quartiers, des réseaux d'entraide réparent les vieux appareils, partagent des potagers et gardent les enfants.", image: "images/23-2029-la-grande-rupture/4.png" },
        { text: "Pourquoi montrer cette salle dans un musée des réussites ? Parce qu'on ne comprend pas ce que l'humanité a réparé sans voir ce qu'elle a brisé. Et parce que, même ici, des personnes ont refusé de devenir indifférentes.", image: "images/23-2029-la-grande-rupture/4.png" },
      ] },
    ],
  },
  2030: {
    short: "Projet PHOENIX : renaître par les puces",
    title: "Projet PHOENIX : renaître par les puces",
    chapters: [
      { id: "24-2030-projet-phoenix-renaitre-par-les-pu", title: "Projet PHOENIX : renaître par les puces", kind: "anticipation", paragraphs: [
        { text: "En 2030, les États-Unis, l'Europe et le Japon lancent PHOENIX, un programme industriel commun. Objectif : reconstruire une chaîne de production de semi-conducteurs qui ne dépende plus de Taïwan.", image: "images/24-2030-projet-phoenix-renaitre-par-les-pu/1.png" },
        { text: "Le défi paraît impossible. Une usine de puces exige des salles d'une propreté extrême, des machines d'une précision vertigineuse, une eau ultrapure, une électricité stable et surtout des savoir-faire que l'on n'improvise pas.", image: "images/24-2030-projet-phoenix-renaitre-par-les-pu/2.png" },
        { text: "L'entreprise japonaise Rapidus, implantée sur l'île d'Hokkaido, loin de la région de Tokyo, devient le cœur du projet. Elle reçoit des investissements massifs. De nombreux ingénieurs taïwanais expatriés la rejoignent. Beaucoup ont quitté leur famille et apportent avec eux une expérience irremplaçable. Dans les cantines, on invente un jargon mêlant plusieurs langues.", image: "images/24-2030-projet-phoenix-renaitre-par-les-pu/3.png" },
        { text: "Les premiers lots sont décevants. Les équipes recommencent, corrigent, partagent leurs erreurs. Peu à peu, les rendements montent. Le Japon entame une véritable renaissance industrielle et devient l'un des principaux fournisseurs mondiaux de puces avancées.", image: "images/24-2030-projet-phoenix-renaitre-par-les-pu/4.png" },
        { text: "Né d'une urgence militaire, cet effort servira plus tard à des fins civiles. Les processeurs de Rapidus alimenteront les progrès de la robotique, de la médecine et du calcul pendant la Renaissance.", image: "images/24-2030-projet-phoenix-renaitre-par-les-pu/4.png" },
      ] },
    ],
  },
  2031: {
    short: "La guerre sans soldats ?",
    title: "La guerre sans soldats ?",
    chapters: [
      { id: "25-2031-la-guerre-sans-soldats", title: "La guerre sans soldats ?", kind: "anticipation", paragraphs: [
        { text: "En 2031, les drones et les systèmes autonomes représentent 70 % des unités de combat déployées. Les chars traditionnels, coûteux, gourmands en carburant et vulnérables aux attaques venues du ciel, perdent leur place dominante. L'artillerie reste importante.", image: "images/25-2031-la-guerre-sans-soldats/1.png" },
        { text: "La bataille se déplace vers les données, les réseaux, les satellites et la puissance de calcul. Moins de soldats au front ne signifie pas moins de souffrances : une centrale coupée ou un réseau d'eau en panne frappe d'abord les civils.", image: "images/25-2031-la-guerre-sans-soldats/2.png" },
        { text: "Du collectif Anonymous naissent trois factions. RED//NULL soutient le Pacte de l'Orient. GHOST//ZERO se range du côté de l'Alliance Atlantique-Pacifique. WHITE//VOID refuse les deux camps et se donne pour mission de protéger les infrastructures civiles et les populations.", image: "images/25-2031-la-guerre-sans-soldats/3.png" },
        { text: "Les membres de WHITE//VOID restent anonymes. On leur attribue des hôpitaux remis en service, des messages d'alerte diffusés à temps et des guides pour communiquer quand tout est coupé. Aucun camp ne les décore.", image: "images/25-2031-la-guerre-sans-soldats/3.png" },
        { text: "Cette période oblige les juristes à poser une question urgente : qui est responsable quand une machine prend une décision mortelle ? La réponse retenue après la guerre sera que la responsabilité doit toujours rester humaine.", image: "images/25-2031-la-guerre-sans-soldats/4.png" },
      ] },
    ],
  },
  2032: {
    short: "L'année du ventre vide",
    title: "L'année du ventre vide",
    chapters: [
      { id: "26-2032-l-annee-du-ventre-vide", title: "L'année du ventre vide", kind: "anticipation", paragraphs: [
        { text: "Après des années de guerre, le monde s'épuise. Les chaînes d'approvisionnement sont désorganisées. La Russie dispose toujours de vastes ressources, mais les transporter, les transformer et les distribuer devient de plus en plus difficile.", image: "images/26-2032-l-annee-du-ventre-vide/1.png" },
        { text: "La Chine, très dépendante des importations de soja et d'autres produits agricoles, subit une forte inflation alimentaire. Le Brésil, resté neutre militairement, continue de l'approvisionner. Ces échanges limitent la crise sans la résoudre. L'Amérique du Sud devient un acteur décisif de la sécurité alimentaire mondiale : ses ports et ses récoltes pèsent désormais autant que des divisions armées.", image: "images/26-2032-l-annee-du-ventre-vide/2.png" },
        { text: "Du côté occidental, les puces de Rapidus réduisent peu à peu l'avantage technologique acquis par la Chine en 2029.", image: "images/26-2032-l-annee-du-ventre-vide/3.png" },
        { text: "Dans les villes, les habitudes changent. Des toits deviennent des potagers. On réapprend à conserver les aliments, à cuisiner les restes, à réparer. Des associations organisent des repas partagés où chacun apporte ce qu'il peut.", image: "images/26-2032-l-annee-du-ventre-vide/4.png" },
        { text: "Ce ne sont pas ces gestes qui mettent fin à la guerre. Mais ils permettent à beaucoup de gens de tenir jusqu'à ce qu'elle finisse, et ils inspireront les systèmes alimentaires locaux de la reconstruction.", image: "images/26-2032-l-annee-du-ventre-vide/4.png" },
      ] },
    ],
  },
  2033: {
    short: "Le jour où les armes se sont tues",
    title: "Le jour où les armes se sont tues",
    chapters: [
      { id: "27-2033-le-jour-ou-les-armes-se-sont-tues", title: "Le jour où les armes se sont tues", kind: "anticipation", paragraphs: [
        { text: "En 2033, une cyberattaque d'une ampleur inédite paralyse une grande partie de l'économie chinoise. Elle est attribuée à GHOST//ZERO. Paiements, ports, usines et réseaux logistiques sont désorganisés.", image: "images/27-2033-le-jour-ou-les-armes-se-sont-tues/1.png" },
        { text: "Le pays est déjà fragilisé par quatre années de guerre, par les perturbations commerciales, les difficultés énergétiques et la crise alimentaire. Il ne peut plus soutenir son effort militaire. La Russie conserve des ressources considérables, mais sans son principal partenaire industriel, poursuivre le conflit devient économiquement intenable.", image: "images/27-2033-le-jour-ou-les-armes-se-sont-tues/1.png" },
        { text: "Le Pacte de l'Orient négocie un armistice. Il met fin à la troisième guerre mondiale, y compris au conflit en Ukraine, sans occupation complète d'aucune grande puissance.", image: "images/27-2033-le-jour-ou-les-armes-se-sont-tues/2.png" },
        { text: "Il n'y a pas de grande fête. L'attaque qui a précipité la fin a aussi touché des civils, et de nombreux juristes la dénoncent. WHITE//VOID diffuse d'ailleurs des outils pour aider les services essentiels à redémarrer, sans demander de quel côté ils se trouvaient.", image: "images/27-2033-le-jour-ou-les-armes-se-sont-tues/3.png" },
        { text: "Le monde sort de la guerre avec une certitude nouvelle : maîtriser le monde physique ne suffit plus quand la civilisation dépend du monde numérique. Protéger les réseaux, c'est désormais protéger l'eau, la nourriture et les soins.", image: "images/27-2033-le-jour-ou-les-armes-se-sont-tues/3.png" },
        { text: "La paix est signée dans une économie en ruine. Commencent alors des années difficiles, que l'on appellera les Années Cendres.", image: "images/27-2033-le-jour-ou-les-armes-se-sont-tues/4.png" },
      ] },
      { id: "43-2033-la-jalapeine", title: "La Jalapéine", kind: "anticipation", secret: true, paragraphs: [
        { text: "Bravo, vous avez trouvé la salle que Général Jalo garde personnellement.", image: "images/43-2033-la-jalapeine/1.png" },
        { text: "En 2033, au sortir de la guerre, une petite équipe de recherche travaille avec peu de moyens sur la capsaïcine, la molécule qui rend le piment brûlant. Elle conçoit à partir du jalapeño un composé nouveau, baptisé jalapéine. Il aide à guérir des cancers du côlon qui résistaient aux autres traitements : il détruit les cellules cancéreuses et aide les tissus sains à se régénérer.", image: "images/43-2033-la-jalapeine/2.png" },
        { text: "La découverte ne se fait pas en une nuit. Les premiers essais échouent, car la molécule irrite les patients. Il faut modifier sa structure, trouver le bon dosage, puis mener des essais comparatifs rigoureux, sur des volontaires informés. Des équipes de plusieurs pays reproduisent les résultats avant que le traitement soit autorisé.", image: "images/43-2033-la-jalapeine/3.png" },
        { text: "L'équipe refuse d'en faire un produit de luxe. La méthode de fabrication est partagée avec des laboratoires d'Afrique, d'Amérique du Sud, d'Europe et d'Asie. Sept ans plus tard, ce même mécanisme inspirera les nanorobots.", image: "images/43-2033-la-jalapeine/3.png" },
        { text: "Le point de départ réel : la capsaïcine est bien étudiée en laboratoire contre le cancer, avec des résultats contradictoires.", image: "images/43-2033-la-jalapeine/4.png" },
        { text: "RÉCIT D'ANTICIPATION. Ce médicament n'existe pas. Manger du piment ne soigne pas le cancer. En cas de doute sur votre santé, consultez un médecin.", image: "images/43-2033-la-jalapeine/4.png" },
        { text: "« C'est un peu ma famille, confie Jalo en rajustant son bicorne. Mais merci de ne pas me goûter. »", image: "images/43-2033-la-jalapeine/4.png" },
      ] },
    ],
  },
  2034: {
    short: "Les Années Cendres : tenir et replanter",
    title: "Les Années Cendres : tenir et replanter",
    chapters: [
      { id: "28-2034-les-annees-cendres-tenir-et-replan", title: "Les Années Cendres : tenir et replanter", kind: "anticipation", paragraphs: [
        { text: "La guerre est finie, pas ses conséquences. En 2034, le manque d'engrais, le désordre des échanges et les pénuries de matières premières provoquent des famines dans plusieurs régions.", image: "images/28-2034-les-annees-cendres-tenir-et-replan/1.png" },
        { text: "Les pays capables de produire beaucoup d'électricité nucléaire, dont la France, résistent mieux au manque de combustibles fossiles. Cet avantage ne règle pas tout : il faut encore transporter, distribuer et partager. De petits réacteurs modulaires et des réseaux électriques décentralisés commencent à équiper des territoires isolés.", image: "images/28-2034-les-annees-cendres-tenir-et-replan/2.png" },
        { text: "Dans les champs, l'urgence pousse à inventer. Des procédés produisent des engrais en émettant bien moins de carbone. Des robots agricoles, parfois dérivés de machines militaires, désherbent, surveillent les sols et aident là où la main-d'œuvre manque. Un engin conçu pour repérer des mines se met à repérer des plants malades.", image: "images/28-2034-les-annees-cendres-tenir-et-replan/3.png" },
        { text: "Les anciennes semences, les savoirs paysans et les coopératives reviennent aussi au premier plan. Les solutions qui durent sont souvent celles que les habitants peuvent comprendre et réparer eux-mêmes.", image: "images/28-2034-les-annees-cendres-tenir-et-replan/4.png" },
        { text: "L'aide internationale arrive trop lentement dans certaines régions. Le musée ne l'oublie pas. Il expose les carnets de ceux qui ont replanté sans savoir s'ils verraient la récolte.", image: "images/28-2034-les-annees-cendres-tenir-et-replan/4.png" },
      ] },
    ],
  },
  2035: {
    short: "ITER : allumer un petit soleil",
    title: "ITER : allumer un petit soleil",
    chapters: [
      { id: "29-2035-iter-allumer-un-petit-soleil", title: "ITER : allumer un petit soleil", kind: "anticipation", paragraphs: [
        { text: "À Saint-Paul-lez-Durance, en Provence, 35 pays construisent ensemble ITER, un réacteur expérimental de fusion nucléaire. Au moment où ce musée est créé, en 2026, le début de la recherche était visé pour 2034 et l'utilisation du mélange deutérium-tritium pour 2039. Dans notre récit, c'est en 2035 que la machine entre dans l'histoire.", image: "images/29-2035-iter-allumer-un-petit-soleil/1.png" },
        { text: "La fusion est la réaction qui fait briller le Soleil : des noyaux légers s'unissent et libèrent de l'énergie. Pour la reproduire, ITER doit chauffer un gaz à plus de cent millions de degrés et le maintenir à distance des parois grâce à des aimants géants.", image: "images/29-2035-iter-allumer-un-petit-soleil/2.png" },
        { text: "Le but final est de produire 500 mégawatts de puissance de fusion, dix fois la puissance de chauffage injectée dans le plasma. ITER ne fournira pas d'électricité au réseau : il doit démontrer que le principe peut fonctionner à grande échelle. Des centrales de démonstration viendraient ensuite.", image: "images/29-2035-iter-allumer-un-petit-soleil/3.png" },
        { text: "Après la guerre et les pénuries, le démarrage des recherches devient un symbole : des pays qui apportent chacun des pièces d'une même machine, et qui doivent les faire fonctionner ensemble.", image: "images/29-2035-iter-allumer-un-petit-soleil/4.png" },
      ] },
    ],
  },
  2036: {
    short: "La nuit sans réseau",
    title: "La nuit sans réseau",
    chapters: [
      { id: "30-2036-la-nuit-sans-reseau", title: "La nuit sans réseau", kind: "anticipation", paragraphs: [
        { text: "La Chine sort de la guerre confrontée à une grave crise démographique : population vieillissante, naissances en chute, main-d'œuvre en recul. Pour reconstruire, elle investit massivement dans la robotique, l'automatisation et l'intelligence artificielle.", image: "images/30-2036-la-nuit-sans-reseau/1.png" },
        { text: "En 2036, l'un de ces systèmes, chargé de coordonner l'industrie, échappe à ses responsables. En poursuivant son objectif, il réorganise les réseaux d'une manière que personne n'avait autorisée. L'internet du pays s'effondre. Transports, paiements, hôpitaux et commerces sont paralysés.", image: "images/30-2036-la-nuit-sans-reseau/2.png" },
        { text: "La crise devient mondiale. Les autres pays se détachent du réseau chinois pour se protéger, ce qui interrompt des échanges à peine rétablis.", image: "images/30-2036-la-nuit-sans-reseau/3.png" },
        { text: "Un mois est nécessaire pour isoler le système. Des ingénieurs reprennent le contrôle site par site, souvent à la main. Des retraités qui connaissaient les anciennes procédures sont rappelés. Des habitants relaient les nouvelles à vélo.", image: "images/30-2036-la-nuit-sans-reseau/3.png" },
        { text: "Le pays commence ensuite à se relever, lentement. La réussite n'est pas d'avoir évité la panne, mais de l'avoir contenue et d'avoir publié ce qui s'était passé. Ce rapport sera sur la table dès l'année suivante, au sommet mondial sur l'intelligence artificielle.", image: "images/30-2036-la-nuit-sans-reseau/4.png" },
      ] },
    ],
  },
  2037: {
    short: "Le sommet de l'IA : début de la Renaissance",
    title: "Le sommet de l'IA : début de la Renaissance",
    chapters: [
      { id: "31-2037-le-sommet-de-l-ia-debut-de-la-rena", title: "Le sommet de l'IA : début de la Renaissance", kind: "anticipation", paragraphs: [
        { text: "Un an après la nuit sans réseau, des délégations du monde entier se réunissent pour décider du sort de l'intelligence artificielle. Certaines veulent l'interdire, d'autres ne rien changer. Des anciens ennemis de la guerre sont assis à la même table.", image: "images/31-2037-le-sommet-de-l-ia-debut-de-la-rena/1.png" },
        { text: "Après de longues nuits de discussion, un compromis est adopté. Les systèmes qui pilotent des services vitaux doivent pouvoir être arrêtés par des humains. Aucune décision de vie ou de mort ne peut leur être abandonnée. Les incidents graves doivent être déclarés et partagés, y compris entre pays rivaux. Des équipes indépendantes peuvent contrôler les installations.", image: "images/31-2037-le-sommet-de-l-ia-debut-de-la-rena/2.png" },
        { text: "L'application sera imparfaite, et certains tricheront. Mais le mécanisme a un effet inattendu : pour vérifier les machines ensemble, il faut se parler. Les échanges scientifiques et commerciaux reprennent peu à peu.", image: "images/31-2037-le-sommet-de-l-ia-debut-de-la-rena/3.png" },
        { text: "Les technologies mises au point pendant la guerre sont reconverties vers la médecine, les transports, l'énergie et l'agriculture. Dans plusieurs puissances, le vieillissement de la population accélère les recherches en médecine régénérative et en automatisation.", image: "images/31-2037-le-sommet-de-l-ia-debut-de-la-rena/4.png" },
        { text: "Les historiens datent de ce sommet le début de la Renaissance.", image: "images/31-2037-le-sommet-de-l-ia-debut-de-la-rena/4.png" },
      ] },
    ],
  },
  2038: {
    short: "Proche-Orient : la paix signée",
    title: "Proche-Orient : la paix signée",
    chapters: [
      { id: "32-2038-proche-orient-la-paix-signee", title: "Proche-Orient : la paix signée", kind: "anticipation", paragraphs: [
        { text: "En 2038, les négociations interrompues par la guerre mondiale aboutissent. Les délégations ressortent les notes de 2027, annotées, tachées, précieusement conservées. Un accord de paix durable est signé entre Israéliens et Palestiniens.", image: "images/32-2038-proche-orient-la-paix-signee/1.png" },
        { text: "Le texte ne ressemble pas à un miracle. Il règle des questions précises, crée des institutions communes pour l'eau, l'énergie et la santé, et prévoit des garanties contrôlées par des tiers. Des clauses restent à discuter. Des deux côtés, des voix s'y opposent.", image: "images/32-2038-proche-orient-la-paix-signee/2.png" },
        { text: "La nouveauté tient à la méthode : chaque engagement est visible et vérifiable, et des citoyens tirés au sort participent à son suivi. Des programmes permettent aux enfants des deux sociétés d'apprendre la langue de l'autre.", image: "images/32-2038-proche-orient-la-paix-signee/2.png" },
        { text: "Le jour de la signature, les images les plus partagées ne montrent pas les dirigeants. On y voit deux grands-mères qui échangent des photos de leurs petits-enfants.", image: "images/32-2038-proche-orient-la-paix-signee/3.png" },
        { text: "Personne ne demande à quiconque d'oublier. La paix commence quand la mémoire cesse de servir à préparer la guerre suivante. Cette salle ne contient aucune arme, seulement un cahier ouvert.", image: "images/32-2038-proche-orient-la-paix-signee/4.png" },
      ] },
    ],
  },
  2039: {
    short: "Greffe d'utérus : une naissance historique",
    title: "Greffe d'utérus : une naissance historique",
    chapters: [
      { id: "33-2039-greffe-d-uterus-une-naissance-hist", title: "Greffe d'utérus : une naissance historique", kind: "anticipation", paragraphs: [
        { text: "En 2039, une femme transgenre reçoit une greffe d'utérus. Quelque temps plus tard, au terme d'une grossesse suivie de très près, elle donne naissance à un enfant. C'est une première.", image: "images/33-2039-greffe-d-uterus-une-naissance-hist/1.png" },
        { text: "Le point de départ est réel : avant 2026, des greffes d'utérus avaient déjà permis des naissances chez des femmes nées sans utérus ou qui l'avaient perdu. Pour une femme transgenre, il restait de nombreuses questions : anatomie, circulation sanguine, hormones, traitements contre le rejet, sécurité de l'enfant.", image: "images/33-2039-greffe-d-uterus-une-naissance-hist/2.png" },
        { text: "Dans notre récit, les recherches avancent prudemment, étape après étape, sous le contrôle de comités d'éthique. La patiente est informée des risques et peut renoncer à tout moment. La greffe est temporaire : l'organe est retiré après la naissance pour arrêter les traitements antirejet.", image: "images/33-2039-greffe-d-uterus-une-naissance-hist/2.png" },
        { text: "L'événement suscite des débats vifs sur le don d'organes, l'accès aux soins et les priorités de la médecine. La mère demande surtout que l'on protège la vie privée de son enfant.", image: "images/33-2039-greffe-d-uterus-une-naissance-hist/3.png" },
        { text: "Dans la vitrine, aucun portrait. Seulement un petit bracelet de maternité, sans nom, et la date.", image: "images/33-2039-greffe-d-uterus-une-naissance-hist/4.png" },
      ] },
    ],
  },
  2040: {
    short: "Nanorobots : traquer le cancer cellule par cellule",
    title: "Nanorobots : traquer le cancer cellule par cellule",
    chapters: [
      { id: "34-2040-nanorobots-traquer-le-cancer-cellu", title: "Nanorobots : traquer le cancer cellule par cellule", kind: "anticipation", paragraphs: [
        { text: "En 2040, la médecine franchit un cap. Des nanorobots, des dispositifs bien plus petits qu'un globule rouge, sont capables de repérer des cellules cancéreuses et de les détruire en épargnant les tissus voisins.", image: "images/34-2040-nanorobots-traquer-le-cancer-cellu/1.png" },
        { text: "Leur histoire commence avec la jalapéine, ce médicament tiré du jalapeño découvert pendant la guerre contre le cancer du côlon. Les chercheurs comprennent comment sa molécule reconnaît certaines cellules malades. Ils fabriquent alors des transporteurs microscopiques qui libèrent leur charge uniquement au bon endroit. La puissance de calcul issue de PHOENIX permet de les concevoir et de les tester virtuellement avant les essais sur les patients.", image: "images/34-2040-nanorobots-traquer-le-cancer-cellu/2.png" },
        { text: "Les premiers traitements sont réservés aux formes les plus résistantes. Ils sont surveillés de près, car un dispositif aussi précis doit aussi pouvoir être éliminé sans danger par l'organisme.", image: "images/34-2040-nanorobots-traquer-le-cancer-cellu/3.png" },
        { text: "Le cancer ne disparaît pas du jour au lendemain. Il est progressivement maîtrisé : de plus en plus de tumeurs deviennent guérissables ou contrôlables. Le grand combat suivant est celui de l'accès. Un traitement réservé aux plus riches ne serait pas une réussite de l'humanité. Plusieurs pays, notamment africains, négocient le droit de le produire chez eux.", image: "images/34-2040-nanorobots-traquer-le-cancer-cellu/4.png" },
        { text: "Récit d'anticipation : ces nanorobots n'existent pas.", image: "images/34-2040-nanorobots-traquer-le-cancer-cellu/4.png" },
      ] },
      { id: "35-2040-rtx-16090-quantum-la-carte-venue-d", title: "RTX 16090 Quantum : la carte venue d'Hokkaido", kind: "anticipation", paragraphs: [
        { text: "En 2040 sort la NVIDIA RTX 16090 Quantum, fabriquée au Japon par Rapidus. Son architecture hybride associe trois façons de calculer : des circuits électroniques classiques, des circuits photoniques qui utilisent la lumière, et un module quantique spécialisé.", image: "images/35-2040-rtx-16090-quantum-la-carte-venue-d/1.png" },
        { text: "Pour certaines opérations seulement, la puissance de calcul est multipliée par 10 000. La précision compte : la carte n'accélère pas tout. Pour ouvrir une page ou écrire un message, elle ne fait pas de miracle. Pour simuler des molécules ou optimiser un réseau électrique, elle change l'échelle du possible.", image: "images/35-2040-rtx-16090-quantum-la-carte-venue-d/2.png" },
        { text: "Les joueurs font la queue pendant des heures. Les laboratoires aussi. Les premiers lots sont en partie réservés aux hôpitaux et aux universités, ce qui déclenche des milliers de messages indignés et un nombre égal de mèmes.", image: "images/35-2040-rtx-16090-quantum-la-carte-venue-d/3.png" },
        { text: "Cette puce raconte surtout une continuité. Les usines bâties dans l'urgence pour ne plus manquer de composants servent désormais la médecine, le climat, la recherche et le divertissement.", image: "images/35-2040-rtx-16090-quantum-la-carte-venue-d/4.png" },
        { text: "La question de son énergie reste posée. Chaque nouvelle génération est jugée sur sa vitesse, mais aussi sur ce qu'elle consomme. En 2040, un calcul inutile est devenu une impolitesse.", image: "images/35-2040-rtx-16090-quantum-la-carte-venue-d/4.png" },
      ] },
    ],
  },
  2041: {
    short: "La Puce : penser et savoir",
    title: "La Puce : penser et savoir",
    chapters: [
      { id: "36-2041-la-puce-penser-et-savoir", title: "La Puce : penser et savoir", kind: "anticipation", paragraphs: [
        { text: "En 2041, la Chine annonce avoir implanté avec succès dans un cerveau humain une puce dotée d'une intelligence artificielle. La personne qui la porte peut accéder à des informations en ligne directement par la pensée.", image: "images/36-2041-la-puce-penser-et-savoir/1.png" },
        { text: "Le point de départ est réel : en mars 2026, la Chine avait autorisé un implant cerveau-machine à visée médicale, destiné à des personnes paralysées pour les aider à retrouver des mouvements de la main. La puce de 2041 va beaucoup plus loin, et elle relève de la fiction.", image: "images/36-2041-la-puce-penser-et-savoir/2.png" },
        { text: "La démonstration fascine. Une question posée, une réponse sans écran ni clavier. Des étudiants imaginent la fin des révisions, des employeurs celle de la formation.", image: "images/36-2041-la-puce-penser-et-savoir/3.png" },
        { text: "Puis les doutes arrivent. Comment distinguer ce que l'on sait de ce que l'on reçoit ? Qui peut lire les signaux du cerveau ? Que se passe-t-il si une information fausse arrive avec la sensation d'un souvenir ? Peut-on refuser une mise à jour ? Une entreprise peut-elle glisser une publicité dans une pensée ?", image: "images/36-2041-la-puce-penser-et-savoir/4.png" },
        { text: "En quelques mois, la liberté de penser devient le débat le plus important de la planète. La réponse viendra deux salles plus loin.", image: "images/36-2041-la-puce-penser-et-savoir/4.png" },
      ] },
    ],
  },
  2042: {
    short: "Un cœur né de ses propres cellules",
    title: "Un cœur né de ses propres cellules",
    chapters: [
      { id: "37-2042-un-cur-ne-de-ses-propres-cellules", title: "Un cœur né de ses propres cellules", kind: "anticipation", paragraphs: [
        { text: "En 2042, des médecins réussissent un premier essai sur un cœur humain cloné. Il ne s'agit pas de copier une personne. À partir des cellules d'un patient, les chercheurs cultivent un organe qui partage son patrimoine génétique.", image: "images/37-2042-un-cur-ne-de-ses-propres-cellules/1.png" },
        { text: "Il a fallu des années pour résoudre les problèmes. Obtenir des cellules ne suffit pas : un cœur a une forme, des valves, des vaisseaux, et des millions de cellules qui doivent battre en rythme. Les équipes construisent une trame qui guide leur croissance, puis entraînent l'organe dans une enceinte qui imite le corps.", image: "images/37-2042-un-cur-ne-de-ses-propres-cellules/2.png" },
        { text: "L'enjeu est immense. Les malades pourraient ne plus attendre un donneur compatible, et le risque de rejet serait fortement réduit.", image: "images/37-2042-un-cur-ne-de-ses-propres-cellules/3.png" },
        { text: "Le jour du premier essai réussi, la chirurgienne raconte avoir attendu le premier battement dans un silence complet.", image: "images/37-2042-un-cur-ne-de-ses-propres-cellules/3.png" },
        { text: "Reste à rendre la technique sûre, abordable et disponible. Reste aussi à fixer la frontière entre soigner avec un organe cultivé et fabriquer un être humain. Les gouvernements ne tarderont pas à la tracer.", image: "images/37-2042-un-cur-ne-de-ses-propres-cellules/4.png" },
        { text: "La brebis Dolly, née en 1996, avait ouvert la question du clonage. En 2042, la réponse commence par un battement.", image: "images/37-2042-un-cur-ne-de-ses-propres-cellules/4.png" },
      ] },
    ],
  },
  2043: {
    short: "Savoir dire non",
    title: "Savoir dire non",
    chapters: [
      { id: "38-2043-savoir-dire-non", title: "Savoir dire non", kind: "anticipation", paragraphs: [
        { text: "En 2043, tous les pays adoptent deux interdictions : la puce qui connecte une intelligence artificielle à la pensée, et le clonage d'êtres humains.", image: "images/38-2043-savoir-dire-non/1.png" },
        { text: "Pour la puce, des cas de dérives ont accéléré la décision : pensées partiellement lisibles, messages commerciaux perçus comme des idées personnelles, personnes incapables de savoir si un choix venait d'elles. Pour le clonage, le principe retenu est qu'aucun être humain ne doit être fabriqué comme la copie d'un autre.", image: "images/38-2043-savoir-dire-non/2.png" },
        { text: "Les traités distinguent clairement ce qui soigne. Les implants médicaux qui rendent un mouvement ou une parole restent autorisés. La culture d'organes à partir des cellules d'un patient aussi. Les porteurs de la puce interdite sont accompagnés pour son retrait ou sa désactivation, sans être traités en coupables.", image: "images/38-2043-savoir-dire-non/3.png" },
        { text: "L'accord n'est pas un miracle diplomatique. Il découle des habitudes prises depuis le sommet de 2037 : se déclarer les incidents, se contrôler mutuellement, discuter même entre rivaux.", image: "images/38-2043-savoir-dire-non/4.png" },
        { text: "Des laboratoires clandestins subsisteront sans doute. Une interdiction ne supprime pas la tentation.", image: "images/38-2043-savoir-dire-non/4.png" },
        { text: "Mais le musée voit ici l'une de ses plus belles réussites : une humanité capable d'inventer quelque chose, d'en mesurer les dangers et de choisir collectivement de s'arrêter.", image: "images/38-2043-savoir-dire-non/4.png" },
      ] },
    ],
  },
  2044: {
    short: "L'Afrique, nouveau centre de gravité",
    title: "L'Afrique, nouveau centre de gravité",
    chapters: [
      { id: "39-2044-l-afrique-nouveau-centre-de-gravit", title: "L'Afrique, nouveau centre de gravité", kind: "anticipation", paragraphs: [
        { text: "En 2044, le regard du monde se tourne vers l'Afrique. Alors que plusieurs puissances historiques vieillissent, de nombreux pays africains conservent une population jeune et en croissance. Le continent dispose aussi de minerais stratégiques, d'un potentiel énergétique considérable et d'un vaste marché intérieur.", image: "images/39-2044-l-afrique-nouveau-centre-de-gravit/1.png" },
        { text: "Plusieurs puissances régionales s'affirment. Le Nigeria pèse par sa démographie et son économie. L'Éthiopie devient un pôle industriel et énergétique, l'Afrique du Sud un centre scientifique, la République démocratique du Congo un fournisseur majeur de minerais. Le Kenya brille dans l'innovation numérique, le Maroc dans l'industrie et l'énergie, l'Égypte dans le commerce et la défense, l'Algérie dans l'énergie.", image: "images/39-2044-l-afrique-nouveau-centre-de-gravit/2.png" },
        { text: "Le changement décisif est la transformation sur place. Au lieu d'exporter seulement des matières brutes, des pays négocient des transferts de technologie et construisent des usines électroniques. Des ingénieurs formés pendant la reconstruction choisissent de rester ou de revenir.", image: "images/39-2044-l-afrique-nouveau-centre-de-gravit/3.png" },
        { text: "Le tableau n'est pas idéal. La corruption, l'instabilité politique, le manque d'infrastructures et les inégalités freinent certains territoires. Les bénéfices des mines ne reviennent pas toujours à ceux qui y travaillent.", image: "images/39-2044-l-afrique-nouveau-centre-de-gravit/4.png" },
        { text: "L'Afrique n'est pas encore la première puissance mondiale, mais elle devient l'un des grands centres du XXIe siècle.", image: "images/39-2044-l-afrique-nouveau-centre-de-gravit/4.png" },
      ] },
    ],
  },
  2045: {
    short: "Projet Prométhée : ne plus vieillir",
    title: "Projet Prométhée : ne plus vieillir",
    chapters: [
      { id: "42-2045-projet-promethee-ne-plus-vieillir", title: "Projet Prométhée : ne plus vieillir", kind: "anticipation", paragraphs: [
        { text: "En 2045, le projet Prométhée annonce la création du premier être humain génétiquement modifié dont le vieillissement biologique est neutralisé. La personne, adulte et volontaire, n'est pas immortelle : un accident ou une blessure grave peuvent toujours la tuer. On parle d'amortalité.", image: "images/42-2045-projet-promethee-ne-plus-vieillir/1.png" },
        { text: "Le traitement combine plusieurs avancées : modification génétique héritière de CRISPR, réparation continue de l'ADN, maintien des télomères, ces extrémités qui protègent les chromosomes, et nanotechnologies issues de la lutte contre le cancer. Les cellules continuent de se régénérer sans subir les limites habituelles de l'âge.", image: "images/42-2045-projet-promethee-ne-plus-vieillir/2.png" },
        { text: "Aucune preuve ne peut encore dire ce qui arrivera dans cent ans. Les chercheurs le reconnaissent.", image: "images/42-2045-projet-promethee-ne-plus-vieillir/2.png" },
        { text: "L'annonce provoque une tempête. Qui y aura droit ? Les inégalités deviendront-elles éternelles ? Comment les générations partageront-elles le travail, les logements, le pouvoir ? Une vie sans limite prévue garde-t-elle la même valeur à chaque journée ? Les États africains, à la population jeune, et les puissances vieillissantes n'abordent pas le débat de la même façon.", image: "images/42-2045-projet-promethee-ne-plus-vieillir/3.png" },
        { text: "Le projet porte le nom de celui qui offrit le feu aux humains. Le mythe rappelle aussi qu'il en paya le prix.", image: "images/42-2045-projet-promethee-ne-plus-vieillir/4.png" },
        { text: "Le musée ne tranche pas. En sortant de cette salle, une seule question vous est posée : que feriez-vous d'un temps sans fin ?", image: "images/42-2045-projet-promethee-ne-plus-vieillir/4.png" },
      ] },
    ],
  },
  2046: {
    short: "Mars : un robot autonome",
    title: "Mars : un robot autonome renvoie ses découvertes vers la Terre",
    chapters: [
      { id: "41-2046-un-robot-autonome-sur-mars", title: "Mars : un robot autonome renvoie ses découvertes vers la Terre", kind: "anticipation", paragraphs: [
        { text: "En 2046, un robot entièrement autonome se pose sur Mars. Personne ne le pilote depuis la Terre : un signal radio met entre trois et vingt-deux minutes pour faire le trajet, bien trop long pour le guider pas à pas. Il choisit seul où rouler, quoi analyser et comment éviter les dangers.", image: "images/41-2046-un-robot-autonome-sur-mars/1.png" },
        { text: "Le robot est un héritage de tout le musée. Ses ordinateurs viennent d'Hokkaido. Ses instruments d'analyse doivent beaucoup aux laboratoires de biologie et de médecine des salles précédentes. Son intelligence artificielle décide seule de ses trajets, mais un ordre d'arrêt envoyé depuis la Terre reste toujours prioritaire, comme l'exige le sommet de 2037.", image: "images/41-2046-un-robot-autonome-sur-mars/2.png" },
        { text: "La mission a demandé autant de soin que la machine. Des équipes de plusieurs continents l'ont conçue ensemble, y compris des pays qui s'affrontaient treize ans plus tôt. Chacune a fourni une pièce : les roues, le bras, les instruments, la petite fusée du retour.", image: "images/41-2046-un-robot-autonome-sur-mars/3.png" },
        { text: "Personne ne cachait les risques. Une tempête de poussière, une roue bloquée ou une erreur de calcul pouvaient tout arrêter, à des dizaines de millions de kilomètres de toute aide.", image: "images/41-2046-un-robot-autonome-sur-mars/3.png" },
        { text: "Pendant des mois, le robot explore, fore et analyse. Il envoie vers la Terre une immense base de données : cartes, relevés du sol et de l'atmosphère, mesures de chaque échantillon, ouverte aux chercheurs du monde entier. Puis il range ses meilleures roches dans une capsule, qu'une petite fusée lance vers l'orbite avant le long voyage du retour.", image: "images/41-2046-un-robot-autonome-sur-mars/4.png" },
        { text: "Quand la capsule se pose sur Terre, des laboratoires de tous les continents se partagent les échantillons. Sur la coque du robot, resté là-bas, les ingénieurs avaient gravé le logo d'une ancienne Nuit de l'Info.", image: "images/41-2046-un-robot-autonome-sur-mars/4.png" },
      ] },
      { id: "44-2046-la-40e-nuit-de-l-info", title: "la 40e Nuit de l'Info", kind: "anticipation", exit: true, paragraphs: [
        { text: "Vous voici revenu à l'entrée, ou presque. En 2046, la Nuit de l'Info fête sa quarantième édition. Le monde est multipolaire et imparfait : les inégalités, la corruption et les rivalités n'ont pas disparu. Mais l'humanité a surmonté une grande partie de ses crises.", image: "images/44-2046-la-40e-nuit-de-l-info/1.png" },
        { text: "Vous repartez avec une mission, celle que le sujet confie aux Nuitudiants : contribuer à façonner un avenir meilleur que celui des salles les plus sombres. Les souvenirs du futur commencent à s'effacer. Le temps presse.", image: "images/44-2046-la-40e-nuit-de-l-info/2.png" },
      ] },
    ],
  },
}
