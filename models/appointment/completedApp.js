//To connect with mongoDB
const mongoose = require("mongoose");

//Inside a schema we declare attributes
const schema = mongoose.Schema;
const completedappointmentSchema = new schema({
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
    serviceType: {
        type: String,
        required: [true, 'Service type is required'],
        trim: true
    },
    issue: {
        type: String,
        required: [true, 'Issue description is required'],
        trim: true,
        minlength: [10, 'Issue description must be at least 10 characters long'],
        maxlength: [500, 'Issue description cannot exceed 500 characters']
    },
    contactNo: {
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
    }
});

//To pass this schema to a cluster in Mongo DB
const completedappointment = mongoose.model("completedappointment", completedappointmentSchema);

module.exports = completedappointment;
