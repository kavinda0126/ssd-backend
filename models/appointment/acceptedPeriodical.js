//To connect with mongoDB
const mongoose = require("mongoose");

//Inside a schema we declare attributes
const schema = mongoose.Schema;
const acceptedperiodicalSchema = new schema({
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
  cusType: {
    type: String,
    required: [true, 'Customer type is required'],
    enum: {
      values: ['regular', 'premium', 'new'],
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
    maxLength: 4,
    match: [/^(19|20)\d{2}$/, 'Year must be a valid 4-digit year (1900-2099)']
  },
  lastServiceMonth: {
    type: String,
    required: [true, 'Last service month is required'],
    trim: true,
    enum: {
      values: ['January','February','March','April','May','June','July','August','September','October','November','December'],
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
    required: [true, 'Contact number is required'],
    validate: {
      validator: function(v) {
        return /^\d{10}$/.test(v.toString());
      },
      message: 'Contact number must be a 10-digit number'
    }
  },
  appointmentdate: {
    type: Date,
    required: [true, 'Appointment date is required'],
    validate: {
      validator: function(v) {
        return v instanceof Date && !isNaN(v);
      },
      message: 'Appointment date must be a valid date'
    }
  },
  appointmenttime: {
    type: String,
    required: [true, 'Appointment time is required'],
    trim: true
  },
  msg: {
    type: String,
    trim: true,
    maxlength: [500, 'Message cannot exceed 500 characters']
  },
});

//To pass this schema to a cluster in Mongo DB
const acceptedPeriodical = mongoose.model(
  "AcceptedPeriodicalAppointment",
  acceptedperiodicalSchema
);

module.exports = acceptedPeriodical;