const path = require('path');
const fs = require('fs');
const https = require('https');
const crypto = require('crypto');

const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const sequelize = require('./utils/database');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const flash = require('connect-flash');
const compression = require('compression');
const morgan = require('morgan');
const helmet = require('helmet');
const csrf = require('csurf');

const app = express();
const PORT = 3000;

const accessLogStream = fs.createWriteStream(path.join(__dirname, 'access.log'), {
    flags: 'a',
    mode: 0o600
});
let privateKey, certificate;
try {
    privateKey = fs.readFileSync('server.key');
    certificate = fs.readFileSync('server.cert');
} catch (err) {
    // SSL certs not found, running without HTTPS
}

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));
app.use(expressLayouts);

app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'production' && req.header('x-forwarded-proto') !== 'https') {
        return res.redirect(301, `https://${req.header('host')}${req.url}`);
    }
    next();
});

app.use(helmet());
if (!process.env.SESSION_SECRET) {
    console.error('FATAL: SESSION_SECRET environment variable is not set');
    process.exit(1);
}

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { 
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7 
    },
    store: new SequelizeStore({
        db: sequelize,
    })
}));
app.use(csrf());
app.use(flash());
app.use(compression());
app.use(morgan('combined', { stream: accessLogStream }));


app.use((req, res, next) => {
    if(!req.session.user) {
        return next();
    }
    
    User.findByPk(req.session.user.id)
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
            res.status(500).render('error', {
                pageTitle: 'Error',
                layout: 'layouts/plain-layout',
                message: 'Session error. Please login again.'
            });
        });
});

app.use((req, res, next) => {
    res.locals.isAuthenticated = req.session.isLoggedIn;
    res.locals.user = req.user;
    res.locals.csrfToken = req.csrfToken();
    res.locals.messages = req.flash();
    next();
});

const adminRoutes = require('./routes/admin');
const authRoutes = require('./routes/auth')
const pageController = require('./controllers/pageController');
const errorController = require('./controllers/errorController');

const User = require('./models/User');
const Task = require('./models/Task');

app.use('/admin', adminRoutes);
app.use('/auth', authRoutes);
app.get('/', pageController.getIndex);
app.get('*', errorController.get404);

app.use((err, req, res, next) => {
    const errorId = crypto.randomUUID();
    console.error(`[${errorId}]`, err.stack || err);
    res.status(err.status || 500).render('error', {
        pageTitle: 'Error',
        layout: 'layouts/plain-layout',
        message: process.env.NODE_ENV === 'production' 
            ? `An error occurred. Reference: ${errorId}`
            : err.message || 'Internal Server Error'
    });
});

User.hasMany(Task);
Task.belongsTo(User, { constraints: true, onDelete: 'CASCADE' });

// sequelize.sync({ force: true })
sequelize.sync()
    .then(result => {
        // https
        //     .createServer({key: privateKey, cert: certificate}, app)
        //     .listen(process.env.PORT || PORT);
        app.listen(process.env.PORT || PORT);
    })
    .catch(err => console.log(err));// Test auto-reload
