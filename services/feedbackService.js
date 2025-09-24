const FeedbackRepository = require('../repositories/feedbackRepository');
const { validateBusinessRules } = require('../utils/businessValidation');
const { logBusinessOperation, logSecurityEvent, logDataAccess, SECURITY_EVENTS } = require('../utils/auditLogger');
const { BusinessError, AuthorizationError } = require('../middleware/secureErrorHandler');

class FeedbackService {
  async createFeedback(feedbackData, userId, userRole = 'customer') {
    try {
      // Log business operation attempt
      logBusinessOperation(userId, 'CREATE', 'feedback', { 
        action: 'CREATE_FEEDBACK_ATTEMPT',
        userRole 
      });

      // Business logic validation
      const validationResult = validateBusinessRules(feedbackData, 'feedback');
      if (!validationResult.isValid) {
        logBusinessOperation(userId, 'CREATE', 'feedback', { 
          action: 'VALIDATION_FAILED',
          errors: validationResult.errors 
        });
        throw new BusinessError('Invalid feedback data', validationResult.errors);
      }

      // Check if user has already submitted feedback recently (business rule)
      const recentFeedback = await FeedbackRepository.getRecentFeedbackByUser(userId, 24); // 24 hours
      if (recentFeedback && recentFeedback.length >= 3) {
        throw new BusinessError('Maximum 3 feedback submissions allowed per day');
      }

      // Add user context and metadata to feedback data
      const enrichedData = {
        ...feedbackData,
        userId,
        createdBy: userId,
        status: 'pending',
        isPublic: feedbackData.isPublic || false,
        consentGiven: feedbackData.consentGiven || false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Repository call
      const feedback = await FeedbackRepository.create(enrichedData);
      
      // Log successful creation
      logBusinessOperation(userId, 'CREATE', 'feedback', { 
        action: 'FEEDBACK_CREATED',
        feedbackId: feedback._id,
        status: 'success'
      });

      return feedback;
    } catch (error) {
      // Log error
      logBusinessOperation(userId, 'CREATE', 'feedback', { 
        action: 'CREATE_FEEDBACK_ERROR',
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async getFeedbackById(id, userId, userRole = 'customer') {
    try {
      // Log data access attempt
      logDataAccess(userId, 'feedback', 'READ', { 
        feedbackId: id,
        userRole 
      });

      // Authorization check
      const hasAccess = await this.checkUserAccess(userId, id, userRole);
      if (!hasAccess) {
        logSecurityEvent(SECURITY_EVENTS.UNAUTHORIZED_ACCESS, {
          userId,
          resource: 'feedback',
          resourceId: id,
          action: 'read',
          userRole
        });
        throw new AuthorizationError('Access denied to feedback');
      }

      const feedback = await FeedbackRepository.findById(id);
      
      if (!feedback) {
        throw new BusinessError('Feedback not found');
      }

      // Log successful access
      logDataAccess(userId, 'feedback', 'READ', { 
        feedbackId: id,
        status: 'success'
      });

      return feedback;
    } catch (error) {
      logDataAccess(userId, 'feedback', 'READ', { 
        feedbackId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async getAllFeedback(userId, userRole = 'customer', filters = {}) {
    try {
      logDataAccess(userId, 'feedback', 'READ_ALL', { 
        userRole,
        filters 
      });

      let feedbacks;

      // Role-based data access with privacy controls
      if (userRole === 'admin' || userRole === 'staff') {
        // Admin/staff can see all feedback
        feedbacks = await FeedbackRepository.findAll(filters);
      } else {
        // Customers can only see their own feedback and public feedback with consent
        feedbacks = await FeedbackRepository.findByUserIdOrPublic(userId, filters);
      }

      // Apply privacy filtering based on consent
      const filteredFeedbacks = feedbacks.filter(feedback => {
        // Always show user's own feedback
        if (feedback.userId.toString() === userId) {
          return true;
        }
        
        // For others' feedback, check consent and public status
        if (userRole === 'admin' || userRole === 'staff') {
          return true; // Staff can see all
        }
        
        // Public users can only see feedback with explicit consent
        return feedback.isPublic && feedback.consentGiven;
      });

      logDataAccess(userId, 'feedback', 'READ_ALL', { 
        count: filteredFeedbacks.length,
        status: 'success'
      });

      return filteredFeedbacks;
    } catch (error) {
      logDataAccess(userId, 'feedback', 'READ_ALL', { 
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async getPublicFeedback(filters = {}) {
    try {
      // Get only public feedback with explicit consent
      const publicFeedbacks = await FeedbackRepository.findPublicWithConsent(filters);
      
      // Apply additional privacy filtering - remove sensitive information
      const sanitizedFeedbacks = publicFeedbacks.map(feedback => ({
        _id: feedback._id,
        feedback: feedback.feedback,
        rating: feedback.rating,
        name: feedback.name, // Only if consent given
        createdAt: feedback.createdAt,
        // Remove sensitive fields
        userId: undefined,
        email: undefined,
        phone: undefined
      }));

      logDataAccess('public', 'feedback', 'READ_PUBLIC', { 
        count: sanitizedFeedbacks.length,
        status: 'success'
      });

      return sanitizedFeedbacks;
    } catch (error) {
      logDataAccess('public', 'feedback', 'READ_PUBLIC', { 
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async updateFeedback(id, updateData, userId, userRole = 'customer') {
    try {
      logBusinessOperation(userId, 'UPDATE', 'feedback', { 
        feedbackId: id,
        userRole 
      });

      // Authorization check
      const hasAccess = await this.checkUserAccess(userId, id, userRole);
      if (!hasAccess) {
        logSecurityEvent(SECURITY_EVENTS.UNAUTHORIZED_ACCESS, {
          userId,
          resource: 'feedback',
          resourceId: id,
          action: 'update',
          userRole
        });
        throw new AuthorizationError('Access denied to update feedback');
      }

      // Business rule: Only allow certain fields to be updated by customers
      if (userRole === 'customer') {
        const allowedFields = ['feedback', 'rating', 'isPublic', 'consentGiven'];
        const filteredData = {};
        allowedFields.forEach(field => {
          if (updateData[field] !== undefined) {
            filteredData[field] = updateData[field];
          }
        });
        updateData = filteredData;
      }

      // Add update metadata
      updateData.updatedAt = new Date();
      updateData.updatedBy = userId;

      // Re-validate if feedback content is being updated
      if (updateData.feedback || updateData.rating) {
        const validationResult = validateBusinessRules(updateData, 'feedback');
        if (!validationResult.isValid) {
          throw new BusinessError('Invalid feedback data', validationResult.errors);
        }
      }

      const updatedFeedback = await FeedbackRepository.update(id, updateData);

      logBusinessOperation(userId, 'UPDATE', 'feedback', { 
        feedbackId: id,
        status: 'success'
      });

      return updatedFeedback;
    } catch (error) {
      logBusinessOperation(userId, 'UPDATE', 'feedback', { 
        feedbackId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async deleteFeedback(id, userId, userRole = 'customer') {
    try {
      logBusinessOperation(userId, 'DELETE', 'feedback', { 
        feedbackId: id,
        userRole 
      });

      // Authorization check - only admin or owner can delete
      const hasAccess = await this.checkUserAccess(userId, id, userRole);
      if (!hasAccess || (userRole === 'customer' && !await this.isOwner(userId, id))) {
        logSecurityEvent(SECURITY_EVENTS.UNAUTHORIZED_ACCESS, {
          userId,
          resource: 'feedback',
          resourceId: id,
          action: 'delete',
          userRole
        });
        throw new AuthorizationError('Access denied to delete feedback');
      }

      await FeedbackRepository.delete(id);

      logBusinessOperation(userId, 'DELETE', 'feedback', { 
        feedbackId: id,
        status: 'success'
      });

      return { success: true, message: 'Feedback deleted successfully' };
    } catch (error) {
      logBusinessOperation(userId, 'DELETE', 'feedback', { 
        feedbackId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async updateFeedbackStatus(id, status, userId, userRole) {
    try {
      // Only staff and admin can update status
      if (userRole !== 'admin' && userRole !== 'staff') {
        throw new AuthorizationError('Only staff can update feedback status');
      }

      const validStatuses = ['pending', 'approved', 'rejected', 'hidden'];
      if (!validStatuses.includes(status)) {
        throw new BusinessError('Invalid status value');
      }

      logBusinessOperation(userId, 'UPDATE_STATUS', 'feedback', { 
        feedbackId: id,
        newStatus: status,
        userRole 
      });

      const updateData = {
        status,
        updatedAt: new Date(),
        updatedBy: userId
      };

      if (status === 'approved') {
        updateData.approvedAt = new Date();
        updateData.approvedBy = userId;
      }

      const updatedFeedback = await FeedbackRepository.update(id, updateData);

      logBusinessOperation(userId, 'UPDATE_STATUS', 'feedback', { 
        feedbackId: id,
        newStatus: status,
        status: 'success'
      });

      return updatedFeedback;
    } catch (error) {
      logBusinessOperation(userId, 'UPDATE_STATUS', 'feedback', { 
        feedbackId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async updateConsentStatus(id, consentGiven, userId) {
    try {
      // Only the owner can update consent status
      const isOwner = await this.isOwner(userId, id);
      if (!isOwner) {
        throw new AuthorizationError('Only feedback owner can update consent status');
      }

      logBusinessOperation(userId, 'UPDATE_CONSENT', 'feedback', { 
        feedbackId: id,
        consentGiven 
      });

      const updateData = {
        consentGiven: Boolean(consentGiven),
        updatedAt: new Date(),
        updatedBy: userId
      };

      const updatedFeedback = await FeedbackRepository.update(id, updateData);

      logBusinessOperation(userId, 'UPDATE_CONSENT', 'feedback', { 
        feedbackId: id,
        consentGiven,
        status: 'success'
      });

      return updatedFeedback;
    } catch (error) {
      logBusinessOperation(userId, 'UPDATE_CONSENT', 'feedback', { 
        feedbackId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async checkUserAccess(userId, feedbackId, userRole) {
    try {
      // Admin and staff have access to all feedback
      if (userRole === 'admin' || userRole === 'staff') {
        return true;
      }

      // Customers can only access their own feedback
      return await FeedbackRepository.checkOwnership(userId, feedbackId);
    } catch (error) {
      logSecurityEvent(SECURITY_EVENTS.PERMISSION_DENIED, {
        userId,
        resource: 'feedback',
        resourceId: feedbackId,
        error: error.message
      });
      return false;
    }
  }

  async isOwner(userId, feedbackId) {
    return await FeedbackRepository.checkOwnership(userId, feedbackId);
  }

  async getFeedbackStats(userId = null, dateRange = {}) {
    try {
      const stats = await FeedbackRepository.getFeedbackStats(userId, dateRange);
      return stats;
    } catch (error) {
      throw error;
    }
  }

  async searchFeedback(searchTerm, userId, userRole, filters = {}) {
    try {
      logDataAccess(userId, 'feedback', 'SEARCH', { 
        searchTerm: searchTerm.substring(0, 50), // Log partial search term
        userRole,
        filters 
      });

      let feedbacks;

      if (userRole === 'admin' || userRole === 'staff') {
        feedbacks = await FeedbackRepository.searchFeedback(searchTerm, filters);
      } else {
        // Customers can only search their own feedback and public feedback
        feedbacks = await FeedbackRepository.searchUserFeedback(searchTerm, userId, filters);
      }

      return feedbacks;
    } catch (error) {
      logDataAccess(userId, 'feedback', 'SEARCH', { 
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }
}

module.exports = new FeedbackService();