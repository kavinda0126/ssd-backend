const { StringFormat } = require('firebase/storage');
const mongoose = require('mongoose');

const paymentHistorySchema = new mongoose.Schema({
  invoice_id: {
    type: String,
    required: [true, 'Invoice ID is required'],
    trim: true,
    minlength: [2, 'Invoice ID must be at least 2 characters'],
    maxlength: [50, 'Invoice ID cannot exceed 50 characters']
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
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
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative'],
    max: [10000000, 'Amount cannot exceed 10,000,000']
  },
  date: {
    type: String,
    trim: true,
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format']
  },
  url: {
    type: String,
    trim: true,
    maxlength: [200, 'URL cannot exceed 200 characters']
  },
});

const PaymentHistory = mongoose.model('PaymentHistory', paymentHistorySchema);

module.exports = PaymentHistory;
