import React from 'react';
import { MapPin, Navigation } from 'lucide-react';
import type { PlaceDTO } from '../types/province-detail.types';

interface ProvincePlacesProps {
  provinceName: string;
  places: PlaceDTO[];
}

export function ProvincePlaces({ provinceName, places }: ProvincePlacesProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-2.5">
          <MapPin className="w-5 h-5 text-primary opacity-80" />
          <h2 className="font-serif text-2xl font-medium text-foreground">Saved Places</h2>
        </div>
        <span className="text-xs text-muted-foreground font-sans">
          {places.length} {places.length === 1 ? 'place' : 'places'}
        </span>
      </div>

      {places.length === 0 ? (
        <div className="bg-card/25 border border-dashed border-border/60 rounded-3xl p-8 sm:p-10 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-muted/60 mx-auto flex items-center justify-center text-muted-foreground">
            <MapPin className="w-5 h-5 opacity-60" />
          </div>
          <h3 className="font-serif text-lg text-foreground font-medium">No places saved yet</h3>
          <p className="text-sm text-muted-foreground font-serif italic max-w-md mx-auto">
            Special cafés, quiet beaches, scenic lookouts, and shared spots in {provinceName} will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {places.map((place) => (
            <div
              key={place.id}
              className="bg-card/60 border border-border/50 hover:border-border/80 transition-all duration-200 rounded-2xl p-5 sm:p-6 space-y-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-serif text-xl font-medium text-foreground tracking-tight">
                  {place.name}
                </h3>
                <div className="w-7 h-7 rounded-full bg-secondary/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                </div>
              </div>

              {place.description && (
                <p className="text-sm text-foreground/80 font-serif leading-relaxed">
                  {place.description}
                </p>
              )}

              {place.address && (
                <div className="flex items-start gap-1.5 text-xs text-muted-foreground font-sans">
                  <Navigation className="w-3.5 h-3.5 mt-0.5 shrink-0 opacity-60" />
                  <span className="line-clamp-2">{place.address}</span>
                </div>
              )}

              {place.latitude && place.longitude && (
                <div className="pt-2 text-[11px] text-muted-foreground/60 font-mono">
                  {Number(place.latitude).toFixed(4)}° N, {Number(place.longitude).toFixed(4)}° E
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
