# 🎯 InterviewMate - Complete Presentation Guide

> **Simple Explanations for Your Presentation Today**

---

## **TABLE OF CONTENTS**
1. [What is InterviewMate?](#what-is-interviewmate)
2. [Complete Workflow - How Everything Works](#complete-workflow)
3. [How Interview Questions are Generated](#how-interview-questions-generated)
4. [Where Questions are Stored](#where-questions-stored)
5. [How Questions are Spoken (TTS)](#how-questions-spoken)
6. [All APIs & Their Uses](#all-apis--their-uses)
7. [Database - What's Stored & How](#database-storage)
8. [Why Different from Normal LLM Models](#why-different-from-llm)
9. [Why Use Redis](#why-use-redis)
10. [Can You Feed Custom Questions](#custom-questions)
11. [Web Scraping Explained](#web-scraping-explained)
12. [Technology Stack - Why Each Technology](#technology-stack)
13. [Main Files and Folders Structure](#main-files-and-folders)
14. [Added Features in Latest Version](#added-features)
15. [AI Models Used](#ai-models-used)

---

## **WHAT IS INTERVIEWMATE?**

**Simple Answer:**
InterviewMate is an **AI-powered interview practice platform** - like having a personal interview coach available 24/7.

**What it does:**
- Conducts AI-powered mock interviews (the AI asks questions)
- Analyzes your resume and gives improvement suggestions
- Finds company-specific interview questions (scraped from Glassdoor, LeetCode, Reddit, etc.)
- Gives you real-time feedback on your interview performance
- Tracks your progress over time with analytics
- Resume builder for creating professional resumes
- Blog with interview tips and career advice
- FAQ section for common questions
- Recruiter dashboard for managing interviews
- Institution dashboard for bulk student management

**Who uses it:**
- Students preparing for job interviews
- Job seekers wanting to practice
- Recruiters looking for candidates
- Companies/institutions managing interviews

---

## **COMPLETE WORKFLOW - How Everything Works**

### **Let's follow a student through the entire journey:**

#### **STEP 1: User Registration**
```
Student opens the app
  ↓
Fills signup form (email, password, full name, role)
  ↓
Enters CAPTCHA to prove they're human (Cloudflare Turnstile)
  ↓
Backend validates CAPTCHA ✓
  ↓
Backend hashes password with bcryptjs (security)
  ↓
User info saved to MongoDB database
  ↓
JWT token created (like a digital ID card for the app)
  ↓

Student logged in → Redirected to dashboard
```

---

#### **STEP 2: Student Searches for Interview Questions**

```
Student goes to /ai-interviews page
  ↓
Types "Software Engineer at Google"
  ↓
Frontend sends search to backend
  ↓
Backend checks Redis cache first (fast lookup)
  ↓
If NOT in cache:
   - Use Serper API to search Google
   - Get results like job postings, Glassdoor links
   - Store in Redis for next time (faster!)
  ↓
Results returned to student
```

---

#### **STEP 3: Student Starts Mock Interview**

```
Student clicks "Start Interview" for "Software Engineer" role
  ↓
Frontend sends request: role="Software Engineer", level="Mid-level"
  ↓
Backend calls OpenAI GPT-4 or Google Gemini AI
  ↓
AI generates interview questions (usually 3-5 questions)
  ↓
Questions saved to MongoDB (Question model)
  ↓
Frontend displays first question: "Tell me about yourself"
  ↓
Student answers using:
   - Text (typing)
   - Voice (speaking - gets transcribed automatically)
   - Vapi.ai handles real-time speech conversion
```

---

#### **STEP 4: Scoring & Analysis**

```
Student finishes all interview questions
  ↓
Audio/text answers sent to backend
  ↓
Backend calls AI again to score answers:
   - Communication score (0-100)
   - Technical accuracy (0-100)
   - Confidence level
   - Key points identified
   - Areas to improve
  ↓
Scores + detailed feedback generated
  ↓
Results saved to MongoDB (InterviewResult model)
```

---

#### **STEP 5: View Results & Analytics**

```
Student sees interview results:
   - Overall score
   - Question-by-question breakdown
   - Strengths and weaknesses
   - Recommendations
  ↓
Navigates to /analytics page
  ↓
Backend calculates career readiness score (average of all past interviews)
  ↓
Shows progress graphs:
   - Communication improvement over time
   - Technical score trend
   - Skill strengths
  ↓
Can see all past interview results
```

---

#### **STEP 6: Resume Analysis (Optional)**

```
Student uploads resume as PDF/Word doc
  ↓
Frontend sends to backend /api/analyze-resume
  ↓
Backend converts PDF/Word to text
  ↓
Sends to Google Gemini AI for analysis:
   - ATS compatibility (Will resume pass through filtering?)
   - Grammar and formatting issues
   - Missing important sections
  ↓
Returns detailed feedback with suggestions
  ↓
For "Detailed Analysis": student also provides job description
  ↓
AI compares resume to job description
  ↓
Shows skill gaps and what to add
```

---

#### **STEP 7: Resume Builder (New Feature)**

```
Student goes to /resume-builder page
  ↓
Fills in personal details, education, experience, skills
  ↓
AI suggests improvements and formatting
  ↓
Generates professional PDF resume
  ↓
Can download or save to profile
```

---

## **HOW INTERVIEW QUESTIONS ARE GENERATED**

### **The Question Generation Process:**

#### **Method 1: AI-Generated Questions (For Mock Interviews)**

```
Flow:
Frontend → Backend → OpenAI/Gemini AI → Backend → Frontend

Detailed steps:

1️⃣ Student clicks "Start Interview"
   Input: Role = "Software Engineer", Level = "Mid-level"

2️⃣ Backend creates a PROMPT for the AI:
   "Generate 5 interview questions for a Mid-level Software Engineer
    Position. Include questions about:
    - System design
    - Problem-solving
    - Communication skills
    - Experience
    Return as JSON with questions, difficulty level, and expected answer points."

3️⃣ Backend sends prompt to OpenAI GPT-4 or Google Gemini
   - OpenAI: Uses GPT-4 for high-quality responses
   - Gemini: Uses Gemini 1.5 Pro for cost-effective analysis

4️⃣ AI generates questions in JSON format:
   {
     "questions": [
       {
         "id": 1,
         "question": "Tell me about your largest project",
         "difficulty": "medium",
         "expected_points": ["Team size", "Technologies", "Your role", "Challenges", "Results"]
       },
       {...}
     ]
   }

5️⃣ Backend stores these questions in MongoDB
   - Question model saves them
   - Also caches in Redis for 24 hours

6️⃣ Frontend displays questions one by one to student
```

#### **Method 2: Real Interview Questions (From Web Scraping)**

```
Flow:
Student searches "Google" → Scraper checks DB → If missing, starts scraping
    ↓
    BullMQ adds job to queue
    ↓
    scraperWorker processes the job
    ↓
    Multiple scrapers run in parallel:
      - GlassdoorScraper
      - LeetCodeScraper
      - RedditScraper
      - GFGScraper
    ↓
    Scraped questions merged and saved
    ↓
    Frontend displays real questions people have been asked
```

---

## **HOW QUESTION LIMITS WORK**

- Controlled in `project/backend/controllers/aiController.js`.
- The backend reads `body.questionCount` and checks it.
- Current code:

```js
const requestedCount = Number(body.questionCount);
const targetQuestionCount = Number.isFinite(requestedCount)
  ? Math.min(15, Math.max(5, Math.floor(requestedCount)))
  : 15;
```

- That means the upper limit is currently `15` questions.
- To increase it, change the `15` value inside `Math.min(...)` or remove the upper limit.

---

## **WHERE QUESTIONS ARE STORED**

### **Storage Layers (Multiple Levels):**

---

## **WHAT IS INTERVIEWMATE?**

**Simple Answer:**
InterviewMate is an **AI-powered interview practice platform** - like having a personal interview coach available 24/7.

**What it does:**
- Conducts AI-powered mock interviews (the AI asks questions)
- Analyzes your resume and gives improvement suggestions
- Finds company-specific interview questions (scraped from Glassdoor, LeetCode, Reddit, etc.)
- Gives you real-time feedback on your interview performance
- Tracks your progress over time with analytics

**Who uses it:**
- Students preparing for job interviews
- Job seekers wanting to practice
- Recruiters looking for candidates
- Companies/institutions managing interviews

---

## **COMPLETE WORKFLOW - How Everything Works**

### **Let's follow a student through the entire journey:**

#### **STEP 1: User Registration**
```
Student opens the app
  ↓
Fills signup form (email, password, full name, role)
  ↓
Enters CAPTCHA to prove they're human (Cloudflare Turnstile)
  ↓
Backend validates CAPTCHA ✓
  ↓
Backend hashes password with bcryptjs (security)
  ↓
User info saved to MongoDB database
  ↓
JWT token created (like a digital ID card for the app)
  ↓
  
Student logged in → Redirected to dashboard
```

---

#### **STEP 2: Student Searches for Interview Questions**

```
Student goes to /ai-interviews page
  ↓
Types "Software Engineer at Google"
  ↓
Frontend sends search to backend
  ↓
Backend checks Redis cache first (fast lookup)
  ↓
If NOT in cache:
   - Use Serper API to search Google
   - Get results like job postings, Glassdoor links
   - Store in Redis for next time (faster!)
  ↓
Results returned to student
```

---

#### **STEP 3: Student Starts Mock Interview**

```
Student clicks "Start Interview" for "Software Engineer" role
  ↓
Frontend sends request: role="Software Engineer", level="Mid-level"
  ↓
Backend calls OpenAI or Google Gemini AI
  ↓
AI generates interview questions (usually 3-5 questions)
  ↓
Questions saved to MongoDB (Question model)
  ↓
Frontend displays first question: "Tell me about yourself"
  ↓
Student answers using:
   - Text (typing)
   - Voice (speaking - gets transcribed automatically)
   - Vapi.ai handles real-time speech conversion
```

---

#### **STEP 4: Scoring & Analysis**

```
Student finishes all interview questions
  ↓
Audio/text answers sent to backend
  ↓
Backend calls AI again to score answers:
   - Communication score (0-100)
   - Technical accuracy (0-100)
   - Confidence level
   - Key points identified
   - Areas to improve
  ↓
Scores + detailed feedback generated
  ↓
Results saved to MongoDB (InterviewResult model)
```

---

#### **STEP 5: View Results & Analytics**

```
Student sees interview results:
   - Overall score
   - Question-by-question breakdown
   - Strengths and weaknesses
   - Recommendations
  ↓
Navigates to /analytics page
  ↓
Backend calculates career readiness score (average of all past interviews)
  ↓
Shows progress graphs:
   - Communication improvement over time
   - Technical score trend
   - Skill strengths
  ↓
Can see all past interview results
```

---

#### **STEP 6: Resume Analysis (Optional)**

```
Student uploads resume as PDF/Word doc
  ↓
Frontend sends to backend /api/analyze-resume
  ↓
Backend converts PDF/Word to text
  ↓
Sends to Google Gemini AI for analysis:
   - ATS compatibility (Will resume pass through filtering?)
   - Grammar and formatting issues
   - Missing important sections
  ↓
Returns detailed feedback with suggestions
  ↓
For "Detailed Analysis": student also provides job description
  ↓
AI compares resume to job description
  ↓
Shows skill gaps and what to add
```

---

## **HOW INTERVIEW QUESTIONS ARE GENERATED**

### **The Question Generation Process:**

#### **Method 1: AI-Generated Questions (For Mock Interviews)**

```
Flow:
Frontend → Backend → OpenAI/Gemini AI → Backend → Frontend

Detailed steps:

1️⃣ Student clicks "Start Interview"
   Input: Role = "Software Engineer", Level = "Mid-level"

2️⃣ Backend creates a PROMPT for the AI:
   "Generate 5 interview questions for a Mid-level Software Engineer
    Position. Include questions about:
    - System design
    - Problem-solving
    - Communication skills
    - Experience
    Return as JSON with questions, difficulty level, and expected answer points."

3️⃣ Backend sends prompt to OpenAI API or Google Gemini
   - OpenAI: Uses GPT-3.5 or GPT-4
   - Gemini: Uses Google's Gemini model

4️⃣ AI generates questions in JSON format:
   {
     "questions": [
       {
         "id": 1,
         "question": "Tell me about your largest project",
         "difficulty": "medium",
         "expected_points": ["Team size", "Technologies", "Your role", "Challenges", "Results"]
       },
       {...}
     ]
   }

5️⃣ Backend stores these questions in MongoDB
   - Question model saves them
   - Also caches in Redis for 24 hours

6️⃣ Frontend displays questions one by one to student
```

#### **Method 2: Real Interview Questions (From Web Scraping)**

```
Flow:
Student searches "Google" → Scraper checks DB → If missing, starts scraping
    ↓
    BullMQ adds job to queue
    ↓
    scraperWorker processes the job
    ↓
    Multiple scrapers run in parallel:
      - GlassdoorScraper
      - LeetCodeScraper
      - RedditScraper
      - GFGScraper
    ↓
    Scraped questions merged and saved
    ↓
    Frontend displays real questions people have been asked
```

---

## **HOW QUESTION LIMITS WORK**

- Controlled in `project/backend/controllers/aiController.js`.
- The backend reads `body.questionCount` and checks it.
- Current code:

```js
const requestedCount = Number(body.questionCount);
const targetQuestionCount = Number.isFinite(requestedCount)
  ? Math.min(15, Math.max(5, Math.floor(requestedCount)))
  : 15;
```

- That means the upper limit is currently `15` questions.
- To increase it, change the `15` value inside `Math.min(...)` or remove the upper limit.

---

## **WHERE QUESTIONS ARE STORED**

### **Storage Layers (Multiple Levels):**

#### **Level 1: In-Memory Cache (Redis) - FASTEST**
```
What: Interview questions cached in RAM
Where: Redis server (in-memory database)
How long: 24 hours (1 day)
Why: Super fast access (milliseconds)

Example:
Redis key: "interview_questions_software-engineer_mid"
Value: { questions: [...], createdAt: timestamp }
```

#### **Level 2: Database (MongoDB) - PERMANENT**
```
What: All questions permanently stored
Where: MongoDB database
Collections:
  - Question: Generic questions by role and level
  - CompanyInterviewData: Company-specific scraped questions
  - InterviewResult: Student's past interview answers and scores

Example (Question collection):
{
  _id: ObjectId,
  role: "Software Engineer",
  level: "Mid",
  type: "behavioral",
  category: "system-design",
  question: "Design a URL shortener",
  suggested_points: ["Database choice", "API design", "Scalability"],
  difficulty: "hard",
  createdAt: timestamp,
  source: "ai-generated" OR "scraped"
}

Example (CompanyInterviewData collection):
{
  _id: ObjectId,
  company: "Google",
  interviewData: [
    {
      source: "glassdoor",
      title: "SDE II Interview Experience",
      content: "Asked about sorting algorithms..."
    }
  ],
  questions: [
    { question: "...", difficulty: "..." }
  ],
  lastScraped: timestamp
}
```

#### **Level 3: File Storage (AWS S3) - FOR MEDIA**
```
What: Audio recordings, transcripts, resumes
Where: AWS S3 buckets
Examples:
  - s3://interviewmate/resumes/user123/resume.pdf
  - s3://interviewmate/interviews/session123/recording.mp3
  - s3://interviewmate/interviews/session123/transcript.txt
```

### **Flow: Where Data Goes**
```
AI Generates Questions
  ↓ (1st copy)
Saved to MongoDB (permanent)
  ↓ (2nd copy)
Cached in Redis (fast access)
  ↓
When student answers:
Audio/Text → Sent to backend
  ↓
Transcript saved to S3 (long-term storage)
  ↓
Results saved to MongoDB (for analytics)
```

---

## **HOW QUESTIONS ARE SPOKEN (TTS)**

### **Text-to-Speech Pipeline:**

#### **What is TTS?**
TTS (Text-to-Speech) = Converting written text into natural-sounding human voice

#### **How InterviewMate Does It:**

```
STEP 1: Question Text
"Tell me about your last project"

    ↓

STEP 2: Choose TTS Provider
Option A: Browser Web Speech API
  - Built into browser
  - Free
  - Lower quality
  - No internet needed

Option B: Vapi.ai
  - Premium voice service
  - Real-time voice conversations
  - More natural
  - Requires API key

Option C: ElevenLabs
  - Most natural-sounding voices
  - Supports 30+ languages
  - Higher quality
  - Requires API key

    ↓

STEP 3: Convert Text → Audio
Frontend sends text to TTS service
Service generates audio file
Audio played through speaker

    ↓

STEP 4: User Hears Question
"Tell me about your last project"
(in natural human voice)

    ↓

STEP 5: User Answers
Student speaks answer
Speech Recognition converts voice to text

    ↓

STEP 6: Backend Processes
Text sent to AI for evaluation
```

### **Speech Recognition Pipeline:**

```
STEP 1: User Clicks "Record"
Microphone permission requested

    ↓

STEP 2: User Speaks Answer
"I worked on a React-based dashboard..."

    ↓

STEP 3: Convert Voice → Text
Web Speech API (built into browser)
OR
Vapi.ai transcription

    ↓

STEP 4: Text Sent to Backend
"/api/ttsinterview/upload-audio"

    ↓

STEP 5: Backend Processes
Evaluates grammar, content, clarity
Scores the answer
Generates feedback

    ↓

STEP 6: Results Shown
Score: 8/10
Feedback: "Good structure, but could add more technical details"
```

---

## **ALL APIs & THEIR USES**

### **Authentication APIs**

| Endpoint | Method | Purpose | Input | Output |
|----------|--------|---------|-------|--------|
| `/user/register` | POST | User signup | email, password, fullName, role, college | JWT token, user info |
| `/user/login` | POST | User signin | email, password, CAPTCHA token | JWT token, user info |
| `/user/logout` | POST | User logout | JWT token | Success message |
| `/get/category` | GET | Get user role categories | - | List of roles (student, recruiter, etc.) |

**Example:**
```
POST /user/register
Body: {
  email: "student@gmail.com",
  password: "secret123",
  fullName: "John Doe",
  role: "student",
  college: "IIT Delhi",
  captchaToken: "..." (from Cloudflare)
}

Response: {
  token: "eyJhbGciOiJIUzI1NiIs...",
  user: { _id: "...", email: "...", role: "student" }
}
```

---

### **Interview/Question Generation APIs**

| Endpoint | Method | Purpose | Input | Output |
|----------|--------|---------|-------|--------|
| `/api/ai-interview/` | POST | Generate AI interview questions | role, level, type | Array of questions |
| `/api/ttsinterview/upload-audio` | POST | Upload interview answer (audio) | audio file, sessionId | Transcript of audio |
| `/api/ttsinterview/score-answers` | POST | Score answers and generate feedback | answers, questions | Scores, feedback, metrics |
| `/api/vapi-interview/chat` | POST | Real-time voice interview | audio stream | Response audio + transcript |

**Example:**
```
POST /api/ai-interview/
Body: {
  role: "Frontend Developer",
  level: "mid-level",
  type: "behavioral"
}

Response: {
  sessionId: "session_123abc",
  questions: [
    {
      id: 1,
      question: "Tell me about yourself",
      tips: "Keep it to 2-3 minutes..."
    },
    {
      id: 2,
      question: "Describe your most challenging project",
      tips: "Focus on problems and solutions..."
    }
  ]
}
```

---

### **Resume Analysis APIs**

| Endpoint | Method | Purpose | Input | Output |
|----------|--------|---------|-------|--------|
| `/api/analyze-resume` | POST | Basic resume analysis | Resume file | ATS score, feedback |
| `/api/analyze-resume-detailed` | POST | Job-matched resume analysis | Resume + job description | Detailed gaps, suggestions |
| `/api/profile/upload-resume` | POST | Upload resume to S3 | Resume file | S3 URL, storage info |

**Example:**
```
POST /api/analyze-resume
Body: FormData { file: <pdf_file> }

Response: {
  atsScore: 78,
  issues: [
    "Missing contact information",
    "Too many pages (3 pages)"
  ],
  suggestions: [
    "Add LinkedIn URL",
    "Reduce content to 1-2 pages"
  ],
  strengths: [
    "Clear section headers",
    "Good use of bullets"
  ]
}
```

---

### **Analytics APIs**

| Endpoint | Method | Purpose | Input | Output |
|----------|--------|---------|-------|--------|
| `/api/analytics/career` | GET | Get career readiness analytics | userId | Career score, trends, metrics |
| `/api/analytics/history` | GET | Get past interview history | userId, filters | List of past interviews |
| `/api/analytics/skill-progress` | GET | Track skill improvement | userId, skillName | Progress data for chart |
| `/api/analytics/interview-result` | POST | Save interview result | scores, answers, feedback | Result saved confirmation |

**Example:**
```
GET /api/analytics/career
Response: {
  careerReadinessScore: 72,
  communicationScore: 75,
  technicalScore: 68,
  averageInterviewScore: 72,
  interviewsCompleted: 5,
  strengths: ["Problem-solving", "Communication"],
  weaknesses: ["System design", "Coding speed"],
  trend: "improving" (or "declining")
}
```

---

### **Search APIs**

| Endpoint | Method | Purpose | Input | Output |
|----------|--------|---------|-------|--------|
| `/api/search/company-questions` | POST | Search company-specific questions | company name, role | Questions + resources |
| `/api/search/companies` | GET | Search companies | search query | List of companies |

**Example:**
```
POST /api/search/company-questions
Body: {
  company: "Google",
  role: "Software Engineer"
}

Response: {
  company: "Google",
  questions: [
    "How would you design YouTube?",
    "Explain the difference between....",
    "What's your approach to....."
  ],
  resources: [
    { title: "...", link: "...", source: "glassdoor" }
  ],
  lastUpdated: "2024-01-15"
}
```

---

### **Web Scraper APIs**

| Endpoint | Method | Purpose | Input | Output |
|----------|--------|---------|-------|--------|
| `/api/scraper/company/:name` | POST | Start scraping a company | company name | Job ID for tracking |
| `/api/scraper/company/:name` | GET | Get scraping status | company name | Status, progress, data |

**Example:**
```
POST /api/scraper/company/Apple
Response: {
  jobId: "job_123",
  status: "queued",
  message: "Scraping job started. Will be processed shortly."
}

Then poll:
GET /api/scraper/company/Apple
Response: {
  jobId: "job_123",
  status: "completed",
  data: {
    questions: [...],
    experiences: [...],
    lastScraped: "2024-01-15"
  }
}
```

---

### **Student Profile APIs**

| Endpoint | Method | Purpose | Input | Output |
|----------|--------|---------|-------|--------|
| `/api/student-profile/me` | GET | Get student profile | JWT token | Full profile data |
| `/api/student-profile/me` | PATCH | Update student profile | skills, preferences, workExperienceYears | Updated profile |
| `/api/student-profile/upload-resume` | POST | Upload resume | Resume file | S3 URL |

---

## **DATABASE - WHAT'S STORED & HOW**

### **MongoDB Collections (What Gets Saved)**

#### **1. auth (User Login Credentials)**
```javascript
{
  _id: ObjectId,
  username: "john_doe",
  email: "john@example.com",
  password: "$2b$10$..." (hashed with bcryptjs),
  fullName: "John Doe",
  role: "student" OR "recruiter" OR "institution" OR "admin",
  phone: "+91-9876543210",
  college: "IIT Delhi",
  createdAt: timestamp,
  updatedAt: timestamp
}
```
**Why separate from profile:** Fast login check without loading all data

---

#### **2. studentProfile (Extended Student Info)**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (reference to auth),
  skills: ["JavaScript", "React", "Node.js"],
  preferences: ["Frontend", "Startups", "Remote"],
  workExperienceYears: 3,
  resumeKey: "s3://bucket/resume.pdf",
  resumeUrl: "https://s3.amazonaws.com/...",
  targetRole: "Senior Frontend Developer",
  targetCompanies: ["Google", "Meta", "Netflix"],
  createdAt: timestamp,
  updatedAt: timestamp
}
```
**Why separate:** Allows students to keep core auth minimal, store optional profile details

---

#### **3. InterviewResult (Past Interview Records)**
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  sessionId: "session_123",
  role: "Software Engineer",
  level: "mid-level",
  questions: [
    {
      id: 1,
      question: "Tell me about yourself",
      userAnswer: "I'm a developer with 3 years experience...",
      answerAudio: "s3://bucket/audio_1.mp3",
      score: 8,
      feedback: "Good structure and clarity"
    },
    {...}
  ],
  scores: {
    overall: 78,
    communication: 80,
    technical: 75,
    confidence: 77
  },
  feedback: "Strong performance with room for improvement in technical depth",
  strengths: ["Clear communication", "Problem-solving approach"],
  weaknesses: ["System design knowledge", "Code optimization"],
  duration: 1200 (seconds),
  completedAt: timestamp,
  createdAt: timestamp
}
```
**Why:** Track all interview history for analytics and progress tracking

---

#### **4. Question (Interview Question Bank)**
```javascript
{
  _id: ObjectId,
  role: "Software Engineer",
  level: "mid" OR "junior" OR "senior",
  type: "behavioral" OR "technical" OR "system-design",
  category: "problem-solving" OR "teamwork" OR "leadership",
  question: "Describe a time when you had to debug a complex issue",
  suggestedPoints: [
    "How you approached it",
    "Tools you used",
    "What you learned"
  ],
  difficulty: "easy" OR "medium" OR "hard",
  source: "ai-generated" OR "scraped",
  scrapedFrom: "glassdoor" (if scraped),
  createdAt: timestamp
}
```
**Why:** Central question bank used for interviews and searches

---

#### **5. CompanyInterviewData (Scraped Company Info)**
```javascript
{
  _id: ObjectId,
  company: "Google",
  interviewData: [
    {
      source: "glassdoor",
      title: "SDE II Round 1 Experience",
      content: "Asked about system design, coding...",
      postedDate: timestamp,
      difficulty: "hard"
    },
    {
      source: "leetcode",
      title: "Problem solved in Google interview",
      link: "https://leetcode.com/...",
      problemId: "123"
    },
    {
      source: "reddit",
      title: "Interview Experience at Google",
      link: "https://reddit.com/..."
    }
  ],
  questions: [
    {
      question: "Design YouTube",
      difficulty: "hard",
      frequency: 5 (times asked)
    }
  ],
  resources: [
    {
      title: "Google Interview Tips",
      link: "https://...",
      source: "blog"
    }
  ],
  lastScraped: timestamp,
  updatedAt: timestamp
}
```
**Why:** Aggregated real interview questions and experiences from multiple sources

---

#### **6. SavedResource (Bookmarked Materials)**
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  title: "Best practices for system design interviews",
  link: "https://example.com/...",
  snippet: "System design interviews often test...",
  source: "blog" OR "article" OR "video",
  tags: ["system-design", "preparation"],
  savedAt: timestamp
}
```
**Why:** Let students save useful resources for later reference

---

### **Redis Cache (What Gets Cached)**

```
Key: "interview_questions_software-engineer_mid"
Value: { questions: [...], createdAt: timestamp }
TTL: 86400 seconds (24 hours)

Key: "company_questions_google"
Value: { questions: [...], lastScraped: timestamp }
TTL: 604800 seconds (7 days)

Key: "rate_limit_user_123"
Value: { count: 5, resetAt: timestamp }
TTL: 3600 seconds (1 hour)

Key: "search_results_frontend_engineer"
Value: { results: [...], timestamp }
TTL: 3600 seconds
```

**Why Cache:**
- Faster response (milliseconds vs database seconds)
- Reduces database load
- Reduces API calls to Serper/external services

---

### **AWS S3 (File Storage)**

```
Bucket: interviewmate-prod

Structure:
├── resumes/
│   ├── user_123/
│   │   └── resume_v1.pdf
│   └── user_456/
│       └── resume_latest.pdf
├── interviews/
│   ├── session_123/
│   │   ├── question_1_audio.mp3
│   │   ├── answer_1_audio.mp3
│   │   └── transcript.txt
│   └── session_456/
└── profiles/
    └── user_123_profile_pic.jpg
```

**Access Control:**
- Private: Only user's own files (using signed URLs)
- Public: Profile pictures (optional)

---

### **Data Flow Summary**

```
User fills form
    ↓
Sent to Backend
    ↓
Validated + Processed
    ↓
Branches:
├─ User data → Hashed → MongoDB (auth collection)
├─ Profile data → MongoDB (studentProfile collection)
├─ Interview answers → Scored → MongoDB (InterviewResult)
├─ Files (resume, audio) → AWS S3
├─ Frequently accessed data → Redis Cache
└─ Questions → MongoDB + Redis cache
```

---

## **WHY DIFFERENT FROM NORMAL LLM MODELS**

### **Normal LLM Usage:**
```
User: "Generate interview questions"
  ↓
Send to ChatGPT/OpenAI
  ↓
Get generic questions back
  ↓
No tracking, no scoring, no learning
```

### **InterviewMate Approach:**
```
User: "Start interview for Google Software Engineer"
  ↓
System combines:
  1. AI Questions (Generated fresh)
  2. Real Questions (Scraped from Glassdoor/LeetCode)
  3. User's Resume
  4. Past Performance
  ↓
AI asks questions AND scores answers
  ↓
AI provides personalized feedback
  ↓
Results tracked for progress analytics
  ↓
Future interviews adjusted based on past performance
```

### **Key Differences:**

| Aspect | Normal LLM | InterviewMate |
|--------|-----------|---------------|
| **Use** | Generic question generation | Specific interview prep with feedback |
| **Scope** | Single question response | Complete interview experience |
| **Personalization** | None | Based on role, level, past performance, resume |
| **Feedback** | Generic suggestions | Detailed scoring on communication, technical depth |
| **Tracking** | No history | Full analytics and progress tracking |
| **Data Sources** | Only AI knowledge | AI + Real scraped questions + User data |
| **Real Company Data** | Not updated | Scraped from Glassdoor, LeetCode, Reddit, GFG |
| **Voice Integration** | Text only | Voice Q&A with transcription |
| **Analytics** | None | Career readiness score, strength/weakness analysis |
| **Cost** | Pay per query | Subscription with unlimited use |

### **Why It's Better:**

1. **Realistic Practice**: Questions are what people ACTUALLY get asked (from Glassdoor)
2. **Personalized Feedback**: AI evaluates YOUR specific answers
3. **Progress Tracking**: See improvement over time with graphs
4. **Company-Specific**: Get questions specific to company you're applying to
5. **Role-Specific**: Questions matched to your target role and level
6. **Voice Practice**: Not just reading, but speaking and being evaluated
7. **Resume Integration**: Feedback considers your resume and experience

---

## **WHY USE REDIS**

### **What is Redis?**
Redis = **Very Fast Database that Stores Data in RAM (Computer Memory)**

### **Normal Database (MongoDB):**
```
Request comes in
  ↓
Query sent to MongoDB on disk
  ↓
MongoDB searches hard drive
  ↓
Result returned (relatively slow - milliseconds to seconds)
```

### **With Redis Cache:**
```
Request comes in
  ↓
Check Redis first (in RAM - super fast)
  ↓
If found: Return immediately (microseconds)
  ↓
If not found: Query MongoDB
  ↓
Store result in Redis for next time
```

### **Speed Comparison:**
```
RAM (Redis):  ~0.1 milliseconds
SSD (MongoDB): ~1-10 milliseconds
Hard Drive: ~100+ milliseconds
```

### **InterviewMate Uses Redis For:**

#### **1. Caching Interview Questions**
```
First time student searches "Software Engineer" questions:
  - Query AI model → 2 seconds
  - Save to MongoDB
  - Save to Redis

Next student searches same:
  - Found in Redis cache → 0.01 seconds
  - Return instantly
  - Save API cost and processing time
```

#### **2. Rate Limiting**
```
API Rate Limit: 10 requests per hour per user

Each request:
  Redis increments counter
  
If > 10:
  Request denied
  
Why Redis: Can check and update in microseconds
```

#### **3. Session Management**
```
User logs in
  JWT token created
  Session info stored in Redis: {userId, loginTime, ...}
  
Next request:
  Token validated against Redis session
  Super fast user lookup
```

#### **4. Search Result Caching**
```
Student searches: "Frontend engineer Goldman Sachs"
  → Redis stores result for 1 hour
  → Next student sees same result instantly
  → Saves expensive Serper API calls
```

#### **5. Background Job Queue**
```
Web scraping job created
  → Stored in Redis queue
  → BullMQ processes in background
  → Can check status in Redis
```

### **Why Not Just MongoDB?**
```
MongoDB Good For:
  ✓ Permanent storage
  ✗ Slow for repeated reads
  ✗ Expensive for high-traffic

Redis Good For:
  ✓ Super fast reads
  ✓ Cheap at scale
  ✗ Limited to RAM size
  ✗ Data lost on restart (without persistence)

Solution: Use BOTH
  - Redis for frequently accessed data (fast)
  - MongoDB for permanent storage (reliable)
```

### **Redis Commands Used (Simple Explanation):**

```
SET key value [EX seconds]
  Store data in Redis
  Example: SET "search_google" "{questions: [...]}" EX 3600

GET key
  Retrieve data from Redis
  Example: GET "search_google"

INCR key
  Increment counter (for rate limiting)
  Example: INCR "user_123_requests"

LPUSH queue_name item
  Add job to queue
  Example: LPUSH "scraper_jobs" {company: "Apple", ...}

LPOP queue_name
  Get next job from queue
  Example: LPOP "scraper_jobs"

DEL key
  Delete from Redis
  Example: DEL "search_google"

EXISTS key
  Check if key exists
  Example: EXISTS "search_google"
```

---

## **CAN YOU FEED QUESTIONS FROM YOURSELF?**

### **Current Question Sources:**

```
1. AI Generated Questions (70%)
   ├─ OpenAI generates fresh questions
   └─ Gemini generates fresh questions

2. Scraped Questions (30%)
   ├─ Glassdoor (real interview experiences)
   ├─ LeetCode (coding problems)
   ├─ Reddit (interview discussions)
   └─ GeeksforGeeks (practice questions)

Result: Mix of AI + Real questions students have been asked
```

### **Can You Add Custom Questions?**

**Yes! Multiple ways:**

#### **Method 1: Direct Database Addition (Admin/Backend)**
```
Backend admin can insert questions directly:

POST /admin/questions/create
Body: {
  role: "Software Engineer",
  level: "senior",
  question: "Describe your architecture for a real-time collaboration app",
  category: "system-design",
  source: "company-specific"
}

Result: Question added to database and available for students
```

#### **Method 2: Company-Specific Question Upload**
```
Recruiter can upload questions for their company:

POST /recruiter/upload-questions
Body: {
  company: "Acme Corp",
  questions: [
    "Tell us about your experience with microservices",
    "How do you handle technical debt?"
  ]
}

Result: Questions appear when students search for Acme Corp
```

#### **Method 3: Question Suggestion by Users**
```
Student completes interview
Sees: "Suggestions for future questions"
Submits: "I was also asked this question at Google"
Admin reviews and adds to database
```

### **How Custom Questions Would Be Used:**

```
Student starts interview for "Google"
  ↓
System loads questions from:
  - AI Generated (OpenAI)
  - Scraped from Glassdoor
  - Custom uploaded by Google (if available)
  ↓
Student gets mix of questions
  ↓
Results help train future students
```

### **Future Enhancement:**
```
✓ Interview question bank management dashboard
✓ Recruiter portal to add company-specific questions
✓ Version control for questions (track changes)
✓ Analytics on which questions are most helpful
✓ Community-contributed questions (with moderation)
```

---

## **WEB SCRAPING EXPLAINED**

### **What is Web Scraping?**
Web Scraping = **Automatically reading information from websites and storing it**

Think of it like a robot that:
1. Opens a website
2. Reads all the text
3. Extracts useful information
4. Saves it to your database

### **InterviewMate Scraping Workflow:**

#### **Step 1: User Requests Company Questions**
```
Student clicks: "View Apple interview questions"
```

#### **Step 2: Check if Data Exists**
```
Backend checks MongoDB:
  "Does Apple data exist?"
  
If YES:
  Return cached data (fast!)
  
If NO or older than 7 days:
  Add scraping job to queue
```

#### **Step 3: Job Added to Queue**
```
Job added to BullMQ (job queue)

Queue: [
  {
    jobId: "job_123",
    company: "Apple",
    status: "pending"
  }
]
```

#### **Step 4: Scraper Workers Process Job**
```
Four scrapers run in parallel:

SCRAPER 1: Glassdoor Scraper
  - Opens Glassdoor.com
  - Searches for "Apple interviews"
  - Extracts interview experiences
  - Gets questions people mention they were asked
  - Returns: Real questions, difficulty, date posted

SCRAPER 2: LeetCode Scraper
  - Opens LeetCode.com
  - Searches LeetCode "Company" filter for Apple
  - Gets coding problems Apple commonly asks
  - Returns: Problem title, link, difficulty

SCRAPER 3: Reddit Scraper
  - Opens reddit.com/r/interviews
  - Searches for "Apple interview"
  - Extracts posts and comments
  - Returns: Questions, experiences, tips

SCRAPER 4: GeeksforGeeks Scraper
  - Opens GeeksforGeeks.com
  - Searches interview questions for Apple
  - Returns: Common questions with explanations
```

#### **Step 5: Data Aggregation**
```
All four scrapers return data
  ↓
De-duplicate questions (remove duplicates)
  ↓
Merge into single CompanyInterviewData document
  ↓
Categorize by role (SDE, Product Manager, etc.)
  ↓
Sort by frequency and recency
```

#### **Step 6: Save to Database**
```
Aggregated data saved to MongoDB:

CompanyInterviewData (Apple):
{
  company: "Apple",
  questions: [
    { question: "Design Apple Music", frequency: 5, difficulty: "hard" },
    { question: "Explain App Store architecture", frequency: 3, ... }
  ],
  resources: [
    { title: "...", link: "..." }
  ],
  lastScraped: timestamp
}
```

#### **Step 7: Return to Student**
```
Job completed
  ↓
Frontend polls backend: "Is scraping done?"
  ↓
Backend returns: "Yes! Here are Apple questions"
  ↓
Student sees:
  - 50 unique questions
  - Sources (Glassdoor, LeetCode, etc.)
  - Difficulty levels
  - How often each question appears
```

### **Tools Used for Scraping:**

#### **Puppeteer**
```
What: Browser automation tool
How: Opens browser, clicks buttons, waits for content to load
Example:
  await page.goto('https://www.glassdoor.com');
  await page.type('input[name="keywords"]', 'Apple');
  await page.click('button[type="submit"]');
  const content = await page.content();
```

#### **Cheerio**
```
What: HTML parsing tool (like jQuery for Node.js)
How: Reads HTML and extracts data using CSS selectors
Example:
  $('div.review').each((i, el) => {
    const question = $(el).find('p.question').text();
    questions.push(question);
  });
```

#### **Combination:**
```
Puppeteer → Open website and wait for content
Cheerio → Parse HTML and extract data
Result → Array of questions
```

### **Scraping Challenges & Solutions:**

| Challenge | Solution |
|-----------|----------|
| Website loads JavaScript dynamically | Use Puppeteer (headless browser) |
| Website detects bots and blocks them | Rotate user agents, add delays |
| Rate limiting (too many requests) | Queue jobs, add delays between requests |
| Website structure changes | Update scrapers regularly |
| Duplicate data | De-duplication logic in processing |
| Outdated data | Set refresh interval (7 days for companies) |
| Legal issues | Respect robots.txt, terms of service |

### **Why Background Jobs (BullMQ)?**

```
WITHOUT Background Jobs:
  Student requests Apple questions
  ↓
  System starts scraping
  ↓
  User waits... 30 seconds... 1 minute...
  ↓
  "Sorry, still loading... please wait"
  ✗ Bad user experience

WITH Background Jobs (BullMQ):
  Student requests Apple questions
  ↓
  System adds job to queue
  ↓
  "Scraping in progress, check back in 1 minute"
  ↓
  Student can browse other content
  ↓
  Later: "Your data is ready!"
  ✓ Good user experience
```

---

## **TECHNOLOGY STACK - WHY EACH TECHNOLOGY**

### **FRONTEND Technologies**

| Tech | Purpose | Why? | Files/Folders |
|------|---------|------|---------------|
| **Next.js 13** | React framework with App Router, SSR, static generation | Fast performance, SEO friendly, built-in optimizations | `app/`, `package.json`, `next.config.js` |
| **TypeScript** | JavaScript with types | Catch errors early, better code documentation | `tsconfig.json`, all `.tsx` files |
| **Tailwind CSS** | Utility-first CSS framework | Rapid UI development, consistent styling | `tailwind.config.ts`, `globals.css` |
| **Radix UI** | Unstyled, accessible components | Pre-built components (buttons, dialogs, etc.) | `components/ui/`, `components.json` |
| **React Hook Form** | Form state management | Lightweight, good validation support | Forms in signup, resume-builder |
| **Zod** | Schema validation | Runtime data validation with TypeScript | `lib/validation.ts` |
| **Framer Motion** | Animation library | Smooth, performant animations | `components/animated-*` |
| **Recharts** | Chart library | Beautiful analytics visualizations | Analytics pages |
| **Vapi.ai SDK** | Voice interview integration | Real-time voice conversations | Interview components |
| **Google Generative AI** | Gemini API client | Resume analysis, feedback generation | `lib/api-client.ts` |
| **Next-Themes** | Dark mode implementation | Easy light/dark mode switching | `components/theme-*` |

### **BACKEND Technologies**

| Tech | Purpose | Why? | Files/Folders |
|------|---------|------|---------------|
| **Node.js** | JavaScript runtime | Fast, non-blocking I/O, great for APIs | `backend/package.json` |
| **Express.js** | Web framework | Simple, lightweight, middleware support | `backend/routes/`, `backend/controllers/` |
| **Mongoose** | MongoDB ODM | Schema validation, relationships, hooks | `backend/models/` |
| **Redis** | Cache layer | In-memory fast access, session storage, rate limiting | `backend/config/redis.js` |
| **BullMQ** | Job queue | Background processing, retry logic, worker pool | `backend/src/scraperWorker.js` |
| **JWT (jsonwebtoken)** | Authentication tokens | Stateless auth, works with REST APIs | `backend/middlewares/tokenMiddleware.js` |
| **bcryptjs** | Password hashing | Secure password storage with salt | `backend/controllers/authController.js` |
| **Multer** | File upload handling | Parse multipart form data | Resume upload endpoints |
| **Puppeteer** | Browser automation | Web scraping, JavaScript-heavy sites | `backend/services/scraper/` |
| **Cheerio** | HTML parsing | Fast DOM parsing without browser overhead | Web scraping logic |
| **Axios** | HTTP client | Promise-based API requests | External API calls |
| **AWS SDK** | AWS S3 integration | Upload/retrieve files from cloud storage | `backend/services/` |

### **Database & Infrastructure**

| Tech | Purpose | Why? | Files/Folders |
|------|---------|------|---------------|
| **MongoDB** | NoSQL database | Flexible schema, JSON-like documents, scales well | `backend/models/`, `backend/config/db.js` |
| **Redis** | In-memory data store | Ultra-fast caching, session management | `backend/config/redis.js` |
| **AWS S3** | Cloud file storage | Reliable, scalable file storage with CDN | Resume and audio storage |
| **Docker** | Containerization | Consistent dev/prod environments | `backend/Dockerfile` |
| **Docker Compose** | Multi-container orchestration | Run MongoDB, Redis, backend together | `backend/docker-compose.yml` |

### **External Services**

| Service | Purpose | Why? | Integration |
|---------|---------|------|-------------|
| **OpenAI GPT-4** | Question generation, answer scoring | State-of-the-art language model | `backend/controllers/aiController.js` |
| **Google Gemini 1.5 Pro** | Resume analysis | Free tier available, good for text analysis | Resume analysis APIs |
| **Vapi.ai** | Voice interview system | Specialized in voice AI, real-time transcription | Voice interview endpoints |
| **ElevenLabs** | Text-to-speech | Most natural-sounding voices | TTS for questions |
| **Serper API** | Google search proxy | Scrape search results for company questions | Search functionality |
| **Cloudflare Turnstile** | CAPTCHA | Privacy-friendly bot prevention | Signup/login forms |

---

### **BACKEND Technologies**

| Tech | Purpose | Why? |
|------|---------|------|
| **Node.js** | JavaScript runtime | Fast, non-blocking I/O, great for APIs |
| **Express.js** | Web framework | Simple, lightweight, middleware support |
| **Mongoose** | MongoDB ODM | Schema validation, relationships, hooks |
| **Redis** | Cache layer | In-memory fast access, session storage, rate limiting |
| **BullMQ** | Job queue | Background processing, retry logic, worker pool |
| **JWT (jsonwebtoken)** | Authentication tokens | Stateless auth, works with REST APIs |
| **bcryptjs** | Password hashing | Secure password storage with salt |
| **Multer** | File upload handling | Parse multipart form data |
| **Puppeteer** | Browser automation | Web scraping, JavaScript-heavy sites |
| **Cheerio** | HTML parsing | Fast DOM parsing without browser overhead |
| **Axios** | HTTP client | Promise-based API requests |
| **AWS SDK** | AWS S3 integration | Upload/retrieve files from cloud storage |

### **Database & Infrastructure**

| Tech | Purpose | Why? |
|------|---------|------|
| **MongoDB** | NoSQL database | Flexible schema, JSON-like documents, scales well |
| **Redis** | In-memory data store | Ultra-fast caching, session management |
| **AWS S3** | Cloud file storage | Reliable, scalable file storage with CDN |
| **Docker** | Containerization | Consistent dev/prod environments |
| **Docker Compose** | Multi-container orchestration | Run MongoDB, Redis, backend together |

### **External Services**

| Service | Purpose | Why? |
|---------|---------|------|
| **OpenAI API** | Question generation, answer scoring | State-of-the-art language model |
| **Google Gemini** | Resume analysis | Free tier available, good for text analysis |
| **Vapi.ai** | Voice interview system | Specialized in voice AI, real-time transcription |
| **ElevenLabs** | Text-to-speech | Most natural-sounding voices |
| **Serper API** | Google search proxy | Scrape search results for company questions |
| **Cloudflare Turnstile** | CAPTCHA | Privacy-friendly bot prevention |

---

## **MAIN FILES AND FOLDERS STRUCTURE**

### **Project Root Structure**
```
interviewmate/
├── PRESENTATION_GUIDE.md    # This presentation guide
├── VISUAL_GUIDE.md         # Visual diagrams and flowcharts
├── SRS_DOCUMENT.md         # Software Requirements Specification
├── DATA_FLOW_DIAGRAM.md    # System architecture diagrams
├── project/                # Main application code
│   ├── app/               # Next.js frontend (App Router)
│   ├── backend/           # Node.js/Express backend
│   ├── components/        # Reusable React components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility libraries and configurations
│   ├── models/            # TypeScript type definitions
│   └── public/            # Static assets (images, icons)
├── components/            # Shared UI components
└── backend/               # Backend services (if separate)
```

### **Frontend (project/app/) - Main Pages**
```
app/
├── layout.tsx             # Root layout with navigation
├── page.tsx              # Landing/home page
├── globals.css           # Global styles (Tailwind)
├── admin/                # Admin dashboard
├── ai-interviews/        # AI interview interface
│   ├── page.tsx         # Interview search and start
│   ├── results/         # Interview results display
│   └── start/           # Active interview session
├── analytics/           # Progress analytics
├── blog/                # Career advice blog
├── dashboard/           # User dashboards
│   ├── candidate/       # Student dashboard
│   ├── institution/     # Institution admin
│   └── recruiter/       # Recruiter dashboard
├── faq/                 # Frequently asked questions
├── get-started/         # Onboarding guide
├── interview/           # Interview components
├── recruiters/          # Recruiter-facing pages
├── resume-builder/      # Resume creation tool
├── signin/              # Login page
└── signup/              # Registration page
```

### **Backend (project/backend/) - API Structure**
```
backend/
├── controllers/          # Route handlers
│   ├── aiController.js         # AI interview logic
│   ├── authController.js       # Authentication
│   ├── analyticsController.js  # Analytics data
│   ├── scraperController.js    # Web scraping
│   └── studentProfileController.js # Profile management
├── models/              # MongoDB schemas
│   ├── authModel.js            # User auth data
│   ├── InterviewResult.js      # Interview results
│   ├── Question.js             # Question bank
│   └── CompanyInterviewData.js # Scraped data
├── routes/             # API route definitions
├── services/           # Business logic services
├── middlewares/        # Express middlewares
├── utils/              # Helper functions
├── config/             # Database and service configs
├── uploads/            # Temporary file storage
└── src/                # Additional source files
```

### **Components (components/) - UI Building Blocks**
```
components/
├── ui/                 # Base UI components (Radix UI)
├── animated-button.tsx # Interactive buttons
├── navbar.tsx         # Navigation bar
├── footer.tsx         # Site footer
├── loading-spinner.tsx # Loading indicators
├── mock-interview-demo.tsx # Landing page demo
├── resume-review-demo.tsx # Resume analysis demo
└── theme-provider.tsx # Dark/light mode
```

### **Key Configuration Files**
```
├── package.json        # Frontend dependencies
├── tsconfig.json       # TypeScript configuration
├── tailwind.config.ts  # Tailwind CSS setup
├── next.config.js      # Next.js configuration
├── postcss.config.js   # PostCSS for Tailwind
└── components.json     # Radix UI configuration
```

### **Backend Configuration**
```
backend/
├── package.json        # Backend dependencies
├── docker-compose.yml  # Multi-container setup
├── Dockerfile          # Container definition
└── README.md           # Backend documentation
```

---

## **ADDED FEATURES IN LATEST VERSION**

### **Resume Builder**
- **Purpose**: Help students create professional resumes
- **Features**:
  - Step-by-step resume creation wizard
  - AI-powered content suggestions
  - Multiple templates (ATS-friendly)
  - PDF export functionality
  - Integration with resume analysis
- **Tech**: Next.js forms + PDF generation library

### **Blog Section**
- **Purpose**: Provide career advice and interview tips
- **Features**:
  - Articles on interview preparation
  - Company-specific insights
  - Career development guides
  - SEO-optimized content
- **Tech**: Next.js dynamic routing + Markdown content

### **FAQ Section**
- **Purpose**: Answer common user questions
- **Features**:
  - Categorized questions
  - Search functionality
  - Expandable answers
  - Contact support links
- **Tech**: Static content with search

### **Get Started Guide**
- **Purpose**: Onboard new users
- **Features**:
  - Step-by-step tutorial
  - Video demonstrations
  - Progress tracking
  - Role-specific guidance
- **Tech**: Interactive walkthrough components

### **Enhanced Dashboards**
- **Recruiter Dashboard**:
  - Upload company-specific questions
  - View candidate analytics
  - Schedule interviews
  - Manage job postings
- **Institution Dashboard**:
  - Bulk student management
  - Analytics across students
  - Custom question banks
  - Progress reports
- **Candidate Dashboard**:
  - Interview history
  - Skill assessments
  - Resume management
  - Career recommendations

### **Improved Analytics**
- Career readiness scoring algorithm
- Trend analysis over time
- Skill gap identification
- Personalized improvement plans

---

## **AI MODELS USED**

### **Primary AI Models**
| Model | Provider | Purpose | Version/Features |
|-------|----------|---------|------------------|
| **GPT-4** | OpenAI | Interview question generation, answer scoring, feedback | Latest GPT-4 with improved reasoning |
| **Gemini 1.5 Pro** | Google | Resume analysis, detailed feedback, ATS scoring | Multimodal capabilities, long context |
| **Vapi.ai** | Vapi | Real-time voice interviews, speech-to-text | Specialized voice AI, low latency |

### **Why These Models**
- **GPT-4**: Best for generating contextually appropriate interview questions and detailed scoring feedback
- **Gemini 1.5 Pro**: Excellent for document analysis (resumes), cost-effective for text processing
- **Vapi.ai**: Purpose-built for conversational AI, handles voice input/output seamlessly

### **Fallback and Optimization**
- Automatic fallback between models if one is unavailable
- Caching of AI responses to reduce API costs
- Prompt engineering for consistent, high-quality outputs

---

## **PROJECT ARCHITECTURE**

### **System Architecture Overview**

InterviewMate follows a **microservices-inspired architecture** with clear separation of concerns, built on modern web technologies:

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND LAYER                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Next.js 13 (React + TypeScript)                     │   │
│  │  - App Router for routing                             │   │
│  │  - Server-Side Rendering (SSR)                        │   │
│  │  - Client Components for interactivity                │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                   API GATEWAY LAYER                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Express.js REST API                                  │   │
│  │  - JWT Authentication                                 │   │
│  │  - Rate Limiting                                       │   │
│  │  - CORS & Security Middleware                          │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                   BUSINESS LOGIC LAYER                          │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  Controllers: Auth, AI, Analytics, Scraper            │   │
│  │  Services: AI Integration, File Processing            │   │
│  │  Middlewares: Auth, Validation, Error Handling        │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                   DATA LAYER                                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  MongoDB (Primary Database)                            │   │
│  │  Redis (Cache & Sessions)                              │   │
│  │  AWS S3 (File Storage)                                 │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                   EXTERNAL SERVICES                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  OpenAI GPT-4, Gemini 1.5 Pro, Vapi.ai, ElevenLabs     │   │
│  │  Serper API, Cloudflare Turnstile                       │   │
│  │  Web Scrapers (Glassdoor, LeetCode, Reddit, GFG)       │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### **Architecture Components**

#### **1. Frontend Layer (Next.js)**
- **Purpose**: User interface and client-side logic
- **Technologies**: React 18, TypeScript, Tailwind CSS, Radix UI
- **Features**:
  - Server-side rendering for SEO
  - Client-side hydration for interactivity
  - Responsive design for all devices
  - Real-time updates via WebSockets

#### **2. API Gateway Layer (Express.js)**
- **Purpose**: Handle HTTP requests and responses
- **Features**:
  - RESTful API endpoints
  - JWT-based authentication
  - Request validation and sanitization
  - Error handling and logging

#### **3. Business Logic Layer**
- **Purpose**: Core application logic and workflows
- **Components**:
  - **Controllers**: Handle specific domain logic (auth, interviews, analytics)
  - **Services**: Reusable business logic (AI integration, file processing)
  - **Workers**: Background job processing (BullMQ for scraping)

#### **4. Data Layer**
- **Purpose**: Data persistence and caching
- **Components**:
  - **MongoDB**: Primary data storage (user profiles, interview results)
  - **Redis**: High-speed caching and session management
  - **AWS S3**: File storage for resumes and audio recordings

#### **5. External Services Layer**
- **Purpose**: Third-party integrations
- **Services**:
  - **AI Services**: Question generation, scoring, voice processing
  - **Search Services**: Company data discovery
  - **Security Services**: CAPTCHA and bot protection
  - **Scraping Services**: Real interview data collection

### **Data Flow Architecture**

```
User Request → Next.js Page → API Route → Controller → Service → Database/Cache
      ↓              ↓              ↓              ↓              ↓
   Response ←   Hydration ←   JSON Response ←   Business Logic ←   Data Retrieval
```

### **Scalability Features**
- **Horizontal Scaling**: Stateless API servers can be scaled independently
- **Caching Strategy**: Redis for frequently accessed data
- **Background Jobs**: BullMQ for resource-intensive tasks
- **CDN Integration**: AWS CloudFront for static assets
- **Database Sharding**: MongoDB can be sharded for large datasets

### **Security Architecture**
- **Authentication**: JWT tokens with refresh mechanism
- **Authorization**: Role-based access control (RBAC)
- **Data Protection**: Password hashing, input validation
- **API Security**: Rate limiting, CORS, helmet middleware
- **File Security**: Private S3 buckets with signed URLs

---

## **DATABASE SCHEMA**

### **MongoDB Collections Overview**

InterviewMate uses **6 main collections** in MongoDB, designed for flexibility and performance:

#### **1. auth Collection - User Authentication**
```javascript
{
  _id: ObjectId,
  username: String (required, unique),
  email: String (required, unique),
  password: String (required, hashed),
  fullName: String,
  collegeName: String,
  phone: String,
  role: String (enum: student/recruiter/institution/admin),
  profile: ObjectId (ref: StudentProfile),
  createdAt: Date,
  updatedAt: Date
}
```
**Purpose**: Core user authentication data
**Relationships**: References StudentProfile for extended data

#### **2. studentprofiles Collection - Extended User Profiles**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: auth),
  skills: [String],
  preferences: [String],
  workExperienceYears: Number,
  resumeKey: String (S3 key),
  resumeUrl: String (S3 URL),
  targetRole: String,
  targetCompanies: [String],
  createdAt: Date,
  updatedAt: Date
}
```
**Purpose**: Detailed student information
**Relationships**: Referenced by auth collection

#### **3. interviewresults Collection - Interview Sessions**
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: auth),
  sessionId: String,
  role: String,
  level: String,
  type: String (technical/behavioral/system-design),
  duration: Number (minutes),
  
  // Scores
  overallScore: Number (0-100),
  communicationScore: Number (0-100),
  technicalScore: Number (0-100),
  leadershipScore: Number (0-100),
  
  // Detailed evaluation
  evaluation: {
    clarity: Number,
    structure: Number,
    technical_depth: Number,
    problem_solving: Number,
    communication: Number
  },
  
  // Questions and answers
  questions: [{
    question: String,
    type: String,
    category: String,
    difficulty: String,
    userAnswer: String,
    score: Number,
    feedback: String
  }],
  
  // Metadata
  transcript: String,
  audioUrl: String,
  completedAt: Date,
  timeSpent: Number,
  
  // AI analysis
  strengths: [String],
  weaknesses: [String],
  recommendations: [String],
  
  status: String (completed/in_progress/abandoned)
}
```
**Purpose**: Complete interview session records
**Relationships**: Links to user via ObjectId

#### **4. questions Collection - Interview Question Bank**
```javascript
{
  _id: ObjectId,
  role: String,
  level: String (junior/mid/senior),
  type: String (technical/behavioral/system-design/coding),
  category: String,
  question: String,
  suggested_points: [String],
  difficulty: String (easy/medium/hard),
  duration: Number,
  metadata: Object,
  createdAt: Date
}
```
**Purpose**: Centralized question repository
**Features**: Supports both AI-generated and scraped questions

#### **5. companyinterviewdatas Collection - Scraped Company Data**
```javascript
{
  _id: ObjectId,
  company: String (required, unique),
  
  // Embedded sub-documents
  interviewData: [{
    source: String,
    title: String,
    text: String,
    url: String,
    extractedQuestions: [String],
    scrapedAt: Date
  }],
  
  questions: [{
    source: String,
    text: String,
    type: String,
    difficulty: String,
    tags: [String],
    scrapedAt: Date
  }],
  
  resources: [{
    source: String,
    title: String,
    url: String,
    snippet: String,
    scrapedAt: Date
  }],
  
  // Metadata
  totalQuestions: Number,
  totalExperiences: Number,
  totalResources: Number,
  scrapingStatus: String,
  lastScraped: Date,
  nextScrape: Date,
  
  // Source statistics
  sources: {
    glassdoor: { questions: Number, experiences: Number },
    leetcode: { questions: Number, experiences: Number },
    gfg: { questions: Number, experiences: Number },
    reddit: { questions: Number, experiences: Number }
  }
}
```
**Purpose**: Aggregated company-specific interview data
**Features**: Multi-source data integration with statistics

#### **6. savedresources Collection - User Bookmarks**
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: auth),
  title: String,
  link: String,
  snippet: String,
  source: String,
  tags: [String],
  savedAt: Date
}
```
**Purpose**: User-saved resources and bookmarks

### **Redis Cache Schema**

Redis stores frequently accessed data with TTL (Time To Live):

```
Key: "interview_questions_software-engineer_mid"
Value: { questions: [...], createdAt: timestamp }
TTL: 86400 seconds (24 hours)

Key: "company_questions_google"
Value: { questions: [...], lastScraped: timestamp }
TTL: 604800 seconds (7 days)

Key: "search_results_frontend_engineer"
Value: { results: [...], timestamp }
TTL: 3600 seconds (1 hour)

Key: "rate_limit_user_123"
Value: { count: 5, resetAt: timestamp }
TTL: 3600 seconds (1 hour)

Key: "session_user_123"
Value: { token: "...", expiresAt: timestamp }
TTL: 86400 seconds (24 hours)
```

### **AWS S3 Storage Structure**

```
interviewmate-prod/
├── resumes/
│   ├── user_123/
│   │   └── resume_v1.pdf
│   └── user_456/
│       └── resume_latest.docx
├── interviews/
│   ├── session_abc/
│   │   ├── question_1_audio.mp3
│   │   ├── answer_1_audio.mp3
│   │   └── transcript.txt
│   └── session_xyz/
└── profiles/
    └── user_123_profile.jpg
```

### **Database Relationships**

```
auth (1) ──── (1) studentprofiles
  │
  └─── (many) interviewresults
  │
  └─── (many) savedresources

companyinterviewdatas (independent collection)
questions (independent collection)
```

### **Indexing Strategy**

**MongoDB Indexes:**
- `auth.email`: Unique index for fast login
- `auth.username`: Unique index
- `companyinterviewdatas.company`: Unique index for company lookups
- `interviewresults.user`: Index for user-specific queries
- `questions.role,level,type`: Compound index for question filtering

**Redis Indexes:**
- Automatic key-based indexing
- TTL-based automatic cleanup

---

## **QUICK START - 30 Second Elevator Pitch**

```
"InterviewMate is an AI-powered interview preparation platform.

Students practice mock interviews with AI that:
1. Generates realistic questions (AI + scraped from Glassdoor/LeetCode)
2. Listens and scores your answers
3. Provides real-time feedback on communication, technical depth, confidence
4. Analyzes your resume for improvements
5. Shows analytics on your progress over time

We use web scraping to get REAL questions people are actually asked,
not just generic AI questions. This makes it much more effective than
ChatGPT for interview prep.

Backend processes happen in background (BullMQ) for smooth user experience.
We cache frequently accessed data in Redis for instant responses.
All data stored securely in MongoDB."
```

---

## **TALKING POINTS FOR Q&A**

### **Q: How is this different from just using ChatGPT?**
A: ChatGPT generates generic questions. We combine AI with real interview data scraped from Glassdoor, LeetCode, and Reddit. Plus, we score YOUR answers and provide personalized feedback. ChatGPT doesn't track your progress or give specific improvement suggestions.

### **Q: How do you ensure data privacy?**
A: We hash passwords with bcryptjs, use JWT tokens for authentication, and store files in private AWS S3 buckets. Only the user can access their own data.

### **Q: Why do you need web scraping?**
A: Real, recent interview questions are the best practice material. Scraping Glassdoor, LeetCode, and Reddit gives students actual questions asked by real companies. This is more effective than AI-generated questions alone.

### **Q: What happens if a website blocks your scraper?**
A: We use delays between requests, rotate user agents to appear as different browsers, and respect the website's robots.txt file. We also have fallback sources.

### **Q: Why use Redis when MongoDB is enough?**
A: Redis is 100x faster for reads. Since many students search the same company questions, caching in Redis saves time and reduces server load. Think of it as keeping frequently used books on your desk instead of in the library.

### **Q: How do you generate realistic interview questions?**
A: We use OpenAI and Google Gemini with specific prompts for each role and level. We also combine this with scraped real questions. The mix gives both variety and realism.

### **Q: What makes the scoring accurate?**
A: AI evaluates based on multiple factors: communication clarity, technical accuracy, depth of explanation, and how well they address expected points. We store all past scores to show trends and improvement areas.

### **Q: Can a company customize questions for their platform?**
A: Yes! We have a recruiter dashboard where companies can upload their specific interview questions. These then appear alongside AI and scraped questions.

---

## **DEMO FLOW FOR PRESENTATION**

### **Scenario: Show Complete User Journey**

```
1. Open Landing Page
   - Show mission statement
   - Explain three user types (student, recruiter, institution)

2. Navigate to Sign Up
   - Explain CAPTCHA for bot prevention
   - Show role selection (Student/Recruiter/Institution)
   - Mention security (bcryptjs password hashing, JWT tokens)

3. Go to /ai-interviews Page
   - Search for "Google Software Engineer"
   - Explain Serper API caching with Redis
   - Show mix of real + AI questions

4. Start Interview
   - Show AI-generated questions
   - Explain the interview component (voice input, transcription)
   - Walk through one question and answer

5. View Results
   - Show scoring metrics (communication, technical, confidence)
   - Explain feedback generation (AI evaluation)
   - Show database storage (InterviewResult model)

6. Go to Analytics
   - Show career readiness score
   - Explain trend analysis
   - Mention data stored in MongoDB

7. Resume Analysis (Optional)
   - Upload sample resume
   - Show analysis from Gemini AI
   - Explain S3 storage

---

**NOTE: While giving demo, mention:**
- "This data is stored in MongoDB for permanent record"
- "This information is cached in Redis so next user sees it instantly"
- "This job runs in background using BullMQ so user isn't blocked"
- "This API call integrates with [external service]"
```

---

## **PRESENTATION SUMMARY**

**Total Components: 12 Major Parts**

1. **Frontend**: Next.js + React + TypeScript (User interface)
2. **Backend**: Express + Node.js (API server)
3. **Database**: MongoDB (Permanent storage)
4. **Cache**: Redis (Fast access)
5. **File Storage**: AWS S3 (Resumes, recordings)
6. **AI Models**: OpenAI + Gemini (Question generation, scoring)
7. **Voice**: Vapi.ai + ElevenLabs (Speech-to-text, text-to-speech)
8. **Web Scraping**: Puppeteer + Cheerio (Real interview data)
9. **Job Queue**: BullMQ (Background processing)
10. **Auth**: JWT + bcryptjs (Security)
11. **External**: Serper (Search), Cloudflare (CAPTCHA)
12. **Analytics**: Recharts (Progress visualization)

**All these components work together to create an interview preparation platform that's more effective than generic ChatGPT because it combines AI with real data and provides personalized feedback with progress tracking.**

**Key Things to Remember:**
- **Deployment**: Uses Docker for containerization, easy scaling
- **Security**: JWT auth, bcryptjs hashing, Cloudflare CAPTCHA
- **Scalability**: Redis caching, BullMQ background jobs, MongoDB sharding
- **Cost Optimization**: AI response caching, fallback models
- **User Experience**: Real-time voice interviews, progress analytics, resume builder
- **Data Sources**: Mix of AI-generated + scraped real questions
- **Multi-Role Support**: Student, Recruiter, Institution dashboards

