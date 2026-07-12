const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

exports.getSignup = (req, res) => {
    res.render('auth/signup', {
        pageTitle: 'Daftar Akun SIMENTA - Sistem Informasi Manajemen Tugas Kuliah',
        layout: 'layouts/auth-layout'
    });
};

exports.postSignup = (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('auth/signup', {
            pageTitle: 'Daftar Akun SIMENTA - Sistem Informasi Manajemen Tugas Kuliah',
            layout: 'layouts/auth-layout',
            errors: errors.array()
        });
    }
    const { nama, email, npm, password } = req.body;
    User.findOne({ where: { email } })
        .then(user => {
            if(user) {
                return res.redirect('/auth/daftar');
            }
            return bcrypt.hash(password, 12);
        })
        .then(hashedPassword => {
            return User.create({ nama, email, npm, password: hashedPassword });
        })
        .then(result => {
            console.log('Berhasil Daftar!');
            res.redirect('/auth/masuk');
        })
        .catch(err => {
            console.error(err);
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Signup failed'
            });
        });
};

exports.getLogin = (req, res) => {
    res.render('auth/login', {
        pageTitle: 'Masuk Akun SIMENTA - Sistem Informasi Manajemen Tugas Kuliah',
        layout: 'layouts/auth-layout'
    })
}

exports.postLogin = (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('auth/login', {
            pageTitle: 'Masuk Akun SIMENTA - Sistem Informasi Manajemen Tugas Kuliah',
            layout: 'layouts/auth-layout',
            errors: errors.array()
        });
    }
    const { npm, password } = req.body;
    let foundUser;
    User.findOne({ where: { npm: npm } })
        .then(matchUser => {
            if (!matchUser) {
                console.log("Invalid credentials");
                return res.redirect('/auth/masuk');
            }
            foundUser = matchUser;
            return bcrypt.compare(password, matchUser.password);
        })
        .then(doMatch => {
            if (doMatch) {
                req.session.regenerate(err => {
                    if (err) {
                        console.log('Session regeneration error:', err);
                        return res.status(500).render('error', { 
                            pageTitle: 'Error',
                            layout: 'layouts/plain-layout',
                            message: 'Session error' 
                        });
                    }
                    req.session.isLoggedIn = true;
                    req.session.user = foundUser;
                    req.session.save(err => {
                        if (err) {
                            console.log('Session save error:', err);
                            return res.status(500).render('error', { 
                                pageTitle: 'Error',
                                layout: 'layouts/plain-layout',
                                message: 'Session error' 
                            });
                        }
                        res.redirect('/admin');
                    });
                });
            } else {
                console.log("Invalid credentials");
                return res.redirect('/auth/masuk');
            }
        })
        .catch(err => {
            console.error(err);
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Login failed'
            });
        });
}

exports.postLogout = (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error(err.message);
        }
        res.redirect('/');
    })
}