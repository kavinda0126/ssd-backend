const mongoose = require("mongoose");

const archiveAttendanceSchema = new mongoose.Schema({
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
      name: {
        type: String,
        required: [true, 'Employee name is required'],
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

const ArchiveAttendance = mongoose.model(
  "ArchiveAttendance",
  archiveAttendanceSchema
);

module.exports = ArchiveAttendance;
