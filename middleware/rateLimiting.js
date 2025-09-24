const rateLimit = require('express-rate-limit');
const { logRateLimitEvent, logSecurityEvent, SECURITY_EVENTS } = require('../utils/auditLogger');
const { RateLimitError } = require('./secureErrorHandler');

// Create memory store for development (use Redis in production)
const createStore = () => {
  if (process.env.NODE_ENV === 'production' && process.env.REDIS_URL) {
    const RedisStore = require('rate-limit-redis');
    const redis = require('redis');
    
    const redisClient = redis.createClient({
      url: process.env.REDIS_URL
    });
    
    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });
    
    return new RedisStore({
      client: redisClient,
      prefix: 'rl:neotech:'
    });
  }
  
  // Use memory store for development
  return new rateLimit.MemoryStore();
};

// Custom rate limit handler
const rateLimitHandler = (req, res, next) => {
  const userId = req.userData?.userId || 'anonymous';
  const endpoint = req.route?.path || req.url;
  
  // Log rate limit exceeded event
  logRateLimitEvent(req.ip, endpoint, {
    userId,
    userAgent: req.get('User-Agent'),
    method: req.method
  });
  
  // Check for suspicious activity (multiple IPs from same user)
  if (userId !== 'anonymous') {
    logSecurityEvent(SECURITY_EVENTS.SUSPICIOUS_ACTIVITY, {
      event: 'RATE_LIMIT_EXCEEDED_AUTHENTICATED_USER',
      userId,
      ip: req.ip,
      endpoint,
      severity: 'MEDIUM'
    });
  }
  
  const error = new RateLimitError('Rate limit exceeded. Please try again later.');
  error.retryAfter = Math.ceil(req.rateLimit.resetTime / 1000);
  
  next(error);
};

// Registration rate limiting - strict limits
const registrationLimiter = rateLimit({
  store: createStore(),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // 3 attempts per window per IP
  message: {
    error: 'Too many registration attempts from this IP',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Combine IP and user agent for better tracking
    return `reg:${req.ip}:${req.get('User-Agent')?.substring(0, 50) || 'unknown'}`;
  },
  handler: rateLimitHandler,
  skip: (req) => {
    // Skip rate limiting for admin users
    return req.userData?.role === 'admin';
  }
});

// Login rate limiting with exponential backoff
const loginLimiter = rateLimit({
  store: createStore(),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true, // Don't count successful logins
  message: {
    error: 'Too many login attempts',
    retryAfter: '15 minutes'
  },
  keyGenerator: (req) => {
    // Rate limit by IP and email combination
    const email = req.body?.email || 'unknown';
    return `login:${req.ip}:${email}`;
  },
  handler: rateLimitHandler
});

// Strict login limiter for failed attempts
const strictLoginLimiter = rateLimit({
  store: createStore(),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 failed attempts per hour
  skipSuccessfulRequests: true,
  message: {
    error: 'Account temporarily locked due to too many failed login attempts',
    retryAfter: '1 hour'
  },
  keyGenerator: (req) => {
    const email = req.body?.email || 'unknown';
    return `strict-login:${email}`;
  },
  handler: (req, res, next) => {
    const email = req.body?.email || 'unknown';
    
    logSecurityEvent(SECURITY_EVENTS.SUSPICIOUS_ACTIVITY, {
      event: 'ACCOUNT_LOCKOUT',
      email,
      ip: req.ip,
      severity: 'HIGH',
      userAgent: req.get('User-Agent')
    });
    
    const error = new RateLimitError('Account temporarily locked due to suspicious activity');
    error.retryAfter = 3600; // 1 hour
    next(error);
  }
});

// Sensitive operations rate limiting (salary, designations, etc.)
const sensitiveOperationsLimiter = rateLimit({
  store: createStore(),
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  message: {
    error: 'Rate limit exceeded for sensitive operations',
    retryAfter: '1 minute'
  },
  keyGenerator: (req) => {
    const userId = req.userData?.userId || req.ip;
    return `sensitive:${userId}`;
  },
  handler: rateLimitHandler,
  skip: (req) => {
    // More lenient for admin users
    return req.userData?.role === 'admin';
  }
});

// API general rate limiting
const apiLimiter = rateLimit({
  store: createStore(),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window per IP
  message: {
    error: 'Too many API requests',
    retryAfter: '15 minutes'
  },
  keyGenerator: (req) => {
    const userId = req.userData?.userId;
    return userId ? `api:user:${userId}` : `api:ip:${req.ip}`;
  },
  handler: rateLimitHandler,
  skip: (req) => {
    // Skip for admin users and health checks
    return req.userData?.role === 'admin' || req.url === '/health';
  }
});

// File upload rate limiting
const fileUploadLimiter = rateLimit({
  store: createStore(),
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 file uploads per minute
  message: {
    error: 'Too many file upload attempts',
    retryAfter: '1 minute'
  },
  keyGenerator: (req) => {
    const userId = req.userData?.userId || req.ip;
    return `upload:${userId}`;
  },
  handler: rateLimitHandler
});

// Password reset rate limiting
const passwordResetLimiter = rateLimit({
  store: createStore(),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 password reset attempts per hour
  message: {
    error: 'Too many password reset attempts',
    retryAfter: '1 hour'
  },
  keyGenerator: (req) => {
    const email = req.body?.email || req.ip;
    return `pwd-reset:${email}`;
  },
  handler: rateLimitHandler
});

// Consultation creation rate limiting
const consultationLimiter = rateLimit({
  store: createStore(),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 consultations per hour per user
  message: {
    error: 'Too many consultation requests',
    retryAfter: '1 hour'
  },
  keyGenerator: (req) => {
    const userId = req.userData?.userId || req.ip;
    return `consultation:${userId}`;
  },
  handler: rateLimitHandler
});

// Feedback submission rate limiting
const feedbackLimiter = rateLimit({
  store: createStore(),
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 3, // 3 feedback submissions per day
  message: {
    error: 'Too many feedback submissions',
    retryAfter: '24 hours'
  },
  keyGenerator: (req) => {
    const userId = req.userData?.userId || req.ip;
    return `feedback:${userId}`;
  },
  handler: rateLimitHandler
});

// Dynamic rate limiter based on user role
const createDynamicLimiter = (options) => {
  return (req, res, next) => {
    const userRole = req.userData?.role || 'guest';
    
    let limits = options.guest || { windowMs: 15 * 60 * 1000, max: 20 };
    
    if (options[userRole]) {
      limits = options[userRole];
    }
    
    const dynamicLimiter = rateLimit({
      store: createStore(),
      windowMs: limits.windowMs,
      max: limits.max,
      keyGenerator: (req) => {
        const userId = req.userData?.userId || req.ip;
        return `dynamic:${userRole}:${userId}`;
      },
      handler: rateLimitHandler
    });
    
    dynamicLimiter(req, res, next);
  };
};

// Export all limiters
module.exports = {
  registrationLimiter,
  loginLimiter,
  strictLoginLimiter,
  sensitiveOperationsLimiter,
  apiLimiter,
  fileUploadLimiter,
  passwordResetLimiter,
  consultationLimiter,
  feedbackLimiter,
  createDynamicLimiter,
  
  // Utility function to create custom limiters
  createCustomLimiter: (options) => {
    return rateLimit({
      store: createStore(),
      handler: rateLimitHandler,
      ...options
    });
  }
};