# Projano

A self-hosted **Project Management & Financial Transparency Dashboard** for freelancers and small agencies. Admins manage projects, milestones, payments, and documents. Clients get a read-only portal to track their project progress, financial history, and receive notifications — all without any payment processing.

> Payments are tracked manually. Clients can submit a "I have sent payment" notification with an optional transaction reference. The admin verifies externally and records it. Projano is a transparency and record-keeping tool, not a payment gateway.

---

## Tech Stack

| Layer | Technology |
|---|---|
| API | NestJS 10, Prisma 5, PostgreSQL 16 |
| Frontend | Next.js 15 (App Router), React 19, TanStack Query |
| Auth | JWT (admin: email + password, client: UUID access token) |
| Styling | Tailwind CSS, shadcn/ui-style components (CVA) |
| Proxy | Caddy 2 (auto-TLS in production, plain HTTP in dev) |
| PDF | Puppeteer-core + system Chromium |
| Container | Docker Compose (4 services: db, api, web, proxy) |

---

## Project Structure

```
projano/
├── apps/
│   ├── api/                  # NestJS backend
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   └── src/
│   │       ├── auth/         # JWT strategy, guards, decorators
│   │       ├── clients/      # Client CRUD + token generation
│   │       ├── projects/     # Project CRUD + summary stats
│   │       ├── milestones/   # Milestone management
│   │       ├── payments/     # Manual payment tracking + notifications
│   │       ├── time-entries/ # Time logging per milestone
│   │       ├── documents/    # File upload (local disk, S3-ready)
│   │       ├── reports/      # PDF generation via Puppeteer
│   │       ├── activity/     # Audit log (global module)
│   │       ├── notifications/# In-app notifications (global module)
│   │       └── health/       # GET /api/health
│   └── web/                  # Next.js frontend
│       └── src/
│           ├── app/
│           │   ├── (admin)/  # Admin portal (login, dashboard, clients, projects)
│           │   ├── (client)/ # Client portal (dashboard, projects, payments, notifications)
│           │   └── ...
│           ├── components/   # Reusable UI components
│           ├── lib/          # API client, utils
│           └── types/        # TypeScript interfaces
├── infra/
│   ├── caddy/Caddyfile       # Reverse proxy config
│   └── postgres/init.sql     # DB extensions (uuid-ossp, pgcrypto)
└── docker-compose.yml
```

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)
- `openssl` (pre-installed on macOS/Linux; on Windows use Git Bash)
- No Node.js required locally — everything runs inside containers

---

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repo-url> projano
cd projano
```

### 2. Create your `.env` file

Copy the example and fill in secrets:

```bash
cp .env.example .env
```

Generate secure random values for each secret:

```bash
# PostgreSQL password
openssl rand -base64 32

# JWT secret (min 32 chars — use a 64-char value)
openssl rand -base64 64

# Admin bootstrap secret (one-time, used to create first admin)
openssl rand -base64 32

# Client token salt
openssl rand -base64 32
```

Edit `.env` and replace every `CHANGE_ME_...` placeholder:

```env
POSTGRES_DB=projano
POSTGRES_USER=projano
POSTGRES_PASSWORD=<your-generated-password>

DATABASE_URL=postgresql://projano:<your-generated-password>@db:5432/projano?schema=public

JWT_SECRET=<your-64-char-secret>
JWT_EXPIRES_IN=7d

ADMIN_BOOTSTRAP_SECRET=<your-bootstrap-secret>
CLIENT_TOKEN_SALT=<your-salt>

NEXT_PUBLIC_API_URL=http://localhost/api
INTERNAL_API_URL=http://api:3001/api

DOMAIN=http://localhost
BUILD_TARGET=development
NODE_ENV=development
```

### 3. Build and start

```bash
docker compose up --build
```

This will:
1. Pull `postgres:16-alpine` and `caddy:2-alpine`
2. Build the NestJS API image (installs Chromium for PDF generation — takes ~5 min on first build)
3. Build the Next.js frontend image
4. Run `prisma migrate deploy` automatically before the API boots
5. Start all four services

> First build is slow because Chromium (~400 MB) is compiled into the API image. Subsequent builds are fast due to layer caching.

### 4. Create the first admin account

Once the stack is up, run this **once** to create your admin account:

```bash
curl -X POST http://localhost/api/auth/admin/bootstrap \
  -H "Content-Type: application/json" \
  -d '{
    "bootstrapSecret": "<your-ADMIN_BOOTSTRAP_SECRET>",
    "name": "Your Name",
    "email": "admin@example.com",
    "password": "YourPassword123!"
  }'
```

You should receive `{"id":"...","email":"admin@example.com"}`.

After this succeeds, remove `ADMIN_BOOTSTRAP_SECRET` from your `.env` (or set it to an empty string) to prevent anyone else from creating an admin account.

### 5. Open the app

| URL | Description |
|---|---|
| `http://localhost` | Admin login → `http://localhost/admin/login` |
| `http://localhost/login` | Client login (enter registered name) |
| `http://localhost/api/health` | Health check |

