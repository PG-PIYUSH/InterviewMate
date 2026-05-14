'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MockInterviewDemo } from '@/components/mock-interview-demo';
import { ResumeReviewDemo } from '@/components/resume-review-demo';
import { 
  Play, 
  Upload, 
  MessageSquare, 
  FileText,
  Brain,
  Zap
} from 'lucide-react';

export function InteractiveDemoSection() {
  return (
    <section id="demo" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-800">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <Badge className="bg-gradient-to-r from-blue-600 to-violet-600 text-white px-4 py-2 mb-4">
            Try Before You Sign Up
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Experience InterviewMate Live
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Get a hands-on preview of our AI-powered platform. Try our mock interview simulator and resume review tool right now.
          </p>
        </div>

        <Card className="border-0 shadow-2xl dark:bg-gray-700">
          <CardContent className="p-8">
            <Tabs defaultValue="interview" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="interview" className="flex items-center space-x-2">
                  <MessageSquare className="h-4 w-4" />
                  <span>Mock Interview</span>
                </TabsTrigger>
                <TabsTrigger value="resume" className="flex items-center space-x-2">
                  <FileText className="h-4 w-4" />
                  <span>Resume Review</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="interview" className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Brain className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    AI Mock Interview Simulator
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    Experience a realistic interview with our AI that adapts to your responses
                  </p>
                </div>
                <MockInterviewDemo />
              </TabsContent>

              <TabsContent value="resume" className="space-y-6">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Zap className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    AI Resume Review
                  </h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    Get instant feedback on your resume with our AI-powered analysis
                  </p>
                </div>
                <ResumeReviewDemo />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}