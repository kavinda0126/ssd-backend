const request = require('supertest');
const express = require('express');
const {
  secureErrorHandler,
  SecurityError,
  BusinessError,
  AuthorizationError,
  ValidationError,
  RateLimitError
} = require('../../middleware/secureErrorHandler');

// Create test app
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  
  // Mock user data middleware
  app.use((req, res, next) => {
    req.userData = { userId: 'user123', role: 'customer' };
    req.ip = '192.168.1.1';
    next();
  });
  
  // Test endpoints that throw different types of errors
  app.get('/business-error', (req, res, next) => {
    next(new BusinessError('Invalid business data', ['Field is required']));
  });
  
  app.get('/auth-error', (req, res, next) => {
    next(new AuthorizationError('Access denied to resource'));
  });
  
  app.get('/validation-error', (req, res, next) => {
    next(new ValidationError('Validation failed', [
      { field: 'email', message: 'Invalid email format' },
      { field: 'password', message: 'Password too short' }
    ]));
  });
  
  app.get('/rate-limit-error', (req, res, next) => {
    const error = new RateLimitError('Too many requests');
    error.retryAfter = 300;
    next(error);
  });
  
  app.get('/generic-error', (req, res, next) => {
    next(new Error('Internal system error'));
  });
  
  app.get('/mongoose-validation', (req, res, next) => {
    const error = new Error('Validation failed');
    error.name = 'ValidationError';
    error.errors = {
      email: { message: 'Email is required' },
      name: { message: 'Name is too short' }
    };
    next(error);
  });
  
  app.get('/mongoose-cast', (req, res, next) => {
    const error = new Error('Cast to ObjectId failed');
    error.name = 'CastError';
    next(error);
  });
  
  app.get('/duplicate-key', (req, res, next) => {
    const error = new Error('Duplicate key error');
    error.code = 11000;
    next(error);
  });
  
  app.get('/jwt-error', (req, res, next) => {
    const error = new Error('Invalid token');
    error.name = 'JsonWebTokenError';
    next(error);
  });
  
  app.get('/jwt-expired', (req, res, next) => {
    const error = new Error('Token expired');
    error.name = 'TokenExpiredError';
    next(error);
  });
  
  // Use the secure error handler
  app.use(secureErrorHandler);
  
  return app;
};

