import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Clock, 
  User, 
  Share2,
  BookOpen,
  ChevronRight,
  MessageSquare,
  FileText,
  Target,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

export function generateStaticParams() {
  return [
    { id: 'top-20-hr-questions' },
    { id: 'resume-checklist-students' },
    { id: 'ai-changing-campus-placements' },
    { id: 'system-design-interview-prep' },
    { id: 'salary-negotiation-tips' },
    { id: 'coding-interview-patterns' },
    { id: 'linkedin-profile-optimization' },
    { id: 'mock-interview-benefits' },
    { id: 'ats-resume-guide' }
  ];
}

export default function BlogPost({ params }: { params: { id: string } }) {
  const { id } = params;

  // Blog posts data
  const blogPosts = {
    'top-20-hr-questions': {
      id: 'top-20-hr-questions',
      title: 'Top 20 HR Questions (With Answers)',
      content: `
        <p>Human Resources interviews are a crucial part of the hiring process, and being well-prepared can make the difference between landing your dream job and missing out on a great opportunity. In this comprehensive guide, we'll cover the top 20 HR questions you're likely to encounter, along with detailed sample answers and tips for success.</p>

        <h2>Why HR Questions Matter</h2>
        <p>HR questions are designed to assess your personality, cultural fit, communication skills, and overall suitability for the role and organization. Unlike technical questions, HR questions focus on your soft skills, motivation, and how you handle various workplace situations.</p>

        <h2>The Top 20 HR Questions</h2>

        <h3>1. Tell me about yourself</h3>
        <p><strong>Sample Answer:</strong> "I'm a recent computer science graduate from NIT Delhi with a passion for software development and problem-solving. During my studies, I completed internships at two tech startups where I developed web applications using React and Node.js. I'm particularly interested in full-stack development and have built several personal projects that demonstrate my skills. I'm excited about this opportunity because it aligns with my career goals and allows me to contribute to innovative projects while continuing to learn and grow."</p>

        <h3>2. Why do you want to work here?</h3>
        <p><strong>Sample Answer:</strong> "I've been following your company's growth and innovation in the fintech space, and I'm impressed by your commitment to creating user-friendly financial solutions. Your recent product launch shows how you're solving real problems for customers. I believe my background in software development and my interest in financial technology make me a great fit for your team. I'm excited about the opportunity to contribute to products that have a meaningful impact on people's financial lives."</p>

        <h3>3. What are your strengths?</h3>
        <p><strong>Sample Answer:</strong> "One of my key strengths is my ability to break down complex problems into manageable components. During my final year project, I had to design a distributed system for real-time data processing. I approached it systematically, researching different architectures, prototyping solutions, and iterating based on performance metrics. This methodical approach helped me deliver a solution that exceeded the performance requirements. I also pride myself on being a collaborative team player who communicates effectively with both technical and non-technical stakeholders."</p>

        <h3>4. What is your biggest weakness?</h3>
        <p><strong>Sample Answer:</strong> "I used to struggle with perfectionism, spending too much time polishing details instead of focusing on the bigger picture. I realized this was impacting my productivity when I missed a project deadline because I was over-optimizing a feature. Since then, I've learned to set clear priorities and deadlines for myself. I now use techniques like time-boxing and regular check-ins with my team to ensure I'm making steady progress while still maintaining quality standards."</p>

        <h3>5. Where do you see yourself in 5 years?</h3>
        <p><strong>Sample Answer:</strong> "In five years, I see myself as a senior software engineer with deep expertise in full-stack development and system design. I'd like to have led several successful projects and mentored junior developers. I'm also interested in gradually taking on more technical leadership responsibilities, perhaps as a tech lead or engineering manager. I believe this role will provide me with the foundation and experience needed to achieve these goals while contributing meaningfully to the company's success."</p>

        <h2>Tips for Success</h2>
        <ul>
          <li><strong>Be Authentic:</strong> Don't try to give answers you think the interviewer wants to hear. Be genuine and honest.</li>
          <li><strong>Use the STAR Method:</strong> For behavioral questions, structure your answers using Situation, Task, Action, and Result.</li>
          <li><strong>Research the Company:</strong> Show that you've done your homework about the company's values, products, and culture.</li>
          <li><strong>Practice Out Loud:</strong> Rehearse your answers, but don't memorize them word-for-word.</li>
          <li><strong>Prepare Questions:</strong> Have thoughtful questions ready to ask the interviewer.</li>
        </ul>

        <h2>Common Mistakes to Avoid</h2>
        <ul>
          <li>Being too generic in your answers</li>
          <li>Speaking negatively about previous employers</li>
          <li>Not having specific examples ready</li>
          <li>Failing to connect your experience to the role</li>
          <li>Not showing enthusiasm for the position</li>
        </ul>

        <h2>Conclusion</h2>
        <p>Preparing for HR questions is just as important as preparing for technical interviews. By understanding what interviewers are looking for and practicing your responses, you'll be able to present yourself confidently and authentically. Remember, the goal is not just to answer questions correctly, but to demonstrate that you're the right fit for both the role and the company culture.</p>

        <p>Good luck with your interviews! With proper preparation and practice, you'll be well-equipped to handle any HR question that comes your way.</p>
      `,
      category: 'Interview Tips',
      readTime: '8 min read',
      date: '2024-01-15',
      author: 'Priya Sharma',
      authorBio: 'Senior HR Manager with 8+ years of experience in tech recruitment',
      tags: ['HR Interview', 'Job Interview', 'Career Tips', 'Interview Preparation']
    },
    'resume-checklist-students': {
      id: 'resume-checklist-students',
      title: 'Resume Checklist for Final Year Students',
      content: `
        <p>As a final year student, your resume is your first impression with potential employers. A well-crafted resume can open doors to interviews and job opportunities, while a poorly structured one might get overlooked. This comprehensive checklist will help you create a resume that stands out and gets you noticed by recruiters.</p>

        <h2>Essential Resume Sections</h2>
        
        <h3>1. Contact Information</h3>
        <ul>
          <li><strong>Full Name:</strong> Use your professional name consistently</li>
          <li><strong>Phone Number:</strong> Include a professional voicemail message</li>
          <li><strong>Email Address:</strong> Use a professional email (firstname.lastname@email.com)</li>
          <li><strong>LinkedIn Profile:</strong> Ensure it's updated and matches your resume</li>
          <li><strong>Location:</strong> City and state (no need for full address)</li>
        </ul>

        <h3>2. Professional Summary</h3>
        <p>Write a compelling 2-3 line summary that highlights:</p>
        <ul>
          <li>Your degree and major</li>
          <li>Key skills and technologies</li>
          <li>Career objectives</li>
        </ul>
        <p><strong>Example:</strong> "Computer Science graduate with expertise in full-stack development using React, Node.js, and Python. Passionate about creating scalable web applications and solving complex technical challenges. Seeking a software engineer role to contribute to innovative projects."</p>

        <h3>3. Education</h3>
        <ul>
          <li>University name and location</li>
          <li>Degree type and major</li>
          <li>Expected graduation date</li>
          <li>GPA (if 3.5 or higher)</li>
          <li>Relevant coursework</li>
          <li>Academic achievements</li>
        </ul>

        <h3>4. Technical Skills</h3>
        <p>Organize your skills into categories:</p>
        <ul>
          <li><strong>Programming Languages:</strong> Python, Java, JavaScript, C++</li>
          <li><strong>Web Technologies:</strong> React, Node.js, HTML, CSS</li>
          <li><strong>Databases:</strong> MySQL, MongoDB, PostgreSQL</li>
          <li><strong>Tools & Frameworks:</strong> Git, Docker, AWS, Express.js</li>
        </ul>

        <h3>5. Projects</h3>
        <p>Include 3-4 significant projects with:</p>
        <ul>
          <li>Project name and brief description</li>
          <li>Technologies used</li>
          <li>Key features implemented</li>
          <li>GitHub link (if applicable)</li>
          <li>Impact or results achieved</li>
        </ul>

        <h2>ATS Optimization Tips</h2>
        
        <h3>Keyword Optimization</h3>
        <ul>
          <li>Use keywords from job descriptions</li>
          <li>Include both acronyms and full forms (e.g., "AI" and "Artificial Intelligence")</li>
          <li>Use industry-standard terminology</li>
          <li>Avoid graphics and images that ATS can't read</li>
        </ul>

        <h3>Formatting Guidelines</h3>
        <ul>
          <li>Use standard fonts (Arial, Calibri, Times New Roman)</li>
          <li>Keep font size between 10-12 points</li>
          <li>Use standard section headings</li>
          <li>Save as both PDF and Word formats</li>
          <li>Avoid tables, text boxes, and complex formatting</li>
        </ul>

        <h2>Common Mistakes to Avoid</h2>
        <ul>
          <li><strong>Typos and Grammar Errors:</strong> Always proofread multiple times</li>
          <li><strong>Generic Objectives:</strong> Tailor your summary for each application</li>
          <li><strong>Irrelevant Information:</strong> Focus on relevant experience and skills</li>
          <li><strong>Poor Formatting:</strong> Keep it clean and professional</li>
          <li><strong>Missing Contact Information:</strong> Make it easy for recruiters to reach you</li>
          <li><strong>Outdated Information:</strong> Keep your resume current</li>
        </ul>

        <h2>Final Checklist</h2>
        <p>Before submitting your resume, ensure:</p>
        <ul>
          <li>✅ All contact information is current and professional</li>
          <li>✅ Resume is tailored to the specific job</li>
          <li>✅ No spelling or grammar errors</li>
          <li>✅ Consistent formatting throughout</li>
          <li>✅ Relevant keywords are included</li>
          <li>✅ File is named professionally (FirstName_LastName_Resume.pdf)</li>
          <li>✅ Resume is 1-2 pages maximum</li>
        </ul>

        <h2>Conclusion</h2>
        <p>A well-crafted resume is your ticket to landing interviews and starting your career. Take time to customize your resume for each application, highlighting the most relevant skills and experiences. Remember, your resume should tell a compelling story about your potential as a future employee.</p>

        <p>Use this checklist as your guide, and don't hesitate to seek feedback from career counselors, professors, or industry professionals. With a strong resume in hand, you'll be well-positioned to land your dream job!</p>
      `,
      category: 'Resume Tips',
      readTime: '6 min read',
      date: '2024-01-12',
      author: 'Rahul Kumar',
      authorBio: 'Career counselor and resume expert with 5+ years helping students land their first jobs',
      tags: ['Resume Tips', 'Job Search', 'Career Prep', 'ATS Optimization']
    },
    'ai-changing-campus-placements': {
      id: 'ai-changing-campus-placements',
      title: 'How AI Is Changing Campus Placements',
      content: `
        <p>The landscape of campus placements is undergoing a revolutionary transformation, driven by artificial intelligence and machine learning technologies. From automated resume screening to AI-powered interviews, the traditional recruitment process is evolving rapidly, creating both opportunities and challenges for students and recruiters alike.</p>

        <h2>The Traditional Campus Placement Process</h2>
        <p>Historically, campus placements followed a predictable pattern:</p>
        <ul>
          <li>Companies visit campuses during placement season</li>
          <li>Students submit resumes through placement cells</li>
          <li>Manual resume screening by HR teams</li>
          <li>Written tests and group discussions</li>
          <li>Face-to-face interviews with hiring managers</li>
          <li>Final selection and offer letters</li>
        </ul>
        <p>While this process worked, it was time-consuming, resource-intensive, and often inconsistent in evaluation criteria.</p>

        <h2>AI-Driven Transformation</h2>
        
        <h3>1. Automated Resume Screening</h3>
        <p>AI-powered Applicant Tracking Systems (ATS) now handle the initial screening process:</p>
        <ul>
          <li><strong>Keyword Matching:</strong> Algorithms scan resumes for relevant skills and experience</li>
          <li><strong>Qualification Assessment:</strong> AI evaluates educational background and technical competencies</li>
          <li><strong>Ranking Systems:</strong> Candidates are automatically ranked based on job fit</li>
          <li><strong>Bias Reduction:</strong> Standardized evaluation criteria minimize human bias</li>
        </ul>

        <h3>2. AI-Powered Assessments</h3>
        <p>Traditional written tests are being replaced by intelligent assessment platforms:</p>
        <ul>
          <li><strong>Adaptive Testing:</strong> Questions adjust based on candidate responses</li>
          <li><strong>Coding Challenges:</strong> Real-time code evaluation with instant feedback</li>
          <li><strong>Behavioral Analysis:</strong> AI analyzes problem-solving approaches</li>
          <li><strong>Proctoring Solutions:</strong> Automated monitoring ensures test integrity</li>
        </ul>

        <h3>3. Virtual Interview Platforms</h3>
        <p>AI is revolutionizing the interview process:</p>
        <ul>
          <li><strong>Video Analysis:</strong> AI evaluates facial expressions, tone, and body language</li>
          <li><strong>Speech Recognition:</strong> Automated transcription and sentiment analysis</li>
          <li><strong>Question Generation:</strong> Dynamic follow-up questions based on responses</li>
          <li><strong>Performance Scoring:</strong> Objective evaluation metrics for consistency</li>
        </ul>

        <h2>Benefits for Students</h2>
        
        <h3>Enhanced Preparation</h3>
        <ul>
          <li><strong>AI Mock Interviews:</strong> Practice with realistic simulations</li>
          <li><strong>Personalized Feedback:</strong> Detailed analysis of strengths and weaknesses</li>
          <li><strong>Skill Gap Identification:</strong> AI identifies areas for improvement</li>
          <li><strong>Resume Optimization:</strong> ATS-friendly resume suggestions</li>
        </ul>

        <h3>Improved Accessibility</h3>
        <ul>
          <li><strong>Remote Participation:</strong> Students can participate from anywhere</li>
          <li><strong>Flexible Scheduling:</strong> 24/7 availability for assessments</li>
          <li><strong>Multiple Attempts:</strong> Practice opportunities without consequences</li>
          <li><strong>Instant Results:</strong> Immediate feedback and scoring</li>
        </ul>

        <h2>Advantages for Recruiters</h2>
        
        <h3>Efficiency Gains</h3>
        <ul>
          <li><strong>Time Savings:</strong> 60-70% reduction in screening time</li>
          <li><strong>Cost Reduction:</strong> Lower recruitment costs per hire</li>
          <li><strong>Scalability:</strong> Handle thousands of applications simultaneously</li>
          <li><strong>Consistency:</strong> Standardized evaluation across all candidates</li>
        </ul>

        <h3>Better Decision Making</h3>
        <ul>
          <li><strong>Data-Driven Insights:</strong> Comprehensive candidate analytics</li>
          <li><strong>Predictive Modeling:</strong> AI predicts job performance and retention</li>
          <li><strong>Bias Mitigation:</strong> Objective evaluation criteria</li>
          <li><strong>Quality Metrics:</strong> Track hiring success rates and improvements</li>
        </ul>

        <h2>Challenges and Considerations</h2>
        
        <h3>Technical Challenges</h3>
        <ul>
          <li><strong>Algorithm Bias:</strong> AI systems may perpetuate existing biases</li>
          <li><strong>Technical Barriers:</strong> Students need reliable internet and devices</li>
          <li><strong>Privacy Concerns:</strong> Data security and candidate privacy</li>
          <li><strong>System Reliability:</strong> Technical glitches during critical assessments</li>
        </ul>

        <h3>Human Element</h3>
        <ul>
          <li><strong>Personal Connection:</strong> Reduced face-to-face interaction</li>
          <li><strong>Cultural Fit:</strong> Difficulty assessing soft skills and personality</li>
          <li><strong>Creativity Assessment:</strong> AI limitations in evaluating creative thinking</li>
          <li><strong>Emotional Intelligence:</strong> Challenges in measuring EQ</li>
        </ul>

        <h2>Future Trends</h2>
        
        <h3>Emerging Technologies</h3>
        <ul>
          <li><strong>Natural Language Processing:</strong> Better understanding of candidate responses</li>
          <li><strong>Computer Vision:</strong> Advanced analysis of non-verbal communication</li>
          <li><strong>Predictive Analytics:</strong> Career trajectory and success prediction</li>
          <li><strong>Blockchain:</strong> Secure credential verification</li>
        </ul>

        <h3>Hybrid Approaches</h3>
        <p>The future likely holds a combination of AI efficiency and human insight:</p>
        <ul>
          <li>AI handles initial screening and assessments</li>
          <li>Human recruiters focus on final interviews and cultural fit</li>
          <li>Collaborative decision-making between AI and humans</li>
          <li>Continuous learning and improvement of AI systems</li>
        </ul>

        <h2>Preparing for the AI-Driven Future</h2>
        
        <h3>For Students</h3>
        <ul>
          <li><strong>Digital Literacy:</strong> Become comfortable with AI-powered platforms</li>
          <li><strong>Resume Optimization:</strong> Learn ATS-friendly formatting</li>
          <li><strong>Online Presence:</strong> Maintain professional digital profiles</li>
          <li><strong>Continuous Learning:</strong> Stay updated with industry trends</li>
        </ul>

        <h3>For Institutions</h3>
        <ul>
          <li><strong>Infrastructure Investment:</strong> Upgrade technology capabilities</li>
          <li><strong>Training Programs:</strong> Prepare students for AI-driven recruitment</li>
          <li><strong>Industry Partnerships:</strong> Collaborate with AI platform providers</li>
          <li><strong>Data Analytics:</strong> Track placement success and improvement areas</li>
        </ul>

        <h2>Conclusion</h2>
        <p>AI is fundamentally reshaping campus placements, making the process more efficient, scalable, and data-driven. While challenges exist, the benefits for both students and recruiters are substantial. Success in this new landscape requires adaptation, continuous learning, and a balanced approach that leverages AI capabilities while preserving the human elements that matter most.</p>

        <p>As we move forward, the key is to embrace these technological advances while ensuring they serve to enhance rather than replace human judgment and connection. The future of campus placements is bright, powered by AI but guided by human wisdom.</p>
      `,
      category: 'EdTech',
      readTime: '10 min read',
      date: '2024-01-10',
      author: 'Dr. Amit Mehta',
      authorBio: 'EdTech researcher and placement director with 12+ years of experience in campus recruitment',
      tags: ['AI', 'Campus Placements', 'EdTech', 'Future of Work', 'Recruitment Technology']
    }
  };

  const post = blogPosts[id as keyof typeof blogPosts];

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Post Not Found</h1>
          <p className="text-gray-600 mb-8">The blog post you're looking for doesn't exist.</p>
          <Button asChild>
            <Link href="/blog">Back to Blog</Link>
          </Button>
        </div>
      </div>
    );
  }

  const relatedPosts = [
    {
      id: 'system-design-interview-prep',
      title: 'System Design Interview Preparation Guide',
      category: 'Interview Tips',
      readTime: '12 min read',
      icon: Target
    },
    {
      id: 'resume-checklist-students',
      title: 'Resume Checklist for Final Year Students',
      category: 'Resume Tips',
      readTime: '6 min read',
      icon: FileText
    },
    {
      id: 'coding-interview-patterns',
      title: '15 Must-Know Coding Interview Patterns',
      category: 'Interview Tips',
      readTime: '15 min read',
      icon: MessageSquare
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-8">
          <Button variant="ghost" asChild>
            <Link href="/blog">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Link>
          </Button>
        </div>

        {/* Article Header */}
        <Card className="mb-8 border-0 shadow-lg dark:bg-gray-800">
          <CardContent className="p-8 lg:p-12">
            <div className="mb-6">
              <Badge variant="secondary" className="mb-4">{post.category}</Badge>
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-6 text-gray-600 dark:text-gray-300 text-sm">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  <span>{post.author}</span>
                </div>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span>{new Date(post.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  <span>{post.readTime}</span>
                </div>
              </div>
            </div>

            {/* Share Buttons */}
            <div className="flex items-center space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Share:</span>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Article Content */}
        <Card className="mb-8 border-0 shadow-lg dark:bg-gray-800">
          <CardContent className="p-8 lg:p-12">
            <article 
              className="prose prose-xl max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </CardContent>
        </Card>

        {/* Author Bio */}
        <Card className="mb-8 border-0 shadow-lg dark:bg-gray-800">
          <CardContent className="p-6 lg:p-8">
            <div className="flex items-start space-x-4">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-bold text-xl">PS</span>
                <span className="text-blue-600 dark:text-blue-400 font-bold text-xl">PS</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">About {post.author}</h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{post.authorBio}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tags */}
        <Card className="mb-8 border-0 shadow-lg dark:bg-gray-800">
          <CardContent className="p-6 lg:p-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="px-3 py-1">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Related Articles */}
        <Card className="border-0 shadow-lg dark:bg-gray-800">
          <CardContent className="p-8 lg:p-12">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost) => {
                const IconComponent = relatedPost.icon;
                return (
                  <Card key={relatedPost.id} className="group hover:shadow-lg transition-all duration-300 dark:bg-gray-700">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                          <IconComponent className="h-5 w-5 text-blue-600" />
                          <IconComponent className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <Badge variant="secondary" className="text-xs">{relatedPost.category}</Badge>
                      </div>
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors">
                        {relatedPost.title}
                      </h4>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                          <Clock className="h-4 w-4 mr-1" />
                          {relatedPost.readTime}
                        </div>
                        <Button variant="ghost" size="sm" className="p-0 h-auto" asChild>
                          <Link href={`/blog/${relatedPost.id}`}>
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}