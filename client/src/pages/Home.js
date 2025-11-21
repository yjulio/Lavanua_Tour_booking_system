import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TourCard from '../components/TourCard';
import { getTours } from '../services/api';

const Home = () => {
    const [tours, setTours] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTours();
    }, []);

    const fetchTours = async () => {
        try {
            const res = await getTours({ limit: 6 });
            setTours(res.data.slice(0, 6));
        } catch (error) {
            console.error('Error fetching tours:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="home">
            <section className="hero">
                <div className="hero-content">
                    <h1>Discover Paradise in Vanuatu</h1>
                    <p>Unforgettable tours and reliable transfers across the islands</p>
                    <Link to="/tours" className="btn btn-primary" style={{ fontSize: '18px', padding: '15px 30px' }}>
                        Explore Tours
                    </Link>
                </div>
            </section>

            <section className="container" style={{ padding: '60px 20px' }}>
                <h2 className="text-center" style={{ marginBottom: '40px' }}>Popular Tours & Experiences</h2>
                {loading ? (
                    <div className="loading">Loading tours...</div>
                ) : (
                    <div className="grid grid-3">
                        {tours.map(tour => (
                            <TourCard key={tour._id} tour={tour} />
                        ))}
                    </div>
                )}
                <div className="text-center mt-4">
                    <Link to="/tours" className="btn btn-outline">View All Tours</Link>
                </div>
            </section>

            <section style={{ background: 'linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)', padding: '60px 20px' }}>
                <div className="container">
                    <h2 className="text-center" style={{ marginBottom: '40px' }}>Why Choose Lavanua Tours?</h2>
                    <div className="grid grid-3">
                        <div className="card text-center">
                            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🏝️</div>
                            <h3>Local Expertise</h3>
                            <p>Experience Vanuatu through the eyes of locals who know the islands best</p>
                        </div>
                        <div className="card text-center">
                            <div style={{ fontSize: '48px', marginBottom: '20px' }}>⭐</div>
                            <h3>Top Rated Service</h3>
                            <p>Consistently high ratings from satisfied customers worldwide</p>
                        </div>
                        <div className="card text-center">
                            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🚐</div>
                            <h3>Reliable Transfers</h3>
                            <p>Safe, comfortable, and punctual transportation services</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="container" style={{ padding: '60px 20px' }}>
                <div className="card" style={{ background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)', color: 'white', padding: '40px', textAlign: 'center' }}>
                    <h2 style={{ color: 'white', marginBottom: '20px' }}>Ready for Your Adventure?</h2>
                    <p style={{ fontSize: '18px', marginBottom: '30px' }}>Book your tour today and create memories that last a lifetime</p>
                    <Link to="/tours" className="btn" style={{ background: 'white', color: 'var(--primary-color)', padding: '15px 30px' }}>
                        Browse All Tours
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Home;
