'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  User, 
  Upload, 
  Building2, 
  TrendingUp, 
  MessageSquare, 
  Target,
  Award,
  Calendar,
  Clock,
  Star,
  Trophy,
  Flame,
  Users,
  CheckCircle,
  AlertCircle,
  BarChart3,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface UserProfile {
  user: {
    fullName: string;
    email: string;
  };
  skills?: string[];
  preferences?: {
    targetCompanies?: string[];
    targetRoles?: string[];
  };
  workExperienceYears?: number;
  headline?: string;
  bio?: string;
  resumeUrl?: string;
  resumeKey?: string;
  college?: string;
}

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

export default function CandidateDashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authName, setAuthName] = useState('Candidate');
  const router = useRouter();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const storedUser = localStorage.getItem('user');
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      const authFullName = parsedUser?.fullName || parsedUser?.name || 'Candidate';
      setAuthName(authFullName);

      const token = parsedUser?.token || null;

      if (!token) {
        router.push('/signin');
        return;
      }

      // Fetch profile and analytics in parallel
      const [profileResponse, analyticsResponse] = await Promise.all([
        fetch('http://localhost:4000/api/student-profile/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }),
        fetch('http://localhost:4000/api/analytics/career', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      ]);

      if (profileResponse.status === 401 || analyticsResponse.status === 401) {
        router.push('/signin');
        return;
      }

      const profileData = await profileResponse.json();
      const analyticsData = await analyticsResponse.json();

      if (!profileResponse.ok || !profileData.profile) {
        throw new Error('Failed to fetch profile');
      }

      if (!analyticsResponse.ok || !analyticsData.ok) {
        throw new Error(analyticsData.error || 'Failed to fetch analytics');
      }

      setProfile(profileData.profile);
      setAnalytics(analyticsData.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTimePracticed = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const getDisplayName = () => {
    const name = profile?.user?.fullName || authName || 'Candidate';
    return typeof name === 'string' && name.trim().length > 0 ? name : 'Candidate';
  };

  const getFirstName = () => getDisplayName().split(' ')[0];

  const getInitials = () =>
    getDisplayName()
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-gray-600">Loading your dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Unable to Load Dashboard
              </h2>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={fetchDashboardData} variant="outline">
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const user = profile!;
  const data = analytics!;
  const displayName = getDisplayName();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {getFirstName()}!</h1>
          <p className="text-gray-600 mt-2">Track your progress and continue your interview preparation journey</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Profile Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Profile Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold text-xl">
                        {getInitials()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{displayName}</h3>
                      <p className="text-sm text-gray-600">{user.college || 'Student'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Upload className="h-8 w-8 text-green-500" />
                    <div>
                      <p className="font-medium text-gray-900">Resume</p>
                      <p className="text-sm text-green-600">
                        {user.resumeUrl ? 'Uploaded' : 'Not uploaded'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Building2 className="h-8 w-8 text-violet-500" />
                    <div>
                      <p className="font-medium text-gray-900">Target Companies</p>
                      <p className="text-sm text-gray-600">
                        {user.preferences?.targetCompanies?.slice(0, 3).join(', ') || 'Not set'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Career Readiness Score */}
            <Card>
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
                    <p className="text-gray-600">Job Ready</p>
                    <Progress value={data.careerReadinessScore} className="mt-4" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <MessageSquare className="h-8 w-8 text-blue-600 mx-auto mb-2" />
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

            {/* Recent Mock Interviews */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <MessageSquare className="h-5 w-5 mr-2" />
                    Recent Mock Interviews
                  </CardTitle>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/ai-interviews">View All</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {data.recentInterviews.length > 0 ? (
                  <div className="space-y-4">
                    {data.recentInterviews.slice(0, 3).map((interview) => (
                      <div key={interview.id} className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{interview.role}</p>
                            <p className="text-sm text-gray-600">{interview.type} • {interview.level}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-green-600">{interview.score}%</Badge>
                          <p className="text-sm text-gray-600 mt-1">{formatDate(interview.date)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No interviews completed yet</p>
                    <Button className="mt-4" asChild>
                      <Link href="/ai-interviews">Start Your First Interview</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Skill Gaps */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Areas for Improvement
                </CardTitle>
                <CardDescription>Areas that need improvement based on your recent interviews</CardDescription>
              </CardHeader>
              <CardContent>
                {data.areasForImprovement.length > 0 ? (
                  <div className="space-y-4">
                    {data.areasForImprovement.map((area, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <AlertCircle className="h-5 w-5 text-red-500" />
                          <div>
                            <p className="font-semibold text-red-900">{area.skill}</p>
                            <p className="text-sm text-red-600">{area.description}</p>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          Practice Now
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <p className="text-gray-600">Great job! No major skill gaps identified.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" asChild>
                  <Link href="/ai-interviews/start">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Start Mock Interview
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/resume-builder">
                    <Upload className="h-4 w-4 mr-2" />
                    Update Resume
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/analytics">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    View Analytics
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Stats Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="h-5 w-5 mr-2" />
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <MessageSquare className="h-6 w-6 text-blue-500" />
                    <div>
                      <p className="font-semibold">Interviews Completed</p>
                      <p className="text-sm text-gray-600">Total sessions</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-500">{data.stats.interviewsCompleted}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Clock className="h-6 w-6 text-green-500" />
                    <div>
                      <p className="font-semibold">Time Practiced</p>
                      <p className="text-sm text-gray-600">Total practice time</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-500">{formatTimePracticed(data.stats.timePracticed)}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-6 w-6 text-purple-500" />
                    <div>
                      <p className="font-semibold">Average Score</p>
                      <p className="text-sm text-gray-600">Overall performance</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-purple-500">{data.stats.averageScore}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skill Strengths */}
            {data.skillStrengths.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Star className="h-5 w-5 mr-2" />
                    Skill Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {data.skillStrengths.map((strength, index) => (
                    <div key={index} className="p-3 bg-green-50 rounded-lg">
                      <p className="font-semibold text-green-900">{strength.skill}</p>
                      <p className="text-sm text-green-600">{strength.description}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}