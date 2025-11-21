import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { getBookings, getTours, getUsers, createTour, updateTour, deleteTour, updateBooking } from '../services/api';
import { format } from 'date-fns';
import AdminReports from './AdminReports';

const AdminDashboard = () => {
    const location = useLocation();
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const path = location.pathname.split('/').pop();
        if (path && path !== 'admin') {
            setActiveTab(path);
        }
    }, [location]);

    return (
        <div className="admin-dashboard">
            <div className="container" style={{ padding: '40px 20px' }}>
                <h1 style={{ marginBottom: '30px' }}>Admin Dashboard</h1>

                <div className="card" style={{ marginBottom: '30px' }}>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <Link
                            to="/admin"
                            className={activeTab === 'overview' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('overview')}
                        >
                            Overview
                        </Link>
                        <Link
                            to="/admin/bookings"
                            className={activeTab === 'bookings' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('bookings')}
                        >
                            Bookings
                        </Link>
                        <Link
                            to="/admin/tours"
                            className={activeTab === 'tours' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('tours')}
                        >
                            Tours
                        </Link>
                        <Link
                            to="/admin/users"
                            className={activeTab === 'users' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('users')}
                        >
                            Users
                        </Link>
                        <Link
                            to="/admin/reports"
                            className={activeTab === 'reports' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('reports')}
                        >
                            Reports
                        </Link>
                    </div>
                </div>

                <Routes>
                    <Route path="/" element={<Overview />} />
                    <Route path="/bookings" element={<BookingsManagement />} />
                    <Route path="/tours" element={<ToursManagement />} />
                    <Route path="/users" element={<UsersManagement />} />
                    <Route path="/reports" element={<AdminReports />} />
                </Routes>
            </div>
        </div>
    );
};

