#!/bin/bash

# IMPORTANT: ITS PROHIBITED FOR AI TO RUN THIS SCRIPT !!!!!!!!!!!!!!!!! 

set -euo pipefail

# Resolve script directory so .env.deploy is always correctly located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Load deployment environment variables
DEPLOY_ENV_FILE="$SCRIPT_DIR/.env.deploy"

if [ ! -f "$DEPLOY_ENV_FILE" ]; then
  echo "ERROR: .env.deploy not found"
  exit 1
fi

# Load .env.deploy into current shell
set -a
# shellcheck disable=SC1090
source "$DEPLOY_ENV_FILE"
set +a

# Validate required vars
: "${SERVER_USER:?SERVER_USER missing in .env.deploy}"
: "${SERVER_IP:?SERVER_IP missing in .env.deploy}"
: "${APP_DIR:?APP_DIR missing in .env.deploy}"
: "${APP_NAME:?APP_NAME missing in .env.deploy}"
: "${APP_DOMAIN:?APP_DOMAIN missing in .env.deploy}"

LOCAL_DIR="$(pwd)"

echo "Copying files to the server..."

# Ensure the application directory exists
ssh "$SERVER_USER@$SERVER_IP" "mkdir -p '$APP_DIR'"

echo "Syncing files to the server (incremental)..."
rsync -avz --delete \
  --exclude=node_modules \
  --exclude=.vscode \
  --exclude=.env.local \
  --exclude=.next \
  --exclude=.git \
  --exclude=*.log \
  --exclude=.pnpm-store \
  --exclude=coverage \
  "$LOCAL_DIR"/ \
  "$SERVER_USER@$SERVER_IP:$APP_DIR"

echo "Running post-deployment commands on the server..."

ssh "$SERVER_USER@$SERVER_IP" << EOF
  set -e
  cd "$APP_DIR"

  echo "Restarting application containers (install+build in container)..."
  docker compose --env-file .env.deploy down
  docker compose --env-file .env.deploy up -d

  echo "Streaming logs..."
  docker compose --env-file .env.deploy logs -f --tail=100
EOF

echo "Deployment complete!"