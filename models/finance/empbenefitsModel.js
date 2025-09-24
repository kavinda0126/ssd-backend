const mongoose = require('mongoose');

// Define schema for EmpBenefits
const empBenefitsSchema = new mongoose.Schema({
    employeeid: {
        type: String,
        required: [true, 'Employee ID is required'],
        trim: true,
        minlength: [2, 'Employee ID must be at least 2 characters'],
        maxlength: [50, 'Employee ID cannot exceed 50 characters']
    },
    employeeName: {
        type: String,
        required: [true, 'Employee name is required'],
        trim: true,
        minlength: [2, 'Employee name must be at least 2 characters'],
        maxlength: [100, 'Employee name cannot exceed 100 characters']
    },
    updatedDate: {
        type: String,
        trim: true,
        match: [/^\d{4}-\d{2}-\d{2}$/, 'Updated date must be in YYYY-MM-DD format']
    },
    epftotal: {
        type: Number,
        default: 0,
        min: [0, 'EPF total cannot be negative'],
        max: [10000000, 'EPF total cannot exceed 10,000,000']
    },
    etftotal: {
        type: Number,
        default: 0,
        min: [0, 'ETF total cannot be negative'],
        max: [10000000, 'ETF total cannot exceed 10,000,000']
    }
});

// Create and export model
const EmpBenefits = mongoose.model('EmpBenefits', empBenefitsSchema);
module.exports = EmpBenefits;
