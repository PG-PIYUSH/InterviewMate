'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  BarChart3,
  TrendingUp,
  Target,
  Award,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Eye,
  Brain,
  Users,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface AnalyticsData {
  careerReadinessScore: number;
  skillScores: {
    communication: number;
    technical: number;
    leadership: number;
  };
  stats: {
    interviewsCompleted: number;
    averageScore: number;
    timePracticed: number;
    improvement?: number;
  };
  skillStrengths: Array<{
    skill: string;
    description: string;
    score: number;
  }>;
  areasForImprovement: Array<{
    skill: string;
    description: string;
    score: number;
  }>;
  recentInterviews: Array<{
    id: string;
    role: string;
    level: string;
    score: number;
    date: string;
    type: string;
  }>;
}

export default function CareerAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('user')
        ? JSON.parse(localStorage.getItem('user')!).token
        : null;

      if (!token) {
        setError('Please sign in to view your analytics');
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:4000/api/analytics/career', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401) {
        window.location.href = '/signin';
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Failed to fetch analytics');
      }

      setAnalytics(data.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics');
      console.error('Analytics fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background dark:bg-gray-900 surface-gradient py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-gray-600 dark:text-gray-300">Loading your analytics...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background dark:bg-gray-900 surface-gradient py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Unable to Load Analytics
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">{error}</p>
              <Button onClick={fetchAnalytics} variant="outline">
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const data = analytics!;

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900 surface-gradient py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Career Analytics
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
            Track your interview performance, identify skill gaps, and get personalized recommendations to accelerate your career growth.
          </p>
          <Button size="lg" className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700">
            <Eye className="mr-2 h-5 w-5" />
            View My Analytics
          </Button>
        </div>

        {/* Sample Analytics Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {/* Career Readiness Score */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg dark:bg-gray-800">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Career Readiness Score
                </CardTitle>
                <CardDescription>Your overall job readiness based on interview performance and skills</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-blue-600 mb-2">{data.careerReadinessScore}%</div>
                    <p className="text-gray-600 dark:text-gray-300">
                      {data.careerReadinessScore >= 80 ? 'Job Ready' :
                       data.careerReadinessScore >= 60 ? 'Good Progress' :
                       data.careerReadinessScore >= 40 ? 'Needs Improvement' : 'Getting Started'}
                    </p>
                    <Progress value={data.careerReadinessScore} className="mt-4" />
                    {data.stats.improvement && data.stats.improvement !== 0 && (
                      <p className={`text-sm mt-2 ${data.stats.improvement > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {data.stats.improvement > 0 ? '+' : ''}{data.stats.improvement}% improvement trend
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <Brain className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <p className="font-semibold text-blue-900">Communication</p>
                      <p className="text-2xl font-bold text-blue-600">{data.skillScores.communication}%</p>
                    </div>

                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <p className="font-semibold text-green-900">Technical Skills</p>
                      <p className="text-2xl font-bold text-green-600">{data.skillScores.technical}%</p>
                    </div>

                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <Award className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                      <p className="font-semibold text-orange-900">Leadership</p>
                      <p className="text-2xl font-bold text-orange-600">{data.skillScores.leadership}%</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="space-y-6">
            <Card className="border-0 shadow-lg dark:bg-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Interviews Completed</p>
                    <p className="text-3xl font-bold text-blue-600">{data.stats.interviewsCompleted}</p>
                    <p className="text-sm text-green-600">Total completed</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg dark:bg-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg. Score</p>
                    <p className="text-3xl font-bold text-green-600">{data.stats.averageScore}%</p>
                    <p className="text-sm text-green-600">Across all interviews</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg dark:bg-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Time Practiced</p>
                    <p className="text-3xl font-bold text-violet-600">{Math.round(data.stats.timePracticed / 60 * 10) / 10}h</p>
                    <p className="text-sm text-violet-600">Total practice time</p>
                  </div>
                  <Clock className="h-8 w-8 text-violet-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Skill Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          <Card className="border-0 shadow-lg dark:bg-gray-800">
            <CardHeader>
              <CardTitle>Skill Strengths</CardTitle>
              <CardDescription>Areas where you excel</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.skillStrengths.length > 0 ? (
                data.skillStrengths.map((strength, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="font-semibold text-green-900">{strength.skill}</p>
                        <p className="text-sm text-green-600">{strength.description}</p>
                      </div>
                    </div>
                    <Badge className="bg-green-600">{strength.score}%</Badge>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Complete more interviews to see your skill strengths</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg dark:bg-gray-800">
            <CardHeader>
              <CardTitle>Areas for Improvement</CardTitle>
              <CardDescription>Skills that need more practice</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.areasForImprovement.length > 0 ? (
                data.areasForImprovement.map((area, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <AlertCircle className="h-5 w-5 text-red-500" />
                      <div>
                        <p className="font-semibold text-red-900">{area.skill}</p>
                        <p className="text-sm text-red-600">{area.description}</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline" className="ml-2">
                      Practice Now
                    </Button>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Great job! No major areas need improvement yet</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Interviews */}
        {data.recentInterviews.length > 0 && (
          <div className="mb-16">
            <Card className="border-0 shadow-lg dark:bg-gray-800">
              <CardHeader>
                <CardTitle>Recent Interview Performance</CardTitle>
                <CardDescription>Your latest interview results</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.recentInterviews.map((interview) => (
                    <div key={interview.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-blue-600">{interview.score}%</p>
                          <p className="text-sm text-gray-500">Score</p>
                        </div>
                        <div>
                          <p className="font-semibold">{interview.role}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {interview.level} • {interview.type} • {new Date(interview.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <Card className="border-0 shadow-lg dark:bg-gray-800">
            <CardHeader>
              <BarChart3 className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle>Performance Tracking</CardTitle>
              <CardDescription>
                Monitor your progress over time with detailed performance metrics and trend analysis.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 shadow-lg dark:bg-gray-800">
            <CardHeader>
              <Target className="h-12 w-12 text-green-600 mb-4" />
              <CardTitle>Skill Gap Analysis</CardTitle>
              <CardDescription>
                Identify specific areas for improvement and get personalized practice recommendations.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 shadow-lg dark:bg-gray-800">
            <CardHeader>
              <Users className="h-12 w-12 text-violet-600 mb-4" />
              <CardTitle>Benchmarking</CardTitle>
              <CardDescription>
                Compare your performance with industry standards and successful candidates.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA */}
        <Card className="bg-gradient-to-r from-blue-50 to-violet-50 dark:from-blue-900/20 dark:to-violet-900/20 border-0">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Ready to Track Your Progress?
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Get detailed insights into your interview performance and accelerate your career growth.
            </p>
            <Link href="/ai-interviews">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700">
                Start Practicing Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}