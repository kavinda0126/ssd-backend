// models/ServiceReport.js

const mongoose = require('mongoose');

const serviceReportSchema = new mongoose.Schema({
  serviceReportId: {
    type: String,
    required: [true, 'Service report ID is required'],
    unique: true,
    trim: true,
    minlength: [4, 'Service report ID must be at least 4 characters'],
    maxlength: [50, 'Service report ID cannot exceed 50 characters']
  },
  vehicleNumber: {
    type: String,
    required: [true, 'Vehicle number is required'],
    trim: true,
    match: [/^[A-Z0-9-]+$/, 'Vehicle number must contain only uppercase letters, numbers, and hyphens'],
    minlength: [4, 'Vehicle number must be at least 4 characters'],
    maxlength: [20, 'Vehicle number cannot exceed 20 characters']
  },
  selectedStartDate: {
    type: Date,
    required: [true, 'Start date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v);
      },
      message: 'Start date must be a valid date'
    }
  },
  selectedEndDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v);
      },
      message: 'End date must be a valid date'
    }
  },
  selectedTestDate: {
    type: Date,
    validate: {
      validator: function(v) {
        return !v || (v instanceof Date && !isNaN(v));
      },
      message: 'Test date must be a valid date'
    }
  },
  services: [
    {
      name: {
        type: String,
        required: [true, 'Service name is required'],
        trim: true,
        minlength: [2, 'Service name must be at least 2 characters'],
        maxlength: [100, 'Service name cannot exceed 100 characters']
      },
      completed: { type: Boolean, default: false },
      price: {
        type: Number,
        min: [0, 'Service price cannot be negative'],
        max: [1000000, 'Service price cannot exceed 1,000,000']
      },
    },
  ],
  inventoryUsed: { type: Boolean, default: false },
  borrowedItems: {
    type: String,
    trim: true,
    maxlength: [200, 'Borrowed items cannot exceed 200 characters']
  },
  inventoryTotalPrice: {
    type: Number,
    min: [0, 'Inventory total price cannot be negative'],
    max: [10000000, 'Inventory total price cannot exceed 10,000,000']
  },
  testRunDone: { type: Boolean, default: false },
  testRunDetails: {
    type: String,
    trim: true,
    maxlength: [500, 'Test run details cannot exceed 500 characters']
  },
  totalServicePrice: {
    type: Number,
    required: [true, 'Total service price is required'],
    min: [0, 'Total service price cannot be negative'],
    max: [10000000, 'Total service price cannot exceed 10,000,000']
  },
  serviceDoneTechnicianId: {
    type: String,
    trim: true,
    maxlength: [50, 'Technician ID cannot exceed 50 characters']
  },
  testDoneTechnicianId: {
    type: String,
    trim: true,
    maxlength: [50, 'Technician ID cannot exceed 50 characters']
  },
  FinanceApproval: { type: Boolean, default: false },
});

module.exports = mongoose.model('ServiceReport', serviceReportSchema);
