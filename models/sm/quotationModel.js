const mongoose = require('mongoose');

const quotationSchema = new mongoose.Schema({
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
  services: [
    {
      name: {
        type: String,
        required: [true, 'Service name is required'],
        trim: true,
        minlength: [2, 'Service name must be at least 2 characters'],
        maxlength: [100, 'Service name cannot exceed 100 characters']
      },
      price: {
        type: Number,
        required: [true, 'Service price is required'],
        min: [0, 'Service price cannot be negative'],
        max: [1000000, 'Service price cannot exceed 1,000,000']
      },
    },
  ],
  borrowingItems: {
    type: String,
    trim: true,
    maxlength: [200, 'Borrowing items cannot exceed 200 characters']
  },
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative'],
    max: [10000000, 'Total price cannot exceed 10,000,000']
  },
});

const Quotation = mongoose.model('Quotation', quotationSchema);

module.exports = Quotation;
