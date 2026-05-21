const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../server/models/User');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    await User.deleteMany({});

    // Create demo users
    const users = [
      {
        name: 'Demo User',
        email: 'demo@example.com',
        password: 'password123',
        role: 'user',
        isEmailVerified: true,
        subscription: { plan: 'free', status: 'none' },
      },
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin12345',
        role: 'admin',
        isEmailVerified: true,
        subscription: { plan: 'enterprise', status: 'active' },
      },
      {
        name: 'Pro User',
        email: 'pro@example.com',
        password: 'password123',
        role: 'user',
        isEmailVerified: true,
        subscription: { plan: 'pro', status: 'active' },
      },
    ];

    for (const userData of users) {
      await User.create(userData);
    }

    console.log('✅ Database seeded successfully!');
    console.log('\nDemo accounts:');
    console.log('  User:  demo@example.com / password123');
    console.log('  Admin: admin@example.com / admin12345');
    console.log('  Pro:   pro@example.com / password123');

    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seed();
