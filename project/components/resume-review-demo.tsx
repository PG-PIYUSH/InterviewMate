'use client';

import { useState, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/loading-spinner';
import { DragDropUpload } from '@/components/ui/drag-drop-upload';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  Target,
  Zap,
  Download
} from 'lucide-react';

interface ResumeAnalysis {
  overall_score: number;
  ats_compatibility: number;
  content_quality: number;
  formatting: number;
  strengths: string[];
  improvements: string[];
  keywords_missing: string[];
  suggestions: string[];
}

export function ResumeReviewDemo() {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
  };

  const analyzeResume = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        throw new Error(`API Error: ${response.status}`);
      }

      const result = await response.json();
      
      // Validate the response structure
      if (!result || typeof result.overall_score !== 'number') {
        console.error('Invalid API response:', result);
        throw new Error('Invalid response format');
      }
      
      setAnalysis(result);
    } catch (err) {
      console.error('Resume analysis error:', err);
      setError(`Failed to analyze resume: ${err instanceof Error ? err.message : 'Unknown error'}. Please try again.`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetDemo = () => {
    setFile(null);
    setAnalysis(null);
    setError(null);
  };

  if (analysis) {
    return (
      <Card className="border-2 border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20">
        <CardContent className="p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Resume Analysis Complete!
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Here's your AI-powered resume review
            </p>
          </div>

          {/* Score Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                {analysis.overall_score}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Overall Score</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                {analysis.ats_compatibility}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">ATS Compatible</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-3xl font-bold text-violet-600 dark:text-violet-400 mb-1">
                {analysis.content_quality}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Content Quality</div>
            </div>
            <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-1">
                {analysis.formatting}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Formatting</div>
            </div>
          </div>

          {/* Detailed Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h4 className="font-semibold text-green-900 dark:text-green-100 mb-3 flex items-center">
                <CheckCircle className="h-5 w-5 mr-2" />
                Strengths
              </h4>
              <ul className="space-y-2">
                {analysis.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-orange-900 dark:text-orange-100 mb-3 flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                Areas for Improvement
              </h4>
              <ul className="space-y-2">
                {analysis.improvements.map((improvement, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-sm text-gray-700 dark:text-gray-300">{improvement}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Missing Keywords */}
          {analysis.keywords_missing.length > 0 && (
            <div className="mb-6">
              <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-3 flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Recommended Keywords
              </h4>
              <div className="flex flex-wrap gap-2">
                {analysis.keywords_missing.map((keyword, index) => (
                  <Badge key={index} variant="outline" className="text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Action Suggestions */}
          <div className="mb-6">
            <h4 className="font-semibold text-violet-900 dark:text-violet-100 mb-3 flex items-center">
              <Zap className="h-5 w-5 mr-2" />
              Action Items
            </h4>
            <ul className="space-y-2">
              {analysis.suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start">
                  <div className="w-2 h-2 bg-violet-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-center space-x-4">
            <Button onClick={resetDemo} variant="outline">
              Analyze Another Resume
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-violet-600">
              <Download className="h-4 w-4 mr-2" />
              Download Report
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-lg dark:bg-gray-800">
      <CardContent className="p-8">
        {!file ? (
          <div>
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Upload Your Resume
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Get instant AI-powered feedback on your resume's ATS compatibility, content quality, and formatting.
              </p>
            </div>
            
            <DragDropUpload
              onFileSelect={handleFileSelect}
              acceptedTypes={['.pdf', '.doc', '.docx']}
              maxSize={10}
            />
            
            {error && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Resume Ready for Analysis
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              File: {file.name}
            </p>
            
            {isAnalyzing ? (
              <div className="flex flex-col items-center space-y-4">
                <LoadingSpinner size="lg" />
                <p className="text-gray-600 dark:text-gray-300">
                  Analyzing your resume with AI...
                </p>
              </div>
            ) : (
              <div className="space-x-4">
                <Button onClick={analyzeResume} className="bg-gradient-to-r from-green-600 to-blue-600">
                  <Zap className="h-4 w-4 mr-2" />
                  Analyze Resume
                </Button>
                <Button onClick={resetDemo} variant="outline">
                  Upload Different File
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}