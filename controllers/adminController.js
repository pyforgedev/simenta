const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

const User = require('../models/User');
const Task = require('../models/Task');
const taskTime = require('../utils/taskTime');

exports.getIndex = (req, res) => {
    res.render('admin/index', {
        pageTitle: 'Home - Dashboard',
        layout: 'layouts/admin-layout'
    })
}

exports.getTasks = (req, res) => {
    Task.findAll({ where: { userId: req.user.id } })
        .then(tasks => {
            tasks.forEach(task => {
                taskTime(task);
            });
            res.render('admin/tasks', {
                pageTitle: 'Dashboard',
                layout: 'layouts/admin-layout',
                tasks: tasks,
            });
        })
        .catch(err => {
            console.error(err);
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Failed to load tasks'
            });
        });
}

exports.getTask = (req, res) => {
    const taskId = parseInt(req.params.taskId, 10);
    if (!Number.isInteger(taskId) || taskId <= 0) {
        return res.status(400).redirect('/admin/tugas');
    }
    Task.findByPk(taskId)
        .then(task => {
            if (!task) {
                return res.status(404).render('error404', {
                    pageTitle: '404',
                    layout: 'layouts/plain-layout'
                });
            }
            if (task.userId !== req.user.id) {
                return res.status(403).render('error', {
                    pageTitle: 'Forbidden',
                    layout: 'layouts/plain-layout',
                    message: 'You do not have permission to view this task'
                });
            }
            taskTime(task)
            res.render('admin/detail', {
                pageTitle: 'Detail Page',
                layout: 'layouts/admin-layout',
                task: task
            });
        })
        .catch(err => {
            console.error(err);
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Failed to load task details'
            });
        });
}

exports.getProfile = (req, res) => {
    res.render('admin/profile', {
        pageTitle: 'Profile',
        layout: 'layouts/admin-layout'
    })
}


exports.getAddTask = (req, res) => {
    res.render('admin/add', {
        pageTitle: 'Add Task',
        layout: 'layouts/admin-layout'
    });
};

exports.postAddTask = (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('admin/add', {
            pageTitle: 'Add Task',
            layout: 'layouts/admin-layout',
            errors: errors.array()
        });
    }
    const { mata_kuliah, dosen, deskripsi, deadline, status } = req.body;
    Task.create({ mata_kuliah, dosen, deskripsi, deadline, status, userId: req.user.id })
        .then(result => {
            console.log("Data ditambahkan");
            res.redirect('/admin/tugas');
        })
        .catch(err => {
            console.error(err);
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Failed to create task'
            });
        });
};

exports.getEditTask = (req, res) => {
    const taskId = parseInt(req.params.taskId, 10);
    if (!Number.isInteger(taskId) || taskId <= 0) {
        return res.status(400).redirect('/admin/tugas');
    }
    Task.findByPk(taskId)
        .then(task => {
            if (!task) {
                return res.status(404).render('error404', {
                    pageTitle: '404',
                    layout: 'layouts/plain-layout'
                });
            }
            if (task.userId !== req.user.id) {
                return res.status(403).render('error', {
                    pageTitle: 'Forbidden',
                    layout: 'layouts/plain-layout',
                    message: 'You do not have permission to edit this task'
                });
            }
            res.render('admin/edit', {
                pageTitle: 'Edit Task',
                layout: 'layouts/admin-layout',
                task: task,
                });
            })
        .catch(err => {
            console.error(err);
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Failed to load tasks'
            });
        });
};

exports.postEditTask = (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).render('admin/edit', {
            pageTitle: 'Edit Task',
            layout: 'layouts/admin-layout',
            errors: errors.array(),
            task: { id: req.body.taskId }
        });
    }
    const taskId = parseInt(req.body.taskId, 10);
    if (!Number.isInteger(taskId) || taskId <= 0) {
        return res.status(400).redirect('/admin/tugas');
    }
    const updatedMataKuliah = req.body.mata_kuliah;
    const updatedDosen = req.body.dosen;
    const updatedDeskripsi = req.body.deskripsi;
    const updatedDeadline = req.body.deadline !== "" ? req.body.deadline : req.body.oldDate;
    const updatedStatus = req.body.status;
    Task.findByPk(taskId)
        .then(task => {
            if (!task || !req.user || task.userId !== req.user.id) {
                return res.redirect('/');
            }
            task.mata_kuliah = updatedMataKuliah,
            task.dosen = updatedDosen,
            task.deskripsi = updatedDeskripsi,
            task.deadline = updatedDeadline,
            task.status = updatedStatus
            return task.save();
        })
        .then(result => {
            console.log("Berhasil Edit");
            res.redirect('/admin/tugas');
        })
        .catch(err => {
            console.error(err);
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Failed to update task'
            });
        });
}

exports.postDeleteTask = (req, res) => {
    const taskId = parseInt(req.params.taskId, 10);
    if (!Number.isInteger(taskId) || taskId <= 0) {
        return res.status(400).redirect('/admin/tugas');
    }
    Task.destroy({ where: {id: taskId, userId: req.user.id} })
        .then(result => {
            console.log("Berhasil menghapus tugas");
            res.redirect('/admin/tugas');
        })
        .catch(err => {
            console.error(err);
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Failed to delete task'
            });
        });
}

exports.postEditProfile = (req, res) => {
    const { nama, email, npm, foto_url, password } = req.body;
    const userId = req.user.id
    User.findByPk(userId)
        .then(user => {
            if(!user) {
                throw new Error('User tidak ditemukan!');
            }
            return bcrypt.compare(password, user.password);
        })
        .then(validPassword => {
            if(!validPassword) {
                throw new Error("Invalid Password");
            }
            if (foto_url) {
                try {
                    const url = new URL(foto_url);
                    if (!['http:', 'https:'].includes(url.protocol)) {
                        throw new Error('URL foto harus menggunakan http atau https');
                    }
                } catch (err) {
                    throw new Error('URL foto tidak valid');
                }
            }
            return User.update({ nama, email, npm, foto_url }, {where: {id: userId } });
        })
        .then(result => {
            console.log("Profil berhasil diubah");
            res.redirect('/admin/profil');
        })
        .catch(err => {
            console.log(err);
            res.status(400).render('admin/profile', {
                pageTitle: 'Profile',
                layout: 'layouts/admin-layout',
                error: err.message
            });
        });
}

exports.postChangePassword = (req, res) => {
    const { oldPw, oldPwConf, newPw } = req.body;
    if( oldPw === oldPwConf ) {
        User.findOne({ where: {id: req.user.id} })
        .then(foundUser => {
            if(!foundUser) {
                throw new Error("User not found");
            }
            return bcrypt.compare(oldPw, foundUser.password);
        })
        .then(isValid => {
            if (!isValid) {
                throw new Error("Old password incorrect");
            }
            return bcrypt.hash(newPw, 12);
        })
        .then(hashedPassword => {
            return User.update({ password: hashedPassword }, { where: { id: req.user.id } });
        })
        .then(result => {
            console.log("Berhasil mengubah password");
            res.redirect('/admin/profil');
        })
        .catch(err => {
            console.error(err);
            res.status(400).render('admin/profile', {
                pageTitle: 'Profile',
                layout: 'layouts/admin-layout',
                error: err.message
            });
        });
    } else {
        console.log('Password Confirmation not match');
        res.redirect('/admin/profil');
    }
}