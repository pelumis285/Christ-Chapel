# IONOS Deployment Guide

This project is ready to be deployed to:

- `church.sam-portfolio.com`

## What To Upload

Build the project locally:

```bash
npm install
npm run build
```

The production-ready files are created in:

- `dist/`

This project uses a single-file Vite build, so the main file you will upload is:

- `dist/index.html`

## IONOS Setup

1. Log in to IONOS.
2. Open `Domains & SSL`.
3. Create the subdomain `church.sam-portfolio.com`.
4. Connect that subdomain to its own webspace directory.
5. Use a dedicated folder name such as:
   - `/church.sam-portfolio.com`
   - or `/church`

Important:

- Keep `www.sam-portfolio.com` connected to its current directory.
- Point only `church.sam-portfolio.com` to the new church folder.
- This keeps your existing portfolio site untouched.

## FileZilla Upload

1. Open FileZilla.
2. Connect to your IONOS webspace with SFTP.
3. Open the remote directory that is assigned to `church.sam-portfolio.com`.
4. Upload the contents of `dist/` into that directory.

Important:

- Upload the contents of `dist`, not the `dist` folder itself.
- After upload, the target folder should contain `index.html` at its top level.

## After Upload

1. Visit `https://church.sam-portfolio.com/`
2. If the old page still appears, clear browser cache or wait a few minutes for DNS/SSL propagation.

## Shared Data Update

This repo now includes a shared-data backend, so church content can be stored centrally instead of inside each visitor's browser.

- The repo now includes a shared-data Node API and server-side admin login flow.
- The static frontend should be served by nginx.
- The Node API should run on the same server and be reverse proxied through `/api`.

## Nginx Server Deployment

If your domain points to your own server and `nginx` is serving your sites, use this setup instead of the IONOS webspace picker.

Recommended structure:

- portfolio site: existing directory
- church site: `/var/www/christchaple`
- church API code: `/var/www/church-website-management-system`
- church API data file: `/var/www/church-data/church-data.json`

### Upload

Upload the contents of `dist/` to:

- `/var/www/christchaple`

Upload the project codebase to a server directory for the API, for example:

- `/var/www/church-website-management-system`

Then install server dependencies there:

```bash
cd /var/www/church-website-management-system
npm install
```

Use `.env.example` as a reference file for the environment variables you need to provide in systemd or your shell session.

Important environment values:

- `CHURCH_API_PORT=3001`
- `CHURCH_JWT_SECRET=<long-random-secret>`
- `CHURCH_DATA_FILE=/var/www/church-data/church-data.json`

### Nginx

Use the sample server block in:

- `deploy/nginx/christchaple.sam-portfolio.com.conf`

That config now does two jobs:

- serves the static church app from `/var/www/christchaple`
- proxies `/api` requests to the local Node API on port `3001`
- allows larger church image uploads with `client_max_body_size 25M`

Typical install steps on the server:

```bash
sudo mkdir -p /var/www/christchaple
sudo cp -r dist/* /var/www/christchaple/
sudo cp deploy/nginx/christchaple.sam-portfolio.com.conf /etc/nginx/sites-available/christchaple.sam-portfolio.com
sudo ln -s /etc/nginx/sites-available/christchaple.sam-portfolio.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

If image uploads fail with `413 Request Entity Too Large`, add this inside the `server { ... }` block for `christchaple.sam-portfolio.com`:

```nginx
client_max_body_size 25M;
```

Then reload nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Keep the API proxy location as `location ^~ /api/ { ... }` so uploaded image requests like `/api/uploads/file.jpg` are always proxied to the Node API instead of being intercepted by the static image caching rule.

### Node API Service

Use the sample systemd service in:

- `deploy/systemd/church-api.service`

Typical install steps on the server:

```bash
sudo mkdir -p /var/www/church-data
sudo cp deploy/systemd/church-api.service /etc/systemd/system/church-api.service
sudo systemctl daemon-reload
sudo systemctl enable church-api.service
sudo systemctl start church-api.service
sudo systemctl status church-api.service
```

### Default Admin Logins

The first API startup seeds these initial admin accounts:

- `superadmin` / `ChangeMeSuperAdmin!`
- `pastorjohn` / `ChangeMePastor!`
- `media_team` / `ChangeMeMedia!`
- `announcer` / `ChangeMeAnnouncer!`

Change these immediately after the first successful login by creating replacement accounts and removing the temporary ones.

### DNS

Point the subdomain DNS record to your server IP address. If the root domain already points to the same server, this is usually an `A` record for:

- `christchaple.sam-portfolio.com`

### SSL

If you use Certbot with nginx, a typical command is:

```bash
sudo certbot --nginx -d christchaple.sam-portfolio.com
```
