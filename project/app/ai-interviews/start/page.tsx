"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function InterviewStartPage() {
  const [jobPosition, setJobPosition] = useState('Software Engineer');
  const [jobDescription, setJobDescription] = useState('');
  const [level, setLevel] = useState('mid');
  const [duration, setDuration] = useState('30');
  const [type, setType] = useState('technical');
  const [loading, setLoading] = useState(false);
  const [parsed, setParsed] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setParsed(null);
    setLoading(true);

    try {
      const res = await fetch('http://localhost:4000/api/ai-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobPosition, jobDescription, level, duration, type })
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data?.error || 'Failed to generate questions');
        setLoading(false);
        return;
      }

      // The controller returns { ok: true, data: { parsed: cleanParsed, ... } }
      const parsedResp = data?.data?.parsed || data?.data;
      setParsed(parsedResp || null);
      // persist questions and metadata to sessionStorage for the interview page
      try {
        const qs = parsedResp?.interviewQuestions || parsedResp || [];
        if (typeof window !== 'undefined') {
          window.sessionStorage.setItem('aiInterviewQuestions', JSON.stringify(qs));
          
          // Store job metadata in sessionStorage
          const metadata = {
            jobTitle: jobPosition,
            jobDescription: jobDescription,
            level: level,
            duration: duration,
            type: type,
            timestamp: Date.now()
          };
          window.sessionStorage.setItem('metadata', JSON.stringify(metadata));
        }
      } catch (e) {
        console.log('Failed to persist questions and metadata to sessionStorage', e);
      }
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-gray-900 via-gray-900 to-black py-12">
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-200 to-violet-200 bg-clip-text text-transparent">Start Mock Interview</h1>
          <p className="text-blue-100/80 mt-2">Enter job details below and generate interview questions tailored to the role.</p>
        </div>

        <Card className="mb-8 backdrop-blur-lg bg-white/5 border border-white/10">
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <Label>Job Title</Label>
                <Input value={jobPosition} onChange={(e) => setJobPosition(e.target.value)} placeholder="e.g. Backend Engineer" />
              </div>

              <div>
                <Label>Job Description</Label>
                <Textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste job description here" rows={6} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label>Level</Label>
                  <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full p-2 rounded-lg bg-white/5 border border-white/10 text-white appearance-none focus:outline-none">
                    <option className="bg-[#071020] text-white" value="junior">Junior</option>
                    <option className="bg-[#071020] text-white" value="mid">Mid</option>
                    <option className="bg-[#071020] text-white" value="senior">Senior</option>
                  </select>
                </div>
                <div>
                  <Label>Duration (min)</Label>
                  <Input value={duration} onChange={(e) => setDuration(e.target.value)} />
                </div>
                <div>
                  <Label>Type</Label>
                  <select value={type} onChange={(e) => setType(e.target.value)} className="w-full p-2 rounded-lg bg-white/5 border border-white/10 text-white appearance-none focus:outline-none">
                    <option className="bg-[#071020] text-white" value="technical">Technical</option>
                    <option className="bg-[#071020] text-white" value="hr">HR</option>
                    <option className="bg-[#071020] text-white" value="behavioral">Behavioral</option>
                    <option className="bg-[#071020] text-white" value="coding">Coding</option>
                    <option className="bg-[#071020] text-white" value="system-design">System Design</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Button type="submit" className="bg-gradient-to-r from-blue-500 to-violet-500" disabled={loading}>
                  {loading ? 'Generating...' : 'Generate Questions'}
                </Button>
                <Link href="/ai-interviews" className="text-blue-200">Back</Link>
                {/* Open interview page in a new tab, only enabled when questions generated */}
                {parsed && (parsed.interviewQuestions || parsed.length) ? (
                  <Link href="/interview" className="ml-3 inline-flex items-center px-4 py-2 rounded-md bg-gradient-to-r from-emerald-500 to-green-500 text-white">
                    Take Interview
                  </Link>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>

        {error && (
          <div className="mb-4 text-red-400">{error}</div>
        )}

        {parsed && parsed.interviewQuestions && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-white">Generated Questions</h2>
            <div className="grid gap-4">
              {parsed.interviewQuestions.map((q: any, idx: number) => (
                <Card key={idx} className="backdrop-blur-md bg-white/3 border border-white/8">
                  <CardContent>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="text-lg font-semibold text-white">{idx + 1}. {q.question}</div>
                        <div className="mt-2 text-sm text-blue-100/80">Type: <span className="font-medium">{q.type}</span> • Difficulty: <span className="font-medium">{q.difficulty}</span> • Category: <span className="font-medium">{q.category}</span></div>
                        <div className="mt-3">
                          <Label className="text-sm">Suggested points</Label>
                          <textarea readOnly rows={Math.min(8, (q.suggested_points || []).length + 1)} value={(q.suggested_points || []).join('\n- ')} className="w-full mt-2 p-3 rounded-lg bg-white/5 text-sm text-blue-100/90 resize-y border border-white/6" />
                        </div>
                      </div>
                      <div className="w-24 text-right">
                        <Badge className="bg-blue-600/40">{q.difficulty}</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
