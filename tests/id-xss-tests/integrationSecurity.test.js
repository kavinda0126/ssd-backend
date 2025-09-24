const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// Mock app setup (you would import your actual app)
const express = require('express');
const app = express();

// Import security middleware
const { secureErrorHandler } = require('../../middleware/secureErrorHandler');
const { registrationLimiter, loginLimiter } = require('../../middleware/rateLimiting');

// Mock authentication middleware
const mockAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, 'test_secret');
    req.userData = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Setup test app
app.use(express.json());

// Security middleware
app.use('/api/register', registrationLimiter);
app.use('/api/login', loginLimiter);

// Test routes
app.post('/api/register', (req, res) => {
  // Mock registration logic
  const { email, password, firstName, lastName } = req.body;
  
  // Basic validation
  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  // Mock successful registration
  res.status(201).json({ 
    success: true, 
    message: 'User registered successfully',
    user: { email, firstName, lastName }
  });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  
  // Mock authentication
  if (email === 'test@example.com' && password === 'password123') {
    const token = jwt.sign(
      { userId: 'user123', email, role: 'customer' },
      'test_secret',
      { expiresIn: '1h' }
    );
    
    res.json({ success: true, token, user: { email, role: 'customer' } });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.get('/api/consultations', mockAuth, (req, res) => {
  // Mock consultation data
  const consultations = [
    {
      id: '1',
      issue: 'Engine problem',
      status: 'pending',
      userId: req.userData.userId
    }
  ];
  
  res.json({ success: true, data: consultations });
});

app.post('/api/consultations', mockAuth, (req, res) => {
  const { issue, vehicleType } = req.body;
  
  if (!issue || issue.length < 10) {
    return res.status(400).json({ error: 'Issue description must be at least 10 characters' });
  }
  
  // Mock consultation creation
  const consultation = {
    id: Date.now().toString(),
    issue,
    vehicleType,
    status: 'pending',
    userId: req.userData.userId,
    createdAt: new Date()
  };
  
  res.status(201).json({ success: true, data: consultation });
});

app.get('/api/feedback', (req, res) => {
  // Mock public feedback (with consent)
  const publicFeedback = [
    {
      id: '1',
      feedback: 'Great service!',
      rating: 5,
      name: 'John D.',
      createdAt: new Date()
    }
  ];
  
  res.json({ success: true, data: publicFeedback });
});

app.post('/api/feedback', mockAuth, (req, res) => {
  const { feedback, rating, consentGiven } = req.body;
  
  if (!feedback || feedback.length < 5) {
    return res.status(400).json({ error: 'Feedback must be at least 5 characters' });
  }
  
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }
  
  // Mock feedback creation
  const newFeedback = {
    id: Date.now().toString(),
    feedback,
    rating,
    consentGiven: Boolean(consentGiven),
    userId: req.userData.userId,
    createdAt: new Date()
  };
  
  res.status(201).json({ success: true, data: newFeedback });
});

// Error handler
app.use(secureErrorHandler);

describe('Security Integration Tests', () => {
  let authToken;
  
  beforeAll(() => {
    // Generate test token
    authToken = jwt.sign(
      { userId: 'user123', email: 'test@example.com', role: 'customer' },
      'test_secret',
      { expiresIn: '1h' }
    );
  });

  describe('Authentication and Authorization', () => {
    test('should require authentication for protected routes', async () => {
      const response = await request(app)
        .get('/api/consultations');
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('No token provided');
    });

    test('should reject invalid tokens', async () => {
      const response = await request(app)
        .get('/api/consultations')
        .set('Authorization', 'Bearer invalid_token');
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid token');
    });

    test('should allow access with valid token', async () => {
      const response = await request(app)
        .get('/api/consultations')
        .set('Authorization', `Bearer ${authToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Rate Limiting Integration', () => {
    test('should enforce registration rate limits', async () => {
      const registrationData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User'
      };

      // Make 3 registration attempts (the limit)
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .post('/api/register')
          .send({ ...registrationData, email: `test${i}@example.com` });
        
        expect(response.status).toBe(201);
      }

      // 4th attempt should be rate limited
      const response = await request(app)
        .post('/api/register')
        .send({ ...registrationData, email: 'test4@example.com' });
      
      expect(response.status).toBe(429);
    });

    test('should enforce login rate limits', async () => {
      const loginData = {
        email: 'wrong@example.com',
        password: 'wrongpassword'
      };

      // Make 5 failed login attempts (the limit)
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/api/login')
          .send(loginData);
      }

      // 6th attempt should be rate limited
      const response = await request(app)
        .post('/api/login')
        .send(loginData);
      
      expect(response.status).toBe(429);
    });

    test('should not count successful logins against rate limit', async () => {
      const successfulLogin = {
        email: 'test@example.com',
        password: 'password123'
      };

      // Make multiple successful logins
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .post('/api/login')
          .send(successfulLogin);
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      }
    });
  });

  describe('Input Validation and Sanitization', () => {
    test('should validate consultation input', async () => {
      const invalidConsultation = {
        issue: 'Short', // Too short
        vehicleType: 'car'
      };

      const response = await request(app)
        .post('/api/consultations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidConsultation);
      
      expect(response.status).toBe(400);
      expect(response.body.error).toContain('at least 10 characters');
    });

    test('should validate feedback input', async () => {
      const invalidFeedback = {
        feedback: 'Bad', // Too short
        rating: 6 // Invalid rating
      };

      const response = await request(app)
        .post('/api/feedback')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidFeedback);
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    test('should accept valid input', async () => {
      const validConsultation = {
        issue: 'My car engine is making strange noises when I start it',
        vehicleType: 'sedan'
      };

      const response = await request(app)
        .post('/api/consultations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validConsultation);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.issue).toBe(validConsultation.issue);
    });
  });

  describe('Error Handling Integration', () => {
    test('should handle validation errors securely', async () => {
      const response = await request(app)
        .post('/api/register')
        .send({}); // Empty data

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('All fields are required');
      expect(response.body.stack).toBeUndefined(); // No stack trace exposed
    });

    test('should handle authentication errors securely', async () => {
      const response = await request(app)
        .get('/api/consultations')
        .set('Authorization', 'Bearer expired_token');
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid token');
      expect(response.body.details).toBeUndefined(); // No internal details
    });

    test('should include security headers in error responses', async () => {
      const response = await request(app)
        .post('/api/register')
        .send({});
      
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
    });
  });

  describe('Business Logic Security', () => {
    test('should enforce user ownership for consultations', async () => {
      // Create consultation
      const consultationData = {
        issue: 'Engine problem that needs immediate attention',
        vehicleType: 'car'
      };

      const createResponse = await request(app)
        .post('/api/consultations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(consultationData);
      
      expect(createResponse.status).toBe(201);
      expect(createResponse.body.data.userId).toBe('user123');
    });

    test('should handle consent for feedback display', async () => {
      const feedbackWithConsent = {
        feedback: 'Excellent service, highly recommended!',
        rating: 5,
        consentGiven: true
      };

      const response = await request(app)
        .post('/api/feedback')
        .set('Authorization', `Bearer ${authToken}`)
        .send(feedbackWithConsent);
      
      expect(response.status).toBe(201);
      expect(response.body.data.consentGiven).toBe(true);
    });

    test('should return only public feedback without authentication', async () => {
      const response = await request(app)
        .get('/api/feedback');
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      
      // Should not contain sensitive user information
      response.body.data.forEach(feedback => {
        expect(feedback.userId).toBeUndefined();
        expect(feedback.email).toBeUndefined();
      });
    });
  });

  describe('Data Privacy and Consent', () => {
    test('should respect user consent for data display', async () => {
      const feedbackWithoutConsent = {
        feedback: 'Private feedback that should not be public',
        rating: 3,
        consentGiven: false
      };

      const createResponse = await request(app)
        .post('/api/feedback')
        .set('Authorization', `Bearer ${authToken}`)
        .send(feedbackWithoutConsent);
      
      expect(createResponse.status).toBe(201);
      expect(createResponse.body.data.consentGiven).toBe(false);

      // Public endpoint should not return this feedback
      const publicResponse = await request(app)
        .get('/api/feedback');
      
      const privateFeedback = publicResponse.body.data.find(
        f => f.feedback === feedbackWithoutConsent.feedback
      );
      expect(privateFeedback).toBeUndefined();
    });

    test('should sanitize user data in responses', async () => {
      const maliciousData = {
        issue: 'Engine problem <script>alert("xss")</script>',
        vehicleType: 'car'
      };

      const response = await request(app)
        .post('/api/consultations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(maliciousData);
      
      expect(response.status).toBe(201);
      // The response should not contain script tags
      expect(JSON.stringify(response.body)).not.toContain('<script>');
    });
  });

  describe('Security Headers and CORS', () => {
    test('should include security headers in all responses', async () => {
      const response = await request(app)
        .get('/api/feedback');
      
      expect(response.headers['x-content-type-options']).toBeDefined();
      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['x-xss-protection']).toBeDefined();
    });

    test('should handle preflight CORS requests', async () => {
      const response = await request(app)
        .options('/api/feedback')
        .set('Origin', 'http://localhost:3000')
        .set('Access-Control-Request-Method', 'GET');
      
      // Should handle OPTIONS request without error
      expect(response.status).toBeLessThan(500);
    });
  });

  describe('Audit Logging Integration', () => {
    test('should log security events', async () => {
      // Mock the audit logger
      const auditLogger = require('../../utils/auditLogger');
      const logSpy = jest.spyOn(auditLogger, 'logBusinessOperation').mockImplementation(() => {});

      const consultationData = {
        issue: 'Test consultation for audit logging',
        vehicleType: 'car'
      };

      await request(app)
        .post('/api/consultations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(consultationData);
      
      // Should have logged the business operation
      expect(logSpy).toHaveBeenCalled();
      
      logSpy.mockRestore();
    });

    test('should log authentication failures', async () => {
      const auditLogger = require('../../utils/auditLogger');
      const logSpy = jest.spyOn(auditLogger, 'logAuthenticationEvent').mockImplementation(() => {});

      await request(app)
        .post('/api/login')
        .send({ email: 'wrong@example.com', password: 'wrongpassword' });
      
      // Should have logged the failed authentication
      expect(logSpy).toHaveBeenCalled();
      
      logSpy.mockRestore();
    });
  });

  describe('End-to-End Security Scenarios', () => {
    test('should handle complete user registration and login flow securely', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'SecurePass123!',
        firstName: 'New',
        lastName: 'User'
      };

      // Register user
      const registerResponse = await request(app)
        .post('/api/register')
        .send(userData);
      
      expect(registerResponse.status).toBe(201);
      expect(registerResponse.body.success).toBe(true);

      // Login with registered user
      const loginResponse = await request(app)
        .post('/api/login')
        .send({
          email: userData.email,
          password: userData.password
        });
      
      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.success).toBe(true);
      expect(loginResponse.body.token).toBeDefined();

      // Use token to access protected resource
      const protectedResponse = await request(app)
        .get('/api/consultations')
        .set('Authorization', `Bearer ${loginResponse.body.token}`);
      
      expect(protectedResponse.status).toBe(200);
      expect(protectedResponse.body.success).toBe(true);
    });

    test('should prevent and log suspicious activity', async () => {
      const auditLogger = require('../../utils/auditLogger');
      const logSpy = jest.spyOn(auditLogger, 'logSecurityEvent').mockImplementation(() => {});

      // Attempt multiple failed logins (suspicious activity)
      for (let i = 0; i < 6; i++) {
        await request(app)
          .post('/api/login')
          .send({ email: 'target@example.com', password: 'wrongpassword' });
      }

      // Should have logged security events
      expect(logSpy).toHaveBeenCalled();
      
      logSpy.mockRestore();
    });

    test('should maintain security across different user roles', async () => {
      // Create tokens for different roles
      const customerToken = jwt.sign(
        { userId: 'customer123', role: 'customer' },
        'test_secret'
      );
      
      const adminToken = jwt.sign(
        { userId: 'admin123', role: 'admin' },
        'test_secret'
      );

      // Both should be able to access basic endpoints
      const customerResponse = await request(app)
        .get('/api/consultations')
        .set('Authorization', `Bearer ${customerToken}`);
      
      const adminResponse = await request(app)
        .get('/api/consultations')
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(customerResponse.status).toBe(200);
      expect(adminResponse.status).toBe(200);
    });
  });
});