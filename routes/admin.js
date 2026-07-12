const express = require('express');
const { body } = require('express-validator');

const router = express.Router();

const { isAuth } = require('../middlewares/is-auth')
const adminController = require('../controllers/adminController');

router.get('/', isAuth, adminController.getIndex);
router.get('/tugas', isAuth, adminController.getTasks);
router.get('/profil', isAuth, adminController.getProfile);
router.post('/profil/edit', isAuth, adminController.postEditProfile);
router.post('/profil/change-password', isAuth, adminController.postChangePassword);
router.get('/tambah', isAuth, adminController.getAddTask);
router.post('/tambah', isAuth, [
    body('mata_kuliah').trim().notEmpty().withMessage('Mata kuliah harus diisi'),
    body('dosen').trim().notEmpty().withMessage('Dosen harus diisi'),
    body('deskripsi').trim().notEmpty().withMessage('Deskripsi harus diisi'),
    body('deadline').notEmpty().withMessage('Deadline harus diisi'),
    body('status').notEmpty().withMessage('Status harus diisi')
], adminController.postAddTask);
router.get('/edit/:taskId', isAuth, adminController.getEditTask);
router.post('/edit', isAuth, [
    body('mata_kuliah').trim().notEmpty().withMessage('Mata kuliah harus diisi'),
    body('dosen').trim().notEmpty().withMessage('Dosen harus diisi'),
    body('deskripsi').trim().notEmpty().withMessage('Deskripsi harus diisi'),
    body('deadline').notEmpty().withMessage('Deadline harus diisi').isISO8601().withMessage('Deadline format tidak valid'),
    body('status').notEmpty().withMessage('Status harus diisi')
], adminController.postEditTask);
router.get('/detail/:taskId', isAuth, adminController.getTask)
router.post('/hapus/:taskId', isAuth, adminController.postDeleteTask)

module.exports = router;