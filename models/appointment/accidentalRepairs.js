const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const accidentalSchema = new Schema({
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
        minlength: [10, 'Damage description must be at least 10 characters long'],
        maxlength: [500, 'Damage description cannot exceed 500 characters']
    },
    contactNo: {
        type: Number,
        required: [true, 'Contact number is required'],
        validate: {
            validator: function(v) {
                return /^\d{9}$/.test(v.toString());
            },
            message: props => `${props.value} is not a valid contact number! Must be exactly 10 digits.`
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
       // match: [/^([01]\d|2[0-3]).([0-5]\d)am$/, 'Time must be in HH:MM format']
    },
    image: {
        type: String,
        trim: true,
        validate: {
            validator: function(v) {
                // Optional field, but if provided, validate it's a valid image URL or path
                return !v || /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(v);
            },
            message: 'Image must be a valid image file path or URL'
        }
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
accidentalSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const accidentalRepairs = mongoose.model("accidentalRepairs", accidentalSchema);

module.exports = accidentalRepairs;