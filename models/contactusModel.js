const mongoose = require('mongoose');

const contactusSchema = new mongoose.Schema({
  cusName: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters'],
    match: [/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces']
  },
  cusEmail: {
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
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    minlength: [5, 'Message must be at least 5 characters long'],
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true 
  }
});

// Pre-save hook to sanitize inputs
contactusSchema.pre('save', function(next) {
  // Additional sanitization could be added here if needed
  next();
});

const contactus = mongoose.model('ContactUs', contactusSchema);

module.exports = contactus;