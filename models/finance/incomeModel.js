const mongoose = require("mongoose");
const IncomeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [50, 'Title cannot exceed 50 characters']
    },
    serviceInvoiceId: {
      type: String,
      trim: true,
      maxlength: [50, 'Service invoice ID cannot exceed 50 characters']
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
      max: [10000000, 'Amount cannot exceed 10,000,000']
    },
    type: {
      type: String,
      trim: true,
      minlength: [2, 'Type must be at least 2 characters'],
      maxlength: [50, 'Type cannot exceed 50 characters']
    },
    date: {
      type: String,
      required: [true, 'Date is required'],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format']
    },
    time: {
      type: String,
      required: [true, 'Time is required'],
      trim: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM 24-hour format']
    },
    status: {
      type: String,
      trim: true,
      enum: {
        values: ['pending', 'received', 'cancelled'],
        message: '{VALUE} is not a valid status'
      }
    },
  },
  { timestamps: true }
);


module.exports = mongoose.model("Income", IncomeSchema);
