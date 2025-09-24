const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
    cusId: {
        type: String,
        unique: true,
        immutable: true 
    },
    Name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [50, 'Name cannot exceed 50 characters'],
        match: [/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces']
    },
    contact: {
        type: String,
        required: [true, 'Contact number is required'],
        trim: true,
        match: [/^[0-9]{10}$/, 'Contact number must be exactly 10 digits'],
        validate: {
            validator: function(v) {
                return /^[0-9]{10}$/.test(v);
            },
            message: props => `${props.value} is not a valid contact number! Must be exactly 10 digits.`
        }
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        unique: true,
        match: [
            /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
            'Please provide a valid email address'
        ],
        maxlength: [100, 'Email cannot exceed 100 characters']
    },
    password: {
        type: String,
         required: function() {
            // Password is required only if googleId is not present
            return !this.googleId;
        },
    },
    address: {
        type: String,
   trim: true,
        maxlength: [200, 'Address cannot exceed 200 characters']
    },
    createdAt: {
        type: Date,
        default: Date.now,
        immutable: true
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
     googleId: {
        type: String,
    }
});

// Update the updatedAt field on save
registrationSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Pre-save hook for additional validations or sanitization
registrationSchema.pre('save', function(next) {
    // Additional custom validations could be added here
    next();
});

const Customer = mongoose.model("Customer", registrationSchema);
module.exports = Customer;