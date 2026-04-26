import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
}

const MAX_CHARS = 500;

export function PromptInput({ value, onChange }: PromptInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    if (newVal.length <= MAX_CHARS) {
      onChange(newVal);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor="prompt" className="text-sm font-medium text-white/90">
          Describe your product <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <span className="text-xs text-muted-foreground">
          {value.length} / {MAX_CHARS}
        </span>
      </div>
      <Textarea
        id="prompt"
        placeholder="e.g. Running shoes for trail hiking, size 10, grey and orange"
        className="min-h-[100px] resize-none bg-white/5 border-white/10 focus-visible:ring-primary/50 focus-visible:border-primary text-white placeholder:text-muted-foreground/50 transition-all duration-300"
        value={value}
        onChange={handleChange}
      />
    </div>
  );
}
