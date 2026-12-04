Bienvenue au musée de l'innovation de Jalapville.

## Environnements

| Branche | Environnement | URL |
|---|---|---|
| `main` | prod | https://jalapeville.on.esiea.cloud |
| `feat/init-vite-museum` | pré-prod | http://94.143.228.138:37194 |

Chaque push sur une de ces branches lance `.github/workflows/deploy.yml` : lint, build,
envoi du code sur vm-web, migrations MySQL, redémarrage de l'API, publication du front.
Pour passer en prod : pull request de `feat/init-vite-museum` vers `main`.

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
