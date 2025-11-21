const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Tour = require('../models/Tour');
const { auth, adminAuth } = require('../middleware/auth');

// @route   GET /api/tours
// @desc    Get all tours
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, maxPrice, difficulty, search } = req.query;

        let query = { active: true };

        if (category) query.category = category;
        if (maxPrice) query.price = { $lte: parseFloat(maxPrice) };
        if (difficulty) query.difficulty = difficulty;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const tours = await Tour.find(query).sort({ createdAt: -1 });
        res.json(tours);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/tours/:id
// @desc    Get tour by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const tour = await Tour.findById(req.params.id).populate('reviews.user', 'firstName lastName');

        if (!tour) {
            return res.status(404).json({ message: 'Tour not found' });
        }

        res.json(tour);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/tours
// @desc    Create a new tour
// @access  Private/Admin
router.post('/', [auth, adminAuth], [
    body('name').notEmpty().withMessage('Tour name is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('duration').notEmpty().withMessage('Duration is required'),
    body('maxGroupSize').isNumeric().withMessage('Max group size must be a number')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const tour = new Tour(req.body);
        await tour.save();

        res.status(201).json(tour);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   PUT /api/tours/:id
// @desc    Update tour
// @access  Private/Admin
router.put('/:id', [auth, adminAuth], async (req, res) => {
    try {
        const tour = await Tour.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!tour) {
            return res.status(404).json({ message: 'Tour not found' });
        }

        res.json(tour);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   DELETE /api/tours/:id
// @desc    Delete tour
// @access  Private/Admin
router.delete('/:id', [auth, adminAuth], async (req, res) => {
    try {
        const tour = await Tour.findByIdAndDelete(req.params.id);

        if (!tour) {
            return res.status(404).json({ message: 'Tour not found' });
        }

        res.json({ message: 'Tour deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/tours/:id/reviews
// @desc    Add a review to a tour
// @access  Private
router.post('/:id/reviews', auth, [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').notEmpty().withMessage('Comment is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const tour = await Tour.findById(req.params.id);

        if (!tour) {
            return res.status(404).json({ message: 'Tour not found' });
        }

        const review = {
            user: req.user._id,
            rating: req.body.rating,
            comment: req.body.comment
        };

        tour.reviews.push(review);

        // Update average rating
        const totalRating = tour.reviews.reduce((sum, r) => sum + r.rating, 0);
        tour.rating = totalRating / tour.reviews.length;

        await tour.save();

        res.status(201).json(tour);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/tours/:id/availability
// @desc    Check tour availability for a date range
// @access  Public
router.get('/:id/availability', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const tour = await Tour.findById(req.params.id);

        if (!tour) {
            return res.status(404).json({ message: 'Tour not found' });
        }

        let availability = tour.schedule || [];

        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            availability = availability.filter(slot => {
                const slotDate = new Date(slot.date);
                return slotDate >= start && slotDate <= end;
            });
        }

        res.json({ schedule: availability });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/tours/:id/schedule
// @desc    Add schedule slots to a tour (Admin)
// @access  Private/Admin
router.post('/:id/schedule', [auth, adminAuth], [
    body('date').notEmpty().withMessage('Date is required'),
    body('maxSlots').isInt({ min: 1 }).withMessage('Max slots must be at least 1')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const tour = await Tour.findById(req.params.id);
        if (!tour) {
            return res.status(404).json({ message: 'Tour not found' });
        }

        const { date, startTime, endTime, maxSlots } = req.body;

        tour.schedule.push({
            date,
            startTime,
            endTime,
            maxSlots,
            bookedSlots: 0,
            status: 'available'
        });

        await tour.save();
        res.status(201).json(tour);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
