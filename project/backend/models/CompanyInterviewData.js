const mongoose = require('mongoose');

const InterviewExperienceSchema = new mongoose.Schema({
  source: { type: String, required: true },
  title: { type: String },
  text: { type: String, required: true },
  url: { type: String, required: true },
  company: { type: String },
  role: { type: String },
  date: { type: String },
  extractedQuestions: [{ type: String }],
  subreddit: { type: String },
  author: { type: String },
  score: { type: Number, default: 0 },
  comments: { type: Number, default: 0 },
  scrapedAt: { type: Date, default: Date.now }
}, { _id: false });

const QuestionSchema = new mongoose.Schema({
  source: { type: String, required: true },
  text: { type: String, required: true },
  url: { type: String },
  type: { 
    type: String, 
    enum: ['technical', 'behavioral', 'system-design', 'case-study', 'general'],
    default: 'general'
  },
  difficulty: { 
    type: String, 
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  tags: [{ type: String }],
  subreddit: { type: String },
  score: { type: Number, default: 0 },
  scrapedAt: { type: Date, default: Date.now }
}, { _id: false });

const ResourceSchema = new mongoose.Schema({
  source: { type: String, required: true },
  title: { type: String, required: true },
  url: { type: String, required: true },
  snippet: { type: String },
  type: { type: String },
  date: { type: String },
  position: { type: Number },
  subreddit: { type: String },
  score: { type: Number, default: 0 },
  scrapedAt: { type: Date, default: Date.now }
}, { _id: false });

const CompanyInterviewDataSchema = new mongoose.Schema({
  company: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    index: true
  },
  interviewData: [InterviewExperienceSchema],
  questions: [QuestionSchema],
  resources: [ResourceSchema],
  
  // Metadata
  totalQuestions: { type: Number, default: 0 },
  totalExperiences: { type: Number, default: 0 },
  totalResources: { type: Number, default: 0 },
  
  // Scraping status
  scrapingStatus: { 
    type: String, 
    enum: ['pending', 'in-progress', 'completed', 'partial', 'failed'],
    default: 'pending'
  },
  lastScraped: { type: Date },
  nextScrape: { type: Date },
  
  // Source statistics
  sources: {
    glassdoor: {
      questions: { type: Number, default: 0 },
      experiences: { type: Number, default: 0 },
      resources: { type: Number, default: 0 }
    },
    leetcode: {
      questions: { type: Number, default: 0 },
      experiences: { type: Number, default: 0 },
      resources: { type: Number, default: 0 }
    },
    gfg: {
      questions: { type: Number, default: 0 },
      experiences: { type: Number, default: 0 },
      resources: { type: Number, default: 0 }
    },
    reddit: {
      questions: { type: Number, default: 0 },
      experiences: { type: Number, default: 0 },
      resources: { type: Number, default: 0 }
    }
  },
  
  // Question type distribution
  questionTypes: {
    technical: { type: Number, default: 0 },
    behavioral: { type: Number, default: 0 },
    'system-design': { type: Number, default: 0 },
    'case-study': { type: Number, default: 0 },
    general: { type: Number, default: 0 }
  },
  
  // Difficulty distribution
  difficultyDistribution: {
    easy: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    hard: { type: Number, default: 0 }
  },
  
  // Popular tags
  popularTags: [{ type: String }],
  
  // Error tracking
  lastError: { type: String },
  errorCount: { type: Number, default: 0 },
  
  // Priority (based on user interest)
  priority: { type: Number, default: 0 },
  userInterestCount: { type: Number, default: 0 },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Indexes for better query performance
CompanyInterviewDataSchema.index({ 'scrapingStatus': 1, 'lastScraped': 1 });
CompanyInterviewDataSchema.index({ 'priority': -1 });
CompanyInterviewDataSchema.index({ 'userInterestCount': -1 });
CompanyInterviewDataSchema.index({ 'questions.type': 1 });
CompanyInterviewDataSchema.index({ 'questions.difficulty': 1 });
CompanyInterviewDataSchema.index({ 'questions.tags': 1 });

// Pre-save middleware to update statistics
CompanyInterviewDataSchema.pre('save', function(next) {
  if (this.isModified('interviewData') || this.isModified('questions') || this.isModified('resources')) {
    this.updateStatistics();
  }
  next();
});

// Method to update statistics
CompanyInterviewDataSchema.methods.updateStatistics = function() {
  // Update totals
  this.totalQuestions = this.questions.length;
  this.totalExperiences = this.interviewData.length;
  this.totalResources = this.resources.length;
  
  // Reset source statistics
  this.sources = {
    glassdoor: { questions: 0, experiences: 0, resources: 0 },
    leetcode: { questions: 0, experiences: 0, resources: 0 },
    gfg: { questions: 0, experiences: 0, resources: 0 },
    reddit: { questions: 0, experiences: 0, resources: 0 }
  };
  
  // Reset type and difficulty distributions
  this.questionTypes = {
    technical: 0,
    behavioral: 0,
    'system-design': 0,
    'case-study': 0,
    general: 0
  };
  
  this.difficultyDistribution = {
    easy: 0,
    medium: 0,
    hard: 0
  };
  
  // Count by source
  this.questions.forEach(question => {
    const source = question.source.toLowerCase();
    if (this.sources[source]) {
      this.sources[source].questions++;
    }
    
    // Count by type
    if (this.questionTypes.hasOwnProperty(question.type)) {
      this.questionTypes[question.type]++;
    }
    
    // Count by difficulty
    if (this.difficultyDistribution.hasOwnProperty(question.difficulty)) {
      this.difficultyDistribution[question.difficulty]++;
    }
  });
  
  this.interviewData.forEach(experience => {
    const source = experience.source.toLowerCase();
    if (this.sources[source]) {
      this.sources[source].experiences++;
    }
  });
  
  this.resources.forEach(resource => {
    const source = resource.source.toLowerCase();
    if (this.sources[source]) {
      this.sources[source].resources++;
    }
  });
  
  // Update popular tags
  const tagCounts = {};
  this.questions.forEach(question => {
    question.tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  
  // Get top 20 tags
  this.popularTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([tag]) => tag);
};

// Static method to get companies needing scraping
CompanyInterviewDataSchema.statics.getCompaniesNeedingScraping = function(limit = 10) {
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  
  return this.find({
    $or: [
      { scrapingStatus: 'pending' },
      { scrapingStatus: 'failed', errorCount: { $lt: 3 } },
      { lastScraped: { $lt: oneWeekAgo } },
      { lastScraped: { $exists: false } }
    ]
  })
  .sort({ priority: -1, userInterestCount: -1, lastScraped: 1 })
  .limit(limit);
};

// Static method to get companies by user interest
CompanyInterviewDataSchema.statics.getCompaniesByUserInterest = function(limit = 20) {
  return this.find({
    userInterestCount: { $gt: 0 }
  })
  .sort({ userInterestCount: -1, priority: -1 })
  .limit(limit);
};

// Static method to search companies
CompanyInterviewDataSchema.statics.searchCompanies = function(query) {
  return this.find({
    company: { $regex: query, $options: 'i' }
  })
  .select('company totalQuestions totalExperiences totalResources lastScraped')
  .limit(10);
};

// Static method to get questions by company and filters
CompanyInterviewDataSchema.statics.getQuestionsByCompany = function(companyName, filters = {}) {
  const query = { company: companyName };
  
  if (filters.type) {
    query['questions.type'] = filters.type;
  }
  
  if (filters.difficulty) {
    query['questions.difficulty'] = filters.difficulty;
  }
  
  if (filters.tags && filters.tags.length > 0) {
    query['questions.tags'] = { $in: filters.tags };
  }
  
  return this.findOne(query)
    .select('questions')
    .lean()
    .then(companyData => {
      if (!companyData) return [];
      
      let questions = companyData.questions;
      
      // Apply additional filters
      if (filters.source) {
        questions = questions.filter(q => q.source === filters.source);
      }
      
      if (filters.search) {
        const searchRegex = new RegExp(filters.search, 'i');
        questions = questions.filter(q => searchRegex.test(q.text));
      }
      
      return questions;
    });
};

// Static method to get experiences by company
CompanyInterviewDataSchema.statics.getExperiencesByCompany = function(companyName, filters = {}) {
  const query = { company: companyName };
  
  return this.findOne(query)
    .select('interviewData')
    .lean()
    .then(companyData => {
      if (!companyData) return [];
      
      let experiences = companyData.interviewData;
      
      // Apply filters
      if (filters.source) {
        experiences = experiences.filter(e => e.source === filters.source);
      }
      
      if (filters.search) {
        const searchRegex = new RegExp(filters.search, 'i');
        experiences = experiences.filter(e => 
          searchRegex.test(e.title) || searchRegex.test(e.text)
        );
      }
      
      return experiences;
    });
};

// Static method to get resources by company
CompanyInterviewDataSchema.statics.getResourcesByCompany = function(companyName, filters = {}) {
  const query = { company: companyName };
  
  return this.findOne(query)
    .select('resources')
    .lean()
    .then(companyData => {
      if (!companyData) return [];
      
      let resources = companyData.resources;
      
      // Apply filters
      if (filters.source) {
        resources = resources.filter(r => r.source === filters.source);
      }
      
      if (filters.type) {
        resources = resources.filter(r => r.type === filters.type);
      }
      
      if (filters.search) {
        const searchRegex = new RegExp(filters.search, 'i');
        resources = resources.filter(r => 
          searchRegex.test(r.title) || searchRegex.test(r.snippet)
        );
      }
      
      return resources;
    });
};

const CompanyInterviewData = mongoose.model('CompanyInterviewData', CompanyInterviewDataSchema);

module.exports = CompanyInterviewData;
