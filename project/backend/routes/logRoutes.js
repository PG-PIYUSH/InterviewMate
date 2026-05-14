const express = require('express');
const router = express.Router();

// POST /api/logs/call-error
router.post('/call-error', async (req, res) => {
  try {
    const payload = req.body || {};
    console.log('[call-error]', new Date().toISOString(), payload);
    // Optional: save to DB/collection for debugging
    // await LogModel.create({ type: 'call-error', payload, createdAt: new Date() });

    res.json({ ok: true });
  } catch (err) {
    console.error('logRoutes error', err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

module.exports = router;