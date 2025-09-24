const winston = require('winston');
const path = require('path');

// Create logs directory if it doesn't exist
const fs = require('fs');
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Custom format for audit logs
const auditFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    return JSON.stringify({
      timestamp,
      level: level.toUpperCase(),
      message,
      ...meta
    });
  })
);

// Create audit logger
const auditLog = winston.createLogger({
  level: 'info',
  format: auditFormat,
  defaultMeta: { service: 'neotech-audit' },
  transports: [
    // Error logs
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Security audit logs
    new winston.transports.File({
      filename: path.join(logsDir, 'security-audit.log'),
      level: 'warn',
      maxsize: 5242880, // 5MB
      maxFiles: 10,
    }),
    // General audit logs
    new winston.transports.File({
      filename: path.join(logsDir, 'audit.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 10,
    })
  ]
});

// Add console logging in development
if (process.env.NODE_ENV !== 'production') {
  auditLog.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Security event types
const SECURITY_EVENTS = {
  UNAUTHORIZED_ACCESS: 'UNAUTHORIZED_ACCESS_ATTEMPT',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  SUSPICIOUS_ACTIVITY: 'SUSPICIOUS_ACTIVITY',
  DATA_ACCESS: 'SENSITIVE_DATA_ACCESS',
  AUTHENTICATION_FAILURE: 'AUTHENTICATION_FAILURE',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  DATA_MODIFICATION: 'SENSITIVE_DATA_MODIFICATION'
};

// Enhanced logging methods
const logSecurityEvent = (eventType, details = {}) => {
  auditLog.warn('Security event detected', {
    event: eventType,
    severity: 'HIGH',
    ...details,
    timestamp: new Date().toISOString()
  });
};

const logDataAccess = (userId, resource, action, details = {}) => {
  auditLog.info('Data access logged', {
    event: SECURITY_EVENTS.DATA_ACCESS,
    userId,
    resource,
    action,
    ...details,
    timestamp: new Date().toISOString()
  });
};

const logBusinessOperation = (userId, operation, resource, details = {}) => {
  auditLog.info('Business operation logged', {
    userId,
    operation,
    resource,
    ...details,
    timestamp: new Date().toISOString()
  });
};

const logAuthenticationEvent = (userId, event, success, details = {}) => {
  const level = success ? 'info' : 'warn';
  auditLog[level]('Authentication event', {
    event: success ? 'AUTHENTICATION_SUCCESS' : SECURITY_EVENTS.AUTHENTICATION_FAILURE,
    userId,
    success,
    ...details,
    timestamp: new Date().toISOString()
  });
};

const logRateLimitEvent = (ip, endpoint, details = {}) => {
  auditLog.warn('Rate limit exceeded', {
    event: SECURITY_EVENTS.RATE_LIMIT_EXCEEDED,
    ip,
    endpoint,
    severity: 'MEDIUM',
    ...details,
    timestamp: new Date().toISOString()
  });
};

// Export enhanced logger with additional methods
module.exports = {
  ...auditLog,
  SECURITY_EVENTS,
  logSecurityEvent,
  logDataAccess,
  logBusinessOperation,
  logAuthenticationEvent,
  logRateLimitEvent
};