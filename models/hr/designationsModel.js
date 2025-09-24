const mongoose = require("mongoose");

const designationsSchema = new mongoose.Schema({
  position: {
    type: String,
    required: [true, 'Position is required'],
    trim: true,
    minlength: [2, 'Position must be at least 2 characters'],
    maxlength: [50, 'Position cannot exceed 50 characters']
  },
  basicSalary: {
    type: Number,
    required: [true, 'Basic salary is required'],
    min: [0, 'Basic salary cannot be negative'],
    max: [10000000, 'Basic salary cannot exceed 10,000,000']
  },
});

const Designations = mongoose.model("Designations", designationsSchema);

module.exports = Designations;
