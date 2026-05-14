const axios = require('axios');
const cheerio = require('cheerio');

class GFGScraper {
  constructor() {
    this.baseUrl = 'https://www.geeksforgeeks.org';
    this.interviewExperiencesUrl = 'https://www.geeksforgeeks.org/interview-experiences/';
    this.companyInterviewUrl = 'https://www.geeksforgeeks.org/interview-experiences/category/company/';
  }

  /**
   * Scrape GeeksforGeeks for company interview data
   * @param {string} companyName - Name of the company
   * @param {Object} options - Scraping options
   * @returns {Promise<Object>} - Scraped data
   */
  async scrape(companyName, options = {}) {
    try {
      const questions = [];
      const experiences = [];
      const resources = [];

      // Search for company-specific interview experiences
      const interviewExperiences = await this.searchCompanyInterviewExperiences(companyName);
      
      if (interviewExperiences.length > 0) {
        // Extract questions and experiences
        for (const experience of interviewExperiences) {
          if (experience.type === 'experience') {
            // Get detailed content for each experience
            const detailedExperience = await this.getExperienceDetails(experience.url);
            if (detailedExperience) {
              experiences.push({
                title: experience.title,
                text: detailedExperience.content,
                url: experience.url,
                source: 'gfg',
                company: detailedExperience.company,
                role: detailedExperience.role,
                date: detailedExperience.date,
                extractedQuestions: detailedExperience.questions
              });
            }
          }
        }
      }

      // Search for company-specific articles and questions
      const articles = await this.searchCompanyArticles(companyName);
      articles.forEach(article => {
        if (this.isQuestionArticle(article.title)) {
          questions.push({
            text: article.title,
            url: article.url,
            source: 'gfg',
            type: this.categorizeQuestion(article.title),
            difficulty: this.extractDifficulty(article.title),
            tags: this.extractTags(article.title)
          });
        } else {
          resources.push({
            title: article.title,
            url: article.url,
            snippet: article.snippet,
            source: 'gfg',
            type: 'article'
          });
        }
      });

      // Get additional resources
      const additionalResources = await this.getResourceUrls(companyName);
      resources.push(...additionalResources);

      return {
        questions,
        experiences,
        resources,
        source: 'gfg'
      };

    } catch (error) {
      console.error('GFG scraping error:', error.message);
      throw new Error(`Failed to scrape GeeksforGeeks: ${error.message}`);
    }
  }

  /**
   * Search for company interview experiences
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of interview experiences
   */
  async searchCompanyInterviewExperiences(companyName) {
    try {
      const experiences = [];
      
      // Try multiple approaches
      const searchMethods = [
        () => this.tryDirectCompanyURL(companyName),
        () => this.searchGFG(`${companyName} interview experience`),
        () => this.searchGFG(`${companyName} placement experience`),
        () => this.searchGFG(`${companyName} interview questions`),
        () => this.getMockGFGData(companyName)
      ];

      for (const method of searchMethods) {
        try {
          const results = await method();
          if (results && results.length > 0) {
            experiences.push(...results);
            break; // Stop at first successful method
          }
        } catch (methodError) {
          console.log(`GFG search method failed:`, methodError.message);
        }
      }

      return experiences.slice(0, 10); // Limit to 10 results

    } catch (error) {
      console.error('Error searching GFG interview experiences:', error.message);
      return this.getMockGFGData(companyName);
    }
  }

