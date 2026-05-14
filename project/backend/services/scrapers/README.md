# Web Scraper Service

A comprehensive web scraping system for collecting company interview questions and experiences from multiple sources.

## Overview

The scraper system is designed to collect interview data from various sources:
- **Glassdoor** - Interview experiences and questions (with Serper API fallback)
- **LeetCode** - Technical interview discussions and questions
- **GeeksforGeeks** - Interview experiences and preparation materials
- **Reddit** - Community discussions and experiences

## Architecture

```
ScraperService (Orchestrator)
├── GlassdoorScraper (Puppeteer + Serper API)
├── LeetCodeScraper (Cheerio + Axios)
├── GFGScraper (Cheerio + Axios)
└── RedditScraper (Cheerio + Axios)
```

### Components

1. **ScraperService** - Main orchestrator that coordinates all scrapers
2. **Individual Scrapers** - Source-specific scraping implementations
3. **BullMQ Worker** - Background job processing
4. **CompanyInterviewData Model** - Data storage and retrieval
5. **REST API** - HTTP endpoints for controlling scraping

## Installation

```bash
cd backend
npm install puppeteer cheerio axios
```

## Environment Variables

Add these to your `.env` file:

```env
# Serper API for Glassdoor fallback
SERPER_API_KEY=your_serper_api_key_here

# Redis configuration (already configured)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# MongoDB configuration (already configured)
MONGODB_URI=your_mongodb_uri
```

## Usage

### 1. Direct Scraping

```javascript
const ScraperService = require('./services/scrapers/ScraperService');

const scraperService = new ScraperService();
const result = await scraperService.scrapeCompany('Google');

console.log(result);
// {
//   company: 'Google',
//   sources: { glassdoor: {...}, leetcode: {...}, gfg: {...}, reddit: {...} },
//   totalQuestions: 45,
//   totalExperiences: 23,
//   errors: []
// }
```

### 2. API Endpoints

#### Start Scraping a Company
```http
POST /api/scraper/company/Google
Content-Type: application/json

{
  "priority": 5,
  "force": false
}
```

#### Get Scraping Status
```http
GET /api/scraper/company/Google/status
```

#### Get Company Questions
```http
GET /api/scraper/company/Google/questions?type=technical&difficulty=medium&page=1&limit=20
```

#### Get Company Experiences
```http
GET /api/scraper/company/Google/experiences?page=1&limit=10
```

#### Get Company Resources
```http
GET /api/scraper/company/Google/resources?source=glassdoor&page=1&limit=20
```

#### Search Companies
```http
GET /api/scraper/search?q=Google
```

#### Get Queue Status
```http
GET /api/scraper/queue/status
```

#### Aggregate User Companies
```http
POST /api/scraper/aggregate-user-companies
```

### 3. Background Processing

The system uses BullMQ for background job processing:

```javascript
// Jobs are automatically queued when you call the API
// Workers process jobs with these settings:
// - Concurrency: 2 jobs at a time
// - Rate limit: 10 jobs per minute
// - Retry: 3 attempts with exponential backoff
```

## Data Structure

### CompanyInterviewData Model

```javascript
{
  company: "Google",
  interviewData: [
    {
      source: "glassdoor",
      title: "Software Engineer Interview",
      text: "Full interview experience...",
      url: "https://glassdoor.com/...",
      extractedQuestions: ["What is your biggest challenge?"],
      scrapedAt: "2024-01-15T10:30:00Z"
    }
  ],
  questions: [
    {
      source: "leetcode",
      text: "Design a URL shortener",
      type: "system-design",
      difficulty: "hard",
      tags: ["system-design", "database"],
      scrapedAt: "2024-01-15T10:30:00Z"
    }
  ],
  resources: [
    {
      source: "reddit",
      title: "Google Interview Experience 2024",
      url: "https://reddit.com/r/...",
      snippet: "My experience interviewing at Google...",
      scrapedAt: "2024-01-15T10:30:00Z"
    }
  ],
  totalQuestions: 45,
  totalExperiences: 23,
  totalResources: 67,
  scrapingStatus: "completed",
  lastScraped: "2024-01-15T10:30:00Z",
  sources: {
    glassdoor: { questions: 12, experiences: 8, resources: 15 },
    leetcode: { questions: 18, experiences: 5, resources: 20 },
    gfg: { questions: 10, experiences: 7, resources: 18 },
    reddit: { questions: 5, experiences: 3, resources: 14 }
  }
}
```

