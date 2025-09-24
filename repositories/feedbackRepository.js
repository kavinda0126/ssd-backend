const mongoose = require('mongoose');
const { logDataAccess } = require('../utils/auditLogger');

// Define feedback schema if not exists
const feedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  feedbackId: {
    type: String,
    unique: true,
    sparse: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  feedback: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 500
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  },
  category: {
    type: String,
    enum: ['service', 'product', 'support', 'general'],
    default: 'general'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'hidden'],
    default: 'pending'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  consentGiven: {
    type: Boolean,
    default: false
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
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: {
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
feedbackSchema.index({ userId: 1, createdAt: -1 });
feedbackSchema.index({ status: 1, isPublic: 1, consentGiven: 1 });
feedbackSchema.index({ createdAt: -1 });
feedbackSchema.index({ rating: 1 });
feedbackSchema.index({ feedbackId: 1 });

// Text index for search functionality
feedbackSchema.index({ 
  feedback: 'text', 
  name: 'text' 
});

const Feedback = mongoose.model('Feedback', feedbackSchema);

class FeedbackRepository {
  async create(data) {
    try {
      // Generate feedbackId if not provided
      if (!data.feedbackId) {
        data.feedbackId = await this.generateFeedbackId();
      }

      const feedback = new Feedback(data);
      const savedFeedback = await feedback.save();
      
      logDataAccess(data.userId, 'feedback', 'CREATE', {
        feedbackId: savedFeedback._id,
        repository: 'FeedbackRepository'
      });
      
      return savedFeedback;
    } catch (error) {
      logDataAccess(data.userId, 'feedback', 'CREATE', {
        error: error.message,
        repository: 'FeedbackRepository',
        status: 'failed'
      });
      throw error;
    }
  }

  async findById(id) {
    try {
      const feedback = await Feedback.findById(id)
        .populate('userId', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName')
        .populate('updatedBy', 'firstName lastName')
        .populate('approvedBy', 'firstName lastName')
        .lean();
      
      return feedback;
    } catch (error) {
      throw error;
    }
  }

  async findByFeedbackId(feedbackId) {
    try {
      const feedback = await Feedback.findOne({ feedbackId })
        .populate('userId', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName')
        .populate('updatedBy', 'firstName lastName')
        .populate('approvedBy', 'firstName lastName')
        .lean();
      
      return feedback;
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
      
      if (filters.rating) {
        query.rating = filters.rating;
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

      const feedbacks = await Feedback.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('approvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(filters.limit || 50)
        .skip(filters.offset || 0)
        .lean();
      
      logDataAccess(userId, 'feedback', 'READ_BY_USER', {
        count: feedbacks.length,
        filters,
        repository: 'FeedbackRepository'
      });
      
      return feedbacks;
    } catch (error) {
      logDataAccess(userId, 'feedback', 'READ_BY_USER', {
        error: error.message,
        repository: 'FeedbackRepository',
        status: 'failed'
      });
      throw error;
    }
  }

  async findByUserIdOrPublic(userId, filters = {}) {
    try {
      const query = {
        $or: [
          { userId: userId },
          { isPublic: true, consentGiven: true, status: 'approved' }
        ]
      };
      
      // Apply additional filters
      if (filters.status) {
        query.status = filters.status;
      }
      
      if (filters.rating) {
        query.rating = filters.rating;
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

      const feedbacks = await Feedback.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('approvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(filters.limit || 50)
        .skip(filters.offset || 0)
        .lean();
      
      return feedbacks;
    } catch (error) {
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
      
      if (filters.rating) {
        query.rating = filters.rating;
      }
      
      if (filters.category) {
        query.category = filters.category;
      }
      
      if (filters.userId) {
        query.userId = filters.userId;
      }
      
      if (filters.isPublic !== undefined) {
        query.isPublic = filters.isPublic;
      }
      
      if (filters.consentGiven !== undefined) {
        query.consentGiven = filters.consentGiven;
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

      const feedbacks = await Feedback.find(query)
        .populate('userId', 'firstName lastName email')
        .populate('createdBy', 'firstName lastName')
        .populate('approvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(filters.limit || 100)
        .skip(filters.offset || 0)
        .lean();
      
      return feedbacks;
    } catch (error) {
      throw error;
    }
  }

  async findPublicWithConsent(filters = {}) {
    try {
      const query = {
        isPublic: true,
        consentGiven: true,
        status: 'approved'
      };
      
      // Apply additional filters
      if (filters.rating) {
        query.rating = filters.rating;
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

      const feedbacks = await Feedback.find(query)
        .select('feedback rating name createdAt category') // Only select safe fields
        .sort({ createdAt: -1 })
        .limit(filters.limit || 20)
        .skip(filters.offset || 0)
        .lean();
      
      return feedbacks;
    } catch (error) {
      throw error;
    }
  }

  async update(id, updateData) {
    try {
      const updatedFeedback = await Feedback.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      )
      .populate('userId', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName')
      .populate('approvedBy', 'firstName lastName')
      .lean();
      
      if (!updatedFeedback) {
        throw new Error('Feedback not found');
      }
      
      logDataAccess(updateData.updatedBy, 'feedback', 'UPDATE', {
        feedbackId: id,
        repository: 'FeedbackRepository'
      });
      
      return updatedFeedback;
    } catch (error) {
      logDataAccess(updateData.updatedBy, 'feedback', 'UPDATE', {
        feedbackId: id,
        error: error.message,
        repository: 'FeedbackRepository',
        status: 'failed'
      });
      throw error;
    }
  }

  async delete(id) {
    try {
      const deletedFeedback = await Feedback.findByIdAndDelete(id);
      
      if (!deletedFeedback) {
        throw new Error('Feedback not found');
      }
      
      return deletedFeedback;
    } catch (error) {
      throw error;
    }
  }

  async checkOwnership(userId, feedbackId) {
    try {
      const feedback = await Feedback.findOne({ 
        _id: feedbackId, 
        userId: userId 
      }).lean();
      
      return !!feedback;
    } catch (error) {
      return false;
    }
  }

  async getRecentFeedbackByUser(userId, hoursBack = 24) {
    try {
      const timeThreshold = new Date();
      timeThreshold.setHours(timeThreshold.getHours() - hoursBack);
      
      const recentFeedback = await Feedback.find({
        userId: userId,
        createdAt: { $gte: timeThreshold }
      }).lean();
      
      return recentFeedback;
    } catch (error) {
      return [];
    }
  }

  async getFeedbackStats(userId = null, dateRange = {}) {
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

      const stats = await Feedback.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            approved: { $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] } },
            rejected: { $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] } },
            hidden: { $sum: { $cond: [{ $eq: ['$status', 'hidden'] }, 1, 0] } },
            publicCount: { $sum: { $cond: ['$isPublic', 1, 0] } },
            consentGivenCount: { $sum: { $cond: ['$consentGiven', 1, 0] } },
            avgRating: { $avg: '$rating' },
            ratingDistribution: {
              $push: '$rating'
            }
          }
        }
      ]);
      
      const result = stats[0] || {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        hidden: 0,
        publicCount: 0,
        consentGivenCount: 0,
        avgRating: 0,
        ratingDistribution: []
      };

      // Calculate rating distribution
      if (result.ratingDistribution && result.ratingDistribution.length > 0) {
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        result.ratingDistribution.forEach(rating => {
          distribution[rating] = (distribution[rating] || 0) + 1;
        });
        result.ratingDistribution = distribution;
      } else {
        result.ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      }
      
      return result;
    } catch (error) {
      throw error;
    }
  }

  async searchFeedback(searchTerm, filters = {}) {
    try {
      const query = {
        $text: { $search: searchTerm }
      };
      
      // Apply additional filters
      if (filters.status) {
        query.status = filters.status;
      }
      
      if (filters.rating) {
        query.rating = filters.rating;
      }
      
      if (filters.userId) {
        query.userId = filters.userId;
      }

      const feedbacks = await Feedback.find(query, { score: { $meta: 'textScore' } })
        .populate('userId', 'firstName lastName email')
        .populate('approvedBy', 'firstName lastName')
        .sort({ score: { $meta: 'textScore' } })
        .limit(filters.limit || 20)
        .lean();
      
      return feedbacks;
    } catch (error) {
      throw error;
    }
  }

  async searchUserFeedback(searchTerm, userId, filters = {}) {
    try {
      const query = {
        $and: [
          { $text: { $search: searchTerm } },
          {
            $or: [
              { userId: userId },
              { isPublic: true, consentGiven: true, status: 'approved' }
            ]
          }
        ]
      };
      
      // Apply additional filters
      if (filters.status) {
        query.$and.push({ status: filters.status });
      }
      
      if (filters.rating) {
        query.$and.push({ rating: filters.rating });
      }

      const feedbacks = await Feedback.find(query, { score: { $meta: 'textScore' } })
        .populate('userId', 'firstName lastName email')
        .populate('approvedBy', 'firstName lastName')
        .sort({ score: { $meta: 'textScore' } })
        .limit(filters.limit || 20)
        .lean();
      
      return feedbacks;
    } catch (error) {
      throw error;
    }
  }

  async generateFeedbackId() {
    try {
      const randomNumber = Math.floor(Math.random() * 999) + 1;
      const randomDigits = randomNumber.toString().padStart(5, "0");
      const feedbackId = `feedback${randomDigits}`;
      
      // Check if ID already exists
      const existing = await Feedback.findOne({ feedbackId });
      if (existing) {
        // Recursively generate new ID if collision
        return await this.generateFeedbackId();
      }
      
      return feedbackId;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new FeedbackRepository();