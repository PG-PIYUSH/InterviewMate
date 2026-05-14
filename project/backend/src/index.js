const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
app.use(express.json());
app.set(express.urlencoded({ extended: true }));
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Connect to database
const connectToDb = require('../config/db.js')
connectToDb();

// Initialize workers
const questionDBSaverWorker = require('../services/Bullmqworkers/questionDBSaverWorker');
const scraperWorker = require('../services/Bullmqworkers/scraperWorker');

// Start workers
questionDBSaverWorker.initialize();
scraperWorker.initialize();

const authRoutes = require('../routes/authRoutes.js')
app.use('/api/auth', authRoutes);
const studentProfileRoutes = require('../routes/studentProfileRoutes');
app.use('/api/student-profile', studentProfileRoutes);

// AI interview routes
const aiRoutes = require('../routes/aiRoutes');
app.use('/api/ai-interview', aiRoutes);

// Vapi call routes
const vapiCallRoutes = require('../routes/vapiCallRoutes');
app.use('/api/vapi-interview', vapiCallRoutes);

// Profile routes for resume upload
const profileRoutes = require('../routes/profileRoutes');
app.use('/api/profile', profileRoutes);

// Search routes (Serper proxy)
const searchRoutes = require('../routes/searchRoutes');
app.use('/api/search', searchRoutes);

// Save resource routes
const saveResourceRoutes = require('../routes/saveResourceRoutes');
app.use('/api/resource', saveResourceRoutes);
// Scraper routes
const scraperRoutes = require('../routes/scraperRoutes');
app.use('/api/scraper', scraperRoutes);

const logRoutes = require('../routes/logRoutes');
app.use('/api/logs', logRoutes);

const interviewRoutes = require("../routes/interviewRoutes");
app.use("/api/ttsinterview", interviewRoutes);

// Analytics routes
const analyticsRoutes = require('../routes/analyticsRoutes');
app.use('/api/analytics', analyticsRoutes);

// Admin-only routes
const adminRoutes = require('../routes/adminRoutes');
app.use('/admin', adminRoutes);

app.get('/',(req,res)=>{
    res.send('Hello World')
})

// Basic health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: Date.now() }));

// Example API routes (versioned)
app.get('/api/v1/ping', (req, res) => res.json({ message: 'pong' }));
app.get('/api/v1/users', (req, res) => res.json({ users: [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }] }));

// 404 handler
app.use((req, res) => res.status(404).json({ error: 'Not Found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(port, () => {
  console.log(`Backend service listening on port ${port}`);
});
