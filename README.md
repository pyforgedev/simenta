<div align="center">

# SIMENTA

**Sistem Informasi Manajemen Tugas Kuliah**

A task management application for college students, built with Node.js, Express.js, and Sequelize.

[![Node.js](https://img.shields.io/badge/Node.js-24.x-3c873a?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![Sequelize](https://img.shields.io/badge/Sequelize-6.x-52B0FC?style=flat-square&logo=sequelize&logoColor=white)](https://sequelize.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[Features](#features) &bull; [Getting Started](#getting-started) &bull; [Testing](#testing) &bull; [Architecture](#architecture) &bull; [Documentation](#documentation)

</div>

---

## Overview

SIMENTA is a task management application designed for college students to organize and track their assignments efficiently. It provides authentication, authorization, and CRUD operations with a clean EJS-based UI.

> [!NOTE]
> This is an open-source project intended for local development and learning purposes.

## Features

- **Authentication** — Secure signup/login with bcrypt password hashing and session management
- **Task CRUD** — Create, read, update, and delete tasks with deadlines and status tracking
- **Authorization** — Users can only access their own tasks (IDOR protection)
- **Input Validation** — Server-side validation using express-validator
- **Security** — Helmet headers, CSRF protection, rate limiting, SSRF protection
- **Session Management** — Persistent sessions stored in MySQL via connect-session-sequelize

## Getting Started

### Prerequisites

- [Docker](https://www.docker.com/products/docker-desktop/) & Docker Compose
- [Git](https://git-scm.com/downloads)

### Quick Start

1. **Clone the repository**

   ```bash
   git clone https://github.com/pyforgedev/simenta.git
   cd simenta
   ```

2. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set a strong `SESSION_SECRET`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

3. **Start the application**

   ```bash
   # Development mode (with auto-reload)
   docker compose -f docker-compose.yml -f docker-compose.dev.yml up
   ```

4. **Open in browser**

   ```
   http://localhost:3000
   ```

> [!TIP]
> For production mode (without auto-reload), use `docker compose up -d` instead.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MYSQL_DATABASE_NAME` | Yes | MySQL database name |
| `MYSQL_DATABASE_USERNAME` | Yes | MySQL username |
| `MYSQL_DATABASE_PASSWORD` | Yes | MySQL password |
| `MYSQL_DATABASE_HOST` | Yes | `db` in container, `127.0.0.1` for host |
| `SESSION_SECRET` | Yes | Secret for signing session cookies |
| `NODE_ENV` | No | `development` or `production` |
| `PORT` | No | Server port (default: `3000`) |

## Testing

### Run Tests

```bash
# Inside Docker container
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec app npm test

# With coverage
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec app npm run test:coverage
```

### Test Structure

```
__tests__/
├── setup.js                    # Mock DB (SQLite), Express app factory
├── unit/
│   └── taskTime.test.js        # Deadline calculation, time left, late detection
└── integration/
    ├── auth.test.js            # Signup, login, logout, validation
    └── task.test.js            # CRUD, authorization, validation
```

### Test Summary

| Suite | Tests | What's Covered |
|-------|-------|----------------|
| Unit (taskTime) | 9 | Deadline parsing, time remaining, late detection, edge cases |
| Integration (auth) | 10 | Registration, login, logout, duplicate email, invalid credentials |
| Integration (task) | 7 | Create, delete, auth guard, missing fields validation |
| **Total** | **26** | |

### Smoke Test

Quick verification script:

```bash
bash docs/test/test-smoke.sh
```

Tests: syntax validation, environment config, Docker services, HTTP response, security headers, database connection.

## Architecture

```
app.js              Express server entry, middleware, routes, DB sync
├── controllers/    Route handlers (admin, auth, page, error)
├── models/         Sequelize models (User, Task)
├── routes/         Express routers (admin, auth)
├── middlewares/     Custom middleware (is-auth)
├── utils/          Helpers (database.js = Sequelize connection, taskTime.js)
├── views/          EJS templates (layouts, partials, pages)
└── public/         Static assets (CSS, JS, images)
```

### Key Conventions

- **Templates**: EJS with layouts (`views/layouts/`) and partials (`views/partials/`)
- **Session**: Stored in MySQL via `connect-session-sequelize`
- **Auth**: `req.session.user` set in authController, `req.user` populated in app.js middleware
- **User access**: Use `req.user` in controllers (already set by middleware)
- **Association**: `User.hasMany(Task)` / `Task.belongsTo(User)` creates `userId` foreign key

### Services

| Service | Image | Port | Description |
|---------|-------|------|-------------|
| `app` | `simenta-app` | `3000` | Node.js application (non-root user) |
| `db` | `mysql:8.0` | `3307:3306` | MySQL database with healthcheck |

## Docker Commands

### Development

```bash
# Build
docker compose -f docker-compose.yml -f docker-compose.dev.yml build

# Start (foreground)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up

# Start (background)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# Logs
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f app

# Install packages
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec app npm install <pkg>

# Shell access
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec app sh

# Stop
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
```

### Production

```bash
# Build & start
docker compose build
docker compose up -d

# Logs
docker compose logs -f

# Stop
docker compose down
```

## Security

- **CSRF Protection** — csurf middleware on all state-changing routes
- **Security Headers** — Helmet.js with default policies
- **Rate Limiting** — 5 requests per 15 minutes on login endpoint
- **Password Hashing** — bcrypt with 12 salt rounds
- **Session Security** — httpOnly, sameSite: strict, secure in production
- **Input Validation** — express-validator on all form submissions
- **SSRF Protection** — Blocks private IPs in profile photo URL

## Known Issues

- `server.key` and `server.cert` are gitignored — generate before running HTTPS locally
- Admin URLs use leading slash: `/admin/edit/:id` (not `admin/edit/:id`)
- `sequelize.sync()` runs on startup — don't use `force: true` in production

## Documentation

| Document | Description |
|----------|-------------|
| [AGENTS.md](./AGENTS.md) | Project architecture, conventions, and development guide |
| [.env.example](./.env.example) | Environment variable template |
| [docs/audit/](./docs/audit/) | Security and code audit reports |
| [docs/test/](./docs/test/) | Test scripts (smoke test) |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

> [!IMPORTANT]
> Run `npm test` before committing to ensure all tests pass.

## License

[MIT](LICENSE)
