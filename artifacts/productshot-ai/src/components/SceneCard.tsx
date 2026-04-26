import { Download, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadImage } from '@/utils/downloadImage';

interface SceneCardProps {
  label: string;
  description: string;
  base64?: string;
  mimeType?: string;
  isLoading?: boolean;
  error?: string;
  onRetry?: () => void;
}

export function SceneCard({ label, description, base64, mimeType, isLoading, error, onRetry }: SceneCardProps) {
  const handleDownload = () => {
    if (base64 && mimeType) {
      const extension = mimeType.split('/')[1] || 'png';
      downloadImage(base64, mimeType, `${label.toLowerCase().replace(/\s+/g, '-')}.${extension}`);
    }
  };

  return (
    <div className="flex flex-col rounded-xl overflow-hidden glass-panel group transition-all duration-500 hover:neon-border hover:shadow-2xl">
      <div className="relative aspect-[4/5] bg-black/50 overflow-hidden">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center animate-pulse bg-white/5">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin mb-4" />
            <p className="text-sm text-muted-foreground font-medium">Generating scene...</p>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-destructive/10 border border-destructive/20">
            <AlertCircle className="w-8 h-8 text-destructive mb-3" />
            <p className="text-sm text-white font-medium mb-1">Generation failed</p>
            <p className="text-xs text-muted-foreground mb-4 line-clamp-3">{error}</p>
            {onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry} className="h-8 gap-2 border-destructive/50 hover:bg-destructive/20 text-white">
                <RefreshCw className="w-3 h-3" /> Retry
              </Button>
            )}
          </div>
        ) : base64 && mimeType ? (
          <>
            <img 
              src={`data:${mimeType};base64,${base64}`} 
              alt={label}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
              <Button 
                onClick={handleDownload}
                className="w-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-white/5">
            <p className="text-sm text-muted-foreground">Image unavailable</p>
          </div>
        )}
      </div>
      
      <div className="p-5 flex-1 flex flex-col bg-card/50">
        <h4 className="font-semibold text-white mb-2 text-lg">{label}</h4>
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed flex-1">
          {description}
        </p>
        
        {(!isLoading && !error && base64) && (
          <Button 
            variant="ghost" 
            className="w-full mt-4 md:hidden border-white/10 hover:bg-white/5 text-white"
            onClick={handleDownload}
          >
            <Download className="w-4 h-4 mr-2" /> Download
          </Button>
        )}
      </div>
    </div>
  );
}
