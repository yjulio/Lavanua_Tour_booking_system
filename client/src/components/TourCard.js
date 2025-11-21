import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LanguageContext } from '../context/LanguageContext';

const TourCard = ({ tour }) => {
    const navigate = useNavigate();
    const { t } = useContext(LanguageContext);

    const getBadgeClass = (category) => {
        return `tour-badge badge-${category}`;
    };

    const hasMultiTierPricing = tour.pricing && (tour.pricing.child !== undefined || tour.pricing.infant !== undefined);
    const adultPrice = tour.pricing?.adult || tour.price || 0;

    return (
        <div className="tour-card" onClick={() => navigate(`/tours/${tour._id}`)}>
            <img
                src={tour.images && tour.images[0] ? tour.images[0] : 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400'}
                alt={tour.name}
                className="tour-card-image"
            />
            <div className="tour-card-content">
                <div>
                    <span className={getBadgeClass(tour.category)}>{t(tour.category)}</span>
                    {tour.difficulty && (
                        <span className="tour-badge" style={{ backgroundColor: '#ECEFF1', color: '#546E7A' }}>
                            {t(tour.difficulty)}
                        </span>
                    )}
                    {tour.groupDiscount?.enabled && (
                        <span className="tour-badge" style={{ backgroundColor: '#E8F5E9', color: '#2E7D32' }}>
                            🎉 {tour.groupDiscount.discountPercent}% {t('off')}
                        </span>
                    )}
                </div>
                <h3 className="tour-card-title">{tour.name}</h3>
                <p className="tour-card-description">
                    {tour.description.substring(0, 100)}...
                </p>
                <div style={{ marginBottom: '10px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                    ⏱️ {tour.duration} | 👥 {t('max')} {tour.maxGroupSize} {t('people')}
                </div>
                {tour.rating > 0 && (
                    <div style={{ marginBottom: '10px', color: '#FFC107' }}>
                        ⭐ {tour.rating.toFixed(1)} ({tour.reviews?.length || 0} {t('reviews')})
                    </div>
                )}
                <div className="tour-card-footer">
                    <div>
                        {hasMultiTierPricing ? (
                            <>
                                <div className="tour-price" style={{ fontSize: '18px' }}>${adultPrice}</div>
                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t('perAdult')}</div>
                                {tour.pricing.child !== undefined && (
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                        {t('children')}: ${tour.pricing.child}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="tour-price">${adultPrice}</div>
                        )}
                    </div>
                    <button className="btn btn-primary">{t('viewDetails')}</button>
                </div>
            </div>
        </div>
    );
};

export default TourCard;
