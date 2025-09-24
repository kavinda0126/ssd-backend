const { logSecurityEvent, logBusinessOperation, SECURITY_EVENTS } = require('../utils/auditLogger');

class SecurityError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

class BusinessError extends SecurityError {
  constructor(message, details = null) {
    super(message, 400);
    this.details = details;
  }
}

class AuthorizationError extends SecurityError {
  constructor(message = 'Access denied') {
    super(message, 403);
  }
}

class ValidationError extends SecurityError {
  constructor(message, validationErrors = []) {
    super(message, 400);
    this.validationErrors = validationErrors;
  }
}

class RateLimitError extends SecurityError {
  constructor(message = 'Rate limit exceeded') {
    super(message, 429);
  }
}

const secureErrorHandler = (err, req, res, next) => {
  // Extract user information safely
  const userId = req.userData?.userId || 'anonymous';
  const userRole = req.userData?.role || 'unknown';
  
  // Log detailed error internally with security context
  const errorContext = {
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId,
    userRole,
    timestamp: new Date().toISOString(),
    requestId: req.id || generateRequestId()
  };

  // Log error based on severity
  if (err instanceof AuthorizationError) {
    logSecurityEvent(SECURITY_EVENTS.UNAUTHORIZED_ACCESS, {
      ...errorContext,
      severity: 'HIGH',
      resource: extractResourceFromUrl(req.url),
      action: req.method
    });
  } else if (err instanceof RateLimitError) {
    logSecurityEvent(SECURITY_EVENTS.RATE_LIMIT_EXCEEDED, {
      ...errorContext,
      severity: 'MEDIUM',
      endpoint: req.url
    });
  } else if (err.statusCode >= 500) {
    logBusinessOperation(userId, 'ERROR', 'system', {
      ...errorContext,
      severity: 'HIGH',
      errorType: 'SYSTEM_ERROR'
    });
  } else {
    logBusinessOperation(userId, 'ERROR', 'application', {
      ...errorContext,
      severity: 'LOW',
      errorType: 'APPLICATION_ERROR'
    });
  }

  // Determine error response based on type and environment
  let statusCode = 500;
  let message = 'Internal server error';
  let details = null;
  let errorCode = 'INTERNAL_ERROR';

  if (err instanceof BusinessError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
    errorCode = 'BUSINESS_ERROR';
  } else if (err instanceof AuthorizationError) {
    statusCode = err.statusCode;
    message = 'Access denied';
    errorCode = 'AUTHORIZATION_ERROR';
  } else if (err instanceof ValidationError) {
    statusCode = err.statusCode;
    message = 'Validation failed';
    details = err.validationErrors;
    errorCode = 'VALIDATION_ERROR';
  } else if (err instanceof RateLimitError) {
    statusCode = err.statusCode;
    message = 'Too many requests';
    errorCode = 'RATE_LIMIT_ERROR';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Data validation failed';
    errorCode = 'MONGOOSE_VALIDATION_ERROR';
    // Extract mongoose validation errors safely
    if (err.errors && process.env.NODE_ENV === 'development') {
      details = Object.keys(err.errors).map(key => ({
        field: key,
        message: err.errors[key].message
      }));
    }
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid data format';
    errorCode = 'CAST_ERROR';
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'Resource already exists';
    errorCode = 'DUPLICATE_ERROR';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
    errorCode = 'JWT_ERROR';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token expired';
    errorCode = 'JWT_EXPIRED_ERROR';
  } else if (err.name === 'MongoError' || err.name === 'MongoServerError') {
    statusCode = 500;
    message = 'Database operation failed';
    errorCode = 'DATABASE_ERROR';
  }

  // Security event logging for suspicious errors
  if (statusCode === 403 || statusCode === 401) {
    logSecurityEvent(SECURITY_EVENTS.UNAUTHORIZED_ACCESS, {
      ip: req.ip,
      url: req.url,
      userAgent: req.get('User-Agent'),
      userId,
      statusCode,
      errorCode
    });
  }

  // Construct safe error response
  const errorResponse = {
    success: false,
    error: {
      message,
      code: errorCode,
      statusCode,
      timestamp: new Date().toISOString(),
      requestId: errorContext.requestId
    }
  };

  // Include details only for specific error types and environments
  if (details && (
    process.env.NODE_ENV === 'development' || 
    err instanceof BusinessError || 
    err instanceof ValidationError
  )) {
    errorResponse.error.details = details;
  }

  // Add retry information for rate limiting
  if (err instanceof RateLimitError && err.retryAfter) {
    errorResponse.error.retryAfter = err.retryAfter;
  }

  // Set security headers
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block'
  });

  res.status(statusCode).json(errorResponse);
};

// Utility functions
const generateRequestId = () => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};

const extractResourceFromUrl = (url) => {
  const parts = url.split('/');
  return parts[2] || 'unknown'; // Assuming /api/resource/id format
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logSecurityEvent(SECURITY_EVENTS.SUSPICIOUS_ACTIVITY, {
    event: 'UNHANDLED_PROMISE_REJECTION',
    reason: reason.toString(),
    severity: 'HIGH',
    timestamp: new Date().toISOString()
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logSecurityEvent(SECURITY_EVENTS.SUSPICIOUS_ACTIVITY, {
    event: 'UNCAUGHT_EXCEPTION',
    error: error.message,
    stack: error.stack,
    severity: 'CRITICAL',
    timestamp: new Date().toISOString()
  });
  
  // Graceful shutdown
  process.exit(1);
});

module.exports = {
  secureErrorHandler,
  SecurityError,
  BusinessError,
  AuthorizationError,
  ValidationError,
  RateLimitError
};