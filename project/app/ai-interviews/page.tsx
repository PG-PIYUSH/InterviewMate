"use client";

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Brain, 
  Play, 
  Clock, 
  Target,
  Building2,
  CheckCircle,
  Star,
  ArrowRight,
  MessageSquare,
  BarChart3,
  Award
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import SearchResults from '@/components/search-results';

export default function AIMockInterviewsPage() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const last = typeof window !== 'undefined' ? window.localStorage.getItem('lastSearch') : null;
      if (last) setQuery(last);
    } catch (e) {}
  }, []);
  const router = useRouter();

  async function handleSearch() {
    setError(null);
    setItems([]);
    if (!query || query.trim().length === 0) {
      setError('Please enter a search term');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/search/company-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: query })
      });
      if (res.status === 401) {
        window.location.href = '/signin';
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json?.error || 'Search failed');
      // store results and navigate to dedicated results page
      try {
        if (typeof window !== 'undefined') {
          window.sessionStorage.setItem('aiSearchResults', JSON.stringify(json.data.items || []));
          window.localStorage.setItem('lastSearch', query);
        }
      } catch (e) {}
      router.push('/ai-interviews/results');
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(item: any) {
    try {
      const headers: any = { 'Content-Type': 'application/json' };
      try {
        const stored = typeof window !== 'undefined' ? window.localStorage.getItem('user') : null;
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.token) headers['Authorization'] = `Bearer ${parsed.token}`;
        }
      } catch (e) {}

      const res = await fetch('http://localhost:4000/api/resource/save', {
        method: 'POST',
        headers,
        body: JSON.stringify({ title: item.title, link: item.link, snippet: item.snippet, source: item.source })
      });
      const json = await res.json();
      if (res.status === 401) {
        window.location.href = '/signin';
        return;
      }
      if (!res.ok || !json.ok) throw new Error(json?.error || 'Save failed');
      alert('Saved');
    } catch (err: any) {
      alert(err?.message || String(err));
    }
  }

  function handleAddQuestion(item: any) {
    try {
      const key = 'addedQuestions';
      const cur = JSON.parse(window.localStorage.getItem(key) || '[]');
      cur.unshift({ question: item.snippet || item.title, source: item.link });
      window.localStorage.setItem(key, JSON.stringify(cur.slice(0, 50)));
      alert('Added to your question list — open Start Interview to use it');
    } catch (e) {
      alert('Failed to add question');
    }
  }
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Enhanced background system with multiple layers */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-white to-violet-50/40 dark:from-gray-900 dark:via-gray-800/95 dark:to-indigo-950/90 z-0"></div>
      
      {/* Subtle grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] z-0 opacity-60"></div>
      
      {/* Gradient accent spots */}
      <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-gradient-to-bl from-blue-100/30 via-blue-200/20 to-transparent rounded-full blur-3xl z-0 animate-pulse-slow"></div>
      <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-gradient-to-tr from-violet-100/30 via-indigo-200/20 to-transparent rounded-full blur-3xl z-0 animate-pulse-slow animation-delay-2000"></div>
      
      {/* Radial color spots */}
      <div className="absolute top-[15%] left-[15%] w-[25vw] h-[25vw] bg-[radial-gradient(circle,rgba(79,70,229,0.08)_0%,transparent_70%)] z-0"></div>
      <div className="absolute bottom-[15%] right-[15%] w-[20vw] h-[20vw] bg-[radial-gradient(circle,rgba(99,102,241,0.08)_0%,transparent_70%)] z-0"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Enhanced Header with gradient effects */}
        <div className="text-center mb-16 relative">
          {/* Light beam accent */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-1/4 h-48 bg-gradient-to-b from-blue-200/20 via-violet-200/10 to-transparent blur-3xl"></div>
          
          <div className="relative">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-gray-900 via-blue-800 to-violet-900 dark:from-white dark:via-blue-200 dark:to-violet-200 bg-clip-text text-transparent drop-shadow-sm">
              AI Mock Interviews
            </h1>
            {/* Decorative underline */}
            <div className="w-32 h-1 bg-gradient-to-r from-blue-500/60 via-indigo-500/60 to-violet-500/60 mx-auto rounded-full my-4"></div>
          </div>
          
          <p className="text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto mb-10 leading-relaxed relative">
            <span className="relative z-10">Practice with industry-grade AI simulations that adapt to your responses and provide instant feedback to improve your interview performance.</span>
            {/* Text highlight glow */}
            <span className="absolute -inset-4 bg-gradient-to-r from-blue-100/0 via-indigo-100/10 to-blue-100/0 dark:from-blue-900/0 dark:via-indigo-900/5 dark:to-blue-900/0 blur-xl -z-10 rounded-xl"></span>
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link href="/ai-interviews/start">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 shadow-lg shadow-blue-500/25 text-lg px-8 py-6 rounded-xl transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 relative overflow-hidden group">
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
                <span className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-white/80 to-white/20 group-hover:w-full transition-all duration-700"></span>
                <span className="relative z-10 flex items-center">
                  <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                  Start Mock Interview
                </span>
              </Button>
            </Link>
            
            <Button size="lg" variant="outline" className="border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-lg px-8 py-6 rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 relative overflow-hidden group">
              <span className="absolute inset-0 w-0 bg-gradient-to-r from-gray-100 to-transparent dark:from-gray-800 dark:to-transparent group-hover:w-full transition-all duration-500"></span>
              <span className="relative z-10 flex items-center">
                View Demo
              </span>
            </Button>
          </div>
        </div>

        {/* Quick search widget: Find interview links and resources */}
        <div className="max-w-3xl mx-auto mb-10">
          <Card className="backdrop-blur-lg bg-white/4 border border-white/8 p-4">
            <CardContent>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1">
                  <label className="text-sm text-blue-100/80">Search company questions</label>
                  <input
                    className="mt-1 w-full p-3 rounded-lg bg-white/5 border border-white/10 text-sm"
                    placeholder="e.g. ION Group interview questions"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
                  />
                  <div className="text-xs text-gray-400 mt-1">Search web results (Glassdoor, GfG, YouTube) for interview experiences — answers open in new tab.</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={() => handleSearch()} className="whitespace-nowrap">Search</Button>
                </div>
              </div>

              <div className="mt-4">
                {loading && <div className="text-sm text-blue-200">Searching...</div>}
                {error && <div className="text-sm text-red-400">{error}</div>}
                {items && items.length > 0 && (
                  <div className="mt-3">
                    <SearchResults items={items} onSave={handleSave} onAddQuestion={handleAddQuestion} />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features Grid with enhanced gradients */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {/* Feature Card 1 */}
          <Card className="group relative border border-blue-100/60 dark:border-blue-900/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-transparent dark:from-blue-950/50 rounded-lg"></div>
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-2xl group-hover:opacity-70 transition-opacity"></div>
            <CardHeader className="relative">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/50 dark:to-blue-900/20 w-fit mb-4 group-hover:scale-110 transition-transform duration-300">
                <Brain className="h-12 w-12 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent font-bold text-lg">AI-Powered Questions</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300 relative">
                Dynamic question generation based on your role, experience level, and target companies.
                <div className="absolute inset-0 bg-gradient-to-r from-blue-50/0 via-blue-50/30 to-blue-50/0 dark:from-blue-900/0 dark:via-blue-900/20 dark:to-blue-900/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"></div>
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Feature Card 2 */}
          <Card className="group relative border border-emerald-100/60 dark:border-emerald-900/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-transparent to-transparent dark:from-emerald-950/50 rounded-lg"></div>
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-2xl group-hover:opacity-70 transition-opacity"></div>
            <CardHeader className="relative">
              <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/50 dark:to-emerald-900/20 w-fit mb-4 group-hover:scale-110 transition-transform duration-300">
                <BarChart3 className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
              </div>
              <CardTitle className="bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent font-bold text-lg">Real-time Feedback</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300 relative">
                Instant analysis of your responses with detailed scoring and improvement suggestions.
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-50/0 via-emerald-50/30 to-emerald-50/0 dark:from-emerald-900/0 dark:via-emerald-900/20 dark:to-emerald-900/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"></div>
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Feature Card 3 */}
          <Card className="group relative border border-violet-100/60 dark:border-violet-900/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 via-transparent to-transparent dark:from-violet-950/50 rounded-lg"></div>
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-violet-500/10 to-transparent rounded-full blur-2xl group-hover:opacity-70 transition-opacity"></div>
            <CardHeader className="relative">
              <div className="p-3 rounded-xl bg-gradient-to-br from-violet-100 to-violet-50 dark:from-violet-900/50 dark:to-violet-900/20 w-fit mb-4 group-hover:scale-110 transition-transform duration-300">
                <Target className="h-12 w-12 text-violet-600 dark:text-violet-400" />
              </div>
              <CardTitle className="bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent font-bold text-lg">Company-Specific Prep</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-300 relative">
                Practice with questions tailored to specific companies and their interview patterns.
                <div className="absolute inset-0 bg-gradient-to-r from-violet-50/0 via-violet-50/30 to-violet-50/0 dark:from-violet-900/0 dark:via-violet-900/20 dark:to-violet-900/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl"></div>
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Interview Types with enhanced gradients */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-violet-900 dark:from-white dark:via-blue-200 dark:to-violet-200 bg-clip-text text-transparent mb-4">
              Choose Your Interview Type
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500/40 via-indigo-500/40 to-violet-500/40 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Interview Type Card 1 */}
            <Card className="group relative border border-blue-100/60 dark:border-blue-900/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-transparent dark:from-blue-950/50 rounded-lg"></div>
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-2xl group-hover:opacity-70 transition-opacity"></div>
              <CardContent className="p-6 text-center relative">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/50 dark:to-blue-900/20 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <MessageSquare className="h-12 w-12 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold text-lg mb-2 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">HR Interview</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Behavioral and cultural fit questions</p>
                <Badge variant="secondary" className="bg-blue-100/80 dark:bg-blue-900/80 text-blue-700 dark:text-blue-300">30-45 min</Badge>
              </CardContent>
            </Card>

            {/* Interview Type Card 2 */}
            <Card className="group relative border border-emerald-100/60 dark:border-emerald-900/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-transparent to-transparent dark:from-emerald-950/50 rounded-lg"></div>
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-full blur-2xl group-hover:opacity-70 transition-opacity"></div>
              <CardContent className="p-6 text-center relative">
                <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/50 dark:to-emerald-900/20 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Brain className="h-12 w-12 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="font-semibold text-lg mb-2 bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">Technical</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Coding and system design challenges</p>
                <Badge variant="secondary" className="bg-emerald-100/80 dark:bg-emerald-900/80 text-emerald-700 dark:text-emerald-300">45-60 min</Badge>
              </CardContent>
            </Card>

            {/* Interview Type Card 3 */}
            <Card className="group relative border border-violet-100/60 dark:border-violet-900/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-50/50 via-transparent to-transparent dark:from-violet-950/50 rounded-lg"></div>
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-violet-500/10 to-transparent rounded-full blur-2xl group-hover:opacity-70 transition-opacity"></div>
              <CardContent className="p-6 text-center relative">
                <div className="p-3 rounded-xl bg-gradient-to-br from-violet-100 to-violet-50 dark:from-violet-900/50 dark:to-violet-900/20 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Award className="h-12 w-12 text-violet-600 dark:text-violet-400" />
                </div>
                <h3 className="font-semibold text-lg mb-2 bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">Leadership</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Management and team scenarios</p>
                <Badge variant="secondary" className="bg-violet-100/80 dark:bg-violet-900/80 text-violet-700 dark:text-violet-300">30-40 min</Badge>
              </CardContent>
            </Card>

            {/* Interview Type Card 4 */}
            <Card className="group relative border border-amber-100/60 dark:border-amber-900/30 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 via-transparent to-transparent dark:from-amber-950/50 rounded-lg"></div>
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-amber-500/10 to-transparent rounded-full blur-2xl group-hover:opacity-70 transition-opacity"></div>
              <CardContent className="p-6 text-center relative">
                <div className="p-3 rounded-xl bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-900/50 dark:to-amber-900/20 w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Building2 className="h-12 w-12 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="font-semibold text-lg mb-2 bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">Case Study</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">Business problem solving</p>
                <Badge variant="secondary" className="bg-amber-100/80 dark:bg-amber-900/80 text-amber-700 dark:text-amber-300">60-90 min</Badge>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Enhanced CTA Section */}
        <Card className="relative overflow-hidden border border-blue-100/60 dark:border-blue-900/30 group">
          {/* Premium gradient background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 dark:from-blue-950/50 dark:via-indigo-950/50 dark:to-violet-950/50"></div>
          
          {/* Animated gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400/0 via-indigo-400/0 to-violet-400/0 group-hover:from-blue-400/10 group-hover:via-indigo-400/10 group-hover:to-violet-400/10 transition-colors duration-500"></div>
          
          {/* Light beams */}
          <div className="absolute top-0 left-1/4 w-1/2 h-1/2 bg-gradient-to-b from-blue-200/30 via-transparent to-transparent dark:from-blue-400/10 blur-2xl transform -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-1/4 w-1/2 h-1/2 bg-gradient-to-t from-violet-200/30 via-transparent to-transparent dark:from-violet-400/10 blur-2xl transform translate-y-1/2"></div>
          
          {/* Subtle corner accents */}
          <div className="absolute top-0 left-0 w-16 h-16 bg-gradient-to-br from-blue-400/20 to-transparent rounded-full blur-2xl transform -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-16 h-16 bg-gradient-to-tl from-violet-400/20 to-transparent rounded-full blur-2xl transform translate-x-1/2 translate-y-1/2"></div>
          
          <CardContent className="p-12 text-center relative">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-violet-900 dark:from-white dark:via-blue-200 dark:to-violet-200 bg-clip-text text-transparent mb-6">
              Ready to Start Practicing?
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto relative">
              <span className="relative z-10">Join thousands of students who have improved their interview skills with our AI platform.</span>
              {/* Text highlight glow */}
              <span className="absolute -inset-4 bg-gradient-to-r from-blue-100/0 via-indigo-100/10 to-blue-100/0 dark:from-blue-900/0 dark:via-indigo-900/5 dark:to-blue-900/0 blur-xl -z-10 rounded-xl"></span>
            </p>

            <Link href="/ai-interviews/start">
            <Button size="lg" 
              className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 shadow-lg shadow-blue-500/25 text-lg px-8 py-6 rounded-xl transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 relative overflow-hidden group">
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
              <span className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-white/80 to-white/20 group-hover:w-full transition-all duration-700"></span>
              <span className="relative z-10 flex items-center font-semibold">
                Begin Your First Interview
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
              </span>
            </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}