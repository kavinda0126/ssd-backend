const helmet = require('helmet');

/**
 * Security headers middleware using Helmet.js
 * Implements comprehensive security headers to prevent XSS and other attacks
 */
const securityHeaders = helmet({
  // Content Security Policy
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'", 
        "'unsafe-inline'", // Required for React inline scripts
        "https://cdnjs.cloudflare.com", // For external libraries
        "https://cdn.jsdelivr.net"
      ],
      styleSrc: [
        "'self'", 
        "'unsafe-inline'", // Required for React inline styles
        "https://fonts.googleapis.com",
        "https://cdnjs.cloudflare.com"
      ],
      fontSrc: [
        "'self'", 
        "https://fonts.gstatic.com",
        "https://cdnjs.cloudflare.com"
      ],
      imgSrc: [
        "'self'", 
        "data:", 
        "https:",
        "blob:" // For generated images
      ],
      connectSrc: [
        "'self'",
        "https://api.payhere.lk", // Payment gateway
        "wss:" // WebSocket connections
      ],
      frameSrc: ["'none'"], // Prevent framing
      objectSrc: ["'none'"], // Prevent object/embed
      mediaSrc: ["'self'"],
      workerSrc: ["'self'", "blob:"],
      childSrc: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: []
    },
    reportOnly: false // Set to true for testing, false for enforcement
  },

  // Cross-Origin Embedder Policy
  crossOriginEmbedderPolicy: false, // Disabled to avoid breaking existing functionality

  // Cross-Origin Opener Policy
  crossOriginOpenerPolicy: { policy: "same-origin" },

  // Cross-Origin Resource Policy
  crossOriginResourcePolicy: { policy: "cross-origin" },

  // DNS Prefetch Control
  dnsPrefetchControl: { allow: false },

  // Expect Certificate Transparency
  expectCt: {
    maxAge: 86400,
    enforce: true
  },

  // Feature Policy / Permissions Policy
  permissionsPolicy: {
    camera: [],
    microphone: [],
    geolocation: ["'self'"],
    payment: ["'self'"]
  },

  // Hide X-Powered-By header
  hidePoweredBy: true,

  // HTTP Strict Transport Security
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  },

  // IE No Open
  ieNoOpen: true,

  // No Sniff
  noSniff: true,

  // Origin Agent Cluster
  originAgentCluster: true,

  // Referrer Policy
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },

  // X-Frame-Options
  frameguard: { action: 'deny' },

  // X-XSS-Protection
  xssFilter: true
});

/**
 * Additional custom security headers
 */
const additionalSecurityHeaders = (req, res, next) => {
  // Additional security headers not covered by Helmet
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  next();
};

/**
 * CSP violation reporting endpoint
 */
const cspViolationReporter = (req, res, next) => {
  if (req.path === '/csp-violation-report' && req.method === 'POST') {
    console.error('CSP Violation Report:', {
      timestamp: new Date().toISOString(),
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      violation: req.body
    });
    
    res.status(204).end();
    return;
  }
  next();
};

module.exports = {
  securityHeaders,
  additionalSecurityHeaders,
  cspViolationReporter
};