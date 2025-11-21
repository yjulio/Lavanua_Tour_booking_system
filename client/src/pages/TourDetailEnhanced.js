import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LanguageContext } from '../context/LanguageContext';
import { getTour, getTourAvailability, createBooking } from '../services/api';
import { format } from 'date-fns';

const TourDetailEnhanced = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { t, language } = useContext(LanguageContext);
  const [tour, setTour] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [bookingData, setBookingData] = useState({
    bookingDate: '',
    participants: {
      adults: 1,
      children: 0,
      infants: 0
    },
    customerInfo: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      hotel: '',
      specialRequests: ''
    },
    pickupLocation: '',
    paymentMethod: 'pay_later'
  });
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [pricingBreakdown, setPricingBreakdown] = useState(null);

  useEffect(() => {
    fetchTour();
    fetchAvailability();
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

  useEffect(() => {
    calculatePricing();
  }, [bookingData.participants, tour]);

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

  const fetchAvailability = async () => {
    try {
      const today = new Date();
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 3);
      
      const res = await getTourAvailability(id, {
        startDate: today.toISOString(),
        endDate: endDate.toISOString()
      });
      setAvailability(res.data.schedule || []);
    } catch (error) {
      console.error('Error fetching availability:', error);
    }
  };

  const calculatePricing = () => {
    if (!tour) return;

    const adultPrice = tour.pricing?.adult || tour.price || 0;
    const childPrice = tour.pricing?.child || (adultPrice * 0.7);
    const infantPrice = tour.pricing?.infant || 0;

    const subtotal = (
      bookingData.participants.adults * adultPrice +
      bookingData.participants.children * childPrice +
      bookingData.participants.infants * infantPrice
    );

    const totalParticipants = bookingData.participants.adults + bookingData.participants.children + bookingData.participants.infants;
    
    let discount = 0;
    let discountReason = '';
    if (tour.groupDiscount?.enabled && totalParticipants >= tour.groupDiscount.minGroupSize) {
      discount = subtotal * (tour.groupDiscount.discountPercent / 100);
      discountReason = `${tour.groupDiscount.discountPercent}% ${t('groupDiscount')} (${totalParticipants} ${t('people')})`;
    }

    setPricingBreakdown({
      adultPrice,
      childPrice,
      infantPrice,
      subtotal,
      discount,
      discountReason,
      total: subtotal - discount
    });
  };

  const handleBookingChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      if (parent === 'participants') {
        setBookingData({
          ...bookingData,
          [parent]: {
            ...bookingData[parent],
            [child]: parseInt(value) || 0
          }
        });
      } else {
        setBookingData({
          ...bookingData,
          [parent]: {
            ...bookingData[parent],
            [child]: value
          }
        });
      }
    } else {
      setBookingData({
        ...bookingData,
        [name]: value
      });
    }
  };

  const handleDateSelect = (schedule) => {
    setSelectedSchedule(schedule);
    setBookingData({
      ...bookingData,
      bookingDate: schedule.date
    });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');

    if (!user) {
      navigate('/login');
      return;
    }

    const totalParticipants = bookingData.participants.adults + bookingData.participants.children + bookingData.participants.infants;
    
    if (totalParticipants === 0) {
      setBookingError('Please select at least one participant');
      return;
    }

    try {
      await createBooking({
        ...bookingData,
        tour: id,
        scheduleId: selectedSchedule?._id,
        language
      });
      setBookingSuccess(true);
      setTimeout(() => {
        navigate('/my-bookings');
      }, 2000);
    } catch (error) {
      setBookingError(error.response?.data?.message || 'Failed to create booking');
    }
  };

  const getAvailabilityStatus = (schedule) => {
    const percentBooked = (schedule.bookedSlots / schedule.maxSlots) * 100;
    if (percentBooked >= 100) return { status: 'full', color: '#F44336', text: t('fullyBooked') };
    if (percentBooked >= 80) return { status: 'limited', color: '#FF9800', text: `${schedule.maxSlots - schedule.bookedSlots} ${t('availableSlots')}` };
    return { status: 'available', color: '#4CAF50', text: `${schedule.maxSlots - schedule.bookedSlots} ${t('availableSlots')}` };
  };

  if (loading) return <div className="loading">{t('loading')}</div>;
  if (!tour) return <div className="container mt-4"><p>Tour not found</p></div>;

  return (
    <div className="tour-detail">
      <div className="container" style={{padding: '40px 20px'}}>
        <div className="grid" style={{gridTemplateColumns: window.innerWidth > 768 ? '2fr 1fr' : '1fr', gap: '40px', alignItems: 'start'}}>
          <div>
            <img
              src={tour.images && tour.images[0] ? tour.images[0] : 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800'}
              alt={tour.name}
              style={{width: '100%', height: '400px', objectFit: 'cover', borderRadius: '8px', marginBottom: '20px'}}
            />
            <h1>{tour.name}</h1>
            <div style={{display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap'}}>
              <span className={`tour-badge badge-${tour.category}`}>{t(tour.category)}</span>
              {tour.difficulty && (
                <span className="tour-badge" style={{backgroundColor: '#ECEFF1', color: '#546E7A'}}>
                  {t(tour.difficulty)}
                </span>
              )}
              {tour.rating > 0 && (
                <span className="tour-badge" style={{backgroundColor: '#FFF3E0', color: '#F57C00'}}>
                  ⭐ {tour.rating.toFixed(1)} ({tour.reviews?.length || 0} {t('reviews')})
                </span>
              )}
            </div>
            <div style={{marginBottom: '20px', color: 'var(--text-secondary)'}}>
              ⏱️ {t('duration')}: {tour.duration} | 👥 {t('maxGroupSize')}: {tour.maxGroupSize} {t('people')}
            </div>

            {/* Pricing Display */}
            <div className="card" style={{marginBottom: '20px'}}>
              <h3>{t('price')}</h3>
              <div style={{display: 'grid', gap: '10px'}}>
                <div style={{display: 'flex', justifyContent: 'space-between'}}>
                  <span>{t('adults')}:</span>
                  <strong>${tour.pricing?.adult || tour.price || 0} {t('perPerson')}</strong>
                </div>
                {tour.pricing?.child !== undefined && (
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span>{t('children')} (6-12 yrs):</span>
                    <strong>${tour.pricing.child} {t('perPerson')}</strong>
                  </div>
                )}
                {tour.pricing?.infant !== undefined && tour.pricing.infant > 0 && (
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <span>{t('infants')} (0-5 yrs):</span>
                    <strong>${tour.pricing.infant} {t('perPerson')}</strong>
                  </div>
                )}
                {tour.groupDiscount?.enabled && (
                  <div style={{marginTop: '10px', padding: '10px', background: '#E8F5E9', borderRadius: '4px'}}>
                    🎉 {tour.groupDiscount.discountPercent}% {t('groupDiscount')} for {tour.groupDiscount.minGroupSize}+ {t('people')}
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <h2>{t('description')}</h2>
              <p style={{lineHeight: '1.8', color: 'var(--text-secondary)'}}>{tour.description}</p>
            </div>

            {tour.included && tour.included.length > 0 && (
              <div className="card mt-3">
                <h2>{t('whatsIncluded')}</h2>
                <ul style={{paddingLeft: '20px', lineHeight: '1.8'}}>
                  {tour.included.map((item, index) => (
                    <li key={index} style={{color: 'var(--text-secondary)'}}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {tour.excluded && tour.excluded.length > 0 && (
              <div className="card mt-3">
                <h2>{t('whatsNotIncluded')}</h2>
                <ul style={{paddingLeft: '20px', lineHeight: '1.8'}}>
                  {tour.excluded.map((item, index) => (
                    <li key={index} style={{color: 'var(--text-secondary)'}}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {availability && availability.length > 0 && (
              <div className="card mt-3">
                <h2>{t('availability')}</h2>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px'}}>
                  {availability.slice(0, 12).map((schedule, index) => {
                    const avail = getAvailabilityStatus(schedule);
                    const isSelected = selectedSchedule?._id === schedule._id;
                    return (
                      <div
                        key={index}
                        onClick={() => avail.status !== 'full' && handleDateSelect(schedule)}
                        style={{
                          padding: '15px',
                          border: `2px solid ${isSelected ? 'var(--primary-color)' : 'var(--border-color)'}`,
                          borderRadius: '8px',
                          cursor: avail.status !== 'full' ? 'pointer' : 'not-allowed',
                          background: isSelected ? '#E3F2FD' : 'white',
                          opacity: avail.status === 'full' ? 0.5 : 1,
                          transition: 'all 0.3s'
                        }}
                      >
                        <div style={{fontWeight: 'bold', marginBottom: '5px'}}>
                          {format(new Date(schedule.date), 'MMM dd')}
                        </div>
                        <div style={{fontSize: '12px', color: avail.color}}>
                          {avail.text}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div style={{position: window.innerWidth > 768 ? 'sticky' : 'relative', top: '100px'}}>
            <div className="card">
              {!showBookingForm ? (
                <>
                  <div className="tour-price" style={{marginBottom: '20px'}}>
                    ${tour.pricing?.adult || tour.price || 0}
                  </div>
                  <p style={{color: 'var(--text-secondary)', marginBottom: '20px'}}>{t('perAdult')}</p>
                  <button 
                    className="btn btn-primary" 
                    style={{width: '100%'}}
                    onClick={() => setShowBookingForm(true)}
                  >
                    {t('bookNow')}
                  </button>
                </>
              ) : (
                <form onSubmit={handleBookingSubmit}>
                  <h3 style={{marginBottom: '20px'}}>{t('bookingDetails')}</h3>
                  
                  {bookingError && <div className="error">{bookingError}</div>}
                  {bookingSuccess && <div className="success">{t('bookingSuccessful')}</div>}

                  <div className="form-group">
                    <label className="form-label">{t('adults')} (13+) *</label>
                    <input
                      type="number"
                      name="participants.adults"
                      className="form-input"
                      value={bookingData.participants.adults}
                      onChange={handleBookingChange}
                      min="0"
                      max={tour.maxGroupSize}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('children')} (6-12)</label>
                    <input
                      type="number"
                      name="participants.children"
                      className="form-input"
                      value={bookingData.participants.children}
                      onChange={handleBookingChange}
                      min="0"
                      max={tour.maxGroupSize}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('infants')} (0-5)</label>
                    <input
                      type="number"
                      name="participants.infants"
                      className="form-input"
                      value={bookingData.participants.infants}
                      onChange={handleBookingChange}
                      min="0"
                      max={tour.maxGroupSize}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('firstName')} *</label>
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
                    <label className="form-label">{t('lastName')} *</label>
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
                    <label className="form-label">{t('email')} *</label>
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
                    <label className="form-label">{t('phone')} *</label>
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
                    <label className="form-label">{t('hotel')}</label>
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
                    <label className="form-label">{t('pickupLocation')}</label>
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
                    <label className="form-label">{t('paymentMethod')} *</label>
                    <select
                      name="paymentMethod"
                      className="form-select"
                      value={bookingData.paymentMethod}
                      onChange={handleBookingChange}
                      required
                    >
                      <option value="pay_later">{t('payLater')}</option>
                      <option value="online">{t('payOnline')}</option>
                      <option value="cash">{t('cash')}</option>
                      <option value="credit_card">{t('creditCard')}</option>
                      <option value="bank_transfer">{t('bankTransfer')}</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t('specialRequests')}</label>
                    <textarea
                      name="customerInfo.specialRequests"
                      className="form-textarea"
                      value={bookingData.customerInfo.specialRequests}
                      onChange={handleBookingChange}
                      placeholder="Any special requests or requirements?"
                      rows="3"
                    />
                  </div>

                  {pricingBreakdown && (
                    <div style={{borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginBottom: '20px'}}>
                      {bookingData.participants.adults > 0 && (
                        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
                          <span>{bookingData.participants.adults} x {t('adults')}:</span>
                          <span>${(pricingBreakdown.adultPrice * bookingData.participants.adults).toFixed(2)}</span>
                        </div>
                      )}
                      {bookingData.participants.children > 0 && (
                        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
                          <span>{bookingData.participants.children} x {t('children')}:</span>
                          <span>${(pricingBreakdown.childPrice * bookingData.participants.children).toFixed(2)}</span>
                        </div>
                      )}
                      {bookingData.participants.infants > 0 && (
                        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
                          <span>{bookingData.participants.infants} x {t('infants')}:</span>
                          <span>${(pricingBreakdown.infantPrice * bookingData.participants.infants).toFixed(2)}</span>
                        </div>
                      )}
                      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px', paddingTop: '10px', borderTop: '1px solid var(--border-color)'}}>
                        <span>{t('subtotal')}:</span>
                        <span>${pricingBreakdown.subtotal.toFixed(2)}</span>
                      </div>
                      {pricingBreakdown.discount > 0 && (
                        <>
                          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#4CAF50'}}>
                            <span>{pricingBreakdown.discountReason}:</span>
                            <span>-${pricingBreakdown.discount.toFixed(2)}</span>
                          </div>
                        </>
                      )}
                      <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '18px', paddingTop: '10px', borderTop: '2px solid var(--border-color)'}}>
                        <span>{t('total')}:</span>
                        <span className="tour-price">${pricingBreakdown.total.toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary" style={{width: '100%', marginBottom: '10px'}}>
                    {t('confirmBooking')}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    style={{width: '100%'}}
                    onClick={() => setShowBookingForm(false)}
                  >
                    {t('cancel')}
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

export default TourDetailEnhanced;
