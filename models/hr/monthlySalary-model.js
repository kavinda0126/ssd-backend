const mongoose = require("mongoose");

const monthlySalarySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  month: {
    type: String,
    required: [true, 'Month is required'],
    trim: true,
    match: [/^(0[1-9]|1[0-2])-(19|20)\d\d$/, 'Month must be in MM-YYYY format']
  },
  status: {
    type: String,
    trim: true,
    enum: {
      values: ['pending', 'processed', 'approved', 'rejected'],
      message: 'Status must be pending, processed, approved, or rejected'
    },
    default: 'pending'
  },
  salaries: [
    {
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
      position: {
        type: String,
        required: [true, 'Position is required'],
        trim: true,
        minlength: [2, 'Position must be at least 2 characters'],
        maxlength: [50, 'Position cannot exceed 50 characters']
      },
      basicSalary: {
        type: Number,
        required: [true, 'Basic salary is required'],
        min: [0, 'Basic salary cannot be negative'],
        max: [10000000, 'Basic salary cannot exceed 10,000,000']
      },
      allowance: {
        type: Number,
        required: [true, 'Allowance is required'],
        min: [0, 'Allowance cannot be negative'],
        max: [1000000, 'Allowance cannot exceed 1,000,000']
      },
      totalSal: {
        type: Number,
        required: [true, 'Total salary is required'],
        min: [0, 'Total salary cannot be negative'],
        max: [20000000, 'Total salary cannot exceed 20,000,000']
      },
      noPay: {
        type: Number,
        required: [true, 'No pay is required'],
        min: [0, 'No pay cannot be negative'],
        max: [365, 'No pay cannot exceed 365 days']
      },
      EPFC: {
        type: Number,
        required: [true, 'EPF (Company) is required'],
        min: [0, 'EPFC cannot be negative'],
        max: [1000000, 'EPFC cannot exceed 1,000,000']
      },
      EPFE: {
        type: Number,
        required: [true, 'EPF (Employee) is required'],
        min: [0, 'EPFE cannot be negative'],
        max: [1000000, 'EPFE cannot exceed 1,000,000']
      },
      EPFT: {
        type: Number,
        required: [true, 'EPF (Total) is required'],
        min: [0, 'EPFT cannot be negative'],
        max: [2000000, 'EPFT cannot exceed 2,000,000']
      },
      ETF: {
        type: Number,
        required: [true, 'ETF is required'],
        min: [0, 'ETF cannot be negative'],
        max: [1000000, 'ETF cannot exceed 1,000,000']
      },
      netSal: {
        type: Number,
        required: [true, 'Net salary is required'],
        min: [0, 'Net salary cannot be negative'],
        max: [20000000, 'Net salary cannot exceed 20,000,000']
      },
      bank: {
        type: String,
        required: [true, 'Bank is required'],
        trim: true,
        maxlength: [100, 'Bank name cannot exceed 100 characters']
      },
      branch: {
        type: String,
        required: [true, 'Branch is required'],
        trim: true,
        maxlength: [100, 'Branch name cannot exceed 100 characters']
      },
      account: {
        type: Number,
        required: [true, 'Account number is required'],
        min: [10000000, 'Account number must be at least 8 digits'],
        max: [999999999999, 'Account number cannot exceed 12 digits']
      },
    },
  ],
});

const MonthlySalary = mongoose.model("MonthlySalary", monthlySalarySchema);

module.exports = MonthlySalary;
