const express = require('express');
const router = express.Router();
const { companyQuestions } = require('../controllers/searchController');
const rateLimit = require('../middlewares/rateLimitRedis');

// apply rate limiter using existing env settings
router.post('/company-questions', rateLimit({ window: Number(process.env.RATE_LIMIT_WINDOW || 60), max: Number(process.env.RATE_LIMIT_MAX || 5) }), companyQuestions);

module.exports = router;
