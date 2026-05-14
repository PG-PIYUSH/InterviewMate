"use client";
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

type SearchItem = {
  title?: string;
  link?: string;
  snippet?: string;
  date?: string | null;
  position?: string | number | null;
  source?: string | null;
};

type SearchResultsProps = {
  items?: SearchItem[];
  onSave?: (item: SearchItem) => void;
  onAddQuestion?: (item: SearchItem) => void;
};

export default function SearchResults({ items = [], onSave, onAddQuestion }: SearchResultsProps) {
  return (
    <div className="grid gap-4 justify-center">
      {items.map((it: SearchItem, idx: number) => (
        <ResultCard key={idx} item={it} onSave={onSave} onAddQuestion={onAddQuestion} />
      ))}
    </div>
  );
}

function ResultCard({ item, onSave, onAddQuestion }: { item: SearchItem; onSave?: (item: SearchItem) => void; onAddQuestion?: (item: SearchItem) => void }) {
  const [open, setOpen] = useState(false);
  const safeLink = item.link && (item.link.startsWith('http://') || item.link.startsWith('https://')) ? item.link : `https://${String(item.link || '')}`;
  return (
    <Card className="rounded-lg text-card-foreground shadow-sm transition-all w-full max-w-3xl">
      <CardContent>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex-1 text-center sm:text-left">
            <h3 className="mt-3 font-semibold text-lg bg-clip-text text-transparent bg-gradient-to-r from-sky-300 via-indigo-200 to-violet-200">{item.title}</h3>
            <div className="text-sm text-muted-foreground mt-1">{item.snippet}</div>
            <div className="mt-2 text-xs text-muted-foreground">{item.source} {item.date ? `• ${item.date}` : ''}</div>
          </div>
          <div className="ml-0 sm:ml-4 flex flex-col items-center gap-2">
            {item.position && <Badge>{item.position}</Badge>}
            <button className="text-sm text-blue-200" onClick={() => setOpen(v => !v)} aria-expanded={open}>{open ? 'Hide' : 'View action'}</button>
          </div>
        </div>

        {open && (
          <div className="mt-4 text-center sm:text-left">
            <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
              <a
                href={safeLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center bg-gradient-to-r from-blue-600 to-violet-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:opacity-95"
              >
                Open link
              </a>
              <Button variant="outline" onClick={() => onSave && onSave(item)}>Save</Button>
              <Button variant="ghost" onClick={() => onAddQuestion && onAddQuestion(item)}>Add to questions</Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
