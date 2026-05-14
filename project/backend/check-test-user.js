const mongoose = require('mongoose');
const Auth = require('./models/authModel');

async function checkTestUser() {
  try {
    await mongoose.connect("mongodb+srv://jat78901:jat78901@cluster0.n7q0mv9.mongodb.net/InterviewPlatform");
    console.log('Connected to DB');

    const user = await Auth.findOne({ email: 'test@example.com' });
    if (user) {
      console.log('Test user found:');
      console.log('ID:', user._id);
      console.log('Username:', user.username);
      console.log('Email:', user.email);
    } else {
      console.log('Test user not found');
    }

    mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkTestUser();