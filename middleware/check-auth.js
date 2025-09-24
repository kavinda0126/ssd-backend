const jwt = require('jsonwebtoken');
const logger = require('../logger');

const HttpError = require('../models/http-error');

module.exports = (req, res,next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }
  try {
    console.log(req.headers.authorization);
    const token = req.headers.authorization.split(' ')[1]; // Authorization: 'Bearer TOKEN'
    if (!token) {
      logger.warn(`Authorization failed: No token provided | IP: ${req.ip}`);
      return res.status(401).json('Authorization failed');
    }
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET_CUSTOMER);
    req.userData = { userId: decodedToken.userId,email:decodedToken.email};
    next();
  } catch (error) {
    console.log(error)
    logger.error(`Authorization failed: ${error.message} | IP: ${req.ip}`);
    return res.status(401).json('Authorization failed');
    
  }
};
