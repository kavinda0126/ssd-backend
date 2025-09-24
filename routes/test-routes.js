const express = require('express');
const router = express.Router();

// Test endpoint to verify CSRF protection is working
router.get('/test-endpoint', (req, res) => {
  res.json({
    message: 'CSRF protection test endpoint accessed successfully',
    timestamp: new Date().toISOString(),
    headers: {
      'x-csrf-token': req.headers['x-csrf-token'] || 'Not provided',
      'user-agent': req.headers['user-agent']
    }
  });
});

// Test endpoint that should fail without CSRF token
router.post('/test-protected', (req, res) => {
  res.json({
    message: 'Protected endpoint accessed with valid CSRF token',
    timestamp: new Date().toISOString(),
    requestBody: req.body
  });
});

module.exports = router;