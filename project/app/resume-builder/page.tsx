'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as React from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DragDropUpload } from '@/components/ui/drag-drop-upload';
import { LoadingSpinner } from '@/components/loading-spinner';
import Skeleton from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';
import OnboardingModal from '@/components/onboarding-modal';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { 
  Upload, 
  FileText, 
  Target,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Zap,
  Download,
  Eye,
  BarChart3,
  Search,
  Lightbulb,
  Award,
  AlertTriangle,
  RefreshCw,
  FileCheck,
  Sparkles
} from 'lucide-react';

interface DetailedAnalysis {
  overall_score: number;
  job_match_score: number;
  ats_compatibility: number;
  impact_score: number;
  content_clarity: number;
  
  // Detailed breakdowns
  present_skills: string[];
  missing_keywords: string[];
  strong_points: string[];
  improvement_areas: string[];
  
  // Specific suggestions
  actionable_suggestions: {
    original: string;
    suggestion: string;
    category: string;
  }[];
  
  // Role-specific advice
  role_specific_advice: string[];
  
  // Detailed metrics
  metrics: {
    action_verbs_count: number;
    quantifiable_results_count: number;
    total_bullet_points: number;
    avg_bullet_length: number;
    grammar_issues: number;
  };
  
  is_demo?: boolean;
}

