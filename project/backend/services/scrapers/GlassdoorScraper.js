require('dotenv').config();
const puppeteer = require('puppeteer');
const axios = require('axios');

class GlassdoorScraper {
  constructor() {
    this.baseUrl = 'https://www.glassdoor.co.in';
    this.serperApiKey = process.env.SERPER_API_KEY;
  }

  /**
   * Scrape Glassdoor for company interview data
   * @param {string} companyName - Name of the company
   * @param {Object} options - Scraping options
   * @returns {Promise<Object>} - Scraped data
   */
  async scrape(companyName, options = {}) {
    try {
      // Try direct scraping first
      const scrapedData = await this.scrapeDirect(companyName, options);
      
      // If direct scraping fails or returns minimal data, use Serper API
      if (!scrapedData || scrapedData.questions.length === 0) {
        console.log('Direct scraping failed, falling back to Serper API...');
        const serperData = await this.scrapeWithSerper(companyName);
        return {
          ...scrapedData,
          resources: serperData.resources,
          fallback: true
        };
      }

      return scrapedData;
    } catch (error) {
      console.error('Glassdoor scraping failed, using Serper API fallback:', error.message);
      return await this.scrapeWithSerper(companyName);
    }
  }

  /**
   * Direct scraping using Puppeteer
   * @param {string} companyName - Company name
   * @param {Object} options - Options
   * @returns {Promise<Object>} - Scraped data
   */
  async scrapeDirect(companyName, options = {}) {
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu'
        ]
      });

      const page = await browser.newPage();
      
      // Set user agent and headers
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
      await page.setExtraHTTPHeaders({
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
      });

      // Search for interview questions
      const searchUrl = `${this.baseUrl}/Interview/${encodeURIComponent(companyName)}-Interview-Questions-EI_IE${await this.getCompanyId(companyName)}.htm`;
      
      await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });

      // Wait for content to load
      await page.waitForSelector('.interview-details, .interview-question, .gd-ui', { timeout: 10000 }).catch(() => {});

      // Extract interview data
      const interviewData = await page.evaluate(() => {
        const questions = [];
        const experiences = [];

        // Extract questions
        const questionElements = document.querySelectorAll('.interview-question, .question-text, .gd-ui');
        questionElements.forEach(element => {
          const questionText = element.textContent?.trim();
          if (questionText && questionText.length > 20 && questionText.includes('?')) {
            questions.push({
              text: questionText,
              source: 'glassdoor',
              type: this.categorizeQuestion(questionText),
              difficulty: this.estimateDifficulty(questionText)
            });
          }
        });

        // Extract interview experiences
        const experienceElements = document.querySelectorAll('.interview-details, .interview-experience, .gd-review');
        experienceElements.forEach(element => {
          const experienceText = element.textContent?.trim();
          if (experienceText && experienceText.length > 100) {
            experiences.push({
              text: experienceText,
              source: 'glassdoor',
              extractedQuestions: this.extractQuestionsFromText(experienceText)
            });
          }
        });

        return { questions, experiences };
      });

      await browser.close();
      return interviewData;

    } catch (error) {
      if (browser) await browser.close();
      throw error;
    }
  }

  /**
   * Use Serper API to find Glassdoor resources
   * @param {string} companyName - Company name
   * @returns {Promise<Object>} - Resource data
   */
  async scrapeWithSerper(companyName) {
    try {
      const query = `site:glassdoor.co.in interview questions ${companyName}`;
      
      const response = await axios.post('https://google.serper.dev/search', {
        q: query,
        gl: "in",
        num: 10
      }, {
        headers: {
          'X-API-KEY': this.serperApiKey,
          'Content-Type': 'application/json'
        }
      });

      const resources = this.extractResourcesFromSerper(response.data);
      
      return {
        questions: [],
        experiences: [],
        resources,
        source: 'serper-api'
      };

    } catch (error) {
      console.error('Serper API error:', error.message);
      throw new Error(`Failed to fetch Glassdoor resources via Serper: ${error.message}`);
    }
  }

  /**
   * Get resource URLs using Serper API
   * @param {string} companyName - Company name
   * @returns {Promise<Array>} - Array of resource URLs
   */
  async getResourceUrls(companyName) {
    try {
      const query = `interview questions asked by ${companyName}`;
      
      const response = await axios.post('https://google.serper.dev/search', {
        q: query,
        gl: "in",
        num: 15
      }, {
        headers: {
          'X-API-KEY': this.serperApiKey,
          'Content-Type': 'application/json'
        }
      });

      return this.extractResourcesFromSerper(response.data);

    } catch (error) {
      console.error('Error getting Glassdoor resources:', error.message);
      return [];
    }
  }

  /**
   * Extract resources from Serper API response
   * @param {Object} data - Serper API response
   * @returns {Array} - Array of resources
   */
  extractResourcesFromSerper(data) {
    const resources = [];

    // Extract from organic results
    if (data.organic && Array.isArray(data.organic)) {
      data.organic.forEach(item => {
        if (item.title && item.link) {
          resources.push({
            title: item.title,
            url: item.link,
            snippet: item.snippet || '',
            date: item.date || null,
            position: item.position || 0
          });
        }
      });
    }

    // Extract from sitelinks
    if (data.sitelinks && Array.isArray(data.sitelinks)) {
      data.sitelinks.forEach(link => {
        if (link.title && link.link) {
          resources.push({
            title: link.title,
            url: link.link,
            snippet: '',
            date: null,
            position: 0
          });
        }
      });
    }

    // Extract from people also ask
    if (data.peoplealsoask && Array.isArray(data.peoplealsoask)) {
      data.peoplealsoask.forEach(item => {
        if (item.title && item.link) {
          resources.push({
            title: item.title,
            url: item.link,
            snippet: item.snippet || '',
            date: null,
            position: 0,
            type: 'people_also_ask'
          });
        }
      });
    }

    return resources;
  }

  /**
   * Get company ID for Glassdoor URL (simplified version)
   * @param {string} companyName - Company name
   * @returns {Promise<string>} - Company ID
   */
  async getCompanyId(companyName) {
    // This is a simplified version - in reality, you'd need to search for the company
    // or maintain a mapping of company names to IDs
    const commonCompanies = {
      'google': '9079',
      'microsoft': '1651',
      'amazon': '6036',
      'apple': '1138',
      'facebook': '40772',
      'meta': '40772',
      'netflix': '3015',
      'uber': '724991',
      'linkedin': '34843',
      'salesforce': '23629'
    };

    const normalizedName = companyName.toLowerCase().replace(/\s+/g, '');
    return commonCompanies[normalizedName] || '0';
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
   * Estimate difficulty of a question
   * @param {string} question - Question text
   * @returns {string} - Difficulty level
   */
  estimateDifficulty(question) {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('complex') || lowerQuestion.includes('design') || lowerQuestion.includes('architecture')) {
      return 'hard';
    } else if (lowerQuestion.includes('basic') || lowerQuestion.includes('simple') || lowerQuestion.includes('what is')) {
      return 'easy';
    }
    
    return 'medium';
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

module.exports = GlassdoorScraper;
