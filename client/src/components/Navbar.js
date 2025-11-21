import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LanguageContext } from '../context/LanguageContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { language, toggleLanguage, t } = useContext(LanguageContext);

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand">
                    🌴 Lavanua Tours
                </Link>
                <ul className="navbar-menu">
                    <li><Link to="/">{t('home')}</Link></li>
                    <li><Link to="/tours">{t('tours')}</Link></li>
                    {user ? (
                        <>
                            <li><Link to="/my-bookings">{t('myBookings')}</Link></li>
                            <li><Link to="/profile">{t('profile')}</Link></li>
                            {user.role === 'admin' && (
                                <li><Link to="/admin">{t('admin')}</Link></li>
                            )}
                            <li><button onClick={logout}>{t('logout')}</button></li>
                        </>
                    ) : (
                        <>
                            <li><Link to="/login">{t('login')}</Link></li>
                            <li><Link to="/register">{t('register')}</Link></li>
                        </>
                    )}
                    <li>
                        <button
                            onClick={toggleLanguage}
                            style={{ padding: '6px 12px', fontSize: '14px' }}
                            title="Switch Language"
                        >
                            {language === 'en' ? '🇻🇺 Bislama' : '🇬🇧 English'}
                        </button>
                    </li>
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;
