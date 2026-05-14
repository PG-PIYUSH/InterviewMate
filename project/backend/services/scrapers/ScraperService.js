const GlassdoorScraper = require('./GlassdoorScraper');
const LeetCodeScraper = require('./LeetCodeScraper');
const GFGScraper = require('./GFGScraper');
const RedditScraper = require('./RedditScraper');

class ScraperService {
  constructor() {
    this.glassdoorScraper = new GlassdoorScraper();
    this.leetcodeScraper = new LeetCodeScraper();
    this.gfgScraper = new GFGScraper();
    this.redditScraper = new RedditScraper();
  }

  /**
   * Scrape interview data for a company from all sources
   * @param {string} companyName - Name of the company to scrape
   * @param {Object} options - Scraping options
   * @returns {Promise<Object>} - Aggregated scraped data
   */
  async scrapeCompany(companyName, options = {}) {
    const results = {
      company: companyName,
      timestamp: new Date().toISOString(),
      sources: {},
      totalQuestions: 0,
      totalExperiences: 0,
      errors: []
    };

    try {
      // Scrape from all sources in parallel
      const scrapingPromises = [
        this.scrapeSource('glassdoor', () => this.glassdoorScraper.scrape(companyName, options)),
        this.scrapeSource('leetcode', () => this.leetcodeScraper.scrape(companyName, options)),
        this.scrapeSource('gfg', () => this.gfgScraper.scrape(companyName, options)),
        this.scrapeSource('reddit', () => this.redditScraper.scrape(companyName, options))
      ];

      const sourceResults = await Promise.allSettled(scrapingPromises);

      // Process results
      sourceResults.forEach((result, index) => {
        const sourceNames = ['glassdoor', 'leetcode', 'gfg', 'reddit'];
        const sourceName = sourceNames[index];
        
        if (result.status === 'fulfilled') {
          results.sources[sourceName] = result.value;
          results.totalQuestions += result.value.questions?.length || 0;
          results.totalExperiences += result.value.experiences?.length || 0;
        } else {
          results.errors.push({
            source: sourceName,
            error: result.reason.message
          });
          results.sources[sourceName] = { questions: [], experiences: [], resources: [] };
        }
      });

      return results;
    } catch (error) {
      console.error(`Error scraping ${companyName}:`, error);
      throw error;
    }
  }

  /**
   * Helper method to scrape a single source with error handling
   * @param {string} sourceName - Name of the source
   * @param {Function} scrapeFunction - Function to execute for scraping
   * @returns {Promise<Object>} - Scraped data
   */
  async scrapeSource(sourceName, scrapeFunction) {
    try {
      console.log(`Starting to scrape ${sourceName}...`);
      const result = await scrapeFunction();
      console.log(`Successfully scraped ${sourceName}:`, {
        questions: result.questions?.length || 0,
        experiences: result.experiences?.length || 0,
        resources: result.resources?.length || 0
      });
      return result;
    } catch (error) {
      console.error(`Error scraping ${sourceName}:`, error.message);
      throw error;
    }
  }

  /**
   * Get only resource URLs for a company (fallback when scraping fails)
   * @param {string} companyName - Name of the company
   * @returns {Promise<Object>} - Resource URLs from all sources
   */
  async getResourceUrls(companyName) {
    const results = {
      company: companyName,
      timestamp: new Date().toISOString(),
      resources: []
    };

    try {
      // Get resources from all sources
      const resourcePromises = [
        this.glassdoorScraper.getResourceUrls(companyName),
        this.leetcodeScraper.getResourceUrls(companyName),
        this.gfgScraper.getResourceUrls(companyName),
        this.redditScraper.getResourceUrls(companyName)
      ];

      const resourceResults = await Promise.allSettled(resourcePromises);

      resourceResults.forEach((result, index) => {
        const sourceNames = ['glassdoor', 'leetcode', 'gfg', 'reddit'];
        if (result.status === 'fulfilled') {
          results.resources.push(...result.value.map(resource => ({
            ...resource,
            source: sourceNames[index]
          })));
        }
      });

      return results;
    } catch (error) {
      console.error(`Error getting resources for ${companyName}:`, error);
      throw error;
    }
  }

  /**
   * Scrape multiple companies in batch
   * @param {Array<string>} companyNames - Array of company names
   * @param {Object} options - Scraping options
   * @returns {Promise<Array<Object>>} - Array of scraped results
   */
  async scrapeBatch(companyNames, options = {}) {
    const results = [];
    const batchSize = options.batchSize || 3; // Limit concurrent requests

    for (let i = 0; i < companyNames.length; i += batchSize) {
      const batch = companyNames.slice(i, i + batchSize);
      const batchPromises = batch.map(company => 
        this.scrapeCompany(company, options).catch(error => ({
          company,
          error: error.message,
          timestamp: new Date().toISOString()
        }))
      );

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Add delay between batches to avoid rate limiting
      if (i + batchSize < companyNames.length) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    return results;
  }
}

module.exports = ScraperService;
