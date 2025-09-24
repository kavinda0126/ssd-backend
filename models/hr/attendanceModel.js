const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  time: {
    type: String,
    required: [true, 'Time is required'],
    trim: true,
    match: [/^([01]\d|2[0-3]):([0-5]\d)$/,'Time must be in HH:MM 24-hour format']
  },
  employeeAttendance: [
    {
      empDBId: {
        type: String,
        required: [true, 'Employee DB ID is required'],
        trim: true,
        minlength: [2, 'Employee DB ID must be at least 2 characters'],
        maxlength: [40, 'Employee DB ID cannot exceed 40 characters']
      },
      empId: {
        type: String,
        required: [true, 'Employee ID is required'],
        trim: true,
        minlength: [2, 'Employee ID must be at least 2 characters'],
        maxlength: [20, 'Employee ID cannot exceed 20 characters']
      },
      name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [100, 'Name cannot exceed 100 characters']
      },
      value: {
        type: Boolean,
        required: [true, 'Attendance value is required']
      },
    },
  ],
});

const Attendance = mongoose.model("Attendance", attendanceSchema);

module.exports = Attendance;
