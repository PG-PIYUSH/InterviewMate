'use client';

import { useEffect, useRef, useCallback } from 'react';

interface UseAutoSaveOptions {
  key: string;
  data: any;
  delay?: number;
  enabled?: boolean;
}

export function useAutoSave({ key, data, delay = 1000, enabled = true }: UseAutoSaveOptions) {
  const timeoutRef = useRef<NodeJS.Timeout>();
  const previousDataRef = useRef<string>();

  const saveToStorage = useCallback((dataToSave: any) => {
    try {
      const serializedData = JSON.stringify(dataToSave);
      localStorage.setItem(key, serializedData);
      console.log(`Auto-saved data for key: ${key}`);
    } catch (error) {
      console.error('Failed to save data to localStorage:', error);
    }
  }, [key]);

  const loadFromStorage = useCallback((): any => {
    try {
      const savedData = localStorage.getItem(key);
      if (savedData) {
        return JSON.parse(savedData);
      }
    } catch (error) {
      console.error('Failed to load data from localStorage:', error);
    }
    return null;
  }, [key]);

  const clearStorage = useCallback(() => {
    try {
      localStorage.removeItem(key);
      console.log(`Cleared auto-save data for key: ${key}`);
    } catch (error) {
      console.error('Failed to clear data from localStorage:', error);
    }
  }, [key]);

  // Auto-save effect
  useEffect(() => {
    if (!enabled) return;

    const currentDataString = JSON.stringify(data);
    
    // Only save if data has changed
    if (currentDataString !== previousDataRef.current) {
      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Set new timeout for debounced save
      timeoutRef.current = setTimeout(() => {
        saveToStorage(data);
        previousDataRef.current = currentDataString;
      }, delay);
    }

    // Cleanup timeout on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, delay, enabled, saveToStorage]);

  return {
    loadFromStorage,
    clearStorage,
    saveToStorage
  };
}