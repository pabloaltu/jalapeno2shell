Bienvenue au musée de Jalapeville.

## Environnements

| Branche | Environnement | URL |
|---|---|---|
| `main` | prod | https://jalapeville.on.esiea.cloud |
| `preprod` | pré-prod | http://94.143.228.138:37194 |

Chaque push sur une de ces branches lance `.github/workflows/deploy.yml` : lint, build,
envoi du code sur vm-web, migrations MySQL, redémarrage de l'API, publication du front.
Pour passer en prod : pull request de `preprod` vers `main`.
Les branches de fonctionnalités se mergent d'abord dans `preprod`.

## Développement local

```bash
npm install
npm run dev        # le jeu, http://localhost:5173 (sans serveur, le classement reste local)
```

Avec le classement en ligne : une base MySQL (voir `.env.example`), puis

```bash
cp .env.example .env
npm run server     # API http://localhost:8787, applique les migrations au démarrage
```

## Base de données (MySQL 8.4 sur vm-sql)

Le schéma est versionné dans `server/migrations/`. Pour le modifier :

1. ajouter un **nouveau** fichier numéroté, par ex. `server/migrations/002_add_country.sql` ;
2. pousser sur la branche de pré-prod : la CI l'applique sur la base de pré-prod ;
3. une fois validé, merger dans `main` : il est appliqué sur la prod.

Ne jamais modifier un fichier déjà appliqué. `npm run migrate -- --status` liste
les migrations appliquées et en attente.

## Médias (bucket S3 `jalapeville-media`)

Les images, sons et vidéos lourds vont dans le bucket S3 d'esiea.cloud (privé), rangés par
environnement : `prod/…` et `preprod/…`. Le serveur les sert sur `/api/media/<chemin>` ;
dans le front, utiliser `mediaUrl('salles/2012/robot.webp')` (`src/media.ts`).

Ajouter des fichiers :

- console esiea.cloud › Object storage › **Browse** (glisser-déposer) ;
- ou `rclone copy ./images esiea:jalapeville-media/preprod/images --progress`
  (même chose avec `prod/` pour la prod).

Formats servis : png, jpg, gif, webp, avif, svg, ico, mp3, ogg, wav, m4a, mp4, webm, woff2.

## Contenu du musée (articles et images)

- Les 44 articles (32 années) sont dans `src/data/events.ts`, **généré** depuis `contenu/contenu_par_annee.json` :
  corriger le JSON puis `python3 contenu/generer_events.py contenu/contenu_par_annee.json src/data/events.ts`.
- Une image pixel art par paragraphe (174 images 1280×720) dans le bucket, sous `musee/images/<article>/<k>.png`,
  affichées dans la fiche de la salle (`CartelChapters`, `src/components/Overlays.tsx`) : un carrousel, une page
  par paragraphe (image + texte), sans défilement.
