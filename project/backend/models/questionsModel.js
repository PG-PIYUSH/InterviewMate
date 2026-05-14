const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema({
  role: { type: String, required: true },          
  level: { type: String, required: true },         // "junior", "mid", "senior"
  type: { type: String, required: true },          // "technical", "behavioral", "system-design", "coding"
  category: { type: String },                      // sub-category, e.g. "redis", "docker", "security"
  question: { type: String, required: true },      // actual question text
  suggested_points: [{ type: String }],            // hints for evaluation
  difficulty: { type: String, default: "medium" }, // easy/medium/hard
  duration: { type: Number, default: 30 },          // full interview (minutes)
  metadata: { type: Object },                      // custom info (tags, references)
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Question", QuestionSchema);
