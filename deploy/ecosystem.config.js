// PM2 process manager config
// Usage:
//   pm2 start ecosystem.config.js
//   pm2 save
//   pm2 startup   (follow the printed command to auto-start on reboot)

module.exports = {
  apps: [
    {
      name: "streamlink-web",
      script: "node_modules/.bin/next",
      args: "start",
      cwd: "/var/www/streamlink",   // ← change to your actual app directory
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
};
