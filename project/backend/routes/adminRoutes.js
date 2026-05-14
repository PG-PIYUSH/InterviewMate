const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const checkAuthenticatedUser = require('../middlewares/authMiddlewares');
const Question = require('../models/questionsModel');

function issueAdminPanelToken() {
  const secret = process.env.ADMIN_PANEL_SECRET || process.env.JWT_SECRET;
  return jwt.sign(
    { scope: 'admin-panel' },
    secret,
    { expiresIn: '8h' }
  );
}

function verifyAdminPanelToken(token) {
  try {
    const secret = process.env.ADMIN_PANEL_SECRET || process.env.JWT_SECRET;
    const payload = jwt.verify(token, secret);
    return Boolean(payload && payload.scope === 'admin-panel');
  } catch (_) {
    return false;
  }
}

async function createQuestionHandler(req, res) {
  try {
    const {
      role,
      level,
      question,
      category = '',
      source = 'admin',
      type,
      suggested_points,
      difficulty,
      duration,
      metadata,
    } = req.body || {};

    const cleanRole = String(role || '').trim();
    const cleanLevel = String(level || '').trim().toLowerCase();
    const cleanQuestion = String(question || '').trim();
    const cleanCategory = String(category || '').trim();
    const cleanSource = String(source || 'admin').trim();
    const cleanType = String(type || cleanCategory || 'technical').trim();

    if (!cleanRole || !cleanLevel || !cleanQuestion) {
      return res.status(400).json({
        message: 'role, level, and question are required fields',
      });
    }

    const allowedLevels = new Set(['junior', 'mid', 'senior']);
    if (!allowedLevels.has(cleanLevel)) {
      return res.status(400).json({
        message: "level must be one of: 'junior', 'mid', 'senior'",
      });
    }

    const createdQuestion = await Question.create({
      role: cleanRole,
      level: cleanLevel,
      type: cleanType,
      category: cleanCategory || undefined,
      question: cleanQuestion,
      source: cleanSource,
      suggested_points: Array.isArray(suggested_points) ? suggested_points : undefined,
      difficulty: difficulty ? String(difficulty).trim() : undefined,
      duration: Number.isFinite(Number(duration)) ? Number(duration) : undefined,
      metadata: metadata && typeof metadata === 'object' ? metadata : undefined,
    });

    return res.status(201).json({
      message: 'Question added successfully',
      question: createdQuestion,
    });
  } catch (error) {
    console.error('Admin question create error:', error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}

// POST /admin/login
// Simple admin-panel login with env credentials.
router.post('/login', (req, res) => {
  const { adminId, password } = req.body || {};

  const configuredId = process.env.ADMIN_PANEL_ID;
  const configuredPassword = process.env.ADMIN_PANEL_PASSWORD;

  if (!configuredId || !configuredPassword) {
    return res.status(500).json({
      message: 'Admin panel credentials are not configured on server',
    });
  }

  if (adminId !== configuredId || password !== configuredPassword) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }

  const token = issueAdminPanelToken();
  return res.status(200).json({
    message: 'Admin login successful',
    token,
  });
});

// POST /admin/questions/create
// Secure admin-only endpoint to add custom interview questions directly to DB.
router.post('/questions/create', async (req, res) => {
  // Preferred simple path for admin panel: x-admin-token from /admin/login
  const providedAdminPanelToken = req.headers['x-admin-token'];
  if (typeof providedAdminPanelToken === 'string' && verifyAdminPanelToken(providedAdminPanelToken)) {
    return createQuestionHandler(req, res);
  }

  // Simple secure fallback: ADMIN_ROUTE_KEY via header for easier admin usage.
  // Header: x-admin-key: <ADMIN_ROUTE_KEY>
  const configuredAdminKey = process.env.ADMIN_ROUTE_KEY;
  const providedAdminKey = req.headers['x-admin-key'];
  const isKeyAuthorized = Boolean(
    configuredAdminKey &&
    typeof providedAdminKey === 'string' &&
    providedAdminKey === configuredAdminKey
  );

  if (isKeyAuthorized) {
    return createQuestionHandler(req, res);
  }

  // Default path: JWT-authenticated admin user
  return checkAuthenticatedUser(req, res, async () => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: admin access required' });
    }
    return createQuestionHandler(req, res);
  });
});

module.exports = router;
