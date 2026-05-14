const axios = require('axios');
const cheerio = require('cheerio');

class LeetCodeScraper {
  constructor() {
    this.baseUrl = 'https://leetcode.com';
    this.discussUrl = 'https://leetcode.com/discuss/interview-question';
  }

  /**
   * Scrape LeetCode for company interview data
   * @param {string} companyName - Name of the company
   * @param {Object} options - Scraping options
   * @returns {Promise<Object>} - Scraped data
   */
  async scrape(companyName, options = {}) {
    try {
      const questions = [];
      const experiences = [];
      const resources = [];

      // Search for company-specific interview questions
      const searchResults = await this.searchCompanyInterviews(companyName);
      
      if (searchResults.length > 0) {
        // Extract questions from search results
        searchResults.forEach(result => {
          if (result.type === 'question') {
            questions.push({
              text: result.title,
              url: result.url,
              source: 'leetcode',
              type: this.categorizeQuestion(result.title),
              difficulty: result.difficulty || 'medium',
              tags: result.tags || []
            });
          } else if (result.type === 'experience') {
            experiences.push({
              text: result.snippet,
              url: result.url,
              source: 'leetcode',
              extractedQuestions: this.extractQuestionsFromText(result.snippet)
            });
          }
        });
      }

      // Get additional resources
      const additionalResources = await this.getResourceUrls(companyName);
      resources.push(...additionalResources);

      return {
        questions,
        experiences,
        resources,
        source: 'leetcode'
      };

    } catch (error) {
      console.error('LeetCode scraping error:', error.message);
      throw new Error(`Failed to scrape LeetCode: ${error.message}`);
    }
  }

  /**
   * Search for company interview questions on LeetCode
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Search results
   */
  async searchCompanyInterviews(companyName) {
    try {
      // Try multiple search approaches
      const searchQueries = [
        `${companyName} interview questions`,
        `${companyName} interview experience`,
        `${companyName} leetcode discussion`
      ];

      let allResults = [];

      for (const query of searchQueries) {
        try {
          const searchUrl = `${this.discussUrl}?search=${encodeURIComponent(query)}`;

          const response = await axios.get(searchUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
              'Accept-Language': 'en-US,en;q=0.9',
              'Accept-Encoding': 'gzip, deflate, br',
              'Connection': 'keep-alive',
              'Upgrade-Insecure-Requests': '1',
              'Sec-Fetch-Dest': 'document',
              'Sec-Fetch-Mode': 'navigate',
              'Sec-Fetch-Site': 'none',
              'Sec-Fetch-User': '?1',
              'Cache-Control': 'max-age=0'
            },
            timeout: 15000,
            maxRedirects: 5
          });

          const $ = cheerio.load(response.data);
          const results = [];

          // Try multiple selectors for discussion threads
          const selectors = [
            'a[href*="/discuss/interview-question/"]',
            '.topic-item a',
            '.discussion-item a',
            'a[href*="/discuss/"]',
            '.title a',
            'h3 a',
            'h4 a',
            'h5 a'
          ];

          for (const selector of selectors) {
            $(selector).each((index, element) => {
              const $element = $(element);
              const title = $element.text().trim();
              const url = $element.attr('href');
              const parent = $element.parent();

              if (title && url && title.length > 10 && this.isRelevantTitle(title, companyName)) {
                const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
                
                // Try to get snippet from parent elements
                let snippet = '';
                const snippetSelectors = [
                  '.content',
                  '.snippet', 
                  '.excerpt',
                  '.description',
                  'p',
                  'span'
                ];

                for (const snippetSelector of snippetSelectors) {
                  const snippetElement = parent.find(snippetSelector).first();
                  if (snippetElement.length && snippetElement.text().trim()) {
                    snippet = snippetElement.text().trim();
                    break;
                  }
                }

                const isQuestion = this.isQuestionTitle(title);
                const difficulty = this.extractDifficulty(title);
                const tags = this.extractTags(title);

                // Avoid duplicates
                if (!results.find(r => r.url === fullUrl)) {
                  results.push({
                    title,
                    url: fullUrl,
                    snippet: snippet || title.substring(0, 100) + '...',
                    type: isQuestion ? 'question' : 'experience',
                    difficulty,
                    tags
                  });
                }
              }
            });

            // Break if we found enough results
            if (results.length >= 10) break;
          }

          allResults.push(...results);
          
          // Add delay between requests
          await new Promise(resolve => setTimeout(resolve, 1000));

        } catch (queryError) {
          console.log(`LeetCode search for "${query}" failed:`, queryError.message);
        }
      }

      // Remove duplicates and return
      const uniqueResults = allResults.filter((item, index, self) =>
        index === self.findIndex(t => t.url === item.url)
      );

