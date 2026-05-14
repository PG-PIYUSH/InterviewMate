const express = require('express');
const router = express.Router();
const { analyzeInterview } = require('../controllers/aiController');
const rateLimit = require('../middlewares/rateLimitRedis');

// POST /api/ai-interview - analyze or start an AI interview session

router.post('/', rateLimit({ window: Number(process.env.RATE_LIMIT_WINDOW || 60), max: Number(process.env.RATE_LIMIT_MAX || 8) }), analyzeInterview);

module.exports = router;