## Testing

Run the test script to verify functionality:

```bash
cd backend
node test-scraper.js
```

This will:
1. Test scraping Google from all sources
2. Show results summary
3. Display sample questions and resources
4. Test fallback mechanism if needed

## Features

### Smart Fallback System

- **Primary**: Direct scraping with Puppeteer/Cheerio
- **Fallback**: Serper API for resource URLs when direct scraping fails
- **Graceful Degradation**: Always returns some data, even if partial

### Rate Limiting & Anti-Bot Protection

- Random delays between requests
- Rotating user agents
- Request headers mimicking real browsers
- Respect robots.txt and rate limits

### Data Processing

- Automatic question categorization (technical, behavioral, system-design, case-study)
- Difficulty estimation (easy, medium, hard)
- Tag extraction for better searchability
- Duplicate detection and removal

### Error Handling

- Retry logic with exponential backoff
- Source-specific error handling
- Graceful fallbacks
- Comprehensive error logging

## Configuration

### Scraper Options

```javascript
const options = {
  force: false,           // Force re-scraping even if recent
  batchSize: 3,          // Number of companies to process in parallel
  timeout: 30000,        // Request timeout in milliseconds
  delay: 2000,           // Delay between requests
  maxRetries: 3          // Maximum retry attempts
};
```

### Source-Specific Settings

Each scraper can be configured individually:

```javascript
// GlassdoorScraper
const glassdoorOptions = {
  useSerperFallback: true,
  maxPages: 5,
  includeExperiences: true,
  includeQuestions: true
};

// LeetCodeScraper
const leetcodeOptions = {
  maxDiscussions: 20,
  includeComments: true,
  sortBy: 'relevance'
};
```

## Monitoring

### Queue Status

Monitor the scraping queue:

```bash
curl http://localhost:4000/api/scraper/queue/status
```

### Health Checks

```bash
curl http://localhost:4000/health
```

## Best Practices

1. **Rate Limiting**: Don't scrape too frequently
2. **User Agents**: Rotate user agents to avoid detection
3. **Error Handling**: Always handle failures gracefully
4. **Data Validation**: Validate scraped data before storage
5. **Monitoring**: Monitor queue health and error rates

## Troubleshooting

### Common Issues

1. **Puppeteer Timeout**
   - Increase timeout in options
   - Check network connectivity
   - Verify target site is accessible

2. **Serper API Errors**
   - Check API key is valid
   - Verify API quota isn't exceeded
   - Check request format

3. **Redis Connection Issues**
   - Verify Redis is running
   - Check connection settings
   - Ensure proper authentication

4. **MongoDB Connection Issues**
   - Check database connection string
   - Verify network connectivity
   - Ensure proper permissions

### Debug Mode

Enable debug logging:

```bash
DEBUG=scraper:* node backend/src/index.js
```

## Future Enhancements

1. **Additional Sources**: Add more interview platforms
2. **ML Enhancement**: Use ML for better question categorization
3. **Real-time Updates**: WebSocket for live scraping updates
4. **Distributed Scraping**: Multiple workers for better performance
5. **API Rate Limiting**: Intelligent rate limiting per source
6. **Content Analysis**: NLP for better question understanding

## Contributing

1. Add new scrapers to the `scrapers` directory
2. Follow the existing interface pattern
3. Add proper error handling and fallbacks
4. Update tests and documentation
5. Ensure proper rate limiting

## License

This scraper system is for educational and research purposes. Always respect:
- Website terms of service
- Robots.txt files
- Rate limiting guidelines
- Privacy and data protection laws
