const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const checkAuthenticatedUser = require('../middlewares/authMiddlewares');
const { saveInterview } = require('../controllers/analyticsController');

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

router.post("/upload-audio", upload.single("recording"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ ok: false, error: "no file" });
    const relPath = `/uploads/${req.file.filename}`;
    console.log("Saved interview audio:", req.file.path);
    res.json({ ok: true, path: relPath, filename: req.file.filename });
  } catch (err) {
    console.error("upload-audio error", err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

router.post("/score-answers", checkAuthenticatedUser, async (req, res) => {
  try {
    console.log("🎯 SCORE-ANSWERS API CALLED!");
    console.log("User ID:", req.user._id);
    console.log("Request body keys:", Object.keys(req.body));
    console.log("Answers count:", req.body.answers ? req.body.answers.length : 'none');
    
    const { answers } = req.body;
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: "Answers array required" });
    }

    // Mock scoring for each answer
    const scores = answers.map((answer, index) => {
      const technical_accuracy = Math.floor(Math.random() * 31) + 60; // 60-90
      const communication_clarity = Math.floor(Math.random() * 26) + 70; // 70-95
      const completeness = Math.floor(Math.random() * 36) + 50; // 50-85
      const overall = Math.round((technical_accuracy + communication_clarity + completeness) / 3);
      const feedback = "Good answer, could be more detailed.";

      return {
        questionIndex: index,
        scores: {
          technical_accuracy,
          communication_clarity,
          completeness,
          overall,
          feedback
        }
      };
    });

    // Calculate averages
    const totalQuestions = scores.length;
    const avgTechnical = Math.round(scores.reduce((sum, s) => sum + s.scores.technical_accuracy, 0) / totalQuestions);
    const avgCommunication = Math.round(scores.reduce((sum, s) => sum + s.scores.communication_clarity, 0) / totalQuestions);
    const avgCompleteness = Math.round(scores.reduce((sum, s) => sum + s.scores.completeness, 0) / totalQuestions);
    const overallScore = Math.round(scores.reduce((sum, s) => sum + s.scores.overall, 0) / totalQuestions);

    const averages = {
      technical_accuracy: avgTechnical,
      communication_clarity: avgCommunication,
      completeness: avgCompleteness,
      overall: overallScore
    };

    const summary = {
      totalQuestions,
      overallScore,
      performance: overallScore >= 80 ? "Excellent" : overallScore >= 60 ? "Good" : "Needs Improvement"
    };

    // Save interview result
    const interviewData = {
      userId: req.user._id,
      role: "Software Engineer", // Default, should be passed
      level: "Mid", // Default
      type: "technical",
      overallScore,
      communicationScore: avgCommunication,
      technicalScore: avgTechnical,
      leadershipScore: avgCompleteness, // Using completeness as leadership
      questions: answers.map((a, i) => ({
        question: a.question,
        userAnswer: a.answer,
        score: scores[i].scores.overall,
        feedback: scores[i].scores.feedback
      }))
    };

    await saveInterview(interviewData);

    res.json({
      success: true,
      scores,
      averages,
      summary
    });
  } catch (error) {
    console.error("Score answers error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;