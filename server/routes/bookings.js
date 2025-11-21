const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Tour = require('../models/Tour');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

// @route   GET /api/bookings
// @desc    Get all bookings (Admin only)
// @access  Private/Admin
router.get('/', [auth, adminAuth], async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('user', 'firstName lastName email phone')
            .populate('tour', 'name price duration')
            .sort({ createdAt: -1 });

        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/bookings/user/:userId
// @desc    Get bookings by user ID
// @access  Private
router.get('/user/:userId', auth, async (req, res) => {
    try {
        // Users can only see their own bookings unless they're admin
        if (req.user._id.toString() !== req.params.userId && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const bookings = await Booking.find({ user: req.params.userId })
            .populate('tour', 'name price duration images category')
            .sort({ createdAt: -1 });

        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/bookings/:id
// @desc    Get booking by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('user', 'firstName lastName email phone')
            .populate('tour');

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Users can only see their own bookings unless they're admin
        if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', auth, [
    body('tour').notEmpty().withMessage('Tour ID is required'),
    body('bookingDate').notEmpty().withMessage('Booking date is required'),
    body('participants.adults').isInt({ min: 0 }).withMessage('Adults must be 0 or more'),
    body('customerInfo.firstName').notEmpty().withMessage('First name is required'),
    body('customerInfo.lastName').notEmpty().withMessage('Last name is required'),
    body('customerInfo.email').isEmail().withMessage('Valid email is required'),
    body('customerInfo.phone').notEmpty().withMessage('Phone is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { tour, bookingDate, participants, customerInfo, pickupLocation, paymentMethod, scheduleId, language } = req.body;

        // Check if tour exists
        const tourData = await Tour.findById(tour);
        if (!tourData) {
            return res.status(404).json({ message: 'Tour not found' });
        }

        // Calculate total participants
        const totalParticipants = (participants?.adults || 1) + (participants?.children || 0) + (participants?.infants || 0);

        // Check availability
        if (totalParticipants > tourData.maxGroupSize) {
            return res.status(400).json({ message: 'Number of people exceeds maximum group size' });
        }

        // If scheduleId provided, check and update schedule availability
        if (scheduleId && tourData.schedule) {
            const schedule = tourData.schedule.id(scheduleId);
            if (!schedule) {
                return res.status(404).json({ message: 'Schedule not found' });
            }
            if (schedule.bookedSlots + totalParticipants > schedule.maxSlots) {
                return res.status(400).json({ message: 'Not enough available slots for this date' });
            }
            schedule.bookedSlots += totalParticipants;
            tourData.updateScheduleStatus(scheduleId);
            await tourData.save();
        }

        // Calculate pricing
        const adultPrice = tourData.pricing?.adult || tourData.price || 0;
        const childPrice = tourData.pricing?.child || (adultPrice * 0.7);
        const infantPrice = tourData.pricing?.infant || 0;

        const subtotal = (
            (participants?.adults || 1) * adultPrice +
            (participants?.children || 0) * childPrice +
            (participants?.infants || 0) * infantPrice
        );

        // Apply group discount if applicable
        let discount = 0;
        let discountReason = '';
        if (tourData.groupDiscount?.enabled && totalParticipants >= tourData.groupDiscount.minGroupSize) {
            discount = subtotal * (tourData.groupDiscount.discountPercent / 100);
            discountReason = `${tourData.groupDiscount.discountPercent}% group discount (${totalParticipants} people)`;
        }

        const total = subtotal - discount;

        // Create booking
        const booking = new Booking({
            user: req.user._id,
            tour,
            scheduleId,
            bookingDate,
            participants: participants || { adults: 1, children: 0, infants: 0 },
            pricing: {
                adultPrice,
                childPrice,
                infantPrice,
                subtotal,
                discount,
                discountReason,
                total
            },
            totalPrice: total,
            customerInfo,
            pickupLocation,
            paymentMethod: paymentMethod || 'pay_later',
            status: 'pending',
            language: language || 'en'
        });

        await booking.save();

        // Add booking to user's bookings
        await User.findByIdAndUpdate(req.user._id, {
            $push: { bookings: booking._id }
        });

        const populatedBooking = await Booking.findById(booking._id)
            .populate('tour', 'name price pricing duration images');

        // Send confirmation email
        const emailService = require('../utils/emailService');
        const emailResult = await emailService.sendBookingConfirmation(populatedBooking, language || 'en');

        if (emailResult.success) {
            booking.confirmationSent = true;
            booking.confirmationSentAt = new Date();
            await booking.save();
        }

        res.status(201).json(populatedBooking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/bookings/:id
// @desc    Update booking
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Only admin or booking owner can update
        if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Customers can only cancel, admins can update status and payment
        if (req.user.role !== 'admin' && req.body.status && req.body.status !== 'cancelled') {
            return res.status(403).json({ message: 'Only admin can change booking status' });
        }

        const updatedBooking = await Booking.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('tour', 'name price duration images');

        res.json(updatedBooking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/bookings/:id
// @desc    Delete/Cancel booking
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Only admin or booking owner can delete
        if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        await Booking.findByIdAndDelete(req.params.id);

        res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
