const mongoose = require('mongoose');

// Define the schema for the InPersonRecordModel
const inPersonRecordSchema = new mongoose.Schema({
    paymentInvoiceId: {
        type: String,
        required: [true, 'Payment invoice ID is required'],
        trim: true,
        minlength: [2, 'Payment invoice ID must be at least 2 characters'],
        maxlength: [50, 'Payment invoice ID cannot exceed 50 characters']
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [100, 'Name cannot exceed 100 characters']
    },
    date: {
        type: String,
        trim: true,
        match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format']
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0, 'Amount cannot be negative'],
        max: [10000000, 'Amount cannot exceed 10,000,000']
    },
    downloadURL: {
        type: String,
        required: [true, 'Download URL is required'],
        trim: true,
        maxlength: [200, 'Download URL cannot exceed 200 characters']
    }
});

// Create the InPersonRecordModel based on the schema
const InPersonRecordModel = mongoose.model('InPersonRecord', inPersonRecordSchema);

module.exports = InPersonRecordModel;
