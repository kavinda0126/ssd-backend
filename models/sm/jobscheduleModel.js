// models/Job.js

const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Job date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v);
      },
      message: 'Job date must be a valid date'
    }
  },
  task: {
    type: String,
    required: [true, 'Task type is required'],
    trim: true,
    enum: {
      values: ['Service', 'testRun'],
      message: '{VALUE} is not a valid task type'
    }
  },
  technician: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'employees',
    required: [true, 'Technician is required']
  },
});

const Job = mongoose.model('Job', jobSchema);

module.exports = Job;
