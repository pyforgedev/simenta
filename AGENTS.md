# AGENTS.md - SIMENTA Task Management

## Project Overview
- **Stack**: Node.js + Express.js + EJS + Sequelize + MySQL
- **Purpose**: Task management application with auth, CRUD, and admin features
- **Deploy**: Vercel (`vercel.json` configured)

## Docker Setup

### Running the app
All `npm` commands must run **inside** the app container, never on host.

```bash
# Install / update dependencies
docker compose exec app npm install <pkg>

# Rebuild after Dockerfile / package changes
docker compose build
docker compose up -d

# View logs
docker compose logs -f

# Shell into container
docker compose exec app sh
```

Services:
- **app** → `simenta-app` image, port `3000`, non-root `node` user
- **db**  → `mysql:8.0`, port `3307:3306`, volume `db_data`, healthcheck

Both services use `restart: "no"` — containers do **not** auto-start on WSL boot.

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

## Common Pitfalls

1. **HTTPS**: `server.key` and `server.cert` are gitignored - generate before running HTTPS locally
2. **Admin URLs**: Use `/admin/edit/:id` (with leading slash), not `admin/edit/:id` - see `documentation.txt`
3. **Sequelize sync**: `sequelize.sync()` runs on startup - don't use `force: true` in production
4. **Package install**: Always use `docker compose exec app npm install <pkg>` — jangan di host
