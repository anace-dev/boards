<div align="center">

<p align="center">
  <a href="https://github.com/anace-dev/boards">
    <img src="public/icon.svg" alt="boards_ by anace.dev" width="88" height="88" />
  </a>
</p>

# `boards_` by anace.dev

**Self-Hosted Engineering Canvas Workspace, Database ERD Modeler & Real-Time Flow Diagrams powered by Excalidraw.**

[![Docker Hub](https://img.shields.io/badge/Docker%20Hub-anacedev%2Fboards-2496ED?logo=docker&logoColor=white)](https://hub.docker.com/r/anacedev/boards)
[![GitHub Repo](https://img.shields.io/badge/GitHub-anace--dev%2Fboards-141312?logo=github&logoColor=white)](https://github.com/anace-dev/boards)
[![License: MIT](https://img.shields.io/badge/License-MIT-C2410C.svg)](https://opensource.org/licenses/MIT)
[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![Excalidraw](https://img.shields.io/badge/@excalidraw-0.18.1-C2410C?logo=excalidraw&logoColor=white)](https://excalidraw.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.21-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[Features](#-features) • [Preview](#-preview) • [Quick Start](#-quick-start-with-docker) • [Environment Variables](#-environment-variables) • [Deployment](#-production-deployment-guide)

</div>

---

## ✨ Why `boards_`?

`boards_` wraps **Excalidraw (`@excalidraw/excalidraw`)** in a fast, self-hosted engineering workspace built with PostgreSQL, Prisma, and Next.js 14 — designed with the **Warm Graphite** utilitarian/editorial interface so your diagrams, architecture docs, database ERDs, and GitHub repositories live together under one clean roof.

| Area | What you get out of the box |
|---|---|
| **Canvas Engine** | Full Excalidraw 0.18 editor restyled in Warm Graphite, debounced PostgreSQL auto-save (1.6s), PNG/SVG/JSON export |
| **Engineering Diagrams** | 60fps Animated Flow Arrows, Native Database ERD Modeler (Visual + SQL DDL / Prisma importer), Global `.excalidrawlib` icon packs |
| **Organization & Access** | Multi-tenant Workspaces, nested Folders, `Ctrl/Cmd + K` Command Palette, 4-tier RBAC (`OWNER`, `ADMIN`, `EDITOR`, `VIEWER`), public share links |
| **Auth & GitHub Sync** | Dynamic **GitHub & Google OAuth** configured live in `/setup` or Admin Settings (zero restarts), plus **token-less Workspace ↔ GitHub repo sync** |
| **Customization** | Zero-FOUC Light/Dark mode, 6 dynamic **Profile Accent Theme Colors** (synced into Excalidraw), and live **Admin Platform Branding** |
| **Operations** | 4-step First-Run Setup Wizard (`/setup`), built-in SMTP & Notification Center, storage & workspace governance, 1-command Docker Compose deploy |

---

## 📸 Preview

<div align="center">

### Full-Width Workspace, Folders & Boards
![Workspaces & Dashboard](docs/screenshots/dashboard.png)

### Warm Graphite Excalidraw Engine & Animated Architecture Flows
![Canvas Board](docs/screenshots/canvas-board.png)

### Dynamic Profile Accent Theme Color & Live Admin Branding
<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/settings-profile.png" alt="Profile Accent Theme Color" /></td>
    <td width="50%"><img src="docs/screenshots/settings-branding.png" alt="Platform Branding Settings" /></td>
  </tr>
</table>

</div>

---

## 🌟 Features

### 🎨 Warm Graphite UI & Custom Excalidraw Theme
* **Utilitarian / Editorial Design System:** Warm graphite neutrals (`#F4F3EF` / `#FFFFFF` light, `#141312` / `#1C1B19` dark), `1px` hairline borders over heavy shadows, compact radii (`2px`–`4px`), and `IBM Plex Sans` + `IBM Plex Mono` typography.
* **Custom Excalidraw CSS Layer:** Restyles Excalidraw's toolbars, property panels, sliders, modals, and zoom/undo controls while preserving 100% of native shortcuts and accessibility.
* **Zero-FOUC Theme & Dynamic Accent:** Synchronous `<head>` script prevents theme or accent flashes on reload. Users choose from 6 calibrated palettes (`Burnt Orange`, `Warm Amber`, `Forest Green`, `Graphite`, `Crimson`, `Copper`) in `/settings` — updating both the platform UI and Excalidraw's active tools/sliders in real time.
* **Full-Width Workspace & Command Palette:** Edge-to-edge responsive layout (up to 5 board columns on wide screens) and instant `Ctrl/Cmd + K` navigation across boards, folders, workspaces, and actions.

### 🔐 Dynamic GitHub & Google OAuth (Zero-Restart SSO)
* **Admin & Setup Configuration:** Enable and configure **GitHub OAuth** and **Google OAuth** Client ID / Client Secret during First-Run Setup (`/setup`) or anytime under **Admin Settings → OAuth & SSO** (with `.env` fallback).
* **Instant Activation:** NextAuth loads active OAuth providers dynamically from PostgreSQL on each request — no container restart needed.
* **Smart Account Linking:** Existing users can link their GitHub account without losing workspaces; first-time OAuth users are automatically provisioned with a personal workspace.
* **Adaptive Login Page:** *Continue with GitHub* and *Continue with Google* buttons appear on `/login` only when enabled by an administrator.

### 🐙 Token-less Workspace ↔ GitHub Repository Sync
* **OAuth-Powered Repository Picker:** Workspace owners/admins connect their GitHub account via OAuth and pick any public or private repository from a searchable dropdown (with automatic default branch detection) — **no Personal Access Token (PAT) required**.
* **Automatic Feature Gating:** When GitHub OAuth is disabled in Admin Settings, workspace GitHub sync and canvas push buttons are cleanly disabled across the UI and APIs.
* **1-Click Canvas Push & Batch Sync:** Commit individual boards directly from the canvas header or push/pull all workspace boards as native `.excalidraw` files to your target branch and directory (`diagrams/`).

### 🔄 Native Animated Flow Arrows
* **Integrated in Excalidraw's Arrow Sidebar:** Toggle flow animation directly alongside native Arrow Type controls.
* **Configurable Motion:** Choose *Forward* or *Reverse* direction and speed (`0.5x`, `1.0x`, `2.0x`).
* **60fps Transparent Overlay:** Hardware-accelerated SVG dash-offset animation that never interferes with dragging, selection, or context menus.

### 🗄️ Native Database ERD Modeler
* **Visual Table Builder:** Create tables, fields, SQL data types (`UUID`, `VARCHAR`, `TIMESTAMP`, etc.), and `PK` / `FK` flags.
* **SQL DDL & Prisma Parser:** Paste `CREATE TABLE` statements or Prisma schema models to generate native Excalidraw entity diagrams instantly.
* **Starter Templates:** One-click insertion of pre-built schemas (*SaaS RBAC*, *E-Commerce & Orders*, *Auth & Sessions*).

### 📦 Global Icon Libraries, Import & Multi-Format Export
* **Global `.excalidrawlib` Libraries:** Preload curated Cloud & Software icon packs or upload community libraries in **Admin Settings → Boards & Libraries** so they appear automatically in every board's Library drawer.
* **Board Import & Scene Restoration:** Drag-and-drop `.excalidraw` or `.json` files in the dashboard or replace an open canvas scene directly.
* **Export Anywhere:** Download any board as high-resolution **PNG**, vector **SVG**, or native **`.excalidraw`**.

### 🏢 Multi-Tenant Workspaces, RBAC & Public Sharing
* **Hierarchical Structure:** Isolated workspaces (`/workspace-slug`), nested folders, breadcrumbs, and instant board creation/moving.
* **Role-Based Access Control:**

| Role | View Boards | Edit Boards | Create Folders / Boards | Delete Folders / Boards | Workspace Admin |
|:---|:---:|:---:|:---:|:---:|:---:|
| **OWNER** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **ADMIN** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **EDITOR** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **VIEWER** | ✅ | ❌ | ❌ | ❌ | ❌ |

* **Public Links & Invites:** Share read-only or collaborative public links with 1 click, or invite specific members by email.

### ✨ Live Admin Branding, First-Run Setup & SMTP Notifications
* **Customizable Branding (`/settings → Branding`):** Edit the platform wordmark (`boards_`), attribution suffix (`by anace.dev`), and tagline with a live header preview.
* **4-Step First-Run Setup (`/setup`):** Guided initialization for Administrator & Workspace, SMTP Email Server (with live test), Notification Center rules, and optional GitHub/Google OAuth.
* **Transactional Email & Governance:** Built-in SMTP dispatcher (Gmail, Outlook, Amazon SES, custom SMTP), notification logs, user management, workspace analytics, and storage monitoring.

---

## 🚀 Quick Start with Docker

### Option A: Docker Compose with Pre-Built Image (`anacedev/boards:latest` + `postgres:16-alpine`)

Create a `docker-compose.yml` file with the slim app image and official PostgreSQL 16:

```yaml
services:
  app:
    container_name: boards-app
    image: anacedev/boards:latest
    restart: unless-stopped
    ports:
      - "3001:3000"
    environment:
      DATABASE_URL: postgresql://postgres:postgres@db:5432/boards?schema=public
      NEXTAUTH_URL: http://localhost:3001
      NEXTAUTH_SECRET: change-me-to-a-32-char-random-secret
      STORAGE_DRIVER: local
      STORAGE_LOCAL_PATH: /app/public/uploads
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - boards_uploads:/app/public/uploads

  db:
    container_name: boards-db
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: boards
    volumes:
      - boards_pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d boards"]
      interval: 5s
      timeout: 5s
      retries: 10

volumes:
  boards_pgdata:
  boards_uploads:
```

Launch the stack:

```bash
docker compose up -d
```

> **Tip:** Add `AUTO_SEED: "true"` to the `app` environment to pre-populate sample workspaces, folders, and boards (`admin@anace.dev` / `password123`).

### Option B: Build from Source

```bash
# 1. Clone the repository
git clone https://github.com/anace-dev/boards.git
cd boards

# 2. Create your environment file
cp .env.example .env

# 3. Build and launch (PostgreSQL 16 + boards_ Web App)
docker compose up -d --build
```

Open [http://localhost:3001](http://localhost:3001) in your browser — on first run you will be guided through the **First-Run Setup Wizard (`/setup`)**.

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

Configure your deployment in `.env` *(SMTP, Notification Center, GitHub/Google OAuth, and Platform Branding can also be managed live in the Admin UI)*:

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
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` | Optional SMTP fallback | `""` / `587` | Also configurable in `/setup` or `/settings` |
| `GITHUB_ID` / `GITHUB_SECRET` | Optional GitHub OAuth fallback | `""` | Callback: `<NEXTAUTH_URL>/api/auth/callback/github` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google OAuth fallback | `""` | Callback: `<NEXTAUTH_URL>/api/auth/callback/google` |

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

## 🏗️ Project Structure

```text
├── .github/workflows/
│   └── docker-publish.yml              # Automated multi-arch Docker CI/CD
├── docker/
│   ├── Dockerfile                      # Multi-stage Alpine + Next.js standalone build
│   └── entrypoint.sh                   # DB wait & automatic Prisma schema push
├── docs/screenshots/                   # Showcase screenshots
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
│       └── excalidraw-warm-graphite.css # Warm Graphite CSS Variables & Overrides for Excalidraw
├── docker-compose.yml
├── docker-compose.prod.yml
├── .env.example
└── README.md
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE). Open-source, self-hosted, and designed for team freedom.

Built by **[anace.dev](https://anace.dev)** • [github.com/anace-dev/boards](https://github.com/anace-dev/boards)
