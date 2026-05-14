const mongoose = require('mongoose');

const SavedResourceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'auth', required: true },
  title: { type: String },
  link: { type: String },
  snippet: { type: String },
  source: { type: String },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SavedResource', SavedResourceSchema);
