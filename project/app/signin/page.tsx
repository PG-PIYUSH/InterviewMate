'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useAutoSave } from '@/hooks/use-auto-save';
import { signInSchema, type SignInFormData } from '@/lib/validation';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import {
  Brain,
  Mail,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export default function SignInPage() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saving' | 'saved' | null>(null);

  // Form setup with react-hook-form and zod validation
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    }
  });

  const watchedData = watch();
  const rememberMe = watch('rememberMe');

  // Auto-save functionality (only if remember me is checked)
  const { loadFromStorage, clearStorage } = useAutoSave({
    key: 'signin-form-data',
    data: rememberMe ? { email: watchedData.email } : {},
    delay: 1000,
    enabled: rememberMe
  });

  useEffect(() => {
    // Load saved data on mount if remember me was previously checked
    const savedData = loadFromStorage();
    if (savedData && savedData.email) {
      setValue('email', savedData.email);
      setValue('rememberMe', true);
      setAutoSaveStatus('saved');
      setTimeout(() => setAutoSaveStatus(null), 2000);
    }
  }, [setValue, loadFromStorage]);

  // Auto-save status effect (only when remember me is checked)
  useEffect(() => {
    if (rememberMe && watchedData.email) {
      setAutoSaveStatus('saving');
      const timer = setTimeout(() => {
        setAutoSaveStatus('saved');
        setTimeout(() => setAutoSaveStatus(null), 1500);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [watchedData.email, rememberMe]);

  const onSubmit = async (data: SignInFormData) => {
    setIsSubmitting(true);
    try {
      console.log('Attempting sign in with email:', data.email);
      const response = await apiClient.signIn(data.email, data.password);
      console.log('Sign in successful:', response);

      // Clear auto-saved data if remember me is not checked
      if (!data.rememberMe) {
        clearStorage();
      }

      // Determine values returned by the backend, fallback to any existing localStorage 'user' fields
      let fallback: any = null;
      try {
        const stored = localStorage.getItem('user');
        if (stored) fallback = JSON.parse(stored);
      } catch (e) {
        fallback = null;
      }

      const name = response.name || fallback?.name || '';
      const token = response.token || fallback?.token || '';
      const role = response.role || fallback?.role || undefined;
      const id = response.userId || fallback?.id || fallback?._id || undefined;

      // Use AuthContext to persist user and trigger redirect (AuthProvider handles redirect)
      login({ name, token, role, id });
    } catch (error) {
      console.error('Sign in error:', error);
      alert(error instanceof Error ? error.message : 'Failed to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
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
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-300">Sign in to your account to continue</p>
        </div>

        {/* Auto-save Status */}
        {autoSaveStatus && rememberMe && (
          <div className="text-center mb-4">
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
              autoSaveStatus === 'saving' 
                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' 
                : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
            }`}>
              {autoSaveStatus === 'saving' ? 'Saving email...' : 'Email saved'}
            </div>
          </div>
        )}

        {/* Sign In Form */}
        <Card className="border-0 shadow-xl dark:bg-gray-800">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <Label htmlFor="email">Email address</Label>
                <div className="mt-1 relative">
                  <Input
                    id="email"
                    {...register('email')}
                    type="email"
                    autoComplete="email"
                    className="pl-10"
                  />
                  <Mail className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <div className="mt-1 relative">
                  <Input
                    id="password"
                    {...register('password')}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    className="pl-10 pr-10"
                  />
                  <Lock className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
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
                  <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    {...register('rememberMe')}
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <Label htmlFor="remember-me" className="ml-2 text-sm text-gray-600 dark:text-gray-300">
                    Remember my email
                  </Label>
                </div>

                <Link href="/forgot-password" className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-500">
                  Forgot your password?
                </Link>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700"
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            <div className="mt-6">
              <Separator className="my-4" />
              <p className="text-center text-sm text-gray-600 dark:text-gray-300">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500">
                  Sign up for free
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 dark:text-gray-400">
          <p>
            By signing in, you agree to our{' '}
            <Link href="/terms" className="text-blue-600 dark:text-blue-400 hover:text-blue-500">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/privacy" className="text-blue-600 dark:text-blue-400 hover:text-blue-500">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

