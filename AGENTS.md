# AGENTS.md - SIMENTA Task Management

## Project Overview
- **Stack**: Node.js + Express.js + EJS + Sequelize + MySQL
- **Purpose**: Task management application with auth, CRUD, and admin features
- **Deploy**: Vercel (`vercel.json` configured)

## Docker Setup

### Development Mode (Auto-reload)

Use this for development. Code changes sync automatically and nodemon restarts the app.

```bash
# Build development image (first time or after Dockerfile.dev changes)
docker compose -f docker-compose.yml -f docker-compose.dev.yml build

# Start development mode
docker compose -f docker-compose.yml -f docker-compose.dev.yml up

# Or run in background
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# View logs
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f app

# Stop
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
```

Features:
- ✅ **Auto-reload**: Changes to `.js`, `.ejs`, `.json` restart app automatically
- ✅ **Volume mount**: Code syncs between host ↔ container in real-time
- ✅ **All dependencies**: Includes devDependencies (nodemon, etc.)
- ✅ **Hot development**: No manual rebuild/restart needed

### Production Mode (Stable)

Use this for production deployment or testing production build.

```bash
# Build production image
docker compose build

# Start production mode
docker compose up -d

# View logs
docker compose logs -f

# Stop
docker compose down
```

Features:
- ✅ **Optimized**: Code baked into image, smaller size
- ✅ **Stable**: No auto-reload, predictable behavior
- ✅ **Production deps only**: Excludes devDependencies

### Install packages

All `npm` commands must run **inside** the app container:

```bash
# Development mode
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec app npm install <pkg>

# Production mode
docker compose exec app npm install <pkg>

# After package changes, rebuild
docker compose -f docker-compose.yml -f docker-compose.dev.yml build  # dev
docker compose build  # prod
```

### Shell access

```bash
# Development mode
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec app sh

# Production mode
docker compose exec app sh
```

Services:
- **app** → `simenta-app` image, port `3000`, non-root `node` user
- **db**  → `mysql:8.0`, port `3307:3306`, volume `db_data`, healthcheck

Both services use `restart: "no"` — containers do **not** auto-start on WSL boot.

## Quick Start

**Development (with auto-reload):**
```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

**Production (stable):**
```bash
docker compose up -d
```

**Access:** http://localhost:3000

## Environment Variables

Read from `.env` file in docker-compose (not inline).

Required env vars:
- `MYSQL_DATABASE_NAME`
- `MYSQL_DATABASE_USERNAME`
- `MYSQL_DATABASE_PASSWORD`
- `MYSQL_DATABASE_HOST` (set to `db` in container, `127.0.0.1` for host tools)

## Architecture

```
app.js              → Express server entry, middleware, routes, DB sync
├── controllers/    → Route handlers (adminController, authController, pageController, errorController)
├── models/         → Sequelize models (User, Task, Session)
├── routes/         → Express routers (admin, auth)
├── middlewares/     → Custom middleware (is-auth)
├── utils/          → Helpers (database.js = Sequelize connection)
├── views/          → EJS templates (layouts, partials, pages)
└── public/         → Static assets (CSS, JS, images, slide/)
```

## Key Conventions

- **Templates**: EJS with layouts (`views/layouts/`) and partials (`views/partials/`)
- **Session**: Stored in MySQL via `connect-session-sequelize`
- **Auth**: `req.session.user` set in `authController`, `req.user` populated in `app.js` middleware
- **User access**: Use `req.user` in controllers (already set by middleware), don't query User separately
- **Association**: `User.hasMany(Task)` / `Task.belongsTo(User)` creates `userId` foreign key

### UI Notifications (Toastify)

All user-facing notifications MUST use **Toastify** floating toasts. Do NOT use inline Bootstrap
`.alert` blocks — they push layout and hurt UX.

- **Server-side (primary path)**: set a flash message in controller via `req.flash(type, msg)`,
  where `type` ∈ `success` | `error` | `info`. Validation errors from `express-validator` are
  auto-rendered as `warning` toasts (passed as `errors` to the template).
- **Rendering**: `views/partials/toast.ejs` is already included in all 3 layouts
  (`auth-layout`, `admin-layout`, `main-layout`). It reads `messages` + `errors` from
  `res.locals` and shows toasts automatically. No extra wiring needed per page.
- **Client-side**: call the global `showToast(text, type)` from `public/js/toast.js`
  (e.g. after AJAX). `type` ∈ `success` | `error` | `info` | `warning`.
- **Styling**: colors come from design-system tokens in `public/css/toast.css`
  (overrides base `public/css/pages/toastify.css`). Match the 4 types, don't invent new colors.
- **Library**: `toastify-js` is self-hosted at `public/js/toastify.min.js` (no CDN dependency).
  It loads only when a notification exists (conditional in `partials/toast.ejs`). Do not add it to
  layout `<head>` unconditionally.
- **Do NOT** use `window.alert()`, Bootstrap alerts, or SweetAlert for routine notifications.

## Common Pitfalls

1. **HTTPS**: `server.key` and `server.cert` are gitignored - generate before running HTTPS locally
2. **Admin URLs**: Use `/admin/edit/:id` (with leading slash), not `admin/edit/:id` - see `documentation.txt`
3. **Sequelize sync**: `sequelize.sync()` runs on startup - don't use `force: true` in production
4. **Package install**: Always use `docker compose exec app npm install <pkg>` — jangan di host
5. **Notifications**: Never add inline Bootstrap `.alert` blocks in EJS — use Toastify toasts
   (see "UI Notifications" convention above). Flash messages auto-render via `partials/toast.ejs`.

## Testing

### Unit & Integration Tests

Framework: **Jest** + **Supertest**

```bash
# Run all tests
npm test

# Run unit tests only
npm run test:unit

# Run integration tests only
npm run test:integration

# Run with coverage report
npm run test:coverage
```

**Test structure:**
```
__tests__/
├── setup.js                    # Mock DB (SQLite), Express app factory
├── unit/
│   └── taskTime.test.js        # 9 tests: deadline calculation, time left, late detection
└── integration/
    ├── auth.test.js            # 10 tests: signup, login, logout, validation
    └── task.test.js            # 7 tests: CRUD, authorization, validation
```

**What's tested:**
- **Unit**: `utils/taskTime.js` — deadline parsing, time remaining, late calculation, edge cases
- **Integration Auth**: signup (valid/invalid/duplicate), login (valid/invalid), logout
- **Integration Task**: create, delete, auth guard (can't access other user's tasks), validation

**How it works:**
- Tests use SQLite in-memory (no MySQL needed)
- `__tests__/setup.js` mocks `utils/database`, `models/User`, `models/Task`
- Mock EJS engine returns JSON instead of HTML
- Supertest agent maintains session across requests

**When to run:**
- After modifying controllers, routes, or utils
- Before committing changes
- As part of CI/CD pipeline

### Smoke Test

Quick verification to ensure basic functionality after applying fixes:

```bash
bash docs/test/test-smoke.sh
```

**What it tests:**
1. JavaScript syntax validation (node -c)
2. Environment configuration (.env exists, SESSION_SECRET set)
3. Docker services running
4. HTTP response on port 3000
5. Security headers (Helmet)
6. Database connection

**When to run:**
- After applying code fixes
- After modifying critical files (app.js, controllers, routes)
- Before committing changes
- As part of CI/CD pipeline
