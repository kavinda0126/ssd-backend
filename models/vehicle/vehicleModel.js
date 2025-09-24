const mongoose = require("mongoose");

const VehicleSchema = new mongoose.Schema({
  vehicleNo: {
    type: String,
    required: [true, 'Vehicle number is required'],
    trim: true,
    unique: true,
    match: [/^[A-Z0-9-]+$/, 'Vehicle number must contain only uppercase letters, numbers, and hyphens']
  },
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    trim: true,
    minlength: [2, 'Brand must be at least 2 characters long'],
    maxlength: [30, 'Brand cannot exceed 30 characters']
  },
  model: {
    type: String,
    required: [true, 'Model is required'],
    trim: true,
    minlength: [1, 'Model must be at least 1 character long'],
    maxlength: [30, 'Model cannot exceed 30 characters']
  },
  year: {
    type: String,
    required: [true, 'Year is required'],
    trim: true,
    match: [/^(19|20)\d{2}$/, 'Year must be a valid 4-digit year (1900-2099)']
  },
  name: {
    type: String,
    required: [true, 'Owner name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  contact: {
    type: String,
    required: [true, 'Contact number is required'],
    trim: true,
    match: [/^[0-9]{10}$/, 'Contact number must be exactly 10 digits']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [
      /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
      'Please provide a valid email address'
    ],
    maxlength: [100, 'Email cannot exceed 100 characters']
  },
  type: {
    type: String,
    enum: {
      values: ['government', 'nonGovernment'],
      message: '{VALUE} is not a supported vehicle type'
    },
    required: [true, 'Vehicle type is required']
  },
  records: [
    {
      type: String,
      validate: {
        validator: function(v) {
          return v && v.length > 0;
        },
        message: 'Invalid record path or URL'
      }
    },
  ],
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
VehicleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const VehicleModel = mongoose.model("vehicles", VehicleSchema);

module.exports = VehicleModel;
