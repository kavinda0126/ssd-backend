const ConsultationRepository = require('../repositories/consultationRepository');
const { validateBusinessRules } = require('../utils/businessValidation');
const { logBusinessOperation, logSecurityEvent, logDataAccess, SECURITY_EVENTS } = require('../utils/auditLogger');
const { BusinessError, AuthorizationError } = require('../middleware/secureErrorHandler');

class ConsultationService {
  async createConsultation(consultationData, userId, userRole = 'customer') {
    try {
      // Log business operation attempt
      logBusinessOperation(userId, 'CREATE', 'consultation', { 
        action: 'CREATE_CONSULTATION_ATTEMPT',
        userRole 
      });

      // Get daily consultation count for business rule validation
      const dailyCount = await ConsultationRepository.getDailyConsultationCount(userId);
      consultationData.dailyConsultationCount = dailyCount;

      // Business logic validation
      const validationResult = validateBusinessRules(consultationData, 'consultation');
      if (!validationResult.isValid) {
        logBusinessOperation(userId, 'CREATE', 'consultation', { 
          action: 'VALIDATION_FAILED',
          errors: validationResult.errors 
        });
        throw new BusinessError('Invalid consultation data', validationResult.errors);
      }

      // Add user context to consultation data
      const enrichedData = {
        ...consultationData,
        userId,
        createdBy: userId,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Repository call
      const consultation = await ConsultationRepository.create(enrichedData);
      
      // Log successful creation
      logBusinessOperation(userId, 'CREATE', 'consultation', { 
        action: 'CONSULTATION_CREATED',
        consultationId: consultation._id,
        status: 'success'
      });

      return consultation;
    } catch (error) {
      // Log error
      logBusinessOperation(userId, 'CREATE', 'consultation', { 
        action: 'CREATE_CONSULTATION_ERROR',
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async getConsultationById(id, userId, userRole = 'customer') {
    try {
      // Log data access attempt
      logDataAccess(userId, 'consultation', 'READ', { 
        consultationId: id,
        userRole 
      });

      // Authorization check
      const hasAccess = await this.checkUserAccess(userId, id, userRole);
      if (!hasAccess) {
        logSecurityEvent(SECURITY_EVENTS.UNAUTHORIZED_ACCESS, {
          userId,
          resource: 'consultation',
          resourceId: id,
          action: 'READ',
          userRole
        });
        throw new AuthorizationError('Access denied to consultation');
      }

      const consultation = await ConsultationRepository.findById(id);
      
      if (!consultation) {
        throw new BusinessError('Consultation not found');
      }

      // Log successful access
      logDataAccess(userId, 'consultation', 'READ', { 
        consultationId: id,
        status: 'success'
      });

      return consultation;
    } catch (error) {
      logDataAccess(userId, 'consultation', 'READ', { 
        consultationId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async getAllConsultations(userId, userRole = 'customer', filters = {}) {
    try {
      logDataAccess(userId, 'consultation', 'READ_ALL', { 
        userRole,
        filters 
      });

      let consultations;

      // Role-based data access
      if (userRole === 'admin' || userRole === 'staff') {
        // Admin/staff can see all consultations
        consultations = await ConsultationRepository.findAll(filters);
      } else {
        // Customers can only see their own consultations
        consultations = await ConsultationRepository.findByUserId(userId, filters);
      }

      logDataAccess(userId, 'consultation', 'READ_ALL', { 
        count: consultations.length,
        status: 'success'
      });

      return consultations;
    } catch (error) {
      logDataAccess(userId, 'consultation', 'READ_ALL', { 
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async updateConsultation(id, updateData, userId, userRole = 'customer') {
    try {
      logBusinessOperation(userId, 'UPDATE', 'consultation', { 
        consultationId: id,
        userRole 
      });

      // Authorization check
      const hasAccess = await this.checkUserAccess(userId, id, userRole);
      if (!hasAccess) {
        logSecurityEvent(SECURITY_EVENTS.UNAUTHORIZED_ACCESS, {
          userId,
          resource: 'consultation',
          resourceId: id,
          action: 'update',
          userRole
        });
        throw new AuthorizationError('Access denied to update consultation');
      }

      // Business rule: Only allow certain fields to be updated by customers
      if (userRole === 'customer') {
        const allowedFields = ['issue', 'description', 'priority'];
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

      const updatedConsultation = await ConsultationRepository.update(id, updateData);

      logBusinessOperation(userId, 'UPDATE', 'consultation', { 
        consultationId: id,
        status: 'success'
      });

      return updatedConsultation;
    } catch (error) {
      logBusinessOperation(userId, 'UPDATE', 'consultation', { 
        consultationId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async deleteConsultation(id, userId, userRole = 'customer') {
    try {
      logBusinessOperation(userId, 'DELETE', 'consultation', { 
        consultationId: id,
        userRole 
      });

      // Authorization check - only admin or owner can delete
      const hasAccess = await this.checkUserAccess(userId, id, userRole);
      if (!hasAccess || (userRole === 'customer' && !await this.isOwner(userId, id))) {
        logSecurityEvent(SECURITY_EVENTS.UNAUTHORIZED_ACCESS, {
          userId,
          resource: 'consultation',
          resourceId: id,
          action: 'delete',
          userRole
        });
        throw new AuthorizationError('Access denied to delete consultation');
      }

      await ConsultationRepository.delete(id);

      logBusinessOperation(userId, 'DELETE', 'consultation', { 
        consultationId: id,
        status: 'success'
      });

      return { success: true, message: 'Consultation deleted successfully' };
    } catch (error) {
      logBusinessOperation(userId, 'DELETE', 'consultation', { 
        consultationId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }

  async checkUserAccess(userId, consultationId, userRole) {
    try {
      // Admin and staff have access to all consultations
      if (userRole === 'admin' || userRole === 'staff') {
        return true;
      }

      // Customers can only access their own consultations
      return await ConsultationRepository.checkOwnership(userId, consultationId);
    } catch (error) {
      logSecurityEvent(SECURITY_EVENTS.PERMISSION_DENIED, {
        userId,
        resource: 'consultation',
        resourceId: consultationId,
        error: error.message
      });
      return false;
    }
  }

  async isOwner(userId, consultationId) {
    return await ConsultationRepository.checkOwnership(userId, consultationId);
  }

  async updateConsultationStatus(id, status, userId, userRole) {
    try {
      // Only staff and admin can update status
      if (userRole !== 'admin' && userRole !== 'staff') {
        throw new AuthorizationError('Only staff can update consultation status');
      }

      const validStatuses = ['pending', 'in-progress', 'resolved', 'closed'];
      if (!validStatuses.includes(status)) {
        throw new BusinessError('Invalid status value');
      }

      logBusinessOperation(userId, 'UPDATE_STATUS', 'consultation', { 
        consultationId: id,
        newStatus: status,
        userRole 
      });

      const updateData = {
        status,
        updatedAt: new Date(),
        updatedBy: userId
      };

      if (status === 'resolved' || status === 'closed') {
        updateData.resolvedAt = new Date();
        updateData.resolvedBy = userId;
      }

      const updatedConsultation = await ConsultationRepository.update(id, updateData);

      logBusinessOperation(userId, 'UPDATE_STATUS', 'consultation', { 
        consultationId: id,
        newStatus: status,
        status: 'success'
      });

      return updatedConsultation;
    } catch (error) {
      logBusinessOperation(userId, 'UPDATE_STATUS', 'consultation', { 
        consultationId: id,
        error: error.message,
        status: 'failed'
      });
      throw error;
    }
  }
}

module.exports = new ConsultationService();