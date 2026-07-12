const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');

const router = express.Router();

const authController = require('../controllers/authController');

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Too many login attempts, try again later'
});

router.get('/daftar', authController.getSignup);
router.post('/daftar', loginLimiter, [
    body('nama').trim().notEmpty().withMessage('Nama harus diisi'),
    body('email').isEmail().withMessage('Email tidak valid'),
    body('npm').trim().notEmpty().withMessage('NPM harus diisi'),
    body('password')
        .isLength({ min: 12 })
        .withMessage('Password minimal 12 karakter')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
        .withMessage('Password harus mengandung huruf besar, huruf kecil, angka, dan simbol')
], authController.postSignup);
router.get('/masuk', authController.getLogin);
router.post('/masuk', loginLimiter, [
    body('npm').trim().notEmpty().withMessage('NPM harus diisi'),
    body('password').notEmpty().withMessage('Password harus diisi')
], authController.postLogin);
router.post('/keluar', authController.postLogout);

module.exports = router;