'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';

interface DragDropUploadProps {
  onFileSelect: (file: File) => void;
  acceptedTypes?: string[];
  maxSize?: number; // in MB
  className?: string;
}

export function DragDropUpload({ 
  onFileSelect, 
  acceptedTypes = ['.pdf', '.doc', '.docx'], 
  maxSize = 10,
  className = '' 
}: DragDropUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      return `File size must be less than ${maxSize}MB`;
    }

    // Check file type
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedTypes.includes(fileExtension)) {
      return `Please upload a file with one of these extensions: ${acceptedTypes.join(', ')}`;
    }

    return null;
  }, [acceptedTypes, maxSize]);

  const handleFileSelect = useCallback((file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    onFileSelect(file);
  }, [validateFile, onFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const openFileDialog = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className={`w-full ${className}`}>
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 cursor-pointer
          ${isDragging 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          }
          ${error ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          onChange={handleInputChange}
          className="hidden"
        />

        <div className="flex flex-col items-center space-y-4">
          {error ? (
            <AlertCircle className="h-12 w-12 text-red-500" />
          ) : (
            <div className={`
              w-16 h-16 rounded-full flex items-center justify-center transition-colors
              ${isDragging 
                ? 'bg-blue-100 dark:bg-blue-900/30' 
                : 'bg-gray-100 dark:bg-gray-800'
              }
            `}>
              {isDragging ? (
                <FileText className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              ) : (
                <Upload className="h-8 w-8 text-gray-600 dark:text-gray-400" />
              )}
            </div>
          )}

          <div>
            <h3 className={`text-lg font-medium mb-2 ${
              error ? 'text-red-900 dark:text-red-100' : 'text-gray-900 dark:text-white'
            }`}>
              {isDragging ? 'Drop your file here' : 'Upload your resume'}
            </h3>
            
            {error ? (
              <p className="text-sm text-red-600 dark:text-red-400 mb-4">{error}</p>
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Drag and drop your file here, or click to browse
              </p>
            )}

            <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
              <p>Supported formats: {acceptedTypes.join(', ')}</p>
              <p>Maximum size: {maxSize}MB</p>
            </div>
          </div>

          {!isDragging && !error && (
            <Button variant="outline" size="sm" type="button">
              <Upload className="h-4 w-4 mr-2" />
              Choose File
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 flex justify-center">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setError(null)}
            className="text-red-600 border-red-300 hover:bg-red-50"
          >
            <X className="h-4 w-4 mr-2" />
            Clear Error
          </Button>
        </div>
      )}
    </div>
  );
}