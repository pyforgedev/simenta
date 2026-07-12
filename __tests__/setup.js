process.env.NODE_ENV = 'test';
process.env.SESSION_SECRET = 'test-session-secret-12345678901234567890';
process.env.MYSQL_DATABASE_NAME = 'test_db';
process.env.MYSQL_DATABASE_USERNAME = 'test_user';
process.env.MYSQL_DATABASE_PASSWORD = 'test_password';
process.env.MYSQL_DATABASE_HOST = 'localhost';

const { Sequelize, DataTypes } = require('sequelize');

const mockSequelize = new Sequelize({
  dialect: 'sqlite',
  storage: ':memory:',
  logging: false
});

const mockUser = mockSequelize.define('user', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true },
  nama: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  npm: { type: DataTypes.STRING, allowNull: false, unique: true },
  foto_url: { type: DataTypes.STRING, allowNull: true },
  password: { type: DataTypes.STRING, allowNull: false }
}, { timestamps: true });

const mockTask = mockSequelize.define('task', {
  id: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true, autoIncrement: true },
  mata_kuliah: { type: DataTypes.STRING, allowNull: false },
  dosen: { type: DataTypes.STRING, allowNull: false },
  deskripsi: { type: DataTypes.TEXT, allowNull: true },
  deadline: { type: DataTypes.DATE, allowNull: false },
  status: { type: DataTypes.ENUM('selesai', 'belum'), allowNull: false }
}, { timestamps: true });

mockUser.hasMany(mockTask);
mockTask.belongsTo(mockUser, { constraints: true, onDelete: 'CASCADE' });

jest.mock('../utils/database', () => mockSequelize);
jest.mock('../models/User', () => mockUser);
jest.mock('../models/Task', () => mockTask);

const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');

function createApp() {
  const app = express();
  app.set('view engine', 'ejs');
  app.use(express.urlencoded({ extended: false }));

  app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: false, sameSite: 'strict', maxAge: 60 * 60 * 24 * 7 }
  }));

  app.use((req, res, next) => {
    req.csrfToken = () => 'mock-csrf-token';
    next();
  });

  app.use(flash());

  app.use((req, res, next) => {
    if (!req.session.user) {
      return next();
    }
    mockUser.findByPk(req.session.user.id)
      .then(user => {
        if (!user) {
          return req.session.destroy(() => {
            res.redirect('/auth/masuk');
          });
        }
        req.user = user;
        next();
      })
      .catch(err => {
        console.error('Failed to load user:', err);
        res.status(500).json({ error: 'Session error' });
      });
  });

  app.use((req, res, next) => {
    res.locals.isAuthenticated = req.session.isLoggedIn;
    res.locals.user = req.user;
    res.locals.csrfToken = req.csrfToken();
    res.locals.messages = req.flash();
    next();
  });

  app.engine('ejs', (path, data, callback) => {
    callback(null, JSON.stringify(data));
  });

  const authRoutes = require('../routes/auth');
  const adminRoutes = require('../routes/admin');

  app.use('/auth', authRoutes);
  app.use('/admin', adminRoutes);

  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({ error: err.message });
  });

  return app;
}

module.exports = { createApp, sequelize: mockSequelize, User: mockUser, Task: mockTask };
