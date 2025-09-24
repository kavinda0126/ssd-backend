const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({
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
    feedbackId: {
        type: String,
        required: [true, 'Feedback ID is required'],
        unique: true,
        trim: true
    },
    serviceType: {
        type: String,
        required: [true, 'Service type is required'],
        enum: {
            values: [
                "Periodical Services",
                "Mechanical Repairs",
                "Mobile Services",
                "Emergency Breakdowns",
                "Other",
            ],
            message: '{VALUE} is not a supported service type'
        }
    },
    employee: {
        type: String,
        required: [true, 'Employee type is required'],
        enum: {
            values: [
                "OnSite Technician",
                "Mobile Service Technician",
                "Service Manager",
                "Supervisor",
                "Other",
            ],
            message: '{VALUE} is not a supported employee type'
        }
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
    feedback: {
        type: String,
        required: [true, 'Feedback is required'],
        trim: true,
        minlength: [5, 'Feedback must be at least 5 characters long'],
        maxlength: [500, 'Feedback cannot exceed 500 characters']
    },
    rating: {
        type: String,
        validate: {
            validator: function(v) {
                return !v || ['1', '2', '3', '4', '5'].includes(v);
            },
            message: 'Rating must be between 1 and 5'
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
feedbackSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const Feedback = mongoose.model("Feedback", feedbackSchema);

module.exports = Feedback;