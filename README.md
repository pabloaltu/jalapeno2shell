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
  affichées dans la fiche de la salle (`CartelChapters`, `src/components/Overlays.tsx`).
  Déjà envoyées dans `preprod/musee/` ; avant la mise en prod, envoyer aussi dans `prod/` :
  `rclone copy esiea:jalapeville-media/preprod/musee esiea:jalapeville-media/prod/musee --progress`.

## Page de garde et Sphinx

- La **page de garde** (`CoverScreen` dans `src/components/Screens.tsx`) s'affiche avant la saisie du nom ;
  ses textes sont dans `src/data/cover.ts`. Le bouton « Règles » de l'accueil la rouvre.
- Le **Sphinx**, père de Jalapeño, garde la porte de la salle « Sortie » : il pose une question sur la visite
  (`src/data/sphinx.ts`), le joueur répond en texte libre, et **une IA juge si la réponse est concevable**.
  Réponse refusée : +5 s et nouvelle question. Le chronomètre est arrêté pendant la rencontre.
- Le jugement se fait côté serveur (`server/sphinx.ts`, route `POST /api/sphinx`) avec le LLM d'esiea.cloud
  (modèle `gemma4`, hébergé dans l'école). La clé est le secret GitHub `ESIEA_LLM_KEY` : la CI la dépose
  dans `/etc/jalapeville/<env>.secrets.env` à chaque déploiement. Elle ne doit jamais être mise dans le front.
  Sans clé ou si l'IA est muette, le jeu juge lui-même par mots-clés (`localJudge`) : la sortie n'est jamais bloquée.
- Pour tester en local : renseigner `ESIEA_LLM_KEY` dans `.env` (demander la clé à l'équipe),
  puis `npm run server` et `npm run dev`.

## Conventions de code

Voir [`AGENTS.md`](AGENTS.md) (lu aussi par les agents IA : Claude Code, Codex, Cursor…).
