'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type AdminQuestionPayload = {
  role: string;
  level: 'junior' | 'mid' | 'senior';
  question: string;
  category: string;
  type: string;
  source: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';
const TOKEN_KEY = 'adminPanelToken';

export default function AdminPage() {
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState<AdminQuestionPayload>({
    role: 'Software Engineer',
    level: 'mid',
    question: '',
    category: 'system-design',
    type: 'system-design',
    source: 'company-specific',
  });

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(TOKEN_KEY);
      if (stored) setToken(stored);
    } catch (_) {
      // ignore storage errors
    }
  }, []);

  const loginAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.message || 'Admin login failed');
        return;
      }

      const receivedToken = data?.token;
      if (!receivedToken) {
        alert('No token received from admin login');
        return;
      }

      setToken(receivedToken);
      try {
        sessionStorage.setItem(TOKEN_KEY, receivedToken);
      } catch (_) {
        // ignore storage errors
      }
      alert('Admin login successful');
    } catch (err) {
      alert(`Login error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const submitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      alert('Please login as admin first.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/admin/questions/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': token,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.message || 'Failed to add question');
        return;
      }

      alert('Question added successfully');
      setForm((prev) => ({ ...prev, question: '' }));
    } catch (err) {
      alert(`Submit error: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const logoutAdmin = () => {
    setToken(null);
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch (_) {
      // ignore storage errors
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Simple admin page to login and add custom interview questions.
        </p>

        {!token ? (
          <Card>
            <CardHeader>
              <CardTitle>Admin Login</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={loginAdmin} className="space-y-4">
                <div>
                  <Label htmlFor="adminId">Admin ID</Label>
                  <Input id="adminId" value={adminId} onChange={(e) => setAdminId(e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" disabled={isLoggingIn}>
                  {isLoggingIn ? 'Logging in...' : 'Login'}
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Add Interview Question</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitQuestion} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <Input
                      id="role"
                      value={form.role}
                      onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="level">Level</Label>
                    <select
                      id="level"
                      value={form.level}
                      onChange={(e) => setForm((prev) => ({ ...prev, level: e.target.value as AdminQuestionPayload['level'] }))}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="junior">junior</option>
                      <option value="mid">mid</option>
                      <option value="senior">senior</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="question">Question</Label>
                  <Textarea
                    id="question"
                    value={form.question}
                    onChange={(e) => setForm((prev) => ({ ...prev, question: e.target.value }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Input
                      id="type"
                      value={form.type}
                      onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={form.category}
                      onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="source">Source</Label>
                    <Input
                      id="source"
                      value={form.source}
                      onChange={(e) => setForm((prev) => ({ ...prev, source: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Add Question'}
                  </Button>
                  <Button type="button" variant="outline" onClick={logoutAdmin}>
                    Logout
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
