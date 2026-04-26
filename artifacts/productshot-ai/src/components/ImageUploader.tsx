import { useState, useRef } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';
import { UploadedFile } from '@/hooks/useImageUpload';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  files: UploadedFile[];
  onUpload: (files: File[]) => void;
  onRemove: (id: string) => void;
  maxFiles: number;
}

export function ImageUploader({ files, onUpload, onRemove, maxFiles }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUpload(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(Array.from(e.target.files));
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="w-full space-y-4">
      <div
        className={cn(
          "relative w-full rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out group cursor-pointer",
          isDragging 
            ? "border-primary bg-primary/10 neon-glow" 
            : "border-white/20 bg-white/5 hover:border-primary/50 hover:bg-white/10"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          multiple
          accept="image/jpeg,image/png,image/webp,image/heic"
          onChange={handleFileInput}
        />
        
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="p-4 rounded-full bg-white/5 mb-4 group-hover:bg-primary/20 transition-colors duration-300">
            <UploadCloud className={cn("w-8 h-8 transition-colors duration-300", isDragging ? "text-primary" : "text-muted-foreground group-hover:text-primary")} />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Drop your product photos</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Supports JPG, PNG, WebP, HEIC. High resolution works best.
          </p>
          <div className="text-xs px-3 py-1 rounded-full bg-white/10 text-white/70">
            {files.length} / {maxFiles} images uploaded
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {files.map((file) => (
            <div key={file.id} className="relative aspect-square rounded-lg overflow-hidden border border-white/10 group bg-card">
              <img
                src={file.previewUrl}
                alt="Upload preview"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(file.id);
                  }}
                  className="p-2 rounded-full bg-destructive text-destructive-foreground hover:scale-110 transition-transform"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          
          {files.length < maxFiles && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="relative aspect-square rounded-lg border border-dashed border-white/20 bg-white/5 flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all duration-300"
            >
              <ImageIcon className="w-6 h-6 mb-2" />
              <span className="text-xs font-medium">Add More</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
