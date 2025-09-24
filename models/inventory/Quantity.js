const mongoose = require("mongoose");

const schema = mongoose.Schema;

const QuantitySchema = new schema({
    Product_name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        minlength: [2, 'Product name must be at least 2 characters'],
        maxlength: [100, 'Product name cannot exceed 100 characters']
    },
    Product_type: {
        type: String,
        required: [true, 'Product type is required'],
        trim: true,
        minlength: [2, 'Product type must be at least 2 characters'],
        maxlength: [100, 'Product type cannot exceed 100 characters']
    },
})

const Quantity = mongoose.model("Quantity", QuantitySchema);


module.exports = Quantity;
