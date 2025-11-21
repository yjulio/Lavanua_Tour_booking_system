const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Email templates
const getBookingConfirmationEmail = (booking, language = 'en') => {
    const translations = {
        en: {
            subject: 'Booking Confirmation',
            greeting: 'Hello',
            confirmationMsg: 'Thank you for booking with Lavanua Tour & Transfer Vanuatu!',
            bookingDetails: 'Your Booking Details',
            confirmationCode: 'Confirmation Code',
            tour: 'Tour',
            date: 'Date',
            participants: 'Participants',
            adults: 'Adults',
            children: 'Children',
            infants: 'Infants',
            total: 'Total Amount',
            pickup: 'Pickup Location',
            paymentStatus: 'Payment Status',
            paymentMethod: 'Payment Method',
            specialRequests: 'Special Requests',
            nextSteps: 'Next Steps',
            nextStepsText: 'We will contact you shortly to confirm your pickup time and any other details.',
            questions: 'If you have any questions, please contact us',
            thankyou: 'Thank you for choosing Lavanua Tours!',
            regards: 'Best Regards'
        },
        bi: {
            subject: 'Konfem Blong Buking',
            greeting: 'Halo',
            confirmationMsg: 'Tangkiu tumas blong bukim wetem Lavanua Tour & Transfer Vanuatu!',
            bookingDetails: 'Ol Infomesen Blong Buking Blong Yu',
            confirmationCode: 'Kod Blong Konfem',
            tour: 'Tua',
            date: 'Dei',
            participants: 'Ol Man',
            adults: 'Ol Bigman',
            children: 'Ol Pikinini',
            infants: 'Ol Bebi',
            total: 'Total Praes',
            pickup: 'Ples Blong Pikim',
            paymentStatus: 'Status Blong Pemen',
            paymentMethod: 'Fasin Blong Pem',
            specialRequests: 'Spesol Askem',
            nextSteps: 'Ol Samting We Bae I Happen',
            nextStepsText: 'Bae yumi kontaktem yu kwiktaem blong konfem taem blong pikim yu mo olgeta narafala infomesen.',
            questions: 'Sapos yu gat ol kwestin, plis kontaktem yumi',
            thankyou: 'Tangkiu blong jusum Lavanua Tours!',
            regards: 'Gud Wishis'
        }
    };

    const t = translations[language] || translations.en;
    const date = new Date(booking.bookingDate).toLocaleDateString();

    return {
        subject: `${t.subject} - ${booking.confirmationCode}`,
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: white; padding: 30px; border: 1px solid #e0e0e0; }
          .booking-detail { margin: 15px 0; padding: 15px; background: #f5f5f5; border-radius: 4px; }
          .detail-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; color: #555; }
          .value { color: #333; }
          .confirmation-code { font-size: 24px; font-weight: bold; color: #2196F3; text-align: center; padding: 20px; background: #E3F2FD; border-radius: 4px; margin: 20px 0; }
          .footer { background: #212121; color: white; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; }
          .btn { display: inline-block; padding: 12px 24px; background: #2196F3; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🌴 Lavanua Tours</h1>
            <p>${t.confirmationMsg}</p>
          </div>
          <div class="content">
            <h2>${t.greeting} ${booking.customerInfo.firstName}!</h2>
            <p>${t.confirmationMsg}</p>
            
            <div class="confirmation-code">
              ${t.confirmationCode}: ${booking.confirmationCode}
            </div>

            <h3>${t.bookingDetails}</h3>
            <div class="booking-detail">
              <div class="detail-row">
                <span class="label">${t.tour}:</span>
                <span class="value">${booking.tour.name}</span>
              </div>
              <div class="detail-row">
                <span class="label">${t.date}:</span>
                <span class="value">${date}</span>
              </div>
              <div class="detail-row">
                <span class="label">${t.participants}:</span>
                <span class="value">
                  ${booking.participants.adults} ${t.adults}${booking.participants.children > 0 ? `, ${booking.participants.children} ${t.children}` : ''}${booking.participants.infants > 0 ? `, ${booking.participants.infants} ${t.infants}` : ''}
                </span>
              </div>
              ${booking.pickupLocation ? `
                <div class="detail-row">
                  <span class="label">${t.pickup}:</span>
                  <span class="value">${booking.pickupLocation}</span>
                </div>
              ` : ''}
              <div class="detail-row">
                <span class="label">${t.paymentMethod}:</span>
                <span class="value">${booking.paymentMethod.replace('_', ' ').toUpperCase()}</span>
              </div>
              <div class="detail-row">
                <span class="label">${t.paymentStatus}:</span>
                <span class="value">${booking.paymentStatus.toUpperCase()}</span>
              </div>
              ${booking.customerInfo.specialRequests ? `
                <div style="margin-top: 15px;">
                  <span class="label">${t.specialRequests}:</span>
                  <p style="margin-top: 5px;">${booking.customerInfo.specialRequests}</p>
                </div>
              ` : ''}
            </div>

            <div style="background: #E8F5E9; padding: 20px; border-radius: 4px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #2E7D32;">${t.total}: $${booking.totalPrice}</h3>
            </div>

            <h3>${t.nextSteps}</h3>
            <p>${t.nextStepsText}</p>

            <p style="margin-top: 30px;">
              ${t.questions}:<br>
              📧 ${process.env.COMPANY_EMAIL}<br>
              📞 ${process.env.COMPANY_PHONE}
            </p>

            <p>${t.thankyou}</p>
          </div>
          <div class="footer">
            <p>${t.regards},<br>${process.env.COMPANY_NAME}</p>
          </div>
        </div>
      </body>
      </html>
    `
    };
};

// Send booking confirmation email
const sendBookingConfirmation = async (booking, language = 'en') => {
    try {
        const transporter = createTransporter();
        const emailContent = getBookingConfirmationEmail(booking, language);

        await transporter.sendMail({
            from: `"${process.env.COMPANY_NAME}" <${process.env.EMAIL_USER}>`,
            to: booking.customerInfo.email,
            subject: emailContent.subject,
            html: emailContent.html
        });

        return { success: true };
    } catch (error) {
        console.error('Error sending email:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendBookingConfirmation
};
