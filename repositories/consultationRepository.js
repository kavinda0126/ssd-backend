const mongoose = require('mongoose');
const { logDataAccess } = require('../utils/auditLogger');

// Define consultation schema if not exists
const consultationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  issue: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 1000
  },
  description: {
    type: String,
    trim: true,
    maxlength: 2000
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'resolved', 'closed'],
    default: 'pending'
  },
  category: {
    type: String,
    enum: ['technical', 'billing', 'service', 'general'],
    default: 'general'
  },
  solution: {
    type: String,
    trim: true,
    maxlength: 2000
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for performance
consultationSchema.index({ userId: 1, createdAt: -1 });
consultationSchema.index({ status: 1, priority: 1 });
consultationSchema.index({ createdAt: -1 });

const Consultation = mongoose.model('Consultation', consultationSchema);

class ConsultationRepository {
  async create(data) {
    try {
      const consultation = new Consultation(data);
      const savedConsultation = await consultation.save();
      
      logDataAccess(data.userId, 'consultation', 'CREATE', {
        consultationId: savedConsultation._id,
        repository: 'ConsultationRepository'
      });
      
      return savedConsultation;
    } catch (error) {
      logDataAccess(data.userId, 'consultation', 'CREATE', {
        error: error.message,
        repository: 'ConsultationRepository',
        status: 'failed'
      });
      throw error;
    }
  }

  async findById(id) {
    try {
      const consultation = await Consultation.findById(id)
        .populate('userId', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName')
        .populate('updatedBy', 'firstName lastName')
        .populate('resolvedBy', 'firstName lastName')
        .lean();
      
      return consultation;
    } catch (error) {
      throw error;
    }
  }

  async findByUserId(userId, filters = {}) {
    try {
      const query = { userId };
      
      // Apply filters
      if (filters.status) {
        query.status = filters.status;
      }
      
      if (filters.priority) {
        query.priority = filters.priority;
      }
      
      if (filters.category) {
        query.category = filters.category;
      }
      
      if (filters.dateFrom || filters.dateTo) {
        query.createdAt = {};
        if (filters.dateFrom) {
          query.createdAt.$gte = new Date(filters.dateFrom);
        }
        if (filters.dateTo) {
          query.createdAt.$lte = new Date(filters.dateTo);
        }
      }

      const consultations = await Consultation.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('resolvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(filters.limit || 50)
        .skip(filters.offset || 0)
        .lean();
      
      logDataAccess(userId, 'consultation', 'READ_BY_USER', {
        count: consultations.length,
        filters,
        repository: 'ConsultationRepository'
      });
      
      return consultations;
    } catch (error) {
      logDataAccess(userId, 'consultation', 'READ_BY_USER', {
        error: error.message,
        repository: 'ConsultationRepository',
        status: 'failed'
      });
      throw error;
    }
  }

  async findAll(filters = {}) {
    try {
      const query = {};
      
      // Apply filters
      if (filters.status) {
        query.status = filters.status;
      }
      
      if (filters.priority) {
        query.priority = filters.priority;
      }
      
      if (filters.category) {
        query.category = filters.category;
      }
      
      if (filters.userId) {
        query.userId = filters.userId;
      }
      
      if (filters.dateFrom || filters.dateTo) {
        query.createdAt = {};
        if (filters.dateFrom) {
          query.createdAt.$gte = new Date(filters.dateFrom);
        }
        if (filters.dateTo) {
          query.createdAt.$lte = new Date(filters.dateTo);
        }
      }

      const consultations = await Consultation.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName')
        .populate('resolvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(filters.limit || 100)
        .skip(filters.offset || 0)
        .lean();
      
      return consultations;
    } catch (error) {
      throw error;
    }
  }

  async update(id, updateData) {
    try {
      const updatedConsultation = await Consultation.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      )
      .populate('userId', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName')
      .populate('resolvedBy', 'firstName lastName')
      .lean();
      
      if (!updatedConsultation) {
        throw new Error('Consultation not found');
      }
      
      logDataAccess(updateData.updatedBy, 'consultation', 'UPDATE', {
        consultationId: id,
        repository: 'ConsultationRepository'
      });
      
      return updatedConsultation;
    } catch (error) {
      logDataAccess(updateData.updatedBy, 'consultation', 'UPDATE', {
        consultationId: id,
        error: error.message,
        repository: 'ConsultationRepository',
        status: 'failed'
      });
      throw error;
    }
  }

  async delete(id) {
    try {
      const deletedConsultation = await Consultation.findByIdAndDelete(id);
      
      if (!deletedConsultation) {
        throw new Error('Consultation not found');
      }
      
      return deletedConsultation;
    } catch (error) {
      throw error;
    }
  }

  async checkOwnership(userId, consultationId) {
    try {
      const consultation = await Consultation.findOne({ 
        _id: consultationId, 
        userId: userId 
      }).lean();
      
      return !!consultation;
    } catch (error) {
      return false;
    }
  }

  async getDailyConsultationCount(userId) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const count = await Consultation.countDocuments({
        userId: userId,
        createdAt: {
          $gte: today,
          $lt: tomorrow
        }
      });
      
      return count;
    } catch (error) {
      return 0;
    }
  }

  async getConsultationStats(userId = null, dateRange = {}) {
    try {
      const matchStage = {};
      
      if (userId) {
        matchStage.userId = new mongoose.Types.ObjectId(userId);
      }
      
      if (dateRange.from || dateRange.to) {
        matchStage.createdAt = {};
        if (dateRange.from) {
          matchStage.createdAt.$gte = new Date(dateRange.from);
        }
        if (dateRange.to) {
          matchStage.createdAt.$lte = new Date(dateRange.to);
        }
      }

      const stats = await Consultation.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] } },
            resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
            closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } },
            avgResolutionTime: {
              $avg: {
                $cond: [
                  { $ne: ['$resolvedAt', null] },
                  { $subtract: ['$resolvedAt', '$createdAt'] },
                  null
                ]
              }
            }
          }
        }
      ]);
      
      return stats[0] || {
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0,
        closed: 0,
        avgResolutionTime: null
      };
    } catch (error) {
      throw error;
    }
  }

  async searchConsultations(searchTerm, filters = {}) {
    try {
      const query = {
        $or: [
          { issue: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } },
          { solution: { $regex: searchTerm, $options: 'i' } }
        ]
      };
      
      // Apply additional filters
      if (filters.status) {
        query.status = filters.status;
      }
      
      if (filters.priority) {
        query.priority = filters.priority;
      }
      
      if (filters.userId) {
        query.userId = filters.userId;
      }

      const consultations = await Consultation.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('resolvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(filters.limit || 20)
        .lean();
      
      return consultations;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new ConsultationRepository();