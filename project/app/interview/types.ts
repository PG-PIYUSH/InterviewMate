export interface QuestionData {
  question: string;
  suggested_points: string[];
}

export interface AnswerData {
  questionIndex: number;
  question: string;
  suggested_points: string[];
  answer: string;
  timestamp: number;
}

export interface AnswerScore {
  technical_accuracy: number;
  communication_clarity: number;
  completeness: number;
  overall: number;
  feedback: string;
}

export interface ScoreResult {
  questionIndex: number;
  scores: AnswerScore;
}

export interface ScoreSummary {
  totalQuestions: number;
  overallScore: number;
  performance: string;
}

export interface ScoreResponse {
  success: true;
  scores: ScoreResult[];
  averages: any;
  summary: ScoreSummary;
  analyticsSaved?: boolean;
  analyticsSaveError?: string;
}

export interface StoredUser {
  id?: string;
  name?: string;
  token?: string;
}

export interface StoredMetadata {
  jobTitle?: string;
  jobDescription?: string;
  [key: string]: any;
}
