#!/usr/bin/env bash
# Copy repo to EC2 and start docker compose prod stack.
# Run from repo root AFTER aws-launch.sh:
#   bash deploy/aws-bootstrap-remote.sh
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

CONN="$ROOT/deploy/ec2-connection.txt"
if [[ ! -f "$CONN" ]]; then
  echo "missing deploy/ec2-connection.txt — run bash deploy/aws-launch.sh first"
  exit 1
fi
# shellcheck disable=SC1090
source /dev/stdin <<<"$(grep -E '^(INSTANCE|IP|PEM)=' "$CONN" | sed 's/^/export /')"

if [[ ! -f "$PEM" ]]; then
  echo "missing PEM: $PEM"
  exit 1
fi

SSH=(ssh -i "$PEM" -o StrictHostKeyChecking=accept-new -o ConnectTimeout=10 ubuntu@"$IP")
SCP=(scp -i "$PEM" -o StrictHostKeyChecking=accept-new)

echo "==> wait for SSH"
for i in $(seq 1 36); do
  if "${SSH[@]}" "echo ok" >/dev/null 2>&1; then
    break
  fi
  echo "  waiting ssh ($i)…"
  sleep 5
done
"${SSH[@]}" "echo ssh-ready"

# Prod env: CORS must match the public site origin (same host via Caddy).
if [[ ! -f "$ROOT/.env.prod" ]]; then
  SECRET="$(openssl rand -hex 24)"
  cat >"$ROOT/.env.prod" <<EOF
SESSION_SECRET=${SECRET}
CORS_ORIGIN=http://${IP}
EOF
  echo "wrote .env.prod"
else
  # Keep existing secret; refresh CORS to current EIP.
  if grep -q '^CORS_ORIGIN=' "$ROOT/.env.prod"; then
    sed -i.bak "s|^CORS_ORIGIN=.*|CORS_ORIGIN=http://${IP}|" "$ROOT/.env.prod"
    rm -f "$ROOT/.env.prod.bak"
  else
    echo "CORS_ORIGIN=http://${IP}" >>"$ROOT/.env.prod"
  fi
fi

echo "==> install docker"
"${SSH[@]}" 'curl -fsSL https://get.docker.com | sudo sh && sudo usermod -aG docker ubuntu'

# t3.micro (1 GiB) OOMs during `go build`; add swap once.
echo "==> ensure swap (for docker builds)"
"${SSH[@]}" 'bash -s' <<'REMOTE'
set -euo pipefail
if ! sudo swapon --show | grep -q .; then
  sudo fallocate -l 2G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi
sudo swapon --show
REMOTE

echo "==> sync project"
"${SSH[@]}" 'rm -rf ~/cups && mkdir -p ~/cups'
COPYFILE_DISABLE=1 tar --exclude='.git' --exclude='.venv-aws' --exclude='data' --exclude='*.pem' \
  --exclude='aws.keys' --exclude='oauth.json' --exclude='.cursor' --exclude='fe/node_modules' \
  --exclude='fe/dist' --exclude='be/bin' --exclude='node_modules' --exclude='._*' \
  --exclude='.DS_Store' \
  -czf - -C "$ROOT" . | "${SSH[@]}" 'tar -xzf - -C ~/cups'
"${SCP[@]}" "$ROOT/.env.prod" ubuntu@"$IP":~/cups/.env

echo "==> compose up"
"${SSH[@]}" 'cd ~/cups && sudo docker compose --env-file .env -f docker-compose.prod.yml up -d --build'

echo
echo "Done."
echo "  Site:  http://$IP"
echo "  Logs:  ssh -i $PEM ubuntu@$IP 'cd cups && sudo docker compose -f docker-compose.prod.yml logs -f'"
echo "  Seed:  ssh -i $PEM ubuntu@$IP 'cd cups && sudo docker compose -f docker-compose.prod.yml logs seed'"
