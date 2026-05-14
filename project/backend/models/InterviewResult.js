const mongoose = require('mongoose');

const InterviewResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'auth', required: true },
  sessionId: { type: String, required: true }, // unique identifier for the interview session
  role: { type: String, required: true },
  level: { type: String, required: true },
  type: { type: String, required: true }, // technical, behavioral, system-design, coding
  duration: { type: Number, default: 30 }, // minutes

  // Scores and evaluation
  overallScore: { type: Number, min: 0, max: 100, required: true },
  communicationScore: { type: Number, min: 0, max: 100, default: 0 },
  technicalScore: { type: Number, min: 0, max: 100, default: 0 },
  leadershipScore: { type: Number, min: 0, max: 100, default: 0 },

  // Detailed evaluation
  evaluation: {
    clarity: { type: Number, min: 0, max: 100 },
    structure: { type: Number, min: 0, max: 100 },
    technical_depth: { type: Number, min: 0, max: 100 },
    problem_solving: { type: Number, min: 0, max: 100 },
    communication: { type: Number, min: 0, max: 100 }
  },

  // Questions and answers
  questions: [{
    question: { type: String, required: true },
    type: { type: String },
    category: { type: String },
    difficulty: { type: String },
    userAnswer: { type: String },
    score: { type: Number, min: 0, max: 100 },
    feedback: { type: String }
  }],

  // Metadata
  transcript: { type: String },
  audioUrl: { type: String },
  completedAt: { type: Date, default: Date.now },
  timeSpent: { type: Number }, // actual time spent in minutes

  // AI analysis
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  recommendations: [{ type: String }],

  // Status
  status: { type: String, enum: ['completed', 'in_progress', 'abandoned'], default: 'completed' }
}, { timestamps: true });

// Index for efficient queries
InterviewResultSchema.index({ user: 1, createdAt: -1 });
InterviewResultSchema.index({ user: 1, role: 1 });
InterviewResultSchema.index({ sessionId: 1 }, { unique: true });

const InterviewResult = mongoose.model('InterviewResult', InterviewResultSchema);
module.exports = InterviewResult;