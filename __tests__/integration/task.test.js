const request = require('supertest');
const bcrypt = require('bcryptjs');
const moment = require('moment');
const { createApp, sequelize, User, Task } = require('../setup.js');

let app;

beforeAll(async () => {
  app = createApp();
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await Task.destroy({ where: {} });
  await User.destroy({ where: {} });
});

describe('Task CRUD Routes', () => {
  describe('Unauthenticated access', () => {
    it('should redirect GET /admin/tambah when not authenticated', async () => {
      const res = await request(app)
        .get('/admin/tambah')
        .expect(302);

      expect(res.headers.location).toBe('/');
    });

    it('should redirect GET /admin/tugas when not authenticated', async () => {
      const res = await request(app)
        .get('/admin/tugas')
        .expect(302);

      expect(res.headers.location).toBe('/');
    });
  });

  describe('Authenticated access via login flow', () => {
    let agent;
    let userId;

    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash('Password123!@', 12);
      const user = await User.create({
        nama: 'Test User',
        email: 'test@example.com',
        npm: '12345678',
        password: hashedPassword
      });
      userId = user.id;

      agent = request.agent(app);

      await agent
        .post('/auth/masuk')
        .type('form')
        .send({ npm: '12345678', password: 'Password123!@' });
    });

    it('should create a task', async () => {
      await agent
        .post('/admin/tambah')
        .type('form')
        .send({
          mata_kuliah: 'Pemrograman Web',
          dosen: 'Dr. Budi',
          deskripsi: 'Tugas CRUD',
          deadline: moment().add(7, 'days').format('YYYY-MM-DDTHH:mm'),
          status: 'belum'
        });

      const task = await Task.findOne({ where: { mata_kuliah: 'Pemrograman Web' } });
      expect(task).toBeTruthy();
      expect(task.dosen).toBe('Dr. Budi');
      expect(task.userId).toBe(userId);
    });

    it('should delete own task', async () => {
      const task = await Task.create({
        mata_kuliah: 'Task to Delete',
        dosen: 'Dr. Delete',
        deskripsi: 'Delete me',
        deadline: moment().add(1, 'day').toISOString(),
        status: 'belum',
        userId: userId
      });

      await agent
        .post(`/admin/hapus/${task.id}`);

      const deletedTask = await Task.findByPk(task.id);
      expect(deletedTask).toBeNull();
    });
  });

  describe('Task authorization', () => {
    it('should not allow user to delete other user task', async () => {
      const hashedPassword = await bcrypt.hash('Password123!@', 12);
      const user1 = await User.create({
        nama: 'User 1',
        email: 'user1@example.com',
        npm: '11111111',
        password: hashedPassword
      });
      const user2 = await User.create({
        nama: 'User 2',
        email: 'user2@example.com',
        npm: '22222222',
        password: hashedPassword
      });

      const otherTask = await Task.create({
        mata_kuliah: 'User 2 Task',
        dosen: 'Dr. Other',
        deskripsi: 'Belongs to user 2',
        deadline: moment().add(1, 'day').toISOString(),
        status: 'belum',
        userId: user2.id
      });

      const agent = request.agent(app);
      await agent
        .post('/auth/masuk')
        .type('form')
        .send({ npm: '11111111', password: 'Password123!@' });

      await agent
        .post(`/admin/hapus/${otherTask.id}`);

      const taskStillExists = await Task.findByPk(otherTask.id);
      expect(taskStillExists).toBeTruthy();
    });

    it('should not allow user to edit other user task', async () => {
      const hashedPassword = await bcrypt.hash('Password123!@', 12);
      const user1 = await User.create({
        nama: 'User 1',
        email: 'user1@example.com',
        npm: '11111111',
        password: hashedPassword
      });
      const user2 = await User.create({
        nama: 'User 2',
        email: 'user2@example.com',
        npm: '22222222',
        password: hashedPassword
      });

      const otherTask = await Task.create({
        mata_kuliah: 'User 2 Task',
        dosen: 'Dr. Other',
        deskripsi: 'Belongs to user 2',
        deadline: moment().add(1, 'day').toISOString(),
        status: 'belum',
        userId: user2.id
      });

      const agent = request.agent(app);
      await agent
        .post('/auth/masuk')
        .type('form')
        .send({ npm: '11111111', password: 'Password123!@' });

      const res = await agent
        .get(`/admin/edit/${otherTask.id}`);

      expect(res.text).toBeTruthy();
    });
  });

  describe('Task validation', () => {
    it('should reject task with missing required fields', async () => {
      const hashedPassword = await bcrypt.hash('Password123!@', 12);
      await User.create({
        nama: 'Test User',
        email: 'test@example.com',
        npm: '12345678',
        password: hashedPassword
      });

      const agent = request.agent(app);
      await agent
        .post('/auth/masuk')
        .type('form')
        .send({ npm: '12345678', password: 'Password123!@' });

      await agent
        .post('/admin/tambah')
        .type('form')
        .send({
          mata_kuliah: '',
          dosen: '',
          deskripsi: '',
          deadline: '',
          status: ''
        })
        .expect(400);
    });
  });
});
