# Papun Portfolio & CMS

A full-stack personal portfolio website paired with a secure, self-hosted **Admin Studio (CMS)**. Every section of the public portfolio — profile, bio, relocation availability, resume, skills, projects, work experience, education, certificates, achievements, testimonials, social links, navigation bar, and section order — is managed dynamically through the admin dashboard without editing source code.

Built with a dual-mode backend architecture that runs **locally with SQLite + disk storage** out of the box and scales cleanly to **Supabase PostgreSQL + Supabase Storage** for cloud deployment.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Directory Structure](#project-directory-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database Design](#database-design)
- [Application Screenshots](#application-screenshots)
- [Authentication and Security](#authentication-and-security)
- [Testing](#testing)
- [Deployment Guide](#deployment-guide)
- [Troubleshooting](#troubleshooting)
- [Future Improvements](#future-improvements)
- [Contribution Guidelines](#contribution-guidelines)
- [License and Author](#license-and-author)

---

## Project Overview

### Problem It Solves
Traditional static developer portfolios require editing source code, rebuilding, and redeploying just to fix a typo, swap a resume PDF, add a new project, or toggle a draft item.

### Objectives
- Deliver a polished, responsive public portfolio with expressive editorial typography and smooth animations.
- Provide a secure, zero-code **Admin Studio** (`/admin`) for real-time CRUD management, reordering, draft/publish control, and file uploads.
- Keep the database and file storage layers abstracted behind clean adapters so switching between local SQLite/disk and cloud PostgreSQL/Supabase requires only environment configuration.
- Isolate authentication tables and logic from portfolio content tables so the auth layer can be swapped independently in the future.

### Key Highlights
- **Noir Editorial public experience** built with React, Tailwind CSS, and Framer Motion (`Space Grotesk`, `Instrument Serif`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **Full dynamic CMS** supporting 11 content modules plus homepage section ordering, visibility toggles, and navbar customization.
- **Dual database & storage adapters** — `sqlite` / `local` for zero-config development and `postgres` / `supabase` for production.
- **Hardened custom auth** — salted `scrypt` password hashing, opaque SHA-256-hashed sessions stored in DB, HttpOnly cookies, CSRF origin guard, and in-memory rate limiting.
- **Validated file uploads** — size limits, extension/MIME checks, and magic-byte inspection for images (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`) and PDFs (resumes & certificates).
- **One-command cloud migration** — `npm run migrate:supabase` copies local SQLite rows and `Backend/uploads/` files to Supabase and rewrites asset URLs automatically.

---

## Features

### Implemented Features

#### Public Portfolio (`/`)
- **Floating Pill Navigation** with scroll-spy active section tracking (`layoutId` spring indicator), magnetic CTA button, and full-height mobile drawer.
- **Hero Section** featuring masked display typography, pointer-reactive spotlight, drifting aurora lighting, sculpted parallax portrait frame, live availability & location badges (with animated globe), integrated highlight stats, resume view/download action, social dock, and a dynamic skills marquee ribbon.
- **About Section** with sticky parallax portrait, drop-cap lead paragraph, pull-bio, location & worldwide relocation mobility row, coursework, and interests.
- **Capabilities Ledger (Skills)** with animated category filter tabs, live average stack depth counter, animated mastery bars, and optional reference links.
- **Flagship Project Showcase** with category filters, alternating asymmetrical case-study spreads for featured projects, a magazine-rhythm archive bento, and an animated detail modal with gallery switcher and keyboard `Escape` close.
- **Experience & Education** featuring a scroll-drawn vertical timeline rail for work/training experience and a horizontal architectural ledger for academic history.
- **Certificates Vault** with hover inspection overlay and animated lightbox modal supporting both images and inline PDF previews.
- **Highlights** with a numbered editorial honour roll for achievements and pull-quote cards for testimonials.
- **Contact Section** with one-click email copy, direct links, relocation availability indicator, and validated contact form saved to the database (with optional Gmail SMTP email notification).
- **Footer** with oversized subtle wordmark, newsletter subscription form, social links, back-to-top anchor, and discreet `/admin` shortcut.
- **Accessibility & Motion Preferences** — wrapped in `<MotionConfig reducedMotion="user">`, skip-to-content link, semantic landmarks, and focus-visible styling.

#### Admin Studio (`/admin` & `/admin/login`)
- **First-Run Setup Guard** — no default admin password exists; prompts CLI setup (`npm run admin:setup`) when zero admin accounts exist.
- **Overview Dashboard** showing live published/draft counts, featured projects, unread messages, subscriber count, quick navigation cards, and SMTP configuration notice.
- **Profile & Resume Editor** managing brand/name, headline, summary, availability badge, location, hero/about photos, PDF resume upload or external URL, download filename, bio paragraphs, coursework, interests, contact info, footer tagline, highlight stats (up to 6), and SEO metadata.
- **Generic Collection Manager** for Projects, Skills, Work Experience, Education, Certificates, Achievements, Testimonials, Social Links, and Navbar Items:
  - Create, edit, and permanently delete (with confirmation modal).
  - Reorder items up/down (persisted transactionally to `sort_order`).
  - Toggle **Published / Draft** status (drafts never appear on `/api/portfolio`).
  - Toggle **Featured** status for projects.
  - Upload cover images or certificate images/PDFs with inline preview, replace, and remove controls.
- **Homepage Sections & Navigation Editor** to rename eyebrows/titles/subtitles, reorder sections, and toggle visibility.
- **Inbox & Signups** to view contact messages, toggle read/unread status, delete messages, manage newsletter subscribers, and export subscribers to CSV.
- **Security Panel** displaying active sessions, current-session badge, change-password form (revokes all other active sessions), and sign-out control.
- **Responsive Overflow Protection** — long URLs, filenames, emails, and user-agent strings truncate or wrap cleanly with `title` tooltips across desktop, tablet, and mobile.

#### CLI & Migration Tools (`Backend/src/scripts/`)
- `npm run db:migrate` — idempotent schema migration runner (`001_initial_schema`).
- `npm run db:seed` — idempotent initial portfolio seeder (copies assets from `Frontend/src/assets/` locally or uploads to Supabase when `STORAGE_DRIVER=supabase`).
- `npm run admin:setup` — interactive CLI to create the first owner admin account (supports `-- --add-another`).
- `npm run admin:reset-password` — interactive CLI to reset an admin password and revoke all active sessions for that user.
- `npm run migrate:supabase` — migrates existing local SQLite rows and `Backend/uploads/` files to Supabase PostgreSQL + Storage while keeping local files untouched as a backup.

### Not Yet Implemented / Planned
- Automated unit and integration test suites (the `test` script is wired to `node --test`, but no test files exist yet).
- SPA rewrite config files (`vercel.json` or `public/_redirects`) for direct browser reloads on `/admin` and `/admin/login` in static hosting.
- Email-based password reset (password reset currently runs via local CLI or while signed in).
- Search/pagination in Admin Studio lists and Inbox (adequate for portfolio-scale datasets today).
- External auth provider integration (architecture is isolated for future Auth0, Clerk, or Supabase Auth adoption).

---

## Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | `^18.3.1` | UI component library |
| Vite | `^5.3.1` | Build tool, dev server, and local `/api` & `/uploads` proxy |
| Tailwind CSS | `^3.4.4` | Utility-first styling and custom design tokens |
| Framer Motion | `^15.0.3` | Scroll-linked parallax, layout transitions, modals, and micro-interactions |
| React Router DOM | `^7.18.8` | Client-side routing (`/`, `/admin/login`, `/admin/*`) |
| React Icons | `^5.2.1` | UI and brand icon sets (`fa`, `fa6`, `hi`) |
| PostCSS / Autoprefixer | `^8.4.39` / `^10.4.19` | CSS processing |

> **Note:** `chart.js` and `react-chartjs-2` remain listed in `Frontend/package.json` from an earlier iteration, though they are not currently imported in the application source.

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | `>=20` (`>=22` for local SQLite) | JavaScript runtime |
| Express | `^4.21.2` | REST API server and static file serving |
| Zod | `^3.25.76` | Request payload validation and error formatting |
| Multer | `^2.5.0` | In-memory multipart file upload handling |
| Nodemailer | `^6.10.0` | Optional Gmail SMTP contact notifications |
| dotenv | `^16.4.7` | Environment variable loading |
| body-parser / cookie-parser / cors | `^1.20.3` / `^1.4.7` / `^2.8.5` | Request parsing and CORS handling |

### Database & File Storage
| Technology | Purpose |
|---|---|
| PostgreSQL (`pg`) | Cloud production database (tested with Supabase Session Pooler over IPv4 + SSL) |
| SQLite (`node:sqlite` `DatabaseSync`) | Zero-dependency local development database (lazy-loaded only when `DATABASE_CLIENT=sqlite`) |
| Supabase Storage (`@supabase/supabase-js`) | Cloud object storage for images and PDFs (`portfolio-media` public bucket) |
| Local Disk (`./uploads`) | Development file storage with traversal guards and safe download headers |

### Authentication & Security
- **Node.js `crypto` (`scrypt`)** — salted password hashing (`N=16384, r=8, p=1, keylen=64`) with constant-time comparison (`crypto.timingSafeEqual`).
- **SHA-256 session token hashing** — raw opaque tokens live only in HttpOnly cookies; only hashes are stored in `admin_sessions`.
- **Helmet (`^8.3.1`)** — security headers with `crossOriginResourcePolicy: 'cross-origin'` for media assets.
- **Custom CSRF Origin Guard** — validates `Origin` header on all state-changing requests against `FRONTEND_ORIGIN`.
- **Custom In-Memory Rate Limiters** — protects `/api/auth/login`, `/api/contact`, `/api/newsletter`, and `/send-email`.
- **Magic-Byte File Validation** — verifies actual binary headers (JPEG, PNG, WebP, AVIF, PDF) to reject renamed executables or scripts.

### Development Tools
- ESLint (`^8.57.0`) with React, Hooks, and React Refresh plugins (`Frontend/.eslintrc.cjs`).
- Node.js `--watch` for backend live reload (`npm run dev`).
- Google Fonts (`Space Grotesk`, `Instrument Serif`, `Plus Jakarta Sans`, `JetBrains Mono`).

### Deployment & Hosting (Supported Setup)
- **Database & Storage:** Supabase (PostgreSQL Session Pooler + Public Storage Bucket).
- **Backend Hosting:** Node.js host such as Render (configured via `Backend/package.json` `start` script and `/api/health` check).
- **Frontend Hosting:** Static host such as Vercel or Netlify building `Frontend/dist` with `VITE_API_BASE_URL` pointing to the live backend origin.

---

## System Architecture

The repository is structured as a decoupled two-app monorepo (`Frontend/` and `Backend/`). The frontend communicates exclusively over JSON REST APIs (and multipart form uploads for media), using credentialed `fetch` requests (`credentials: 'include'`) so HttpOnly session cookies flow automatically.

```mermaid
flowchart LR
    Visitor["Public Visitor Browser"]
    Admin["Admin Browser (/admin)"]

    subgraph FE["Frontend (React + Vite)"]
        PublicUI["PortfolioPage & Sections"]
        AdminUI["AdminDashboardPage & Editors"]
        ApiClient["src/lib/api.js"]
    end

    subgraph BE["Backend (Node.js + Express)"]
        Security["Helmet, CORS, Cookies, CSRF Guard, Rate Limit"]
        Routes["Routes: auth, public, admin, uploads"]
        Validation["Zod Schemas"]
        Services["Services: authService, storageService, emailService"]
        Repos["Repositories: portfolioRepository, authRepository"]
        DbAdapter["DB Adapter (src/db/index.js)"]
    end

    subgraph Data["Persistence Layer"]
        PG[("Supabase PostgreSQL")]
        SQLite[("Local SQLite (portfolio.db)")]
        SupaStorage[("Supabase Storage Bucket")]
        LocalUploads[("Local Disk (./uploads)")]
        SMTP["Gmail SMTP (Optional)"]
    end

    Visitor --> PublicUI
    Admin --> AdminUI
    PublicUI --> ApiClient
    AdminUI --> ApiClient
    ApiClient -->|"HTTP/HTTPS + Cookies"| Security
    Security --> Routes
    Routes --> Validation
    Routes --> Services
    Routes --> Repos
    Repos --> DbAdapter
    DbAdapter -->|"DATABASE_CLIENT=postgres"| PG
    DbAdapter -->|"DATABASE_CLIENT=sqlite"| SQLite
    Services -->|"STORAGE_DRIVER=supabase"| SupaStorage
    Services -->|"STORAGE_DRIVER=local"| LocalUploads
    Services -->|"If configured"| SMTP
```

### Key Architectural Responsibilities
- **`Backend/src/db/index.js`**: Lazy-loads either `postgresClient.js` (with `AsyncLocalStorage` transaction scoping and `?` → `$1` placeholder conversion) or `sqliteClient.js` (so `node:sqlite` is never imported on Postgres deployments).
- **`Backend/src/repositories/`**: Keeps raw SQL isolated from Express routes. `authRepository.js` is fully separated from `portfolioRepository.js`.
- **`Backend/src/services/storageService.js`**: Centralizes file-type policy, size caps, magic-byte checks, safe naming (`<prefix>-<uuid>.<ext>`), and driver switching (`local` vs `supabase`).
- **`Frontend/src/lib/api.js`**: Single entry point for all API requests and `resolveAssetUrl()` (handles both relative `/uploads/...` paths and absolute `https://` URLs from Supabase or external hosts).
- **`Frontend/vite.config.js`**: Proxies `/api` and `/uploads` to `http://localhost:5000` in development so HttpOnly cookies behave on the same origin.

---

## Project Directory Structure

```text
Papun-Portfolio/
├── Backend/
│   ├── .env.example                 # Safe template of backend environment variables
│   ├── .gitignore                   # Excludes node_modules, .env, data/, uploads/
│   ├── package.json                 # Backend scripts, engines (>=20), and dependencies
│   ├── server.js                    # Express app entry point, middleware, routes, startup
│   └── src/
│       ├── config/
│       │   └── env.js               # Loads .env and normalizes typed config values
│       ├── db/
│       │   ├── index.js             # Lazy-loaded DB adapter factory (sqlite / postgres)
│       │   ├── migrate.js           # Idempotent schema migration runner
│       │   ├── postgresClient.js    # pg Pool adapter with AsyncLocalStorage transactions
│       │   ├── schema.sql           # Portable SQL schema (17 tables)
│       │   ├── seed.js              # Idempotent initial portfolio & media seeder
│       │   └── sqliteClient.js      # node:sqlite DatabaseSync async adapter
│       ├── middleware/
│       │   ├── auth.js              # requireAdmin session guard & csrfOriginGuard
│       │   ├── errorHandler.js      # Centralized error & Multer size error handler
│       │   └── rateLimit.js         # In-memory rate limiters (login & contact)
│       ├── repositories/
│       │   ├── authRepository.js    # Isolated admin_users & admin_sessions queries
│       │   └── portfolioRepository.js # All portfolio, media, inbox & newsletter queries
│       ├── routes/
│       │   ├── adminRoutes.js       # Protected /api/admin/* CRUD & reorder endpoints
│       │   ├── authRoutes.js        # /api/auth/* status, login, logout, me, password
│       │   ├── publicRoutes.js      # /api/portfolio, /api/contact, /api/newsletter
│       │   └── uploadRoutes.js      # Protected /api/admin/uploads media endpoints
│       ├── scripts/
│       │   ├── migrateLocalToSupabase.js # One-time SQLite + uploads -> Supabase migrator
│       │   ├── resetPassword.js     # Interactive CLI password reset tool
│       │   └── setupAdmin.js        # Interactive CLI first-run admin creator
│       ├── services/
│       │   ├── authService.js       # scrypt hashing, session lifecycle, cookie options
│       │   ├── emailService.js      # Optional Nodemailer Gmail SMTP notifier
│       │   └── storageService.js    # Magic-byte validation + local/Supabase driver
│       └── validation/
│           └── schemas.js           # Zod schemas & parseOrThrow helper
├── Frontend/
│   ├── .env.example                 # Safe example for VITE_API_BASE_URL
│   ├── .eslintrc.cjs                # ESLint configuration
│   ├── .gitignore                   # Excludes node_modules, dist, *.local
│   ├── index.html                   # HTML shell & Google Fonts imports
│   ├── package.json                 # Frontend scripts and dependencies
│   ├── postcss.config.js            # PostCSS config for Tailwind
│   ├── tailwind.config.js           # Theme fonts, colors, shadows & keyframes
│   ├── vite.config.js               # Vite config & local dev proxy (/api, /uploads)
│   ├── public/                      # Static icons (icon.png, vite.svg)
│   └── src/
│       ├── App.css                  # Empty stylesheet placeholder
│       ├── App.jsx                  # React Router routes (/, /admin/login, /admin/*)
│       ├── index.css                # Tailwind layers, admin classes & editorial styles
│       ├── main.jsx                 # React root mount
│       ├── assets/                  # Source images used by db/seed.js
│       ├── lib/
│       │   └── api.js               # API wrapper & resolveAssetUrl helper
│       ├── pages/
│       │   ├── PortfolioPage.jsx    # Public portfolio page, SEO sync & section renderer
│       │   ├── AdminLoginPage.jsx   # Admin sign-in & first-run setup status screen
│       │   └── AdminDashboardPage.jsx # Admin Studio shell, sidebar & tab routing
│       └── components/
│           ├── Navbar.jsx           # Floating pill navbar with scroll-spy & mobile drawer
│           ├── Hero.jsx             # Asymmetrical hero, spotlight, portrait & marquee
│           ├── About.jsx            # Editorial about spread & relocation mobility row
│           ├── Skill.jsx            # Filterable capabilities ledger with animated bars
│           ├── Projects.jsx         # Featured spreads, bento archive & detail modal
│           ├── ExperienceEducation.jsx # Scroll-drawn timeline & education ledger
│           ├── Certificate.jsx      # Certificate exhibition grid & PDF/image lightbox
│           ├── Highlights.jsx       # Achievements honour roll & testimonial quotes
│           ├── Contact.jsx          # Copy-email CTA, contact details & inquiry form
│           ├── Footer.jsx           # Ghost wordmark, newsletter form & admin link
│           ├── SocialIcon.jsx       # Platform-to-icon mapper
│           ├── Reveal.jsx           # Legacy IntersectionObserver reveal helper
│           ├── motion/
│           │   └── MotionPrimitives.jsx # Shared Framer Motion components
│           └── admin/
│               ├── CollectionManager.jsx # Reusable CRUD, reorder & modal editor
│               ├── ConfirmModal.jsx      # Accessible destructive-action dialog
│               ├── InboxPanel.jsx        # Messages & newsletter subscribers manager
│               ├── MediaUploader.jsx     # File uploader with preview, replace & tooltip
│               ├── NavigationSectionsEditor.jsx # Homepage section & nav editor
│               ├── ProfileEditor.jsx     # Identity, media, resume, stats & SEO form
│               ├── SecurityPanel.jsx     # Password change & active sessions viewer
│               └── Toast.jsx             # Responsive toast notification banner
└── README.md
```

---

## Installation and Setup

### Prerequisites
- **Node.js `>=22`** if using local SQLite (`node:sqlite` requires Node 22+), or **`>=20`** when using PostgreSQL/Supabase.
- **npm** (bundled with Node.js).
- Optional: A free [Supabase](https://supabase.com) project if running with cloud PostgreSQL and Storage.

### 1. Clone the repository
```bash
git clone https://github.com/PapunPal/Papun-Portfolio.git
cd Papun-Portfolio
```

### 2. Install dependencies
```bash
npm --prefix Backend install
npm --prefix Frontend install
```

### 3. Configure environment variables
Copy the backend example file and fill in your values (never commit real `.env` files):

```bash
# macOS / Linux
cp Backend/.env.example Backend/.env

# Windows (PowerShell)
Copy-Item Backend\.env.example Backend\.env
```

- **Local mode (default):** Leave `DATABASE_CLIENT=sqlite` and `STORAGE_DRIVER=local`. No `Frontend/.env` file is needed locally because Vite proxies `/api` and `/uploads` to `http://localhost:5000`.
- **Supabase cloud mode:** Set `DATABASE_CLIENT=postgres`, `DATABASE_URL`, `STORAGE_DRIVER=supabase`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET` (see [Environment Variables](#environment-variables)).

### 4. Initialize the database & seed content
```bash
cd Backend
npm run db:init
```
This runs `db:migrate` followed by `db:seed`, creating the 17 tables, copying/uploading seed assets from `Frontend/src/assets/`, and populating initial portfolio content idempotently.

*(If you already have local data in `Backend/data/portfolio.db` and `Backend/uploads/` and want to migrate it to Supabase, configure the Supabase variables in `Backend/.env` and run `npm run migrate:supabase` instead.)*

### 5. Create your first admin account
No default admin account or password exists. Create one interactively:
```bash
cd Backend
npm run admin:setup
```
Enter your email, display name, and a strong password (minimum 10 characters with at least one letter and one number).

### 6. Start both servers
Open two terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd Backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd Frontend
npm run dev
```

- **Public Portfolio:** `http://localhost:5173`
- **Admin Studio:** `http://localhost:5173/admin`

### Available npm Scripts

| Location | Script | Command | Purpose |
|---|---|---|---|
| `Backend/` | `start` | `node server.js` | Start API server (production) |
| `Backend/` | `dev` | `node --watch server.js` | Start API server with auto-reload |
| `Backend/` | `db:migrate` | `node src/db/migrate.js` | Apply pending SQL schema migrations |
| `Backend/` | `db:seed` | `node src/db/seed.js` | Seed initial portfolio content if empty |
| `Backend/` | `db:init` | `node src/db/migrate.js && node src/db/seed.js` | Migrate and seed in one step |
| `Backend/` | `admin:setup` | `node src/scripts/setupAdmin.js` | Create first admin user (`-- --add-another` to add more) |
| `Backend/` | `admin:reset-password` | `node src/scripts/resetPassword.js` | Reset an admin password and revoke sessions |
| `Backend/` | `migrate:supabase` | `node src/scripts/migrateLocalToSupabase.js` | Copy local SQLite data + uploads to Supabase |
| `Backend/` | `test` | `node --test` | Run Node.js test runner |
| `Frontend/` | `dev` | `vite` | Start Vite dev server on port `5173` |
| `Frontend/` | `build` | `vite build` | Build production bundle into `Frontend/dist` |
| `Frontend/` | `lint` | `eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0` | Run ESLint |
| `Frontend/` | `preview` | `vite preview` | Preview built production bundle locally |

---

## Environment Variables

### Backend (`Backend/.env`)

| Variable | Description | Required | Example |
|---|---|---|---|
| `PORT` | HTTP port for the Express server | No | `5000` |
| `NODE_ENV` | Runtime mode (`development` or `production`) | No | `development` |
| `FRONTEND_ORIGIN` | Comma-separated allowed CORS & CSRF origins (no trailing slash) | No | `http://localhost:5173` |
| `DATABASE_CLIENT` | Active database adapter (`sqlite` or `postgres`) | No | `sqlite` |
| `DATABASE_PATH` | SQLite file path (relative to `Backend/`) when using `sqlite` | When `sqlite` | `./data/portfolio.db` |
| `DATABASE_URL` | PostgreSQL connection string (use Supabase Session Pooler URI with `?sslmode=require`) | When `postgres` | `postgresql://postgres.ref:pass@host:5432/postgres?sslmode=require` |
| `STORAGE_DRIVER` | Active upload driver (`local` or `supabase`) | No | `local` |
| `UPLOAD_DIR` | Local upload directory (relative to `Backend/`) when using `local` | When `local` | `./uploads` |
| `MAX_IMAGE_MB` | Maximum allowed image upload size in MB | No | `5` |
| `MAX_FILE_MB` | Maximum allowed PDF/certificate upload size in MB | No | `10` |
| `SUPABASE_URL` | Supabase project URL | When `supabase` | `https://your-project.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret / `service_role` key (**backend only — never expose in `Frontend/`**) | When `supabase` | `your-supabase-secret-key` |
| `SUPABASE_STORAGE_BUCKET` | Public Supabase Storage bucket name | When `supabase` | `portfolio-media` |
| `SESSION_COOKIE_NAME` | Name of the HttpOnly admin session cookie | No | `portfolio_admin_session` |
| `SESSION_TTL_HOURS` | Session duration in hours | No | `168` |
| `COOKIE_SECURE` | Send session cookie over HTTPS only (auto-defaults to `true` in `production`) | No | `false` |
| `COOKIE_SAME_SITE` | Optional cookie policy (`none`, `lax`, `strict`). Defaults to `none` when `COOKIE_SECURE=true`, else `lax` | No | `lax` |
| `LOGIN_RATE_LIMIT_MAX` | Max login attempts per IP+email window | No | `5` |
| `LOGIN_RATE_LIMIT_WINDOW_MIN` | Login rate-limit window in minutes | No | `15` |
| `EMAIL_USER` | Gmail address for optional SMTP contact notifications | No | `your-email@gmail.com` |
| `EMAIL_PASS` | Gmail App Password for optional SMTP notifications | No | `your-app-password` |
| `EMAIL_TO` | Recipient email for notifications (defaults to `EMAIL_USER`) | No | `your-email@gmail.com` |

### Frontend (`Frontend/.env.local` or host env vars)

| Variable | Description | Required | Example |
|---|---|---|---|
| `VITE_API_BASE_URL` | Backend API origin for separate-origin production builds (no trailing slash). Leave empty in local dev to use Vite proxy. | Production only | `https://your-portfolio-api.onrender.com` |

> **Security tip:** `Frontend/.gitignore` ignores `*.local` rather than `.env`, so use `Frontend/.env.local` for local overrides and configure `VITE_API_BASE_URL` inside your hosting provider's dashboard for production.

---

## API Documentation

All API responses use JSON. Validation errors return `400` with `{ error, details: [{ field, message }] }`. Protected endpoints require a valid HttpOnly admin session cookie and return `401` if unauthenticated. Server errors return `500` with `{ error: "Internal server error" }`.

### Health & Media

| Method | Endpoint | Auth | Purpose | Response |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | Runs `SELECT 1` DB ping and reports active drivers | `200 { ok, dbClient, storageDriver }` / `503` on DB error |
| `GET` | `/uploads/:filename` | Public | Serves local disk uploads safely with `nosniff` and `Cache-Control`. Supports `?download=1&name=...` | File stream / `404` |

### Public Portfolio & Contact

| Method | Endpoint | Auth | Purpose | Request / Response |
|---|---|---|---|---|
| `GET` | `/api/portfolio` | Public | Returns only **published** portfolio content and visible sections (`Cache-Control: no-store`) | `200 { profile, socialLinks, skills, experiences, education, projects, certificates, testimonials, achievements, navItems, sections }` |
| `POST` | `/api/contact` | Public (rate-limited: 8 / 10 min / IP) | Saves contact inquiry and optionally sends SMTP email | Body: `{ name, email, subject?, message }` → `201 { ok, emailed, message }` |
| `POST` | `/send-email` | Public (rate-limited) | Legacy alias of `POST /api/contact` | Same as `/api/contact` |
| `POST` | `/api/newsletter` | Public (rate-limited: 8 / 10 min / IP) | Saves newsletter subscriber (deduplicates case-insensitively) | Body: `{ email }` → `201` (new) or `200` (existing) `{ ok, alreadySubscribed, message }` |

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Purpose | Request / Response |
|---|---|---|---|---|
| `GET` | `/api/auth/status` | Public | Indicates whether first-run CLI setup is needed (never leaks emails) | `200 { setupRequired }` |
| `POST` | `/api/auth/login` | Public (rate-limited) | Authenticates admin and sets HttpOnly session cookie | Body: `{ email, password }` → `200 { user, expiresAt }` / `401` / `409` (no admin) / `429` |
| `POST` | `/api/auth/logout` | Public | Deletes current session (if present) and clears session cookie | `200 { ok: true }` |
| `GET` | `/api/auth/me` | Admin | Returns current admin user and active non-expired sessions | `200 { user, activeSessions }` |
| `POST` | `/api/auth/change-password` | Admin | Verifies current password, updates hash (min 10 chars, letters + numbers), revokes other sessions | Body: `{ currentPassword, newPassword }` → `200 { ok, message }` |

### Admin Studio (`/api/admin` — All Require Admin Session)

#### Summary, Profile, Sections & Inbox

| Method | Endpoint | Purpose | Request / Response |
|---|---|---|---|
| `GET` | `/api/admin/summary` | Dashboard counters (total/published/drafts), unread messages, subscribers, media count, `smtpConfigured` | `200 { projects, skills, ..., unreadMessages, totalMessages, totalSubscribers, totalMedia, featuredProjects, smtpConfigured }` |
| `GET` | `/api/admin/profile` | Fetch singleton profile row (`id = 1`) | `200 { profile }` |
| `PUT` | `/api/admin/profile` | Validate (`profileSchema`) and update profile | Body: profile fields → `200 { profile, message }` |
| `GET` | `/api/admin/sections` | List all homepage sections (including hidden) | `200 { sections }` |
| `PUT` | `/api/admin/sections` | Update titles, eyebrows, subtitles, visibility, and order | Body: `{ sections: [{ key, eyebrow, title, subtitle, isVisible }] }` → `200 { sections, message }` |
| `GET` | `/api/admin/messages` | List contact submissions (newest first) | `200 { messages }` |
| `PATCH` | `/api/admin/messages/:id` | Mark message read/unread | Body: `{ isRead }` → `200 { ok: true }` / `404` |
| `DELETE` | `/api/admin/messages/:id` | Permanently delete message | `200 { ok: true }` / `404` |
| `GET` | `/api/admin/subscribers` | List newsletter subscribers (newest first) | `200 { subscribers }` |
| `DELETE` | `/api/admin/subscribers/:id` | Permanently delete subscriber | `200 { ok: true }` / `404` |

#### Ordered Content Collections
The following slugs all share the exact same REST CRUD + reorder contract:
`social-links`, `skills`, `experiences`, `education`, `projects`, `certificates`, `testimonials`, `achievements`, `nav-items`

| Method | Endpoint | Purpose | Request / Response |
|---|---|---|---|
| `GET` | `/api/admin/:slug` | List all items (published + drafts) ordered by `sort_order` | `200 { items }` |
| `POST` | `/api/admin/:slug` | Create new item (auto-appends `sort_order`) | Body: entity schema → `201 { item, message }` |
| `PUT` | `/api/admin/:slug/reorder` | Transactionally persist item ordering | Body: `{ ids: string[] }` → `200 { items, message }` |
| `PUT` | `/api/admin/:slug/:id` | Update existing item | Body: entity schema → `200 { item, message }` / `404` |
| `DELETE` | `/api/admin/:slug/:id` | Permanently delete item | `200 { ok: true, message }` / `404` |

#### File Uploads (`/api/admin/uploads`)

| Method | Endpoint | Purpose | Request / Response |
|---|---|---|---|
| `GET` | `/api/admin/uploads` | List uploaded file metadata records | `200 { files }` |
| `POST` | `/api/admin/uploads` | Upload single file (`multipart/form-data`) | Fields: `file` (required), `purpose` (`image` \| `resume` \| `certificate`) → `201 { file, message }` / `400` / `413` |
| `DELETE` | `/api/admin/uploads/:id` | Remove file from storage driver and delete DB record | `200 { ok: true, message }` / `404` |

---

## Database Design

The schema in [Backend/src/db/schema.sql](Backend/src/db/schema.sql) is written in portable SQL compatible with both **SQLite** and **PostgreSQL**, containing **17 tables**. JSON arrays (such as `technologies_json`, `highlights_json`, `about_paragraphs`, `gallery_json`, and `stats_json`) are stored as `TEXT` for seamless cross-dialect portability.

### Entity-Relationship Overview

```mermaid
erDiagram
    ADMIN_USERS ||--o{ ADMIN_SESSIONS : "has active"

    ADMIN_USERS {
        TEXT id PK
        TEXT email UK
        TEXT display_name
        TEXT password_hash
        TEXT role
        TEXT created_at
        TEXT updated_at
        TEXT last_login_at
    }

    ADMIN_SESSIONS {
        TEXT id PK
        TEXT user_id FK
        TEXT token_hash UK
        TEXT ip_address
        TEXT user_agent
        TEXT expires_at
        TEXT created_at
    }

    PROFILE {
        INTEGER id PK
        TEXT brand_name
        TEXT full_name
        TEXT headline
        TEXT availability_badge
        TEXT location
        TEXT hero_image_url
        TEXT about_image_url
        TEXT resume_url
        TEXT about_paragraphs
        TEXT stats_json
        TEXT updated_at
    }

    PROJECTS {
        TEXT id PK
        TEXT title
        TEXT category
        TEXT technologies_json
        TEXT image_url
        TEXT gallery_json
        TEXT github_url
        TEXT live_url
        INTEGER is_featured
        INTEGER is_published
        INTEGER sort_order
    }

    SKILLS {
        TEXT id PK
        TEXT title
        TEXT category
        INTEGER proficiency
        INTEGER is_published
        INTEGER sort_order
    }

    EXPERIENCES {
        TEXT id PK
        TEXT role
        TEXT company
        INTEGER is_current
        TEXT highlights_json
        INTEGER is_published
        INTEGER sort_order
    }

    EDUCATION {
        TEXT id PK
        TEXT degree
        TEXT institution
        TEXT start_date
        TEXT end_date
        INTEGER is_published
        INTEGER sort_order
    }

    CERTIFICATES {
        TEXT id PK
        TEXT title
        TEXT issuer
        TEXT file_url
        TEXT file_type
        TEXT credential_url
        INTEGER is_published
        INTEGER sort_order
    }

    MEDIA_FILES {
        TEXT id PK
        TEXT filename UK
        TEXT original_name
        TEXT mime_type
        INTEGER size_bytes
        TEXT category
        TEXT url
    }
```

### All 17 Tables
- **Migrations:** `schema_migrations` (`version`, `applied_at`).
- **Auth (isolated):** `admin_users`, `admin_sessions` (foreign key `user_id` with `ON DELETE CASCADE`, indexed on `user_id` and `expires_at`).
- **Portfolio Content:** `profile` (singleton enforced by `CHECK (id = 1)`), `social_links`, `skills`, `experiences`, `education`, `projects`, `certificates`, `testimonials`, `achievements`.
- **Site Configuration:** `nav_items`, `home_sections` (primary key `key`).
- **Media & Inbound:** `media_files`, `contact_messages`, `newsletter_subscribers`.

---

## Application Screenshots

No rendered UI screenshots are currently stored in the repository. Add screenshots to a `docs/screenshots/` folder and replace the placeholders below:

| View | Placeholder |
|---|---|
| Public Portfolio — Hero | `<!-- Add: ![Hero Section](docs/screenshots/public-hero.png) -->` |
| Public Portfolio — Projects Showcase | `<!-- Add: ![Projects Showcase](docs/screenshots/public-projects.png) -->` |
| Public Portfolio — Mobile View | `<!-- Add: ![Mobile View](docs/screenshots/public-mobile.png) -->` |
| Admin Studio — Overview & Profile | `<!-- Add: ![Admin Studio](docs/screenshots/admin-dashboard.png) -->` |

---

## Authentication and Security

1. **Zero Default Credentials:** No hardcoded admin user or password exists anywhere in the codebase. First-run setup happens strictly through the local CLI (`npm run admin:setup`).
2. **Password Storage:** Salted `scrypt` hashes (`crypto.scryptSync`, 16-byte random salt, 64-byte key) verified using `crypto.timingSafeEqual`. Passwords require at least 10 characters with both letters and numbers.
3. **Database-Backed Sessions:** Random 32-byte base64url session tokens are stored in `HttpOnly` cookies; only SHA-256 hashes are stored in `admin_sessions`. Expired sessions are purged on new login.
4. **Cross-Domain Cookie Safety:** In production (`COOKIE_SECURE=true`), `COOKIE_SAME_SITE` defaults to `none` so separate-origin frontends (e.g., Vercel/Netlify ↔ Render) retain admin sessions reliably. In local HTTP development, it defaults to `lax`.
5. **CSRF Origin Guard:** Non-GET/HEAD/OPTIONS requests carrying an `Origin` header are rejected with `403` unless the origin is listed in `FRONTEND_ORIGIN`.
6. **Rate Limiting:**
   - Login attempts limited per `IP + email` (`LOGIN_RATE_LIMIT_MAX` per `LOGIN_RATE_LIMIT_WINDOW_MIN`).
   - Contact, newsletter, and legacy `/send-email` limited to 8 requests per 10 minutes per IP.
7. **Input & Upload Hardening:**
   - Every write payload passes strict Zod validation (`Backend/src/validation/schemas.js`), including URL scheme checks (`https:`, `http:`, `mailto:`, `tel:`, `/`, `#`).
   - Uploads are buffered in memory, checked against size limits, extension lists, MIME types, **and binary magic bytes**, then renamed to UUID filenames.
   - Local download routes sanitize filenames and guard against path traversal.
8. **HTTP Security Headers:** Helmet is enabled globally with `crossOriginResourcePolicy: 'cross-origin'` so media assets load cleanly across origins.
9. **Supabase RLS Guidance:** Because the Node.js backend connects directly via `DATABASE_URL` and stores the secret key server-side only, keep **Enable RLS on new tables automatically** enabled and **Data API** auto-grant disabled in Supabase.

---

## Testing

### Current Status
- `Backend/package.json` defines `"test": "node --test"` (Node.js built-in test runner), though **no automated test files exist yet**.
- `Frontend/package.json` provides `npm run lint` (ESLint) and `npm run build` (Vite production build verification). Note that existing components do not define `PropTypes`, so running `npm run lint` with default rules reports `react/prop-types` errors unless disabled.

### Recommended Manual Verification Checklist
1. Start backend & frontend and hit `GET /api/health` — confirm `{ ok: true }` and expected `dbClient` / `storageDriver`.
2. Hit `GET /api/portfolio` — confirm only published items are returned.
3. Sign in at `/admin/login`, edit a profile field or project, save, and verify changes appear on `/` after refresh.
4. Upload and remove a test image or PDF inside **Profile & Resume** or **Certificates**.
5. Submit the public contact form and newsletter form — confirm records appear in **Admin Studio → Inbox & Signups**.

---

## Deployment Guide

### 1. Supabase (Database & File Storage)
1. Create a new Supabase project and note your database password.
2. In **Data access** settings: keep **Enable RLS** ON and leave auto **Data API** access OFF.
3. Click **Connect** → **Direct** → **Session pooler** (IPv4-compatible, port `5432`) → copy the **URI** and append `?sslmode=require`.
4. Create a **Public** Storage bucket named `portfolio-media`.
5. Under **Project Settings → API Keys**, copy the **Project URL** and **Secret key** (for backend only).
6. From your local `Backend/` directory (with Supabase vars in `Backend/.env`), run `npm run migrate:supabase` (or `npm run db:init` for a fresh database).

### 2. Backend Hosting (e.g., Render)
1. Create a **Web Service** connected to your GitHub repo.
2. Set:
   - **Root Directory:** `Backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add environment variables from `Backend/.env`, setting:
   - `NODE_ENV=production`
   - `COOKIE_SECURE=true`
   - `FRONTEND_ORIGIN=https://your-frontend-domain.com` *(exact origin, no trailing slash; comma-separate multiple origins if needed)*
   - `DATABASE_CLIENT=postgres`, `DATABASE_URL=...`
   - `STORAGE_DRIVER=supabase`, `SUPABASE_URL=...`, `SUPABASE_SERVICE_ROLE_KEY=...`, `SUPABASE_STORAGE_BUCKET=portfolio-media`
   - Skip `PORT`, `DATABASE_PATH`, and `UPLOAD_DIR`.
4. Verify `https://<your-backend>/api/health` returns `{"ok":true,"dbClient":"postgres","storageDriver":"supabase"}`.

### 3. Frontend Hosting (e.g., Vercel or Netlify)
1. Import the repository with:
   - **Root Directory:** `Frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. Add environment variable:
   - `VITE_API_BASE_URL=https://<your-backend>` *(no trailing slash)*
3. Configure SPA fallback routing to `/index.html` (so direct loads/refreshes of `/admin` and `/admin/login` do not return 404).
4. Redeploy if `VITE_API_BASE_URL` changes, and verify `FRONTEND_ORIGIN` on the backend matches your live frontend URL.

*(Tip: Point a free uptime monitor at `/api/health` every few days so free-tier hosts and Supabase do not sleep/pause during idle periods.)*

---

## Troubleshooting

- **`/admin/login` shows "First-Run Setup Required" even though you already created an admin**
  Check `GET /api/health` on the backend URL your frontend calls. If it reports `"dbClient":"sqlite"` instead of `"postgres"`, your cloud host is missing `DATABASE_CLIENT=postgres` / `DATABASE_URL` and fell back to an empty local SQLite file.
- **Admin login succeeds but immediately redirects back to `/admin/login` in production**
  Confirm `COOKIE_SECURE=true` on the backend, `FRONTEND_ORIGIN` exactly matches your frontend origin (no trailing slash), and both sites use HTTPS. When `COOKIE_SECURE=true`, `COOKIE_SAME_SITE` automatically switches to `none` for cross-domain cookies.
- **CORS error (`Origin not allowed by CORS`) or `403 Blocked cross-origin request`**
  Add your exact frontend origin (including `http://` or `https://` and port, no trailing slash) to `FRONTEND_ORIGIN` on the backend and restart/redeploy.
- **PostgreSQL connection fails with `ENOTFOUND` or IPv6 error**
  Use Supabase's **Session pooler** URI (port `5432`, IPv4-compatible) instead of the direct IPv6 connection string, and ensure `?sslmode=require` is appended.
- **`Cannot find module 'node:sqlite'` on startup**
  Use Node.js `>=22` for local SQLite, or set `DATABASE_CLIENT=postgres` (the SQLite adapter is lazy-loaded so Node 20 works with Postgres).
- **Contact form says "Saved in database" without sending email**
  This is intentional when `EMAIL_USER` / `EMAIL_PASS` are unset or still contain placeholder values. Add a real Gmail address and Gmail App Password to enable SMTP notifications.
- **Refresh on `/admin` returns 404 on static host**
  Add an SPA rewrite rule forwarding all routes to `index.html` on Vercel (`vercel.json`) or Netlify (`public/_redirects`).

---

## Future Improvements

- Add automated unit and integration tests using `node --test` (validation schemas, auth hashing/sessions, repository CRUD, upload magic-byte checks).
- Add SPA rewrite config (`Frontend/vercel.json` or `Frontend/public/_redirects`) for static deployments.
- Remove unused dependencies (`chart.js`, `react-chartjs-2`) and legacy `Reveal.jsx` if no longer needed.
- Split Vite bundle chunks (`manualChunks`) to reduce the single >500 kB production chunk warning.
- Add `Frontend/.env` to `Frontend/.gitignore` so local URL overrides cannot be committed accidentally.
- Add optional persistent rate limiting (e.g., Redis/DB-backed) for multi-instance backend deployments.
- Add email-verified admin password reset flow and multi-user RBAC if collaborating with editors.

---

## Contribution Guidelines

1. **Fork & branch:** Create a feature or fix branch from `main` (e.g., `feat/project-filters`, `fix/upload-tooltip`).
2. **Keep secrets out of git:** Never commit `.env` files, database dumps, or uploaded personal media. Use `.env.example` with placeholders only.
3. **Follow existing conventions:**
   - Backend: Keep SQL inside `src/repositories/`, validation inside `src/validation/schemas.js`, and support both `sqlite` and `postgres` adapters (`?` placeholders, async methods).
   - Frontend: Preserve admin dashboard shared CSS classes in `src/index.css`, keep all content dynamic via `src/lib/api.js`, and respect `prefers-reduced-motion`.
4. **Verify before opening a PR:**
   - Run `node --check` on modified backend files.
   - Run `npm --prefix Frontend run build`.
   - Test both public portfolio rendering and admin CRUD changes.
5. **Commit & PR:** Write clear, concise commit messages describing *why* the change was made, and summarize manual test steps in the pull request description.

---

## License and Author

- **License:** `Backend/package.json` specifies **`ISC`**. No root-level `LICENSE` file is currently present in the repository.
- **Author:** **Papun Pal** — Full-Stack Developer & Computer Science Engineer
  - GitHub: [github.com/PapunPal](https://github.com/PapunPal)
  - LinkedIn: [linkedin.com/in/papun-pal-247833285](https://www.linkedin.com/in/papun-pal-247833285/)
