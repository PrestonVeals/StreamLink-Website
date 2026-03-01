# StreamLink — Server Deployment Guide

## What's in this folder

| File | Purpose |
|------|---------|
| `.env.example` | Template for all environment variables |
| `setup.sh` | Automated setup script (Ubuntu 22.04 / 24.04) |
| `nginx.conf` | Nginx reverse proxy config |
| `ecosystem.config.js` | PM2 process manager config |
| `streamlink.service` | Systemd service (alternative to PM2) |

---

## Quick start (automated)

```bash
# On your server as root:
git clone https://your-gitea-instance.com/youruser/streamlink-web.git /var/www/streamlink
bash /var/www/streamlink/deploy/setup.sh
```

The script installs Node.js 22, PM2, nginx, builds the app, and starts it.

---

## Manual setup (step by step)

### 1. Requirements

- Ubuntu 22.04+ (or any Debian-based distro)
- A domain name pointing at the server's IP
- Ports 80 and 443 open in your firewall

### 2. Install Node.js 22 LTS

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo bash -
sudo apt-get install -y nodejs
node -v   # should show v22.x.x
```

### 3. Install PM2

```bash
sudo npm install -g pm2
```

### 4. Clone the repo

```bash
sudo mkdir -p /var/www/streamlink
sudo git clone https://your-gitea-instance.com/youruser/streamlink-web.git /var/www/streamlink
cd /var/www/streamlink
```

### 5. Create your `.env.local`

```bash
cp deploy/.env.example .env.local
nano .env.local
```

**Fill in every value:**

| Variable | Required | Notes |
|----------|----------|-------|
| `ADMIN_SESSION_SECRET` | Yes | Long random string — generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_USERS` | Yes | `username:password` — seeds the first admin account on startup. First entry is superadmin. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Your full domain, e.g. `https://streamlink.gg` |
| `TWITCH_CLIENT_ID` | No | From [dev.twitch.tv](https://dev.twitch.tv/console/apps) — enables live indicators |
| `TWITCH_CLIENT_SECRET` | No | Same Twitch app |

### 6. Install dependencies and build

```bash
cd /var/www/streamlink
npm ci --omit=dev
npm run build
```

### 7. Start with PM2

```bash
# Update the path in the ecosystem config if your app dir is different
pm2 start deploy/ecosystem.config.js
pm2 save
pm2 startup   # follow the command it prints to enable auto-start on reboot
```

Useful PM2 commands:
```bash
pm2 status                  # see if it's running
pm2 logs streamlink-web     # live logs
pm2 reload streamlink-web   # zero-downtime reload after update
pm2 restart streamlink-web  # hard restart
```

### 8. Configure nginx

```bash
# Edit the config — replace yourdomain.com with your actual domain
nano deploy/nginx.conf

# Install it
sudo cp deploy/nginx.conf /etc/nginx/sites-available/streamlink
sudo ln -s /etc/nginx/sites-available/streamlink /etc/nginx/sites-enabled/
sudo nginx -t                       # test config
sudo systemctl reload nginx
```

### 9. SSL with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

Certbot will automatically update your nginx config and set up auto-renewal.

---

## Updating the app

```bash
cd /var/www/streamlink
git pull
npm ci --omit=dev
npm run build
pm2 reload streamlink-web
```

Or use the update script below if you want a one-liner:

```bash
cd /var/www/streamlink && git pull && npm ci --omit=dev && npm run build && pm2 reload streamlink-web
```

---

## First login

1. Go to `https://yourdomain.com/admin`
2. Sign in with the username/password from `ADMIN_USERS` in your `.env.local`
3. You'll be taken through the **2FA setup wizard** — scan the QR code with Google Authenticator, Authy, or 1Password
4. Save your backup codes somewhere safe
5. Enter the 6-digit code to confirm and gain access

> The `ADMIN_USERS` env var only seeds the database on **first run**. Change passwords via the Admin Panel → Users tab afterwards.

---

## File storage

The app stores all its data in `data/streamlink.json`. This file is excluded from git (`.gitignore`). **Back it up regularly** — the admin panel has a built-in backup/restore feature under Settings (superadmin only).

```bash
# Manual backup
cp /var/www/streamlink/data/streamlink.json ~/streamlink-backup-$(date +%F).json
```

---

## Firewall (ufw)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

---

## Troubleshooting

**App won't start:**
```bash
pm2 logs streamlink-web --lines 50
```

**Port 3000 already in use:**
```bash
# Change PORT in .env.local and update nginx.conf proxy_pass to match
```

**nginx 502 Bad Gateway:**
- The Next.js app may still be starting — wait 10s and refresh
- Check `pm2 status` to confirm it's running

**Forgot admin password:**
```bash
# Stop the app, edit data/streamlink.json directly, then restart
# Or delete the adminUsers array entry and re-seed from ADMIN_USERS env var
# by deleting data/streamlink.json and restarting (loses all data!)
```
