import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Force dynamic rendering for this API route
export const dynamic = 'force-dynamic';

// Initialize Gemini AI - require API key
if (!process.env.GEMINI_API_KEY) {
  console.warn('GEMINI_API_KEY not found in environment variables');
}

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('resume') as File;
    const jobDescription = formData.get('jobDescription') as string;
    const targetRole = formData.get('targetRole') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (!jobDescription) {
      return NextResponse.json({ error: 'Job description is required' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. Please upload PDF, DOC, DOCX, or TXT files.' }, { status: 400 });
    }

    // Check if Gemini API is available
    if (!genAI) {
      console.log('Gemini API not available, using demo detailed resume analysis fallback');
      return NextResponse.json(getDemoDetailedAnalysis());
    }

    const fileBuffer = await file.arrayBuffer();
    const fileBase64 = Buffer.from(fileBuffer).toString('base64');
    
    const promptParts = [
      {
        text: `Analyze the following resume against the provided job description and provide a comprehensive analysis. 
        Return ONLY a valid JSON object with no additional text or formatting.

        Job Description: "${jobDescription}"
        Target Role: "${targetRole || 'Not specified'}"

        Return a JSON object with exactly this structure:
        {
          "overall_score": number (0-100),
          "job_match_score": number (0-100),
          "ats_compatibility": number (0-100),
          "impact_score": number (0-100),
          "content_clarity": number (0-100),
          "present_skills": ["skill1", "skill2", ...],
          "missing_keywords": ["keyword1", "keyword2", ...],
          "strong_points": ["point1", "point2", ...],
          "improvement_areas": ["area1", "area2", ...],
          "actionable_suggestions": [
            {
              "original": "original text from resume",
              "suggestion": "improved version with specific metrics",
              "category": "category name"
            }
          ],
          "role_specific_advice": ["advice1", "advice2", ...],
          "metrics": {
            "action_verbs_count": number,
            "quantifiable_results_count": number,
            "total_bullet_points": number,
            "avg_bullet_length": number,
            "grammar_issues": number
          }
        }

        Analysis criteria:
        1. Job Match Score: How well the resume aligns with the job description (skills, experience, requirements)
        2. ATS Compatibility: Standard format, clear headers, readable fonts, no tables/images
        3. Impact Score: Strong action verbs, quantifiable achievements, measurable results
        4. Content Clarity: Grammar, spelling, conciseness, formatting consistency
        5. Present Skills: Skills from resume that match job description
        6. Missing Keywords: Important skills/keywords from job description not in resume
        7. Strong Points: What the resume does well
        8. Improvement Areas: Specific areas needing enhancement
        9. Actionable Suggestions: Specific before/after examples for improvement
        10. Role-Specific Advice: Tailored advice for the target role
        11. Metrics: Quantitative analysis of resume content

        Provide realistic scores and practical, actionable advice.
        Respond with ONLY the JSON object, no other text.`
      },
      {
        inlineData: {
          mimeType: file.type,
          data: fileBase64,
        },
      },
    ];

    
    const modelNames = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.0'];
    let lastError: unknown = null;

    for (const modelName of modelNames) {
      try {
        console.log(`Analyzing resume with detailed Gemini model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent({ contents: [{ role: 'user', parts: promptParts }] });
        const response = await result.response;
        const text = response.text();

        let jsonText = text.trim();
        const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          jsonText = jsonMatch[0];
        }

        const analysis = JSON.parse(jsonText);
        console.log(`Successfully analyzed resume with Gemini model: ${modelName}`);
        return NextResponse.json(analysis);
      } catch (analysisError) {
        lastError = analysisError;
        const status = analysisError && typeof analysisError === 'object' && 'status' in analysisError
          ? (analysisError as any).status
          : undefined;
        const isRetryable = status === 429;

        console.error(`Detailed resume analysis with model ${modelName} failed`, analysisError);
        // Continue through all fallback models for provider/model alias errors as well,
        // not just rate-limits.
        console.log(
          `Retrying with next fallback model after ${modelName} failure${isRetryable ? ' (rate limited)' : ''}`
        );
      }
    }

    console.error('All Gemini detailed resume models failed', lastError);
    console.log('Using demo detailed resume analysis fallback');
    return NextResponse.json(getDemoDetailedAnalysis());

  } catch (error) {
    console.error('Detailed resume analysis error:', error);
    console.log('Detailed resume analysis failed, using demo fallback');
    return NextResponse.json(getDemoDetailedAnalysis());
  }
}

// Fallback demo analysis function
function getDemoDetailedAnalysis() {
  return {
    overall_score: 78,
    job_match_score: 82,
    ats_compatibility: 85,
    impact_score: 68,
    content_clarity: 76,
    is_demo: true,
    
    present_skills: [
      "JavaScript", "React", "Node.js", "Python", "Git", "Agile", "Problem Solving", "Team Collaboration"
    ],
    missing_keywords: [
      "TypeScript", "AWS", "Docker", "Kubernetes", "System Design", "Microservices", "CI/CD", "GraphQL"
    ],
    strong_points: [
      "Clear professional summary that highlights relevant experience",
      "Good use of action verbs in bullet points",
      "Consistent formatting throughout the document",
      "Relevant technical skills section",
      "Education section properly formatted"
    ],
    improvement_areas: [
      "Add more quantifiable achievements with specific metrics",
      "Include missing keywords from the job description",
      "Strengthen technical project descriptions",
      "Add links to portfolio or GitHub profile",
      "Improve bullet point impact statements"
    ],
    
    actionable_suggestions: [
      {
        original: "Worked on the company's main application",
        suggestion: "Developed and maintained 3 core features for the main application, serving over 50,000 daily active users and improving user engagement by 25%",
        category: "Impact & Metrics"
      },
      {
        original: "Responsible for bug fixes and improvements",
        suggestion: "Identified and resolved 40+ critical bugs, reducing system downtime by 60% and improving application performance by 30%",
        category: "Quantifiable Results"
      },
      {
        original: "Collaborated with team members on various projects",
        suggestion: "Led cross-functional collaboration with 5 team members across design and backend teams to deliver 3 major product features ahead of schedule",
        category: "Leadership & Collaboration"
      }
    ],
    
    role_specific_advice: [
      "Add a link to your GitHub profile showcasing relevant projects",
      "Include specific programming languages and frameworks mentioned in the job description",
      "Highlight any experience with cloud platforms (AWS, Azure, GCP)",
      "Mention any experience with system design or architecture decisions",
      "Include any open-source contributions or personal projects"
    ],
    
    metrics: {
      action_verbs_count: 12,
      quantifiable_results_count: 4,
      total_bullet_points: 18,
      avg_bullet_length: 85,
      grammar_issues: 2
    }
  };
}