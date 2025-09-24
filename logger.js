// backend/logger.js
const { createLogger, format, transports } = require('winston');
require('winston-mail');
require('dotenv').config();
const path = require('path');


const logger = createLogger({
  level: 'info',
  format: format.combine(format.timestamp(), format.json()),
  transports: [
    new transports.File({ filename: path.join(__dirname, 'logs', 'security.log') }),
    new transports.Console({ level: 'info', format: format.simple() }),
    //  new transports.Mail({
    //   to: process.env.EMAIL,
    //   from: process.env.EMAIL,
    //   subject: 'Critical Security Alert',
    //   level: 'error',
    //   host: 'smtp.gmail.com',
    //   username: process.env.EMAIL,
    //   password: process.env.APPPASS,
    // })
  ]
});

module.exports = logger;