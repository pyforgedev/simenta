# AGENTS.md - SIMENTA Task Management

## Project Overview
- **Stack**: Node.js + Express.js + EJS + Sequelize + MySQL
- **Purpose**: Task management application with auth, CRUD, and admin features
- **Deploy**: Vercel (`vercel.json` configured)

## Critical Commands

```bash
# Development (auto-reload)
npm run start:dev

# Production (requires env vars set)
npm start

# Install dependencies
npm install
```

## Environment Variables

Required for `npm start`:
- `MYSQL_DATABASE_NAME`
- `MYSQL_DATABASE_USERNAME`
- `MYSQL_DATABASE_PASSWORD`

Set via `package.json` scripts or `nodemon.json` (gitignored).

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
2. **Environment vars**: `npm start` requires them inline; use `npm run start:dev` with `nodemon.json` for local dev
3. **Admin URLs**: Use `/admin/edit/:id` (with leading slash), not `admin/edit/:id` - see `documentation.txt`
4. **Sequelize sync**: `sequelize.sync()` runs on startup - don't use `force: true` in production
