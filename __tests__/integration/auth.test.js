const request = require('supertest');
const bcrypt = require('bcryptjs');
const { createApp, sequelize, User } = require('../setup.js');

let app;

beforeAll(async () => {
  app = createApp();
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await User.destroy({ where: {} });
});

describe('Auth Routes', () => {
  describe('GET /auth/daftar', () => {
    it('should render signup page', async () => {
      const res = await request(app)
        .get('/auth/daftar')
        .expect(200);

      expect(res.text).toBeTruthy();
    });
  });

  describe('POST /auth/daftar', () => {
    it('should create new user with valid data', async () => {
      await request(app)
        .post('/auth/daftar')
        .type('form')
        .send({
          nama: 'Test User',
          email: 'test@example.com',
          npm: '12345678',
          password: 'Password123!@'
        })
        .expect(302);

      const user = await User.findOne({ where: { email: 'test@example.com' } });
      expect(user).toBeTruthy();
      expect(user.nama).toBe('Test User');
      expect(user.npm).toBe('12345678');
    });

    it('should reject duplicate email', async () => {
      await request(app)
        .post('/auth/daftar')
        .type('form')
        .send({
          nama: 'Test User',
          email: 'test@example.com',
          npm: '12345678',
          password: 'Password123!@'
        })
        .expect(302);

      await request(app)
        .post('/auth/daftar')
        .type('form')
        .send({
          nama: 'Test User 2',
          email: 'test@example.com',
          npm: '87654321',
          password: 'Password123!@'
        })
        .expect(302);
    });

    it('should reject invalid email format', async () => {
      await request(app)
        .post('/auth/daftar')
        .type('form')
        .send({
          nama: 'Test User',
          email: 'invalid-email',
          npm: '12345678',
          password: 'Password123!@'
        })
        .expect(400);
    });

    it('should reject short password', async () => {
      await request(app)
        .post('/auth/daftar')
        .type('form')
        .send({
          nama: 'Test User',
          email: 'test@example.com',
          npm: '12345678',
          password: 'short'
        })
        .expect(400);
    });
  });

  describe('GET /auth/masuk', () => {
    it('should render login page', async () => {
      const res = await request(app)
        .get('/auth/masuk')
        .expect(200);

      expect(res.text).toBeTruthy();
    });
  });

  describe('POST /auth/masuk', () => {
    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash('Password123!@', 12);
      await User.create({
        nama: 'Test User',
        email: 'test@example.com',
        npm: '12345678',
        password: hashedPassword
      });
    });

    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/auth/masuk')
        .type('form')
        .send({ npm: '12345678', password: 'Password123!@' })
        .expect(302);

      expect(res.headers.location).toBe('/admin');
    });

    it('should reject invalid npm', async () => {
      const res = await request(app)
        .post('/auth/masuk')
        .type('form')
        .send({ npm: '99999999', password: 'Password123!@' })
        .expect(302);

      expect(res.headers.location).toBe('/auth/masuk');
    });

    it('should reject invalid password', async () => {
      const res = await request(app)
        .post('/auth/masuk')
        .type('form')
        .send({ npm: '12345678', password: 'wrongpassword' })
        .expect(302);

      expect(res.headers.location).toBe('/auth/masuk');
    });
  });

  describe('POST /auth/keluar', () => {
    it('should logout and redirect', async () => {
      const res = await request(app)
        .post('/auth/keluar')
        .expect(302);

      expect(res.headers.location).toBe('/');
    });
  });
});
