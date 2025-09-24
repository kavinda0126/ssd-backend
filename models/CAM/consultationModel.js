const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema({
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
    consultId: {
        type: String,
        required: [true, 'Consultation ID is required'],
        unique: true,
        trim: true
    },
    vehicleType: {
        type: String,
        required: [true, 'Vehicle type is required'],
        trim: true,
        enum: {
            values: ['Car', 'Van', 'SUV', 'Truck', 'Motorcycle', 'Other'],
            message: '{VALUE} is not a supported vehicle type'
        }
    },
    component: {
        type: String,
        required: [true, 'Component is required'],
        trim: true,
        minlength: [2, 'Component must be at least 2 characters long'],
        maxlength: [50, 'Component cannot exceed 50 characters']
    },
    issue: {
        type: String,
        required: [true, 'Issue description is required'],
        trim: true,
        minlength: [10, 'Issue description must be at least 10 characters long'],
        maxlength: [255, 'Issue description cannot exceed 255 characters']
    },
    solution: {
        type: String,
        trim: true,
        maxlength: [255, 'Solution cannot exceed 255 characters']
    },
    newsolution: {
        type: String,
        trim: true,
        maxlength: [255, 'New solution cannot exceed 255 characters']
    },
    files: [
        {
            type: String,
            validate: {
                validator: function(v) {
                    return v && v.length > 0;
                },
                message: 'Invalid file path or URL'
            }
        }
    ],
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
consultationSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const Consultation = mongoose.model("consultation", consultationSchema);

module.exports = Consultation;