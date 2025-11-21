import React from 'react';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-section">
                    <h3>About Lavanua Tours</h3>
                    <p>
                        Experience the beauty of Vanuatu with our premium tour and transfer services.
                        We provide unforgettable adventures and reliable transportation across the islands.
                    </p>
                </div>
                <div className="footer-section">
                    <h3>Quick Links</h3>
                    <p><a href="/tours">Browse Tours</a></p>
                    <p><a href="/about">About Us</a></p>
                    <p><a href="/contact">Contact</a></p>
                    <p><a href="/faq">FAQ</a></p>
                </div>
                <div className="footer-section">
                    <h3>Contact Us</h3>
                    <p>📧 info@lavanuatours.com</p>
                    <p>📞 +678 123 4567</p>
                    <p>📍 Port Vila, Vanuatu</p>
                </div>
                <div className="footer-section">
                    <h3>Follow Us</h3>
                    <p>Facebook | Instagram | Twitter</p>
                    <p>Share your adventures with #LavanuaTours</p>
                </div>
            </div>
            <div className="footer-bottom">
                <p>&copy; 2024 Lavanua Tour & Transfer Vanuatu. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
