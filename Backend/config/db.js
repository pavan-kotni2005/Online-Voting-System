const mongoose = require('mongoose');
const User = require('../models/User');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Seed default admin
    const adminExists = await User.findOne({ email: 'admin@gmail.com' });
    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: 'admin@gmail.com',
        password: 'password',
        role: 'admin'
      });
      console.log('Database Seed: Admin account created (admin@gmail.com / password)');
    }

    // Seed default voter
    const voterExists = await User.findOne({ email: 'pavan@gmail.com' });
    if (!voterExists) {
      await User.create({
        name: 'Pavan Voter',
        email: 'pavan@gmail.com',
        password: 'password',
        role: 'voter'
      });
      console.log('Database Seed: Voter account created (pavan@gmail.com / password)');
    }

    // Seed voter Uma
    const voterUmaExists = await User.findOne({ email: 'uma@gmail.com' });
    if (!voterUmaExists) {
      await User.create({
        name: 'Uma Voter',
        email: 'uma@gmail.com',
        password: 'password',
        role: 'voter'
      });
      console.log('Database Seed: Voter account created (uma@gmail.com / password)');
    }

    // Seed voter Sai
    const voterSaiExists = await User.findOne({ email: 'sai@gmail.com' });
    if (!voterSaiExists) {
      await User.create({
        name: 'Sai Voter',
        email: 'sai@gmail.com',
        password: 'password',
        role: 'voter'
      });
      console.log('Database Seed: Voter account created (sai@gmail.com / password)');
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
