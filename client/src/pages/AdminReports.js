import React, { useState, useEffect, useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext';
import { getReportOverview, getReportBookings, getReportTours, getReportRevenue } from '../services/api';
import { format, subMonths } from 'date-fns';

const AdminReports = () => {
    const { t } = useContext(LanguageContext);
    const [activeTab, setActiveTab] = useState('overview');
    const [overview, setOverview] = useState(null);
    const [bookingsReport, setBookingsReport] = useState([]);
    const [toursReport, setToursReport] = useState([]);
    const [revenueReport, setRevenueReport] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState({
        startDate: format(subMonths(new Date(), 3), 'yyyy-MM-dd'),
        endDate: format(new Date(), 'yyyy-MM-dd')
    });

    useEffect(() => {
        fetchData();
    }, [dateRange]);

    const fetchData = async () => {
        setLoading(true);
        try {
            await Promise.all([
                fetchOverview(),
                fetchBookingsReport(),
                fetchToursReport(),
                fetchRevenueReport()
            ]);
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchOverview = async () => {
        try {
            const res = await getReportOverview(dateRange.startDate, dateRange.endDate);
            setOverview(res.data);
        } catch (error) {
            console.error('Error fetching overview:', error);
        }
    };

    const fetchBookingsReport = async () => {
        try {
            const res = await getReportBookings(dateRange.startDate, dateRange.endDate);
            setBookingsReport(res.data.bookings || []);
        } catch (error) {
            console.error('Error fetching bookings report:', error);
        }
    };

    const fetchToursReport = async () => {
        try {
            const res = await getReportTours(dateRange.startDate, dateRange.endDate);
            setToursReport(res.data.tours || []);
        } catch (error) {
            console.error('Error fetching tours report:', error);
        }
    };

    const fetchRevenueReport = async () => {
        try {
            const res = await getReportRevenue(dateRange.startDate, dateRange.endDate, 'month');
            setRevenueReport(res.data.revenue || []);
        } catch (error) {
            console.error('Error fetching revenue report:', error);
        }
    };

    const handleDateChange = (e) => {
        setDateRange({
            ...dateRange,
            [e.target.name]: e.target.value
        });
    };

    if (loading) return <div className="loading">{t('loading')}</div>;

    return (
        <div className="admin-reports">
            <div className="container" style={{ padding: '40px 20px' }}>
                <h1 style={{ marginBottom: '30px' }}>{t('reports')}</h1>

                {/* Date Range Filter */}
                <div className="card" style={{ marginBottom: '30px' }}>
                    <h3 style={{ marginBottom: '15px' }}>{t('dateRange')}</h3>
                    <div className="grid grid-2">
                        <div className="form-group">
                            <label className="form-label">{t('startDate')}</label>
                            <input
                                type="date"
                                name="startDate"
                                className="form-input"
                                value={dateRange.startDate}
                                onChange={handleDateChange}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">{t('endDate')}</label>
                            <input
                                type="date"
                                name="endDate"
                                className="form-input"
                                value={dateRange.endDate}
                                onChange={handleDateChange}
                            />
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="card" style={{ marginBottom: '30px' }}>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button
                            className={activeTab === 'overview' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('overview')}
                        >
                            {t('overview')}
                        </button>
                        <button
                            className={activeTab === 'bookings' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('bookings')}
                        >
                            {t('bookings')}
                        </button>
                        <button
                            className={activeTab === 'tours' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('tours')}
                        >
                            {t('tours')}
                        </button>
                        <button
                            className={activeTab === 'revenue' ? 'btn btn-primary' : 'btn btn-outline'}
                            onClick={() => setActiveTab('revenue')}
                        >
                            {t('revenue')}
                        </button>
                    </div>
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && overview && (
                    <div>
                        <div className="grid grid-2" style={{ marginBottom: '30px' }}>
                            <div className="card" style={{ background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)', color: 'white' }}>
                                <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>{t('totalBookings')}</h3>
                                <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{overview.totalBookings}</div>
                            </div>
                            <div className="card" style={{ background: 'linear-gradient(135deg, #4CAF50 0%, #388E3C 100%)', color: 'white' }}>
                                <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>{t('totalRevenue')}</h3>
                                <div style={{ fontSize: '36px', fontWeight: 'bold' }}>${overview.totalRevenue.toFixed(2)}</div>
                            </div>
                            <div className="card" style={{ background: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)', color: 'white' }}>
                                <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>{t('avgBookingValue')}</h3>
                                <div style={{ fontSize: '36px', fontWeight: 'bold' }}>${overview.averageBookingValue.toFixed(2)}</div>
                            </div>
                            <div className="card" style={{ background: 'linear-gradient(135deg, #9C27B0 0%, #7B1FA2 100%)', color: 'white' }}>
                                <h3 style={{ color: 'white', fontSize: '16px', marginBottom: '10px' }}>{t('totalParticipants')}</h3>
                                <div style={{ fontSize: '36px', fontWeight: 'bold' }}>{overview.totalParticipants}</div>
                            </div>
                        </div>

                        <div className="grid grid-2">
                            <div className="card">
                                <h3 style={{ marginBottom: '20px' }}>{t('bookingsByStatus')}</h3>
                                <div style={{ display: 'grid', gap: '10px' }}>
                                    {overview.bookingsByStatus.map((item, index) => (
                                        <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: '#F5F5F5', borderRadius: '4px' }}>
                                            <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{item._id}</span>
                                            <span>{item.count} ({((item.count / overview.totalBookings) * 100).toFixed(1)}%)</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="card">
                                <h3 style={{ marginBottom: '20px' }}>{t('bookingsByPayment')}</h3>
                                <div style={{ display: 'grid', gap: '10px' }}>
                                    {overview.bookingsByPaymentStatus.map((item, index) => (
                                        <div key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: '#F5F5F5', borderRadius: '4px' }}>
                                            <span style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{item._id}</span>
                                            <span>{item.count} (${item.revenue.toFixed(2)})</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Bookings Tab */}
                {activeTab === 'bookings' && (
                    <div className="card">
                        <h2 style={{ marginBottom: '20px' }}>{t('bookingsReport')} ({bookingsReport.length})</h2>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>{t('confirmationCode')}</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>{t('tour')}</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>{t('customer')}</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>{t('date')}</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>{t('participants')}</th>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>{t('status')}</th>
                                        <th style={{ padding: '12px', textAlign: 'right' }}>{t('total')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookingsReport.map((booking, index) => (
                                        <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '12px' }}>{booking.confirmationCode}</td>
                                            <td style={{ padding: '12px' }}>{booking.tour?.name}</td>
                                            <td style={{ padding: '12px' }}>{booking.customerInfo?.firstName} {booking.customerInfo?.lastName}</td>
                                            <td style={{ padding: '12px' }}>{format(new Date(booking.bookingDate), 'MMM dd, yyyy')}</td>
                                            <td style={{ padding: '12px' }}>
                                                {booking.participants ? 
                                                    `${booking.participants.adults + booking.participants.children + booking.participants.infants}` :
                                                    booking.numberOfPeople || 0
                                                }
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                <span className="tour-badge" style={{ textTransform: 'capitalize' }}>{booking.status}</span>
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>
                                                ${(booking.pricing?.total || booking.totalPrice || 0).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Tours Tab */}
                {activeTab === 'tours' && (
                    <div className="card">
                        <h2 style={{ marginBottom: '20px' }}>{t('toursPerformance')}</h2>
                        <div className="grid">
                            {toursReport.map((tour, index) => (
                                <div key={index} className="card" style={{ background: '#F5F5F5' }}>
                                    <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>{tour.tourName}</h3>
                                    <div style={{ display: 'grid', gap: '8px', fontSize: '14px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span>{t('totalBookings')}:</span>
                                            <strong>{tour.totalBookings}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span>{t('totalParticipants')}:</span>
                                            <strong>{tour.totalParticipants}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span>{t('revenue')}:</span>
                                            <strong>${tour.totalRevenue.toFixed(2)}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span>{t('avgBookingValue')}:</span>
                                            <strong>${tour.averageBookingValue.toFixed(2)}</strong>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Revenue Tab */}
                {activeTab === 'revenue' && (
                    <div className="card">
                        <h2 style={{ marginBottom: '20px' }}>{t('revenueByMonth')}</h2>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                        <th style={{ padding: '12px', textAlign: 'left' }}>{t('period')}</th>
                                        <th style={{ padding: '12px', textAlign: 'right' }}>{t('bookings')}</th>
                                        <th style={{ padding: '12px', textAlign: 'right' }}>{t('participants')}</th>
                                        <th style={{ padding: '12px', textAlign: 'right' }}>{t('revenue')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {revenueReport.map((item, index) => (
                                        <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '12px' }}>{item._id.month}/{item._id.year}</td>
                                            <td style={{ padding: '12px', textAlign: 'right' }}>{item.bookings}</td>
                                            <td style={{ padding: '12px', textAlign: 'right' }}>{item.participants}</td>
                                            <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>${item.revenue.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    {revenueReport.length > 0 && (
                                        <tr style={{ borderTop: '2px solid var(--border-color)', fontWeight: 'bold' }}>
                                            <td style={{ padding: '12px' }}>{t('total')}</td>
                                            <td style={{ padding: '12px', textAlign: 'right' }}>
                                                {revenueReport.reduce((sum, item) => sum + item.bookings, 0)}
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'right' }}>
                                                {revenueReport.reduce((sum, item) => sum + item.participants, 0)}
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'right' }}>
                                                ${revenueReport.reduce((sum, item) => sum + item.revenue, 0).toFixed(2)}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Visual Revenue Chart */}
                        <div style={{ marginTop: '30px' }}>
                            <h3 style={{ marginBottom: '20px' }}>{t('revenueChart')}</h3>
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px', height: '200px' }}>
                                {revenueReport.map((item, index) => {
                                    const maxRevenue = Math.max(...revenueReport.map(r => r.revenue));
                                    const height = (item.revenue / maxRevenue) * 180;
                                    return (
                                        <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <div style={{ fontSize: '12px', marginBottom: '5px', fontWeight: 'bold' }}>
                                                ${item.revenue.toFixed(0)}
                                            </div>
                                            <div
                                                style={{
                                                    width: '100%',
                                                    height: `${height}px`,
                                                    background: 'linear-gradient(135deg, #4CAF50 0%, #388E3C 100%)',
                                                    borderRadius: '4px 4px 0 0',
                                                    transition: 'all 0.3s'
                                                }}
                                            />
                                            <div style={{ fontSize: '11px', marginTop: '5px', textAlign: 'center' }}>
                                                {item._id.month}/{item._id.year}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminReports;
