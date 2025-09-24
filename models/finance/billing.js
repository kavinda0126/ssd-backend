const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const billingSchema = new Schema({
  serviceRecordId: {
    type: String,
    required: [true, 'Service record ID is required'],
    trim: true,
    minlength: [2, 'Service record ID must be at least 2 characters'],
    maxlength: [50, 'Service record ID cannot exceed 50 characters']
  },
  paymentInvoiceId: {
    type: String,
    required: [true, 'Payment invoice ID is required'],
    trim: true,
    minlength: [2, 'Payment invoice ID must be at least 2 characters'],
    maxlength: [50, 'Payment invoice ID cannot exceed 50 characters']
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
    minlength: [5, 'Address must be at least 5 characters'],
    maxlength: [200, 'Address cannot exceed 200 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [
      /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
      'Invalid email address',
    ]
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^\d{10}$/, 'Phone number must be a 10-digit number']
  },
  partsPrice: {
    type: Number,
    required: [true, 'Parts price is required'],
    min: [0, 'Parts price cannot be negative'],
    max: [10000000, 'Parts price cannot exceed 10,000,000']
  },
  partsDiscount: {
    type: Number,
    min: [0, 'Parts discount cannot be negative'],
    max: [10000000, 'Parts discount cannot exceed 10,000,000']
  },
  servicePrice: {
    type: Number,
    required: [true, 'Service price is required'],
    min: [0, 'Service price cannot be negative'],
    max: [10000000, 'Service price cannot exceed 10,000,000']
  },
  serviceDiscount: {
    type: Number,
    min: [0, 'Service discount cannot be negative'],
    max: [10000000, 'Service discount cannot exceed 10,000,000']
  },
  taxRate: {
    type: Number,
    min: [0, 'Tax rate cannot be negative'],
    max: [100, 'Tax rate cannot exceed 100']
  },
  total: {
    type: Number,
    required: [true, 'Total is required'],
    min: [0, 'Total cannot be negative'],
    max: [10000000, 'Total cannot exceed 10,000,000']
  },
  currentDate: {
    type: String,
    trim: true,
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Current date must be in YYYY-MM-DD format']
  },
  currentTime: {
    type: String,
    trim: true,
    match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Current time must be in HH:MM 24-hour format']
  },
  status: {
    type: String,
    default: 'pending',
    trim: true,
    enum: {
      values: ['pending', 'paid', 'cancelled'],
      message: '{VALUE} is not a valid status'
    }
  }
});

const Billing = mongoose.model('Bill', billingSchema);

module.exports = Billing;
