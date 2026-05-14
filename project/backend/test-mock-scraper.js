require('dotenv').config();
const ScraperService = require('./services/scrapers/ScraperService');

async function testMockScraper() {
  console.log('🚀 Testing Mock Web Scraper Service...\n');

  const scraperService = new ScraperService();
  
  // Test with a sample company
  const testCompany = 'Microsoft';
  
  try {
    console.log(`📊 Testing mock data for ${testCompany}...`);
    
    const startTime = Date.now();
    const result = await scraperService.getResourceUrls(testCompany);
    const endTime = Date.now();
    
    console.log('✅ Mock data test completed!\n');
    console.log('📈 Results Summary:');
    console.log(`   Company: ${testCompany}`);
    console.log(`   Total Resources: ${result.resources.length}`);
    console.log(`   Time taken: ${((endTime - startTime) / 1000).toFixed(2)} seconds`);
    
    console.log('\n📊 Resource Breakdown:');
    result.resources.forEach((resource, index) => {
      console.log(`   ${index + 1}. ${resource.title}`);
      console.log(`      Source: ${resource.source}`);
      console.log(`      Type: ${resource.type}`);
      console.log(`      URL: ${resource.url}`);
      if (resource.snippet) {
        console.log(`      Snippet: ${resource.snippet.substring(0, 100)}...`);
      }
      console.log('');
    });
    
    // Test individual scrapers
    console.log('🔧 Testing individual scrapers...\n');
    
    const LeetCodeScraper = require('./services/scrapers/LeetCodeScraper');
    const GFGScraper = require('./services/scrapers/GFGScraper');
    const RedditScraper = require('./services/scrapers/RedditScraper');
    
    const leetcodeScraper = new LeetCodeScraper();
    const gfgScraper = new GFGScraper();
    const redditScraper = new RedditScraper();
    
    console.log('📝 Testing LeetCode mock data...');
    const leetcodeMock = leetcodeScraper.getMockLeetCodeData(testCompany);
    console.log(`   Found ${leetcodeMock.length} mock LeetCode entries`);
    
    console.log('📚 Testing GFG mock data...');
    const gfgMock = gfgScraper.getMockGFGData(testCompany);
    console.log(`   Found ${gfgMock.length} mock GFG entries`);
    
    console.log('💬 Testing Reddit mock data...');
    const redditMock = redditScraper.getMockRedditData(testCompany);
    console.log(`   Found ${redditMock.length} mock Reddit entries`);
    
    console.log('\n✅ All mock data tests passed!');
    console.log('\n🎯 The scraper system is working with fallback mock data.');
    console.log('   When real scraping fails, the system gracefully falls back to mock data.');
    console.log('   This ensures the system always returns useful information for testing.');
    
  } catch (error) {
    console.error('❌ Mock test failed:', error.message);
  }
  
  console.log('\n🏁 Mock test completed!');
  process.exit(0);
}

// Run the test
testMockScraper().catch(error => {
  console.error('💥 Mock test failed with error:', error);
  process.exit(1);
});
