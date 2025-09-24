const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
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
    trim: true,
    minlength: [2, 'Position must be at least 2 characters'],
    maxlength: [50, 'Position cannot exceed 50 characters']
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
    minlength: [6, 'Password must be at least 6 characters'],
    maxlength: [100, 'Password cannot exceed 100 characters']
  },
  points: {
    type: Number,
    required: [true, 'Points are required'],
    min: [0, 'Points cannot be negative'],
    max: [1000000, 'Points cannot exceed 1,000,000']
  },
});

const Employee = mongoose.model("Employee", employeeSchema);

module.exports = Employee;
