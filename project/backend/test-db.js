const mongoose = require('mongoose');
const InterviewResult = require('./models/InterviewResult');

async function checkData() {
  try {
    await mongoose.connect("mongodb+srv://jat78901:jat78901@cluster0.n7q0mv9.mongodb.net/InterviewPlatform");
    console.log('Connected to DB');

    const count = await InterviewResult.countDocuments();
    console.log('Total interview results:', count);

    const results = await InterviewResult.find({}).limit(5);
    console.log('Sample results:', results.map(r => ({
      user: r.user,
      role: r.role,
      overallScore: r.overallScore,
      communicationScore: r.communicationScore,
      technicalScore: r.technicalScore,
      leadershipScore: r.leadershipScore,
      completedAt: r.completedAt
    })));

    mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkData();