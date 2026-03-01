#!/usr/bin/env bash
# StreamLink — Automated server setup script
# Tested on Ubuntu 22.04 / 24.04
#
# Run as root or with sudo:
#   bash setup.sh
#
# What this does:
#   1. Installs Node.js 22 LTS (via NodeSource)
#   2. Installs PM2 globally
#   3. Installs nginx
#   4. Clones the repo (or pulls if already cloned)
#   5. Copies .env.local if it doesn't exist
#   6. Installs dependencies and builds
#   7. Starts the app with PM2
#   8. Copies the nginx config (disabled by default — you edit it first)

set -euo pipefail

# ── Config — edit these ──────────────────────────────────────────────
APP_DIR="/var/www/streamlink"
REPO_URL="https://your-gitea-instance.com/youruser/streamlink-web.git"  # ← change
APP_USER="www-data"
# ────────────────────────────────────────────────────────────────────

echo ""
echo "==> StreamLink setup starting..."
echo ""

# 1. Node.js 22 LTS
if ! command -v node &>/dev/null; then
    echo "==> Installing Node.js 22 LTS..."
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
    apt-get install -y nodejs
else
    echo "==> Node.js already installed: $(node -v)"
fi

# 2. PM2
if ! command -v pm2 &>/dev/null; then
    echo "==> Installing PM2..."
    npm install -g pm2
else
    echo "==> PM2 already installed: $(pm2 -v)"
fi

# 3. Nginx
if ! command -v nginx &>/dev/null; then
    echo "==> Installing nginx..."
    apt-get install -y nginx
else
    echo "==> Nginx already installed"
fi

# 4. Clone or pull repo
if [ -d "$APP_DIR/.git" ]; then
    echo "==> Pulling latest code..."
    cd "$APP_DIR"
    git pull
else
    echo "==> Cloning repository..."
    mkdir -p "$APP_DIR"
    git clone "$REPO_URL" "$APP_DIR"
    cd "$APP_DIR"
fi

# 5. .env.local
if [ ! -f "$APP_DIR/.env.local" ]; then
    echo ""
    echo "==> .env.local not found — copying from example."
    echo "    IMPORTANT: Edit $APP_DIR/.env.local before proceeding!"
    echo ""
    cp "$APP_DIR/deploy/.env.example" "$APP_DIR/.env.local"
    echo "    Edit the file now, then re-run this script (or continue manually)."
    echo ""
    read -rp "Press Enter once you've edited .env.local to continue, or Ctrl+C to stop..."
fi

# 6. Install deps + build
echo "==> Installing dependencies..."
cd "$APP_DIR"
npm ci --omit=dev

echo "==> Building..."
npm run build

# Set ownership
chown -R "$APP_USER":"$APP_USER" "$APP_DIR" 2>/dev/null || true

# 7. Start with PM2
echo "==> Starting with PM2..."
# Update the cwd in ecosystem config to the actual path
sed -i "s|/var/www/streamlink|$APP_DIR|g" "$APP_DIR/deploy/ecosystem.config.js"

pm2 start "$APP_DIR/deploy/ecosystem.config.js" || pm2 reload streamlink-web
pm2 save

echo "==> Setting PM2 to start on boot..."
pm2 startup | tail -1 | bash || true

# 8. Nginx config hint
echo ""
echo "==> nginx config is at: $APP_DIR/deploy/nginx.conf"
echo "    1. Edit it to set your domain name"
echo "    2. Then run:"
echo "         sudo cp $APP_DIR/deploy/nginx.conf /etc/nginx/sites-available/streamlink"
echo "         sudo ln -s /etc/nginx/sites-available/streamlink /etc/nginx/sites-enabled/"
echo "         sudo nginx -t && sudo systemctl reload nginx"
echo "    3. For SSL: sudo certbot --nginx -d yourdomain.com"
echo ""
echo "==> Done! StreamLink is running on http://localhost:3000"
echo "    Check status: pm2 status"
echo "    View logs:    pm2 logs streamlink-web"
echo ""
