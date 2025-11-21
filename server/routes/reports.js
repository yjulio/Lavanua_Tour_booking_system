const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Tour = require('../models/Tour');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

// @route   GET /api/reports/overview
// @desc    Get overview statistics
// @access  Private/Admin
router.get('/overview', [auth, adminAuth], async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let dateFilter = {};
        if (startDate && endDate) {
            dateFilter = {
                createdAt: {
                    $gte: new Date(startDate),
                    $lte: new Date(endDate)
                }
            };
        }

        const [bookings, tours, users] = await Promise.all([
            Booking.find(dateFilter),
            Tour.find({ active: true }),
            User.find()
        ]);

        const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
        const paidRevenue = bookings
            .filter(b => b.paymentStatus === 'paid')
            .reduce((sum, b) => sum + b.totalPrice, 0);

        const bookingsByStatus = {
            pending: bookings.filter(b => b.status === 'pending').length,
            confirmed: bookings.filter(b => b.status === 'confirmed').length,
            completed: bookings.filter(b => b.status === 'completed').length,
            cancelled: bookings.filter(b => b.status === 'cancelled').length
        };

        const bookingsByPayment = {
            pending: bookings.filter(b => b.paymentStatus === 'pending').length,
            paid: bookings.filter(b => b.paymentStatus === 'paid').length,
            failed: bookings.filter(b => b.paymentStatus === 'failed').length
        };

        res.json({
            totalBookings: bookings.length,
            totalRevenue,
            paidRevenue,
            pendingRevenue: totalRevenue - paidRevenue,
            totalTours: tours.length,
            totalUsers: users.length,
            bookingsByStatus,
            bookingsByPayment
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/reports/bookings
// @desc    Get detailed booking report
// @access  Private/Admin
router.get('/bookings', [auth, adminAuth], async (req, res) => {
    try {
        const { startDate, endDate, status, paymentStatus } = req.query;

        let query = {};

        if (startDate && endDate) {
            query.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        if (status) query.status = status;
        if (paymentStatus) query.paymentStatus = paymentStatus;

        const bookings = await Booking.find(query)
            .populate('user', 'firstName lastName email')
            .populate('tour', 'name category pricing')
            .sort({ createdAt: -1 });

        const summary = {
            totalBookings: bookings.length,
            totalRevenue: bookings.reduce((sum, b) => sum + b.totalPrice, 0),
            totalParticipants: bookings.reduce((sum, b) => {
                return sum + (b.participants?.adults || 0) + (b.participants?.children || 0) + (b.participants?.infants || 0);
            }, 0)
        };

        res.json({ bookings, summary });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/reports/tours
// @desc    Get tour performance report
// @access  Private/Admin
router.get('/tours', [auth, adminAuth], async (req, res) => {
    try {
        const tours = await Tour.find({ active: true });
        const bookings = await Booking.find({ status: { $ne: 'cancelled' } });

        const tourPerformance = tours.map(tour => {
            const tourBookings = bookings.filter(b => b.tour.toString() === tour._id.toString());
            const revenue = tourBookings.reduce((sum, b) => sum + b.totalPrice, 0);
            const totalParticipants = tourBookings.reduce((sum, b) => {
                return sum + (b.participants?.adults || 0) + (b.participants?.children || 0) + (b.participants?.infants || 0);
            }, 0);

            return {
                tourId: tour._id,
                tourName: tour.name,
                category: tour.category,
                totalBookings: tourBookings.length,
                totalRevenue: revenue,
                totalParticipants,
                averageRating: tour.rating,
                totalReviews: tour.reviews?.length || 0
            };
        });

        tourPerformance.sort((a, b) => b.totalRevenue - a.totalRevenue);

        res.json({ tours: tourPerformance });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/reports/revenue
// @desc    Get revenue breakdown by date
// @access  Private/Admin
router.get('/revenue', [auth, adminAuth], async (req, res) => {
    try {
        const { startDate, endDate, groupBy = 'day' } = req.query;

        let dateFilter = {};
        if (startDate && endDate) {
            dateFilter = {
                createdAt: {
                    $gte: new Date(startDate),
                    $lte: new Date(endDate)
                }
            };
        }

        const bookings = await Booking.find(dateFilter).sort({ createdAt: 1 });

        const revenueByDate = {};
        bookings.forEach(booking => {
            const date = new Date(booking.createdAt);
            let key;

            if (groupBy === 'month') {
                key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            } else if (groupBy === 'week') {
                const weekNum = Math.ceil(date.getDate() / 7);
                key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-W${weekNum}`;
            } else {
                key = date.toISOString().split('T')[0];
            }

            if (!revenueByDate[key]) {
                revenueByDate[key] = {
                    date: key,
                    totalRevenue: 0,
                    paidRevenue: 0,
                    bookings: 0
                };
            }

            revenueByDate[key].totalRevenue += booking.totalPrice;
            if (booking.paymentStatus === 'paid') {
                revenueByDate[key].paidRevenue += booking.totalPrice;
            }
            revenueByDate[key].bookings += 1;
        });

        const revenue = Object.values(revenueByDate);

        res.json({ revenue });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
