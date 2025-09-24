const mongoose = require("mongoose");

const feedbackReviewSchema = new mongoose.Schema({
    reviewId: {
        type: String,
        required: [true, 'Review ID is required'],
        unique: true,
        trim: true
    },
    feedbackReview: {
        type: String,
        required: [true, 'Feedback review is required'],
        trim: true,
        minlength: [5, 'Feedback review must be at least 5 characters long'],
        maxlength: [500, 'Feedback review cannot exceed 500 characters']
    },
    date: {
        type: Date,
        required: [true, 'Date is required'],
        validate: {
            validator: function(v) {
                return v instanceof Date && !isNaN(v);
            },
            message: 'Invalid date format'
        }
    },
    time: {
        type: String,
        required: [true, 'Time is required'],
        trim: true,
        match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format']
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
feedbackReviewSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const FeedbackReview = mongoose.model("Review", feedbackReviewSchema);

module.exports = FeedbackReview;