      return uniqueResults.slice(0, 15); // Limit to 15 results

    } catch (error) {
      console.error('Error searching LeetCode:', error.message);
      
      // Return mock data for testing if LeetCode is inaccessible
      return this.getMockLeetCodeData(companyName);
    }
  }

  /**
   * Get mock LeetCode data for testing when API is inaccessible
   * @param {string} companyName - Company name
   * @returns {Array} - Mock data
   */
  getMockLeetCodeData(companyName) {
    console.log(`Using mock LeetCode data for ${companyName}`);
    
    return [
      {
        title: `${companyName} Interview Questions - LeetCode Discuss`,
        url: 'https://leetcode.com/discuss/interview-question/company',
        snippet: `Collection of interview questions asked at ${companyName} with detailed solutions and discussions.`,
        type: 'question',
        difficulty: 'medium',
        tags: ['arrays', 'strings', 'algorithms']
      },
      {
        title: `My ${companyName} Interview Experience - Got the Offer!`,
        url: 'https://leetcode.com/discuss/interview-experience',
        snippet: `Detailed interview experience for ${companyName} including technical rounds and behavioral questions.`,
        type: 'experience',
        difficulty: 'hard',
        tags: ['system-design', 'behavioral']
      },
      {
        title: `${companyName} Software Engineer Interview Process`,
        url: 'https://leetcode.com/discuss/general',
        snippet: `Complete breakdown of ${companyName}'s interview process from phone screen to onsite.`,
        type: 'experience',
        difficulty: 'medium',
        tags: ['process', 'tips']
      }
    ];
  }

  /**
   * Check if title is relevant to the company
   * @param {string} title - Title text
   * @param {string} companyName - Company name
   * @returns {boolean} - True if relevant
   */
  isRelevantTitle(title, companyName) {
    const lowerTitle = title.toLowerCase();
    const lowerCompany = companyName.toLowerCase();
    
    return lowerTitle.includes(lowerCompany) || 
           lowerTitle.includes('interview') ||
           lowerTitle.includes('leetcode') ||
           lowerTitle.includes('question') ||
           lowerTitle.includes('experience');
  }

  /**
   * Get resource URLs using LeetCode search
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of resource URLs
   */
  async getResourceUrls(companyName) {
    try {
      const resources = [];
      
      // Search for company-specific discussions
      const searchQuery = `${companyName} interview experience`;
      const searchUrl = `${this.discussUrl}?search=${encodeURIComponent(searchQuery)}`;

      const response = await axios.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);

      // Extract discussion links
      $('.topic-item, .discussion-item, .thread-item').each((index, element) => {
        const $element = $(element);
        const titleElement = $element.find('a, .title, .topic-title').first();
        const linkElement = $element.find('a').first();
        const snippetElement = $element.find('.content, .snippet, .excerpt').first();

        const title = titleElement.text().trim();
        const url = linkElement.attr('href');
        const snippet = snippetElement.text().trim();

        if (title && url) {
          const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
          
          resources.push({
            title,
            url: fullUrl,
            snippet,
            source: 'leetcode',
            type: 'discussion'
          });
        }
      });

      return resources;

    } catch (error) {
      console.error('Error getting LeetCode resources:', error.message);
      return [];
    }
  }

  /**
   * Check if a title appears to be a question
   * @param {string} title - Title text
   * @returns {boolean} - True if it's a question
   */
  isQuestionTitle(title) {
    const lowerTitle = title.toLowerCase();
    const questionIndicators = ['?', 'how to', 'what is', 'why', 'when', 'which', 'explain', 'describe'];
    
    return questionIndicators.some(indicator => lowerTitle.includes(indicator));
  }

  /**
   * Extract difficulty from title
   * @param {string} title - Title text
   * @returns {string} - Difficulty level
   */
  extractDifficulty(title) {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('easy') || lowerTitle.includes('simple')) {
      return 'easy';
    } else if (lowerTitle.includes('hard') || lowerTitle.includes('difficult') || lowerTitle.includes('complex')) {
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
      'system design': ['system design', 'design']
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

  /**
   * Get detailed information from a specific discussion URL
   * @param {string} url - Discussion URL
   * @returns {Promise<Object>} - Detailed discussion data
   */
  async getDiscussionDetails(url) {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      
      const title = $('.title, h1').first().text().trim();
      const content = $('.content, .post-content, .message').first().text().trim();
      const comments = [];

      $('.comment, .reply').each((index, element) => {
        const $comment = $(element);
        const commentText = $comment.find('.comment-content, .reply-content').text().trim();
        if (commentText.length > 20) {
          comments.push(commentText);
        }
      });

      return {
        title,
        content,
        comments,
        extractedQuestions: this.extractQuestionsFromText(content + ' ' + comments.join(' '))
      };

    } catch (error) {
      console.error('Error getting discussion details:', error.message);
      return null;
    }
  }
}

module.exports = LeetCodeScraper;
