const fetch = require('node-fetch');

async function testAnalyticsAPI() {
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

    // Now test analytics API
    console.log('Fetching analytics...');
    const analyticsResponse = await fetch('http://localhost:4000/api/analytics/career', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const analyticsData = await analyticsResponse.json();
    if (!analyticsResponse.ok || !analyticsData.ok) {
      throw new Error('Analytics fetch failed: ' + JSON.stringify(analyticsData));
    }

    console.log('Analytics data:');
    console.log(JSON.stringify(analyticsData.data, null, 2));

  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testAnalyticsAPI();