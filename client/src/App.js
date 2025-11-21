import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Tours from './pages/Tours';
import TourDetail from './pages/TourDetail';
import TourDetailEnhanced from './pages/TourDetailEnhanced';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import './App.css';

function App() {
    return (
        <LanguageProvider>
            <AuthProvider>
                <Router>
                    <div className="App">
                        <Navbar />
                        <main className="main-content">
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/tours" element={<Tours />} />
                                <Route path="/tours/:id" element={<TourDetail />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />
                                <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                                <Route path="/my-bookings" element={<PrivateRoute><MyBookings /></PrivateRoute>} />
                                <Route path="/admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                            </Routes>
                        </main>
                        <Footer />
                    </div>
                </Router>
            </AuthProvider>
        </LanguageProvider>
    );
}

export default App;
