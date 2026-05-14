const express = require('express');
const router = express.Router();
const SavedResource = require('../models/savedResource');
const authMiddleware = require('../middlewares/tokenMiddleware');

// Save a resource for logged-in user (requires auth)
router.post('/save', authMiddleware, async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) return res.status(401).json({ ok: false, error: 'Unauthorized' });

    const { title, link, snippet, source } = req.body || {};
    if (!link) return res.status(400).json({ ok: false, error: 'Missing link' });

    const doc = new SavedResource({ userId, title, link, snippet, source });
    await doc.save();
    return res.json({ ok: true, data: doc });
  } catch (err) {
    console.error('saveResource error', err);
    res.status(500).json({ ok: false, error: 'Save failed' });
  }
});


// Get saved resources for logged-in user (requires auth)
router.get('/saved', authMiddleware, async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) return res.status(401).json({ ok: false, error: 'Unauthorized' });

    const savedResources = await SavedResource.find({ userId });
    console.log(`User ${userId} fetched ${savedResources.length} saved resources.`);
    return res.json({ ok: true, data: savedResources });
  } catch (err) {
    console.error('getSavedResources error', err);
    res.status(500).json({ ok: false, error: 'Fetch failed' });
  }
})

module.exports = router;
