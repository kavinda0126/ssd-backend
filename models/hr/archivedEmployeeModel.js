const mongoose = require("mongoose");

const archivedEmployeeSchema = new mongoose.Schema({
  empId: {
    type: String,
    required: [true, 'Employee ID is required'],
    trim: true,
    minlength: [2, 'Employee ID must be at least 2 characters'],
    maxlength: [20, 'Employee ID cannot exceed 20 characters']
  },
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    minlength: [2, 'First name must be at least 2 characters'],
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    minlength: [2, 'Last name must be at least 2 characters'],
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  birthDate: {
    type: Date,
    required: [true, 'Birth date is required']
  },
  nic: {
    type: String,
    required: [true, 'NIC is required'],
    trim: true,
    match: [/^[0-9]{9}[vVxX]|[0-9]{12}$/,'NIC must be 9 digits followed by V/X or 12 digits'],
    maxlength: [12, 'NIC cannot exceed 12 characters']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
    minlength: [5, 'Address must be at least 5 characters'],
    maxlength: [200, 'Address cannot exceed 200 characters']
  },
  gender: {
    type: String,
    required: [true, 'Gender is required'],
    enum: {
      values: ['Male', 'Female', 'Other'],
      message: 'Gender must be Male, Female, or Other'
    }
  },
  contact: {
    type: String,
    required: [true, 'Contact number is required'],
    trim: true,
    match: [/^\d{10}$/,'Contact number must be 10 digits']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  position: {
    type: String,
    required: [true, 'Position is required'],
    enum: {
      values: [
        'HR Manager',
        'Inventory Manager',
        'Service Manager',
        'Finance Manager',
        'Supervisor',
        'Technician',
      ],
      message: 'Position must be a valid role'
    }
  },
  photo: {
    type: String,
    trim: true,
    maxlength: [200, 'Photo path cannot exceed 200 characters']
  },
  documents: [
    {
      type: String,
      trim: true,
      maxlength: [200, 'Document path cannot exceed 200 characters']
    }
  ],
  otherDetails: {
    type: String,
    trim: true,
    maxlength: [500, 'Other details cannot exceed 500 characters']
  },
  email: {
    type: String,
    required: [
      function () {
        // Require email field only for manager or supervisor positions
        return (
          this.position === 'HR Manager' ||
          this.position === 'Inventory Manager' ||
          this.position === 'Service Manager' ||
          this.position === 'Finance Manager' ||
          this.position === 'Supervisor'
        );
      },
      'Email is required for managers and supervisors'
    ],
    trim: true,
    lowercase: true,
    match: [
      /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
      'Invalid email address',
    ],
    maxlength: [100, 'Email cannot exceed 100 characters']
  },
  password: {
    type: String,
    required: [
      function () {
        // Require password field only for manager or supervisor positions
        return (
          this.position === 'HR Manager' ||
          this.position === 'Inventory Manager' ||
          this.position === 'Service Manager' ||
          this.position === 'Finance Manager' ||
          this.position === 'Supervisor'
        );
      },
      'Password is required for managers and supervisors'
    ],
    minlength: [6, 'Password must be at least 6 characters'],
    maxlength: [100, 'Password cannot exceed 100 characters']
  },
  basicSalary: {
    type: Number,
    required: [true, 'Basic salary is required'],
    min: [0, 'Basic salary cannot be negative'],
    max: [10000000, 'Basic salary cannot exceed 10,000,000']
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
});

const ArchivedEmployee = mongoose.model(
  "ArchivedEmployee",
  archivedEmployeeSchema
);

module.exports = ArchivedEmployee;
