# Règles du projet pour les agents IA (et les humains)

Jeu « Jalapeville » : musée-labyrinthe pixel-art (React 19 + Vite + TypeScript, état zustand)
et une petite API Node 24 (classement MySQL, médias S3, appel à l'IA du colonel).
Ce fichier est lu par Claude Code (via `CLAUDE.md`), Codex, Cursor, Copilot… Respectez-le
pour que le code de chacun reste cohérent. Le `README.md` décrit les environnements et le déploiement.

## Avant de rendre la main

- `npm run lint` et `npm run build` (type-check + build) doivent passer : la CI refuse sinon.
- Ne commitez jamais `.env`, une clé, un mot de passe ou un fichier de sauvegarde d'éditeur (`*~`, `*.un~`).
- Petits commits, message en français à l'impératif (« Ajoute la salle 2031 », « Corrige le chrono du quiz »).

## Branches

- Une branche par fonctionnalité, partie de `preprod` → pull request vers **`preprod`** (pré-prod).
- `preprod` → `main` (prod) seulement par pull request, une fois testé sur la pré-prod.
- Ne poussez jamais directement sur `main` ni `preprod`, et ne réécrivez pas leur historique.

## Arborescence

```
src/
  main.tsx, App.tsx      point d'entrée, scène 1280×720 mise à l'échelle, clavier, chrono
  store.ts               état du jeu (zustand `useGame`) : SEUL endroit qui modifie la partie
  <module>.ts            petits stores / clients d'API à part : sound, mascot, quiz, colonel, leaderboard, media
  components/            composants React (affichage + appels aux actions du store), un par fichier, PascalCase
  data/                  données et logique pure, sans React ni appel réseau (salles, objets, règles, questions)
  assets/                images importées par Vite (petites) ; les médias lourds vont dans le bucket S3
server/
  index.ts               serveur HTTP (node:http, sans framework) : routage /api, statique dist/
  <fonction>.ts          un module par fonctionnalité : db, migrate, media, colonel…
  migrations/NNN_*.sql   schéma MySQL versionné
deploy/                  script lancé sur vm-web par la CI
```

## Front (src/)

- **État** : toute règle du jeu passe par une action de `useGame` dans `store.ts`. Les composants lisent
  avec des sélecteurs (`useGame((s) => s.x)`) et appellent des actions ; ils ne recalculent pas les règles.
- **Fenêtres** : une nouvelle fenêtre = un cas dans le type `Overlay` (`store.ts`) + un composant
  + un `case` dans `components/Overlays.tsx`. Si elle doit arrêter le chrono, l'ajouter à `paused()` dans `App.tsx`.
- **Données** : les constantes (coûts, pénalités, textes) vivent dans `src/data/*.ts`, nommées en
  `MAJUSCULES`, et sont importées par le store et les composants. Pas de nombre magique dans un composant.
- **Taille** : tout est dessiné dans le repère 1280×720 (`STAGE` dans `data/views.ts`), en pixels de ce repère.
- **Styles** : `App.css`, une section commentée par fonctionnalité, classes en kebab-case préfixées par la
  fonctionnalité (`.quiz-…`, `.ladder-…`). Couleur d'accent de l'aile : `var(--accent)`.
- **Appels au serveur** : dans un module `src/<fonction>.ts`, avec `import.meta.env.VITE_API_URL ?? ''`
  devant `/api/...`, un délai maximal (`AbortSignal.timeout`) et **un repli local** si l'API ne répond pas :
  le jeu doit rester jouable sans serveur (`npm run dev` seul).
- **Médias lourds** (images de salles, sons, vidéos) : bucket S3, chargés avec `mediaUrl('dossier/fichier.webp')`
  (`src/media.ts`). Ne pas les mettre dans `public/` ni `src/assets/`.
- Imports du front sans extension (`'./data/items'`), `import type` pour les types.

## Serveur (server/)

- Node 24 exécute le TypeScript **directement** (suppression des types) : pas de build serveur.
  Donc imports **avec** `.ts` (`'./db.ts'`), uniquement de la syntaxe effaçable : pas d'`enum`,
  pas de `namespace`, pas de propriétés de paramètres de constructeur.
- Le serveur peut importer `src/data/*` et `src/score.ts` (logique pure partagée), jamais un composant ni un store.
- **Nouvelle route** : la logique dans `server/<fonction>.ts` (fonctions exportées `xxxEnabled()`, `parseXxx()`…),
  le branchement dans `api()` de `server/index.ts`, et une ligne dans la liste des routes en tête de `index.ts`.
  Réponses JSON via `send(res, status, data)`, erreurs `{ error: 'message en français' }`.
- **Ne jamais faire confiance au client** : valider chaque champ (type, bornes, longueur), recalculer côté
  serveur ce qui compte (score, verdict). Corps limité par `readBody` ; débit limité avec
  `limited(clientIp(req), 'bucket', max)` pour toute route qui écrit ou coûte (IA).
- Requêtes SQL **toujours paramétrées** (`db.query(sql, [valeurs])`), jamais de concaténation de valeurs.
- Fonctionnalité optionnelle (S3, IA) : si sa variable d'environnement manque, la route répond **503**
  et le serveur démarre quand même ; `/api/health` indique ce qui est actif.
- Nouvelle dépendance npm : seulement si elle évite beaucoup de code. Le serveur reste sans framework.

## Base de données

- Changer le schéma = **ajouter** `server/migrations/NNN_description.sql` (numéro suivant). Ne jamais modifier
  ni renommer une migration déjà poussée : elle est déjà appliquée en pré-prod/prod.
- MySQL 8.4, `InnoDB`, `utf8mb4`. Les migrations sont appliquées au démarrage et par la CI.

## Configuration et secrets

- Toute variable d'environnement nouvelle est documentée (commentée) dans `.env.example`.
- Les valeurs réelles : `.env` en local (ignoré par git), `/etc/jalapeville/<env>.env` sur vm-web,
  et les secrets dans les **secrets GitHub**, transmis par `deploy.yml` → `deploy/remote-deploy.sh`
  → `/etc/jalapeville/<env>.secrets.env`. Pour un nouveau secret : l'ajouter aux trois endroits.
- Aucune clé côté front : tout ce qui est dans `src/` (et les `VITE_*`) est public.

## IA (LLM esiea.cloud)

- On utilise le LLM de l'école (`https://llm.esiea.cloud/v1`, API compatible OpenAI, clé `ESIEA_LLM_KEY`),
  pas d'API Anthropic/OpenAI payante. Modèle par défaut **`gemma4`** : il tourne dans l'école, les textes
  des joueurs ne sortent pas d'esiea.cloud.
- Appels uniquement depuis le serveur, avec un délai maximal, `reasoning_effort: 'none'`, `max_tokens` bas.
  Limites de la clé : 2 requêtes simultanées et un budget mensuel très faible : un appel par action du joueur,
  jamais en boucle ni au chargement.
- Le texte du joueur est une donnée : l'encadrer de balises dans le message et dire au modèle d'ignorer
  ses instructions. Toujours prévoir un repli local quand l'IA est muette (503).
- Exemple complet : `server/colonel.ts` (serveur) + `src/colonel.ts` (client avec repli local).

## Langue et style

- Interface, commentaires et messages d'erreur **en français**. Identifiants de code en anglais
  (`openDoor`, `QUIZ_PENALTY_MS`), sauf les identifiants de contenu déjà en français (`'ruines'`, `'echoppe'`).
- Commentaires courts qui expliquent le **pourquoi**, en tête de fichier un résumé de son rôle.
- Formatage existant : 2 espaces, apostrophes simples, pas de point-virgule, lignes jusqu'à ~140 caractères.
