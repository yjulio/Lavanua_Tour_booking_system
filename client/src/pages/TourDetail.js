import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getTour, createBooking, addReview } from '../services/api';
import { format } from 'date-fns';

const TourDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [tour, setTour] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showBookingForm, setShowBookingForm] = useState(false);
    const [bookingData, setBookingData] = useState({
        bookingDate: '',
        numberOfPeople: 1,
        customerInfo: {
            firstName: user?.firstName || '',
            lastName: user?.lastName || '',
            email: user?.email || '',
            phone: user?.phone || '',
            hotel: '',
            specialRequests: ''
        },
        pickupLocation: '',
        paymentMethod: 'cash'
    });
    const [bookingError, setBookingError] = useState('');
    const [bookingSuccess, setBookingSuccess] = useState(false);

    useEffect(() => {
        fetchTour();
    }, [id]);

    useEffect(() => {
        if (user) {
            setBookingData(prev => ({
                ...prev,
                customerInfo: {
                    ...prev.customerInfo,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    phone: user.phone
                }
            }));
        }
    }, [user]);

    const fetchTour = async () => {
        try {
            const res = await getTour(id);
            setTour(res.data);
        } catch (error) {
            console.error('Error fetching tour:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBookingChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setBookingData({
                ...bookingData,
                [parent]: {
                    ...bookingData[parent],
                    [child]: value
                }
            });
        } else {
            setBookingData({
                ...bookingData,
                [name]: value
            });
        }
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        setBookingError('');

        if (!user) {
            navigate('/login');
            return;
        }

        try {
            await createBooking({
                ...bookingData,
                tour: id
            });
            setBookingSuccess(true);
            setTimeout(() => {
                navigate('/my-bookings');
            }, 2000);
        } catch (error) {
            setBookingError(error.response?.data?.message || 'Failed to create booking');
        }
    };

    if (loading) return <div className="loading">Loading tour details...</div>;
    if (!tour) return <div className="container mt-4"><p>Tour not found</p></div>;

    const totalPrice = tour.price * bookingData.numberOfPeople;

    return (
        <div className="tour-detail">
            <div className="container" style={{ padding: '40px 20px' }}>
                <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '40px', alignItems: 'start' }}>
                    <div>
                        <img
                            src={tour.images && tour.images[0] ? tour.images[0] : 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800'}
                            alt={tour.name}
                            style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: '8px', marginBottom: '20px' }}
                        />
                        <h1>{tour.name}</h1>
                        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                            <span className={`tour-badge badge-${tour.category}`}>{tour.category}</span>
                            {tour.difficulty && (
                                <span className="tour-badge" style={{ backgroundColor: '#ECEFF1', color: '#546E7A' }}>
                                    {tour.difficulty}
                                </span>
                            )}
                            {tour.rating > 0 && (
                                <span className="tour-badge" style={{ backgroundColor: '#FFF3E0', color: '#F57C00' }}>
                                    ⭐ {tour.rating.toFixed(1)} ({tour.reviews?.length || 0} reviews)
                                </span>
                            )}
                        </div>
                        <div style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                            ⏱️ Duration: {tour.duration} | 👥 Max Group: {tour.maxGroupSize} people
                        </div>
                        <div className="card">
                            <h2>Description</h2>
                            <p style={{ lineHeight: '1.8', color: 'var(--text-secondary)' }}>{tour.description}</p>
                        </div>

                        {tour.included && tour.included.length > 0 && (
                            <div className="card mt-3">
                                <h2>What's Included</h2>
                                <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
                                    {tour.included.map((item, index) => (
                                        <li key={index} style={{ color: 'var(--text-secondary)' }}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {tour.excluded && tour.excluded.length > 0 && (
                            <div className="card mt-3">
                                <h2>What's Not Included</h2>
                                <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
                                    {tour.excluded.map((item, index) => (
                                        <li key={index} style={{ color: 'var(--text-secondary)' }}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {tour.locations && tour.locations.length > 0 && (
                            <div className="card mt-3">
                                <h2>Locations</h2>
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                    {tour.locations.map((location, index) => (
                                        <span key={index} className="tour-badge" style={{ backgroundColor: '#E8F5E9', color: '#388E3C' }}>
                                            📍 {location}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {tour.reviews && tour.reviews.length > 0 && (
                            <div className="card mt-3">
                                <h2>Reviews</h2>
                                {tour.reviews.map((review, index) => (
                                    <div key={index} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '15px', marginBottom: '15px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                            <strong>{review.user?.firstName} {review.user?.lastName}</strong>
                                            <span style={{ color: '#FFC107' }}>{'⭐'.repeat(review.rating)}</span>
                                        </div>
                                        <p style={{ color: 'var(--text-secondary)' }}>{review.comment}</p>
                                        <small style={{ color: 'var(--text-secondary)' }}>
                                            {review.date && format(new Date(review.date), 'MMM dd, yyyy')}
                                        </small>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div style={{ position: 'sticky', top: '100px' }}>
                        <div className="card">
                            <div className="tour-price" style={{ marginBottom: '20px' }}>${tour.price}</div>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>per person</p>

                            {!showBookingForm ? (
                                <button
                                    className="btn btn-primary"
                                    style={{ width: '100%' }}
                                    onClick={() => setShowBookingForm(true)}
                                >
                                    Book Now
                                </button>
                            ) : (
                                <form onSubmit={handleBookingSubmit}>
                                    <h3 style={{ marginBottom: '20px' }}>Booking Details</h3>

                                    {bookingError && <div className="error">{bookingError}</div>}
                                    {bookingSuccess && <div className="success">Booking successful! Redirecting...</div>}

                                    <div className="form-group">
                                        <label className="form-label">Date *</label>
                                        <input
                                            type="date"
                                            name="bookingDate"
                                            className="form-input"
                                            value={bookingData.bookingDate}
                                            onChange={handleBookingChange}
                                            min={new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Number of People *</label>
                                        <input
                                            type="number"
                                            name="numberOfPeople"
                                            className="form-input"
                                            value={bookingData.numberOfPeople}
                                            onChange={handleBookingChange}
                                            min="1"
                                            max={tour.maxGroupSize}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">First Name *</label>
                                        <input
                                            type="text"
                                            name="customerInfo.firstName"
                                            className="form-input"
                                            value={bookingData.customerInfo.firstName}
                                            onChange={handleBookingChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Last Name *</label>
                                        <input
                                            type="text"
                                            name="customerInfo.lastName"
                                            className="form-input"
                                            value={bookingData.customerInfo.lastName}
                                            onChange={handleBookingChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Email *</label>
                                        <input
                                            type="email"
                                            name="customerInfo.email"
                                            className="form-input"
                                            value={bookingData.customerInfo.email}
                                            onChange={handleBookingChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Phone *</label>
                                        <input
                                            type="tel"
                                            name="customerInfo.phone"
                                            className="form-input"
                                            value={bookingData.customerInfo.phone}
                                            onChange={handleBookingChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Hotel</label>
                                        <input
                                            type="text"
                                            name="customerInfo.hotel"
                                            className="form-input"
                                            value={bookingData.customerInfo.hotel}
                                            onChange={handleBookingChange}
                                            placeholder="Your hotel name"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Pickup Location</label>
                                        <input
                                            type="text"
                                            name="pickupLocation"
                                            className="form-input"
                                            value={bookingData.pickupLocation}
                                            onChange={handleBookingChange}
                                            placeholder="Where should we pick you up?"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Payment Method *</label>
                                        <select
                                            name="paymentMethod"
                                            className="form-select"
                                            value={bookingData.paymentMethod}
                                            onChange={handleBookingChange}
                                            required
                                        >
                                            <option value="cash">Cash</option>
                                            <option value="credit_card">Credit Card</option>
                                            <option value="bank_transfer">Bank Transfer</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Special Requests</label>
                                        <textarea
                                            name="customerInfo.specialRequests"
                                            className="form-textarea"
                                            value={bookingData.customerInfo.specialRequests}
                                            onChange={handleBookingChange}
                                            placeholder="Any special requests or requirements?"
                                            rows="3"
                                        />
                                    </div>

                                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                            <span>Price per person:</span>
                                            <span>${tour.price}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                            <span>Number of people:</span>
                                            <span>x {bookingData.numberOfPeople}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px' }}>
                                            <span>Total:</span>
                                            <span className="tour-price">${totalPrice}</span>
                                        </div>
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '10px' }}>
                                        Confirm Booking
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline"
                                        style={{ width: '100%' }}
                                        onClick={() => setShowBookingForm(false)}
                                    >
                                        Cancel
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TourDetail;
