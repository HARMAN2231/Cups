#!/usr/bin/env bash
# Re-sync code and rebuild on an existing EC2 (after aws-launch + bootstrap).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

CONN="$ROOT/deploy/ec2-connection.txt"
if [[ ! -f "$CONN" ]]; then
  echo "missing deploy/ec2-connection.txt"
  exit 1
fi
# shellcheck disable=SC1090
source /dev/stdin <<<"$(grep -E '^(INSTANCE|IP|PEM)=' "$CONN" | sed 's/^/export /')"

SSH=(ssh -i "$PEM" -o StrictHostKeyChecking=accept-new -o ConnectTimeout=10 ubuntu@"$IP")
SCP=(scp -i "$PEM" -o StrictHostKeyChecking=accept-new)

if [[ ! -f "$ROOT/.env.prod" ]]; then
  echo "missing .env.prod — run bootstrap once first"
  exit 1
fi

echo "==> sync project"
COPYFILE_DISABLE=1 tar --exclude='.git' --exclude='.venv-aws' --exclude='data' --exclude='*.pem' \
  --exclude='aws.keys' --exclude='oauth.json' --exclude='.cursor' --exclude='fe/node_modules' \
  --exclude='fe/dist' --exclude='be/bin' --exclude='node_modules' --exclude='._*' \
  --exclude='.DS_Store' \
  -czf - -C "$ROOT" . | "${SSH[@]}" 'tar -xzf - -C ~/cups'
"${SCP[@]}" "$ROOT/.env.prod" ubuntu@"$IP":~/cups/.env

echo "==> rebuild"
"${SSH[@]}" 'cd ~/cups && sudo docker compose --env-file .env -f docker-compose.prod.yml up -d --build --force-recreate migrate seed api web'

echo "Redeployed → http://cups.$IP.nip.io (or http://$IP)"
