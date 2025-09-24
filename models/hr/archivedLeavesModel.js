const mongoose = require("mongoose");

const archiveLeavesSchema = new mongoose.Schema({
  empId: {
    type: String,
    required: [true, 'Employee ID is required'],
    trim: true,
    minlength: [2, 'Employee ID must be at least 2 characters'],
    maxlength: [20, 'Employee ID cannot exceed 20 characters']
  },
  empDBId: {
    type: String,
    required: [true, 'Employee DB ID is required'],
    trim: true,
    minlength: [2, 'Employee DB ID must be at least 2 characters'],
    maxlength: [40, 'Employee DB ID cannot exceed 40 characters']
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  days: {
    type: Number,
    required: [true, 'Number of days is required'],
    min: [1, 'Days must be at least 1'],
    max: [365, 'Days cannot exceed 365']
  },
  fromDate: {
    type: Date,
    required: [true, 'From date is required']
  },
  toDate: {
    type: Date,
    required: [true, 'To date is required']
  },
  reason: {
    type: String,
    required: [true, 'Reason is required'],
    trim: true,
    minlength: [3, 'Reason must be at least 3 characters'],
    maxlength: [300, 'Reason cannot exceed 300 characters']
  },
  status: {
    type: String,
    required: [true, 'Status is required'],
    enum: {
      values: ['Approved', 'Rejected', 'Pending'],
      message: 'Status must be Approved, Rejected, or Pending'
    }
  },
  reqDate: {
    type: Date,
    required: [true, 'Request date is required']
  },
  archDate: {
    type: Date,
    required: [true, 'Archive date is required']
  },
});

const ArchiveLeaves = mongoose.model("ArchiveLeaves", archiveLeavesSchema);

module.exports = ArchiveLeaves;
