require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Tour = require('./models/Tour');

const tours = [
    {
        name: "Port Vila City & Mele Cascades Tour",
        description: "Explore the vibrant capital of Vanuatu and visit the stunning Mele Cascades waterfall. Experience local culture, markets, and natural beauty in one unforgettable day.",
        category: "tour",
        duration: "6 hours",
        price: 89,
        maxGroupSize: 12,
        difficulty: "easy",
        locations: ["Port Vila", "Mele Cascades"],
        included: [
            "Hotel pickup and drop-off",
            "Professional guide",
            "Entry fees to Mele Cascades",
            "Lunch",
            "Bottled water"
        ],
        excluded: [
            "Personal expenses",
            "Tips and gratuities",
            "Additional food and drinks"
        ],
        images: [
            "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800"
        ],
        rating: 4.8,
        active: true
    },
    {
        name: "Blue Lagoon & Million Dollar Point Snorkeling",
        description: "Discover the crystal-clear waters of Blue Lagoon and explore the underwater WWII relics at Million Dollar Point. Perfect for snorkeling enthusiasts and history buffs.",
        category: "tour",
        duration: "5 hours",
        price: 95,
        maxGroupSize: 10,
        difficulty: "moderate",
        locations: ["Blue Lagoon", "Million Dollar Point"],
        included: [
            "Round-trip transportation",
            "Snorkeling equipment",
            "Professional guide",
            "Refreshments",
            "Entry fees"
        ],
        excluded: [
            "Lunch",
            "Personal gear",
            "Underwater camera rental"
        ],
        images: [
            "https://images.unsplash.com/photo-1583737209879-33152d670e5d?w=800"
        ],
        rating: 4.9,
        active: true
    },
    {
        name: "Airport Transfer Service",
        description: "Reliable and comfortable airport transfer service. We'll pick you up from Bauerfield International Airport and transport you to your accommodation safely and efficiently.",
        category: "transfer",
        duration: "30-45 minutes",
        price: 35,
        maxGroupSize: 8,
        difficulty: "easy",
        locations: ["Bauerfield Airport", "Port Vila Hotels"],
        included: [
            "Meet and greet at airport",
            "Air-conditioned vehicle",
            "Professional driver",
            "Luggage assistance"
        ],
        excluded: [
            "Excess baggage fees",
            "Tips"
        ],
        images: [
            "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800"
        ],
        rating: 4.7,
        active: true
    },
    {
        name: "Volcano Adventure - Mt Yasur",
        description: "Experience the raw power of nature with a visit to Mt Yasur, one of the world's most accessible active volcanoes. Watch spectacular eruptions as the sun sets over Tanna Island.",
        category: "tour",
        duration: "Full day",
        price: 250,
        maxGroupSize: 15,
        difficulty: "challenging",
        locations: ["Tanna Island", "Mt Yasur"],
        included: [
            "Round-trip flights",
            "4WD transportation",
            "Expert guide",
            "Safety equipment",
            "Dinner",
            "All entry fees"
        ],
        excluded: [
            "Breakfast and lunch",
            "Travel insurance",
            "Personal expenses"
        ],
        images: [
            "https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=800"
        ],
        rating: 5.0,
        active: true
    },
    {
        name: "Island Hopping Adventure",
        description: "Discover the beauty of Vanuatu's outer islands. Visit pristine beaches, snorkel in turquoise waters, and experience authentic island culture. Includes visits to 3 stunning islands.",
        category: "package",
        duration: "2 days",
        price: 380,
        maxGroupSize: 8,
        difficulty: "moderate",
        locations: ["Efate", "Epi", "Nguna"],
        included: [
            "Boat transportation",
            "All meals",
            "Accommodation",
            "Snorkeling gear",
            "Guide services",
            "Cultural experiences"
        ],
        excluded: [
            "Alcoholic beverages",
            "Personal travel insurance",
            "Souvenirs"
        ],
        images: [
            "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800"
        ],
        rating: 4.8,
        active: true
    },
    {
        name: "Cultural Village Tour",
        description: "Immerse yourself in traditional Melanesian culture. Visit local villages, witness ancient customs, watch traditional dances, and learn about the island way of life.",
        category: "activity",
        duration: "4 hours",
        price: 65,
        maxGroupSize: 20,
        difficulty: "easy",
        locations: ["Ekasup Cultural Village", "Port Vila"],
        included: [
            "Village entry fees",
            "Cultural demonstration",
            "Traditional dance show",
            "Kava ceremony",
            "Transportation",
            "Guide"
        ],
        excluded: [
            "Food and drinks",
            "Shopping at craft markets",
            "Tips"
        ],
        images: [
            "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800"
        ],
        rating: 4.6,
        active: true
    },
    {
        name: "Sunset Cruise & Dinner",
        description: "Sail into the sunset aboard our luxury catamaran. Enjoy a delicious buffet dinner, tropical cocktails, and breathtaking views of the Vanuatu coastline.",
        category: "activity",
        duration: "3 hours",
        price: 110,
        maxGroupSize: 30,
        difficulty: "easy",
        locations: ["Port Vila Harbor"],
        included: [
            "Sunset cruise",
            "Buffet dinner",
            "Welcome drink",
            "Live music",
            "Professional crew"
        ],
        excluded: [
            "Additional alcoholic beverages",
            "Transportation to harbor",
            "Tips"
        ],
        images: [
            "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800"
        ],
        rating: 4.9,
        active: true
    },
    {
        name: "Private Island Tour - Full Day",
        description: "Customize your perfect day with our private island tour. Choose your destinations, activities, and pace. Perfect for families or groups wanting a personalized experience.",
        category: "package",
        duration: "8 hours",
        price: 450,
        maxGroupSize: 6,
        difficulty: "easy",
        locations: ["Customizable"],
        included: [
            "Private vehicle and driver",
            "Professional guide",
            "Flexible itinerary",
            "All entry fees",
            "Lunch",
            "Water and snacks"
        ],
        excluded: [
            "Activities not pre-arranged",
            "Additional meals",
            "Personal expenses"
        ],
        images: [
            "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800"
        ],
        rating: 5.0,
        active: true
    }
];

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/lavanua-booking');
        console.log('📦 Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Tour.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create admin user
        const adminPassword = await bcrypt.hash('admin123', 10);
        const admin = await User.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@lavanuatours.com',
            password: adminPassword,
            phone: '+678 123 4567',
            role: 'admin'
        });
        console.log('👤 Created admin user');

        // Create demo customer
        const demoPassword = await bcrypt.hash('demo123', 10);
        const customer = await User.create({
            firstName: 'Demo',
            lastName: 'Customer',
            email: 'demo@example.com',
            password: demoPassword,
            phone: '+678 987 6543',
            role: 'customer'
        });
        console.log('👤 Created demo customer');

        // Create tours
        await Tour.insertMany(tours);
        console.log(`🎫 Created ${tours.length} tours`);

        console.log('\n✅ Database seeded successfully!');
        console.log('\n📋 Login Credentials:');
        console.log('Admin: admin@lavanuatours.com / admin123');
        console.log('Customer: demo@example.com / demo123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedData();
