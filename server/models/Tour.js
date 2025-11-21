const mongoose = require('mongoose');

const tourSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tour name is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required']
    },
    category: {
        type: String,
        required: true,
        enum: ['tour', 'transfer', 'activity', 'package'],
        default: 'tour'
    },
    duration: {
        type: String,
        required: true
    },
    pricing: {
        adult: {
            type: Number,
            required: [true, 'Adult price is required'],
            min: 0
        },
        child: {
            type: Number,
            default: function () { return this.pricing.adult * 0.7; }
        },
        infant: {
            type: Number,
            default: 0
        },
        currency: {
            type: String,
            default: 'USD'
        }
    },
    price: {
        type: Number,
        required: false
    },
    groupDiscount: {
        enabled: {
            type: Boolean,
            default: false
        },
        minGroupSize: {
            type: Number,
            default: 6
        },
        discountPercent: {
            type: Number,
            default: 10,
            min: 0,
            max: 50
        }
    },
    maxGroupSize: {
        type: Number,
        required: true,
        min: 1
    },
    difficulty: {
        type: String,
        enum: ['easy', 'moderate', 'challenging'],
        default: 'easy'
    },
    locations: [{
        type: String
    }],
    included: [{
        type: String
    }],
    excluded: [{
        type: String
    }],
    images: [{
        type: String
    }],
    schedule: [{
        date: {
            type: Date,
            required: true
        },
        startTime: {
            type: String
        },
        endTime: {
            type: String
        },
        maxSlots: {
            type: Number,
            required: true
        },
        bookedSlots: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ['available', 'limited', 'full', 'cancelled'],
            default: 'available'
        }
    }],
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    reviews: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        rating: Number,
        comment: String,
        date: {
            type: Date,
            default: Date.now
        }
    }],
    active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

tourSchema.methods.updateScheduleStatus = function (scheduleId) {
    const schedule = this.schedule.id(scheduleId);
    if (!schedule) return;
    const percentBooked = (schedule.bookedSlots / schedule.maxSlots) * 100;
    if (percentBooked >= 100) {
        schedule.status = 'full';
    } else if (percentBooked >= 80) {
        schedule.status = 'limited';
    } else {
        schedule.status = 'available';
    }
};

module.exports = mongoose.model('Tour', tourSchema);
