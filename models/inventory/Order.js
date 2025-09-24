const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const orderSchema = new Schema({
    orderId: {
        type: String,
        required: [true, 'Order ID is required'],
        trim: true,
        minlength: [2, 'Order ID must be at least 2 characters'],
        maxlength: [50, 'Order ID cannot exceed 50 characters']
    },
    date: {
        type: Date,
        required: [true, 'Order date is required'],
        validate: {
            validator: function(v) {
                return v instanceof Date && !isNaN(v);
            },
            message: 'Order date must be a valid date'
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
    products: [{
        product_name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            minlength: [2, 'Product name must be at least 2 characters'],
            maxlength: [100, 'Product name cannot exceed 100 characters']
        },
        unit_price: {
            type: Number,
            required: [true, 'Unit price is required'],
            min: [0, 'Unit price cannot be negative'],
            max: [1000000, 'Unit price cannot exceed 1,000,000']
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [1, 'Quantity must be at least 1'],
            max: [10000, 'Quantity cannot exceed 10,000']
        }
    }],
    total: {
        type: Number,
        required: [true, 'Total is required'],
        min: [0, 'Total cannot be negative'],
        max: [10000000, 'Total cannot exceed 10,000,000']
    },
    status: {
        type: String,
        required: [true, 'Status is required'],
        trim: true,
        enum: {
            values: ['pending', 'processing', 'completed', 'cancelled'],
            message: '{VALUE} is not a valid status'
        }
    },
    paymentId: {
        type: String,
        default: 'not assigned',
        trim: true,
        maxlength: [50, 'Payment ID cannot exceed 50 characters']
    }
});

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
