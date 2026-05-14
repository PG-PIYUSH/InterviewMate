'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Calendar, 
  Clock, 
  User, 
  ChevronRight,
  MessageSquare,
  FileText,
  Brain,
  TrendingUp,
  Star,
  BookOpen,
  Target,
  Award
} from 'lucide-react';
import Link from 'next/link';
import { useState, useMemo } from 'react';

export default function BlogPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = [
    { name: 'All', count: 24 },
    { name: 'Interview Tips', count: 8 },
    { name: 'Resume Tips', count: 6 },
    { name: 'Career Prep', count: 5 },
    { name: 'EdTech', count: 5 },
  ];

  const featuredPosts = [
    {
      id: 'top-20-hr-questions',
      title: 'Top 20 HR Questions (With Answers)',
      excerpt: 'Master the most common HR interview questions with our comprehensive guide and sample answers.',
      category: 'Interview Tips',
      readTime: '8 min read',
      date: '2024-01-15',
      author: 'Priya Sharma',
      featured: true,
      icon: MessageSquare,
      color: 'blue'
    },
    {
      id: 'resume-checklist-students',
      title: 'Resume Checklist for Final Year Students',
      excerpt: 'Essential resume tips and checklist to help final year students create ATS-friendly resumes.',
      category: 'Resume Tips',
      readTime: '6 min read',
      date: '2024-01-12',
      author: 'Rahul Kumar',
      featured: true,
      icon: FileText,
      color: 'violet'
    },
    {
      id: 'ai-changing-campus-placements',
      title: 'How AI Is Changing Campus Placements',
      excerpt: 'Explore how artificial intelligence is revolutionizing the campus recruitment process.',
      category: 'EdTech',
      readTime: '10 min read',
      date: '2024-01-10',
      author: 'Dr. Amit Mehta',
      featured: true,
      icon: Brain,
      color: 'green'
    }
  ];

  const recentPosts = [
    {
      id: 'system-design-interview-prep',
      title: 'System Design Interview Preparation Guide',
      excerpt: 'Complete guide to ace system design interviews at top tech companies.',
      category: 'Interview Tips',
      readTime: '12 min read',
      date: '2024-01-08',
      author: 'Ankit Singh',
      icon: Target,
      featured: false,
      color: 'blue'
    },
    {
      id: 'salary-negotiation-tips',
      title: 'Salary Negotiation Tips for Fresh Graduates',
      excerpt: 'Learn how to negotiate your first salary offer effectively.',
      category: 'Career Prep',
      readTime: '7 min read',
      date: '2024-01-05',
      author: 'Sneha Patel',
      icon: TrendingUp,
      featured: false,
      color: 'orange'
    },
    {
      id: 'coding-interview-patterns',
      title: '15 Must-Know Coding Interview Patterns',
      excerpt: 'Master these coding patterns to solve any technical interview question.',
      category: 'Interview Tips',
      readTime: '15 min read',
      date: '2024-01-03',
      author: 'Vikash Kumar',
      icon: BookOpen,
      featured: false,
      color: 'purple'
    },
    {
      id: 'linkedin-profile-optimization',
      title: 'LinkedIn Profile Optimization for Students',
      excerpt: 'Optimize your LinkedIn profile to attract recruiters and opportunities.',
      category: 'Career Prep',
      readTime: '5 min read',
      date: '2024-01-01',
      author: 'Riya Gupta',
      icon: Star,
      featured: false,
      color: 'blue'
    },
    {
      id: 'mock-interview-benefits',
      title: 'Why Mock Interviews Are Game Changers',
      excerpt: 'Discover how mock interviews can dramatically improve your performance.',
      category: 'Interview Tips',
      readTime: '6 min read',
      date: '2023-12-28',
      author: 'Arjun Sharma',
      icon: Award,
      featured: false,
      color: 'green'
    },
    {
      id: 'ats-resume-guide',
      title: 'ATS-Friendly Resume: Complete Guide',
      excerpt: 'Create resumes that pass through Applicant Tracking Systems.',
      category: 'Resume Tips',
      readTime: '9 min read',
      date: '2023-12-25',
      author: 'Kavya Reddy',
      icon: FileText,
      featured: false,
      color: 'violet'
    }
  ];

  // Combine all posts for filtering
  const allPosts = [...featuredPosts, ...recentPosts];

  // Filter posts based on search query and category
  const filteredPosts = useMemo(() => {
    let filtered = allPosts;

    // Filter by category
    if (activeCategory !== 'All') {
      filtered = filtered.filter(post => post.category === activeCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(post => 
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        post.author.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [searchQuery, activeCategory, allPosts]);

  // Separate filtered posts into featured and regular
  const filteredFeaturedPosts = filteredPosts.filter(post => post.featured);
  const filteredRegularPosts = filteredPosts.filter(post => !post.featured);

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900 surface-gradient py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Career Insights & Interview Tips
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Stay updated with the latest interview strategies, career advice, and industry insights to accelerate your professional growth.
          </p>
        </div>

        {/* Search and Categories */}
        <div className="mb-12">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-5 w-5" />
              <Input 
                placeholder="Search articles..." 
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category.name}
                  variant={activeCategory === category.name ? "default" : "outline"}
                  size="sm"
                  className={activeCategory === category.name ? "bg-blue-600 hover:bg-blue-700" : ""}
                  onClick={() => setActiveCategory(category.name)}
                >
                  {category.name} ({category.count})
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Featured Posts */}
        {filteredFeaturedPosts.length > 0 && (
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
              {searchQuery || activeCategory !== 'All' ? 'Filtered Featured Articles' : 'Featured Articles'}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {filteredFeaturedPosts.map((post) => {
                const IconComponent = post.icon;
                return (
                  <Card key={post.id} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg dark:bg-gray-800 overflow-hidden cursor-pointer">
                    <div className={`h-48 bg-gradient-to-br from-${post.color}-100 to-${post.color}-200 dark:from-${post.color}-900/30 dark:to-${post.color}-800/30 flex items-center justify-center`}>
                      <IconComponent className={`h-16 w-16 text-${post.color}-600 dark:text-${post.color}-400`} />
                    </div>
                    <CardContent className="p-6" onClick={() => window.location.href = `/blog/${post.id}`}>
                      <div className="flex items-center justify-between mb-3">
                        <Badge variant="secondary">{post.category}</Badge>
                        <Badge className="bg-yellow-100 text-yellow-800">Featured</Badge>
                      </div>
                      <CardTitle className="text-lg mb-3 group-hover:text-blue-600 transition-colors">
                        {post.title}
                      </CardTitle>
                      <CardDescription className="mb-4">
                        {post.excerpt}
                      </CardDescription>
                      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-1 text-gray-500 dark:text-gray-400" />
                            {post.author}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1 text-gray-500 dark:text-gray-400" />
                            {post.readTime}
                          </div>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1 text-gray-500 dark:text-gray-400" />
                          {new Date(post.date).toLocaleDateString()}
                        </div>
                      </div>
                      <Button variant="ghost" className="p-0 h-auto font-semibold text-blue-600 hover:text-blue-700" asChild>
                        <Link href={`/blog/${post.id}`}>
                          Read More
                          <ChevronRight className="ml-1 h-4 w-4" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Posts */}
        {filteredRegularPosts.length > 0 && (
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
              {searchQuery || activeCategory !== 'All' ? 'Filtered Articles' : 'Recent Articles'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredRegularPosts.map((post) => {
                const IconComponent = post.icon;
                return (
                  <Card key={post.id} className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg dark:bg-gray-800 cursor-pointer">
                    <CardContent className="p-6" onClick={() => window.location.href = `/blog/${post.id}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 bg-${post.color}-100 dark:bg-${post.color}-900/30 rounded-xl flex items-center justify-center`}>
                          <IconComponent className={`h-6 w-6 text-${post.color}-600 dark:text-${post.color}-400`} />
                        </div>
                        <Badge variant="secondary">{post.category}</Badge>
                      </div>
                      <CardTitle className="text-lg mb-3 group-hover:text-blue-600 transition-colors">
                        {post.title}
                      </CardTitle>
                      <CardDescription className="mb-4">
                        {post.excerpt}
                      </CardDescription>
                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-1" />
                          {post.author}
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {post.readTime}
                        </div>
                      </div>
                      <Button variant="ghost" className="p-0 h-auto font-semibold text-blue-600 hover:text-blue-700" asChild>
                        <Link href={`/blog/${post.id}`}>
                          Read More
                          <ChevronRight className="ml-1 h-4 w-4" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* No Results Message */}
        {filteredPosts.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="h-12 w-12 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">No articles found</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {searchQuery 
                ? `No articles match "${searchQuery}" in the ${activeCategory} category.`
                : `No articles found in the ${activeCategory} category.`
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                variant="outline" 
                onClick={() => setSearchQuery('')}
                disabled={!searchQuery}
              >
                Clear Search
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setActiveCategory('All')}
                disabled={activeCategory === 'All'}
              >
                Show All Categories
              </Button>
            </div>
          </div>
        )}

        {/* Newsletter Signup */}
        <Card className="bg-gradient-to-r from-blue-50 to-violet-50 dark:from-blue-900/20 dark:to-violet-900/20 border-0">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Stay Updated with Career Tips
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
              Get the latest interview tips, career advice, and industry insights delivered to your inbox every week.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input 
                placeholder="Enter your email" 
                className="flex-1"
              />
              <Button className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700">
                Subscribe
              </Button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Join 10,000+ students and professionals. Unsubscribe anytime.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}