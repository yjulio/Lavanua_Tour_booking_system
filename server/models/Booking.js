const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tour: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tour',
        required: true
    },
    scheduleId: {
        type: mongoose.Schema.Types.ObjectId,
        required: false
    },
    bookingDate: {
        type: Date,
        required: [true, 'Booking date is required']
    },
    participants: {
        adults: {
            type: Number,
            required: true,
            min: 0,
            default: 1
        },
        children: {
            type: Number,
            default: 0,
            min: 0
        },
        infants: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    numberOfPeople: {
        type: Number,
        required: false
    },
    pricing: {
        adultPrice: Number,
        childPrice: Number,
        infantPrice: Number,
        subtotal: Number,
        discount: {
            type: Number,
            default: 0
        },
        discountReason: String,
        total: Number
    },
    totalPrice: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'refunded', 'failed'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        enum: ['cash', 'credit_card', 'bank_transfer', 'online', 'pay_later'],
        default: 'pay_later'
    },
    paymentDetails: {
        transactionId: String,
        paidAt: Date,
        paymentGateway: String,
        receiptUrl: String
    },
    customerInfo: {
        firstName: String,
        lastName: String,
        email: String,
        phone: String,
        hotel: String,
        specialRequests: String
    },
    pickupLocation: {
        type: String
    },
    confirmationCode: {
        type: String,
        unique: true
    },
    confirmationSent: {
        type: Boolean,
        default: false
    },
    confirmationSentAt: {
        type: Date
    },
    notes: {
        type: String
    },
    language: {
        type: String,
        enum: ['en', 'bi'],
        default: 'en'
    }
}, {
    timestamps: true
});

bookingSchema.pre('save', function (next) {
    if (!this.confirmationCode) {
        this.confirmationCode = 'LTT' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
    if (this.participants) {
        this.numberOfPeople = this.participants.adults + this.participants.children + this.participants.infants;
    }
    next();
});

bookingSchema.virtual('totalParticipants').get(function () {
    return this.participants.adults + this.participants.children + this.participants.infants;
});

module.exports = mongoose.model('Booking', bookingSchema);
