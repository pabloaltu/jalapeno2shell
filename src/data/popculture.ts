// Culture pop, Internet, mèmes et fun facts, année par année. Affichés :
//   - dans les SALLES ANNEXES (culs-de-sac) : chaque annexe montre une ou deux trouvailles de l'année de sa salle ;
//   - dans les salles du chemin principal des années SANS ARTICLE (2009, 2010, 2013, 2014, 2017, 2018, 2019, 2023, 2025) :
//     leurs quatre premières trouvailles forment la fiche de la salle, `short` donne le titre de la plaque.
// À partir de 2027 (ailes Futur et Ruines), tout est imaginé : c'est la culture pop d'un futur possible.
// Certaines fiches cachent un indice d'EASTER EGG (voir src/data/eggs.ts).
// Fichier partagé avec le serveur : sans JSX, imports avec extension .ts.

export type PopTag = 'MÈME' | 'INTERNET' | 'JEU VIDÉO' | 'ÉCRANS' | 'MUSIQUE' | 'SPORT' | 'SCIENCE' | 'FUN FACT' | 'EASTER EGG'

export interface PopItem {
  tag: PopTag
  title: string
  text: string
}

export interface PopYear {
  short?: string // titre de la plaque, pour les années sans article
  items: PopItem[]
}

/** Première année imaginée (aile Futur) : les fiches suivantes sont de l'anticipation. */
export const POP_FICTION_FROM = 2027

