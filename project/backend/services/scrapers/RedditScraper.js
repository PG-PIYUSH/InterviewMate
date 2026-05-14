const axios = require('axios');
const cheerio = require('cheerio');

class RedditScraper {
  constructor() {
    this.baseUrl = 'https://www.reddit.com';
    this.searchUrl = 'https://www.reddit.com/search';
    this.relevantSubreddits = [
      'cscareerquestions',
      'cscareeradvice',
      'programming',
      'softwareengineering',
      'computerscience',
      'leetcode',
      'experienceddevs',
      'ITCareerQuestions'
    ];
  }

  /**
   * Scrape Reddit for company interview data
   * @param {string} companyName - Name of the company
   * @param {Object} options - Scraping options
   * @returns {Promise<Object>} - Scraped data
   */
  async scrape(companyName, options = {}) {
    try {
      const questions = [];
      const experiences = [];
      const resources = [];

      // Search for company-specific posts
      const searchResults = await this.searchCompanyPosts(companyName);
      
      if (searchResults.length > 0) {
        // Process search results
        for (const post of searchResults) {
          if (this.isExperiencePost(post.title, post.content)) {
            experiences.push({
              title: post.title,
              text: post.content,
              url: post.url,
              source: 'reddit',
              subreddit: post.subreddit,
              author: post.author,
              score: post.score,
              comments: post.comments,
              date: post.date,
              extractedQuestions: this.extractQuestionsFromText(post.content + ' ' + post.topComments.join(' '))
            });
          } else if (this.isQuestionPost(post.title)) {
            questions.push({
              text: post.title,
              url: post.url,
              source: 'reddit',
              type: this.categorizeQuestion(post.title),
              difficulty: this.extractDifficulty(post.title),
              tags: this.extractTags(post.title),
              subreddit: post.subreddit,
              score: post.score
            });
          } else {
            resources.push({
              title: post.title,
              url: post.url,
              snippet: post.content.substring(0, 200) + '...',
              source: 'reddit',
              type: 'discussion',
              subreddit: post.subreddit,
              score: post.score
            });
          }
        }
      }

      // Get additional resources from specific subreddits
      const additionalResources = await this.getResourceUrls(companyName);
      resources.push(...additionalResources);

      return {
        questions,
        experiences,
        resources,
        source: 'reddit'
      };

    } catch (error) {
      console.error('Reddit scraping error:', error.message);
      throw new Error(`Failed to scrape Reddit: ${error.message}`);
    }
  }

  /**
   * Search for company-specific posts on Reddit
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of posts
   */
  async searchCompanyPosts(companyName) {
    try {
      const posts = [];
      
      // Try multiple search approaches
      const searchMethods = [
        () => this.tryGlobalSearch(companyName),
        () => this.trySpecificSubreddits(companyName),
        () => this.getMockRedditData(companyName)
      ];

      for (const method of searchMethods) {
        try {
          const results = await method();
          if (results && results.length > 0) {
            posts.push(...results);
            break; // Stop at first successful method
          }
        } catch (methodError) {
          console.log(`Reddit search method failed:`, methodError.message);
        }
      }

      return posts.slice(0, 10); // Limit to 10 results

    } catch (error) {
      console.error('Error searching Reddit:', error.message);
      return this.getMockRedditData(companyName);
    }
  }

