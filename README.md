<div align="center">

<p align="center">
  <a href="https://github.com/anace-dev/boards">
    <img src="public/icon.svg" alt="boards_ by anace.dev" width="88" height="88" />
  </a>
</p>

# `boards_` by anace.dev

**Self-Hosted Engineering Canvas Workspace, Database ERD Modeler & Real-Time Flow Diagrams powered by Excalidraw.**

[![GitHub Repo](https://img.shields.io/badge/GitHub-anace--dev%2Fboards-141312?logo=github&logoColor=white)](https://github.com/anace-dev/boards)
[![License: MIT](https://img.shields.io/badge/License-MIT-C2410C.svg)](https://opensource.org/licenses/MIT)
[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![Excalidraw](https://img.shields.io/badge/@excalidraw-0.18.1-C2410C?logo=excalidraw&logoColor=white)](https://excalidraw.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.21-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[Quick Start](#-quick-start-with-docker) • [Visual Showcase](#-visual-showcase) • [Key Features](#-key-features) • [Environment Variables](#-environment-variables) • [Production Deployment](#-production-deployment-guide)

</div>

---

## 📸 Visual Showcase

<div align="center">

### 1. Warm Graphite Sign-In with GitHub & Google OAuth
*Clean, zero-FOUC Warm Graphite authentication with optional GitHub and Google OAuth buttons enabled dynamically from Admin Settings.*

![boards_ by anace.dev Sign-In](docs/screenshots/login.png)

---

### 2. Full-Width Workspaces, Folders & Canvas Boards
*Hierarchical navigation tree with multi-tenant workspaces, folder nesting, `Ctrl/Cmd + K` command palette, and responsive full-width board grids.*

![Workspaces & Dashboard](docs/screenshots/dashboard.png)

---

### 3. Warm Graphite Excalidraw Engine & Dynamic Accent Theme
*Excalidraw 0.18 restyled with Warm Graphite neutrals, `1px` hairline borders, compact radii, `IBM Plex` typography, and live synchronization with each user's Profile Accent Theme Color.*

![Canvas Board](docs/screenshots/canvas-board.png)

---

### 4. Native Animated Data Flow Arrows
*Integrated directly into Excalidraw's native Arrow properties menu with real-time 60fps dash-offset animation, forward/reverse direction, and speed tuning.*

![Native Animated Flow Arrow](docs/screenshots/animated-flow-arrow.png)

---

### 5. Native Database ERD Modeler & DDL / Prisma Importer
*Design relational entities with primary/foreign keys, import raw SQL DDL or Prisma schemas, or insert pre-built architectural templates directly onto the canvas.*

![Database ERD Modeler](docs/screenshots/database-erd-modal.png)

---

### 6. Global Icon & Architecture Libraries in Excalidraw
*Preload curated and custom `.excalidrawlib` icon packages globally across all workspaces and boards.*

![Global Libraries in Excalidraw](docs/screenshots/canvas-global-libraries-drawer.png)

---

### 7. Token-less Workspace ↔ GitHub Repository Sync (via GitHub OAuth)
*Link any workspace directly to a GitHub repository using your authenticated GitHub OAuth session—no Personal Access Token required. Pick repositories from a searchable dropdown and commit/pull `.excalidraw` files with 1 click.*

![Workspace GitHub Integration](docs/screenshots/workspace-github-modal.png)

---

### 8. Profile Preferences & Dynamic System Accent Color
*Switch between 6 curated Warm Graphite accent palettes (`Burnt Orange`, `Warm Amber`, `Forest Green`, `Graphite`, `Crimson`, `Copper`) with instant live preview across the entire app and Excalidraw canvas.*

![Profile Preferences & Accent Color](docs/screenshots/settings-profile.png)

---

### 9. Customizable Platform Branding & OAuth Administration
*Customize the platform wordmark (`boards_`), attribution suffix (`by anace.dev`), and tagline live from Admin Settings, alongside zero-restart GitHub & Google OAuth configuration.*

![Platform Branding Settings](docs/screenshots/settings-branding.png)

---

### 10. Board Import, Governance & Transactional Email (SMTP)
*Restore `.excalidraw` / `.json` boards, monitor workspaces and storage usage, and dispatch transactional emails via built-in SMTP and Notification Center.*

![Import Canvas Board](docs/screenshots/import-board-modal.png)

</div>

---

## 🌟 Key Features

### 🎨 1. Warm Graphite UI & Custom Excalidraw Theme
* **Utilitarian / Editorial Design System:** Warm graphite neutrals (`#F4F3EF` / `#FFFFFF` light, `#141312` / `#1C1B19` dark), `1px` hairline borders over heavy shadows, compact radii (`2px`–`4px`), and `IBM Plex Sans` + `IBM Plex Mono` typography.
* **Zero-FOUC Theme & Accent Sync:** Synchronous `<head>` initialization script prevents light/dark or accent color flashes on reload.
* **Dynamic Profile Accent Theme Color:** Choose from 6 calibrated palettes in `/settings` — updates the dashboard, modals, focus rings, and Excalidraw's active tools/sliders simultaneously.
* **Full-Width Layout & Command Palette (`Ctrl/Cmd + K`):** Edge-to-edge workspace layout with fast keyboard navigation across boards, folders, and actions.

### 🔐 2. Dynamic GitHub & Google OAuth (SSO)
* **Zero-Restart Admin Configuration:** Enable and configure **GitHub OAuth** and **Google OAuth** Client ID / Client Secret either during the **First-Run Setup Wizard (`/setup`)** or anytime under **Admin Settings → OAuth & SSO** (with `.env` fallback).
* **Smart Account Linking:** Existing users can link their GitHub account without losing workspaces; new users signing in via GitHub or Google are automatically provisioned with a personal workspace.
* **Dynamic Login Page:** Sign-in buttons for GitHub and Google appear automatically only when enabled by an administrator.

### 🐙 3. Token-less Workspace ↔ GitHub Repository Sync
* **OAuth-Powered Repository Picker:** When GitHub OAuth is enabled, workspace owners/admins connect their GitHub account once and pick any public or private repository from a searchable dropdown (with automatic default branch detection) — **no manual Personal Access Token (PAT) needed**.
* **Automatic Feature Gating:** When GitHub OAuth is disabled in Admin Settings, workspace GitHub sync and canvas push actions are cleanly deactivated across the UI and APIs.
* **1-Click Push & Batch Sync:** Commit individual boards from the canvas header or push/pull all workspace boards as native `.excalidraw` files to your configured branch and directory (`diagrams/`).

### ✨ 4. Customizable Platform Branding & First-Run Setup Wizard
* **Live Admin Branding (`/settings → Branding`):** Customize the wordmark (`boards_`), attribution suffix (`by anace.dev`), and tagline across headers, page titles, login/register screens, and footers with a live preview.
* **4-Step First-Run Setup (`/setup`):** Guided initialization for Administrator & Initial Workspace, SMTP Email Server (with live test), Notification Center rules, and optional GitHub/Google OAuth.

### 🏢 5. Multi-Tenant Workspaces, Folders & RBAC
* **Hierarchical Organization:** Isolated workspaces (`/workspace-slug`), nested folders, breadcrumbs, and instant board creation/import.
* **Role-Based Access Control:**
| Role | View Boards | Edit Boards | Create Folders / Boards | Delete Folders / Boards | Workspace Admin |
|:---|:---:|:---:|:---:|:---:|:---:|
| **OWNER** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **ADMIN** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **EDITOR** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **VIEWER** | ✅ | ❌ | ❌ | ❌ | ❌ |
* **Public Sharing & Direct Invites:** 1-click public links (read-only or collaborative) and email invitations.

### ⚡ 6. Canvas Engine, Animated Flows, Database ERD & Global Libraries
* **Debounced Auto-Save (1,600ms):** Persists sanitized Excalidraw JSONB scenes directly to PostgreSQL with PNG, SVG, and `.excalidraw` export.
* **Native Animated Flow Arrows:** 60fps SVG dash-offset animation overlay integrated directly into Excalidraw's Arrow sidebar with Forward/Reverse direction and speed controls (`0.5x`, `1.0x`, `2.0x`).
* **Native Database ERD Modeler:** Visual table builder (`PK`/`FK`, SQL types), SQL DDL & Prisma schema parser, and 1-click architecture templates.
* **Global Icon Libraries:** Preload curated Cloud/Software icon packs or upload community `.excalidrawlib` files globally across all boards.

---

## 🚀 Quick Start with Docker

Deploy `boards_ by anace.dev` in under a minute using Docker Compose:

```bash
# 1. Clone the repository
git clone https://github.com/anace-dev/boards.git
cd boards

# 2. Create your environment file
cp .env.example .env

# 3. Build and launch (PostgreSQL 16 + boards_ Web App)
docker compose up -d --build
```

Open [http://localhost:3001](http://localhost:3001) in your browser — on first run you will be guided through the **First-Run Setup Wizard (`/setup`)** to create your administrator account, initial workspace, optional SMTP server, and optional GitHub/Google OAuth providers.

*(Database schema synchronization runs automatically on container startup via `docker/entrypoint.sh`.)*

---

## 🛠️ Local Development (Bare-Metal Node.js)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment and push Prisma schema to PostgreSQL
cp .env.example .env
npm run db:push

# (Optional) Seed sample test users, workspaces, folders & architecture boards
# Creates admin@anace.dev, editor@anace.dev, viewer@anace.dev (password: password123)
npm run db:seed

# 3. Start development server on port 3001
npm run dev -- -p 3001
```

---

## 🔐 Environment Variables

Configure your deployment in `.env` (note: SMTP, Notification Center, GitHub/Google OAuth, and Platform Branding can also be configured live in the Admin UI without editing `.env`):

| Variable | Description | Default | Production Note |
|---|---|---|---|
| `NEXTAUTH_URL` | Public base URL of your instance | `http://localhost:3001` | Set to your public HTTPS domain (e.g. `https://boards.anace.dev`) |
| `NEXTAUTH_SECRET` | 32+ character key for JWT encryption | `excalispace-secret` | **MUST** generate via `openssl rand -base64 32` |
| `APP_PORT` | Host port mapped to the web app | `3001` | Change if port 3001 is already in use |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@db:5432/excalispace?schema=public` | Uses `db` host inside Docker network |
| `POSTGRES_USER` | PostgreSQL superuser username | `postgres` | Change for production |
| `POSTGRES_PASSWORD` | PostgreSQL superuser password | `postgres` | Change for production |
| `POSTGRES_DB` | PostgreSQL database name | `excalispace` | Database name |
| `STORAGE_DRIVER` | Asset storage adapter (`local` or `s3`) | `local` | Set `s3` for MinIO or AWS S3 |
| `STORAGE_LOCAL_PATH` | Storage directory inside container | `/app/public/uploads` | Mounted to Docker volume |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` | Optional SMTP fallback | `""` / `587` | Can be configured directly in `/setup` or `/settings` |
| `GITHUB_ID` / `GITHUB_SECRET` | Optional GitHub OAuth fallback | `""` | Callback: `<NEXTAUTH_URL>/api/auth/callback/github` (also configurable in Admin UI) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google OAuth fallback | `""` | Callback: `<NEXTAUTH_URL>/api/auth/callback/google` (also configurable in Admin UI) |

---

## 🌐 Production Deployment Guide

### Reverse Proxy Configuration (Nginx)

```nginx
server {
    server_name boards.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Support large canvas image uploads
        client_max_body_size 50M;
    }

    listen 443 ssl http2;
    ssl_certificate /etc/letsencrypt/live/boards.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/boards.yourdomain.com/privkey.pem;
}
```

### Database Backup & Restore

```bash
# Backup PostgreSQL database
docker exec -t excalispace-db pg_dump -U postgres excalispace > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore database from backup
cat backup.sql | docker exec -i excalispace-db psql -U postgres -d excalispace
```

---

## 🏗️ Architecture & Project Structure

```text
├── .github/workflows/
│   └── docker-publish.yml              # Automated multi-arch Docker CI/CD
├── docker/
│   ├── Dockerfile                      # Multi-stage Alpine + Next.js standalone build
│   └── entrypoint.sh                   # DB wait & automatic Prisma schema push
├── docs/screenshots/                   # Visual showcase screenshots
├── public/
│   └── icon.svg                        # Warm Graphite boards_ SVG app icon
├── prisma/
│   ├── schema.prisma                   # Users, Workspaces, Folders, Boards, SystemSetting
│   └── seed.js                         # Reusable sample test dataset seeder
├── src/
│   ├── app/
│   │   ├── icon.svg                    # Next.js App Router favicon
│   │   ├── (auth)/                     # Warm Graphite Login & Register (with dynamic OAuth)
│   │   ├── (dashboard)/                # Full-width Workspaces & Folders
│   │   ├── api/                        # NextAuth (dynamic), GitHub repos/sync, Brand, Setup, System
│   │   ├── board/[boardId]/            # Excalidraw canvas workspace route
│   │   ├── settings/                   # Profile, Users, Workspaces, Libraries, SMTP, OAuth & Branding
│   │   └── setup/                      # 4-step First-Run Setup Wizard
│   ├── components/
│   │   ├── canvas/                     # ExcalidrawWrapper, Animated Flows, Database ERD, Share
│   │   ├── dashboard/                  # BoardCard, FolderTree, CreateBoardModal, WorkspaceGitHubModal
│   │   ├── layout/                     # DashboardAppShell (100% width, contextual sidebar)
│   │   ├── providers/                  # ThemeProvider (dynamic accent), BrandingProvider, SessionProvider
│   │   ├── settings/                   # OAuthSettingsPanel, BrandingSettingsPanel, EmailNotificationCenter
│   │   └── ui/                         # BrandLogo, CommandPalette (Ctrl+K), ThemeToggle
│   ├── lib/                            # auth, oauth-config, brand, accent-theme, github, email, ui
│   └── styles/
│       └── excalidraw-warm-graphite.css # Level 1 Warm Graphite CSS Variables & Overrides for Excalidraw
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
└── README.md
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE). Open-source, self-hosted, and designed for team freedom.

Built by **[anace.dev](https://anace.dev)** • [github.com/anace-dev/boards](https://github.com/anace-dev/boards)