export const POP: Record<number, PopYear> = {
  2006: {
    items: [
      { tag: 'INTERNET', title: 'YouTube change de main', text: 'En octobre 2006, Google rachète YouTube pour 1,65 milliard de dollars. Le site n’a pas deux ans et sa première vidéo montre… des éléphants dans un zoo.' },
      { tag: 'SCIENCE', title: 'Pluton rétrogradée', text: 'En août 2006, l’Union astronomique internationale décide que Pluton n’est plus une planète mais une « planète naine ». Des générations de moyens mnémotechniques sont à refaire.' },
      { tag: 'JEU VIDÉO', title: 'La Wii fait bouger le salon', text: 'Fin 2006, Nintendo lance la Wii et sa manette à détection de mouvement. Avec Wii Sports, des grands-parents se mettent au bowling… et quelques télévisions prennent une manette en plein écran.' },
      { tag: 'SPORT', title: 'Le coup de tête', text: 'Le 9 juillet 2006, en finale de la Coupe du monde, Zinédine Zidane est expulsé après un coup de tête sur Marco Materazzi. La scène devient l’une des images les plus détournées de l’Internet naissant.' },
      { tag: 'FUN FACT', title: 'Personnalité de l’année : vous', text: 'Fin 2006, le magazine Time élit « You », c’est-à-dire vous, personnalité de l’année, avec un miroir sur la couverture : un hommage à tous ceux qui publient sur Internet.' },
    ],
  },
  2007: {
    items: [
      { tag: 'JEU VIDÉO', title: 'Portal et son gâteau', text: 'Sorti en octobre 2007, Portal fait de la physique un casse-tête génial. Une IA, GLaDOS, promet un gâteau au joueur. Spoiler : le gâteau est un mensonge.' },
      { tag: 'EASTER EGG', title: 'Psst… le gâteau', text: 'Une rumeur circule parmi les gardiens : tapez « cake » au clavier n’importe où dans le musée, et Jalo aura quelque chose à vous dire.' },
      { tag: 'MÈME', title: 'Les LOLcats', text: 'En 2007, le site I Can Has Cheezburger? popularise les photos de chats légendées dans un anglais volontairement approximatif. Le chat devient la mascotte officieuse d’Internet.' },
      { tag: 'MÈME', title: 'Le rickroll', text: 'Au printemps 2007, un piège se répand : un lien prometteur qui mène en réalité au clip de Rick Astley de 1987. Être « rickrollé » devient un rite de passage.' },
      { tag: 'ÉCRANS', title: 'Un rat à Paris', text: 'Ratatouille, de Pixar, sort en 2007 : un rat devient chef dans un grand restaurant parisien. Le plat éponyme connaît un regain de popularité inattendu.' },
    ],
  },
  2008: {
    items: [
      { tag: 'INTERNET', title: 'Le livre blanc du Bitcoin', text: 'Le 31 octobre 2008, un certain Satoshi Nakamoto publie neuf pages décrivant une monnaie électronique sans banque. Son identité reste, à ce jour, un mystère.' },
      { tag: 'MUSIQUE', title: 'Spotify démarre', text: 'En octobre 2008, Spotify ouvre en Suède et dans quelques pays d’Europe. L’idée : écouter sans posséder. Le baladeur rempli de MP3 commence à vieillir.' },
      { tag: 'ÉCRANS', title: 'Iron Man ouvre le bal', text: 'En mai 2008, Iron Man lance l’univers cinématographique Marvel. Une scène cachée après le générique apprend au public à rester jusqu’au bout.' },
      { tag: 'ÉCRANS', title: 'Bienvenue chez les Ch’tis', text: 'La comédie de Dany Boon dépasse les 20 millions d’entrées en France en 2008, un record pour un film français à l’époque.' },
      { tag: 'FUN FACT', title: 'Le premier téléphone Android', text: 'À l’automne 2008 sort le HTC Dream (ou T-Mobile G1), premier téléphone sous Android, avec un clavier physique coulissant.' },
    ],
  },
  2009: {
    short: '2009 : Minecraft, Avatar et le premier bitcoin',
    items: [
      { tag: 'INTERNET', title: 'Le bloc genèse', text: 'Le 3 janvier 2009, le premier bloc de Bitcoin est créé. Il contient un message caché : le titre du Times du jour sur le sauvetage des banques par l’État britannique.' },
      { tag: 'JEU VIDÉO', title: 'Minecraft pose son premier bloc', text: 'Le 17 mai 2009, le développeur suédois Markus « Notch » Persson publie une toute première version de Minecraft. Il deviendra le jeu vidéo le plus vendu de l’histoire.' },
      { tag: 'ÉCRANS', title: 'Avatar en 3D', text: 'En décembre 2009, Avatar de James Cameron relance la mode de la 3D au cinéma et devient le plus gros succès du box-office mondial.' },
      { tag: 'SPORT', title: '9 secondes 58', text: 'Le 16 août 2009, à Berlin, Usain Bolt court le 100 m en 9 s 58. Le record du monde tient encore en 2026.' },
      { tag: 'FUN FACT', title: 'Le mot de passe le plus courant', text: 'Fin 2009, une fuite de 32 millions de mots de passe (site RockYou) révèle le champion : « 123456 ». Il reste en tête des classements pendant des années.' },
      { tag: 'INTERNET', title: 'Naissance de WhatsApp', text: 'WhatsApp est fondé en 2009 par deux anciens de Yahoo. À l’origine, l’application servait seulement à afficher un statut à ses contacts.' },
      { tag: 'MÈME', title: '« Je te laisse finir, mais… »', text: 'En septembre 2009, Kanye West interrompt le discours de Taylor Swift aux MTV Video Music Awards. La phrase devient un modèle de mème repris des milliers de fois.' },
      { tag: 'JEU VIDÉO', title: 'League of Legends', text: 'Sorti en octobre 2009, League of Legends devient l’un des piliers de l’e-sport : ses finales mondiales réunissent des millions de spectateurs en ligne.' },
    ],
  },
  2010: {
    short: '2010 : Instagram, l’iPad et un volcan imprononçable',
    items: [
      { tag: 'INTERNET', title: 'Instagram et ses filtres', text: 'Le 6 octobre 2010, Instagram sort sur iPhone. Ses filtres « vintage » donnent à n’importe quelle photo de repas un air de souvenir de vacances.' },
      { tag: 'FUN FACT', title: 'Eyjafjallajökull', text: 'En avril 2010, l’éruption du volcan islandais Eyjafjallajökull cloue au sol une grande partie du trafic aérien européen pendant des jours. Les présentateurs télé souffrent sur la prononciation.' },
      { tag: 'SPORT', title: 'Paul le poulpe', text: 'Pendant la Coupe du monde 2010, un poulpe d’un aquarium allemand « prédit » les résultats des matchs en choisissant une boîte. Il trouve le bon vainqueur huit fois sur huit.' },
      { tag: 'ÉCRANS', title: 'La toupie d’Inception', text: 'Inception sort en juillet 2010. Sa dernière image, une toupie qui tourne encore, fait débattre les spectateurs pendant des années : rêve ou réalité ?' },
      { tag: 'JEU VIDÉO', title: 'Angry Birds partout', text: 'Sorti fin 2009, Angry Birds devient en 2010 le jeu phénomène des smartphones : des oiseaux en colère contre des cochons verts, lancés du bout du doigt.' },
      { tag: 'MÈME', title: 'Trololo', text: 'En 2010, une vidéo de 1976 du chanteur russe Edouard Khil, qui chante sans paroles avec un sourire immense, fait le tour du monde. Il devient « Mr Trololo ».' },
      { tag: 'INTERNET', title: 'L’iPad', text: 'En avril 2010, Apple lance l’iPad. Beaucoup se moquent d’un « gros iPhone ». La tablette s’installe pourtant dans les salons, les cuisines et les salles d’attente.' },
      { tag: 'MÈME', title: 'Le double arc-en-ciel', text: 'Une vidéo amateur où un homme s’émerveille, au bord des larmes, devant un double arc-en-ciel devient virale à l’été 2010. L’émerveillement sincère, version Internet.' },
    ],
  },
  2011: {
    items: [
      { tag: 'MÈME', title: 'Nyan Cat', text: 'En avril 2011, un chat-biscuit en pixel art traverse l’espace en laissant un arc-en-ciel derrière lui, sur une musique entêtante. Certains tiennent des heures devant la vidéo.' },
      { tag: 'ÉCRANS', title: 'L’hiver vient', text: 'En avril 2011, la série Game of Thrones débute. Elle fera de chaque lundi matin un champ de mines à spoilers.' },
      { tag: 'JEU VIDÉO', title: 'Skyrim, le 11/11/11', text: 'The Elder Scrolls V: Skyrim sort le 11 novembre 2011. Un garde y raconte avoir pris une flèche dans le genou : la réplique devient un mème mondial.' },
      { tag: 'ÉCRANS', title: 'Intouchables', text: 'Sorti en novembre 2011, Intouchables, avec Omar Sy et François Cluzet, dépasse les 19 millions d’entrées en France.' },
      { tag: 'INTERNET', title: 'Twitch est lancé', text: 'En juin 2011, Twitch naît d’une branche de Justin.tv consacrée aux jeux vidéo. Regarder les autres jouer devient un loisir à part entière.' },
    ],
  },
  2012: {
    items: [
      { tag: 'MUSIQUE', title: 'Le premier milliard', text: 'Le 21 décembre 2012, le clip Gangnam Style de PSY devient la première vidéo YouTube à dépasser un milliard de vues. Le compteur de YouTube devra plus tard être agrandi.' },
      { tag: 'FUN FACT', title: 'La fin du monde (annulée)', text: 'Selon une lecture très libre du calendrier maya, le monde devait s’arrêter le 21 décembre 2012. Le lendemain, tout le monde était encore là, un peu déçu.' },
      { tag: 'EASTER EGG', title: 'YOLO', text: '« You only live once » : en 2012, l’acronyme YOLO est partout. Un vieux gardien affirme que taper « yolo » dans le musée réveille quelqu’un.' },
      { tag: 'SCIENCE', title: 'Le saut depuis la stratosphère', text: 'Le 14 octobre 2012, Felix Baumgartner saute d’une capsule à près de 39 km d’altitude et franchit le mur du son en chute libre. Des millions de personnes suivent le direct sur YouTube.' },
      { tag: 'SCIENCE', title: 'Curiosity sur Mars', text: 'En août 2012, le rover Curiosity se pose sur Mars grâce à une grue volante. Les « sept minutes de terreur » de l’atterrissage se vivent en direct sur Internet.' },
    ],
  },
  2013: {
    short: '2013 : Doge, selfies et Harlem Shake',
    items: [
      { tag: 'MÈME', title: 'Doge', text: 'Un shiba inu qui regarde de côté, entouré de phrases en Comic Sans au charabia volontaire : « wow », « very musée ». Doge est le mème de 2013, et inspire même une cryptomonnaie.' },
      { tag: 'FUN FACT', title: 'Selfie, mot de l’année', text: 'En 2013, les dictionnaires Oxford élisent « selfie » mot de l’année. Le bras tendu devient un geste universel.' },
      { tag: 'MÈME', title: 'Harlem Shake', text: 'Février 2013 : une personne danse seule, puis la musique « drop » et tout le monde se déchaîne, déguisé. Des milliers de bureaux, d’équipes et d’écoles publient leur version.' },
      { tag: 'JEU VIDÉO', title: 'GTA V, un milliard en trois jours', text: 'Sorti en septembre 2013, Grand Theft Auto V rapporte plus d’un milliard de dollars en trois jours, plus vite que n’importe quel film ou jeu avant lui.' },
      { tag: 'EASTER EGG', title: 'Much secret, very wow', text: 'Une légende du musée raconte que celui qui tape « doge » au clavier voit le musée parler comme un shiba inu. Wow.' },
      { tag: 'JEU VIDÉO', title: 'Cookie Clicker', text: 'En août 2013, Cookie Clicker propose de cliquer sur un cookie. Puis d’acheter des grands-mères qui font des cookies. Des millions de clics plus tard, on ne sait plus pourquoi on clique.' },
      { tag: 'INTERNET', title: 'Six secondes de Vine', text: 'Lancé en janvier 2013, Vine impose des vidéos de six secondes qui tournent en boucle. Une génération d’humoristes apprend à être drôle très, très vite.' },
      { tag: 'ÉCRANS', title: 'La Reine des neiges', text: 'Fin 2013, La Reine des neiges devient le film d’animation le plus rentable de l’époque. Sa chanson phare résonne dans toutes les cours de récréation.' },
    ],
  },
  2014: {
    short: '2014 : Ice Bucket Challenge et respects payés',
    items: [
      { tag: 'INTERNET', title: 'L’Ice Bucket Challenge', text: 'À l’été 2014, des millions de personnes se versent un seau d’eau glacée sur la tête pour soutenir la recherche sur la maladie de Charcot, et défient trois amis d’en faire autant.' },
      { tag: 'MÈME', title: 'Press F to Pay Respects', text: 'Dans Call of Duty: Advanced Warfare (2014), le jeu demande d’appuyer sur F pour rendre hommage lors d’un enterrement. Internet en fait un mème : « F » pour compatir. Essayez donc ici.' },
      { tag: 'JEU VIDÉO', title: 'Flappy Bird s’envole', text: 'En février 2014, le créateur de Flappy Bird retire son jeu des boutiques en pleine gloire, jugeant qu’il rendait les gens trop accros. Des téléphones où il était installé se revendent alors à prix d’or.' },
      { tag: 'SCIENCE', title: 'Atterrir sur une comète', text: 'Le 12 novembre 2014, le petit robot Philae, parti avec la sonde Rosetta dix ans plus tôt, se pose sur la comète Tchouri. Il rebondit deux fois avant de s’immobiliser.' },
      { tag: 'FUN FACT', title: 'Minecraft vaut 2,5 milliards', text: 'En septembre 2014, Microsoft rachète Mojang, le studio de Minecraft, pour 2,5 milliards de dollars. Pas mal pour un jeu de blocs.' },
      { tag: 'INTERNET', title: 'Twitch joue à Pokémon', text: 'En février 2014, des dizaines de milliers de spectateurs pilotent ensemble une partie de Pokémon en tapant des commandes dans le chat. Le chaos finit… par gagner.' },
      { tag: 'MÈME', title: 'Le selfie des Oscars', text: 'En mars 2014, Ellen DeGeneres publie un selfie de stars pris pendant la cérémonie des Oscars. Il devient le message le plus partagé de l’histoire de Twitter à l’époque.' },
      { tag: 'SPORT', title: '7 à 1', text: 'Le 8 juillet 2014, en demi-finale de la Coupe du monde, l’Allemagne bat le Brésil 7 à 1, chez lui. Au Brésil, « 7 à 1 » devient une expression pour dire « désastre ».' },
    ],
  },
  2015: {
    items: [
      { tag: 'MÈME', title: 'La robe', text: 'Février 2015 : une photo de robe divise la planète. Bleue et noire, ou blanche et dorée ? (Elle était bleue et noire.) Notre cerveau ne voit pas tous les mêmes couleurs.' },
      { tag: 'FUN FACT', title: 'Le 21 octobre 2015', text: 'C’est le jour où Marty McFly arrive dans le futur dans Retour vers le futur II. Le monde réel n’avait toujours pas d’hoverboard, ni de voitures volantes.' },
      { tag: 'SCIENCE', title: 'Pluton en gros plan', text: 'Le 14 juillet 2015, la sonde New Horizons survole Pluton et révèle un grand cœur clair à sa surface. Rétrogradée en 2006, la planète naine reçoit enfin sa photo de famille.' },
      { tag: 'JEU VIDÉO', title: 'Undertale', text: 'Sorti en septembre 2015, Undertale, créé presque seul par Toby Fox, propose de finir un jeu de rôle sans tuer personne. Le pacifisme devient une stratégie.' },
      { tag: 'ÉCRANS', title: 'Le Réveil de la Force', text: 'En décembre 2015, Star Wars revient au cinéma, dix ans après le précédent épisode, et bat des records de recettes en quelques jours.' },
    ],
  },
  2016: {
    items: [
      { tag: 'JEU VIDÉO', title: 'Pokémon GO', text: 'Juillet 2016 : des foules arpentent les parcs, téléphone en main, pour attraper des Pokémon en réalité augmentée. Des musées découvrent des Pokémon dans leurs galeries.' },
      { tag: 'MÈME', title: 'Le Mannequin Challenge', text: 'Novembre 2016 : on se fige en pleine action pendant qu’une caméra traverse la pièce. Des équipes de sport, des hôpitaux et des plateaux télé s’y mettent.' },
      { tag: 'ÉCRANS', title: 'Stranger Things', text: 'En juillet 2016, Netflix sort Stranger Things, série pleine de vélos, de talkies-walkies et de nostalgie des années 1980.' },
      { tag: 'EASTER EGG', title: 'Haut, haut, bas, bas…', text: 'Le code Konami (↑ ↑ ↓ ↓ ← → ← → B A) date de 1986 et se cache encore dans des sites et des jeux. Un gardien jure qu’il fonctionne dans ce musée.' },
      { tag: 'FUN FACT', title: 'Enfin, Leo', text: 'En février 2016, Leonardo DiCaprio reçoit enfin l’Oscar du meilleur acteur pour The Revenant. Internet, qui comptait ses nominations ratées depuis des années, perd un running gag.' },
    ],
  },
  2017: {
    short: '2017 : fidget spinners et petit ami distrait',
    items: [
      { tag: 'MÈME', title: 'Le petit ami distrait', text: 'Une photo de banque d’images montre un homme qui se retourne sur une passante sous le regard outré de sa compagne. En 2017, elle sert à illustrer toutes les tentations du monde.' },
      { tag: 'FUN FACT', title: 'La folie du fidget spinner', text: 'Au printemps 2017, une petite toupie à roulements à billes envahit les poches et les salles de classe, avant de disparaître presque aussi vite.' },
      { tag: 'JEU VIDÉO', title: 'La Switch', text: 'Le 3 mars 2017, Nintendo sort la Switch, console de salon qui se transforme en console portable, avec Zelda: Breath of the Wild.' },
      { tag: 'SPORT', title: 'Paris aura ses Jeux', text: 'En septembre 2017, à Lima, Paris est officiellement désignée ville hôte des Jeux olympiques de 2024. Rendez-vous quelques salles plus loin.' },
      { tag: 'MUSIQUE', title: 'Despacito', text: 'En août 2017, le clip de Despacito devient la vidéo la plus regardée de YouTube. Personne n’a pu échapper au refrain cet été-là.' },
      { tag: 'JEU VIDÉO', title: 'Fortnite Battle Royale', text: 'En septembre 2017, Fortnite ajoute un mode gratuit à 100 joueurs. Ses danses de victoire finiront dans les cours d’école du monde entier.' },
      { tag: 'MÈME', title: 'Salt Bae', text: 'En janvier 2017, un restaurateur turc saupoudre le sel sur une viande d’un geste théâtral, coude replié. Le geste devient un mème mondial.' },
      { tag: 'SCIENCE', title: 'L’éclipse américaine', text: 'Le 21 août 2017, une éclipse totale de Soleil traverse les États-Unis d’un océan à l’autre. Des millions de personnes lèvent la tête, lunettes spéciales sur le nez.' },
    ],
  },
  2018: {
    short: '2018 : une voiture dans l’espace et deux étoiles',
    items: [
      { tag: 'SCIENCE', title: 'Une Tesla en orbite', text: 'En février 2018, une fusée Falcon Heavy envoie une voiture rouge dans l’espace, un mannequin en combinaison au volant. Sur le tableau de bord : « Don’t panic », clin d’œil au Guide du voyageur galactique.' },
      { tag: 'SPORT', title: 'Deux étoiles', text: 'Le 15 juillet 2018, l’équipe de France bat la Croatie 4 à 2 et devient championne du monde pour la deuxième fois.' },
      { tag: 'MÈME', title: 'Yanny ou Laurel ?', text: 'En mai 2018, un enregistrement audio de quelques secondes divise Internet : certains entendent « Yanny », d’autres « Laurel ». La robe de 2015, version oreilles.' },
      { tag: 'FUN FACT', title: 'Le règne des bannières cookies', text: 'Le 25 mai 2018, le RGPD entre en vigueur en Europe. Du jour au lendemain, chaque site demande la permission de déposer ses cookies. Les cookies de 2013, eux, se cliquaient.' },
      { tag: 'EASTER EGG', title: 'La réponse', text: 'Dans le Guide du voyageur galactique, la réponse à la grande question sur la vie, l’univers et le reste est « 42 ». Que se passe-t-il si on tape 42 dans le musée ?' },
      { tag: 'JEU VIDÉO', title: 'Fortnite partout', text: 'En 2018, Fortnite devient un phénomène planétaire. Ses danses, comme le « floss », débarquent sur les terrains de foot professionnels.' },
      { tag: 'ÉCRANS', title: 'Black Panther', text: 'Sorti en février 2018, Black Panther devient un phénomène culturel et le premier film de super-héros nommé à l’Oscar du meilleur film.' },
      { tag: 'JEU VIDÉO', title: 'Red Dead Redemption 2', text: 'En octobre 2018, Rockstar sort un western d’un détail maniaque : la barbe du héros pousse au fil des jours, et il faut penser à la raser.' },
    ],
  },
  2019: {
    short: '2019 : un trou noir, un œuf et un bébé vert',
    items: [
      { tag: 'SCIENCE', title: 'La première photo d’un trou noir', text: 'Le 10 avril 2019, le réseau de radiotélescopes Event Horizon Telescope dévoile l’ombre du trou noir de la galaxie M87 : un anneau orange flou, et un exploit planétaire.' },
      { tag: 'MÈME', title: 'L’œuf d’Instagram', text: 'En janvier 2019, la simple photo d’un œuf devient la publication la plus aimée d’Instagram, détrônant une célébrité. Objectif du compte : battre un record. Mission accomplie.' },
      { tag: 'ÉCRANS', title: 'Endgame', text: 'Avengers: Endgame dépasse Avatar en juillet 2019 et devient le plus gros succès du box-office mondial… jusqu’à ce qu’Avatar reprenne la tête en 2021.' },
      { tag: 'MÈME', title: 'La femme qui crie sur un chat', text: 'En 2019, deux images sans rapport sont collées côte à côte : une femme en colère et un chat blanc, perplexe devant son assiette. Le duo devient un mème inusable.' },
      { tag: 'JEU VIDÉO', title: 'Fortnite avalé', text: 'Le 13 octobre 2019, un trou noir engloutit l’île de Fortnite. Pendant près de deux jours, le jeu n’affiche plus qu’un écran noir, regardé en direct par des millions de joueurs.' },
      { tag: 'FUN FACT', title: 'Notre-Dame', text: 'Le 15 avril 2019, un incendie détruit la flèche et la charpente de Notre-Dame de Paris. La cathédrale rouvrira en décembre 2024, après un chantier record.' },
      { tag: 'MUSIQUE', title: '19 semaines au sommet', text: 'En 2019, Old Town Road de Lil Nas X reste 19 semaines numéro un aux États-Unis, un record à l’époque. Un morceau country-rap né en partie grâce aux mèmes.' },
      { tag: 'ÉCRANS', title: 'Bébé Yoda', text: 'En novembre 2019, la série The Mandalorian révèle un petit personnage vert aux grandes oreilles. Internet fond immédiatement.' },
    ],
  },
  2020: {
    items: [
      { tag: 'JEU VIDÉO', title: 'Animal Crossing, l’île refuge', text: 'Sorti en mars 2020, au début des confinements, Animal Crossing: New Horizons devient un lieu de rendez-vous : on y fête des anniversaires et même des mariages.' },
      { tag: 'JEU VIDÉO', title: 'Among Us et le mot « sus »', text: 'Sorti en 2018, Among Us explose en 2020. Qui est l’imposteur ? Le mot « sus » (suspect) entre dans le vocabulaire de toute une génération.' },
      { tag: 'MÈME', title: 'La danse du cercueil', text: 'En 2020, une vidéo de porteurs de cercueil ghanéens qui dansent en rythme devient le mème des chutes spectaculaires. Humour noir d’une année difficile.' },
      { tag: 'FUN FACT', title: 'Zoom, de 10 à 300 millions', text: 'Selon l’entreprise, Zoom passe d’environ 10 millions de participants par jour fin 2019 à 300 millions en avril 2020. « Tu es en sourdine » devient la phrase de l’année.' },
      { tag: 'INTERNET', title: 'L’année TikTok', text: 'En 2020, TikTok devient l’application la plus téléchargée au monde. Danses, recettes de pain maison et café fouetté défilent par millions.' },
    ],
  },
  2021: {
    items: [
      { tag: 'ÉCRANS', title: 'Squid Game', text: 'En septembre 2021, la série coréenne Squid Game devient la série la plus regardée de Netflix. Les survêtements verts et le jeu « 1, 2, 3, soleil » font le tour du monde.' },
      { tag: 'MÈME', title: 'Les moufles de Bernie', text: 'En janvier 2021, le sénateur Bernie Sanders, assis bras croisés avec de grosses moufles tricotées, est copié-collé partout : sur la Lune, au Louvre, dans des tableaux célèbres.' },
      { tag: 'INTERNET', title: 'La fièvre des NFT', text: 'En mars 2021, une œuvre numérique de l’artiste Beeple se vend 69 millions de dollars chez Christie’s sous forme de NFT. Des singes dessinés suivent, à des prix vertigineux.' },
      { tag: 'FUN FACT', title: 'Le bateau coincé', text: 'En mars 2021, le porte-conteneurs Ever Given se met en travers du canal de Suez pendant six jours. Une petite pelleteuse face au géant devient le symbole des tâches impossibles.' },
      { tag: 'ÉCRANS', title: 'Lupin', text: 'En janvier 2021, la série française Lupin, avec Omar Sy, devient un succès mondial sur Netflix. Un gentleman cambrioleur… dans un musée, justement.' },
    ],
  },
  2022: {
    items: [
      { tag: 'INTERNET', title: 'Wordle', text: 'Début 2022, un jeu de lettres gratuit, un mot par jour, inonde les réseaux de petits carrés verts et jaunes. Le New York Times le rachète en janvier.' },
      { tag: 'SCIENCE', title: 'Les images de James Webb', text: 'En juillet 2022, le télescope spatial James Webb publie ses premières images : des galaxies par milliers dans un coin de ciel grand comme un grain de sable tenu à bout de bras.' },
      { tag: 'INTERNET', title: 'ChatGPT', text: 'Le 30 novembre 2022, ChatGPT est ouvert au public. En deux mois, il compte environ 100 millions d’utilisateurs. Les devoirs ne seront plus jamais les mêmes.' },
      { tag: 'SPORT', title: 'La finale folle', text: 'Le 18 décembre 2022, l’Argentine bat la France aux tirs au but après un match à 3-3 et un triplé de Kylian Mbappé. Beaucoup la tiennent pour la plus belle finale de l’histoire.' },
      { tag: 'JEU VIDÉO', title: 'Elden Ring', text: 'Sorti en février 2022, Elden Ring, difficile et immense, devient un succès mondial. « Essaie un saut » devient le conseil le plus inutile du monde.' },
    ],
  },
  2023: {
    short: '2023 : Barbenheimer et le pape en doudoune',
    items: [
      { tag: 'ÉCRANS', title: 'Barbenheimer', text: 'Le 19 juillet 2023 en France, Barbie et Oppenheimer sortent le même jour. Internet décide d’en faire un double programme : rose bonbon, puis bombe atomique.' },
      { tag: 'MÈME', title: 'Le pape en doudoune', text: 'En mars 2023, une image du pape François en grande doudoune blanche fait le tour du monde. Elle a été générée par une IA : beaucoup y ont cru. Le faux devient très facile à fabriquer.' },
      { tag: 'JEU VIDÉO', title: 'Baldur’s Gate 3', text: 'Sorti en août 2023, Baldur’s Gate 3 remporte le prix du jeu de l’année aux Game Awards. On peut y finir une quête en parlant à un ours.' },
      { tag: 'INTERNET', title: 'Skibidi Toilet', text: 'En 2023, une série de courtes vidéos absurdes, où des têtes chantantes sortent de toilettes, devient un phénomène chez les plus jeunes. Les adultes, eux, ne comprennent rien.' },
      { tag: 'SPORT', title: 'La Coupe du monde de rugby en France', text: 'De septembre à octobre 2023, la France accueille la Coupe du monde de rugby. L’Afrique du Sud la remporte pour la quatrième fois.' },
      { tag: 'MUSIQUE', title: 'The Eras Tour', text: 'En 2023, la tournée de Taylor Swift devient un phénomène économique : hôtels pleins, restaurants bondés, et même de petites secousses enregistrées par des sismographes pendant un concert à Seattle.' },
      { tag: 'JEU VIDÉO', title: 'Zelda: Tears of the Kingdom', text: 'En mai 2023, Zelda revient avec un pouvoir de construction. Les joueurs fabriquent des machines volantes, des robots… et des engins de torture pour les monstres.' },
      { tag: 'ÉCRANS', title: 'Super Mario au cinéma', text: 'En avril 2023, Super Mario Bros., le film, dépasse le milliard de dollars de recettes. Le plombier de 1985 est plus en forme que jamais.' },
    ],
  },
  2024: {
    items: [
      { tag: 'SPORT', title: 'Le tireur nonchalant', text: 'Aux Jeux de Paris, le tireur turc Yusuf Dikeç décroche l’argent une main dans la poche, sans équipement spécial. Sa pose devient un mème mondial.' },
      { tag: 'MÈME', title: 'Moo Deng', text: 'En septembre 2024, un bébé hippopotame pygmée d’un zoo thaïlandais, Moo Deng, devient une star mondiale grâce à ses airs grincheux et ses petites morsures.' },
      { tag: 'FUN FACT', title: 'Brain rot', text: 'Les dictionnaires Oxford élisent « brain rot » (pourriture du cerveau) mot de l’année 2024 : l’effet supposé de trop de vidéos sans intérêt. Ce musée, lui, est garanti nutritif.' },
      { tag: 'JEU VIDÉO', title: 'Balatro', text: 'En 2024, Balatro, jeu de poker en solo aux combos absurdes, devient un succès surprise. Comme la machine à sous du salon : on dit « une dernière partie », et on ment.' },
      { tag: 'FUN FACT', title: 'Notre-Dame rouvre', text: 'Le 7 décembre 2024, Notre-Dame de Paris rouvre ses portes, cinq ans après l’incendie de 2019 exposé quelques salles en arrière.' },
    ],
  },
  2025: {
    short: '2025 : brainrot italien, Labubu et un casse au Louvre',
    items: [
      { tag: 'MÈME', title: 'Le brainrot italien', text: 'Début 2025, des créatures absurdes générées par IA, comme un requin en baskets ou une bûche armée d’une batte, envahissent les réseaux avec des noms à rallonge en faux italien.' },
      { tag: 'FUN FACT', title: 'Casse au Louvre', text: 'Le 19 octobre 2025, des voleurs dérobent des joyaux de la Couronne au musée du Louvre en quelques minutes. Le général Jalo, lui, a renforcé la sécurité de ses vitrines.' },
      { tag: 'INTERNET', title: 'La fièvre Labubu', text: 'En 2025, de petites peluches aux dents pointues, les Labubu, vendues dans des boîtes surprises, deviennent l’accessoire qu’on accroche à son sac. Les files d’attente débordent.' },
      { tag: 'JEU VIDÉO', title: 'La Switch 2', text: 'Le 5 juin 2025, Nintendo sort la Switch 2. Huit ans après la première, la console hybride grandit, avec Mario Kart World en vedette.' },
      { tag: 'JEU VIDÉO', title: 'Clair Obscur, fait en France', text: 'En avril 2025, Clair Obscur: Expedition 33, développé par le studio montpelliérain Sandfall Interactive, devient un énorme succès critique et public.' },
      { tag: 'ÉCRANS', title: 'Le chicken jockey', text: 'En avril 2025, Minecraft, le film, sort au cinéma. Une scène avec un poulet chevauché par un bébé zombie déclenche des cris et des lancers de pop-corn dans les salles.' },
      { tag: 'MÈME', title: '6-7', text: 'En 2025, deux chiffres criés en balançant les mains, « six-seven », envahissent les cours d’école. Personne ne sait vraiment ce que ça veut dire, et c’est le principe.' },
      { tag: 'ÉCRANS', title: 'Les chasseuses de démons', text: 'Sorti en juin 2025, le film d’animation KPop Demon Hunters devient l’un des films les plus vus de l’histoire de Netflix, et sa chanson Golden un tube mondial.' },
    ],
  },
  2026: {
    items: [
      { tag: 'SPORT', title: 'Une Coupe du monde à 48', text: 'À l’été 2026, la Coupe du monde se joue pour la première fois à 48 équipes, dans trois pays : États-Unis, Canada et Mexique.' },
      { tag: 'SPORT', title: 'Milan-Cortina', text: 'En février 2026, l’Italie accueille les Jeux olympiques d’hiver, répartis entre Milan et les montagnes de Cortina d’Ampezzo.' },
      { tag: 'FUN FACT', title: 'Vingt ans de Twitter', text: 'Le 21 mars 2026, le premier message de Twitter fête ses vingt ans. Le réseau s’appelle X depuis 2023, mais tout le monde dit encore « tweeter ».' },
      { tag: 'FUN FACT', title: 'La 20e Nuit de l’Info', text: 'En 2026, la Nuit de l’Info fête sa vingtième édition. Si vous jouez à ce jeu cette nuit-là : courage, le soleil se lève bientôt.' },
    ],
  },

  // ---------- Aile Futur : culture pop imaginée (prospective) ----------
  2027: {
    items: [
      { tag: 'MÈME', title: 'Le robot qui plie le linge', text: 'Imaginé : en 2027, la vidéo d’un robot ménager qui abandonne devant un drap-housse devient le mème de l’année. Même les machines ont leurs limites.' },
      { tag: 'FUN FACT', title: 'Le mot de l’année', text: 'Imaginé : « vérifié-humain ». Le petit badge qui prouve qu’un message a été écrit par une personne devient plus recherché que les abonnés.' },
      { tag: 'JEU VIDÉO', title: 'Les rétro-consoles', text: 'Imaginé : les consoles des années 2000 redeviennent à la mode. Les adolescents découvrent la joie de souffler dans une cartouche.' },
    ],
  },
  2028: {
    items: [
      { tag: 'SPORT', title: 'Los Angeles', text: 'Prévu : à l’été 2028, Los Angeles accueille les Jeux olympiques pour la troisième fois, après 1932 et 1984.' },
      { tag: 'MÈME', title: 'Le commentateur IA perdu', text: 'Imaginé : un commentateur sportif automatique confond deux nageurs pendant tout un 200 m. « Il a nagé dans le mauvais couloir » devient l’excuse universelle.' },
      { tag: 'FUN FACT', title: 'Le carnet papier', text: 'Imaginé : les ventes de carnets et de stylos repartent à la hausse. Écrire à la main devient un signe de distinction… et un moyen de garder un secret.' },
    ],
  },
  2029: {
    items: [
      { tag: 'SCIENCE', title: 'Apophis passe tout près', text: 'Prévu : le 13 avril 2029, l’astéroïde Apophis, large d’environ 340 mètres, passera à environ 32 000 km de la Terre, plus près que certains satellites. Visible à l’œil nu depuis une partie du globe.' },
      { tag: 'MÈME', title: '« Débranché »', text: 'Imaginé : pendant la Grande Rupture, le mot « débranché » sert à tout : pour dire qu’on est fatigué, ruiné, ou simplement sans réseau.' },
      { tag: 'FUN FACT', title: 'Le retour de la radio', text: 'Imaginé : quand les écrans manquent, les vieux postes de radio à piles se revendent à prix d’or. Les grands-parents savent encore régler la molette.' },
    ],
  },
  2030: {
    items: [
      { tag: 'SPORT', title: 'Une Coupe du monde du centenaire', text: 'Prévu : la Coupe du monde 2030 se jouera au Maroc, en Espagne et au Portugal, avec trois matchs d’ouverture en Uruguay, en Argentine et au Paraguay pour fêter les cent ans de la première édition.' },
      { tag: 'MÈME', title: '« J’ai une puce PHOENIX »', text: 'Imaginé : posséder un appareil avec une puce de la relance devient la fierté de l’année. On affiche fièrement l’autocollant au dos du téléphone.' },
      { tag: 'JEU VIDÉO', title: 'Le jeu sans connexion', text: 'Imaginé : un studio indépendant sort un grand jeu qui fonctionne sans aucune connexion. Argument de vente principal : il marche.' },
    ],
  },
  2031: {
    items: [
      { tag: 'SCIENCE', title: 'Adieu la Station spatiale', text: 'Prévu par la NASA : la Station spatiale internationale doit être désorbitée vers le début des années 2030, et finir sa course au-dessus d’une zone déserte du Pacifique.' },
      { tag: 'MÈME', title: 'Le drone timide', text: 'Imaginé : une vidéo de drone de livraison qui tourne trois fois autour d’un chat avant d’oser déposer son colis devient l’image la plus partagée de l’année.' },
      { tag: 'FUN FACT', title: 'Les mots de passe', text: 'Imaginé : « 123456 » reste, malgré tout, le mot de passe le plus utilisé. Certaines traditions sont indestructibles.' },
    ],
  },
  2032: {
    items: [
      { tag: 'SPORT', title: 'Brisbane', text: 'Prévu : en 2032, Brisbane, en Australie, accueille les Jeux olympiques d’été.' },
      { tag: 'MÈME', title: 'La recette du ventre vide', text: 'Imaginé : pendant l’année de la faim, les recettes « avec trois fois rien » deviennent le contenu le plus partagé. La soupe de cailloux revient à la mode, sans les cailloux.' },
      { tag: 'FUN FACT', title: 'Les potagers de balcon', text: 'Imaginé : chaque balcon devient un potager. On s’échange des graines comme on s’échangeait des cartes Pokémon.' },
    ],
  },
  2033: {
    items: [
      { tag: 'MUSIQUE', title: 'Le chant du silence', text: 'Imaginé : le jour où les armes se taisent, une chanson composée de bruits du quotidien, sans aucun instrument, devient l’hymne non officiel de la paix.' },
      { tag: 'MÈME', title: '« Pose ça »', text: 'Imaginé : une caricature de soldat qui pose son casque comme on pose un téléphone après une longue journée fait le tour des réseaux.' },
      { tag: 'FUN FACT', title: 'La machine à sous du salon', text: 'Le salon de jeu de l’aile Futur aurait été installé cette année-là. Les gardiens assurent que la maison ne gagne que 3,5 %. Les joueurs disent le contraire.' },
    ],
  },
  2034: {
    items: [
      { tag: 'FUN FACT', title: 'Le grand reboisement', text: 'Imaginé : des écoles plantent un arbre par élève. Les cours de récréation deviennent des petites forêts.' },
      { tag: 'MÈME', title: 'Le pigeon voyageur 2.0', text: 'Imaginé : faute de réseau dans certaines régions, un club relance les pigeons voyageurs. Le général Jalo, qui en parlait depuis 2006, se sent enfin compris.' },
      { tag: 'JEU VIDÉO', title: 'Le jeu de plantation', text: 'Imaginé : le jeu le plus joué de l’année consiste à faire repousser une forêt en temps réel. Il faut des mois pour voir le premier chêne.' },
    ],
  },
  2035: {
    items: [
      { tag: 'SCIENCE', title: 'Une étoile au labo', text: 'Imaginé : les vidéos de plasma chaud d’ITER deviennent les fonds d’écran les plus téléchargés de l’année.' },
      { tag: 'MÈME', title: '« Ça chauffe »', text: 'Imaginé : chaque fois qu’un débat s’enflamme, on publie l’image d’un tokamak avec la légende « ça chauffe à 150 millions de degrés ».' },
      { tag: 'FUN FACT', title: 'Le Soleil, lui, s’en moque', text: 'Pour comparaison, le cœur du Soleil est à environ 15 millions de degrés. Un tokamak doit être environ dix fois plus chaud, car il ne bénéficie pas de l’écrasante gravité solaire.' },
    ],
  },
  2036: {
    items: [
      { tag: 'MÈME', title: 'La nuit sans réseau', text: 'Imaginé : après la panne, des milliers de personnes publient la même photo, prise au retour du réseau : un ciel étoilé, enfin visible en ville.' },
      { tag: 'FUN FACT', title: 'Les jeux de société', text: 'Imaginé : pendant la nuit sans réseau, les ventes de jeux de société explosent. Le Monopoly fait encore des victimes.' },
      { tag: 'INTERNET', title: 'Le message de retour', text: 'Imaginé : le premier message publié au retour du réseau, « vous êtes encore là ? », reçoit des centaines de millions de réponses.' },
    ],
  },

  // ---------- Aile Ruines : la culture pop retrouvée dans les décombres (fiction) ----------
  2037: {
    items: [
      { tag: 'FUN FACT', title: 'Archéologie du mème', text: 'Fiction : des archéologues découvrent un Nyan Cat gravé sur un mur de béton. Ils mettent trois semaines à comprendre que ce n’est pas une divinité.' },
      { tag: 'MÈME', title: 'Le sommet des IA', text: 'Fiction : la photo officielle du sommet de l’IA montre des délégués humains… et un écran qui a l’air de s’ennuyer. Elle devient le mème de l’année.' },
      { tag: 'JEU VIDÉO', title: 'Le retour de Minecraft', text: 'Fiction : des enfants reconstruisent leur quartier en blocs pour aider les urbanistes. Certaines maisons ont des toboggans.' },
    ],
  },
  2038: {
    items: [
      { tag: 'SCIENCE', title: 'Le bug de l’an 2038', text: 'Réel : le 19 janvier 2038 à 3 h 14 min 07 s (UTC), les vieux systèmes qui comptent le temps en secondes sur 32 bits depuis 1970 arrivent au bout de leur compteur. Les informaticiens s’y préparent depuis des années.' },
      { tag: 'MÈME', title: '« Il est 1901 »', text: 'Fiction : une vieille horloge mal corrigée revient en 1901 après le bug de 2038. Tout le monde publie « il est 1901 » pour dire qu’on est perdu.' },
      { tag: 'FUN FACT', title: 'La paix en direct', text: 'Fiction : la signature de la paix au Proche-Orient est regardée par plus de monde que n’importe quelle finale sportive.' },
    ],
  },
  2039: {
    items: [
      { tag: 'FUN FACT', title: 'Les fossiles de clés USB', text: 'Fiction : on retrouve dans les ruines des milliers de clés USB. La plupart contiennent des photos de vacances et un dossier « Nouveau dossier (3) ».' },
      { tag: 'MÈME', title: 'Le chat de 2007', text: 'Fiction : un vieux LOLcat retrouvé sur un disque dur devient la mascotte des archéologues numériques. Il a toujours aussi faim de cheeseburgers.' },
      { tag: 'SCIENCE', title: 'Une naissance historique', text: 'Fiction : la nouvelle de la naissance exposée dans cette aile fait le tour du monde en quelques minutes, portée par des réseaux enfin réparés.' },
    ],
  },
  2040: {
    items: [
      { tag: 'MÈME', title: 'Le nanorobot qui salue', text: 'Fiction : une image de microscope semble montrer un nanorobot faisant coucou. C’est une illusion d’optique, mais personne ne veut le croire.' },
      { tag: 'FUN FACT', title: 'Le musée retrouvé', text: 'Fiction : des explorateurs pénètrent dans le musée de Jalapeville et trouvent, au fond d’une salle, une table de blackjack encore en état de marche.' },
      { tag: 'JEU VIDÉO', title: 'Les jeux de 2010', text: 'Fiction : un festival rejoue les jeux mobiles des années 2010. Les oiseaux en colère n’ont rien perdu de leur rancune.' },
    ],
  },
  2041: {
    items: [
      { tag: 'FUN FACT', title: 'Penser et savoir', text: 'Fiction : avec la Puce, on peut apprendre une langue en dormant. Le mème de l’année montre quelqu’un qui parle couramment latin… à son chat.' },
      { tag: 'MÈME', title: 'Le vieux « F »', text: 'Fiction : les historiens d’Internet redécouvrent le « F » de 2014. On le tape encore pour saluer une machine qu’on débranche.' },
      { tag: 'INTERNET', title: 'Le grand ménage', text: 'Fiction : une loi oblige à effacer les données inutiles. Des millions de captures d’écran floues disparaissent en une nuit.' },
    ],
  },
  2042: {
    items: [
      { tag: 'EASTER EGG', title: 'L’année de la réponse', text: 'Fiction : en 2042, les fans du Guide du voyageur galactique fêtent « l’année de la réponse ». Dans ce musée, la réponse se tape au clavier : 42.' },
      { tag: 'SCIENCE', title: 'Un cœur sur mesure', text: 'Fiction : la première greffe d’un cœur cultivé à partir des propres cellules du patient inspire une vague de dessins de cœurs en pixel art.' },
      { tag: 'MÈME', title: 'Le serviteur trop zélé', text: 'Fiction : un assistant domestique range si bien la maison que personne ne retrouve plus rien. « Il a rangé » devient synonyme de catastrophe.' },
    ],
  },
  2043: {
    items: [
      { tag: 'FUN FACT', title: 'Savoir dire non', text: 'Fiction : le mot le plus prononcé dans les débats de l’année est un simple « non ». Les dictionnaires hésitent à l’élire mot de l’année : trop court.' },
      { tag: 'MÈME', title: 'Le Doge retrouvé', text: 'Fiction : une statue de shiba inu est exhumée près d’une ancienne place financière. Sur son socle : « wow ». Les archéologues sont perplexes.' },
      { tag: 'JEU VIDÉO', title: 'Le speedrun du musée', text: 'Fiction : traverser le musée de Jalapeville le plus vite possible devient une discipline. Le record se joue à quelques secondes… et à une porte du temps bien choisie.' },
    ],
  },
  2044: {
    items: [
      { tag: 'MUSIQUE', title: 'Le tube de Lagos', text: 'Fiction : en 2044, une chanson née à Lagos devient la plus écoutée de la planète. L’Afrique est au centre de la culture mondiale.' },
      { tag: 'FUN FACT', title: 'La plus jeune population', text: 'Projection : l’Afrique est le continent le plus jeune, et sa population devrait continuer de croître pendant des décennies.' },
      { tag: 'MÈME', title: 'Le colonel en vacances', text: 'Fiction : une photo floue montre un colonel ressemblant beaucoup à celui du musée, en chemise à fleurs sur une plage. Il dément.' },
    ],
  },
  2045: {
    items: [
      { tag: 'FUN FACT', title: 'La singularité, rendez-vous manqué ?', text: 'Réel : le futurologue Ray Kurzweil prédisait la « singularité », le moment où l’intelligence des machines dépasserait la nôtre, pour 2045. Le musée vous laisse juger.' },
      { tag: 'MÈME', title: '« Et toi, tu prendrais Prométhée ? »', text: 'Fiction : après l’annonce du projet Prométhée, la question envahit les réseaux. Les réponses vont de « jamais » à « seulement si le wifi est éternel ».' },
      { tag: 'MÈME', title: '« Pas avant d’avoir lu la fiche »', text: 'Fiction : la phrase du colonel du musée devient l’expression pour dire qu’on ne fait rien sans s’être renseigné.' },
    ],
  },
  2046: {
    items: [
      { tag: 'ÉCRANS', title: '2046, le film', text: 'Réel : 2046 est aussi le titre d’un film de Wong Kar-wai sorti en 2004, où un train mène vers une année dont personne ne revient tout à fait.' },
      { tag: 'FUN FACT', title: 'Quarante ans', text: 'De 2006 à 2046, le musée a traversé quarante ans. Le premier message de Twitter aurait aujourd’hui quarante ans, et l’iPhone trente-neuf.' },
      { tag: 'EASTER EGG', title: 'Un dernier secret', text: 'Il paraît que les vrais visiteurs connaissent le code Konami, savent que le gâteau est un mensonge et tapent « 42 » quand ils doutent. Combien de secrets avez-vous trouvés ? Regardez dans le menu Pause.' },
    ],
  },
}

/**
 * Nom de fichier d'une trouvaille, à partir de son titre (même calcul que slug() dans
 * contenu/generer_images_culture.py) : minuscules, sans accents, tirets, 48 caractères au plus.
 */
export const popSlug = (title: string) =>
  title
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/, '')

/** Vignette pixel art d'une trouvaille dans le bucket S3 (générée par contenu/generer_images_culture.py). */
export const popImage = (year: number, title: string) => `musee/culture/${year}-${popSlug(title)}.png`

export const MAIN_FUN_FACTS = 4 // trouvailles affichées dans la salle principale d'une année sans article
export const ANNEX_FUN_FACTS = 2 // trouvailles par salle annexe