export default function ResumeAnalyzer() {
  const { user } = useAuth();
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DetailedAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDemoFallback, setIsDemoFallback] = useState(false);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setAnalysis(null);
  };

  // Onboarding modal shown once per session
  const [showOnboarding, setShowOnboarding] = useState(false);
  useEffect(() => {
    try {
      const seen = sessionStorage.getItem('seenResumeOnboarding');
      if (!seen) {
        setShowOnboarding(true);
        sessionStorage.setItem('seenResumeOnboarding', '1');
      }
    } catch (e) {
      // ignore sessionStorage errors
    }
  }, []);

  const analyzeResume = async () => {
    if (!file) {
      setError('Please upload a resume file');
      return;
    }

    if (!jobDescription.trim()) {
      setError('Please provide a job description for better analysis');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jobDescription', jobDescription);
      formData.append('targetRole', targetRole);

      // Use Next.js internal API route which calls Gemini server-side
      const response = await fetch(`/api/analyze-resume-detailed`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        // capture body (JSON or text) for better debugging
        const contentType = response.headers.get('content-type') || '';
        let bodyText = '';
        try {
          bodyText = contentType.includes('application/json') ? JSON.stringify(await response.json()) : await response.text();
        } catch (e) {
          bodyText = `Could not read body: ${e}`;
        }
        throw new Error(`Analysis failed: ${response.status} - ${bodyText}`);
      }

      const result = await response.json();
      if (result.error || result.is_demo) {
        if (result.error) {
          console.warn('Resume analysis API returned error:', result.error);
          setError(`Analysis failed: ${result.error}. Showing demo fallback results.`);
        } else {
          setError('Resume analysis is running in demo fallback mode. Results are sample data.');
        }
        setIsDemoFallback(true);
        setAnalysis(result.is_demo ? result : getDemoAnalysis());
      } else {
        setAnalysis(result);
        setIsDemoFallback(false);
        toast({ title: 'Analysis complete', description: 'Your resume analysis is ready.' });
      }
    } catch (err) {
      console.error('Resume analysis error:', err);
      setError(`Analysis failed: ${err instanceof Error ? err.message : 'Unknown error'}. Showing demo fallback results.`);
      setIsDemoFallback(true);
      setAnalysis(getDemoAnalysis());
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAnalyzer = () => {
    setFile(null);
    setJobDescription('');
    setTargetRole('');
    setAnalysis(null);
    setError(null);
    setIsDemoFallback(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400';
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-50 dark:bg-green-900/20';
    if (score >= 60) return 'bg-yellow-50 dark:bg-yellow-900/20';
    return 'bg-red-50 dark:bg-red-900/20';
  };

  // Render area for file upload / sign-in prompt / uploaded state
  const fileArea = (() => {
    if (!file) {
      if (!user) {
        return (
          <div className="space-y-6 text-center py-12">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Sign in to analyze resumes</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">You need to be signed in to upload a resume and run the analysis.</p>
            <div className="flex justify-center gap-3">
              <Button onClick={() => router.push('/signin')} className="bg-gradient-to-r from-blue-600 to-violet-600">
                Go to login
              </Button>
              <Button variant="outline" onClick={() => router.push('/signup')}>Create account</Button>
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-6">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-semibold bg-gradient-to-r from-white via-blue-200 to-violet-200 bg-clip-text text-transparent mb-3">
              Upload Your Resume
            </h3>
            <p className="text-blue-100/80 text-lg mb-4">
              Upload your resume to get detailed analysis and improvement suggestions
            </p>
            <div className="mt-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowOnboarding(true)}
                className="text-blue-300 hover:text-blue-200 hover:bg-blue-500/10 transition-colors"
              >
                Need help?
              </Button>
            </div>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <div className="relative backdrop-blur-lg bg-white/70 dark:bg-gray-800/70 rounded-2xl p-8 shadow-xl border border-violet-100/50 dark:border-violet-500/10 transition-all duration-300 hover:shadow-violet-200/20 hover:shadow-2xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 via-transparent to-blue-50/50 dark:from-violet-900/20 dark:to-blue-900/20 rounded-2xl" />
                  
                  <div className="relative z-10">
                    {/* Existing DragDropUpload component */}
                    <DragDropUpload
                      onFileSelect={handleFileSelect}
                      className="transition-transform hover:scale-[1.01] active:scale-[0.99]"
                    />
                  </div>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent>We recommend PDF for best formatting. Keep file size under 10MB.</TooltipContent>
          </Tooltip>

          {error && (
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}
        </div>
      );
    }

    // file is present: show uploaded state
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Resume Uploaded Successfully</h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">File: {file.name}</p>
        </div>

        {/* Job Description Input */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="targetRole">Target Role (Optional)</Label>
            <Input id="targetRole" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g., Software Engineer, Product Manager" className="mt-1" />
          </div>

          <div>
            <Label htmlFor="jobDescription">Job Description *</Label>
            <Textarea id="jobDescription" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste the job description here for better analysis and matching..." className="mt-1 min-h-[120px]" required />
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Providing a job description enables job-specific matching and keyword analysis</p>
          </div>
        </div>

        {isAnalyzing ? (
          <div className="space-y-4">
            <div className="h-8 w-2/3 rounded-lg bg-gradient-to-r from-violet-100 via-blue-100 to-violet-100 dark:from-violet-800 dark:via-blue-800 dark:to-violet-800 animate-pulse" />
            <div className="h-32 rounded-lg bg-gradient-to-r from-violet-100 via-blue-100 to-violet-100 dark:from-violet-800 dark:via-blue-800 dark:to-violet-800 animate-pulse" />
          </div>
        ) : (
          <div className="flex justify-center space-x-4">
            <Button 
              onClick={analyzeResume} 
              className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700" 
              disabled={!jobDescription.trim()}
            >
              <Search className="h-4 w-4 mr-2" />Analyze Resume
            </Button>
            <Button onClick={resetAnalyzer} variant="outline">
              Upload Different File
            </Button>
          </div>
        )}
      </div>
    );
  })();

  if (analysis) {
    return (
      <TooltipProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
          <OnboardingModal open={showOnboarding} onOpenChange={setShowOnboarding} />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent">
              Resume Analyzer
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Comprehensive analysis of your resume against the job requirements
            </p>
            {isDemoFallback && (
              <div className="mt-4 inline-flex items-center rounded-full border border-yellow-300 bg-yellow-50 px-4 py-2 text-sm text-yellow-800 dark:border-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-200">
                <span className="font-medium">Demo fallback enabled:</span>
                <span className="ml-2">Real analysis could not be completed, so sample results are shown.</span>
              </div>
            )}
          </div>

          {/* Overall Score */}
          <Card className="mb-8 border-0 shadow-xl dark:bg-gray-800">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <div className={`text-6xl font-bold mb-2 ${getScoreColor(analysis.overall_score)}`}>
                  {analysis.overall_score}%
                </div>
                <p className="text-xl text-gray-600 dark:text-gray-300">Overall Match Score</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className={`text-center p-4 rounded-lg ${getScoreBg(analysis.job_match_score)}`}>
                  <Target className="h-8 w-8 mx-auto mb-2 text-blue-600 dark:text-blue-400" />
                  <div className={`text-3xl font-bold mb-1 ${getScoreColor(analysis.job_match_score)}`}>
                    {analysis.job_match_score}%
                  </div>
                  <div className="text-sm font-medium">Job Match</div>
                </div>
                
                <div className={`text-center p-4 rounded-lg ${getScoreBg(analysis.ats_compatibility)}`}>
                  <FileText className="h-8 w-8 mx-auto mb-2 text-green-600 dark:text-green-400" />
                  <div className={`text-3xl font-bold mb-1 ${getScoreColor(analysis.ats_compatibility)}`}>
                    {analysis.ats_compatibility}%
                  </div>
                  <div className="text-sm font-medium">ATS Compatible</div>
                </div>
                
                <div className={`text-center p-4 rounded-lg ${getScoreBg(analysis.impact_score)}`}>
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-violet-600 dark:text-violet-400" />
                  <div className={`text-3xl font-bold mb-1 ${getScoreColor(analysis.impact_score)}`}>
                    {analysis.impact_score}%
                  </div>
                  <div className="text-sm font-medium">Impact & Results</div>
                </div>
                
                <div className={`text-center p-4 rounded-lg ${getScoreBg(analysis.content_clarity)}`}>
                  <Eye className="h-8 w-8 mx-auto mb-2 text-orange-600 dark:text-orange-400" />
                  <div className={`text-3xl font-bold mb-1 ${getScoreColor(analysis.content_clarity)}`}>
                    {analysis.content_clarity}%
                  </div>
                  <div className="text-sm font-medium">Content & Clarity</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Analysis Tabs */}
          <Tabs defaultValue="skills" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="skills">Skills Analysis</TabsTrigger>
              <TabsTrigger value="feedback">Feedback</TabsTrigger>
              <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
              <TabsTrigger value="metrics">Metrics</TabsTrigger>
            </TabsList>

            <TabsContent value="skills" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="relative overflow-hidden border-0 backdrop-blur-sm bg-white/70 dark:bg-gray-800/70 shadow-xl transition-all duration-300 hover:shadow-green-200/20 hover:scale-[1.02] group">
                  <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 via-transparent to-blue-50/50 dark:from-green-900/20 dark:to-blue-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/50 dark:to-emerald-900/50 mr-2 group-hover:scale-110 transition-transform duration-300">
                        <CheckCircle className="h-5 w-5 text-green-700 dark:text-green-300" />
                      </div>
                      <span className="bg-gradient-to-r from-green-700 to-emerald-700 dark:from-green-300 dark:to-emerald-300 bg-clip-text text-transparent">
                        Present Skills ({analysis.present_skills.length})
                      </span>
                    </CardTitle>
                    <CardDescription className="text-gray-600 dark:text-gray-400">Skills from your resume that match the job requirements</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {analysis.present_skills.map((skill, index) => (
                        <Badge 
                          key={index} 
                          className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 dark:from-green-900/30 dark:to-emerald-900/30 dark:text-green-300 transition-all duration-300 hover:scale-105"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="relative overflow-hidden border-0 backdrop-blur-sm bg-white/70 dark:bg-gray-800/70 shadow-xl transition-all duration-300 hover:shadow-red-200/20 hover:scale-[1.02] group">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-50/50 via-transparent to-orange-50/50 dark:from-red-900/20 dark:to-orange-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-red-100 to-orange-100 dark:from-red-900/50 dark:to-orange-900/50 mr-2 group-hover:scale-110 transition-transform duration-300">
                        <AlertCircle className="h-5 w-5 text-red-700 dark:text-red-300" />
                      </div>
                      <span className="bg-gradient-to-r from-red-700 to-orange-700 dark:from-red-300 dark:to-orange-300 bg-clip-text text-transparent">
                        Missing Keywords ({analysis.missing_keywords.length})
                      </span>
                    </CardTitle>
                    <CardDescription className="text-gray-600 dark:text-gray-400">Important skills from the job description missing from your resume</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {analysis.missing_keywords.map((keyword, index) => (
                        <Badge 
                          key={index} 
                          variant="destructive" 
                          className="bg-gradient-to-r from-red-100 to-orange-100 text-red-800 dark:from-red-900/30 dark:to-orange-900/30 dark:text-red-300 transition-all duration-300 hover:scale-105"
                        >
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="feedback" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center text-green-700 dark:text-green-300">
                      <Award className="h-5 w-5 mr-2" />
                      Strengths
                    </CardTitle>
                    <CardDescription>What your resume does well</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {analysis.strong_points.map((point, index) => (
                        <li key={index} className="flex items-start">
                          <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700 dark:text-gray-300">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center text-orange-700 dark:text-orange-300">
                      <AlertTriangle className="h-5 w-5 mr-2" />
                      Areas for Improvement
                    </CardTitle>
                    <CardDescription>Where your resume can be enhanced</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {analysis.improvement_areas.map((area, index) => (
                        <li key={index} className="flex items-start">
                          <AlertTriangle className="h-5 w-5 text-orange-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700 dark:text-gray-300">{area}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* Role-Specific Advice */}
              {analysis.role_specific_advice.length > 0 && (
                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardHeader>
                    <CardTitle className="flex items-center text-blue-700 dark:text-blue-300">
                      <Target className="h-5 w-5 mr-2" />
                      Role-Specific Advice
                    </CardTitle>
                    <CardDescription>Tailored recommendations for your target role</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {analysis.role_specific_advice.map((advice, index) => (
                        <li key={index} className="flex items-start">
                          <Lightbulb className="h-5 w-5 text-blue-500 mr-3 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700 dark:text-gray-300">{advice}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="suggestions" className="space-y-6">
              <Card className="border-0 shadow-lg dark:bg-gray-800">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Zap className="h-5 w-5 mr-2" />
                    Actionable Suggestions
                  </CardTitle>
                  <CardDescription>Specific improvements with before/after examples</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {analysis.actionable_suggestions.map((suggestion, index) => (
                      <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        <div className="flex items-center mb-3">
                          <Badge variant="outline" className="mr-2">{suggestion.category}</Badge>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <h5 className="font-medium text-red-700 dark:text-red-300 mb-2">Original:</h5>
                            <p className="text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded border-l-4 border-red-500">
                              {suggestion.original}
                            </p>
                          </div>
                          <div>
                            <h5 className="font-medium text-green-700 dark:text-green-300 mb-2">Suggested:</h5>
                            <p className="text-sm bg-green-50 dark:bg-green-900/20 p-3 rounded border-l-4 border-green-500">
                              {suggestion.suggestion}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="metrics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardContent className="p-6 text-center">
                    <BarChart3 className="h-12 w-12 text-blue-600 dark:text-blue-400 mx-auto mb-4" />
                    <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                      {analysis.metrics.action_verbs_count}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Strong Action Verbs</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardContent className="p-6 text-center">
                    <TrendingUp className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                      {analysis.metrics.quantifiable_results_count}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Quantifiable Results</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardContent className="p-6 text-center">
                    <FileText className="h-12 w-12 text-violet-600 dark:text-violet-400 mx-auto mb-4" />
                    <div className="text-3xl font-bold text-violet-600 dark:text-violet-400 mb-2">
                      {analysis.metrics.total_bullet_points}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Bullet Points</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardContent className="p-6 text-center">
                    <Eye className="h-12 w-12 text-orange-600 dark:text-orange-400 mx-auto mb-4" />
                    <div className="text-3xl font-bold text-orange-600 dark:text-orange-400 mb-2">
                      {analysis.metrics.avg_bullet_length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Avg. Bullet Length</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardContent className="p-6 text-center">
                    <AlertCircle className="h-12 w-12 text-red-600 dark:text-red-400 mx-auto mb-4" />
                    <div className="text-3xl font-bold text-red-600 dark:text-red-400 mb-2">
                      {analysis.metrics.grammar_issues}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Grammar Issues</div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4 mt-8">
            <Button onClick={resetAnalyzer} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Analyze Another Resume
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-violet-600">
              <Download className="h-4 w-4 mr-2" />
              Download Full Report
            </Button>
          </div>
        </div>
      </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-gray-900 via-gray-900 to-black">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-violet-500/10 to-purple-500/10 animate-gradient" />
        
        {/* Floating orbs with glow */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-r from-blue-500/20 to-violet-500/20 rounded-full filter blur-3xl animate-float opacity-70" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-r from-violet-500/20 to-purple-500/20 rounded-full filter blur-3xl animate-float-delayed opacity-70" />
        
        {/* Grid pattern with enhanced opacity */}
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none" />
        {/* Floating orbs with glow */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-r from-blue-500/20 to-violet-500/20 rounded-full filter blur-3xl animate-float opacity-70" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-r from-violet-500/20 to-purple-500/20 rounded-full filter blur-3xl animate-float-delayed opacity-70" />
        
        {/* Grid pattern with enhanced opacity */}
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.03] pointer-events-none" />
        
        <OnboardingModal open={showOnboarding} onOpenChange={setShowOnboarding} />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Enhanced Header with stronger gradient */}
          <div className="text-center mb-16 relative">
            {/* Glowing accent */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/10 to-transparent dark:via-blue-400/10 blur-3xl -z-10" />
            
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-blue-200 to-violet-200 bg-clip-text text-transparent mb-8 tracking-tight">
              AI Resume Analyzer
            </h1>
            <p className="text-xl text-blue-100/80 max-w-3xl mx-auto backdrop-blur-sm leading-relaxed">
              Get comprehensive analysis of your resume with job-specific matching, ATS compatibility, and actionable improvement suggestions.
            </p>
          </div>
          
          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {[
              {
                icon: <Target className="h-6 w-6" />,
                title: "Job Match Score",
                description: "Analyze alignment with specific job requirements"
              },
              {
                icon: <FileCheck className="h-6 w-6" />,
                title: "ATS Compatibility",
                description: "Ensure your resume passes tracking systems"
              },
              {
                icon: <TrendingUp className="h-6 w-6" />,
                title: "Impact Analysis",
                description: "Measure quantifiable results and achievements"
              },
              {
                icon: <Sparkles className="h-6 w-6" />,
                title: "Smart Suggestions",
                description: "Get actionable improvement recommendations"
              }
            ].map((feature, index) => (
              <Card key={index} className="group relative overflow-hidden border border-blue-100/20 dark:border-blue-900/20 backdrop-blur-xl bg-white/10 dark:bg-gray-800/10 shadow-2xl">
                {/* Card gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Corner accent */}
                <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-br from-blue-500/20 to-transparent rounded-full blur-2xl transform -translate-x-1/2 -translate-y-1/2 group-hover:scale-150 transition-transform duration-700" />
                
                <CardContent className="relative z-10 p-8 text-center">
                  <div className="mb-6 transform group-hover:scale-110 transition-transform duration-300">
                    <div className="mx-auto w-14 h-14 flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-500/20 backdrop-blur-xl">
                      {React.cloneElement(feature.icon, { className: "text-blue-400" })}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-blue-100/70">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

        <Card className="relative overflow-hidden border border-blue-100/20 dark:border-blue-900/20 backdrop-blur-xl bg-white/10 dark:bg-gray-800/10 shadow-2xl group">
          {/* Card gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Animated corner accents */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-transparent rounded-full blur-2xl transform -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-violet-500/20 to-transparent rounded-full blur-2xl transform translate-x-1/2 translate-y-1/2" />
          
          <CardContent className="relative z-10 p-8">
            {fileArea}
          </CardContent>
        </Card>


      </div>
    </div>
    </TooltipProvider>
  );
}

// Demo data for development/fallback
function getDemoAnalysis(): DetailedAnalysis {
  return {
    overall_score: 78,
    job_match_score: 82,
    ats_compatibility: 85,
    impact_score: 68,
    content_clarity: 76,
    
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