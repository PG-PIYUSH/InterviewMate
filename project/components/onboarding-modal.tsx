"use client";

import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export default function OnboardingModal({ open, onOpenChange }: { open?: boolean; onOpenChange?: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Welcome to the AI Resume Analyzer</DialogTitle>
          <DialogDescription>
            A quick guide to help you get the best results.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2 text-sm text-muted-foreground">
          <ol className="list-decimal list-inside space-y-2">
            <li>
              Upload a clean, recent resume (PDF or DOCX). We prefer a one- or two-page resume.
            </li>
            <li>
              Paste the job description you are applying for — this helps the analyzer match keywords and role expectations.
            </li>
            <li>
              Review the suggestions and use the actionable examples to improve impact and ATS compatibility.
            </li>
          </ol>
        </div>

        <DialogFooter>
          <Button onClick={() => onOpenChange?.(false)}>Got it</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
