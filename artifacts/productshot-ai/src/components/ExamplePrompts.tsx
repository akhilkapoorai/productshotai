import { useListExamplePrompts } from '@workspace/api-client-react';
import { Sparkles } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface ExamplePromptsProps {
  onSelect: (prompt: string) => void;
}

export function ExamplePrompts({ onSelect }: ExamplePromptsProps) {
  const { data: examples, isLoading } = useListExamplePrompts();

  if (isLoading) {
    return (
      <div className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> Need inspiration?
        </p>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-8 w-32 rounded-full bg-white/5" />
          <Skeleton className="h-8 w-40 rounded-full bg-white/5" />
          <Skeleton className="h-8 w-24 rounded-full bg-white/5" />
        </div>
      </div>
    );
  }

  if (!examples || examples.length === 0) return null;

  return (
    <div className="space-y-3 animate-in fade-in duration-500">
      <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary" /> Try an example
      </p>
      <div className="flex flex-wrap gap-2">
        {examples.map((example) => (
          <button
            key={example.id}
            onClick={() => onSelect(example.prompt)}
            className="text-xs px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/80 hover:text-white hover:bg-primary/20 hover:border-primary/50 transition-all duration-300 whitespace-nowrap"
          >
            {example.title}
          </button>
        ))}
      </div>
    </div>
  );
}