- **Culture pop, mèmes et fun facts** : `src/data/popculture.ts`, année par année. Les salles annexes en montrent
  une ou deux trouvailles chacune (jamais deux fois la même) ; les années sans article (2009, 2010, 2013, 2014, 2017,
  2018, 2019, 2023, 2025) en font la fiche de leur salle. À partir de 2027, tout est imaginé (culture pop d'anticipation).
- **Images de la culture pop** : une vignette pixel art 320×320 par trouvaille, dans le bucket sous
  `musee/culture/<année>-<titre-sans-accents>.png` (nom calculé par `popImage()` dans `src/data/popculture.ts`).
  Elles sont dessinées par `python3 contenu/generer_images_culture.py --planche` (sortie dans `contenu/images-culture/`,
  ignorée par git ; `planche.png` les montre toutes). Puis :
  `rclone copy contenu/images-culture/culture esiea:jalapeville-media/preprod/musee/culture --progress` (et `prod/`).
  Après avoir ajouté ou renommé une trouvaille, relancer le script et renvoyer les images. Sans image dans le bucket,
  la fiche garde sa vignette dessinée en CSS.
- **Easter eggs** : `src/data/eggs.ts` (code Konami, mots tapés au clavier, « F » en 2014, clics sur Jalo…), quelques
  jetons une seule fois par partie ; des indices se cachent dans les fiches des annexes, le compteur est dans la Pause.
  Déjà envoyées dans `preprod/musee/` ; avant la mise en prod, envoyer aussi dans `prod/` :
  `rclone copy esiea:jalapeville-media/preprod/musee esiea:jalapeville-media/prod/musee --progress`.
- Les images sont dessinées par code (`contenu/generateur_images/`, Python + Pillow, polices DejaVu) :
  une scène par image (`@S('41.1', fond, paragraphes, légende)` dans `s1.py`…`s5.py`). Pour en refaire quelques-unes :
  `python3 rendu_cible.py s5 ../rendu 41.1:2046:1:41-2046-un-robot-autonome-sur-mars`, puis
  `rclone copy ../rendu esiea:jalapeville-media/preprod/musee/images/` (et `prod/` à la mise en prod).

## Page de garde et colonel

- La **présentation** (`CoverScreen` dans `src/components/Screens.tsx`) s'affiche avant la saisie du nom, en carrousel
  (le jeu, l'objectif, comment jouer, les épreuves) ; ses textes sont dans `src/data/cover.ts`. Le bouton
  « Présentation » de l'accueil la rouvre.
- Le **colonel** (Grand Quiz) barre la porte de la salle « Sortie » et une porte au milieu du musée (dans la seconde
  moitié d'une aile). Il pose des questions à quatre réponses sur le musée, de plus en plus difficiles : 7 à la sortie,
  4 à la porte du milieu, où il n'interroge **que sur les années déjà visitées** (`strict`, côté client et serveur).
  **L'IA les invente** au début de chaque quiz (`POST /api/colonel/quiz`, une seule requête IA, `server/colonel.ts`),
  à partir du contenu du musée (ailes, salles d'événements) en privilégiant les salles déjà vues par le joueur.
  Le serveur valide chaque question et remélange les réponses. Si l'IA est muette (pas de clé, erreur, délai),
  le jeu tire des questions au hasard dans les mêmes données (`src/data/colonel.ts`) : le quiz fonctionne toujours.
  Mauvaise réponse : +5 s et nouveau quiz. Gagner ouvre la porte. Le chronomètre est arrêté pendant le quiz.
  `src/colonel.ts` pilote l'écran de `src/quiz.ts` ; l'affichage est dans `Quiz.tsx`.
- Les deux jokers : **50 : 50** (local) et **Appel à Jalo** (`POST /api/colonel`) : l'IA choisit parmi les réponses
  restantes, sans connaître la bonne ; Jalo peut se tromper. Sans IA, Jalo répond « de tête » (`localJalo`).
- Modèle `gemma4`, hébergé dans l'école. La clé est le secret GitHub `ESIEA_LLM_KEY` : la CI la dépose dans
  `/etc/jalapeville/<env>.secrets.env` à chaque déploiement. Elle ne doit jamais être mise dans le front.
  Budget : un quiz coûte une requête (≈ 1 000 jetons) + une par appel à Jalo ; limité à 6 quiz par minute et par adresse.
- Pour tester en local : renseigner `ESIEA_LLM_KEY` dans `.env` (demander la clé à l'équipe),
  puis `npm run server` et `npm run dev`.

## Musique

« Clockwork Castle Gambit » tourne en boucle sur tout le jeu (`public/assets/audio/clockwork-castle-gambit.mp3`,
`setMusic` dans `src/sound.ts`), via le bus musique : le volume et la coupure du son (touche S) s'appliquent.
Les bruitages restent générés par Web Audio. Le fichier fait 2,9 Mo : à terme, le déplacer dans le bucket S3
(`mediaUrl('audio/…')`) comme les autres médias lourds.

## Conventions de code

Voir [`AGENTS.md`](AGENTS.md) (lu aussi par les agents IA : Claude Code, Codex, Cursor…).
