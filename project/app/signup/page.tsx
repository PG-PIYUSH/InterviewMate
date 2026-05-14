'use client';

import Turnstile from "react-turnstile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { ProgressIndicator } from '@/components/ui/progress-indicator';
import { 
  Brain,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  GraduationCap,
  Building2,
  Users
} from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const searchParams = useSearchParams();
  const router = useRouter();

  const [formData, setFormData] = useState({
    userType: 'student',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    college: '',
    company: '',
    institution: '',
    password: '',
    confirmPassword: '',
    terms: false,
    marketing: false,
  });

  const totalSteps = 4;
  const steps = ['User Type', 'Personal Info', 'Organization', 'Password & Terms'];
  const plan = searchParams?.get('plan') || 'free';

  // Auto-save to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('signup-form-data', JSON.stringify(formData));
    }, 1000);
    return () => clearTimeout(timer);
  }, [formData]);

  // Load saved data on mount
  useEffect(() => {
    const savedData = localStorage.getItem('signup-form-data');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setFormData(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Failed to load saved data:', error);
      }
    }

    // Get user type from URL
    const typeParam = searchParams?.get('type');
    if (typeParam && ['student', 'recruiter', 'institution'].includes(typeParam)) {
      setFormData(prev => ({ ...prev, userType: typeParam }));
    }
  }, [searchParams]);

  const userTypes = [
    { id: 'student', label: 'Student/Job Seeker', icon: Users, description: 'Practice interviews and build your career' },
    { id: 'recruiter', label: 'Recruiter', icon: Building2, description: 'Screen candidates efficiently' },
    { id: 'institution', label: 'Institution', icon: GraduationCap, description: 'Manage student placements' }
  ];

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.userType) {
          newErrors.userType = 'Please select your user type';
        }
        break;
      case 2:
        if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
        if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
        if (!formData.email.trim()) {
          newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
          newErrors.email = 'Please enter a valid email';
        }
        if (!formData.phone.trim()) {
          newErrors.phone = 'Phone number is required';
        } else if (!/^(\+\d{1,3}[- ]?)?\d{10}$/.test(formData.phone)) {
          newErrors.phone = 'Please enter a valid phone number';
        }
        break;
      case 3:
        if (formData.userType === 'student' && !formData.college.trim()) {
          newErrors.college = 'College/University is required';
        }
        if (formData.userType === 'recruiter' && !formData.company.trim()) {
          newErrors.company = 'Company name is required';
        }
        if (formData.userType === 'institution' && !formData.institution.trim()) {
          newErrors.institution = 'Institution name is required';
        }
        break;
      case 4:
        if (!formData.password) {
          newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
          newErrors.password = 'Password must be at least 8 characters';
        }
        if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        }
        if (!formData.terms) {
          newErrors.terms = 'You must agree to the terms';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;
    // If final step, ensure captcha verified
    if (currentStep === totalSteps && !captchaToken) {
      alert('Please verify CAPTCHA before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Register user with backend API
  const { firstName, lastName, email, phone, password, userType, college, company, institution } = formData;
      
      console.log('Registering new user:', {
        firstName,
        lastName,
        email,
        phone: phone.replace(/\D/g, ''), // Strip non-digits from phone
      });
      
      const response = await apiClient.signUp({
        firstName,
        lastName,
        email,
        phone,
        password,
        role: userType,
        college: college,
        company: company,
        institution: institution,
        captchaToken,
      });
      
      console.log('Registration successful:', response);
      
      // Clear saved form data
      localStorage.removeItem('signup-form-data');
      
      // Show success message
      alert('Account created successfully! Please sign in.');
      
      // Redirect to signin page after a short delay
      setTimeout(() => {
        router.push('/signin');
      }, 1500);
    } catch (error) {
      console.error('Registration error:', error);
      alert(error instanceof Error ? error.message : 'Failed to create account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">I am a:</Label>
              <div className="mt-3 space-y-3">
                {userTypes.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <div key={type.id} className="flex items-center space-x-3">
                      <Checkbox
                        id={type.id}
                        checked={formData.userType === type.id}
                        onCheckedChange={() => updateFormData('userType', type.id)}
                      />
                      <div className="flex items-center space-x-3 flex-1">
                        <IconComponent className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                        <div>
                          <Label htmlFor={type.id} className="font-medium cursor-pointer">
                            {type.label}
                          </Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{type.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {errors.userType && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-2">{errors.userType}</p>
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <div className="mt-1 relative">
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => updateFormData('firstName', e.target.value)}
                    placeholder="John"
                    className="pl-10"
                  />
                  <User className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                </div>
                {errors.firstName && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.firstName}</p>
                )}
              </div>

              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <div className="mt-1 relative">
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => updateFormData('lastName', e.target.value)}
                    placeholder="Doe"
                    className="pl-10"
                  />
                  <User className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                </div>
                {errors.lastName && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.lastName}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email address</Label>
              <div className="mt-1 relative">
                <Input
                  id="email"
                  value={formData.email}
                  onChange={(e) => updateFormData('email', e.target.value)}
                  type="email"
                  placeholder="john@example.com"
                  className="pl-10"
                />
                <Mail className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
              </div>
              {errors.email && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <div className="mt-1 relative">
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => updateFormData('phone', e.target.value)}
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="pl-10"
                />
                <Phone className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
              </div>
              {errors.phone && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.phone}</p>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            {formData.userType === 'student' && (
              <div>
                <Label htmlFor="college">College/University</Label>
                <div className="mt-1 relative">
                  <Input
                    id="college"
                    value={formData.college}
                    onChange={(e) => updateFormData('college', e.target.value)}
                    placeholder="e.g., NIT Delhi"
                    className="pl-10"
                  />
                  <GraduationCap className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                </div>
                {errors.college && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.college}</p>
                )}
              </div>
            )}

            {formData.userType === 'recruiter' && (
              <div>
                <Label htmlFor="company">Company Name</Label>
                <div className="mt-1 relative">
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => updateFormData('company', e.target.value)}
                    placeholder="e.g., Google"
                    className="pl-10"
                  />
                  <Building2 className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                </div>
                {errors.company && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.company}</p>
                )}
              </div>
            )}

            {formData.userType === 'institution' && (
              <div>
                <Label htmlFor="institution">Institution Name</Label>
                <div className="mt-1 relative">
                  <Input
                    id="institution"
                    value={formData.institution}
                    onChange={(e) => updateFormData('institution', e.target.value)}
                    placeholder="e.g., NIT Delhi"
                    className="pl-10"
                  />
                  <GraduationCap className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                </div>
                {errors.institution && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.institution}</p>
                )}
              </div>
            )}
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="mt-1 relative">
                <Input
                  id="password"
                  value={formData.password}
                  onChange={(e) => updateFormData('password', e.target.value)}
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  className="pl-10 pr-10"
                />
                <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.password}</p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="mt-1 relative">
                <Input
                  id="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  className="pl-10 pr-10"
                />
                <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Checkbox 
                  id="terms" 
                  checked={formData.terms}
                  onCheckedChange={(checked) => updateFormData('terms', !!checked)}
                />
                <div className="text-sm">
                  <Label htmlFor="terms" className="cursor-pointer">
                    I agree to the{' '}
                    <Link href="/terms" className="text-blue-600 dark:text-blue-400 hover:text-blue-500">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="text-blue-600 dark:text-blue-400 hover:text-blue-500">
                      Privacy Policy
                    </Link>
                  </Label>
                </div>
              </div>
              {errors.terms && (
                <p className="text-sm text-red-600 dark:text-red-400">{errors.terms}</p>
              )}

              <div className="flex items-start space-x-3">
                <Checkbox 
                  id="marketing" 
                  checked={formData.marketing}
                  onCheckedChange={(checked) => updateFormData('marketing', !!checked)}
                />
                <Label htmlFor="marketing" className="text-sm cursor-pointer">
                  I&apos;d like to receive updates about new features and career tips via email
                </Label>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-violet-50 to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center mb-6">
            <Brain className="h-12 w-12 text-blue-600 mr-3" />
            <span className="text-2xl font-bold text-gray-900 dark:text-white">InterviewMate</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Create your account</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            {plan === 'premium' ? 'Start your Premium journey' : 'Get started for free'}
          </p>
        </div>

        {/* Plan Badge */}
        {plan === 'premium' && (
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-full text-sm font-medium">
              Premium Plan Selected - ₹199/month
            </div>
          </div>
        )}

        {/* Sign Up Form */}
        <Card className="border-0 shadow-xl dark:bg-gray-800">
          <CardContent className="p-8">
            {/* Progress Indicator */}
            <ProgressIndicator 
              currentStep={currentStep}
              totalSteps={totalSteps}
              steps={steps}
              className="mb-8"
            />

            <form onSubmit={handleSubmit} className="space-y-6">
              {renderStepContent()}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                {currentStep === totalSteps && (
                  <div className="absolute left-6 -translate-y-10">
                    <Turnstile
                      sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                      onVerify={(token) => setCaptchaToken(token)}
                    />
                  </div>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className={currentStep === 1 ? 'invisible' : ''}
                >
                  Previous
                </Button>

                {currentStep < totalSteps ? (
                  <Button
                    type="button"
                    onClick={nextStep}
                    className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700"
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700"
                  >
                    {isSubmitting ? 'Creating Account...' : (plan === 'premium' ? 'Start Premium Trial' : 'Create Account')}
                  </Button>
                )}
              </div>
            </form>

            <div className="mt-6">
              <Separator className="my-4" />
              <p className="text-center text-sm text-gray-600 dark:text-gray-300">
                Already have an account?{' '}
                <Link href="/signin" className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500">
                  Sign in here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Plan Summary - Only show on final step */}
        {plan === 'premium' && currentStep === totalSteps && (
          <Card className="bg-gradient-to-r from-blue-50 to-violet-50 dark:from-blue-900/20 dark:to-violet-900/20 border-blue-200 dark:border-blue-800">
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Premium Plan Benefits</h3>
              <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                <li>• Unlimited AI feedback & analytics</li>
                <li>• Unlimited company-specific prep</li>
                <li>• Premium resume templates</li>
                <li>• Priority support</li>
                <li>• Bootcamp access</li>
              </ul>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                14-day free trial, then ₹199/month. Cancel anytime.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}