const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const acceptedaccidentalSchema = new Schema({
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
    dateAccidentaOccured: {
        type: Date,
        required: [true, 'Accident date is required'],
        validate: {
            validator: function(v) {
                return v instanceof Date && !isNaN(v) && v <= new Date();
            },
            message: 'Accident date must be a valid past or current date'
        }
    },
    damagedOccured: {
        type: String,
        required: [true, 'Damage description is required'],
        trim: true,
        minlength: [5, 'Damage description must be at least 5 characters long'],
        maxlength: [500, 'Damage description cannot exceed 500 characters']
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
    },
    image: {
        type: String,
        trim: true
    }
})
const acceptedaccidentalRepairs = mongoose.model("acceptedaccidental",acceptedaccidentalSchema);

module.exports=acceptedaccidentalRepairs;