describe('Secure Error Handling Tests', () => {
  let app;
  let consoleSpy;
  
  beforeEach(() => {
    app = createTestApp();
    // Mock console.error to prevent test output pollution
    consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  
  afterEach(() => {
    consoleSpy.mockRestore();
  });

  describe('Business Error Handling', () => {
    test('should handle BusinessError with proper status and details', async () => {
      const response = await request(app).get('/business-error');
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Invalid business data');
      expect(response.body.error.code).toBe('BUSINESS_ERROR');
      expect(response.body.error.details).toEqual(['Field is required']);
      expect(response.body.error.timestamp).toBeDefined();
      expect(response.body.error.requestId).toBeDefined();
    });

    test('should include security headers in error responses', async () => {
      const response = await request(app).get('/business-error');
      
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
    });
  });

  describe('Authorization Error Handling', () => {
    test('should handle AuthorizationError with generic message', async () => {
      const response = await request(app).get('/auth-error');
      
      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Access denied');
      expect(response.body.error.code).toBe('AUTHORIZATION_ERROR');
      expect(response.body.error.details).toBeUndefined();
    });

    test('should not expose internal authorization details', async () => {
      const response = await request(app).get('/auth-error');
      
      // Should not contain the original detailed message
      expect(response.body.error.message).not.toContain('Access denied to resource');
      expect(response.body.error.message).toBe('Access denied');
    });
  });

  describe('Validation Error Handling', () => {
    test('should handle ValidationError with validation details', async () => {
      const response = await request(app).get('/validation-error');
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Validation failed');
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toEqual([
        { field: 'email', message: 'Invalid email format' },
        { field: 'password', message: 'Password too short' }
      ]);
    });
  });

  describe('Rate Limit Error Handling', () => {
    test('should handle RateLimitError with retry information', async () => {
      const response = await request(app).get('/rate-limit-error');
      
      expect(response.status).toBe(429);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Too many requests');
      expect(response.body.error.code).toBe('RATE_LIMIT_ERROR');
      expect(response.body.error.retryAfter).toBe(300);
    });
  });

  describe('Generic Error Handling', () => {
    test('should handle generic errors without exposing details', async () => {
      const response = await request(app).get('/generic-error');
      
      expect(response.status).toBe(500);
      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toBe('Internal server error');
      expect(response.body.error.code).toBe('INTERNAL_ERROR');
      expect(response.body.error.details).toBeUndefined();
    });

    test('should not expose internal error messages in production', async () => {
      // Mock production environment
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      const response = await request(app).get('/generic-error');
      
      expect(response.body.error.message).toBe('Internal server error');
      expect(response.body.error.message).not.toContain('Internal system error');
      
      // Restore environment
      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('Mongoose Error Handling', () => {
    test('should handle Mongoose ValidationError', async () => {
      const response = await request(app).get('/mongoose-validation');
      
      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe('Data validation failed');
      expect(response.body.error.code).toBe('MONGOOSE_VALIDATION_ERROR');
    });

    test('should handle Mongoose CastError', async () => {
      const response = await request(app).get('/mongoose-cast');
      
      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe('Invalid data format');
      expect(response.body.error.code).toBe('CAST_ERROR');
    });

    test('should handle duplicate key errors', async () => {
      const response = await request(app).get('/duplicate-key');
      
      expect(response.status).toBe(409);
      expect(response.body.error.message).toBe('Resource already exists');
      expect(response.body.error.code).toBe('DUPLICATE_ERROR');
    });
  });

  describe('JWT Error Handling', () => {
    test('should handle JWT validation errors', async () => {
      const response = await request(app).get('/jwt-error');
      
      expect(response.status).toBe(401);
      expect(response.body.error.message).toBe('Invalid authentication token');
      expect(response.body.error.code).toBe('JWT_ERROR');
    });

    test('should handle JWT expiration errors', async () => {
      const response = await request(app).get('/jwt-expired');
      
      expect(response.status).toBe(401);
      expect(response.body.error.message).toBe('Authentication token expired');
      expect(response.body.error.code).toBe('JWT_EXPIRED_ERROR');
    });
  });

  describe('Error Logging', () => {
    test('should log detailed error information internally', async () => {
      // Mock the audit logger
      const auditLogger = require('../../utils/auditLogger');
      const logSpy = jest.spyOn(auditLogger, 'error').mockImplementation(() => {});
      
      await request(app).get('/generic-error');
      
      expect(logSpy).toHaveBeenCalledWith(
        'Application error occurred',
        expect.objectContaining({
          error: 'Internal system error',
          url: '/generic-error',
          method: 'GET',
          ip: '192.168.1.1',
          userId: 'user123'
        })
      );
      
      logSpy.mockRestore();
    });

    test('should log security events for authorization errors', async () => {
      const auditLogger = require('../../utils/auditLogger');
      const logSpy = jest.spyOn(auditLogger, 'logSecurityEvent').mockImplementation(() => {});
      
      await request(app).get('/auth-error');
      
      expect(logSpy).toHaveBeenCalledWith(
        'UNAUTHORIZED_ACCESS_ATTEMPT',
        expect.objectContaining({
          ip: '192.168.1.1',
          url: '/auth-error',
          userId: 'user123'
        })
      );
      
      logSpy.mockRestore();
    });
  });

  describe('Error Response Structure', () => {
    test('should have consistent error response structure', async () => {
      const response = await request(app).get('/business-error');
      
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('statusCode');
      expect(response.body.error).toHaveProperty('timestamp');
      expect(response.body.error).toHaveProperty('requestId');
    });

    test('should generate unique request IDs', async () => {
      const response1 = await request(app).get('/business-error');
      const response2 = await request(app).get('/business-error');
      
      expect(response1.body.error.requestId).toBeDefined();
      expect(response2.body.error.requestId).toBeDefined();
      expect(response1.body.error.requestId).not.toBe(response2.body.error.requestId);
    });

    test('should include timestamp in ISO format', async () => {
      const response = await request(app).get('/business-error');
      
      const timestamp = response.body.error.timestamp;
      expect(timestamp).toBeDefined();
      expect(new Date(timestamp).toISOString()).toBe(timestamp);
    });
  });

  describe('Information Leakage Prevention', () => {
    test('should not expose stack traces in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      const response = await request(app).get('/generic-error');
      
      expect(response.body.error.stack).toBeUndefined();
      expect(response.body.stack).toBeUndefined();
      
      process.env.NODE_ENV = originalEnv;
    });

    test('should not expose internal error details for system errors', async () => {
      const response = await request(app).get('/generic-error');
      
      expect(response.body.error.message).not.toContain('Internal system error');
      expect(response.body.error.message).toBe('Internal server error');
    });

    test('should sanitize error messages for security', async () => {
      const response = await request(app).get('/auth-error');
      
      // Should not expose the specific resource that was denied
      expect(response.body.error.message).toBe('Access denied');
      expect(response.body.error.message).not.toContain('resource');
    });
  });

  describe('Error Handler Edge Cases', () => {
    test('should handle errors without userData', async () => {
      const appWithoutAuth = express();
      appWithoutAuth.get('/test', (req, res, next) => {
        next(new BusinessError('Test error'));
      });
      appWithoutAuth.use(secureErrorHandler);
      
      const response = await request(appWithoutAuth).get('/test');
      
      expect(response.status).toBe(400);
      expect(response.body.error.message).toBe('Test error');
    });

    test('should handle null or undefined errors gracefully', async () => {
      const appWithNullError = express();
      appWithNullError.get('/test', (req, res, next) => {
        next(null);
      });
      appWithNullError.use(secureErrorHandler);
      
      const response = await request(appWithNullError).get('/test');
      
      // Should not crash, might return 404 or continue to next middleware
      expect(response.status).toBeDefined();
    });

    test('should handle errors with circular references', async () => {
      const appWithCircular = express();
      appWithCircular.get('/test', (req, res, next) => {
        const error = new Error('Circular error');
        error.circular = error; // Create circular reference
        next(error);
      });
      appWithCircular.use(secureErrorHandler);
      
      const response = await request(appWithCircular).get('/test');
      
      expect(response.status).toBe(500);
      expect(response.body.error.message).toBe('Internal server error');
    });
  });
});