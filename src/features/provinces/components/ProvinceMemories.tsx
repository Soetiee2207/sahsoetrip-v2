import React from 'react';
import { Image as ImageIcon, BookOpen } from 'lucide-react';

interface ProvinceMemoriesProps {
  provinceName: string;
  memoryCount: number;
}

export function ProvinceMemories({ provinceName, memoryCount }: ProvinceMemoriesProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-primary opacity-80" />
          <h2 className="font-serif text-2xl font-medium text-foreground">Memories & Journal</h2>
        </div>
        {memoryCount > 0 && (
          <span className="text-xs text-muted-foreground font-sans">
            {memoryCount} {memoryCount === 1 ? 'entry' : 'entries'}
          </span>
        )}
      </div>

      <div className="bg-card/25 border border-dashed border-border/60 rounded-3xl p-8 sm:p-12 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-secondary/30 mx-auto flex items-center justify-center text-primary">
          <ImageIcon className="w-6 h-6 opacity-70" />
        </div>
        <h3 className="font-serif text-xl text-foreground font-medium">
          Some stories are still waiting to be written.
        </h3>
        <p className="text-sm text-muted-foreground font-serif italic max-w-md mx-auto leading-relaxed">
          Photo albums, personal journal entries, and special moments shared in {provinceName} will be gathered in this visual timeline.
        </p>
      </div>
    </section>
  );
}
