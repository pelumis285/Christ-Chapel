# AWS Deployment Guide

This church app can move to AWS without changing the code architecture.

Recommended AWS path for this project:

- `Amazon Lightsail` with an Ubuntu instance

Why this is the best fit right now:

- this app already runs well as `nginx + Node.js + systemd`
- it uses a filesystem-backed JSON data file and uploaded image files
- Lightsail is the closest match to your current VPS workflow
- it is simpler than rebuilding the app around S3, ECS, or Elastic Beanstalk

You can also use `Amazon EC2`, but Lightsail is the easier lift-and-shift option for this project.

## Current App Shape

This repo expects:

- static frontend build in `dist/`
- Node API from `server/index.js`
- reverse proxy from `nginx`
- persistent church data file
- persistent uploaded image files

Typical live directories:

- static site: `/var/www/christchaple`
- app code: `/var/www/church-website-management-system`
- data file: `/var/www/church-data/church-data.json`
- uploaded files: `/var/www/church-website-management-system/server/uploads`

## Recommended AWS Architecture

- `Lightsail Ubuntu instance`
- `Lightsail static IP`
- `nginx` for HTTPS and reverse proxy
- `Node.js 22 LTS`
- `systemd` for the church API
- keep your current domain DNS where it is, or move DNS to Route 53 or Lightsail later

Important:

- if your portfolio site is staying on the old server, change only the DNS record for `christchaple.sam-portfolio.com`
- do not move `sam-portfolio.com` or `www.sam-portfolio.com` unless you want the portfolio migrated too

## Before You Cut Over

Back up these items from the current live server:

- `/var/www/church-data/church-data.json`
- `/var/www/church-website-management-system/server/uploads/`
- `/etc/nginx/sites-available/christchaple.sam-portfolio.com`
- `/etc/systemd/system/church-api.service`

Those backups preserve:

- admin users
- announcements
- testimonies
- prayer requests
- branding settings
- uploaded flyers, logos, favicon, gallery images, and contact images

## 1. Create the AWS Server

Recommended instance type:

- `Lightsail Ubuntu`

Recommended minimum:

- `1 GB RAM / 1 vCPU` for low traffic
- `2 GB RAM` if you want more breathing room for builds and image uploads

After the instance is created:

1. Attach a `static IP`
2. Open firewall ports:
   - `22`
   - `80`
   - `443`

## 2. SSH Into the New AWS Server

```bash
ssh ubuntu@YOUR_NEW_AWS_IP
```

If your image uses a different username, use that username instead.

## 3. Install Runtime Packages

