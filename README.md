# Lavanua Tour & Transfer Vanuatu - Booking System

A comprehensive booking system for managing tours and transfers in Vanuatu.

## Features

- 🎫 **Tour Booking**: Browse and book various tour packages
- 🚐 **Transfer Services**: Book airport transfers and private transportation
- 📅 **Real-time Availability**: Check availability and book instantly
- 💳 **Booking Management**: View and manage bookings
- 👨‍💼 **Admin Dashboard**: Manage tours, bookings, and customers
- 📧 **Email Notifications**: Automatic booking confirmations
- 📱 **Responsive Design**: Works on all devices

## Tech Stack

- **Frontend**: React.js with modern UI components
- **Backend**: Node.js with Express
- **Database**: MongoDB
- **Authentication**: JWT-based auth system

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lavanua-booking-system
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration details.

4. **Start MongoDB**
   Make sure MongoDB is running on your system or use MongoDB Atlas.

5. **Run the application**
   
   Development mode (runs both frontend and backend):
   ```bash
   npm run dev
   ```
   
   Or run separately:
   ```bash
   # Terminal 1 - Backend
   npm run server
   
   # Terminal 2 - Frontend
   npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Default Admin Credentials

- Email: admin@lavanuatours.com
- Password: admin123

**Important**: Change these credentials after first login!

## Project Structure

```
lavanua-booking-system/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── context/       # React context
│   │   └── App.js
│   └── package.json
├── server/                # Express backend
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── controllers/      # Route controllers
│   ├── utils/            # Utility functions
│   └── index.js          # Server entry point
├── .env.example          # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## API Endpoints

### Tours
- `GET /api/tours` - Get all tours
- `GET /api/tours/:id` - Get tour by ID
- `POST /api/tours` - Create tour (Admin)
- `PUT /api/tours/:id` - Update tour (Admin)
- `DELETE /api/tours/:id` - Delete tour (Admin)

### Bookings
- `GET /api/bookings` - Get all bookings (Admin)
- `GET /api/bookings/user/:userId` - Get user bookings
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Cancel booking

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

ISC

## Contact

Lavanua Tour & Transfer Vanuatu
- Email: info@lavanuatours.com
- Phone: +678 123 4567
