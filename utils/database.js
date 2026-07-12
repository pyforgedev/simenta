const { Sequelize } = require('sequelize');
const sequelize = new Sequelize(`${process.env.MYSQL_DATABASE_NAME}`, `${process.env.MYSQL_DATABASE_USERNAME}`, `${process.env.MYSQL_DATABASE_PASSWORD}`, {
    dialect: 'mysql',
    host: process.env.MYSQL_DATABASE_HOST || 'localhost',
})

sequelize.authenticate()
    .then(() => console.log('DB connected'))
    .catch(err => {
        console.error('DB connection failed:', err);
        process.exit(1);
    });

module.exports = sequelize;