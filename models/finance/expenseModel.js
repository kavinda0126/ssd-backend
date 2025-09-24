const mongoose = require("mongoose");

const ExpenseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [2, 'Title must be at least 2 characters'],
    maxlength: [50, 'Title cannot exceed 50 characters']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative'],
    max: [10000000, 'Amount cannot exceed 10,000,000']
  },
  type: {
    type: String,
    required: [true, 'Type is required'],
    trim: true,
    minlength: [2, 'Type must be at least 2 characters'],
    maxlength: [50, 'Type cannot exceed 50 characters']
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v);
      },
      message: 'Date must be a valid date'
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [255, 'Description cannot exceed 255 characters']
  },
});

module.exports = mongoose.model("Expense", ExpenseSchema);
