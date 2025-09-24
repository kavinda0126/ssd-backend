//To connect with mongoDB
const mongoose = require("mongoose");

//Inside a schema we declare attributes
const schema = mongoose.Schema;
const periodicalSchema = new schema({
  userId: {
    type: String,
    required: [true, 'User ID is required'],
    trim: true
  }, 
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [
      /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
      'Please provide a valid email address'
    ]
  },
  cusType: {
    type: String,
    required: [true, 'Customer type is required'],
    enum: {
      values: ['Non-Government', 'Government'],
      message: '{VALUE} is not a valid customer type'
    }
  },
  vType: {
    type: String,
    required: [true, 'Vehicle type is required'],
    trim: true
  },
  vNo: {
    type: String,
    required: [true, 'Vehicle number is required'],
    trim: true,
    match: [/^[A-Z0-9-]+$/, 'Vehicle number must contain only uppercase letters, numbers, and hyphens']
  },
  sType: {
    type: String,
    required: [true, 'Service type is required'],
    trim: true
  },
  lastServiceYear: {
    type: String,
    required: [true, 'Last service year is required'],
    maxLength: 15,
    match: [/^(19|20)\d{2}$/, 'Year must be a valid 4-digit year (1900-2099)']
  },
  lastServiceMonth: {
    type: String,
    required: [true, 'Last service month is required'],
    enum: {
      values: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      message: '{VALUE} is not a valid month'
    }
  },
  mileage: {
    type: Number,
    required: [true, 'Mileage is required'],
    min: [0, 'Mileage cannot be negative'],
    max: [1000000, 'Mileage cannot exceed 1,000,000']
  },
  phone: {
    type: Number,
    required: [true, 'Phone number is required'],
    validate: {
      validator: function(v) {
        return /^\d{9}$/.test(v.toString());
      },
      message: props => `${props.value} is not a valid phone number! Must be exactly 10 digits.`
    }
  },
  appointmentdate: {
    type: Date,
    required: [true, 'Appointment date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v) && v >= new Date();
      },
      message: 'Appointment date must be a valid future date'
    }
  },
  appointmenttime: {
    type: String,
    required: [true, 'Appointment time is required'],
    //match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format']
  },
  msg: {
    type: String,
    trim: true,
    maxlength: [500, 'Message cannot exceed 500 characters']
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update the updatedAt field on save
periodicalSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

//To pass this schema to a cluster in Mongo DB
const periodicalAppointment = mongoose.model(
  "PeriodicalAppointment",
  periodicalSchema
);

module.exports = periodicalAppointment;