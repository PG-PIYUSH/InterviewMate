'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AnimatedCard } from '@/components/animated-card';
import { AnimatedButton } from '@/components/animated-button';
import { 
  Brain, 
  Users, 
  Building2, 
  GraduationCap,
  ArrowRight,
  CheckCircle,
  Star,
  TrendingUp,
  MessageSquare,
  FileText,
  BarChart3,
  Target,
  Award,
  Clock,
  Zap,
  Shield,
  Play,
  Upload
} from 'lucide-react';
import Link from 'next/link';
import { InteractiveDemoSection } from '@/components/interactive-demo-section';

export default function HomePage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Enhanced background system with multiple layers */}
      {/* Base gradient layer */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-white to-violet-50/40 dark:from-gray-900 dark:via-gray-800/95 dark:to-indigo-950/90 z-0"></div>
      
      {/* Professional mesh gradient overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] z-0 opacity-60"></div>
      
      {/* Fine noise texture for depth */}
      <div className="absolute inset-0 opacity-[0.03] z-0" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          mixBlendMode: 'overlay'
        }}></div>
      
      {/* Gradient accent 1 - top right with animation */}
      <div className="absolute -top-[10%] -right-[5%] w-[40%] h-[40%] bg-gradient-to-bl from-blue-200/30 via-blue-300/20 to-transparent rounded-full blur-3xl z-0 animate-pulse-slow"></div>
      
      {/* Gradient accent 2 - bottom left with animation */}
      <div className="absolute -bottom-[10%] -left-[5%] w-[40%] h-[40%] bg-gradient-to-tr from-violet-200/30 via-indigo-300/20 to-transparent rounded-full blur-3xl z-0 animate-pulse-slow animation-delay-2000"></div>
      
      {/* Central light beam - vertical accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[20%] h-[70%] bg-gradient-to-b from-blue-100/30 via-white/5 to-transparent z-0 blur-3xl"></div>

      {/* Horizontal light streaks */}
      <div className="absolute top-[20%] left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-200/30 to-transparent z-0"></div>
      <div className="absolute top-[60%] left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-200/30 to-transparent z-0"></div>
      
      {/* Radial color spots */}
      <div className="absolute top-[15%] left-[15%] w-[25vw] h-[25vw] bg-[radial-gradient(circle,rgba(79,70,229,0.08)_0%,transparent_70%)] z-0"></div>
      <div className="absolute bottom-[15%] right-[15%] w-[20vw] h-[20vw] bg-[radial-gradient(circle,rgba(99,102,241,0.08)_0%,transparent_70%)] z-0"></div>

      {/* Content wrapper - everything inside this has proper z-index */}
      <div className="relative z-10">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        {/* Animated gradient blobs with enhanced effects */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute left-1/4 top-1/3 w-96 h-96 bg-gradient-to-br from-blue-100 to-blue-200/60 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob"></div>
          <div className="absolute right-1/4 top-1/2 w-96 h-96 bg-gradient-to-br from-violet-100 to-violet-200/60 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-2000"></div>
          <div className="absolute left-1/3 bottom-1/4 w-96 h-96 bg-gradient-to-br from-pink-100 to-indigo-100/60 rounded-full mix-blend-multiply filter blur-3xl opacity-40 animate-blob animation-delay-4000"></div>
          
          {/* Improved subtle blobs with color shifting */}
          <div className="absolute -left-24 top-1/4 w-72 h-72 bg-gradient-to-tr from-teal-100/30 via-cyan-200/20 to-transparent rounded-full filter blur-3xl opacity-30 animate-pulse-slow"></div>
          <div className="absolute -right-24 bottom-1/4 w-72 h-72 bg-gradient-to-tl from-amber-100/20 via-orange-100/10 to-transparent rounded-full filter blur-3xl opacity-30 animate-pulse-slow animation-delay-3000"></div>
          
          {/* Enhanced light streams */}
          <div className="absolute top-1/3 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-200/50 to-transparent"></div>
          <div className="absolute top-2/3 left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet-200/50 to-transparent"></div>
        </div>
        
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'100\' height=\'100\' viewBox=\'0 0 100 100\'%3E%3Cg fill-rule=\'evenodd\'%3E%3Cg fill=\'%23a8b6ff\' fill-opacity=\'0.03\'%3E%3Cpath opacity=\'.5\' d=\'M96 95h4v1h-4v4h-1v-4h-9v4h-1v-4h-9v4h-1v-4h-9v4h-1v-4h-9v4h-1v-4h-9v4h-1v-4h-9v4h-1v-4h-9v4h-1v-4h-9v4h-1v-4H0v-1h15v-9H0v-1h15v-9H0v-1h15v-9H0v-1h15v-9H0v-1h15v-9H0v-1h15v-9H0v-1h15v-9H0v-1h15v-9H0v-1h15V0h1v15h9V0h1v15h9V0h1v15h9V0h1v15h9V0h1v15h9V0h1v15h9V0h1v15h9V0h1v15h9V0h1v15h4v1h-4v9h4v1h-4v9h4v1h-4v9h4v1h-4v9h4v1h-4v9h4v1h-4v9h4v1h-4v9h4v1h-4v9zm-1 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-9-10h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm9-10v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-9-10h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm9-10v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-9-10h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm9-10v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-10 0v-9h-9v9h9zm-9-10h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9zm10 0h9v-9h-9v9z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30 z-0"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center">
            <div className="relative">
              <h1 className="text-4xl md:text-7xl font-black text-gray-900 dark:text-white mb-8 tracking-tight leading-tight">
                Master Your Interviews with{' '}
                <span className="relative inline-block">
                  <span className="absolute -inset-1 blur-xl bg-gradient-to-r from-blue-600/20 via-indigo-600/20 to-violet-600/20 opacity-70 dark:opacity-40 rounded-lg"></span>
                  <span className="relative bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent inline-block">
                    AI-Powered
                  </span>
                </span>{' '}
                Practice
              </h1>
              {/* Subtle highlight underline */}
              <div className="w-32 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 mx-auto rounded-full my-4 opacity-80"></div>
            </div>
            <p className="text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto mb-10 leading-relaxed relative">
              <span className="relative z-10">Practice with industry-grade AI simulations, get instant feedback, and track your progress. 
              Join thousands of students and professionals who&#39;ve landed their dream jobs.</span>
              {/* Subtle highlight glow */}
              <span className="absolute -inset-4 bg-gradient-to-r from-blue-100/0 via-indigo-100/10 to-blue-100/0 dark:from-blue-900/0 dark:via-indigo-900/5 dark:to-blue-900/0 blur-xl -z-10 rounded-xl"></span>
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12">
              <AnimatedButton size="lg" className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 shadow-lg shadow-blue-500/25 text-lg px-8 py-6 rounded-xl transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 relative overflow-hidden group" asChild>
                <Link href="/get-started">
                  <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
                  <span className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-white/80 to-white/20 group-hover:w-full transition-all duration-700"></span>
                  <span className="relative z-10 flex items-center">
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                </Link>
              </AnimatedButton>
              <AnimatedButton size="lg" variant="outline" className="border-2 hover:bg-blue-50/50 dark:hover:bg-gray-800 text-lg px-8 py-6 rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 group" asChild>
                <Link href="#demo" scroll={false} onClick={(e) => {
                  e.preventDefault();
                  const element = document.querySelector('#demo');
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                  }
                }}>
                  <span className="relative z-10 flex items-center">
                    Try Demo
                    <Play className="ml-2 h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                  </span>
                </Link>
              </AnimatedButton>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demo Section with enhanced gradient transition */}
      <div className="relative">
        {/* Gradient transition element */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-white/90 dark:to-gray-900/90 -translate-y-full z-10"></div>
        <InteractiveDemoSection />
      </div>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        {/* Enhanced layered background */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-50/30 to-transparent dark:from-transparent dark:via-blue-900/10 dark:to-transparent z-0"></div>
        
        {/* Floating gradient elements */}
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-gradient-to-r from-blue-200/20 to-indigo-200/10 rounded-full filter blur-3xl opacity-30 animate-pulse-slow z-0"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-gradient-to-l from-violet-200/20 to-purple-200/10 rounded-full filter blur-3xl opacity-30 animate-pulse-slow animation-delay-2000 z-0"></div>
        
        {/* Content wrapper */}
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <div className="relative inline-block">
              <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 bg-clip-text text-transparent mb-4 relative z-10">
                Everything You Need to Succeed
              </h2>
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-200/0 via-indigo-200/10 to-violet-200/0 dark:from-blue-800/0 dark:via-indigo-900/5 dark:to-violet-900/0 blur-xl -z-10 rounded-2xl"></div>
            </div>
            <p className="text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto">
              Comprehensive tools and insights to accelerate your career growth
            </p>
            {/* Decorative line */}
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500/40 to-violet-500/40 mx-auto mt-6 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnimatedCard delay={0.1} className="shadow-xl backdrop-blur-sm bg-white/80 dark:bg-gray-800/90 rounded-xl border border-transparent hover:border-blue-300/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-blue-500/20">
              <CardHeader>
                <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/40 dark:to-blue-800/40 rounded-lg w-fit mx-auto mb-2">
                  <Brain className="h-12 w-12 text-blue-600 dark:text-blue-400" />
                </div>
                <CardTitle className="text-xl bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent font-bold">AI Mock Interviews</CardTitle>
                <CardDescription className="dark:text-gray-300 text-gray-600">
                  Practice with realistic AI simulations that adapt to your responses and provide instant feedback.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Company-specific questions
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Real-time performance analysis
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Personalized improvement tips
                  </li>
                </ul>
              </CardContent>
            </AnimatedCard>

            <AnimatedCard delay={0.2} className="shadow-xl backdrop-blur-sm bg-white/80 dark:bg-gray-800/90 rounded-xl border border-transparent hover:border-green-300/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-green-500/20">
              <CardHeader>
                <div className="p-3 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/40 dark:to-green-800/40 rounded-lg w-fit mx-auto mb-2">
                  <FileText className="h-12 w-12 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-xl bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent font-bold">Resume Builder</CardTitle>
                <CardDescription className="dark:text-gray-300 text-gray-600">
                  Create ATS-optimized resumes with AI-powered suggestions and professional templates.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    ATS-friendly formatting
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Industry-specific templates
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    AI content optimization
                  </li>
                </ul>
              </CardContent>
            </AnimatedCard>

            <AnimatedCard delay={0.3} className="shadow-xl backdrop-blur-sm bg-white/80 dark:bg-gray-800/90 rounded-xl border border-transparent hover:border-violet-300/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-violet-500/20">
              <CardHeader>
                <div className="p-3 bg-gradient-to-br from-violet-50 to-violet-100 dark:from-violet-900/40 dark:to-violet-800/40 rounded-lg w-fit mx-auto mb-2">
                  <BarChart3 className="h-12 w-12 text-violet-600 dark:text-violet-400" />
                </div>
                <CardTitle className="text-xl bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent font-bold">Career Analytics</CardTitle>
                <CardDescription className="dark:text-gray-300 text-gray-600">
                  Track your progress with detailed analytics and get personalized career recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Performance tracking
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Skill gap analysis
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    Industry benchmarking
                  </li>
                </ul>
              </CardContent>
            </AnimatedCard>
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-white via-blue-50/30 to-violet-50/30 dark:from-gray-900 dark:via-gray-800 dark:to-gray-800 z-0"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(206,232,255,0.3),transparent_55%),radial-gradient(circle_at_70%_60%,rgba(215,205,255,0.35),transparent_60%)] z-0"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'100\' height=\'100\' viewBox=\'0 0 100 100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z\' fill=\'%23a4a8ff\' fill-opacity=\'0.04\' fill-rule=\'evenodd\'/%3E%3C/svg%3E')] opacity-70 z-0"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 bg-clip-text text-transparent mb-4">
              Built for Everyone
            </h2>
            <p className="text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto">
              Tailored solutions for students, recruiters, and educational institutions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnimatedCard delay={0.1} className="shadow-xl backdrop-blur-md bg-white/90 dark:bg-gray-800/90 rounded-xl border border-blue-200 hover:border-blue-300 transition-all duration-300 hover:-translate-y-1 hover:shadow-blue-200/20 hover:shadow-2xl">
              <CardHeader className="text-center pb-2">
                <div className="p-4 bg-gradient-to-b from-blue-100 to-blue-50 dark:from-blue-900/40 dark:to-blue-800/20 rounded-full w-24 h-24 mx-auto mb-5 flex items-center justify-center ring-4 ring-white dark:ring-blue-900/30 shadow-inner">
                  <Users className="h-14 w-14 text-blue-600 dark:text-blue-400" />
                </div>
                <CardTitle className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">For Students</CardTitle>
                <CardDescription className="dark:text-gray-300 text-gray-600 mt-3">
                  Practice interviews, build resumes, and track your career progress
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center pt-2">
                <AnimatedButton className="w-full bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg shadow-blue-200 dark:shadow-blue-900/20" asChild>
                  <Link href="/get-started?type=student">Get Started Free</Link>
                </AnimatedButton>
              </CardContent>
            </AnimatedCard>

            <AnimatedCard delay={0.2} className="shadow-xl backdrop-blur-md bg-white/90 dark:bg-gray-800/90 rounded-xl border border-violet-200 hover:border-violet-300 transition-all duration-300 hover:-translate-y-1 hover:shadow-violet-200/20 hover:shadow-2xl">
              <CardHeader className="text-center pb-2">
                <div className="p-4 bg-gradient-to-b from-violet-100 to-violet-50 dark:from-violet-900/40 dark:to-violet-800/20 rounded-full w-24 h-24 mx-auto mb-5 flex items-center justify-center ring-4 ring-white dark:ring-violet-900/30 shadow-inner">
                  <Building2 className="h-14 w-14 text-violet-600 dark:text-violet-400" />
                </div>
                <CardTitle className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">For Recruiters</CardTitle>
                <CardDescription className="dark:text-gray-300 text-gray-600 mt-3">
                  Screen candidates efficiently with AI-powered tools and analytics
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center pt-2">
                <AnimatedButton className="w-full bg-gradient-to-r from-violet-600 to-violet-700 shadow-lg shadow-violet-200 dark:shadow-violet-900/20" asChild>
                  <Link href="/get-started?type=recruiter">Start Free Trial</Link>
                </AnimatedButton>
              </CardContent>
            </AnimatedCard>

            <AnimatedCard delay={0.3} className="shadow-xl backdrop-blur-md bg-white/90 dark:bg-gray-800/90 rounded-xl border border-green-200 hover:border-green-300 transition-all duration-300 hover:-translate-y-1 hover:shadow-green-200/20 hover:shadow-2xl">
              <CardHeader className="text-center pb-2">
                <div className="p-4 bg-gradient-to-b from-green-100 to-green-50 dark:from-green-900/40 dark:to-green-800/20 rounded-full w-24 h-24 mx-auto mb-5 flex items-center justify-center ring-4 ring-white dark:ring-green-900/30 shadow-inner">
                  <GraduationCap className="h-14 w-14 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="text-xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">For Institutions</CardTitle>
                <CardDescription className="dark:text-gray-300 text-gray-600 mt-3">
                  Manage student placements and track institutional performance
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center pt-2">
                <AnimatedButton className="w-full bg-gradient-to-r from-green-600 to-green-700 shadow-lg shadow-green-200 dark:shadow-green-900/20" asChild>
                  <Link href="/get-started?type=institution">Request Demo</Link>
                </AnimatedButton>
              </CardContent>
            </AnimatedCard>
          </div>
        </div>
      </section>

      {/* Stats Section with enhanced gradient */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        {/* Main gradient backdrop */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-50/40 via-blue-50/20 to-white dark:from-indigo-950/30 dark:via-blue-950/20 dark:to-gray-900 z-0"></div>
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] z-0" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%236B7ED9' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            mixBlendMode: 'overlay'
          }}></div>
          
        {/* Animated gradient blobs */}
        <div className="absolute top-0 left-1/4 w-[40vw] h-[40vw] bg-[radial-gradient(circle,rgba(79,70,229,0.08)_0%,transparent_70%)] rounded-full filter blur-3xl opacity-70 z-0 animate-pulse-slow"></div>
        <div className="absolute bottom-0 right-1/4 w-[30vw] h-[30vw] bg-[radial-gradient(circle,rgba(99,102,241,0.06)_0%,transparent_70%)] rounded-full filter blur-3xl opacity-70 z-0 animate-pulse-slow animation-delay-2000"></div>
        
        {/* Light rays */}
        <div className="absolute top-0 left-1/3 w-1 h-full bg-gradient-to-b from-indigo-300/20 via-blue-300/5 to-transparent opacity-70 z-0"></div>
        <div className="absolute top-0 right-1/4 w-1 h-full bg-gradient-to-b from-blue-300/10 via-indigo-300/5 to-transparent opacity-50 z-0"></div>
        
        {/* Content container */}
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <AnimatedCard delay={0.1} className="shadow-xl backdrop-blur-md bg-white/80 dark:bg-gray-800/80 rounded-xl border border-blue-100/60 dark:border-blue-900/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-blue-200/20 hover:shadow-2xl group">
              <CardContent className="p-8 relative overflow-hidden">
                {/* Interior card gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/70 to-transparent dark:from-blue-900/20 dark:to-transparent rounded-xl"></div>
                
                {/* Corner accent */}
                <div className="absolute -top-2 -right-2 w-16 h-16 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full blur-md opacity-80 group-hover:opacity-100 transition-opacity"></div>
                
                {/* Hover spotlight effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-xl"></div>
                
                <div className="relative">
                  <div className="text-4xl font-black bg-gradient-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3 group-hover:scale-110 transform transition-transform duration-300">10,000+</div>
                  <div className="text-gray-700 dark:text-gray-300 font-medium">Students Trained</div>
                </div>
              </CardContent>
            </AnimatedCard>

            <AnimatedCard delay={0.2} className="shadow-xl backdrop-blur-md bg-white/80 dark:bg-gray-800/80 rounded-xl border border-green-100/60 dark:border-green-900/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-green-200/20 hover:shadow-2xl group">
              <CardContent className="p-8 relative overflow-hidden">
                {/* Interior card gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-50/70 to-transparent dark:from-green-900/20 dark:to-transparent rounded-xl"></div>
                
                {/* Corner accent */}
                <div className="absolute -top-2 -right-2 w-16 h-16 bg-gradient-to-br from-green-400/20 to-transparent rounded-full blur-md opacity-80 group-hover:opacity-100 transition-opacity"></div>
                
                {/* Hover spotlight effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-400/0 to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-xl"></div>
                
                <div className="relative">
                  <div className="text-4xl font-black bg-gradient-to-br from-green-600 to-teal-600 bg-clip-text text-transparent mb-3 group-hover:scale-110 transform transition-transform duration-300">500+</div>
                  <div className="text-gray-700 dark:text-gray-300 font-medium">Companies</div>
                </div>
              </CardContent>
            </AnimatedCard>

            <AnimatedCard delay={0.3} className="shadow-xl backdrop-blur-md bg-white/80 dark:bg-gray-800/80 rounded-xl border border-violet-100/60 dark:border-violet-900/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-violet-200/20 hover:shadow-2xl group">
              <CardContent className="p-8 relative overflow-hidden">
                {/* Interior card gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-violet-50/70 to-transparent dark:from-violet-900/20 dark:to-transparent rounded-xl"></div>
                
                {/* Corner accent */}
                <div className="absolute -top-2 -right-2 w-16 h-16 bg-gradient-to-br from-violet-400/20 to-transparent rounded-full blur-md opacity-80 group-hover:opacity-100 transition-opacity"></div>
                
                {/* Hover spotlight effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-violet-400/0 to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-xl"></div>
                
                <div className="relative">
                  <div className="text-4xl font-black bg-gradient-to-br from-violet-600 to-purple-600 bg-clip-text text-transparent mb-3 group-hover:scale-110 transform transition-transform duration-300">85%</div>
                  <div className="text-gray-700 dark:text-gray-300 font-medium">Success Rate</div>
                </div>
              </CardContent>
            </AnimatedCard>

            <AnimatedCard delay={0.4} className="shadow-xl backdrop-blur-md bg-white/80 dark:bg-gray-800/80 rounded-xl border border-orange-100/60 dark:border-orange-900/30 transition-all duration-500 hover:-translate-y-1 hover:shadow-orange-200/20 hover:shadow-2xl group">
              <CardContent className="p-8 relative overflow-hidden">
                {/* Interior card gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-50/70 to-transparent dark:from-orange-900/20 dark:to-transparent rounded-xl"></div>
                
                {/* Corner accent */}
                <div className="absolute -top-2 -right-2 w-16 h-16 bg-gradient-to-br from-orange-400/20 to-transparent rounded-full blur-md opacity-80 group-hover:opacity-100 transition-opacity"></div>
                
                {/* Hover spotlight effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-400/0 to-transparent opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-xl"></div>
                
                <div className="relative">
                  <div className="text-4xl font-black bg-gradient-to-br from-orange-600 to-amber-600 bg-clip-text text-transparent mb-3 group-hover:scale-110 transform transition-transform duration-300">50+</div>
                  <div className="text-gray-700 dark:text-gray-300 font-medium">Universities</div>
                </div>
              </CardContent>
            </AnimatedCard>
          </div>
        </div>
      </section>

      {/* CTA Section with premium gradient effects */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Enhanced gradient background with more depth */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 z-0"></div>
        
        {/* Premium glass morphism effect */}
        <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-white/5 to-transparent skew-x-12 z-0"></div>
        <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-white/5 to-transparent -skew-x-12 z-0"></div>
        
        {/* Sophisticated radial gradient overlays */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_30%)] z-0"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.1),transparent_35%)] z-0"></div>
        
        {/* Multiple light streaks for dimensionality */}
        <div className="absolute -inset-x-1/4 top-12 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent z-0"></div>
        <div className="absolute -inset-x-1/4 top-14 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent z-0"></div>
        <div className="absolute -inset-x-1/4 bottom-12 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent z-0"></div>
        <div className="absolute -inset-x-1/4 bottom-14 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent z-0"></div>
        
        {/* Premium subtle dot pattern */}
        <div className="absolute inset-0 opacity-[0.03] z-0" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23fff' fill-opacity='1' fill-rule='evenodd'%3E%3Ccircle cx='20' cy='20' r='1'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '30px 30px'
          }}></div>
        
        {/* Enhanced animated gradient blobs */}
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/10 to-transparent z-0"></div>
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-blue-400/10 blur-3xl mix-blend-overlay animate-pulse-slow z-0"></div>
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-violet-400/10 blur-3xl mix-blend-overlay animate-pulse-slow animation-delay-2000 z-0"></div>
        
        {/* Floating particle effect */}
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <div className="absolute h-2 w-2 rounded-full bg-white/20 top-1/4 left-1/4 animate-pulse-slow"></div>
          <div className="absolute h-2 w-2 rounded-full bg-white/30 top-3/4 left-1/3 animate-pulse-slow animation-delay-2000"></div>
          <div className="absolute h-3 w-3 rounded-full bg-white/20 top-1/3 left-3/4 animate-pulse-slow animation-delay-3000"></div>
          <div className="absolute h-2 w-2 rounded-full bg-white/40 top-2/3 left-2/3 animate-pulse-slow animation-delay-4000"></div>
        </div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-8 drop-shadow-md">
            <span className="inline-block relative">
              Ready to Land Your <span className="relative inline-block">
                <span className="absolute inset-0 bg-white/10 blur-xl rounded-full"></span>
                <span className="relative">Dream Job?</span>
              </span>
              <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-300/80 to-transparent"></div>
            </span>
          </h2>
          <p className="text-xl text-blue-50 mb-12 max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
            Join thousands of successful candidates who&#39;ve transformed their careers with InterviewMate
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <AnimatedButton size="lg" className="bg-white text-indigo-600 hover:bg-blue-50 shadow-xl shadow-indigo-900/20 font-semibold py-7 px-10 rounded-xl transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-900/30 hover:-translate-y-1 relative overflow-hidden group" asChild>
              <Link href="/get-started">
                {/* Premium button effect with multiple layers */}
                <span className="absolute inset-0 bg-gradient-to-br from-white via-white to-blue-50 rounded-xl z-0"></span>
                <span className="absolute inset-0 w-0 bg-gradient-to-r from-blue-50 to-blue-100/30 group-hover:w-full transition-all duration-500 rounded-xl z-10"></span>
                <span className="absolute bottom-0 left-0 right-0 h-[3px] w-0 bg-gradient-to-r from-blue-400/80 via-indigo-500/80 to-violet-500/80 group-hover:w-full transition-all duration-700 z-10"></span>
                <span className="absolute top-0 left-0 w-full h-[1px] bg-white z-20"></span>
                <span className="absolute -top-10 left-1/2 -translate-x-1/2 w-4/5 h-20 bg-white/20 blur-xl rounded-full group-hover:opacity-100 opacity-50 transition-opacity duration-500 z-0"></span>
                <span className="relative z-20 flex items-center font-bold text-lg">
                  Start Free Today
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform duration-300" />
                </span>
              </Link>
            </AnimatedButton>
            <AnimatedButton size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white/10 font-semibold py-7 px-10 rounded-xl transition-all duration-300 hover:shadow-xl hover:-translate-y-1 relative overflow-hidden group" asChild>
              <Link href="/contact">
                {/* Glass effect overlay */}
                <span className="absolute inset-0 backdrop-blur-sm bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl z-0"></span>
                <span className="absolute inset-0 w-0 bg-white/10 group-hover:w-full transition-all duration-500 rounded-xl z-10"></span>
                <span className="absolute bottom-0 left-0 right-0 h-[3px] w-0 bg-gradient-to-r from-white/60 via-blue-200/80 to-white/60 group-hover:w-full transition-all duration-700 z-10"></span>
                <span className="absolute -top-10 left-1/2 -translate-x-1/2 w-4/5 h-20 bg-white/10 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"></span>
                <span className="relative z-20 flex items-center font-bold text-lg">
                  Contact Sales
                  <ArrowRight className="ml-2 h-5 w-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300" />
                </span>
              </Link>
            </AnimatedButton>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}