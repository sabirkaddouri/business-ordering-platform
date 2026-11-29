# New Client Shop — Deployment Checklist

Use this one-page checklist when launching a new client storefront on Railway.

---

## 1. Railway Project & Database
- [ ] Create a new **Railway Project** from the GitHub repository.
- [ ] Add the **PostgreSQL** plugin in the same project.
- [ ] Set **Healthcheck Path** to `/health` and **Start Command** to `npm start`.

## 2. Environment Variables (Set Before First Boot)
- [ ] `NODE_ENV=production`
- [ ] `DATABASE_URL=${{Postgres.DATABASE_URL}}`
- [ ] `JWT_SECRET` — generated 48-byte hex string (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- [ ] `ADMIN_USERNAME` — client admin username (e.g. `admin`)
- [ ] `ADMIN_PASSWORD` — strong password (min 12 chars, no common words)
- [ ] `SITE_URL` — `https://<client-domain-or-railway-url>`
- [ ] `ALLOWED_ORIGINS` — same as `SITE_URL`
- [ ] *(Optional)* `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `OWNER_EMAIL`, `EMAIL_LANG`
- [ ] *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- [ ] *(Optional)* `ENFORCE_OTP=false`, `LOGIN_MAX_ATTEMPTS=5`, `LOGIN_LOCKOUT_MINUTES=10`
- [ ] Confirm `SEED_SAMPLE_DATA` is `false` or unset for production client stores.

## 3. Custom Domain & SSL
- [ ] Add custom domain in Railway **Service → Settings → Networking**.
- [ ] Point DNS `CNAME` / `A` record to Railway and wait for HTTPS certificate issuance.
- [ ] Update `SITE_URL` and `ALLOWED_ORIGINS` to match the final `https://` custom domain.

## 4. Legal & Storefront Configuration
- [ ] Fill in `public/js/legal-config.js` (`legalName`, `legalForm`, `capital`, `ice`, `rc`, `contactEmail`, `publicationDirector`, `hostName`, `hostAddress`, `hostPhone`, `returnDays`, `cndpReference`, etc.) and push to deploy.
- [ ] Verify `/legal.html`, `/privacy.html`, and `/terms.html` in FR, EN, and AR (RTL).

## 5. First Launch & Verification
- [ ] Verify `GET /health` returns `200` `{"status":"ok"}`.
- [ ] Open `/admin` and log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
- [ ] Update **Settings** (shop name, phone, address, description, delivery fee, WhatsApp/Instagram).
- [ ] Add categories and initial products in `/admin`.
- [ ] Place a real test order on the storefront:
  - [ ] Confirm order appears in `/admin` and stock decrements.
  - [ ] Confirm order alert email arrives at `OWNER_EMAIL` (if SMTP configured).
  - [ ] Delete/cancel the test order afterwards.
- [ ] Enable **PostgreSQL Backups** in Railway (or schedule `pg_dump` backups).
- [ ] Share `/admin` login credentials securely with the client (to rotate later on Railway, use `railway ssh -- npm run reset-admin-password` inside the web service, or pass the Postgres public `DATABASE_URL` for that single command only — never save the public URL in any file).
