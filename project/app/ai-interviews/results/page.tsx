"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import SearchResults from '@/components/search-results';

type SearchItem = {
  title?: string;
  link?: string;
  snippet?: string;
  date?: string | null;
  position?: string | number | null;
  source?: string | null;
};

export default function ResultsPage() {
  const [items, setItems] = useState<SearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.sessionStorage.getItem('aiSearchResults') : null;
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) setItems(parsed.slice(0, 200));
    } catch (e) {
      setError('Failed to load results');
    }
  }, []);

  async function handleSave(item: SearchItem) {
    try {
      setLoading(true);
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
    } finally {
      setLoading(false);
    }
  }

  function handleAddQuestion(item: SearchItem) {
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50 via-white to-violet-50/40 dark:from-gray-900 dark:via-gray-800/95 dark:to-indigo-950/90 z-0"></div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12">
        <div className="mb-8 flex flex-col sm:flex-row items-center justify-between">
          <div className="text-center sm:text-left">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-sky-300 via-indigo-200 to-violet-200 bg-clip-text text-transparent">Search Results</h1>
            <p className="text-sm text-muted-foreground">Displaying results from your recent search.</p>
          </div>
          <div className="flex items-center gap-3 mt-4 sm:mt-0">
            <Link href="/ai-interviews">
              <Button variant="outline">Back</Button>
            </Link>
          </div>
        </div>

        <Card className="p-4 mb-6 bg-white/10 dark:bg-gray-800/60 border border-white/10">
          <CardContent>
            {loading && <div className="text-sm text-blue-200">Processing...</div>}
            {error && <div className="text-sm text-red-400">{error}</div>}
            {items && items.length > 0 ? (
              <SearchResults items={items} onSave={handleSave} onAddQuestion={handleAddQuestion} />
            ) : (
              <div className="text-sm text-gray-500">No results found. Return to the search page to try again.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
