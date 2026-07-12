const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

exports.getSignup = (req, res) => {
    res.render('auth/signup', {
        pageTitle: 'Daftar Akun SIMENTA - Sistem Informasi Manajemen Tugas Kuliah',
        layout: 'layouts/auth-layout'
    });
};

exports.postSignup = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('auth/signup', {
            pageTitle: 'Daftar Akun SIMENTA - Sistem Informasi Manajemen Tugas Kuliah',
            layout: 'layouts/auth-layout',
            errors: errors.array()
        });
    }
    
    const { nama, email, npm, password } = req.body;
    
    try {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            req.flash('error', 'Email sudah terdaftar');
            return res.redirect('/auth/daftar');
        }
        
        const hashedPassword = await bcrypt.hash(password, 12);
        await User.create({ nama, email, npm, password: hashedPassword });
        
        console.log('Berhasil Daftar!');
        req.flash('success', 'Pendaftaran berhasil! Silakan masuk.');
        res.redirect('/auth/masuk');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Pendaftaran gagal. Silakan coba lagi.');
        res.redirect('/auth/daftar');
    }
};

exports.getLogin = (req, res) => {
    res.render('auth/login', {
        pageTitle: 'Masuk Akun SIMENTA - Sistem Informasi Manajemen Tugas Kuliah',
        layout: 'layouts/auth-layout'
    })
}

exports.postLogin = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('auth/login', {
            pageTitle: 'Masuk Akun SIMENTA - Sistem Informasi Manajemen Tugas Kuliah',
            layout: 'layouts/auth-layout',
            errors: errors.array()
        });
    }
    
    const { npm, password } = req.body;
    
    try {
        const user = await User.findOne({ where: { npm } });
        if (!user) {
            req.flash('error', 'NPM atau password salah');
            return res.redirect('/auth/masuk');
        }
        
        const doMatch = await bcrypt.compare(password, user.password);
        if (!doMatch) {
            req.flash('error', 'NPM atau password salah');
            return res.redirect('/auth/masuk');
        }
        
        req.session.regenerate(err => {
            if (err) {
                console.log('Session regeneration error:', err);
                req.flash('error', 'Gagal membuat sesi. Silakan coba lagi.');
                return res.redirect('/auth/masuk');
            }
            req.session.isLoggedIn = true;
            req.session.user = user;
            req.session.save(err => {
                if (err) {
                    console.log('Session save error:', err);
                    req.flash('error', 'Gagal menyimpan sesi. Silakan coba lagi.');
                    return res.redirect('/auth/masuk');
                }
                res.redirect('/admin');
            });
        });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Login gagal. Silakan coba lagi.');
        res.redirect('/auth/masuk');
    }
}

exports.postLogout = (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error(err.message);
        }
        res.redirect('/');
    })
}