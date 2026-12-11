# KSP Investments — Corporate Website

Corporate website of **KSP INVESTMENTS (EUROPE) LIMITED**, an investment company registered in Malta
(company no. C 96886). Intended domain: **https://ksp-investments.com**.

A statically generated Next.js site presenting the company, its investment focus (16 sectors), business expertise,
team and partnerships, with a contact form and email-verified delivery of authorised corporate documents.

Repository: <https://github.com/THINXIFY/ksp-investments-website>

## Contents

- [Technology stack](#technology-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Content and brand configuration](#content-and-brand-configuration)
- [Features](#features)
- [Environment variables](#environment-variables)
- [Security](#security)
- [SEO](#seo)
- [Deployment](#deployment)
- [Production checklist](#production-checklist)

## Technology stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router, static generation), React 19, TypeScript |
| Styling | Tailwind CSS 4 (Obsidian & Emerald Mist palette in `src/app/globals.css`) |
| Motion | GSAP 3 with ScrollTrigger (`src/lib/gsap.ts`, `src/hooks/useMotion.ts`); respects reduced motion |
| Icons | lucide-react |
| Fonts | `next/font` (self-hosted, no third-party requests) |
| Email | Resend REST API (server-side only) |

## Getting started

Requirements: Node.js 20.9 or newer (Node 22 LTS recommended).

```bash
git clone https://github.com/THINXIFY/ksp-investments-website.git
cd ksp-investments-website
npm ci
cp .env.example .env.local     # optional for local work: without email settings the forms answer "not configured"
npm run dev                    # http://localhost:3000
```

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |

## Project structure

```
src/
  app/            routes (one folder per page), API routes (app/api), layout, sitemap, robots, manifest, icons
  components/     UI by area: home, about, investments, sectors, services, team, partnerships, contact, legal,
                  layout (header, mega menus, footer), brand, documents, experience (intro, page transitions)
  config/brand.ts single source of corporate facts and logo references
  data/           page content, SEO metadata, sectors, services, team, legal texts
  hooks/ lib/     motion, SEO helpers, email, validation, rate limiting, private-document access
public/           images, optimised logos (brand/), icons, social image (og/)
private/          server-only folders; nothing here is ever web-served (see "Private documents")
deploy/           server deployment templates (scripts, PM2, nginx)
docs/             image credits and asset notes
```

## Content and brand configuration

- **Corporate facts** (legal name, registration number, jurisdiction, email, logo files): `src/config/brand.ts`.
  Only confirmed information is published; the registered office address is shown once it is set there.
- **Page titles and descriptions**: `src/data/seo.ts`; sector pages: `src/data/sector-pages.ts`.
- **Legal pages** (Impressum, Privacy Policy, Terms): `src/data/legal.ts`. While `LEGAL_DRAFT = true` they show a
  draft notice, are `noindex` and stay out of the sitemap. The open points are listed in `PUBLICATION_BLOCKERS`.
- **Team**: `src/data/team.ts`. Placeholder profiles are shown in development only and withheld from production builds.
- **Image credits**: `docs/image-credits.md`.

## Features

- Pages: Home, About Us, Investments (directory and 16 sector pages), Services, Our Team, Partnerships, Contact,
  Investor Challenge, Service Navigator, Impressum, Privacy Policy, Terms & Conditions, custom 404.
- Header with Investments and Services dropdowns, mobile navigation with sliding sub-menus, floating bar on scroll.
- Short contact form (name, email, message; phone and company optional) with a topic selector, deep links
  (`/contact?type=…`), spam protection (honeypot, timing check) and rate limiting.
- Decorative WebGL globe in the footer (three.js, lazy-loaded, paused off-screen, still frame for reduced motion).
- **Private documents**: visitors verify their email with a one-time code and receive the authorised PDFs by email.
- Branded first-visit intro and page transitions (no artificial waiting; disabled for reduced-motion users).

### Private documents

- Authorised KSP PDFs are read from `DOCUMENTS_DIR` (default `private/ksp-documents/`). Every PDF in that folder is
  attached to the delivery email, so only add documents approved for that audience.
- PDFs are never committed (`.gitignore`) and never web-served. On the server they live in the shared folder
  (see [Deployment](#deployment)).
- While no PDF is present, online requests show "unavailable" and no code is sent.
- Codes are random, stored only as an HMAC hash, expire (default 10 minutes), allow 5 attempts and are rate-limited;
  documents are only emailed after server-side verification. In `npm run dev` without email settings a clearly
  labelled local preview is available (fixed code, nothing sent); it never runs in a production build.

## Environment variables

All variables are documented in `.env.example`. Server-side only; never prefix secrets with `NEXT_PUBLIC_`.

| Variable | Required | Purpose |
|---|---|---|
| `RESEND_API_KEY` | yes | Email delivery (Resend) |
| `CONTACT_FROM_EMAIL` | yes | Sender on a domain verified with Resend |
| `CONTACT_TO_EMAIL` | yes | Inbox that receives enquiries (no default) |
| `OTP_HASH_SECRET` | yes (production) | Protects stored verification codes (32+ random characters) |
| `DOCUMENTS_DIR` | recommended | Folder with the authorised PDFs |
| `OTP_STORE_PATH` | recommended | Where verification challenges are stored |
| `TRUSTED_PROXY_HOPS` | optional | Number of trusted reverse proxies (default 1) |
| `DOCUMENTS_FROM_EMAIL`, `OTP_TTL_MINUTES`, `OTP_MAX_ATTEMPTS`, `OTP_RESEND_COOLDOWN_SECONDS`, `RESEND_API_URL` | optional | Tuning |
| `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` | optional | Search Console / Bing tokens (build time) |
| `NEXT_PUBLIC_SHOW_PLACEHOLDER_PROFILES` | review builds only | Never set on the live site |

## Security

- Security headers from `next.config.ts`: Content-Security-Policy (same-origin only), Strict-Transport-Security in
  production (no `preload`), X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Frame-Options /
  `frame-ancestors 'none'`, Cross-Origin-Opener-Policy. The CSP allows inline scripts because statically generated
  Next.js pages require them; no external script source is allowed.
- API routes accept same-origin JSON only, limit body size, validate and sanitise input, and rate-limit per client.
- **Trusted proxy**: rate limiting identifies clients by the `X-Forwarded-For` entry added by your own proxy
  (`src/lib/client-ip.ts`). The app must only be reachable through that proxy, which must set (overwrite or append)
  the header; the nginx templates overwrite it.
- **Single instance**: the rate limiter and the verification store are per-process. Running several instances or
  servers requires a shared store (e.g. Redis) behind `src/lib/rate-limit.ts` and `src/lib/documents-access/store.ts`.

## SEO

Per-page titles, descriptions, canonical URLs on `https://ksp-investments.com`, Open Graph / Twitter cards with the
official sharing image, Organization / WebSite / BreadcrumbList structured data (confirmed facts only), XML sitemap and
robots.txt are generated by the app (`src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`).

## Deployment

Templates for a single Linux server (Ubuntu/Debian) with nginx, PM2 and Let's Encrypt are in `deploy/`. They are
server-agnostic: paths, port, user, app name and repository URL are set through environment variables.

| Variable | Default | Used by |
|---|---|---|
| `KSP_BASE` | `/var/www/ksp-investments` | all scripts, PM2 |
| `KSP_REPO_URL` | none (required for the first clone) | `deploy.sh` |
| `KSP_BRANCH` | `main` | `deploy.sh` |
| `KSP_PORT` | `3700` (also update nginx `proxy_pass`) | all scripts, PM2 |
| `KSP_APP_NAME` | `ksp-investments` | `deploy.sh`, `rollback.sh`, PM2 |
| `KSP_USER` | `ksp` | `server-setup.sh` |

Layout under `KSP_BASE`: `repo/` (fetch-only clone), `releases/` (one folder per deployment), `current` (symlink to
the live release) and `shared/` (`.env.local`, `data/`, `documents/`, `logs/`, never touched by deployments).

### First-time setup

```bash
# As root: review the script, then create the user, folders and a locked-down shared/.env.local
sudo bash deploy/server-setup.sh

# Fill in the email settings (mode 600 file)
sudo -u ksp nano /var/www/ksp-investments/shared/.env.local

# Authorised KSP PDFs only
sudo cp <approved PDFs> /var/www/ksp-investments/shared/documents/ && sudo chown ksp:ksp /var/www/ksp-investments/shared/documents/*

# First deployment (as the app user)
sudo -u ksp env KSP_REPO_URL=<repository URL> bash -c 'cd /var/www/ksp-investments && git clone "$KSP_REPO_URL" repo && bash repo/deploy/deploy.sh'
curl -I http://127.0.0.1:3700        # expect 200 before configuring nginx

# PM2 on reboot (prints one command to run as root)
sudo -u ksp pm2 startup systemd -u ksp --hp /home/ksp && sudo -u ksp pm2 save
```

### nginx and TLS

DNS: `ksp-investments.com` and `www.ksp-investments.com` must point to the server. Do not change mail records.

```bash
sudo cp /var/www/ksp-investments/current/deploy/nginx/ksp-investments.http.conf /etc/nginx/sites-available/ksp-investments.conf
sudo ln -s /etc/nginx/sites-available/ksp-investments.conf /etc/nginx/sites-enabled/ksp-investments.conf
sudo nginx -t && sudo systemctl reload nginx
sudo certbot certonly --webroot -w /var/www/certbot -d ksp-investments.com -d www.ksp-investments.com
sudo cp /var/www/ksp-investments/current/deploy/nginx/ksp-investments.https.conf /etc/nginx/sites-available/ksp-investments.conf
sudo nginx -t && sudo systemctl reload nginx
```

The app listens on 127.0.0.1 only; open just ports 80 and 443. Security headers come from the app, not nginx.

### Updates, rollback and operations

```bash
sudo -u ksp bash /var/www/ksp-investments/repo/deploy/deploy.sh            # deploy the latest branch head
sudo -u ksp bash /var/www/ksp-investments/repo/deploy/deploy.sh --status   # deployed commit, releases, PM2
sudo -u ksp bash /var/www/ksp-investments/repo/deploy/rollback.sh          # previous release (instant)
sudo -u ksp pm2 logs ksp-investments
```

A failed build or health check leaves the previous release serving traffic, or restores it automatically.

## Production checklist

- [ ] Email settings in `shared/.env.local` (Resend key, sender, recipient) and a generated `OTP_HASH_SECRET`.
- [ ] Authorised KSP PDFs in `shared/documents/` (or keep online requests unavailable).
- [ ] Legal pages reviewed, open points in `src/data/legal.ts` resolved, then `LEGAL_DRAFT = false`.
- [ ] Registered office address and other confirmed facts added to `src/config/brand.ts`.
- [ ] Approved team profiles in `src/data/team.ts` (placeholders are withheld in production).
- [ ] Image rights confirmed (`docs/image-credits.md`).
- [ ] Search Console / Bing verification tokens, if wanted.
- [ ] HSTS `preload` only after every subdomain is confirmed to serve HTTPS.
