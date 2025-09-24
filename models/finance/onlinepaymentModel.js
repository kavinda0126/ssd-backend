// models/OnlinePayment.js

const mongoose = require('mongoose');

const onlinePaymentSchema = new mongoose.Schema({
    merchant_id: {
        type: String,
        required: [true, 'Merchant ID is required'],
        trim: true,
        minlength: [2, 'Merchant ID must be at least 2 characters'],
        maxlength: [50, 'Merchant ID cannot exceed 50 characters']
    },
    order_id: {
        type: String,
        required: [true, 'Order ID is required'],
        trim: true,
        minlength: [2, 'Order ID must be at least 2 characters'],
        maxlength: [50, 'Order ID cannot exceed 50 characters']
    },
    payment_id: {
        type: String,
        required: [true, 'Payment ID is required'],
        trim: true,
        minlength: [2, 'Payment ID must be at least 2 characters'],
        maxlength: [50, 'Payment ID cannot exceed 50 characters']
    },
    payhere_amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0, 'Amount cannot be negative'],
        max: [10000000, 'Amount cannot exceed 10,000,000']
    },
    payhere_currency: {
        type: String,
        required: [true, 'Currency is required'],
        trim: true,
        minlength: [2, 'Currency must be at least 2 characters'],
        maxlength: [10, 'Currency cannot exceed 10 characters']
    },
    status_code: {
        type: Number,
        required: [true, 'Status code is required'],
        min: [0, 'Status code cannot be negative'],
        max: [9999, 'Status code cannot exceed 9999']
    },
    custom_1: {
        type: String,
        trim: true,
        maxlength: [100, 'Custom 1 cannot exceed 100 characters']
    },
    custom_2: {
        type: String,
        trim: true,
        maxlength: [100, 'Custom 2 cannot exceed 100 characters']
    },
    method: {
        type: String,
        required: [true, 'Method is required'],
        trim: true,
        minlength: [2, 'Method must be at least 2 characters'],
        maxlength: [50, 'Method cannot exceed 50 characters']
    },
    status_message: {
        type: String,
        trim: true,
        maxlength: [200, 'Status message cannot exceed 200 characters']
    },
    card_holder_name: {
        type: String,
        trim: true,
        maxlength: [100, 'Card holder name cannot exceed 100 characters']
    },
    card_no: {
        type: String,
        trim: true,
        match: [/^\d{12,19}$/, 'Card number must be 12-19 digits']
    },
    card_expiry: {
        type: String,
        trim: true,
        match: [/^(0[1-9]|1[0-2])\/(\d{2})$/, 'Card expiry must be in MM/YY format']
    },
    sv: Boolean,
    created_at: {
        type: Date,
        default: Date.now
    }
});


module.exports = mongoose.model('OnlinePayment', onlinePaymentSchema);



