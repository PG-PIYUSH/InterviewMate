const { Worker } = require('bullmq');
const ScraperService = require('../scrapers/ScraperService');
const CompanyInterviewData = require('../../models/CompanyInterviewData');
const { redisConfig } = require('../../config/redis');

class ScraperWorker {
  constructor() {
    this.scraperService = new ScraperService();
    this.worker = null;
  }

  /**
   * Initialize the scraper worker
   */
  initialize() {
    this.worker = new Worker(
      'company-scraping',
      async (job) => {
        await this.processJob(job);
      },
      {
        connection: redisConfig,
        concurrency: 2, // Limit concurrent scraping jobs
        limiter: {
          max: 10,
          duration: 60000, // 10 jobs per minute
        }
      }
    );

    this.worker.on('completed', (job) => {
      console.log(`Scraping job ${job.id} completed for company: ${job.data.companyName}`);
    });

    this.worker.on('failed', (job, err) => {
      console.error(`Scraping job ${job.id} failed for company: ${job.data.companyName}`, err);
    });

    this.worker.on('error', (err) => {
      console.error('Scraper worker error:', err);
    });
  }

  /**
   * Process a scraping job
   * @param {Object} job - BullMQ job object
   */
  async processJob(job) {
    const { companyName, options = {} } = job.data;
    
    try {
      console.log(`Starting to scrape company: ${companyName}`);
      
      // Scrape data from all sources
      const scrapedData = await this.scraperService.scrapeCompany(companyName, options);
      
      // Save to database
      await this.saveScrapedData(companyName, scrapedData);
      
      // Update job progress
      await job.updateProgress(100);
      
      return {
        success: true,
        company: companyName,
        data: {
          totalQuestions: scrapedData.totalQuestions,
          totalExperiences: scrapedData.totalExperiences,
          sources: Object.keys(scrapedData.sources),
          errors: scrapedData.errors
        }
      };

    } catch (error) {
      console.error(`Error processing scraping job for ${companyName}:`, error);
      
      // Try to get resource URLs as fallback
      try {
        const resourceData = await this.scraperService.getResourceUrls(companyName);
        await this.saveResourceData(companyName, resourceData);
        
        return {
          success: true,
          company: companyName,
          fallback: true,
          data: {
            resources: resourceData.resources.length,
            message: 'Scraping failed, saved resource URLs instead'
          }
        };
      } catch (fallbackError) {
        throw new Error(`Failed to scrape ${companyName}: ${error.message}. Fallback also failed: ${fallbackError.message}`);
      }
    }
  }

  /**
   * Save scraped data to database
   * @param {string} companyName - Company name
   * @param {Object} scrapedData - Scraped data
   */
  async saveScrapedData(companyName, scrapedData) {
    try {
      // Find existing company data or create new
      let companyData = await CompanyInterviewData.findOne({ company: companyName });
      
      if (!companyData) {
        companyData = new CompanyInterviewData({
          company: companyName,
          interviewData: [],
          questions: [],
          resources: [],
          lastScraped: new Date(),
          scrapingStatus: 'completed'
        });
      }

      // Update interview data from all sources
      Object.entries(scrapedData.sources).forEach(([source, data]) => {
        if (data.experiences && data.experiences.length > 0) {
          data.experiences.forEach(experience => {
            companyData.interviewData.push({
              source,
              ...experience,
              scrapedAt: new Date()
            });
          });
        }

        if (data.questions && data.questions.length > 0) {
          data.questions.forEach(question => {
            companyData.questions.push({
              source,
              ...question,
              scrapedAt: new Date()
            });
          });
        }

        if (data.resources && data.resources.length > 0) {
          data.resources.forEach(resource => {
            companyData.resources.push({
              source,
              ...resource,
              scrapedAt: new Date()
            });
          });
        }
      });

      // Update metadata
      companyData.lastScraped = new Date();
      companyData.scrapingStatus = 'completed';
      companyData.totalQuestions = companyData.questions.length;
      companyData.totalExperiences = companyData.interviewData.length;
      companyData.totalResources = companyData.resources.length;

      // Remove duplicates
      companyData.questions = this.removeDuplicates(companyData.questions, 'text');
      companyData.interviewData = this.removeDuplicates(companyData.interviewData, 'url');
      companyData.resources = this.removeDuplicates(companyData.resources, 'url');

      await companyData.save();
      console.log(`Successfully saved scraped data for ${companyName}`);

    } catch (error) {
      console.error(`Error saving scraped data for ${companyName}:`, error);
      throw error;
    }
  }

  /**
   * Save resource data as fallback
   * @param {string} companyName - Company name
   * @param {Object} resourceData - Resource data
   */
  async saveResourceData(companyName, resourceData) {
    try {
      let companyData = await CompanyInterviewData.findOne({ company: companyName });
      
      if (!companyData) {
        companyData = new CompanyInterviewData({
          company: companyName,
          interviewData: [],
          questions: [],
          resources: [],
          lastScraped: new Date(),
          scrapingStatus: 'partial'
        });
      }

      // Add resources
      resourceData.resources.forEach(resource => {
        companyData.resources.push({
          ...resource,
          scrapedAt: new Date()
        });
      });

      // Update metadata
      companyData.lastScraped = new Date();
      companyData.scrapingStatus = 'partial';
      companyData.totalResources = companyData.resources.length;

      // Remove duplicates
      companyData.resources = this.removeDuplicates(companyData.resources, 'url');

      await companyData.save();
      console.log(`Successfully saved resource data for ${companyName}`);

    } catch (error) {
      console.error(`Error saving resource data for ${companyName}:`, error);
      throw error;
    }
  }

  /**
   * Remove duplicates from array based on a key
   * @param {Array} array - Array to deduplicate
   * @param {string} key - Key to check for duplicates
   * @returns {Array} - Deduplicated array
   */
  removeDuplicates(array, key) {
    const seen = new Set();
    return array.filter(item => {
      const value = item[key];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  }

  /**
   * Stop the worker
   */
  async stop() {
    if (this.worker) {
      await this.worker.close();
      console.log('Scraper worker stopped');
    }
  }
}

// Create and export worker instance
const scraperWorker = new ScraperWorker();

// Auto-initialize if this file is run directly
if (require.main === module) {
  scraperWorker.initialize();
  console.log('Scraper worker started');
}

module.exports = scraperWorker;
