# `boards_` by anace.dev

**Self-hosted engineering canvas workspace, Database ERD modeler & real-time flow diagrams powered by Excalidraw.**

- **GitHub:** https://github.com/anace-dev/boards
- **License:** MIT

---

## Highlights

- **Warm Graphite UI & Excalidraw Theme:** Utilitarian/editorial design system with zero-FOUC Light/Dark mode, `1px` hairline borders, `IBM Plex` typography, and 6 dynamic profile accent colors synced into Excalidraw.
- **Dynamic GitHub & Google OAuth (SSO):** Configure OAuth credentials directly in the First-Run Setup Wizard (`/setup`) or Admin Settings (`/settings → OAuth & SSO`) with zero container restarts.
- **Token-less Workspace ↔ GitHub Sync:** Link workspaces to GitHub repositories via OAuth with a searchable repo picker — no Personal Access Token required.
- **Engineering Diagram Tools:** 60fps Animated Flow Arrows, Native Database ERD Modeler (Visual + SQL DDL / Prisma importer), and Global `.excalidrawlib` icon libraries.
- **Multi-Tenant & Customizable:** Workspaces, nested folders, `Ctrl/Cmd + K` command palette, 4-tier RBAC, public sharing, SMTP notifications, and live Admin Branding.

---

## Quick Start with Docker Compose

Create a `docker-compose.yml` file combining the slim `anacedev/boards:latest` app image (~90 MB compressed) with the official `postgres:16-alpine` database:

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

Start the stack:

```bash
docker compose up -d
```

Open `http://localhost:3001` in your browser to complete the **First-Run Setup Wizard (`/setup`)**. Database tables are created automatically on startup.

> **Optional Demo Data:** Add `AUTO_SEED: "true"` to the `app` environment to seed sample workspaces, folders, and boards (`admin@anace.dev` / `password123`).

---

## Key Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | *(required)* |
| `NEXTAUTH_URL` | Public URL of your instance | `http://localhost:3001` |
| `NEXTAUTH_SECRET` | 32+ char secret for JWT encryption (`openssl rand -base64 32`) | *(required)* |
| `STORAGE_DRIVER` | `local` or `s3` | `local` |
| `STORAGE_LOCAL_PATH` | Upload directory inside container | `/app/public/uploads` |
| `AUTO_SEED` | Set `"true"` to seed sample test data | `false` |

SMTP, GitHub OAuth, Google OAuth, and Platform Branding can be configured live in **Admin Settings (`/settings`)** without restarting the container.
