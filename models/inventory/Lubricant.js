const mongoose = require("mongoose");

const schema = mongoose.Schema;

const LubricantSchema = new schema({
    Product_name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        minlength: [2, 'Product name must be at least 2 characters'],
        maxlength: [100, 'Product name cannot exceed 100 characters']
    },
    Product_brand: {
        type: String,
        required: [true, 'Product brand is required'],
        trim: true,
        minlength: [2, 'Product brand must be at least 2 characters'],
        maxlength: [100, 'Product brand cannot exceed 100 characters']
    },
    Quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [1, 'Quantity must be at least 1'],
        max: [10000, 'Quantity cannot exceed 10,000']
    },
    Unit_price: {
        type: Number,
        required: [true, 'Unit price is required'],
        min: [0, 'Unit price cannot be negative'],
        max: [1000000, 'Unit price cannot exceed 1,000,000']
    },
    image: {
        type: String,
        trim: true,
        maxlength: [200, 'Image path cannot exceed 200 characters']
    },
})

const Lubricant = mongoose.model("Lubricant", LubricantSchema);


module.exports = Lubricant;
