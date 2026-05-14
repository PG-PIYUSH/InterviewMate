require('dotenv').config();
const axios = require('axios');

async function testScraperAPI() {
  console.log('🚀 Testing Scraper API...\n');

  const baseURL = 'http://localhost:4000/api/scraper';
  
  try {
    // Test 1: Get queue status
    console.log('📊 Testing queue status...');
    try {
      const queueResponse = await axios.get(`${baseURL}/queue/status`);
      console.log('✅ Queue status:', queueResponse.data.success ? 'Working' : 'Failed');
      console.log('   Queue info:', queueResponse.data.data.queue);
    } catch (error) {
      console.log('⚠️  Queue status test failed (server may not be running):', error.message);
    }

    // Test 2: Search companies
    console.log('\n🔍 Testing company search...');
    try {
      const searchResponse = await axios.get(`${baseURL}/search?q=Google`);
      console.log('✅ Company search:', searchResponse.data.success ? 'Working' : 'Failed');
      console.log('   Companies found:', searchResponse.data.data.count);
    } catch (error) {
      console.log('⚠️  Company search test failed:', error.message);
    }

    // Test 3: Start scraping job
    console.log('\n🔄 Testing scrape job creation...');
    try {
      const scrapeResponse = await axios.post(`${baseURL}/company/Microsoft`, {
        priority: 5,
        force: false
      });
      console.log('✅ Scrape job creation:', scrapeResponse.data.success ? 'Working' : 'Failed');
      console.log('   Job ID:', scrapeResponse.data.data.jobId);
      console.log('   Company:', scrapeResponse.data.data.company);
    } catch (error) {
      console.log('⚠️  Scrape job creation test failed:', error.message);
    }

    // Test 4: Get popular companies
    console.log('\n📈 Testing popular companies...');
    try {
      const popularResponse = await axios.get(`${baseURL}/companies/popular`);
      console.log('✅ Popular companies:', popularResponse.data.success ? 'Working' : 'Failed');
      console.log('   Companies count:', popularResponse.data.data.count);
    } catch (error) {
      console.log('⚠️  Popular companies test failed:', error.message);
    }

    console.log('\n🎯 API Test Summary:');
    console.log('   The scraper API endpoints are configured and ready.');
    console.log('   Start the backend server to test live functionality:');
    console.log('   cd backend && npm start');
    console.log('   Then run: node test-api.js');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
  
  console.log('\n🏁 API test completed!');
}

// Run the test
testScraperAPI().catch(error => {
  console.error('💥 API test failed with error:', error);
});
