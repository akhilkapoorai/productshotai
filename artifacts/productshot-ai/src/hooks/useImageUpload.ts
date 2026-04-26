import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { fileToBase64 } from '@/utils/fileToBase64';

export interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
  base64?: string;
}

const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

export const useImageUpload = () => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const { toast } = useToast();

  const handleFiles = useCallback(async (newFiles: File[]) => {
    const validFiles: File[] = [];

    for (const file of newFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: `${file.name} is not supported. Please use JPG, PNG, WebP, or HEIC.`,
          variant: "destructive"
        });
        continue;
      }
      
      if (file.size > MAX_FILE_SIZE) {
        toast({
          title: "File too large",
          description: `${file.name} exceeds the 10MB limit.`,
          variant: "destructive"
        });
        continue;
      }
      
      validFiles.push(file);
    }

    if (files.length + validFiles.length > MAX_FILES) {
      toast({
        title: "Too many files",
        description: `You can only upload up to ${MAX_FILES} images.`,
        variant: "destructive"
      });
      // Only take what we can fit
      validFiles.splice(MAX_FILES - files.length);
    }

    if (validFiles.length === 0) return;

    const processedFiles = await Promise.all(
      validFiles.map(async (file) => {
        const base64 = await fileToBase64(file);
        return {
          id: Math.random().toString(36).substring(7),
          file,
          previewUrl: URL.createObjectURL(file),
          base64
        };
      })
    );

    setFiles(prev => [...prev, ...processedFiles]);
  }, [files.length, toast]);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.previewUrl);
      }
      return prev.filter(f => f.id !== id);
    });
  }, []);

  const clearFiles = useCallback(() => {
    files.forEach(f => URL.revokeObjectURL(f.previewUrl));
    setFiles([]);
  }, [files]);

  return {
    files,
    handleFiles,
    removeFile,
    clearFiles,
    maxFiles: MAX_FILES
  };
};
