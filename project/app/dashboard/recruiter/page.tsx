'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Users, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  Download,
  Filter,
  Search,
  Star,
  Building2,
  BarChart3,
  FileText,
  Calendar,
  Award,
  Target,
  MessageSquare
} from 'lucide-react';
import Link from 'next/link';

export default function RecruiterDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Recruiter Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage candidates and track recruitment analytics</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Candidates Screened</p>
                  <p className="text-3xl font-bold text-blue-600">247</p>
                  <p className="text-sm text-green-600">+12% this week</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Shortlisted</p>
                  <p className="text-3xl font-bold text-green-600">89</p>
                  <p className="text-sm text-green-600">+8% this week</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Time Saved</p>
                  <p className="text-3xl font-bold text-violet-600">60%</p>
                  <p className="text-sm text-violet-600">vs manual screening</p>
                </div>
                <Clock className="h-8 w-8 text-violet-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg. Score</p>
                  <p className="text-3xl font-bold text-orange-600">78%</p>
                  <p className="text-sm text-orange-600">candidate quality</p>
                </div>
                <TrendingUp className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Ranked Shortlists */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Star className="h-5 w-5 mr-2" />
                    Top Candidates
                  </CardTitle>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Filter className="h-4 w-4 mr-2" />
                      Filter
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
                <CardDescription>AI-ranked candidates based on interview performance and skills</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Candidate</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>AI Score</TableHead>
                      <TableHead>Skills Match</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 font-semibold text-sm">AK</span>
                          </div>
                          <div>
                            <p className="font-semibold">Amit Kumar</p>
                            <p className="text-sm text-gray-600">NIT Delhi</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>Software Engineer</TableCell>
                      <TableCell>
                        <Badge className="bg-green-600">92%</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <div className="w-16 h-2 bg-gray-200 rounded-full">
                            <div className="w-14 h-2 bg-green-500 rounded-full"></div>
                          </div>
                          <span className="text-sm">88%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700">Interview Scheduled</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">View Profile</Button>
                      </TableCell>
                    </TableRow>
                    
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center">
                            <span className="text-violet-600 font-semibold text-sm">PS</span>
                          </div>
                          <div>
                            <p className="font-semibold">Priya Sharma</p>
                            <p className="text-sm text-gray-600">IIT Bombay</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>Product Manager</TableCell>
                      <TableCell>
                        <Badge className="bg-green-600">89%</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <div className="w-16 h-2 bg-gray-200 rounded-full">
                            <div className="w-13 h-2 bg-green-500 rounded-full"></div>
                          </div>
                          <span className="text-sm">85%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-green-100 text-green-700">Shortlisted</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">View Profile</Button>
                      </TableCell>
                    </TableRow>
                    
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-green-600 font-semibold text-sm">RG</span>
                          </div>
                          <div>
                            <p className="font-semibold">Rohit Gupta</p>
                            <p className="text-sm text-gray-600">BITS Pilani</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>Data Scientist</TableCell>
                      <TableCell>
                        <Badge className="bg-blue-600">86%</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <div className="w-16 h-2 bg-gray-200 rounded-full">
                            <div className="w-12 h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <span className="text-sm">82%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Under Review</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">View Profile</Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Analytics Dashboard */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Recruitment Analytics
                </CardTitle>
                <CardDescription>Insights into candidate performance and common skill gaps</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Screening Activity */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">Weekly Screening Activity</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Monday</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div className="w-16 h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <span className="text-sm">45</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Tuesday</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div className="w-12 h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <span className="text-sm">32</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Wednesday</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div className="w-18 h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <span className="text-sm">52</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Thursday</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div className="w-14 h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <span className="text-sm">38</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Friday</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div className="w-10 h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <span className="text-sm">28</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Common Skill Gaps */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">Common Skill Gaps</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <span className="text-sm font-medium text-red-900">System Design</span>
                        <Badge variant="destructive">68% need improvement</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                        <span className="text-sm font-medium text-orange-900">Leadership</span>
                        <Badge className="bg-orange-600">45% need improvement</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                        <span className="text-sm font-medium text-yellow-900">Communication</span>
                        <Badge className="bg-yellow-600">32% need improvement</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <span className="text-sm font-medium text-green-900">Technical Skills</span>
                        <Badge className="bg-green-600">78% proficient</Badge>
                      </div>
                    </div>
                  </div>
                </div>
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
                  <Link href="/candidates/search">
                    <Search className="h-4 w-4 mr-2" />
                    Search Candidates
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/reports/export">
                    <Download className="h-4 w-4 mr-2" />
                    Export Reports
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/interviews/schedule">
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Interviews
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Subscription Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Subscription Plan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-violet-50 rounded-lg">
                  <p className="font-semibold text-gray-900">Enterprise Plan</p>
                  <p className="text-2xl font-bold text-blue-600">₹4,999/month</p>
                  <p className="text-sm text-gray-600">Unlimited screening</p>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Candidates screened</span>
                    <span className="text-sm font-semibold">247 / Unlimited</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Reports exported</span>
                    <span className="text-sm font-semibold">12 / Unlimited</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Team members</span>
                    <span className="text-sm font-semibold">5 / 10</span>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full">
                  Manage Subscription
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Candidate shortlisted</p>
                    <p className="text-xs text-gray-600">Amit Kumar for SDE role</p>
                    <p className="text-xs text-gray-500">2 hours ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                  <FileText className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Report generated</p>
                    <p className="text-xs text-gray-600">Weekly screening summary</p>
                    <p className="text-xs text-gray-500">5 hours ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-violet-50 rounded-lg">
                  <Users className="h-5 w-5 text-violet-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Bulk screening completed</p>
                    <p className="text-xs text-gray-600">45 candidates processed</p>
                    <p className="text-xs text-gray-500">1 day ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}