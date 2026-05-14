'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Mic, 
  MicOff,
  MessageSquare,
  Clock,
  Target,
  TrendingUp
} from 'lucide-react';

const demoQuestions = [
  {
    id: 1,
    question: "Tell me about yourself and why you're interested in this role.",
    type: "Behavioral",
    difficulty: "Easy",
    tips: "Keep it concise, focus on relevant experience, and connect to the role"
  },
  {
    id: 2,
    question: "Describe a challenging project you worked on and how you overcame obstacles.",
    type: "Behavioral",
    difficulty: "Medium",
    tips: "Use the STAR method: Situation, Task, Action, Result"
  },
  {
    id: 3,
    question: "How would you design a URL shortener like bit.ly?",
    type: "Technical",
    difficulty: "Hard",
    tips: "Start with requirements, then discuss architecture, database design, and scaling"
  }
];

const demoFeedback = {
  overall_score: 78,
  communication: 85,
  technical_depth: 72,
  confidence: 80,
  areas_for_improvement: [
    "Provide more specific examples with quantifiable results",
    "Practice system design fundamentals",
    "Work on reducing filler words"
  ],
  strengths: [
    "Clear and articulate communication",
    "Good problem-solving approach",
    "Confident delivery"
  ]
};

export function MockInterviewDemo() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && !showFeedback) {
      interval = setInterval(() => {
        setTimer(timer => timer + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, showFeedback]);

  const startInterview = () => {
    setIsActive(true);
    setCurrentQuestion(0);
    setTimer(0);
    setShowFeedback(false);
  };

  const nextQuestion = () => {
    if (currentQuestion < demoQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowFeedback(true);
      setIsActive(false);
    }
  };

  const resetDemo = () => {
    setIsActive(false);
    setIsRecording(false);
    setShowFeedback(false);
    setCurrentQuestion(0);
    setTimer(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (showFeedback) {
    return (
      <Card className="border-2 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20">
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Interview Complete!
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Here's your AI-generated feedback
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                {demoFeedback.overall_score}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Overall Score</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                {demoFeedback.communication}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Communication</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-3xl font-bold text-violet-600 dark:text-violet-400 mb-1">
                {demoFeedback.confidence}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Confidence</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="font-semibold text-green-900 dark:text-green-100 mb-3">Strengths</h4>
              <ul className="space-y-2">
                {demoFeedback.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-orange-900 dark:text-orange-100 mb-3">Areas for Improvement</h4>
              <ul className="space-y-2">
                {demoFeedback.areas_for_improvement.map((area, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex justify-center">
            <Button onClick={resetDemo} variant="outline">
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isActive) {
    return (
      <Card className="border-2 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20">
        <CardContent className="p-8 text-center">
          <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <Play className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to Start Your Mock Interview?
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Experience our AI interviewer with 3 sample questions covering behavioral and technical topics.
          </p>
          <Button onClick={startInterview} size="lg" className="bg-gradient-to-r from-blue-600 to-violet-600">
            <Play className="h-5 w-5 mr-2" />
            Start Demo Interview
          </Button>
        </CardContent>
      </Card>
    );
  }

  const question = demoQuestions[currentQuestion];

  return (
    <Card className="border-2 border-blue-200 dark:border-blue-800">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Badge variant="outline">
              Question {currentQuestion + 1} of {demoQuestions.length}
            </Badge>
            <Badge className={`${
              question.difficulty === 'Easy' ? 'bg-green-600' :
              question.difficulty === 'Medium' ? 'bg-yellow-600' : 'bg-red-600'
            }`}>
              {question.difficulty}
            </Badge>
            <Badge variant="secondary">{question.type}</Badge>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="h-4 w-4" />
            <span>{formatTime(timer)}</span>
          </div>
        </div>

        {/* Question */}
        <div className="mb-6">
          <div className="flex items-start space-x-3 mb-4">
            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center flex-shrink-0">
              <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">AI Interviewer</h4>
              <p className="text-gray-700 dark:text-gray-300 text-lg">{question.question}</p>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-2">
            <Target className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
            <div>
              <h5 className="font-medium text-yellow-900 dark:text-yellow-100 mb-1">Tip</h5>
              <p className="text-sm text-yellow-800 dark:text-yellow-200">{question.tips}</p>
            </div>
          </div>
        </div>

        {/* Recording Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              onClick={() => setIsRecording(!isRecording)}
              className={`${
                isRecording 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {isRecording ? (
                <>
                  <MicOff className="h-4 w-4 mr-2" />
                  Stop Recording
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  Start Recording
                </>
              )}
            </Button>
            {isRecording && (
              <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
                <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Recording...</span>
              </div>
            )}
          </div>
          
          <Button onClick={nextQuestion} variant="outline">
            {currentQuestion < demoQuestions.length - 1 ? 'Next Question' : 'Finish Interview'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}