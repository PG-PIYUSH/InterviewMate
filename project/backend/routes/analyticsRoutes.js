const express = require('express');
const router = express.Router();
const {
  getCareerAnalytics,
  saveInterviewResult,
  getInterviewHistory,
  getSkillProgress
} = require('../controllers/analyticsController');
const authMiddleware = require('../middlewares/authMiddlewares');

// All analytics routes require authentication
router.use(authMiddleware);

// GET /api/analytics/career - Get comprehensive career analytics
router.get('/career', getCareerAnalytics);

// POST /api/analytics/interview-result - Save interview result
router.post('/interview-result', saveInterviewResult);

// GET /api/analytics/history - Get interview history with pagination
router.get('/history', getInterviewHistory);

// GET /api/analytics/skill-progress - Get skill progress over time
router.get('/skill-progress', getSkillProgress);

module.exports = router;