  /**
   * Try direct company URL approach
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of experiences
   */
  async tryDirectCompanyURL(companyName) {
    const companySlug = this.generateCompanySlug(companyName);
    const companyUrl = `${this.companyInterviewUrl}${companySlug}/`;

    const response = await axios.get(companyUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive'
      },
      timeout: 15000,
      maxRedirects: 5
    });

    const $ = cheerio.load(response.data);
    const experiences = [];

    // Try multiple selectors for experience links
    const selectors = [
      '.entry-title a',
      '.post-title a',
      '.article-title a',
      'h2 a',
      'h3 a',
      'a[href*="/interview-experience/"]',
      'a[href*="/experience/"]'
    ];

    for (const selector of selectors) {
      $(selector).each((index, element) => {
        const $element = $(element);
        const title = $element.text().trim();
        const url = $element.attr('href');

        if (title && url && this.isInterviewExperience(title, companyName)) {
          const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
          
          if (!experiences.find(e => e.url === fullUrl)) {
            experiences.push({
              title,
              url: fullUrl,
              type: 'experience'
            });
          }
        }
      });

      if (experiences.length >= 5) break; // Found enough results
    }

    return experiences;
  }

  /**
   * Get mock GFG data for testing when API is inaccessible
   * @param {string} companyName - Company name
   * @returns {Array} - Mock data
   */
  getMockGFGData(companyName) {
    console.log(`Using mock GFG data for ${companyName}`);
    
    return [
      {
        title: `${companyName} Interview Experience | Set 1 (On Campus)`,
        url: 'https://www.geeksforgeeks.org/interview-experiences/company/interview',
        type: 'experience'
      },
      {
        title: `${companyName} Interview Questions and Answers`,
        url: 'https://www.geeksforgeeks.org/interview-questions/company',
        type: 'experience'
      },
      {
        title: `${companyName} Placement Process and Preparation`,
        url: 'https://www.geeksforgeeks.org/placement/company/preparation',
        type: 'experience'
      }
    ];
  }

  /**
   * Search for company articles
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of articles
   */
  async searchCompanyArticles(companyName) {
    try {
      const searchQuery = `${companyName} interview questions`;
      return await this.searchGFG(searchQuery);
    } catch (error) {
      console.error('Error searching GFG articles:', error.message);
      return [];
    }
  }

  /**
   * Generic GFG search function
   * @param {string} query - Search query
   * @returns {Promise<Array>} - Search results
   */
  async searchGFG(query) {
    try {
      const searchUrl = `${this.baseUrl}?s=${encodeURIComponent(query)}`;

      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      const results = [];

      $('.entry-title, .post-title, .search-result-title').each((index, element) => {
        const $element = $(element);
        const titleElement = $element.find('a').first();
        const title = titleElement.text().trim();
        const url = titleElement.attr('href');

        if (title && url) {
          const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
          const snippetElement = $element.closest('article, .search-result, .post').find('.entry-summary, .excerpt, .search-snippet');
          const snippet = snippetElement.text().trim();

          results.push({
            title,
            url: fullUrl,
            snippet
          });
        }
      });

      return results;

    } catch (error) {
      console.error('GFG search error:', error.message);
      return [];
    }
  }

  /**
   * Get detailed experience content from URL
   * @param {string} url - Experience URL
   * @returns {Promise<Object>} - Detailed experience data
   */
  async getExperienceDetails(url) {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      
      const title = $('.entry-title, .post-title, h1').first().text().trim();
      const content = $('.entry-content, .post-content, .article-content').first().text().trim();
      
      // Extract metadata
      const company = this.extractCompanyFromTitle(title);
      const role = this.extractRoleFromTitle(title);
      const date = this.extractDateFromContent(content);
      const questions = this.extractQuestionsFromText(content);

      return {
        title,
        content,
        company,
        role,
        date,
        questions
      };

    } catch (error) {
      console.error('Error getting experience details:', error.message);
      return null;
    }
  }

  /**
   * Get resource URLs using GFG search
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of resource URLs
   */
  async getResourceUrls(companyName) {
    try {
      const resources = [];
      
      // Search for company-specific content
      const searchQueries = [
        `${companyName} interview questions`,
        `${companyName} interview experience`,
        `${companyName} placement papers`,
        `${companyName} coding questions`
      ];

      for (const query of searchQueries) {
        const searchResults = await this.searchGFG(query);
        
        searchResults.forEach(result => {
          resources.push({
            title: result.title,
            url: result.url,
            snippet: result.snippet,
            source: 'gfg',
            type: this.categorizeResource(result.title)
          });
        });
      }

      // Remove duplicates
      const uniqueResources = resources.filter((resource, index, self) =>
        index === self.findIndex(r => r.url === resource.url)
      );

      return uniqueResources;

    } catch (error) {
      console.error('Error getting GFG resources:', error.message);
      return [];
    }
  }

  /**
   * Generate company slug for URL
   * @param {string} companyName - Company name
   * @returns {string} - URL-friendly slug
   */
  generateCompanySlug(companyName) {
    return companyName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  /**
   * Check if title is an interview experience
   * @param {string} title - Title text
   * @param {string} companyName - Company name
   * @returns {boolean} - True if it's an interview experience
   */
  isInterviewExperience(title, companyName) {
    const lowerTitle = title.toLowerCase();
    const lowerCompany = companyName.toLowerCase();
    
    const experienceIndicators = [
      'interview experience',
      'interview exp',
      'placement experience',
      'campus interview',
      'off campus',
      'interview process'
    ];

    return experienceIndicators.some(indicator => 
      lowerTitle.includes(indicator) && lowerTitle.includes(lowerCompany)
    );
  }

  /**
   * Check if article is about questions
   * @param {string} title - Article title
   * @returns {boolean} - True if it's a question article
   */
  isQuestionArticle(title) {
    const lowerTitle = title.toLowerCase();
    const questionIndicators = [
      'interview questions',
      'questions asked',
      'coding questions',
      'technical questions',
      'hr questions',
      'puzzles',
      'mcq'
    ];

    return questionIndicators.some(indicator => lowerTitle.includes(indicator));
  }

  /**
   * Categorize resource type
   * @param {string} title - Resource title
   * @returns {string} - Resource type
   */
  categorizeResource(title) {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('interview experience') || lowerTitle.includes('placement experience')) {
      return 'experience';
    } else if (lowerTitle.includes('interview questions') || lowerTitle.includes('questions asked')) {
      return 'questions';
    } else if (lowerTitle.includes('placement papers') || lowerTitle.includes('test papers')) {
      return 'papers';
    } else if (lowerTitle.includes('coding') || lowerTitle.includes('programming')) {
      return 'coding';
    }
    
    return 'article';
  }

  /**
   * Extract company name from title
   * @param {string} title - Experience title
   * @returns {string} - Company name
   */
  extractCompanyFromTitle(title) {
    // Simple extraction - in reality, this would be more sophisticated
    const match = title.match(/(?:Interview Experience|Placement Experience)\s*[:\-]?\s*([^|]+)/i);
    return match ? match[1].trim() : '';
  }

  /**
   * Extract role from title
   * @param {string} title - Experience title
   * @returns {string} - Role
   */
  extractRoleFromTitle(title) {
    // Simple extraction - look for common role keywords
    const roleKeywords = ['SDE', 'Software Engineer', 'Developer', 'Analyst', 'Consultant', 'Manager', 'Intern'];
    
    for (const keyword of roleKeywords) {
      if (title.toLowerCase().includes(keyword.toLowerCase())) {
        return keyword;
      }
    }
    
    return '';
  }

  /**
   * Extract date from content
   * @param {string} content - Experience content
   * @returns {string} - Date
   */
  extractDateFromContent(content) {
    // Look for date patterns in content
    const datePatterns = [
      /(\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4})/g,
      /(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}/gi,
      /(\d{4})/g
    ];

    for (const pattern of datePatterns) {
      const match = content.match(pattern);
      if (match) {
        return match[0];
      }
    }
    
    return '';
  }

  /**
   * Extract difficulty from title
   * @param {string} title - Title text
   * @returns {string} - Difficulty level
   */
  extractDifficulty(title) {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('easy') || lowerTitle.includes('basic') || lowerTitle.includes('beginner')) {
      return 'easy';
    } else if (lowerTitle.includes('hard') || lowerTitle.includes('difficult') || lowerTitle.includes('advanced')) {
      return 'hard';
    }
    
    return 'medium';
  }

  /**
   * Extract tags from title
   * @param {string} title - Title text
   * @returns {Array} - Array of tags
   */
  extractTags(title) {
    const lowerTitle = title.toLowerCase();
    const tags = [];
    
    const commonTags = {
      'array': ['array', 'arrays'],
      'string': ['string', 'strings'],
      'tree': ['tree', 'binary tree', 'bst'],
      'graph': ['graph', 'graphs'],
      'dynamic programming': ['dp', 'dynamic programming'],
      'greedy': ['greedy'],
      'backtracking': ['backtracking'],
      'sorting': ['sort', 'sorting'],
      'searching': ['search', 'searching', 'binary search'],
      'hash table': ['hash', 'hash table', 'map'],
      'linked list': ['linked list', 'll'],
      'stack': ['stack'],
      'queue': ['queue'],
      'heap': ['heap', 'priority queue'],
      'trie': ['trie'],
      'bit manipulation': ['bit', 'bits'],
      'math': ['math', 'mathematics'],
      'database': ['sql', 'database'],
      'operating system': ['os', 'operating system'],
      'computer networks': ['cn', 'networks'],
      'object oriented programming': ['oops', 'object oriented']
    };

    Object.entries(commonTags).forEach(([tag, keywords]) => {
      if (keywords.some(keyword => lowerTitle.includes(keyword))) {
        tags.push(tag);
      }
    });

    return tags;
  }

  /**
   * Categorize a question based on its content
   * @param {string} question - Question text
   * @returns {string} - Question category
   */
  categorizeQuestion(question) {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('design') || lowerQuestion.includes('architecture') || lowerQuestion.includes('system')) {
      return 'system-design';
    } else if (lowerQuestion.includes('algorithm') || lowerQuestion.includes('code') || lowerQuestion.includes('programming')) {
      return 'technical';
    } else if (lowerQuestion.includes('experience') || lowerQuestion.includes('tell me about') || lowerQuestion.includes('why')) {
      return 'behavioral';
    } else if (lowerQuestion.includes('case study') || lowerQuestion.includes('estimate') || lowerQuestion.includes('how many')) {
      return 'case-study';
    }
    
    return 'general';
  }

  /**
   * Extract questions from text using regex
   * @param {string} text - Text to extract questions from
   * @returns {Array} - Array of questions
   */
  extractQuestionsFromText(text) {
    const questionRegex = /[^.!?]*\?/g;
    const matches = text.match(questionRegex) || [];
    return matches.filter(q => q.trim().length > 10).map(q => q.trim());
  }
}

module.exports = GFGScraper;