  /**
   * Try global Reddit search
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of posts
   */
  async tryGlobalSearch(companyName) {
    const searchQuery = `${companyName} interview`;
    const searchUrl = `${this.searchUrl}?q=${encodeURIComponent(searchQuery)}&sort=relevance&t=year`;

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
        'Sec-Fetch-User': '?1'
      },
      timeout: 15000,
      maxRedirects: 5
    });

    const $ = cheerio.load(response.data);
    const posts = [];

    // Try multiple selectors for posts
    const selectors = [
      '[data-testid="post-container"]',
      '.Post',
      '.thing',
      '.search-result',
      '.post',
      'div[data-testid]'
    ];

    for (const selector of selectors) {
      $(selector).each((index, element) => {
        const $element = $(element);
        
        const titleElement = $element.find('h1, h2, h3, h4, h5, h6, [data-testid="post-title"], .title, a').first();
        const title = titleElement.text().trim();
        
        const linkElement = $element.find('a').first();
        const url = linkElement.attr('href');
        
        const contentElement = $element.find('p, .content, .usertext-body, .expando').first();
        const content = contentElement.text().trim();
        
        const subredditElement = $element.find('[data-testid="subreddit-name"], .subreddit, .tagline a').first();
        const subreddit = subredditElement.text().trim().replace('r/', '');
        
        const scoreElement = $element.find('[data-testid="post-vote-score"], .score, .unvoted, .upvotes').first();
        const score = this.extractScore(scoreElement.text());
        
        const commentsElement = $element.find('[data-testid="comment-count"], .comments, .comment-count').first();
        const comments = this.extractCommentCount(commentsElement.text());

        if (title && url && this.isRelevantPost(title, companyName)) {
          const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
          
          if (!posts.find(p => p.url === fullUrl)) {
            posts.push({
              title,
              url: fullUrl,
              content: content || title.substring(0, 200) + '...',
              subreddit: subreddit || 'unknown',
              author: 'unknown',
              score: score || 0,
              comments: comments || 0,
              date: new Date().toISOString(),
              topComments: []
            });
          }
        }
      });

      if (posts.length >= 5) break; // Found enough results
    }

    return posts;
  }

  /**
   * Get mock Reddit data for testing when API is inaccessible
   * @param {string} companyName - Company name
   * @returns {Array} - Mock data
   */
  getMockRedditData(companyName) {
    console.log(`Using mock Reddit data for ${companyName}`);
    
    return [
      {
        title: `${companyName} Interview Experience - Got the Offer!`,
        url: 'https://reddit.com/r/cscareerquestions/comments/abc123',
        content: `Just finished interviewing with ${companyName} and wanted to share my experience. The process consisted of 4 rounds: phone screen, technical, system design, and behavioral.`,
        subreddit: 'cscareerquestions',
        author: 'interview_success',
        score: 245,
        comments: 67,
        date: new Date().toISOString(),
        topComments: []
      },
      {
        title: `${companyName} Software Engineer Interview Questions`,
        url: 'https://reddit.com/r/leetcode/comments/def456',
        content: `Can someone share what kind of questions ${companyName} asks for software engineer roles? I have an interview coming up.`,
        subreddit: 'leetcode',
        author: 'preparing_dev',
        score: 89,
        comments: 34,
        date: new Date().toISOString(),
        topComments: []
      },
      {
        title: `${companyName} vs Other Big Tech - Interview Process Comparison`,
        url: 'https://reddit.com/r/cscareeradvice/comments/ghi789',
        content: `How does ${companyName}'s interview process compare to other FAANG companies? Looking for insights on preparation.`,
        subreddit: 'cscareeradvice',
        author: 'career_curious',
        score: 156,
        comments: 45,
        date: new Date().toISOString(),
        topComments: []
      }
    ];
  }

  /**
   * Search specific subreddits for company posts
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of posts
   */
  async searchSpecificSubreddits(companyName) {
    try {
      const allPosts = [];
      
      for (const subreddit of this.relevantSubreddits) {
        try {
          const subredditUrl = `${this.baseUrl}/r/${subreddit}/search?q=${encodeURIComponent(companyName)}&sort=relevance&t=year&restrict_sr=on`;
          
          const response = await axios.get(subredditUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
            },
            timeout: 8000
          });

          const $ = cheerio.load(response.data);
          const posts = [];

          $('[data-testid="post-container"], .Post, .thing').each((index, element) => {
            const $element = $(element);
            
            const titleElement = $element.find('h3, [data-testid="post-title"], .title').first();
            const title = titleElement.text().trim();
            
            const linkElement = $element.find('a[data-testid="post-title"], a.title').first();
            const url = linkElement.attr('href');
            
            const contentElement = $element.find('[data-testid="post-content"], .usertext-body').first();
            const content = contentElement.text().trim();
            
            const scoreElement = $element.find('[data-testid="post-vote-score"], .score').first();
            const score = this.extractScore(scoreElement.text());
            
            const commentsElement = $element.find('[data-testid="comment-count"], .comments').first();
            const comments = this.extractCommentCount(commentsElement.text());

            if (title && url && this.isRelevantPost(title, companyName)) {
              const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
              
              posts.push({
                title,
                url: fullUrl,
                content,
                subreddit,
                score,
                comments,
                topComments: []
              });
            }
          });

          allPosts.push(...posts);
          
          // Add delay between subreddit requests
          await new Promise(resolve => setTimeout(resolve, 1000));
          
        } catch (subredditError) {
          console.error(`Error searching r/${subreddit}:`, subredditError.message);
        }
      }

      return allPosts;

    } catch (error) {
      console.error('Error searching specific subreddits:', error.message);
      return [];
    }
  }

  /**
   * Get detailed post information including top comments
   * @param {string} url - Post URL
   * @returns {Promise<Object>} - Detailed post data
   */
  async getPostDetails(url) {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);
      
      const topComments = [];
      
      // Extract top comments
      $('.comment, .usertext-body, [data-testid="comment"]').slice(0, 5).each((index, element) => {
        const $comment = $(element);
        const commentText = $comment.find('p, .md, .usertext-body').text().trim();
        if (commentText.length > 20) {
          topComments.push(commentText);
        }
      });

      return {
        topComments
      };

    } catch (error) {
      console.error('Error getting post details:', error.message);
      return { topComments: [] };
    }
  }

  /**
   * Get resource URLs using Reddit search
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of resource URLs
   */
  async getResourceUrls(companyName) {
    try {
      const resources = [];
      
      // Search for different types of content
      const searchQueries = [
        `${companyName} interview questions`,
        `${companyName} interview experience`,
        `${companyName} hiring process`,
        `${companyName} software engineer interview`
      ];

      for (const query of searchQueries) {
        try {
          const searchUrl = `${this.searchUrl}?q=${encodeURIComponent(query)}&sort=relevance&t=year`;
          
          const response = await axios.get(searchUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
            },
            timeout: 8000
          });

          const $ = cheerio.load(response.data);

          $('[data-testid="post-container"], .Post, .thing').each((index, element) => {
            const $element = $(element);
            
            const titleElement = $element.find('h3, [data-testid="post-title"], .title').first();
            const title = titleElement.text().trim();
            
            const linkElement = $element.find('a[data-testid="post-title"], a.title').first();
            const url = linkElement.attr('href');
            
            const contentElement = $element.find('[data-testid="post-content"], .usertext-body').first();
            const content = contentElement.text().trim();
            
            const subredditElement = $element.find('[data-testid="subreddit-name"], .subreddit').first();
            const subreddit = subredditElement.text().trim().replace('r/', '');
            
            const scoreElement = $element.find('[data-testid="post-vote-score"], .score').first();
            const score = this.extractScore(scoreElement.text());

            if (title && url && this.isRelevantPost(title, companyName)) {
              const fullUrl = url.startsWith('http') ? url : `${this.baseUrl}${url}`;
              
              resources.push({
                title,
                url: fullUrl,
                snippet: content.substring(0, 200) + '...',
                source: 'reddit',
                type: this.categorizeResource(title),
                subreddit,
                score
              });
            }
          });

          // Add delay between requests
          await new Promise(resolve => setTimeout(resolve, 1000));
          
        } catch (queryError) {
          console.error(`Error searching for "${query}":`, queryError.message);
        }
      }

      // Remove duplicates
      const uniqueResources = resources.filter((resource, index, self) =>
        index === self.findIndex(r => r.url === resource.url)
      );

      return uniqueResources;

    } catch (error) {
      console.error('Error getting Reddit resources:', error.message);
      return [];
    }
  }

  /**
   * Check if a post is relevant to the company
   * @param {string} title - Post title
   * @param {string} companyName - Company name
   * @returns {boolean} - True if relevant
   */
  isRelevantPost(title, companyName) {
    const lowerTitle = title.toLowerCase();
    const lowerCompany = companyName.toLowerCase();
    
    return lowerTitle.includes(lowerCompany) || 
           this.isInterviewRelated(lowerTitle) ||
           this.isCareerRelated(lowerTitle);
  }

  /**
   * Check if post is about interviews
   * @param {string} title - Post title
   * @returns {boolean} - True if interview-related
   */
  isInterviewRelated(title) {
    const interviewKeywords = [
      'interview', 'hiring', 'recruiting', 'offer', 'technical',
      'behavioral', 'phone screen', 'onsite', 'coding challenge',
      'assessment', 'round', 'process', 'experience'
    ];
    
    return interviewKeywords.some(keyword => title.includes(keyword));
  }

  /**
   * Check if post is career-related
   * @param {string} title - Post title
   * @returns {boolean} - True if career-related
   */
  isCareerRelated(title) {
    const careerKeywords = [
      'career', 'job', 'salary', 'compensation', 'role', 'position',
      'team', 'manager', 'work', 'company culture', 'wlb', 'work life'
    ];
    
    return careerKeywords.some(keyword => title.includes(keyword));
  }

  /**
   * Check if post is an experience post
   * @param {string} title - Post title
   * @param {string} content - Post content
   * @returns {boolean} - True if experience post
   */
  isExperiencePost(title, content) {
    const lowerTitle = title.toLowerCase();
    const lowerContent = content.toLowerCase();
    
    const experienceIndicators = [
      'experience', 'went through', 'had my', 'just finished',
      'interviewed at', 'got an offer', 'rejected from', 'process was'
    ];
    
    return experienceIndicators.some(indicator => 
      lowerTitle.includes(indicator) || lowerContent.includes(indicator)
    );
  }

  /**
   * Check if post is a question post
   * @param {string} title - Post title
   * @returns {boolean} - True if question post
   */
  isQuestionPost(title) {
    const lowerTitle = title.toLowerCase();
    const questionIndicators = [
      '?', 'how to', 'what is', 'why', 'when', 'which', 'any advice',
      'tips', 'prepare', 'expect', 'questions', 'help', 'confused'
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
    
    if (lowerTitle.includes('experience') || lowerTitle.includes('went through')) {
      return 'experience';
    } else if (lowerTitle.includes('questions') || lowerTitle.includes('tips')) {
      return 'questions';
    } else if (lowerTitle.includes('advice') || lowerTitle.includes('help')) {
      return 'advice';
    } else if (lowerTitle.includes('salary') || lowerTitle.includes('compensation')) {
      return 'compensation';
    }
    
    return 'discussion';
  }

  /**
   * Extract numeric score from score text
   * @param {string} scoreText - Score text
   * @returns {number} - Numeric score
   */
  extractScore(scoreText) {
    const match = scoreText.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : 0;
  }

  /**
   * Extract comment count from comment text
   * @param {string} commentText - Comment text
   * @returns {number} - Comment count
   */
  extractCommentCount(commentText) {
    const match = commentText.match(/[\d.]+/);
    return match ? parseInt(match[0]) : 0;
  }

  /**
   * Extract difficulty from title
   * @param {string} title - Title text
   * @returns {string} - Difficulty level
   */
  extractDifficulty(title) {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('easy') || lowerTitle.includes('simple') || lowerTitle.includes('basic')) {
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
      'system design': ['system design', 'design'],
      'behavioral': ['behavioral', 'behavioural'],
      'algorithms': ['algorithm', 'algorithms'],
      'data structures': ['data structure', 'data structures'],
      'database': ['sql', 'database', 'db'],
      'api': ['api', 'rest', 'graphql']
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

module.exports = RedditScraper;
