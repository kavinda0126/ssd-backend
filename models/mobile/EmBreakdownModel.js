const mongoose = require("mongoose");

const breakdownrequestsSchema = new mongoose.Schema({
  cusName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
    minlength: [2, 'Customer name must be at least 2 characters'],
    maxlength: [50, 'Customer name cannot exceed 50 characters']
  },
  cusEmail: {
    type: String,
    required: [true, 'Customer email is required'],
    trim: true,
    lowercase: true,
    match: [
      /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
      'Invalid email address',
    ]
  },
  vehicleNo: {
    type: String,
    required: [true, 'Vehicle number is required'],
    trim: true,
    match: [/^[A-Z0-9-]+$/, 'Vehicle number must contain only uppercase letters, numbers, and hyphens'],
    minlength: [4, 'Vehicle number must be at least 4 characters'],
    maxlength: [20, 'Vehicle number cannot exceed 20 characters']
  },
  reqLocation: {
    type: String,
    required: [true, 'Request location is required'],
    trim: true,
    maxlength: [200, 'Request location cannot exceed 200 characters']
  },
  issue: {
    type: String,
    required: [true, 'Issue description is required'],
    trim: true,
    minlength: [5, 'Issue description must be at least 5 characters'],
    maxlength: [500, 'Issue description cannot exceed 500 characters']
  },
  contactNo: {
    type: String,
    required: [true, 'Contact number is required'],
    trim: true,
    match: [/^\d{10}$/, 'Contact number must be a 10-digit number']
  },
  technician: {
    type: String,
    trim: true,
    maxlength: [50, 'Technician name cannot exceed 50 characters']
  },
},{timestamps:true});

module.exports = mongoose.model("BreakdownRequests", breakdownrequestsSchema);

/*
match: [
  /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
  "Invalid email address",
],*/