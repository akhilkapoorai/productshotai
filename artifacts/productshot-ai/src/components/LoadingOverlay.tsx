import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingOverlayProps {
  isVisible: boolean;
}

const MESSAGES = [
  "Analyzing your product…",
  "Identifying context…",
  "Creating lifestyle scenes…",
  "Almost ready…"
];

export function LoadingOverlay({ isVisible }: LoadingOverlayProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!isVisible) {
      setMessageIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="flex flex-col items-center p-8 rounded-2xl glass-panel max-w-sm w-full text-center animate-in fade-in zoom-in duration-300">
        <div className="relative mb-6">
          <div className="absolute inset-0 rounded-full neon-glow opacity-50 blur-md"></div>
          <Loader2 className="w-12 h-12 text-primary animate-spin relative z-10" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-2 neon-text-glow">Generating Magic</h3>
        <p className="text-sm text-muted-foreground h-5 transition-opacity duration-300 animate-pulse">
          {MESSAGES[messageIndex]}
        </p>
      </div>
    </div>
  );
}
