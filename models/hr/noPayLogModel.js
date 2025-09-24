const mongoose = require("mongoose");

const noPayLogSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  status: {
    type: String,
    required: [true, 'Status is required'],
    trim: true,
    enum: {
      values: ['Open', 'Closed', 'Pending'],
      message: 'Status must be Open, Closed, or Pending'
    }
  },
  absentWithoutLeave: [
    {
      empDBId: {
        type: String,
        required: [true, 'Employee DB ID is required'],
        trim: true,
        minlength: [2, 'Employee DB ID must be at least 2 characters'],
        maxlength: [40, 'Employee DB ID cannot exceed 40 characters']
      },
    },
  ],
});

const NoPayLogs = mongoose.model("NoPayLogs", noPayLogSchema);

module.exports = NoPayLogs;
