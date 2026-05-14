const { Queue } = require('bullmq');
const CompanyInterviewData = require('../models/CompanyInterviewData');
const StudentProfile = require('../models/studentProfile');
const ScraperService = require('../services/scrapers/ScraperService');
const { ioredis: redis } = require('../config/redis');

class ScraperController {
  constructor() {
    this.scrapingQueue = new Queue('company-scraping', {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000
        }
      }
    });
  }

  /**
   * Start scraping for a specific company
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async scrapeCompany(req, res) {
    try {
      const { companyName } = req.params;
      const { priority = 0, force = false } = req.body;

      if (!companyName || companyName.trim().length === 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'Company name is required' 
        });
      }

      const normalizedName = companyName.trim();

      // Check if company exists and if scraping is needed
      let companyData = await CompanyInterviewData.findOne({ company: normalizedName });
      
      if (companyData && !force) {
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        
        if (companyData.lastScraped && companyData.lastScraped > oneWeekAgo) {
          return res.status(200).json({
            success: true,
            message: 'Company data is up to date',
            data: {
              company: normalizedName,
              lastScraped: companyData.lastScraped,
              totalQuestions: companyData.totalQuestions,
              totalExperiences: companyData.totalExperiences,
              totalResources: companyData.totalResources
            }
          });
        }
      }

      // Create or update company data
      if (!companyData) {
        companyData = new CompanyInterviewData({
          company: normalizedName,
          priority,
          scrapingStatus: 'pending'
        });
      } else {
        companyData.priority = priority;
        companyData.scrapingStatus = 'pending';
      }

      await companyData.save();

      // Add to scraping queue
      const job = await this.scrapingQueue.add('scrape-company', {
        companyName: normalizedName,
        options: {
          force: force === true
        }
      }, {
        priority: priority,
        delay: 0
      });

      res.status(202).json({
        success: true,
        message: 'Scraping job queued successfully',
        data: {
          jobId: job.id,
          company: normalizedName,
          priority,
          status: 'queued'
        }
      });

    } catch (error) {
      console.error('Error queuing scraping job:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to queue scraping job',
        error: error.message
      });
    }
  }

  /**
   * Get scraping status for a company
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getScrapingStatus(req, res) {
    try {
      const { companyName } = req.params;

      const companyData = await CompanyInterviewData.findOne({ 
        company: companyName 
      });

      if (!companyData) {
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          company: companyData.company,
          scrapingStatus: companyData.scrapingStatus,
          lastScraped: companyData.lastScraped,
          totalQuestions: companyData.totalQuestions,
          totalExperiences: companyData.totalExperiences,
          totalResources: companyData.totalResources,
          sources: companyData.sources,
          questionTypes: companyData.questionTypes,
          difficultyDistribution: companyData.difficultyDistribution,
          popularTags: companyData.popularTags,
          errorCount: companyData.errorCount,
          lastError: companyData.lastError
        }
      });

    } catch (error) {
      console.error('Error getting scraping status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get scraping status',
        error: error.message
      });
    }
  }

  /**
   * Get questions for a company with filters
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCompanyQuestions(req, res) {
    try {
      const { companyName } = req.params;
      const {
        type,
        difficulty,
        source,
        tags,
        search,
        page = 1,
        limit = 20
      } = req.query;

      const filters = {};
      if (type) filters.type = type;
      if (difficulty) filters.difficulty = difficulty;
      if (source) filters.source = source;
      if (tags) filters.tags = Array.isArray(tags) ? tags : [tags];
      if (search) filters.search = search;

      let questions = await CompanyInterviewData.getQuestionsByCompany(companyName, filters);

      // Pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + parseInt(limit);
      const paginatedQuestions = questions.slice(startIndex, endIndex);

      res.status(200).json({
        success: true,
        data: {
          company: companyName,
          questions: paginatedQuestions,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(questions.length / limit),
            totalQuestions: questions.length,
            hasNext: endIndex < questions.length,
            hasPrev: page > 1
          },
          filters
        }
      });

    } catch (error) {
      console.error('Error getting company questions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get company questions',
        error: error.message
      });
    }
  }

  /**
   * Get interview experiences for a company
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCompanyExperiences(req, res) {
    try {
      const { companyName } = req.params;
      const {
        source,
        search,
        page = 1,
        limit = 10
      } = req.query;

      const filters = {};
      if (source) filters.source = source;
      if (search) filters.search = search;

      let experiences = await CompanyInterviewData.getExperiencesByCompany(companyName, filters);

      // Pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + parseInt(limit);
      const paginatedExperiences = experiences.slice(startIndex, endIndex);

      res.status(200).json({
        success: true,
        data: {
          company: companyName,
          experiences: paginatedExperiences,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(experiences.length / limit),
            totalExperiences: experiences.length,
            hasNext: endIndex < experiences.length,
            hasPrev: page > 1
          },
          filters
        }
      });

    } catch (error) {
      console.error('Error getting company experiences:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get company experiences',
        error: error.message
      });
    }
  }

  /**
   * Get resources for a company
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCompanyResources(req, res) {
    try {
      const { companyName } = req.params;
      const {
        source,
        type,
        search,
        page = 1,
        limit = 20
      } = req.query;

      const filters = {};
      if (source) filters.source = source;
      if (type) filters.type = type;
      if (search) filters.search = search;

      let resources = await CompanyInterviewData.getResourcesByCompany(companyName, filters);

      // Pagination
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + parseInt(limit);
      const paginatedResources = resources.slice(startIndex, endIndex);

      res.status(200).json({
        success: true,
        data: {
          company: companyName,
          resources: paginatedResources,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(resources.length / limit),
            totalResources: resources.length,
            hasNext: endIndex < resources.length,
            hasPrev: page > 1
          },
          filters
        }
      });

    } catch (error) {
      console.error('Error getting company resources:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get company resources',
        error: error.message
      });
    }
  }

  /**
   * Search companies
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async searchCompanies(req, res) {
    try {
      const { q: query } = req.query;

      if (!query || query.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Search query is required'
        });
      }

      const companies = await CompanyInterviewData.searchCompanies(query.trim());

      res.status(200).json({
        success: true,
        data: {
          query: query.trim(),
          companies,
          count: companies.length
        }
      });

    } catch (error) {
      console.error('Error searching companies:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to search companies',
        error: error.message
      });
    }
  }

  /**
   * Get companies needing scraping
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCompaniesNeedingScraping(req, res) {
    try {
      const { limit = 10 } = req.query;

      const companies = await CompanyInterviewData.getCompaniesNeedingScraping(parseInt(limit));

      res.status(200).json({
        success: true,
        data: {
          companies,
          count: companies.length
        }
      });

    } catch (error) {
      console.error('Error getting companies needing scraping:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get companies needing scraping',
        error: error.message
      });
    }
  }

  /**
   * Get popular companies by user interest
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getPopularCompanies(req, res) {
    try {
      const { limit = 20 } = req.query;

      const companies = await CompanyInterviewData.getCompaniesByUserInterest(parseInt(limit));

      res.status(200).json({
        success: true,
        data: {
          companies,
          count: companies.length
        }
      });

    } catch (error) {
      console.error('Error getting popular companies:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get popular companies',
        error: error.message
      });
    }
  }

  /**
   * Aggregate companies from user profiles and start scraping
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async aggregateAndScrapeUserCompanies(req, res) {
    try {
      // Get all unique companies from user profiles
      const profiles = await StudentProfile.find({
        'preferences.type': 'company'
      }).select('preferences');

      const companyCounts = {};
      profiles.forEach(profile => {
        profile.preferences.forEach(pref => {
          if (pref.type === 'company' && pref.value) {
            const companyName = pref.value.trim();
            companyCounts[companyName] = (companyCounts[companyName] || 0) + 1;
          }
        });
      });

      // Update company data with user interest counts
      const companiesToUpdate = Object.entries(companyCounts);
      let updatedCount = 0;
      let scrapingJobs = [];

      for (const [companyName, userCount] of companiesToUpdate) {
        const companyData = await CompanyInterviewData.findOneAndUpdate(
          { company: companyName },
          { 
            $set: { userInterestCount: userCount },
            $setOnInsert: { 
              company: companyName,
              scrapingStatus: 'pending',
              priority: userCount
            }
          },
          { upsert: true, new: true }
        );

        updatedCount++;

        // Queue scraping job if needed
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        if (!companyData.lastScraped || companyData.lastScraped < oneWeekAgo) {
          const job = await this.scrapingQueue.add('scrape-company', {
            companyName,
            options: {}
          }, {
            priority: userCount
          });
          scrapingJobs.push({ companyName, jobId: job.id, userCount });
        }
      }

      res.status(200).json({
        success: true,
        message: 'Company aggregation completed',
        data: {
          totalCompaniesFound: companiesToUpdate.length,
          companiesUpdated: updatedCount,
          scrapingJobsQueued: scrapingJobs.length,
          scrapingJobs
        }
      });

    } catch (error) {
      console.error('Error aggregating user companies:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to aggregate user companies',
        error: error.message
      });
    }
  }

  /**
   * Get scraping queue status
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getQueueStatus(req, res) {
    try {
      const waiting = await this.scrapingQueue.getWaiting();
      const active = await this.scrapingQueue.getActive();
      const completed = await this.scrapingQueue.getCompleted();
      const failed = await this.scrapingQueue.getFailed();

      res.status(200).json({
        success: true,
        data: {
          queue: {
            waiting: waiting.length,
            active: active.length,
            completed: completed.length,
            failed: failed.length
          },
          waitingJobs: waiting.slice(0, 10).map(job => ({
            id: job.id,
            data: job.data,
            priority: job.opts.priority,
            timestamp: job.timestamp
          })),
          activeJobs: active.slice(0, 5).map(job => ({
            id: job.id,
            data: job.data,
            progress: job.progress,
            timestamp: job.processedOn
          }))
        }
      });

    } catch (error) {
      console.error('Error getting queue status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get queue status',
        error: error.message
      });
    }
  }
}

module.exports = ScraperController;
