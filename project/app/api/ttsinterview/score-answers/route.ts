import { NextRequest, NextResponse } from "next/server";

interface QuestionAnswer {
  question: string;
  suggested_points: string[];
  answer: string;
}

interface AnswerScore {
  technical_accuracy: number;
  communication_clarity: number;
  completeness: number;
  overall: number;
  feedback: string;
}

interface ScoreResult {
  questionIndex: number;
  scores: AnswerScore;
}

interface InterviewMetadata {
  jobTitle?: string;
  level?: string;
  type?: string;
  duration?: number | string;
}

function buildTranscript(answers: QuestionAnswer[]) {
  return answers
    .map((qa, index) => `Q${index + 1}: ${qa.question}\nA: ${qa.answer || '(No answer provided)'}`)
    .join('\n\n');
}

async function saveInterviewForAnalytics(params: {
  answers: QuestionAnswer[];
  results: ScoreResult[];
  averages: { technical_accuracy: number; communication_clarity: number; completeness: number; overall: number };
  overallScore: number;
  metadata?: InterviewMetadata;
  authorizationHeader?: string | null;
}) {
  const { answers, results, averages, overallScore, metadata, authorizationHeader } = params;

  if (!authorizationHeader) {
    return { saved: false, error: 'Missing authorization token for analytics save' };
  }

  const backendBaseUrl =
    process.env.NEXT_PUBLIC_API_BASE || process.env.BACKEND_URL || 'http://localhost:4000';

  const parsedDuration = Number(metadata?.duration);
  const duration = Number.isFinite(parsedDuration) && parsedDuration > 0
    ? parsedDuration
    : Math.max(5, answers.length * 2);

  const payload = {
    sessionId: `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    role: metadata?.jobTitle || 'Software Engineer',
    level: metadata?.level || 'mid',
    type: metadata?.type || 'technical',
    duration,
    overallScore,
    communicationScore: averages.communication_clarity,
    technicalScore: averages.technical_accuracy,
    leadershipScore: averages.completeness,
    timeSpent: duration,
    transcript: buildTranscript(answers),
    questions: answers.map((qa, index) => ({
      question: qa.question,
      userAnswer: qa.answer,
      score: results[index]?.scores?.overall || 0,
      feedback: results[index]?.scores?.feedback || ''
    }))
  };

  try {
    const response = await fetch(`${backendBaseUrl}/api/analytics/interview-result`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authorizationHeader
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      return { saved: false, error: errBody?.error || 'Failed to save interview analytics' };
    }

    return { saved: true };
  } catch (error) {
    return { saved: false, error: 'Analytics save request failed' };
  }
}

async function scoreAnswerWithLLM(qa: QuestionAnswer, questionIndex: number): Promise<ScoreResult> {
  const prompt = `
You are an expert interviewer evaluating a candidate's answer to a technical interview question.

QUESTION: "${qa.question}"

SUGGESTED POINTS TO COVER: ${qa.suggested_points.join(", ")}

CANDIDATE'S ANSWER: "${qa.answer}"

Please evaluate this answer and provide scores in JSON format only. No explanations or markdown.

Score the answer on these metrics:
1. Technical Accuracy (0-100): How correct, accurate, and technically sound is the answer?
2. Communication Clarity (0-100): How well-structured, clear, and articulate is the response?
3. Completeness (0-100): How well does the answer cover the suggested points and address all aspects of the question?
4. Overall Score (0-100): Weighted average of the above metrics

Also provide brief, constructive feedback.

Respond with this exact JSON format:
{
  "technical_accuracy": number,
  "communication_clarity": number,
  "completeness": number,
  "overall": number,
  "feedback": "Brief feedback here"
}

Keep scores realistic - reserve perfect 100s for exceptional answers.
`;

  try {
    const OpenAI = require('openai');
    const apiKey = process.env.OPENAI_ROUTER_KEY || process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      // Fallback to simulated scores if no API key
      const simulatedScore = generateSimulatedScore(qa);
      return {
        questionIndex,
        scores: {
          ...simulatedScore,
          feedback: "Simulated evaluation - no AI API configured."
        }
      };
    }

    const clientOptions: any = { apiKey };
    if (process.env.OPENAI_ROUTER_KEY) {
      clientOptions.baseURL = 'https://openrouter.ai/api/v1';
    }

    const client = new OpenAI(clientOptions);

    const completion = await client.chat.completions.create({
      model: process.env.AI_MODEL || 'deepseek/deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 500
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content from AI response');
    }

    // Clean and parse JSON
    const cleanContent = content.replace(/```json?/g, '').trim();
    const scores = JSON.parse(cleanContent);
    
    return {
      questionIndex,
      scores
    };
  } catch (error) {
    console.error(`Error scoring answer ${questionIndex}:`, error);
    
    // Fallback to simulated scores
    const simulatedScore = generateSimulatedScore(qa);
    return {
      questionIndex,
      scores: {
        ...simulatedScore,
        feedback: "Error during evaluation - using simulated scores."
      }
    };
  }
}

