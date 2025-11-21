import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getUserBookings, updateBooking } from '../services/api';
import { format } from 'date-fns';

const MyBookings = () => {
    const { user } = useContext(AuthContext);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        if (user) {
            fetchBookings();
        }
    }, [user]);

    const fetchBookings = async () => {
        try {
            const res = await getUserBookings(user.id);
            setBookings(res.data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) {
            return;
        }

        try {
            await updateBooking(bookingId, { status: 'cancelled' });
            fetchBookings();
        } catch (error) {
            alert('Failed to cancel booking');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed': return '#4CAF50';
            case 'pending': return '#FFC107';
            case 'cancelled': return '#F44336';
            case 'completed': return '#2196F3';
            default: return '#757575';
        }
    };

    const filteredBookings = filter === 'all'
        ? bookings
        : bookings.filter(b => b.status === filter);

    if (loading) return <div className="loading">Loading bookings...</div>;

    return (
        <div className="container" style={{ padding: '40px 20px' }}>
            <h1 style={{ marginBottom: '30px' }}>My Bookings</h1>

            <div className="card" style={{ marginBottom: '30px' }}>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                        className={filter === 'all' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setFilter('all')}
                    >
                        All
                    </button>
                    <button
                        className={filter === 'pending' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setFilter('pending')}
                    >
                        Pending
                    </button>
                    <button
                        className={filter === 'confirmed' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setFilter('confirmed')}
                    >
                        Confirmed
                    </button>
                    <button
                        className={filter === 'completed' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setFilter('completed')}
                    >
                        Completed
                    </button>
                    <button
                        className={filter === 'cancelled' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setFilter('cancelled')}
                    >
                        Cancelled
                    </button>
                </div>
            </div>

            {filteredBookings.length === 0 ? (
                <div className="card text-center" style={{ padding: '60px 20px' }}>
                    <p style={{ fontSize: '18px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                        No bookings found
                    </p>
                    <a href="/tours" className="btn btn-primary">Browse Tours</a>
                </div>
            ) : (
                <div className="grid">
                    {filteredBookings.map(booking => (
                        <div key={booking._id} className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
                                <div>
                                    <h3>{booking.tour?.name}</h3>
                                    <span
                                        className="tour-badge"
                                        style={{ backgroundColor: getStatusColor(booking.status) + '20', color: getStatusColor(booking.status) }}
                                    >
                                        {booking.status}
                                    </span>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div className="tour-price">${booking.totalPrice}</div>
                                    <small style={{ color: 'var(--text-secondary)' }}>
                                        Code: {booking.confirmationCode}
                                    </small>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Date:</span>
                                    <strong>{format(new Date(booking.bookingDate), 'MMM dd, yyyy')}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>People:</span>
                                    <strong>{booking.numberOfPeople}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Payment:</span>
                                    <strong style={{ textTransform: 'capitalize' }}>
                                        {booking.paymentMethod.replace('_', ' ')} - {booking.paymentStatus}
                                    </strong>
                                </div>
                                {booking.pickupLocation && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Pickup:</span>
                                        <strong>{booking.pickupLocation}</strong>
                                    </div>
                                )}
                            </div>

                            {booking.customerInfo?.specialRequests && (
                                <div style={{ marginBottom: '20px', padding: '10px', background: '#F5F5F5', borderRadius: '4px' }}>
                                    <small style={{ color: 'var(--text-secondary)', display: 'block', marginBottom: '5px' }}>
                                        Special Requests:
                                    </small>
                                    <p style={{ margin: 0, fontSize: '14px' }}>{booking.customerInfo.specialRequests}</p>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '10px' }}>
                                {booking.status === 'pending' && (
                                    <button
                                        className="btn btn-outline"
                                        onClick={() => handleCancelBooking(booking._id)}
                                        style={{ flex: 1, borderColor: 'var(--danger-color)', color: 'var(--danger-color)' }}
                                    >
                                        Cancel Booking
                                    </button>
                                )}
                                {booking.status === 'completed' && (
                                    <button className="btn btn-primary" style={{ flex: 1 }}>
                                        Write Review
                                    </button>
                                )}
                            </div>

                            <small style={{ display: 'block', marginTop: '15px', color: 'var(--text-secondary)' }}>
                                Booked on {format(new Date(booking.createdAt), 'MMM dd, yyyy HH:mm')}
                            </small>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyBookings;
