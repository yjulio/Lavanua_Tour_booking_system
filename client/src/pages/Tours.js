import React, { useState, useEffect, useContext } from 'react';
import TourCard from '../components/TourCard';
import { getTours } from '../services/api';
import { LanguageContext } from '../context/LanguageContext';

const Tours = () => {
    const { t } = useContext(LanguageContext);
    const [tours, setTours] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        category: '',
        difficulty: '',
        maxPrice: '',
        search: ''
    });

    useEffect(() => {
        fetchTours();
    }, [filters]);

    const fetchTours = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.category) params.category = filters.category;
            if (filters.difficulty) params.difficulty = filters.difficulty;
            if (filters.maxPrice) params.maxPrice = filters.maxPrice;
            if (filters.search) params.search = filters.search;

            const res = await getTours(params);
            setTours(res.data);
        } catch (error) {
            console.error('Error fetching tours:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({
            ...filters,
            [e.target.name]: e.target.value
        });
    };

    return (
        <div className="tours-page">
            <div className="container" style={{ padding: '40px 20px' }}>
                <h1 style={{ marginBottom: '30px' }}>{t('exploreTours')}</h1>

                <div className="card" style={{ marginBottom: '30px', padding: '20px' }}>
                    <h3 style={{ marginBottom: '20px' }}>{t('filterTours')}</h3>
                    <div className="grid grid-2">
                        <div className="form-group">
                            <label className="form-label">{t('search')}</label>
                            <input
                                type="text"
                                name="search"
                                className="form-input"
                                placeholder={t('searchTours')}
                                value={filters.search}
                                onChange={handleFilterChange}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">{t('category')}</label>
                            <select name="category" className="form-select" value={filters.category} onChange={handleFilterChange}>
                                <option value="">{t('allCategories')}</option>
                                <option value="tour">{t('tour')}</option>
                                <option value="transfer">{t('transfer')}</option>
                                <option value="activity">{t('activity')}</option>
                                <option value="package">{t('package')}</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">{t('difficulty')}</label>
                            <select name="difficulty" className="form-select" value={filters.difficulty} onChange={handleFilterChange}>
                                <option value="">{t('allLevels')}</option>
                                <option value="easy">{t('easy')}</option>
                                <option value="moderate">{t('moderate')}</option>
                                <option value="challenging">{t('challenging')}</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">{t('maxPrice')} ($)</label>
                            <input
                                type="number"
                                name="maxPrice"
                                className="form-input"
                                placeholder={t('enterMaxPrice')}
                                value={filters.maxPrice}
                                onChange={handleFilterChange}
                            />
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="loading">{t('loading')}</div>
                ) : tours.length === 0 ? (
                    <div className="text-center" style={{ padding: '40px' }}>
                        <p style={{ fontSize: '18px', color: 'var(--text-secondary)' }}>{t('noToursFound')}</p>
                    </div>
                ) : (
                    <>
                        <p style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                            {t('found')} {tours.length} {tours.length !== 1 ? t('tours') : t('tour')}
                        </p>
                        <div className="grid grid-3">
                            {tours.map(tour => (
                                <TourCard key={tour._id} tour={tour} />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Tours;
