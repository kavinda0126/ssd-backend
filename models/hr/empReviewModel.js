const mongoose = require("mongoose");

const empReviewSchema = new mongoose.Schema({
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
  type: {
    type: String,
    required: [true, 'Review type is required'],
    enum: {
      values: ['Positive', 'Negative'],
      message: 'Type must be Positive or Negative'
    }
  },
  review: {
    type: String,
    required: [true, 'Review is required'],
    trim: true,
    minlength: [3, 'Review must be at least 3 characters'],
    maxlength: [1000, 'Review cannot exceed 1000 characters']
  },
});

const EmpReview = mongoose.model("EmpReview", empReviewSchema);

module.exports = EmpReview;
