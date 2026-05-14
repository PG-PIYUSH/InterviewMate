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

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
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
      console.log('Gemini API not available, using demo resume analysis fallback');
      return NextResponse.json(getDemoAnalysis());
    }

     const fileBuffer = await file.arrayBuffer();
    const fileBase64 = Buffer.from(fileBuffer).toString('base64');
    
    // 2. Define the prompt and the file part for the model
    const promptParts = [
      {
        text: `Analyze the following resume and provide a comprehensive review. 
        Return ONLY a valid JSON object with no additional text or formatting.

        Return a JSON object with exactly this structure:
        {
          "overall_score": number (0-100),
          "ats_compatibility": number (0-100),
          "content_quality": number (0-100),
          "formatting": number (0-100),
          "strengths": ["strength1", "strength2", ...],
          "improvements": ["improvement1", "improvement2", ...],
          "keywords_missing": ["keyword1", "keyword2", ...],
          "suggestions": ["suggestion1", "suggestion2", ...]
        }

        Analysis criteria:
        1. ATS compatibility (formatting, keywords, structure)
        2. Content quality (achievements, quantifiable results, relevance)
        3. Professional presentation
        4. Missing industry keywords
        5. Actionable improvement suggestions

        Provide realistic scores and practical advice.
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
        console.log(`Analyzing resume with Gemini model: ${modelName}`);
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
        const isRetryable = analysisError && typeof analysisError === 'object' &&
          ('status' in analysisError ? (analysisError as any).status === 429 : false);

        console.error(`Resume analysis with model ${modelName} failed`, analysisError);
        if (!isRetryable) {
          break;
        }
        console.log(`Retrying with next fallback model after ${modelName} failure`);
      }
    }

    console.error('All Gemini resume models failed', lastError);
    console.log('Using demo resume analysis fallback');
    return NextResponse.json(getDemoAnalysis());

  } catch (error) {
    console.error('Resume analysis error:', error);
    console.log('Resume analysis failed, using demo fallback');
    return NextResponse.json(getDemoAnalysis());
  }
}

// Fallback demo analysis function
function getDemoAnalysis() {
  return {
      overall_score: 75,
      ats_compatibility: 82,
      content_quality: 70,
      formatting: 78,
      is_demo: true,
      strengths: [
        "Professional layout and structure",
        "Clear section organization",
        "Relevant work experience listed",
        "Good use of bullet points"
      ],
      improvements: [
        "Add more specific achievements with metrics",
        "Include relevant keywords for your target role",
        "Strengthen your professional summary",
        "Add technical skills section"
      ],
      keywords_missing: [
        "Project Management",
        "Team Leadership",
        "Problem Solving",
        "Communication Skills"
      ],
      suggestions: [
        "Use numbers to quantify your impact",
        "Tailor your resume for each application",
        "Add relevant certifications",
        "Include volunteer work or side projects",
        "Proofread for grammar and spelling errors"
      ]
  };
}