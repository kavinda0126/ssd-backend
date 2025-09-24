const mongoose = require("mongoose");

const serviceRequestSchema = new mongoose.Schema({
  vehicleNo: {
    type: String,
    required: [true, 'Vehicle number is required'],
    trim: true,
    match: [/^[A-Z0-9-]+$/, 'Vehicle number must contain only uppercase letters, numbers, and hyphens']
  },
  date: {
    type: Date,
    default: Date.now,
    required: [true, 'Date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v);
      },
      message: 'Invalid date format'
    }
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  issue: {
    type: String,
    required: [true, 'Issue description is required'],
    trim: true,
    minlength: [10, 'Issue description must be at least 10 characters long'],
    maxlength: [500, 'Issue description cannot exceed 500 characters']
  },
  quotation: {
    type: String,
    trim: true,
    maxlength: [100, 'Quotation cannot exceed 100 characters']
  },
  request: {
    type: String,
    required: [true, 'Request is required'],
    trim: true,
    minlength: [5, 'Request must be at least 5 characters long'],
    maxlength: [500, 'Request cannot exceed 500 characters']
  },
  report: {
    type: String,
    trim: true,
    maxlength: [1000, 'Report cannot exceed 1000 characters']
  },
  status: {
    type: String,
    trim: true,
    enum: {
      values: ['pending', 'in-progress', 'completed', 'cancelled'],
      message: '{VALUE} is not a valid status'
    },
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update the updatedAt field on save
serviceRequestSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const ServiceRequest = mongoose.model("ServiceRequest", serviceRequestSchema);

module.exports = ServiceRequest;
