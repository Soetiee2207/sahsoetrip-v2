import React, { useState } from 'react';
import { useProvinceSearch, Province } from '../hooks/useProvinceSearch';
import { Search, X, MapPin } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface TripDestinationPickerProps {
  onSelect: (province: Province) => void;
  onClose: () => void;
}

export function TripDestinationPicker({ onSelect, onClose }: TripDestinationPickerProps) {
  const [query, setQuery] = useState('');
  const { results, loading } = useProvinceSearch(query);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full h-[85vh] sm:h-[80vh] sm:max-h-[600px] sm:max-w-md bg-card rounded-t-3xl sm:rounded-2xl shadow-xl flex flex-col border border-border overflow-hidden animate-in slide-in-from-bottom-full sm:zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="p-4 border-b border-border/50 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-foreground">Select Destination</h2>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
              <X className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              autoFocus
              placeholder="Search province or city..." 
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground font-serif italic">Loading provinces...</div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground font-serif italic">No provinces found.</div>
          ) : (
            <ul className="space-y-1">
              {results.map((province) => (
                <li key={province.code}>
                  <button
                    onClick={() => onSelect(province)}
                    className="w-full flex items-center gap-3 p-3 text-left rounded-xl hover:bg-muted/50 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                      <MapPin className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-sans font-medium text-foreground">{province.name}</div>
                      <div className="text-xs text-muted-foreground">{province.region}</div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
