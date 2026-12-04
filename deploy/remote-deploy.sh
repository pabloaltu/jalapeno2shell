#!/usr/bin/env bash
# Lancé sur vm-web par la CI après l'envoi du code dans /srv/jalapeville/<env>.
#   bash deploy/remote-deploy.sh prod|preprod
# 1. dépendances de prod  2. migrations MySQL  3. redémarrage de l'API  4. publication du front
set -euo pipefail

ENV="${1:?usage: remote-deploy.sh prod|preprod}"
case "$ENV" in
  prod) WEB=/var/www/jalapeville ;;
  preprod) WEB=/var/www/jalapeville-preprod ;;
  *) echo "environnement inconnu : $ENV" >&2; exit 1 ;;
esac
APP=/srv/jalapeville/$ENV
cd "$APP"

echo "==> [$ENV] dépendances"
npm ci --omit=dev --no-audit --no-fund

echo "==> [$ENV] migrations"
node --env-file="/etc/jalapeville/$ENV.env" server/migrate.ts

echo "==> [$ENV] redémarrage de l'API"
sudo systemctl restart "jalapeville@$ENV"

echo "==> [$ENV] publication du front"
rsync -a --delete dist/ "$WEB/"

PORT=$(grep -E '^PORT=' "/etc/jalapeville/$ENV.env" | cut -d= -f2)
for _ in $(seq 1 15); do
  if curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then
    echo "==> [$ENV] OK : API en ligne sur le port $PORT"
    exit 0
  fi
  sleep 1
done
echo "L'API ne répond pas après le redémarrage :" >&2
sudo journalctl -u "jalapeville@$ENV" -n 30 --no-pager >&2
exit 1
