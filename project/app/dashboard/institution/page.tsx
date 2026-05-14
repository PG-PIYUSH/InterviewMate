'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  GraduationCap, 
  TrendingUp, 
  Users, 
  Building2,
  BarChart3,
  Download,
  UserPlus,
  Settings,
  Calendar,
  Award,
  Target,
  MessageSquare,
  FileText,
  Clock,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';

export default function InstitutionDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Institution Dashboard</h1>
          <p className="text-gray-600 mt-2">NIT Delhi - Placement Analytics & Student Management</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-3xl font-bold text-blue-600">1,247</p>
                  <p className="text-sm text-green-600">+5% this semester</p>
                </div>
                <GraduationCap className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg. Readiness</p>
                  <p className="text-3xl font-bold text-green-600">74%</p>
                  <p className="text-sm text-green-600">+8% this month</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Recruiters</p>
                  <p className="text-3xl font-bold text-violet-600">89</p>
                  <p className="text-sm text-violet-600">12 new this week</p>
                </div>
                <Building2 className="h-8 w-8 text-violet-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Placement Rate</p>
                  <p className="text-3xl font-bold text-orange-600">82%</p>
                  <p className="text-sm text-orange-600">vs 78% last year</p>
                </div>
                <Award className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Placement Analytics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Placement Analytics Dashboard
                </CardTitle>
                <CardDescription>Comprehensive insights into student performance and placement trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Average Student Readiness */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">Department-wise Readiness Score</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Computer Science</span>
                        <div className="flex items-center space-x-2">
                          <Progress value={82} className="w-20" />
                          <span className="text-sm font-semibold">82%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Electronics</span>
                        <div className="flex items-center space-x-2">
                          <Progress value={76} className="w-20" />
                          <span className="text-sm font-semibold">76%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Mechanical</span>
                        <div className="flex items-center space-x-2">
                          <Progress value={68} className="w-20" />
                          <span className="text-sm font-semibold">68%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Civil</span>
                        <div className="flex items-center space-x-2">
                          <Progress value={71} className="w-20" />
                          <span className="text-sm font-semibold">71%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Skill Heatmap */}
                  <div className="space-y-4">
                    <h4 className="font-semibold">Common Weak Areas</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-3 bg-red-100 rounded-lg text-center">
                        <p className="text-sm font-medium text-red-900">System Design</p>
                        <p className="text-xs text-red-600">45% need help</p>
                      </div>
                      <div className="p-3 bg-orange-100 rounded-lg text-center">
                        <p className="text-sm font-medium text-orange-900">Communication</p>
                        <p className="text-xs text-orange-600">38% need help</p>
                      </div>
                      <div className="p-3 bg-yellow-100 rounded-lg text-center">
                        <p className="text-sm font-medium text-yellow-900">Leadership</p>
                        <p className="text-xs text-yellow-600">32% need help</p>
                      </div>
                      <div className="p-3 bg-green-100 rounded-lg text-center">
                        <p className="text-sm font-medium text-green-900">Technical</p>
                        <p className="text-xs text-green-600">78% proficient</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recruiter Engagement Stats */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold mb-4">Recruiter Engagement</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <Building2 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-blue-600">89</p>
                      <p className="text-sm text-blue-900">Active Companies</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <Calendar className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-green-600">156</p>
                      <p className="text-sm text-green-900">Interviews Scheduled</p>
                    </div>
                    <div className="text-center p-4 bg-violet-50 rounded-lg">
                      <CheckCircle className="h-8 w-8 text-violet-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-violet-600">234</p>
                      <p className="text-sm text-violet-900">Offers Extended</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Student Management */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Student Management
                  </CardTitle>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Add Students
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export Data
                    </Button>
                  </div>
                </div>
                <CardDescription>Manage student profiles and track their progress</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Readiness Score</TableHead>
                      <TableHead>Interviews</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-blue-600 font-semibold text-sm">RK</span>
                          </div>
                          <div>
                            <p className="font-semibold">Rahul Kumar</p>
                            <p className="text-sm text-gray-600">2021CS001</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>Computer Science</TableCell>
                      <TableCell>
                        <Badge className="bg-green-600">85%</Badge>
                      </TableCell>
                      <TableCell>12 completed</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-green-100 text-green-700">Placed</Badge>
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
                            <p className="text-sm text-gray-600">2021EC015</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>Electronics</TableCell>
                      <TableCell>
                        <Badge className="bg-blue-600">78%</Badge>
                      </TableCell>
                      <TableCell>8 completed</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700">Interviewing</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">View Profile</Button>
                      </TableCell>
                    </TableRow>
                    
                    <TableRow>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-green-600 font-semibold text-sm">AM</span>
                          </div>
                          <div>
                            <p className="font-semibold">Amit Mehta</p>
                            <p className="text-sm text-gray-600">2021ME032</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>Mechanical</TableCell>
                      <TableCell>
                        <Badge variant="secondary">65%</Badge>
                      </TableCell>
                      <TableCell>5 completed</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Preparing</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">View Profile</Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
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
                  <Link href="/students/bulk-add">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add Students
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/reports/placement">
                    <FileText className="h-4 w-4 mr-2" />
                    Generate Report
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/mentors/assign">
                    <Users className="h-4 w-4 mr-2" />
                    Assign Mentors
                  </Link>
                </Button>
                <Button variant="outline" className="w-full justify-start" asChild>
                  <Link href="/settings">
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Upcoming Events */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Upcoming Events
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="font-semibold text-blue-900">Google Campus Drive</p>
                  <p className="text-sm text-blue-600">Tomorrow, 10:00 AM</p>
                  <p className="text-xs text-blue-500">45 students registered</p>
                </div>
                <div className="p-3 bg-violet-50 rounded-lg">
                  <p className="font-semibold text-violet-900">Microsoft Tech Talk</p>
                  <p className="text-sm text-violet-600">Friday, 2:00 PM</p>
                  <p className="text-xs text-violet-500">Virtual event</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="font-semibold text-green-900">Career Fair 2024</p>
                  <p className="text-sm text-green-600">Next Monday, 9:00 AM</p>
                  <p className="text-xs text-green-500">50+ companies</p>
                </div>
              </CardContent>
            </Card>

            {/* Export Reports */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Export Reports
                </CardTitle>
                <CardDescription>Generate comprehensive placement insights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <Download className="h-4 w-4 mr-2" />
                    Student Performance Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Download className="h-4 w-4 mr-2" />
                    Department Analytics
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Download className="h-4 w-4 mr-2" />
                    Recruiter Engagement
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Download className="h-4 w-4 mr-2" />
                    Placement Statistics
                  </Button>
                </div>
                
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-2">Last exported:</p>
                  <p className="text-sm font-medium">Weekly Summary - 2 days ago</p>
                </div>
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
                <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Student placed</p>
                    <p className="text-xs text-gray-600">Rahul Kumar at Google</p>
                    <p className="text-xs text-gray-500">2 hours ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                  <UserPlus className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">New students added</p>
                    <p className="text-xs text-gray-600">25 final year students</p>
                    <p className="text-xs text-gray-500">5 hours ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-violet-50 rounded-lg">
                  <Building2 className="h-5 w-5 text-violet-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">New recruiter registered</p>
                    <p className="text-xs text-gray-600">Amazon India</p>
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