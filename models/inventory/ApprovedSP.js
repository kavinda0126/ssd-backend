const mongoose = require("mongoose");

const schema = mongoose.Schema;

const aspSchema = new schema({
    id: {
        type: String,
        required: [true, 'ID is required'],
        trim: true,
        minlength: [2, 'ID must be at least 2 characters'],
        maxlength: [50, 'ID cannot exceed 50 characters']
    },
    orderId: {
        type: String,
        required: [true, 'Order ID is required'],
        trim: true,
        minlength: [2, 'Order ID must be at least 2 characters'],
        maxlength: [50, 'Order ID cannot exceed 50 characters']
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    vehicleNumber: {
        type: String,
        required: [true, 'Vehicle number is required'],
        trim: true,
        match: [/^[A-Z0-9-]+$/, 'Vehicle number must contain only uppercase letters, numbers, and hyphens'],
        minlength: [4, 'Vehicle number must be at least 4 characters'],
        maxlength: [20, 'Vehicle number cannot exceed 20 characters']
    },
    brand: {
        type: String,
        required: [true, 'Brand is required'],
        trim: true,
        minlength: [2, 'Brand must be at least 2 characters'],
        maxlength: [50, 'Brand cannot exceed 50 characters']
    },
    model: {
        type: String,
        required: [true, 'Model is required'],
        trim: true,
        minlength: [1, 'Model must be at least 1 character'],
        maxlength: [50, 'Model cannot exceed 50 characters']
    },
    year: {
        type: Number,
        required: [true, 'Year is required'],
        min: [1900, 'Year must be after 1900'],
        max: [2100, 'Year must be before 2100']
    },
    color: {
        type: String,
        required: [true, 'Color is required'],
        trim: true,
        minlength: [2, 'Color must be at least 2 characters'],
        maxlength: [30, 'Color cannot exceed 30 characters']
    },
    contactNumber: {
        type: String,
        required: [true, 'Contact number is required'],
        trim: true,
        match: [/^\d{10}$/, 'Contact number must be a 10-digit number']
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        minlength: [5, 'Description must be at least 5 characters'],
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    image: {
        type: String,
        required: [true, 'Image is required'],
        trim: true,
        maxlength: [200, 'Image path cannot exceed 200 characters']
    },
    status: {
        type: String,
        required: [true, 'Status is required'],
        trim: true,
        enum: {
            values: ['pending', 'approved', 'rejected', 'completed'],
            message: '{VALUE} is not a valid status'
        }
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        match: [
            /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/,
            'Invalid email address',
        ]
    },
    total: {
        type: Number,
        required: [true, 'Total is required'],
        min: [0, 'Total cannot be negative'],
        max: [10000000, 'Total cannot exceed 10,000,000']
    },
    orderdate: {
        type: Date,
        default: Date.now,
        required: [true, 'Order date is required'],
        validate: {
            validator: function(v) {
                return v instanceof Date && !isNaN(v);
            },
            message: 'Order date must be a valid date'
        }
    },
    completeddate: {
        type: Date,
        default: Date.now,
        validate: {
            validator: function(v) {
                return !v || (v instanceof Date && !isNaN(v));
            },
            message: 'Completed date must be a valid date'
        }
    },
    paymentId: {
        type: String,
        default: 'not assigned',
        trim: true,
        maxlength: [50, 'Payment ID cannot exceed 50 characters']
    }
})

const asp = mongoose.model("ApprovedSpareParts", aspSchema);


module.exports = asp;