const Overview = () => {
    const [stats, setStats] = useState({
        totalBookings: 0,
        totalTours: 0,
        totalUsers: 0,
        revenue: 0
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [bookingsRes, toursRes, usersRes] = await Promise.all([
                getBookings(),
                getTours(),
                getUsers()
            ]);

            const bookings = bookingsRes.data;
            const revenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);

            setStats({
                totalBookings: bookings.length,
                totalTours: toursRes.data.length,
                totalUsers: usersRes.data.length,
                revenue
            });

            setRecentBookings(bookings.slice(0, 5));
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div>
            <div className="grid grid-2" style={{ marginBottom: '30px' }}>
                <div className="card" style={{ background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)', color: 'white' }}>
                    <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>Total Bookings</h3>
                    <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{stats.totalBookings}</div>
                </div>
                <div className="card" style={{ background: 'linear-gradient(135deg, #4CAF50 0%, #388E3C 100%)', color: 'white' }}>
                    <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>Total Revenue</h3>
                    <div style={{ fontSize: '36px', fontWeight: 'bold' }}>${stats.revenue}</div>
                </div>
                <div className="card" style={{ background: 'linear-gradient(135deg, #FF5722 0%, #E64A19 100%)', color: 'white' }}>
                    <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>Active Tours</h3>
                    <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{stats.totalTours}</div>
                </div>
                <div className="card" style={{ background: 'linear-gradient(135deg, #9C27B0 0%, #7B1FA2 100%)', color: 'white' }}>
                    <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>Total Users</h3>
                    <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{stats.totalUsers}</div>
                </div>
            </div>

            <div className="card">
                <h2 style={{ marginBottom: '20px' }}>Recent Bookings</h2>
                {recentBookings.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No bookings yet</p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                    <th style={{ padding: '12px', textAlign: 'left' }}>Code</th>
                                    <th style={{ padding: '12px', textAlign: 'left' }}>Tour</th>
                                    <th style={{ padding: '12px', textAlign: 'left' }}>Customer</th>
                                    <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                                    <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                                    <th style={{ padding: '12px', textAlign: 'right' }}>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentBookings.map(booking => (
                                    <tr key={booking._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '12px' }}>{booking.confirmationCode}</td>
                                        <td style={{ padding: '12px' }}>{booking.tour?.name}</td>
                                        <td style={{ padding: '12px' }}>{booking.user?.firstName} {booking.user?.lastName}</td>
                                        <td style={{ padding: '12px' }}>{format(new Date(booking.bookingDate), 'MMM dd, yyyy')}</td>
                                        <td style={{ padding: '12px' }}>
                                            <span className="tour-badge" style={{ textTransform: 'capitalize' }}>
                                                {booking.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>${booking.totalPrice}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

const BookingsManagement = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const res = await getBookings();
            setBookings(res.data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (bookingId, newStatus) => {
        try {
            await updateBooking(bookingId, { status: newStatus });
            fetchBookings();
        } catch (error) {
            alert('Failed to update booking status');
        }
    };

    const filteredBookings = filter === 'all'
        ? bookings
        : bookings.filter(b => b.status === filter);

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div>
            <div className="card" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button className={filter === 'all' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setFilter('all')}>
                        All ({bookings.length})
                    </button>
                    <button className={filter === 'pending' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setFilter('pending')}>
                        Pending ({bookings.filter(b => b.status === 'pending').length})
                    </button>
                    <button className={filter === 'confirmed' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setFilter('confirmed')}>
                        Confirmed ({bookings.filter(b => b.status === 'confirmed').length})
                    </button>
                    <button className={filter === 'completed' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setFilter('completed')}>
                        Completed ({bookings.filter(b => b.status === 'completed').length})
                    </button>
                    <button className={filter === 'cancelled' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => setFilter('cancelled')}>
                        Cancelled ({bookings.filter(b => b.status === 'cancelled').length})
                    </button>
                </div>
            </div>

            <div className="grid">
                {filteredBookings.map(booking => (
                    <div key={booking._id} className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                            <div>
                                <h3>{booking.tour?.name}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: '5px 0' }}>
                                    {booking.user?.firstName} {booking.user?.lastName}
                                </p>
                                <small style={{ color: 'var(--text-secondary)' }}>{booking.user?.email}</small>
                            </div>
                            <div className="tour-price">${booking.totalPrice}</div>
                        </div>

                        <div style={{ display: 'grid', gap: '8px', marginBottom: '15px', fontSize: '14px' }}>
                            <div><strong>Code:</strong> {booking.confirmationCode}</div>
                            <div><strong>Date:</strong> {format(new Date(booking.bookingDate), 'MMM dd, yyyy')}</div>
                            <div><strong>People:</strong> {booking.numberOfPeople}</div>
                            <div><strong>Phone:</strong> {booking.customerInfo?.phone}</div>
                            {booking.pickupLocation && <div><strong>Pickup:</strong> {booking.pickupLocation}</div>}
                            {booking.customerInfo?.hotel && <div><strong>Hotel:</strong> {booking.customerInfo.hotel}</div>}
                        </div>

                        {booking.customerInfo?.specialRequests && (
                            <div style={{ padding: '10px', background: '#F5F5F5', borderRadius: '4px', marginBottom: '15px', fontSize: '14px' }}>
                                <strong>Special Requests:</strong> {booking.customerInfo.specialRequests}
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                            {booking.status === 'pending' && (
                                <button
                                    className="btn btn-primary"
                                    style={{ flex: 1, fontSize: '14px', padding: '8px' }}
                                    onClick={() => handleStatusUpdate(booking._id, 'confirmed')}
                                >
                                    Confirm
                                </button>
                            )}
                            {booking.status === 'confirmed' && (
                                <button
                                    className="btn btn-primary"
                                    style={{ flex: 1, fontSize: '14px', padding: '8px' }}
                                    onClick={() => handleStatusUpdate(booking._id, 'completed')}
                                >
                                    Mark Completed
                                </button>
                            )}
                            {(booking.status === 'pending' || booking.status === 'confirmed') && (
                                <button
                                    className="btn btn-outline"
                                    style={{ flex: 1, fontSize: '14px', padding: '8px', borderColor: 'var(--danger-color)', color: 'var(--danger-color)' }}
                                    onClick={() => handleStatusUpdate(booking._id, 'cancelled')}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ToursManagement = () => {
    const [tours, setTours] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTour, setEditingTour] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category: 'tour',
        duration: '',
        price: '',
        maxGroupSize: '',
        difficulty: 'easy',
        locations: '',
        included: '',
        excluded: '',
        images: ''
    });

    useEffect(() => {
        fetchTours();
    }, []);

    const fetchTours = async () => {
        try {
            const res = await getTours();
            setTours(res.data);
        } catch (error) {
            console.error('Error fetching tours:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const tourData = {
            ...formData,
            price: parseFloat(formData.price),
            maxGroupSize: parseInt(formData.maxGroupSize),
            locations: formData.locations.split(',').map(l => l.trim()).filter(Boolean),
            included: formData.included.split(',').map(i => i.trim()).filter(Boolean),
            excluded: formData.excluded.split(',').map(e => e.trim()).filter(Boolean),
            images: formData.images.split(',').map(i => i.trim()).filter(Boolean)
        };

        try {
            if (editingTour) {
                await updateTour(editingTour._id, tourData);
            } else {
                await createTour(tourData);
            }
            setShowForm(false);
            setEditingTour(null);
            resetForm();
            fetchTours();
        } catch (error) {
            alert('Failed to save tour');
        }
    };

    const handleEdit = (tour) => {
        setEditingTour(tour);
        setFormData({
            name: tour.name,
            description: tour.description,
            category: tour.category,
            duration: tour.duration,
            price: tour.price,
            maxGroupSize: tour.maxGroupSize,
            difficulty: tour.difficulty,
            locations: tour.locations?.join(', ') || '',
            included: tour.included?.join(', ') || '',
            excluded: tour.excluded?.join(', ') || '',
            images: tour.images?.join(', ') || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (tourId) => {
        if (!window.confirm('Are you sure you want to delete this tour?')) return;

        try {
            await deleteTour(tourId);
            fetchTours();
        } catch (error) {
            alert('Failed to delete tour');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            category: 'tour',
            duration: '',
            price: '',
            maxGroupSize: '',
            difficulty: 'easy',
            locations: '',
            included: '',
            excluded: '',
            images: ''
        });
    };

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div>
            {!showForm ? (
                <>
                    <button
                        className="btn btn-primary mb-3"
                        onClick={() => { setShowForm(true); setEditingTour(null); resetForm(); }}
                    >
                        + Add New Tour
                    </button>

                    <div className="grid grid-3">
                        {tours.map(tour => (
                            <div key={tour._id} className="card">
                                <img
                                    src={tour.images?.[0] || 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400'}
                                    alt={tour.name}
                                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '4px', marginBottom: '15px' }}
                                />
                                <h3 style={{ fontSize: '18px' }}>{tour.name}</h3>
                                <span className={`tour-badge badge-${tour.category}`}>{tour.category}</span>
                                <p style={{ margin: '10px 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
                                    {tour.description.substring(0, 80)}...
                                </p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                                    <div className="tour-price" style={{ fontSize: '20px' }}>${tour.price}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        ⭐ {tour.rating.toFixed(1)} | {tour.reviews?.length || 0} reviews
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                                    <button className="btn btn-outline" style={{ flex: 1, fontSize: '14px', padding: '8px' }} onClick={() => handleEdit(tour)}>
                                        Edit
                                    </button>
                                    <button
                                        className="btn btn-outline"
                                        style={{ flex: 1, fontSize: '14px', padding: '8px', borderColor: 'var(--danger-color)', color: 'var(--danger-color)' }}
                                        onClick={() => handleDelete(tour._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="card">
                    <h2>{editingTour ? 'Edit Tour' : 'Add New Tour'}</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label className="form-label">Tour Name *</label>
                                <input type="text" name="name" className="form-input" value={formData.name} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Category *</label>
                                <select name="category" className="form-select" value={formData.category} onChange={handleChange} required>
                                    <option value="tour">Tour</option>
                                    <option value="transfer">Transfer</option>
                                    <option value="activity">Activity</option>
                                    <option value="package">Package</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Description *</label>
                            <textarea name="description" className="form-textarea" value={formData.description} onChange={handleChange} required rows="4" />
                        </div>

                        <div className="grid grid-3">
                            <div className="form-group">
                                <label className="form-label">Duration *</label>
                                <input type="text" name="duration" className="form-input" value={formData.duration} onChange={handleChange} placeholder="e.g., 4 hours" required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Price ($) *</label>
                                <input type="number" name="price" className="form-input" value={formData.price} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Max Group Size *</label>
                                <input type="number" name="maxGroupSize" className="form-input" value={formData.maxGroupSize} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Difficulty</label>
                            <select name="difficulty" className="form-select" value={formData.difficulty} onChange={handleChange}>
                                <option value="easy">Easy</option>
                                <option value="moderate">Moderate</option>
                                <option value="challenging">Challenging</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Locations (comma-separated)</label>
                            <input type="text" name="locations" className="form-input" value={formData.locations} onChange={handleChange} placeholder="Port Vila, Efate" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">What's Included (comma-separated)</label>
                            <textarea name="included" className="form-textarea" value={formData.included} onChange={handleChange} placeholder="Hotel pickup, Lunch, Guide" rows="2" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">What's Excluded (comma-separated)</label>
                            <textarea name="excluded" className="form-textarea" value={formData.excluded} onChange={handleChange} placeholder="Personal expenses, Tips" rows="2" />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Images (comma-separated URLs)</label>
                            <input type="text" name="images" className="form-input" value={formData.images} onChange={handleChange} placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg" />
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                {editingTour ? 'Update Tour' : 'Create Tour'}
                            </button>
                            <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => { setShowForm(false); setEditingTour(null); }}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

const UsersManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await getUsers();
            setUsers(res.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div className="card">
            <h2 style={{ marginBottom: '20px' }}>Users ({users.length})</h2>
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                            <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                            <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                            <th style={{ padding: '12px', textAlign: 'left' }}>Phone</th>
                            <th style={{ padding: '12px', textAlign: 'left' }}>Role</th>
                            <th style={{ padding: '12px', textAlign: 'left' }}>Bookings</th>
                            <th style={{ padding: '12px', textAlign: 'left' }}>Joined</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '12px' }}>{user.firstName} {user.lastName}</td>
                                <td style={{ padding: '12px' }}>{user.email}</td>
                                <td style={{ padding: '12px' }}>{user.phone}</td>
                                <td style={{ padding: '12px' }}>
                                    <span
                                        className="tour-badge"
                                        style={{
                                            backgroundColor: user.role === 'admin' ? '#E3F2FD' : '#F3E5F5',
                                            color: user.role === 'admin' ? '#1976D2' : '#7B1FA2',
                                            textTransform: 'capitalize'
                                        }}
                                    >
                                        {user.role}
                                    </span>
                                </td>
                                <td style={{ padding: '12px' }}>{user.bookings?.length || 0}</td>
                                <td style={{ padding: '12px' }}>{format(new Date(user.createdAt), 'MMM dd, yyyy')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminDashboard;
