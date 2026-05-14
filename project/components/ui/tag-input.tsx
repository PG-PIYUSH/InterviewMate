"use client";

import React, { useState } from 'react';

interface TagInputProps {
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}

export default function TagInput({ value = [], onChange, placeholder = '' }: TagInputProps): JSX.Element {
  const [input, setInput] = useState<string>('');

  const addTag = (tag: string) => {
    const t = tag.trim();
    if (!t) return;
    if (value.includes(t)) return;
    onChange([...value, t]);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(input);
      setInput('');
    }
    if (e.key === 'Backspace' && input === '') {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="border border-neutral-700 rounded px-2 py-1 bg-neutral-900">
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((v, i) => (
          <span key={i} className="px-2 py-1 bg-neutral-800 rounded text-sm flex items-center gap-2">
            {v}
            <button onClick={() => onChange(value.filter((_, idx) => idx !== i))} className="ml-2 text-red-400">×</button>
          </span>
        ))}
      </div>
      <input className="w-full bg-transparent outline-none p-1 text-sm" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} placeholder={placeholder} />
    </div>
  );
}