function generateSimulatedScore(qa: QuestionAnswer): Omit<AnswerScore, 'feedback'> {
  // Generate realistic but varied scores based on answer length and quality indicators
  const answerLength = qa.answer.length;
  const hasTechnicalTerms = /\b(API|database|algorithm|framework|architecture|system|code|function|method|class)\b/i.test(qa.answer);
  const coversSuggestions = qa.suggested_points.some(point => 
    qa.answer.toLowerCase().includes(point.toLowerCase())
  );

  // Base score on answer length (very rough heuristic)
  let baseScore = Math.min(70, 30 + (answerLength / 10));
  
  // Adjust for technical content
  if (hasTechnicalTerms) baseScore += 10;
  
  // Adjust for covering suggested points
  if (coversSuggestions) baseScore += 15;

  // Add some randomness to make it realistic
  const randomness = Math.random() * 20 - 10; // -10 to +10
  baseScore = Math.max(40, Math.min(95, baseScore + randomness));

  return {
    technical_accuracy: Math.round(baseScore + (Math.random() * 10 - 5)),
    communication_clarity: Math.round(baseScore + (Math.random() * 10 - 5)),
    completeness: Math.round(baseScore + (coversSuggestions ? 5 : -5)),
    overall: Math.round(baseScore)
  };
}

export async function POST(req: NextRequest) {
  try {
    const { answers, metadata } = await req.json();

    if (!answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: "Invalid answers data" }, { status: 400 });
    }

    if (answers.length === 0) {
      return NextResponse.json({ error: "No answers to score" }, { status: 400 });
    }

    // Score each answer
    const scoringPromises = answers.map((qa: QuestionAnswer, index: number) => 
      scoreAnswerWithLLM(qa, index)
    );

    const results = await Promise.all(scoringPromises);

    // Calculate overall interview score
    const overallScore = Math.round(
      results.reduce((sum, result) => sum + result.scores.overall, 0) / results.length
    );

    // Calculate average scores per category
    const averages = {
      technical_accuracy: Math.round(
        results.reduce((sum, result) => sum + result.scores.technical_accuracy, 0) / results.length
      ),
      communication_clarity: Math.round(
        results.reduce((sum, result) => sum + result.scores.communication_clarity, 0) / results.length
      ),
      completeness: Math.round(
        results.reduce((sum, result) => sum + result.scores.completeness, 0) / results.length
      ),
      overall: overallScore
    };

    const analyticsSaveResult = await saveInterviewForAnalytics({
      answers,
      results,
      averages,
      overallScore,
      metadata,
      authorizationHeader: req.headers.get('authorization')
    });

    return NextResponse.json({ 
      success: true, 
      scores: results,
      averages,
      summary: {
        totalQuestions: results.length,
        overallScore,
        performance: getPerformanceRating(overallScore)
      },
      analyticsSaved: analyticsSaveResult.saved,
      analyticsSaveError: analyticsSaveResult.saved ? undefined : analyticsSaveResult.error
    });

  } catch (error) {
    console.error("Answer scoring error:", error);
    return NextResponse.json({ error: "Failed to score answers" }, { status: 500 });
  }
}

function getPerformanceRating(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Good";
  if (score >= 70) return "Satisfactory";
  if (score >= 60) return "Needs Improvement";
  return "Poor";
}
