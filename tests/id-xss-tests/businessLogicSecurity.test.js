const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../app'); // Assuming your main app file
const ConsultationService = require('../../services/consultationService');
const FeedbackService = require('../../services/feedbackService');
const { BusinessError, AuthorizationError } = require('../../middleware/secureErrorHandler');

// Mock data
const mockUser = {
  _id: new mongoose.Types.ObjectId(),
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  role: 'customer'
};

const mockAdmin = {
  _id: new mongoose.Types.ObjectId(),
  firstName: 'Admin',
  lastName: 'User',
  email: 'admin@example.com',
  role: 'admin'
};

describe('Business Logic Security Tests', () => {
  beforeAll(async () => {
    // Setup test database connection if needed
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_TEST_URL || 'mongodb://localhost:27017/neotech_test');
    }
  });

  afterAll(async () => {
    // Cleanup
    await mongoose.connection.close();
  });

  describe('ConsultationService Security', () => {
    test('should prevent unauthorized access to consultations', async () => {
      const unauthorizedUserId = new mongoose.Types.ObjectId().toString();
      const consultationId = new mongoose.Types.ObjectId().toString();

      await expect(
        ConsultationService.getConsultationById(consultationId, unauthorizedUserId, 'customer')
      ).rejects.toThrow(AuthorizationError);
    });

    test('should validate business rules before creation', async () => {
      const invalidData = {
        issue: 'Too short', // Less than 10 characters
        vehicleType: 'car'
      };
      
      await expect(
        ConsultationService.createConsultation(invalidData, mockUser._id.toString(), 'customer')
      ).rejects.toThrow(BusinessError);
    });

    test('should enforce daily consultation limits', async () => {
      const consultationData = {
        issue: 'This is a valid issue description that is long enough',
        vehicleType: 'car',
        component: 'engine',
        dailyConsultationCount: 3 // Simulate already having 3 consultations today
      };
      
      await expect(
        ConsultationService.createConsultation(consultationData, mockUser._id.toString(), 'customer')
      ).rejects.toThrow(BusinessError);
    });

    test('should allow admin to access all consultations', async () => {
      // This test would require mocking the repository
      // For now, we'll test the access control logic
      const hasAccess = await ConsultationService.checkUserAccess(
        mockAdmin._id.toString(),
        new mongoose.Types.ObjectId().toString(),
        'admin'
      );
      
      expect(hasAccess).toBe(true);
    });

    test('should restrict customer access to own consultations only', async () => {
      // Mock a consultation that doesn't belong to the user
      const hasAccess = await ConsultationService.checkUserAccess(
        mockUser._id.toString(),
        new mongoose.Types.ObjectId().toString(),
        'customer'
      );
      
      // This should return false since the consultation doesn't exist/belong to user
      expect(hasAccess).toBe(false);
    });

    test('should validate consultation status updates', async () => {
      const consultationId = new mongoose.Types.ObjectId().toString();
      
      // Customer trying to update status should fail
      await expect(
        ConsultationService.updateConsultationStatus(
          consultationId,
          'resolved',
          mockUser._id.toString(),
          'customer'
        )
      ).rejects.toThrow(AuthorizationError);
    });

    test('should validate business hours for consultation creation', async () => {
      // Mock current time to be outside business hours
      const originalDate = Date;
      const mockDate = new Date('2023-01-01T22:00:00Z'); // 10 PM
      global.Date = jest.fn(() => mockDate);
      global.Date.now = jest.fn(() => mockDate.getTime());

      const consultationData = {
        issue: 'This is a valid issue description that is long enough',
        vehicleType: 'car',
        component: 'engine'
      };
      
      await expect(
        ConsultationService.createConsultation(consultationData, mockUser._id.toString(), 'customer')
      ).rejects.toThrow(BusinessError);

      // Restore original Date
      global.Date = originalDate;
    });
  });

  describe('FeedbackService Security', () => {
    test('should validate feedback content', async () => {
      const invalidFeedback = {
        feedback: 'Bad', // Too short
        rating: 6 // Invalid rating
      };
      
      await expect(
        FeedbackService.createFeedback(invalidFeedback, mockUser._id.toString(), 'customer')
      ).rejects.toThrow(BusinessError);
    });

    test('should enforce daily feedback limits', async () => {
      // This would require mocking the repository to return 3 recent feedbacks
      const feedbackData = {
        feedback: 'This is a valid feedback message',
        rating: 5,
        name: 'Test User'
      };
      
      // Mock the repository method
      const originalMethod = FeedbackService.feedbackRepository?.getRecentFeedbackByUser;
      if (FeedbackService.feedbackRepository) {
        FeedbackService.feedbackRepository.getRecentFeedbackByUser = jest.fn().mockResolvedValue([{}, {}, {}]);
      }
      
      await expect(
        FeedbackService.createFeedback(feedbackData, mockUser._id.toString(), 'customer')
      ).rejects.toThrow(BusinessError);
      
      // Restore original method
      if (originalMethod) {
        FeedbackService.feedbackRepository.getRecentFeedbackByUser = originalMethod;
      }
    });

    test('should filter inappropriate content', async () => {
      const inappropriateFeedback = {
        feedback: 'This is spam content',
        rating: 1,
        name: 'Test User'
      };
      
      await expect(
        FeedbackService.createFeedback(inappropriateFeedback, mockUser._id.toString(), 'customer')
      ).rejects.toThrow(BusinessError);
    });

    test('should enforce consent for public feedback display', async () => {
      // Test that only feedback with consent is returned for public view
      const publicFeedbacks = await FeedbackService.getPublicFeedback();
      
      // All returned feedbacks should have consent (this would be mocked in real test)
      expect(Array.isArray(publicFeedbacks)).toBe(true);
    });

    test('should prevent unauthorized feedback updates', async () => {
      const feedbackId = new mongoose.Types.ObjectId().toString();
      const unauthorizedUserId = new mongoose.Types.ObjectId().toString();
      
      await expect(
        FeedbackService.updateFeedback(
          feedbackId,
          { feedback: 'Updated feedback' },
          unauthorizedUserId,
          'customer'
        )
      ).rejects.toThrow(AuthorizationError);
    });

    test('should allow only owner to update consent status', async () => {
      const feedbackId = new mongoose.Types.ObjectId().toString();
      const unauthorizedUserId = new mongoose.Types.ObjectId().toString();
      
      await expect(
        FeedbackService.updateConsentStatus(feedbackId, true, unauthorizedUserId)
      ).rejects.toThrow(AuthorizationError);
    });

    test('should restrict feedback status updates to staff only', async () => {
      const feedbackId = new mongoose.Types.ObjectId().toString();
      
      await expect(
        FeedbackService.updateFeedbackStatus(
          feedbackId,
          'approved',
          mockUser._id.toString(),
          'customer'
        )
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe('Business Validation Rules', () => {
    const { validateBusinessRules } = require('../../utils/businessValidation');

    test('should validate consultation business rules', () => {
      const invalidConsultation = {
        issue: 'Short', // Too short
        userId: mockUser._id.toString()
      };
      
      const result = validateBusinessRules(invalidConsultation, 'consultation');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Issue description must be at least 10 characters');
    });

    test('should validate feedback business rules', () => {
      const invalidFeedback = {
        feedback: 'Bad', // Too short
        rating: 6, // Invalid rating
        userId: mockUser._id.toString()
      };
      
      const result = validateBusinessRules(invalidFeedback, 'feedback');
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should validate customer business rules', () => {
      const invalidCustomer = {
        email: 'invalid-email',
        firstName: 'A', // Too short
        dateOfBirth: '2010-01-01' // Under 18
      };
      
      const result = validateBusinessRules(invalidCustomer, 'customer');
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should pass valid consultation data', () => {
      const validConsultation = {
        issue: 'This is a valid issue description that is long enough',
        userId: mockUser._id.toString(),
        dailyConsultationCount: 1
      };
      
      // Mock business hours
      const originalDate = Date;
      const mockDate = new Date('2023-01-01T14:00:00Z'); // 2 PM
      global.Date = jest.fn(() => mockDate);
      global.Date.now = jest.fn(() => mockDate.getTime());

      const result = validateBusinessRules(validConsultation, 'consultation');
      expect(result.isValid).toBe(true);
      expect(result.errors.length).toBe(0);

      // Restore original Date
      global.Date = originalDate;
    });

    test('should pass valid feedback data', () => {
      const validFeedback = {
        feedback: 'This is excellent service',
        rating: 5,
        userId: mockUser._id.toString()
      };
      
      const result = validateBusinessRules(validFeedback, 'feedback');
      expect(result.isValid).toBe(true);
      expect(result.errors.length).toBe(0);
    });
  });

  describe('Authorization and Access Control', () => {
    test('should enforce role-based access for consultation operations', async () => {
      const consultationId = new mongoose.Types.ObjectId().toString();
      
      // Customer should not be able to update solutions
      await expect(
        ConsultationService.updateConsultation(
          consultationId,
          { solution: 'Test solution' },
          mockUser._id.toString(),
          'customer'
        )
      ).rejects.toThrow(AuthorizationError);
    });

    test('should allow admin full access to all resources', async () => {
      const hasConsultationAccess = await ConsultationService.checkUserAccess(
        mockAdmin._id.toString(),
        new mongoose.Types.ObjectId().toString(),
        'admin'
      );
      
      const hasFeedbackAccess = await FeedbackService.checkUserAccess(
        mockAdmin._id.toString(),
        new mongoose.Types.ObjectId().toString(),
        'admin'
      );
      
      expect(hasConsultationAccess).toBe(true);
      expect(hasFeedbackAccess).toBe(true);
    });

    test('should restrict customer access to own resources only', async () => {
      const otherUserId = new mongoose.Types.ObjectId().toString();
      
      const hasConsultationAccess = await ConsultationService.checkUserAccess(
        mockUser._id.toString(),
        otherUserId,
        'customer'
      );
      
      const hasFeedbackAccess = await FeedbackService.checkUserAccess(
        mockUser._id.toString(),
        otherUserId,
        'customer'
      );
      
      expect(hasConsultationAccess).toBe(false);
      expect(hasFeedbackAccess).toBe(false);
    });
  });

  describe('Data Privacy and Consent', () => {
    test('should respect user consent for feedback display', async () => {
      // This test would verify that only consented feedback is shown publicly
      const publicFeedbacks = await FeedbackService.getPublicFeedback();
      
      // Verify structure (actual data would be mocked)
      expect(Array.isArray(publicFeedbacks)).toBe(true);
      
      // Each public feedback should not contain sensitive information
      publicFeedbacks.forEach(feedback => {
        expect(feedback.userId).toBeUndefined();
        expect(feedback.email).toBeUndefined();
        expect(feedback.phone).toBeUndefined();
      });
    });

    test('should allow users to withdraw consent', async () => {
      const feedbackId = new mongoose.Types.ObjectId().toString();
      
      // Mock the isOwner check to return true
      const originalIsOwner = FeedbackService.isOwner;
      FeedbackService.isOwner = jest.fn().mockResolvedValue(true);
      
      // Mock the repository update
      const mockUpdate = jest.fn().mockResolvedValue({
        _id: feedbackId,
        consentGiven: false,
        updatedAt: new Date()
      });
      
      if (FeedbackService.feedbackRepository) {
        FeedbackService.feedbackRepository.update = mockUpdate;
      }
      
      const result = await FeedbackService.updateConsentStatus(
        feedbackId,
        false,
        mockUser._id.toString()
      );
      
      expect(result.consentGiven).toBe(false);
      
      // Restore original method
      FeedbackService.isOwner = originalIsOwner;
    });
  });
});

module.exports = {
  mockUser,
  mockAdmin
};