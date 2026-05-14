const mongoose = require('mongoose');

const PreferenceSchema = new mongoose.Schema({
  type: { type: String, enum: ['jobProfile', 'company'], required: true },
  value: { type: String, required: true }
}, { _id: false });

const studentProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'auth', required: true, unique: true },
  skills: { type: [String], default: [] },
  preferences: { type: [PreferenceSchema], default: [] },
  // Years of work experience (can be 0 for freshers)
  workExperienceYears: { type: Number, default: 0 },
  // Additional profile fields we may collect later
  headline: { type: String, trim: true, default: null },
  bio: { type: String, trim: true, default: null },
  // AWS S3 resume details
  resumeKey: { type: String, trim: true, default: null },
  resumeUrl: { type: String, trim: true, default: null },
  // Preserve original JSON or resume metadata if needed
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
module.exports = StudentProfile;
