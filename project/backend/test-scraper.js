require('dotenv').config();
const ScraperService = require('./services/scrapers/ScraperService');

async function testScraper() {
  console.log('🚀 Testing Web Scraper Service...\n');

  const scraperService = new ScraperService();
  
  // Test with a sample company
  const testCompany = 'Google';
  
  try {
    console.log(`📊 Starting to scrape ${testCompany}...`);
    console.log('This may take a few minutes as we scrape multiple sources...\n');
    
    const startTime = Date.now();
    const result = await scraperService.scrapeCompany(testCompany);
    const endTime = Date.now();
    
    console.log('✅ Scraping completed successfully!\n');
    console.log('📈 Results Summary:');
    console.log(`   Company: ${result.company}`);
    console.log(`   Total Questions: ${result.totalQuestions}`);
    console.log(`   Total Experiences: ${result.totalExperiences}`);
    console.log(`   Sources: ${Object.keys(result.sources).join(', ')}`);
    console.log(`   Time taken: ${((endTime - startTime) / 1000).toFixed(2)} seconds`);
    
    if (result.errors.length > 0) {
      console.log(`\n⚠️  Errors encountered: ${result.errors.length}`);
      result.errors.forEach(error => {
        console.log(`   - ${error.source}: ${error.error}`);
      });
    }
    
    console.log('\n📊 Source Breakdown:');
    Object.entries(result.sources).forEach(([source, data]) => {
      console.log(`   ${source}:`);
      console.log(`     Questions: ${data.questions?.length || 0}`);
      console.log(`     Experiences: ${data.experiences?.length || 0}`);
      console.log(`     Resources: ${data.resources?.length || 0}`);
    });
    
    // Show sample questions
    console.log('\n📝 Sample Questions:');
    let questionCount = 0;
    Object.entries(result.sources).forEach(([source, data]) => {
      if (data.questions && data.questions.length > 0) {
        console.log(`\n   ${source.toUpperCase()}:`);
        data.questions.slice(0, 2).forEach((question, index) => {
          console.log(`     ${index + 1}. ${question.text}`);
          console.log(`        Type: ${question.type}, Difficulty: ${question.difficulty}`);
          if (question.tags && question.tags.length > 0) {
            console.log(`        Tags: ${question.tags.join(', ')}`);
          }
          questionCount++;
        });
      }
    });
    
    if (questionCount === 0) {
      console.log('   No questions found. Check if scraping was successful or if the company has data available.');
    }
    
    // Show sample resources
    console.log('\n🔗 Sample Resources:');
    let resourceCount = 0;
    Object.entries(result.sources).forEach(([source, data]) => {
      if (data.resources && data.resources.length > 0) {
        console.log(`\n   ${source.toUpperCase()}:`);
        data.resources.slice(0, 2).forEach((resource, index) => {
          console.log(`     ${index + 1}. ${resource.title}`);
          console.log(`        URL: ${resource.url}`);
          if (resource.snippet) {
            console.log(`        Snippet: ${resource.snippet.substring(0, 100)}...`);
          }
          resourceCount++;
        });
      }
    });
    
    if (resourceCount === 0) {
      console.log('   No resources found.');
    }
    
  } catch (error) {
    console.error('❌ Scraping failed:', error.message);
    
    // Try fallback to resource URLs
    try {
      console.log('\n🔄 Trying fallback to resource URLs...');
      const resourceResult = await scraperService.getResourceUrls(testCompany);
      
      console.log('✅ Resource URLs fetched successfully!\n');
      console.log(`📊 Found ${resourceResult.resources.length} resources:`);
      
      resourceResult.resources.slice(0, 5).forEach((resource, index) => {
        console.log(`   ${index + 1}. ${resource.title}`);
        console.log(`      Source: ${resource.source}`);
        console.log(`      URL: ${resource.url}`);
        if (resource.snippet) {
          console.log(`      Snippet: ${resource.snippet.substring(0, 100)}...`);
        }
        console.log('');
      });
      
    } catch (fallbackError) {
      console.error('❌ Fallback also failed:', fallbackError.message);
    }
  }
  
  console.log('\n🏁 Test completed!');
  process.exit(0);
}

// Run the test
testScraper().catch(error => {
  console.error('💥 Test failed with error:', error);
  process.exit(1);
});
