'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { 
  Search, 
  Users, 
  Building2, 
  GraduationCap,
  MessageSquare,
  Shield,
  CreditCard,
  Settings,
  HelpCircle,
  Mail
} from 'lucide-react';
import Link from 'next/link';

export default function FAQPage() {
  const faqCategories = [
    {
      id: 'students',
      title: 'For Students',
      icon: Users,
      color: 'blue',
      faqs: [
        {
          question: 'How does the AI mock interview system work?',
          answer: 'Our AI mock interview system uses advanced natural language processing to conduct realistic interview simulations. It asks relevant questions based on your target role and company, analyzes your responses in real-time, and provides detailed feedback on areas like communication clarity, technical depth, and confidence level. The AI adapts to your responses and can ask follow-up questions just like a real interviewer would.'
        },
        {
          question: 'Is my personal data and interview responses secure?',
          answer: 'Yes, we take data security very seriously. All your personal information and interview responses are encrypted using industry-standard AES-256 encryption and stored securely on our servers. We comply with GDPR and other privacy regulations. Your data is never shared with third parties without your explicit consent, and you can request deletion of your data at any time.'
        },
        {
          question: 'Can I practice interviews for specific companies?',
          answer: 'Absolutely! Our platform includes company-specific interview preparation for 500+ companies including Google, Microsoft, Amazon, Apple, and many others. We have curated question banks based on real interview experiences and company-specific interview patterns. Premium users get unlimited access to all company-specific preparations.'
        },
        {
          question: 'How accurate is the AI feedback?',
          answer: 'Our AI feedback system has been trained on thousands of real interview scenarios and validated by industry experts. It achieves 85%+ accuracy in assessing communication skills and 90%+ accuracy in technical evaluations. The feedback includes specific suggestions for improvement, performance scores, and benchmarking against successful candidates in similar roles.'
        },
        {
          question: 'Do I get certificates after completing mock interviews?',
          answer: 'Yes! Premium users receive digital certificates upon completing our structured interview bootcamps and achieving certain performance milestones. These certificates are recognized by our partner companies and can be added to your LinkedIn profile. We also provide detailed performance reports that you can share with potential employers.'
        },
        {
          question: 'Can I track my progress over time?',
          answer: 'Yes, our analytics dashboard provides comprehensive progress tracking. You can see your improvement trends across different skill areas, compare your performance with industry benchmarks, and identify specific areas that need more practice. The system also provides personalized recommendations for your next practice sessions.'
        }
      ]
    },
    {
      id: 'recruiters',
      title: 'For Recruiters',
      icon: Building2,
      color: 'violet',
      faqs: [
        {
          question: 'How does AI-powered candidate screening work?',
          answer: 'Our AI screening system evaluates candidates through structured interviews and assessments. It analyzes responses for technical competency, communication skills, cultural fit, and role-specific requirements. The system provides detailed candidate reports with scores, strengths, weaknesses, and recommendations, helping you make informed hiring decisions faster.'
        },
        {
          question: 'Can I customize screening criteria for my company?',
          answer: 'Yes, you can fully customize the screening process to match your company\'s specific requirements. This includes setting custom evaluation criteria, adding company-specific questions, defining scoring weights for different skills, and creating role-specific assessment templates. Our team can also help you set up custom integrations with your existing HR systems.'
        },
        {
          question: 'How much time does AI screening save compared to manual screening?',
          answer: 'Our clients typically report 60-70% time savings in their initial screening process. What used to take hours of manual resume review and phone screenings can now be completed in minutes. The AI can process hundreds of candidates simultaneously while providing consistent, unbiased evaluations based on your predefined criteria.'
        },
        {
          question: 'What kind of analytics and insights do you provide?',
          answer: 'We provide comprehensive recruitment analytics including candidate quality trends, common skill gaps in your applicant pool, time-to-hire metrics, and success rate analysis. You can also get insights into market salary trends, competitor analysis, and recommendations for improving your hiring process based on industry benchmarks.'
        },
        {
          question: 'Is there an API for integration with our existing systems?',
          answer: 'Yes, we offer a comprehensive REST API that allows seamless integration with popular ATS systems like Workday, BambooHR, Greenhouse, and others. Our API supports candidate data synchronization, automated screening triggers, and real-time results updates. We also provide webhooks for event-driven integrations.'
        },
        {
          question: 'What support do you provide for enterprise clients?',
          answer: 'Enterprise clients receive dedicated account management, priority support, custom training sessions for your HR team, and quarterly business reviews. We also offer on-site implementation support, custom feature development, and SLA guarantees for uptime and response times.'
        }
      ]
    },
    {
      id: 'institutions',
      title: 'For Institutions',
      icon: GraduationCap,
      color: 'green',
      faqs: [
        {
          question: 'How can we integrate InterviewMate into our placement process?',
          answer: 'We offer seamless integration with your existing placement infrastructure. This includes bulk student onboarding, custom branding for your institution, integration with your student information systems, and dedicated placement officer dashboards. We can also provide API access for deeper integration with your existing systems and workflows.'
        },
        {
          question: 'What kind of placement analytics do you provide?',
          answer: 'Our institutional dashboard provides comprehensive placement analytics including department-wise student readiness scores, skill gap analysis, recruiter engagement metrics, placement success rates, and trend analysis over time. You can generate detailed reports for management, track ROI of placement activities, and identify areas for curriculum improvement.'
        },
        {
          question: 'Can we customize the platform for our institution\'s needs?',
          answer: 'Yes, we offer extensive customization options for educational institutions. This includes custom branding, institution-specific assessment criteria, integration with your academic calendar, custom reporting formats, and specialized features for different departments. We work closely with your placement team to ensure the platform meets your specific requirements.'
        },
        {
          question: 'How do you handle bulk student management?',
          answer: 'Our platform supports bulk operations for managing thousands of students efficiently. You can bulk upload student data via CSV files, assign students to different programs or mentors, send bulk communications, and generate batch reports. We also provide role-based access controls for different staff members and automated workflows for common administrative tasks.'
        },
        {
          question: 'What training and support do you provide to our staff?',
          answer: 'We provide comprehensive training programs for your placement officers and faculty members. This includes initial onboarding sessions, regular training workshops, detailed documentation, video tutorials, and ongoing support. We also offer train-the-trainer programs so your staff can effectively guide students in using the platform.'
        },
        {
          question: 'How do you measure the success of placement activities?',
          answer: 'We track multiple success metrics including student engagement rates, skill improvement trends, interview success rates, placement rates by department, average salary packages, and recruiter satisfaction scores. Our analytics help you identify successful strategies and areas for improvement in your placement process.'
        }
      ]
    }
  ];

  const generalFAQs = [
    {
      question: 'What makes InterviewMate different from other interview preparation platforms?',
      answer: 'InterviewMate combines advanced AI technology with industry expertise to provide personalized, adaptive interview preparation. Unlike static platforms, our AI learns from your responses and provides real-time feedback. We also offer comprehensive career analytics, company-specific preparation, and integration capabilities that make us a complete career development solution.'
    },
    {
      question: 'Do you offer a free trial?',
      answer: 'Yes! We offer a generous free plan that includes unlimited mock interviews, basic AI feedback, and access to 2 company-specific interview preparations per month. You can upgrade to Premium anytime to unlock unlimited features, detailed analytics, and advanced preparation tools.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit cards (Visa, MasterCard, American Express), debit cards, UPI payments, net banking, and digital wallets. For enterprise clients, we also offer invoice-based billing and custom payment terms. All transactions are secured with bank-level encryption.'
    },
    {
      question: 'Can I cancel my subscription anytime?',
      answer: 'Yes, you can cancel your subscription at any time from your account settings. There are no cancellation fees or penalties. If you cancel, you\'ll continue to have access to premium features until the end of your current billing period, after which your account will automatically switch to the free plan.'
    },
    {
      question: 'Do you provide customer support?',
      answer: 'We provide comprehensive customer support through multiple channels including email, live chat, and phone support. Premium users get priority support with faster response times. We also have an extensive knowledge base, video tutorials, and community forums where you can find answers to common questions.'
    }
  ];

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900 surface-gradient py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Find answers to common questions about InterviewMate. Can&apos;t find what you&apos;re looking for? Contact our support team.
          </p>
        </div>

        {/* Search */}
        <div className="mb-12">
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 h-5 w-5" />
            <Input 
              placeholder="Search FAQs..." 
              className="pl-10"
            />
          </div>
        </div>

        {/* Category-based FAQs */}
        <div className="space-y-12">
          {faqCategories.map((category) => {
            const IconComponent = category.icon;
            return (
              <div key={category.id}>
                <div className="flex items-center mb-8">
                  <div className={`w-12 h-12 bg-${category.color}-100 dark:bg-${category.color}-900/30 rounded-xl flex items-center justify-center mr-4`}>
                    <IconComponent className={`h-6 w-6 text-${category.color}-600 dark:text-${category.color}-400`} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{category.title}</h2>
                </div>

                <Card className="border-0 shadow-lg dark:bg-gray-800">
                  <CardContent className="p-0">
                    <Accordion type="single" collapsible className="space-y-0">
                      {category.faqs.map((faq, index) => (
                        <AccordionItem 
                          key={index} 
                          value={`${category.id}-${index}`}
                          className="border-b last:border-b-0"
                        >
                          <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-gray-50 dark:hover:bg-gray-700">
                            <span className="text-left font-semibold">{faq.question}</span>
                          </AccordionTrigger>
                          <AccordionContent className="px-6 pb-4 text-gray-600 dark:text-gray-300">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>

        {/* General FAQs */}
        <div className="mt-16">
          <div className="flex items-center mb-8">
            <div className="w-12 h-12 bg-surface-card dark:bg-gray-800 rounded-xl flex items-center justify-center mr-4">
              <HelpCircle className="h-6 w-6 text-gray-600 dark:text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">General Questions</h2>
          </div>

          <Card className="border-0 shadow-lg dark:bg-gray-800">
            <CardContent className="p-0">
              <Accordion type="single" collapsible className="space-y-0">
                {generalFAQs.map((faq, index) => (
                  <AccordionItem 
                    key={index} 
                    value={`general-${index}`}
                    className="border-b last:border-b-0"
                  >
                    <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-gray-50 dark:hover:bg-gray-700">
                      <span className="text-left font-semibold">{faq.question}</span>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-4 text-gray-600 dark:text-gray-300">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>

        {/* Contact Support */}
        <Card className="mt-16 bg-gradient-to-r from-blue-50 to-violet-50 dark:from-blue-900/20 dark:to-violet-900/20 border-0">
          <CardContent className="p-8 text-center">
            <Mail className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Still have questions?
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
              Our support team is here to help. Get in touch and we&#39;ll get back to you as soon as possible.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700" asChild>
                <Link href="/contact">Contact Support</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/help">Visit Help Center</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}