---

## Usage

### Admin workflow

1. **Log in** at `/admin/login` with the email and password you bootstrapped
2. **Create a client** at `/admin/clients/new` — share the client portal URL and their **exact name** (they sign in with name only).
3. **Create a project** and assign it to a client (client only sees projects linked to their account)
4. **Add milestones and time entries** to the project
5. **Add payment records** (manually, with amount, due date, and status)
6. **Upload documents** (contracts, invoices, design assets, etc.)
7. **Generate a PDF report** from the project detail page

### Sharing the client portal

After creating a client, share:

1. **Login URL** — `http://localhost/login` locally, or `https://yourdomain.com/login` in production
2. **Their name** — exactly as entered in **Full Name** (case-insensitive match)

The client types their name on the login page and lands on `/dashboard`.

### Client workflow

1. **Log in** at `/login` by entering your name as registered by the admin
2. **View projects** — see budget, progress, and milestones (read-only)
3. **View payments** — full financial history with statuses
4. **Submit payment notification** — click "I've Paid" on a pending payment with an optional message and transaction reference. The admin gets notified.
5. **View notifications** — stay informed about project updates

---

## API Overview

All endpoints are prefixed with `/api`.

### Public endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health + DB check |
| POST | `/api/auth/admin/login` | Admin login → JWT |
| POST | `/api/auth/client/login` | Client login with name → JWT |
| POST | `/api/auth/admin/bootstrap` | Create first admin (one-time) |

### Admin endpoints (`Authorization: Bearer <admin-jwt>`)

| Resource | Base path |
|---|---|
| Clients | `/api/admin/clients` |
| Projects | `/api/admin/projects` |
| Milestones | `/api/admin/projects/:id/milestones` |
| Payments | `/api/admin/projects/:id/payments` |
| Time entries | `/api/admin/projects/:id/time-entries` |
| Documents | `/api/admin/projects/:id/documents` |
| PDF report | `/api/admin/reports/project/:id/pdf` |
| Notifications | `/api/admin/notifications` |

### Client endpoints (`Authorization: Bearer <client-jwt>`)

| Resource | Base path |
|---|---|
| Projects | `/api/client/projects` |
| Milestones | `/api/client/projects/:id/milestones` |
| Payments | `/api/client/projects/:id/payments` |
| Payment notification | `POST /api/client/projects/:pid/payments/:id/notify` |
| Documents | `/api/client/projects/:id/documents` |
| Notifications | `/api/client/notifications` |

---

## Development

### Hot reload

In development mode (`BUILD_TARGET=development`), source files are bind-mounted into the containers. Any change to `apps/api/src/` or `apps/web/src/` is picked up automatically without restarting containers:

- **API**: NestJS watch mode (`nest start --watch`)
- **Web**: Next.js dev server (fast refresh)

### Running type checks locally

```bash
# API
cd apps/api && npx tsc --noEmit

# Web
cd apps/web && npx tsc --noEmit
```

### Useful Docker commands

```bash
# View logs for a specific service
docker compose logs -f api
docker compose logs -f web

# Restart a single service
docker compose restart api

# Stop everything
docker compose down

# Stop and delete all data (volumes)
docker compose down -v

# Open a shell inside the API container
docker exec -it projano_api sh

# Run a Prisma migration after schema changes
docker exec projano_api npx prisma migrate dev --name your_migration_name
```

---

## Production Deployment

### 1. Update `.env` for production

```env
BUILD_TARGET=production
NODE_ENV=production

# Your actual domain — Caddy provisions Let's Encrypt automatically
DOMAIN=app.yourdomain.com
NEXT_PUBLIC_API_URL=https://app.yourdomain.com/api
```

Make sure ports 80 and 443 are open on your VPS. Caddy handles TLS automatically on first request.

### 2. Build and deploy

```bash
docker compose up --build -d
```

The production build uses the `production` stage in the Dockerfiles — optimised, no source mounts, non-root user.

---

## Data & Security Notes

- **Passwords** are hashed with bcrypt (cost factor 10)
- **Client access tokens** are UUID v4 (122 bits entropy), stored as SHA-256 hashes — shown to the admin once on creation, never stored in plaintext
- **JWT** expires in 7 days by default (`JWT_EXPIRES_IN`)
- **Uploaded files** are stored in a named Docker volume (`uploads`). For production, consider mounting a persistent disk or switching to S3-compatible storage (the storage layer uses a `IStorageProvider` interface ready for swapping)
- **Database** port is not exposed to the host — only reachable within the Docker bridge network
- **No payment processing** — Projano never handles money. All payment records are manually entered by the admin.
