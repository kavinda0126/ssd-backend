const mongoose = require("mongoose");

const archivedRecordSchema = new mongoose.Schema({
  vnumber: {
    type: String,
    required: [true, 'Vehicle number is required'],
    trim: true,
    match: [/^[A-Z0-9-]+$/, 'Vehicle number must contain only uppercase letters, numbers, and hyphens'],
    minlength: [4, 'Vehicle number must be at least 4 characters'],
    maxlength: [20, 'Vehicle number cannot exceed 20 characters']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v);
      },
      message: 'Start date must be a valid date'
    }
  },
  inumber: {
    type: String,
    required: [true, 'Invoice number is required'],
    trim: true,
    minlength: [2, 'Invoice number must be at least 2 characters'],
    maxlength: [30, 'Invoice number cannot exceed 30 characters']
  },
  EndDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v);
      },
      message: 'End date must be a valid date'
    }
  },
  quotation: {
    type: String,
    trim: true,
    maxlength: [200, 'Quotation path cannot exceed 200 characters']
  },
  documents: [
    {
      type: String,
      trim: true,
      maxlength: [200, 'Document path cannot exceed 200 characters']
    },
  ],
  otherDetails: {
    type: String,
    trim: true,
    maxlength: [500, 'Other details cannot exceed 500 characters']
  },
  email: {
    type: String,
    required: function () {
      return this.position === "Manager" || this.position === "Supervisor";
    },
    trim: true,
    lowercase: true,
    match: [
      /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
      'Invalid email address',
    ],
  },
  password: {
    type: String,
    required: function () {
      return this.position === "Manager" || this.position === "Supervisor";
    },
    minlength: [6, 'Password must be at least 6 characters'],
    maxlength: [100, 'Password cannot exceed 100 characters']
  },
});

const ArchivedRecord = mongoose.model("ArchivedRecord", archivedRecordSchema);

module.exports = ArchivedRecord;