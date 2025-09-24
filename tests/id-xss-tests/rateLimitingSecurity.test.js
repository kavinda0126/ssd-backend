const request = require('supertest');
const express = require('express');
const {
  registrationLimiter,
  loginLimiter,
  strictLoginLimiter,
  sensitiveOperationsLimiter,
  apiLimiter,
  consultationLimiter,
  feedbackLimiter
} = require('../../middleware/rateLimiting');

// Create test app
const createTestApp = (limiter) => {
  const app = express();
  app.use(express.json());
  
  // Add the rate limiter
  app.use(limiter);
  
  // Test endpoint
  app.post('/test', (req, res) => {
    res.json({ success: true, message: 'Request successful' });
  });
  
  // Error handler
  app.use((err, req, res, next) => {
    if (err.statusCode === 429) {
      res.status(429).json({
        success: false,
        error: err.message,
        retryAfter: err.retryAfter
      });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  return app;
};

describe('Rate Limiting Security Tests', () => {
  describe('Registration Rate Limiting', () => {
    let app;
    
    beforeEach(() => {
      app = createTestApp(registrationLimiter);
    });

    test('should allow requests within limit', async () => {
      const response = await request(app)
        .post('/test')
        .send({ email: 'test@example.com', password: 'password123' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    test('should block excessive registration attempts', async () => {
      // Make 3 requests (the limit)
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/test')
          .send({ email: `test${i}@example.com`, password: 'password123' });
      }
      
      // 4th request should be blocked
      const response = await request(app)
        .post('/test')
        .send({ email: 'test4@example.com', password: 'password123' });
      
      expect(response.status).toBe(429);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Rate limit exceeded');
    });

    test('should include retry-after information', async () => {
      // Exceed the limit
      for (let i = 0; i < 4; i++) {
        await request(app)
          .post('/test')
          .send({ email: `test${i}@example.com`, password: 'password123' });
      }
      
      const response = await request(app)
        .post('/test')
        .send({ email: 'test5@example.com', password: 'password123' });
      
      expect(response.status).toBe(429);
      expect(response.body.retryAfter).toBeDefined();
    });
  });

  describe('Login Rate Limiting', () => {
    let app;
    
    beforeEach(() => {
      app = createTestApp(loginLimiter);
    });

    test('should allow multiple successful login attempts', async () => {
      // Simulate successful logins (these shouldn't count against the limit)
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .post('/test')
          .send({ email: 'test@example.com', password: 'correctpassword' });
        
        expect(response.status).toBe(200);
      }
    });

    test('should block excessive failed login attempts', async () => {
      // Make 5 failed attempts (the limit)
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/test')
          .send({ email: 'test@example.com', password: 'wrongpassword' });
      }
      
      // 6th attempt should be blocked
      const response = await request(app)
        .post('/test')
        .send({ email: 'test@example.com', password: 'wrongpassword' });
      
      expect(response.status).toBe(429);
      expect(response.body.error).toContain('Too many login attempts');
    });

    test('should use different keys for different emails', async () => {
      // Make 5 attempts for one email
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/test')
          .send({ email: 'test1@example.com', password: 'wrongpassword' });
      }
      
      // Different email should still work
      const response = await request(app)
        .post('/test')
        .send({ email: 'test2@example.com', password: 'wrongpassword' });
      
      expect(response.status).toBe(200);
    });
  });

  describe('Sensitive Operations Rate Limiting', () => {
    let app;
    
    beforeEach(() => {
      app = createTestApp(sensitiveOperationsLimiter);
      
      // Mock user data middleware
      app.use((req, res, next) => {
        req.userData = { userId: 'user123', role: 'customer' };
        next();
      });
    });

    test('should allow requests within limit', async () => {
      for (let i = 0; i < 5; i++) {
        const response = await request(app)
          .post('/test')
          .send({ salary: 50000 });
        
        expect(response.status).toBe(200);
      }
    });

    test('should block excessive sensitive operations', async () => {
      // Make 10 requests (the limit)
      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/test')
          .send({ salary: 50000 + i });
      }
      
      // 11th request should be blocked
      const response = await request(app)
        .post('/test')
        .send({ salary: 60000 });
      
      expect(response.status).toBe(429);
      expect(response.body.error).toContain('Rate limit exceeded for sensitive operations');
    });

    test('should bypass rate limiting for admin users', async () => {
      // Create app with admin user
      const adminApp = createTestApp(sensitiveOperationsLimiter);
      adminApp.use((req, res, next) => {
        req.userData = { userId: 'admin123', role: 'admin' };
        next();
      });
      
      // Make more than 10 requests as admin
      for (let i = 0; i < 15; i++) {
        const response = await request(adminApp)
          .post('/test')
          .send({ salary: 50000 + i });
        
        expect(response.status).toBe(200);
      }
    });
  });

  describe('API General Rate Limiting', () => {
    let app;
    
    beforeEach(() => {
      app = createTestApp(apiLimiter);
    });

    test('should allow many requests within limit', async () => {
      for (let i = 0; i < 50; i++) {
        const response = await request(app)
          .post('/test')
          .send({ data: `request${i}` });
        
        expect(response.status).toBe(200);
      }
    });

    test('should block after exceeding API limit', async () => {
      // Make 100 requests (the limit)
      for (let i = 0; i < 100; i++) {
        await request(app)
          .post('/test')
          .send({ data: `request${i}` });
      }
      
      // 101st request should be blocked
      const response = await request(app)
        .post('/test')
        .send({ data: 'excess_request' });
      
      expect(response.status).toBe(429);
      expect(response.body.error).toContain('Too many API requests');
    });

    test('should use different limits for authenticated users', async () => {
      const authApp = createTestApp(apiLimiter);
      authApp.use((req, res, next) => {
        req.userData = { userId: 'user123', role: 'customer' };
        next();
      });
      
      // Authenticated users should have the same limit but tracked by userId
      for (let i = 0; i < 50; i++) {
        const response = await request(authApp)
          .post('/test')
          .send({ data: `request${i}` });
        
        expect(response.status).toBe(200);
      }
    });
  });

  describe('Consultation Rate Limiting', () => {
    let app;
    
    beforeEach(() => {
      app = createTestApp(consultationLimiter);
      app.use((req, res, next) => {
        req.userData = { userId: 'user123', role: 'customer' };
        next();
      });
    });

    test('should allow consultations within hourly limit', async () => {
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .post('/test')
          .send({ 
            issue: `Issue ${i}`,
            vehicleType: 'car'
          });
        
        expect(response.status).toBe(200);
      }
    });

    test('should block excessive consultation requests', async () => {
      // Make 5 consultation requests (the limit)
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/test')
          .send({ 
            issue: `Issue ${i}`,
            vehicleType: 'car'
          });
      }
      
      // 6th request should be blocked
      const response = await request(app)
        .post('/test')
        .send({ 
          issue: 'Excess consultation',
          vehicleType: 'car'
        });
      
      expect(response.status).toBe(429);
      expect(response.body.error).toContain('Too many consultation requests');
    });
  });

  describe('Feedback Rate Limiting', () => {
    let app;
    
    beforeEach(() => {
      app = createTestApp(feedbackLimiter);
      app.use((req, res, next) => {
        req.userData = { userId: 'user123', role: 'customer' };
        next();
      });
    });

    test('should allow feedback within daily limit', async () => {
      for (let i = 0; i < 2; i++) {
        const response = await request(app)
          .post('/test')
          .send({ 
            feedback: `Great service ${i}`,
            rating: 5
          });
        
        expect(response.status).toBe(200);
      }
    });

    test('should block excessive feedback submissions', async () => {
      // Make 3 feedback submissions (the limit)
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/test')
          .send({ 
            feedback: `Feedback ${i}`,
            rating: 5
          });
      }
      
      // 4th request should be blocked
      const response = await request(app)
        .post('/test')
        .send({ 
          feedback: 'Excess feedback',
          rating: 5
        });
      
      expect(response.status).toBe(429);
      expect(response.body.error).toContain('Too many feedback submissions');
    });
  });

  describe('Rate Limiting Headers', () => {
    let app;
    
    beforeEach(() => {
      app = createTestApp(registrationLimiter);
    });

    test('should include rate limiting headers', async () => {
      const response = await request(app)
        .post('/test')
        .send({ email: 'test@example.com' });
      
      expect(response.headers['x-ratelimit-limit']).toBeDefined();
      expect(response.headers['x-ratelimit-remaining']).toBeDefined();
      expect(response.headers['x-ratelimit-reset']).toBeDefined();
    });

    test('should update remaining count with each request', async () => {
      const response1 = await request(app)
        .post('/test')
        .send({ email: 'test1@example.com' });
      
      const response2 = await request(app)
        .post('/test')
        .send({ email: 'test2@example.com' });
      
      const remaining1 = parseInt(response1.headers['x-ratelimit-remaining']);
      const remaining2 = parseInt(response2.headers['x-ratelimit-remaining']);
      
      expect(remaining2).toBe(remaining1 - 1);
    });
  });

  describe('Rate Limiting Error Handling', () => {
    let app;
    
    beforeEach(() => {
      app = createTestApp(registrationLimiter);
    });

    test('should return proper error structure when rate limited', async () => {
      // Exceed the limit
      for (let i = 0; i < 4; i++) {
        await request(app)
          .post('/test')
          .send({ email: `test${i}@example.com` });
      }
      
      const response = await request(app)
        .post('/test')
        .send({ email: 'test5@example.com' });
      
      expect(response.status).toBe(429);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('retryAfter');
      expect(typeof response.body.retryAfter).toBe('number');
    });

    test('should log security events when rate limited', async () => {
      // This would require mocking the audit logger
      const auditLogger = require('../../utils/auditLogger');
      const logSpy = jest.spyOn(auditLogger, 'logRateLimitEvent').mockImplementation(() => {});
      
      // Exceed the limit
      for (let i = 0; i < 4; i++) {
        await request(app)
          .post('/test')
          .send({ email: `test${i}@example.com` });
      }
      
      expect(logSpy).toHaveBeenCalled();
      
      logSpy.mockRestore();
    });
  });

  describe('Rate Limiting Key Generation', () => {
    test('should generate different keys for different IPs', async () => {
      const app1 = createTestApp(registrationLimiter);
      const app2 = createTestApp(registrationLimiter);
      
      // Simulate different IPs by using different apps
      // In real scenario, this would be handled by the rate limiter's key generation
      
      // Make requests from "different IPs"
      for (let i = 0; i < 3; i++) {
        const response1 = await request(app1)
          .post('/test')
          .set('X-Forwarded-For', '192.168.1.1')
          .send({ email: `test${i}@example.com` });
        
        const response2 = await request(app2)
          .post('/test')
          .set('X-Forwarded-For', '192.168.1.2')
          .send({ email: `test${i}@example.com` });
        
        expect(response1.status).toBe(200);
        expect(response2.status).toBe(200);
      }
    });

    test('should combine IP and user agent for registration limiting', async () => {
      const app = createTestApp(registrationLimiter);
      
      // Same IP, different user agents should have separate limits
      for (let i = 0; i < 3; i++) {
        await request(app)
          .post('/test')
          .set('User-Agent', 'Browser1')
          .send({ email: `test${i}@example.com` });
      }
      
      // Different user agent should still work
      const response = await request(app)
        .post('/test')
        .set('User-Agent', 'Browser2')
        .send({ email: 'test@example.com' });
      
      expect(response.status).toBe(200);
    });
  });
});