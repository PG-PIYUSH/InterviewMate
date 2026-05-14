const express = require('express');
const router = express.Router();
const ScraperController = require('../controllers/scraperController');

// Initialize controller
const scraperController = new ScraperController();

/**
 * @route   POST /api/scraper/company/:companyName
 * @desc    Start scraping for a specific company
 * @access  Public
 */
router.post('/company/:companyName', scraperController.scrapeCompany.bind(scraperController));

/**
 * @route   GET /api/scraper/company/:companyName/status
 * @desc    Get scraping status for a company
 * @access  Public
 */
router.get('/company/:companyName/status', scraperController.getScrapingStatus.bind(scraperController));

/**
 * @route   GET /api/scraper/company/:companyName/questions
 * @desc    Get questions for a company with filters
 * @access  Public
 */
router.get('/company/:companyName/questions', scraperController.getCompanyQuestions.bind(scraperController));

/**
 * @route   GET /api/scraper/company/:companyName/experiences
 * @desc    Get interview experiences for a company
 * @access  Public
 */
router.get('/company/:companyName/experiences', scraperController.getCompanyExperiences.bind(scraperController));

/**
 * @route   GET /api/scraper/company/:companyName/resources
 * @desc    Get resources for a company
 * @access  Public
 */
router.get('/company/:companyName/resources', scraperController.getCompanyResources.bind(scraperController));

/**
 * @route   GET /api/scraper/search
 * @desc    Search companies
 * @access  Public
 */
router.get('/search', scraperController.searchCompanies.bind(scraperController));

/**
 * @route   GET /api/scraper/companies/needing-scraping
 * @desc    Get companies needing scraping
 * @access  Public
 */
router.get('/companies/needing-scraping', scraperController.getCompaniesNeedingScraping.bind(scraperController));

/**
 * @route   GET /api/scraper/companies/popular
 * @desc    Get popular companies by user interest
 * @access  Public
 */
router.get('/companies/popular', scraperController.getPopularCompanies.bind(scraperController));

/**
 * @route   POST /api/scraper/aggregate-user-companies
 * @desc    Aggregate companies from user profiles and start scraping
 * @access  Public
 */
router.post('/aggregate-user-companies', scraperController.aggregateAndScrapeUserCompanies.bind(scraperController));

/**
 * @route   GET /api/scraper/queue/status
 * @desc    Get scraping queue status
 * @access  Public
 */
router.get('/queue/status', scraperController.getQueueStatus.bind(scraperController));

module.exports = router;
