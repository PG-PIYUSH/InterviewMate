const fetch = require('node-fetch');

async function testScoringAPI() {
  try {
    // First, login to get token
    console.log('Logging in...');
    const loginResponse = await fetch('http://localhost:4000/api/auth/user/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });

    const loginData = await loginResponse.json();
    if (!loginResponse.ok) {
      throw new Error('Login failed: ' + JSON.stringify(loginData));
    }

    const token = loginData.token;
    console.log('Login successful, got token');

    // Now test scoring API
    console.log('Testing scoring API...');
    const testAnswers = [
      {
        questionIndex: 0,
        question: 'Tell me about yourself',
        suggested_points: ['Background', 'Experience', 'Goals'],
        answer: 'I am a software engineer with 3 years of experience',
        timestamp: Date.now()
      },
      {
        questionIndex: 1,
        question: 'What are your strengths?',
        suggested_points: ['Technical skills', 'Soft skills'],
        answer: 'My strengths are problem solving and communication',
        timestamp: Date.now()
      }
    ];

    const scoringResponse = await fetch('http://localhost:4000/api/ttsinterview/score-answers', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ answers: testAnswers })
    });

    const scoringData = await scoringResponse.json();
    console.log('Scoring API response:');
    console.log('Status:', scoringResponse.status);
    console.log('Data:', JSON.stringify(scoringData, null, 2));

    if (scoringResponse.ok && scoringData.success) {
      console.log('✅ Scoring API worked! Interview should be saved.');
    } else {
      console.log('❌ Scoring API failed');
    }

  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testScoringAPI();