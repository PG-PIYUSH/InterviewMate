const mongoose = require('mongoose');
const InterviewResult = require('./models/InterviewResult');
const authModel = require('./models/authModel');
const StudentProfile = require('./models/studentProfile');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to database
const connectToDb = require('./config/db.js');

async function seedAnalyticsData() {
  try {
    await connectToDb();
    console.log('Connected to database');

    // Create or find test user
    let testUser = await authModel.findOne({ email: 'test@example.com' });

    if (!testUser) {
      // Create test user
      const hashedPassword = await bcrypt.hash('password123', 10);
      testUser = new authModel({
        username: 'testuser',
        email: 'test@example.com',
        password: hashedPassword,
        fullName: 'Test User',
        role: 'student'
      });
      await testUser.save();
      console.log('Created test user');

      // Create student profile
      const studentProfile = new StudentProfile({
        user: testUser._id,
        skills: ['JavaScript', 'React', 'Node.js'],
        workExperienceYears: 2
      });
      await studentProfile.save();
      console.log('Created student profile');
    }

    const userId = testUser._id;
    console.log('Using user ID:', userId);

    // Clear existing interview results for this user
    await InterviewResult.deleteMany({ user: userId });
    console.log('Cleared existing interview results');

    // Sample interview data
    const sampleInterviews = [
      {
        user: userId,
        sessionId: 'session-001',
        role: 'Software Engineer',
        level: 'mid',
        type: 'technical',
        duration: 30,
        overallScore: 78,
        communicationScore: 85,
        technicalScore: 72,
        leadershipScore: 65,
        evaluation: {
          clarity: 82,
          structure: 75,
          technical_depth: 70,
          problem_solving: 68,
          communication: 85
        },
        questions: [
          {
            question: 'Explain the difference between REST and GraphQL',
            type: 'technical',
            category: 'api-design',
            difficulty: 'medium',
            userAnswer: 'REST uses multiple endpoints while GraphQL uses a single endpoint with queries',
            score: 75,
            feedback: 'Good understanding of the basic difference'
          }
        ],
        timeSpent: 28,
        strengths: ['Clear communication', 'Good technical knowledge'],
        weaknesses: ['Could dive deeper into technical details'],
        recommendations: ['Practice system design questions', 'Work on leadership examples'],
        status: 'completed',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
      },
      {
        user: userId,
        sessionId: 'session-002',
        role: 'Frontend Developer',
        level: 'senior',
        type: 'technical',
        duration: 45,
        overallScore: 82,
        communicationScore: 88,
        technicalScore: 80,
        leadershipScore: 70,
        evaluation: {
          clarity: 85,
          structure: 80,
          technical_depth: 78,
          problem_solving: 75,
          communication: 88
        },
        questions: [
          {
            question: 'How would you optimize a React application for performance?',
            type: 'technical',
            category: 'react',
            difficulty: 'hard',
            userAnswer: 'Use React.memo, lazy loading, code splitting, and optimize re-renders',
            score: 85,
            feedback: 'Excellent understanding of React optimization techniques'
          }
        ],
        timeSpent: 42,
        strengths: ['Strong technical skills', 'Good problem solving'],
        weaknesses: ['Leadership examples could be more specific'],
        recommendations: ['Practice behavioral questions', 'Prepare more leadership scenarios'],
        status: 'completed',
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) // 20 days ago
      },
      {
        user: userId,
        sessionId: 'session-003',
        role: 'Full Stack Developer',
        level: 'mid',
        type: 'behavioral',
        duration: 30,
        overallScore: 75,
        communicationScore: 90,
        technicalScore: 65,
        leadershipScore: 60,
        evaluation: {
          clarity: 88,
          structure: 82,
          technical_depth: 60,
          problem_solving: 65,
          communication: 90
        },
        questions: [
          {
            question: 'Tell me about a time you faced a difficult technical challenge',
            type: 'behavioral',
            category: 'problem-solving',
            difficulty: 'medium',
            userAnswer: 'Used STAR method to explain the situation, task, action, and result',
            score: 80,
            feedback: 'Good use of STAR method, clear communication'
          }
        ],
        timeSpent: 25,
        strengths: ['Excellent communication', 'Good behavioral responses'],
        weaknesses: ['Technical depth needs improvement', 'Leadership experience limited'],
        recommendations: ['Focus on technical interview preparation', 'Seek leadership opportunities'],
        status: 'completed',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) // 10 days ago
      },
      {
        user: userId,
        sessionId: 'session-004',
        role: 'Software Engineer',
        level: 'junior',
        type: 'coding',
        duration: 25,
        overallScore: 70,
        communicationScore: 75,
        technicalScore: 68,
        leadershipScore: 55,
        evaluation: {
          clarity: 72,
          structure: 70,
          technical_depth: 65,
          problem_solving: 68,
          communication: 75
        },
        questions: [
          {
            question: 'Implement a function to reverse a string',
            type: 'coding',
            category: 'algorithms',
            difficulty: 'easy',
            userAnswer: 'function reverseString(str) { return str.split("").reverse().join(""); }',
            score: 70,
            feedback: 'Correct solution, but could explain time/space complexity'
          }
        ],
        timeSpent: 22,
        strengths: ['Basic coding skills', 'Understanding of algorithms'],
        weaknesses: ['Needs to explain complexity analysis', 'Limited leadership experience'],
        recommendations: ['Practice explaining time/space complexity', 'Work on communication skills'],
        status: 'completed',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
      }
    ];

    // Insert sample data
    const inserted = await InterviewResult.insertMany(sampleInterviews);
    console.log(`Inserted ${inserted.length} sample interview results`);

    // Verify the data
    const count = await InterviewResult.countDocuments({ user: userId });
    console.log(`Total interview results for user: ${count}`);

    console.log('\n=== Test User Credentials ===');
    console.log('Email: test@example.com');
    console.log('Password: password123');
    console.log('=============================\n');

    console.log('Sample data seeded successfully!');
    process.exit(0);

  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seedAnalyticsData();