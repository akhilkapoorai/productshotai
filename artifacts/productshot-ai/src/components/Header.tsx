import { Camera, Sparkles } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20 neon-border">
            <Camera className="w-4 h-4 text-primary" />
            <Sparkles className="w-3 h-3 text-primary absolute -top-1 -right-1" />
          </div>
          <span className="font-bold text-lg tracking-tight neon-text-glow text-white">ProductShot AI</span>
        </div>
      </div>
    </header>
  );
}
