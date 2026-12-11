# HillCharity hosting handoff | 8 December 2026

Use HillCharity-production-4ea86e8.zip. This guide assumes Linux with Bash, Node 22.18+ in the 22.x series, npm, PostgreSQL, unzip, OpenSSL and curl. The service example uses systemd user services behind an existing HTTPS reverse proxy. Use your host's process manager if applicable. Run the blocks in order in the same shell as the unprivileged application user. Supply the host's private paths at the prompts. Keep the archive and extracted files outside all web roots.

## 1. Verify and extract

Start in the private directory containing the ZIP. Obtain the expected SHA-256 from the sender through a trusted channel. To read this guide before extracting, run `unzip -p HillCharity-production-4ea86e8.zip PRODUCTION-SETUP.md | less`.

```bash
set -euo pipefail
umask 077
ZIP=HillCharity-production-4ea86e8.zip
read -rp 'Expected SHA-256: ' EXPECTED
[[ "$EXPECTED" =~ ^[a-fA-F0-9]{64}$ ]]
printf '%s  %s\n' "$EXPECTED" "$ZIP" | sha256sum -c -
unzip -tq "$ZIP"
read -rp 'Absolute private release-parent directory: ' RELEASES
[[ "$RELEASES" == /* ]]
mkdir -p "$RELEASES"
APP_DIR=$(mktemp -d "$RELEASES/release-XXXXXXXX")
unzip -q "$ZIP" -d "$APP_DIR"
cd "$APP_DIR"
node -e "const [a,b]=process.versions.node.split('.').map(Number); if(a!==22||b<18)process.exit(1);console.log(process.version)"
npm ci --include=dev
npm audit
```

## 2. Configure the application

The database and roles must already exist. Use a dedicated application role with the necessary read/write table privileges and sequence usage. Give schema ownership and migration credentials only to the migration process. Provision the canonical HTTPS site and a reverse proxy that overwrites X-Real-IP with the verified client address. Behind a CDN, configure trusted CDN addresses at the proxy first.

**Existing installation:** take a database backup or managed snapshot and verify a restore on an isolated database. Retain the previous release, service configuration, environment, session secret and persistent uploads. Enter the path to the existing protected production environment below. If your host injects secrets instead, configure the same values in both the build and service contexts.

**New installation:** press Enter at the first prompt. Supply a percent-encoded PostgreSQL URL with reserved characters in credentials encoded. Add DATABASE_SSL_CA privately if your remote database uses a private CA. Leave gateway secrets unset for manual transfers.

```bash
read -rp 'Existing production environment file (Enter for fresh setup): ' OLD_ENV
if [[ -n "$OLD_ENV" ]]; then
  install -m 600 "$OLD_ENV" .env.local
else
  read -rp 'Canonical HTTPS URL: ' SITE_URL
  [[ "$SITE_URL" == https://* ]]
  read -rsp 'Runtime PostgreSQL URL: ' DB_URL; printf '\n'
  {
    printf 'SITE_URL=%s\n' "${SITE_URL%/}"
    printf 'DATABASE_URL=%s\n' "$DB_URL"
    printf 'SESSION_SECRET=%s\n' "$(openssl rand -hex 48)"
    printf 'COOKIE_SECURE=true\nTRUSTED_CLIENT_IP_HEADER=x-real-ip\n'
  } > .env.local
  unset DB_URL
fi
chmod 600 .env.local
```

If uploads use local storage, point this release at the existing persistent upload directory before cutover. For a new deployment, choose a private persistent directory. Skip this block if using configured object storage.

```bash
read -rp 'Absolute persistent uploads directory: ' UPLOADS
[[ "$UPLOADS" == /* ]]
mkdir -p "$UPLOADS" .local
ln -s "$UPLOADS" .local/uploads
```

## 3. Migrate and build

```bash
read -rsp 'Migration PostgreSQL URL: ' MIGRATION_DATABASE_URL; printf '\n'
export MIGRATION_DATABASE_URL
npm run db:migrate
unset MIGRATION_DATABASE_URL
npm run build
```

On an existing installation, preserve the production database and payment history. Never import local test data. For fresh database grants, have the DBA verify runtime access to the migrated tables and sequences before starting service.

## 4. Create the admin

Choose a username and run the command. Enter the password twice at the hidden prompts. Use a fresh password of 15–256 characters. PostgreSQL stores a salted scrypt hash.

```bash
read -rp 'Admin username: ' ADMIN_NAME
npm run admin -- add "$ADMIN_NAME"
```

If that account already exists and you intend to rotate its password, use `npm run admin -- replace "$ADMIN_NAME"`. Existing database-managed admins survive upgrades. Skip creation on routine upgrades. The first database-managed admin activates database-based authentication. Provision all intended staff before switching away from legacy environment accounts.

## 5. Start the service

For an existing managed service, change its private working directory to this release and restart it using the hosting panel or supervisor. Preserve its secret configuration, upstream port and rollback settings. For a fresh systemd user service, use the block below. It assumes loopback port 3000 is available and the Node executable is accessible at boot.

```bash
UNIT="$HOME/.config/systemd/user/hillcharity.service"
mkdir -p "$(dirname "$UNIT")"
if [[ -e "$UNIT" ]]; then cp -p "$UNIT" "$UNIT.previous-$(date +%Y%m%d%H%M%S)"; fi
NODE_BIN=$(command -v node)
cat > "$UNIT" <<EOF
[Unit]
Description=HillCharity website
[Service]
Type=simple
WorkingDirectory=$APP_DIR
ExecStart="$NODE_BIN" node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3000
Environment=NODE_ENV=production
Restart=on-failure
RestartSec=5
UMask=0077
NoNewPrivileges=true
[Install]
WantedBy=default.target
EOF
systemctl --user daemon-reload
systemctl --user enable hillcharity
systemctl --user restart hillcharity
systemctl --user status hillcharity --no-pager
```

For a user service, have the host administrator run `sudo loginctl enable-linger "$(id -un)"` from the application user's shell to keep it running after logout. In the existing HTTPS Nginx virtual host, use these directives in the application location and reload after `sudo nginx -t`. Use equivalent directives on other proxies. Serve the application entirely through the upstream.

```nginx
proxy_pass http://127.0.0.1:3000;
proxy_set_header Host $host;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Real-IP $remote_addr;
```

## 6. Verify before accepting donations

```bash
read -rp 'Public HTTPS URL: ' URL
URL=${URL%/}
[[ "$URL" == https://* ]]
curl --retry 5 --retry-connrefused -fsS http://127.0.0.1:3000/donate -o /dev/null
curl -fsS "$URL/donate" -o /dev/null
test "$(curl -sS -o /dev/null -w '%{http_code}' "$URL/api/admin/reports")" = 401
printf 'Open admin login: %s/edit/admin\n' "$URL"
```

Sign in, open the reports, download a report and sign out. Confirm the charity authorizes the bank account and the separately named UPI payee. Match a small authorized transfer for each method against the receiving bank statement. QR views and unverified references must leave reports unchanged. A verified credit must appear exactly once.

## Old releases and rollback

Do not overlay or delete the old installation during deployment. Keep its code, matching environment, service settings and verified database backup privately until the new release is accepted. Disable the old public route after cutover. If validation fails, stop new donations, point the service back to the previous compatible release and restart it. Check the health and authentication endpoints again. Reconcile all new payments before considering a database restore. Keep source files, ZIPs, credentials and setup documentation inaccessible through HTTP.