```bash
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

Important:

- this project uses `Vite 7`
- build support should be `Node.js 20.19+` or `22.12+`
- use `Node 22 LTS` to avoid the warnings you saw on the old server

## 4. Create the Required Directories

```bash
sudo mkdir -p /var/www/christchaple
sudo mkdir -p /var/www/church-website-management-system
sudo mkdir -p /var/www/church-data
```

## 5. Upload the App Code

You have two good options:

### Option A: Pull from GitHub

After you push the repo to GitHub:

```bash
cd /var/www
sudo git clone https://github.com/pelumis285/Christ-Chapel.git church-website-management-system
```

### Option B: Copy directly from your Mac

Use `rsync` from your Mac:

```bash
rsync -av --exclude='node_modules' --exclude='dist' --exclude='.DS_Store' "/Users/surft/Desktop/Christ Chaple website Project/church-website-management-system/" ubuntu@YOUR_NEW_AWS_IP:/tmp/church-website-management-system/
```

Then on the AWS server:

```bash
sudo cp -r /tmp/church-website-management-system/. /var/www/church-website-management-system/
```

## 6. Restore the Live Data and Uploaded Files

Copy these from the old server to the new one:

- old server `/var/www/church-data/church-data.json`
- old server `/var/www/church-website-management-system/server/uploads/`

Example from your Mac:

```bash
rsync -av root@OLD_SERVER_IP:/var/www/church-data/church-data.json ./church-data-backup.json
rsync -av root@OLD_SERVER_IP:/var/www/church-website-management-system/server/uploads/ ./church-uploads-backup/
```

Then send them to AWS:

```bash
rsync -av ./church-data-backup.json ubuntu@YOUR_NEW_AWS_IP:/tmp/church-data.json
rsync -av ./church-uploads-backup/ ubuntu@YOUR_NEW_AWS_IP:/tmp/church-uploads-backup/
```

Then on the AWS server:

```bash
sudo cp /tmp/church-data.json /var/www/church-data/church-data.json
sudo mkdir -p /var/www/church-website-management-system/server/uploads
sudo cp -r /tmp/church-uploads-backup/. /var/www/church-website-management-system/server/uploads/
```

## 7. Install Dependencies and Build

```bash
cd /var/www/church-website-management-system
npm install
npm run build
sudo cp -r dist/. /var/www/christchaple/
```

## 8. Install the systemd Service

Copy the sample service:

```bash
sudo cp deploy/systemd/church-api.service /etc/systemd/system/church-api.service
```

Edit it if needed:

```bash
sudo nano /etc/systemd/system/church-api.service
```

Environment values should match this shape:

- `CHURCH_API_PORT=3001`
- `CHURCH_JWT_SECRET=<long-random-secret>`
- `CHURCH_DATA_FILE=/var/www/church-data/church-data.json`

If you want the uploads directory to live somewhere else, also set:

- `CHURCH_UPLOADS_DIR=/var/www/church-uploads`

Then enable and start:

```bash
sudo systemctl daemon-reload
sudo systemctl enable church-api.service
sudo systemctl start church-api.service
sudo systemctl status church-api.service --no-pager
curl http://127.0.0.1:3001/api/health
```

Expected response:

```json
{"ok":true}
```

## 9. Install the nginx Site

Copy the sample config:

```bash
sudo cp deploy/nginx/christchaple.sam-portfolio.com.conf /etc/nginx/sites-available/christchaple.sam-portfolio.com
sudo ln -s /etc/nginx/sites-available/christchaple.sam-portfolio.com /etc/nginx/sites-enabled/
```

Then test and reload:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

Important nginx details already required by this app:

- static site root should be `/var/www/christchaple`
- `/api` must proxy to `127.0.0.1:3001`
- use `location ^~ /api/ { ... }`
- keep `client_max_body_size 25M;` in the HTTPS server block for image uploads

## 10. Add SSL

After DNS is pointing at the AWS server:

```bash
sudo certbot --nginx -d christchaple.sam-portfolio.com
```

## 11. Move DNS

If your portfolio stays on the old server:

- update only the `A` record for `christchaple.sam-portfolio.com`
- point it to the new AWS static IP

Leave these alone unless you want to migrate the portfolio too:

- `sam-portfolio.com`
- `www.sam-portfolio.com`

You can:

- keep DNS at IONOS and change only the church subdomain record
- or move DNS to `Route 53`
- or move DNS to `Lightsail DNS`

## 12. Verify the New AWS Server

Check:

```bash
curl https://christchaple.sam-portfolio.com/api/health
curl -I https://christchaple.sam-portfolio.com
```

Then verify in the browser:

- homepage loads
- admin login works
- uploaded images still display
- announcements still exist
- pastor feed still exists
- branding/logo/favicon still exist

## 13. Recommended Future AWS Improvement

For the first move, keep the app simple.

After the move, the best upgrades would be:

1. move uploaded files to `Amazon S3`
2. move JSON content storage to a real database
3. add scheduled instance snapshots or backup jobs

Right now, the app is still single-server and file-backed, so backups matter.

## Suggested Decision

Best immediate AWS choice for this project:

- `Amazon Lightsail`

Best choice only if you want more manual infrastructure control:

- `Amazon EC2`

Best choice only after a larger app restructure:

- `Elastic Beanstalk` or containers
