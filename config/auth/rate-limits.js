const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  // default message replaced by handler to ensure JSON response
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res /*, next*/) => {
    // return structured JSON so frontend can display the message
    res.status(429).json({ error: 'Too many login attempts, please try again later.' });
  },
});

module.exports = { loginLimiter };