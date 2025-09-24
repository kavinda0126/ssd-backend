const { body, validationResult } = require('express-validator');
const createError = require('http-errors');

/**
 * Handles validation errors from express-validator
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.param,
      message: error.msg,
      value: error.value
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages
    });
  }
  next();
};

/**
 * Sanitizes string inputs to prevent XSS attacks
 */
const sanitizeInput = (req, res, next) => {
  const sanitizeString = (str) => {
    if (typeof str !== 'string') return str;
    
    return str
      .trim()
      // Remove script tags
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      // Remove javascript: protocols
      .replace(/javascript:/gi, '')
      // Remove on* event handlers
      .replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '')
      // Remove data: URLs that could contain scripts
      .replace(/data:text\/html/gi, 'data:text/plain')
      // Remove potentially dangerous HTML tags
      .replace(/<(object|embed|applet|iframe|frame|frameset|meta|link|style)\b[^>]*>/gi, '')
      // Limit length to prevent DoS
      .substring(0, 10000);
  };

  const sanitizeObject = (obj) => {
    if (obj === null || obj === undefined) return obj;
    
    if (typeof obj === 'string') {
      return sanitizeString(obj);
    }
    
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }
    
    if (typeof obj === 'object') {
      const sanitized = {};
      Object.keys(obj).forEach(key => {
        sanitized[key] = sanitizeObject(obj[key]);
      });
      return sanitized;
    }
    
    return obj;
  };

  // Sanitize request body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  // Sanitize URL parameters
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

/**
 * Rate limiting for validation failures
 */
const validationFailureTracker = new Map();

const trackValidationFailures = (req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxFailures = 10;

  if (!validationFailureTracker.has(clientIP)) {
    validationFailureTracker.set(clientIP, []);
  }

  const failures = validationFailureTracker.get(clientIP);
  
  // Remove old failures outside the time window
  const recentFailures = failures.filter(timestamp => now - timestamp < windowMs);
  validationFailureTracker.set(clientIP, recentFailures);

  // Check if too many failures
  if (recentFailures.length >= maxFailures) {
    return res.status(429).json({
      success: false,
      message: 'Too many validation failures. Please try again later.',
      retryAfter: Math.ceil(windowMs / 1000)
    });
  }

  // Track this request if validation fails
  const originalJson = res.json;
  res.json = function(data) {
    if (data && !data.success && data.message === 'Validation failed') {
      recentFailures.push(now);
      validationFailureTracker.set(clientIP, recentFailures);
    }
    return originalJson.call(this, data);
  };

  next();
};

/**
 * Security-focused error handler
 */
const securityErrorHandler = (err, req, res, next) => {
  // Log security-related errors
  const securityKeywords = ['xss', 'script', 'injection', 'validation', 'cors', 'csrf'];
  const isSecurityError = securityKeywords.some(keyword => 
    err.message.toLowerCase().includes(keyword)
  );

  if (isSecurityError) {
    console.error('Security Error:', {
      error: err.message,
      stack: err.stack,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: req.url,
      method: req.method,
      body: req.body,
      timestamp: new Date().toISOString()
    });
  }

  // Don't expose internal error details in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  const safeError = {
    success: false,
    message: isDevelopment ? err.message : 'An error occurred',
    ...(isDevelopment && { stack: err.stack })
  };

  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json(safeError);
};

module.exports = {
  handleValidationErrors,
  sanitizeInput,
  trackValidationFailures,
  securityErrorHandler
};