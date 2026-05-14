const axios = require('axios');
const { client: redisClient } = require('../config/redis');
const Question = require('../models/questionsModel');

// Normalize Serper response into a simple list of items
function normalizeSerper(resp) {
  const organic = resp?.organic || [];
  return organic.map((it) => ({
    title: it.title || '',
    link: it.link || it.url || '',
    snippet: it.snippet || '',
    date: it.date || null,
    position: it.position || null,
    source: (new URL(it.link || 'http://example.com')).hostname.replace('www.', '')
  }));
}

function toDbSearchItem(questionDoc, index) {
  return {
    title: `Custom Question: ${questionDoc.role} (${questionDoc.level})`,
    link: 'https://example.com/interviewmate/custom-question',
    snippet: questionDoc.question || '',
    date: questionDoc.createdAt ? new Date(questionDoc.createdAt).toISOString().slice(0, 10) : null,
    position: `DB-${index + 1}`,
    source: `custom-db${questionDoc.category ? ` • ${questionDoc.category}` : ''}`,
  };
}

function shuffleArray(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function companyQuestions(req, res) {
  try {
    const qRaw = (req.body && req.body.q) || '';
    const cleanedQuery = String(qRaw).trim();
    const q = `Interview Questions of ` + cleanedQuery;

    if (!q) return res.status(400).json({ ok: false, error: 'Missing query' });

    // enforce gl=in and page=2 
    const gl = 'in';
    const page = 2;

    const cacheKey = `serper:${q}:${gl}:${page}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return res.json({ ok: true, data: JSON.parse(cached) });
    }

    const apiKey = process.env.SERPER_API_KEY && String(process.env.SERPER_API_KEY).trim();
    if (!apiKey) return res.status(500).json({ ok: false, error: 'Search provider not configured' });

    const payload = { q, gl, page };
    const cfg = {
      method: 'post',
      url: 'https://google.serper.dev/search',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json'
      },
      data: payload,
      timeout: 15000
    };

    const resp = await axios.request(cfg);
    const items = normalizeSerper(resp.data || {});

    // Also include custom admin-added questions from DB that roughly match query text.
    // This keeps search output useful for platform practice content too.
    let dbItems = [];
    try {
      if (cleanedQuery) {
        const queryRegex = new RegExp(cleanedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        const dbQuestions = await Question.find({
          $or: [
            { role: queryRegex },
            { category: queryRegex },
            { question: queryRegex },
            { type: queryRegex },
          ],
        })
          .sort({ createdAt: -1 })
          .limit(80)
          .lean();

        const selectedDbQuestions = shuffleArray(dbQuestions).slice(0, 15);
        dbItems = selectedDbQuestions.map((qDoc, idx) => toDbSearchItem(qDoc, idx));
      }
    } catch (dbErr) {
      console.warn('searchController.companyQuestions DB lookup failed', dbErr);
    }

    const out = { items: [...dbItems, ...items] };

    // cache 10 minutes
    await redisClient.set(cacheKey, JSON.stringify(out), { EX: Number(process.env.SERP_CACHE_TTL || 600) });

    return res.json({ ok: true, data: out });
  } catch (err) {
    console.error('searchController.companyQuestions error', err?.message || err);
    return res.status(500).json({ ok: false, error: 'Search failed' });
  }
}

module.exports = {
  companyQuestions
};
