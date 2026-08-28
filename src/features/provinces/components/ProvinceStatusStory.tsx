import React from 'react';
import Link from 'next/link';
import { Calendar, Sparkles, Compass, ArrowRight, HeartHandshake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ProvinceSummaryDTO } from '../types/province-detail.types';
import type { TripDTO } from '@/features/trips/types/trip.types';
import { formatFuzzyDate } from '@/features/trips/utils/date-formatter';

interface ProvinceStatusStoryProps {
  summary: ProvinceSummaryDTO;
  trips: TripDTO[];
  onOpenTripModal: () => void;
}

export function ProvinceStatusStory({ summary, trips, onOpenTripModal }: ProvinceStatusStoryProps) {
  const { province, journey } = summary;

  // Filter completed and active trips
  const completedTrips = trips.filter(t => t.status === 'COMPLETED');
  const activeTrips = trips.filter(t => t.status === 'PLANNED' || t.status === 'IN_PROGRESS');

  // Sorted chronologically
  const firstCompleted = completedTrips.length > 0 ? completedTrips[0] : null;
  const latestCompleted = completedTrips.length > 1 ? completedTrips[completedTrips.length - 1] : null;
  const currentActiveTrip = activeTrips.length > 0 ? activeTrips[0] : null;

  // 1. NOT_VISITED STATE
  if (journey.status === 'NOT_VISITED') {
    return (
      <section className="bg-card/40 border border-border/40 rounded-3xl p-6 sm:p-10 space-y-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-primary font-semibold">
            <Compass className="w-4 h-4" />
            <span>Unwritten Chapter</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-foreground font-medium">
            This chapter is still waiting for us.
          </h2>
          <p className="text-muted-foreground font-serif text-base sm:text-lg leading-relaxed max-w-2xl">
            {province.name} is waiting for our footprints. Whether it&apos;s exploring the local culture, scenic landscapes, or savoring the regional flavors together, our journey here has yet to begin.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap gap-4 items-center">
          <Button 
            onClick={onOpenTripModal}
            className="rounded-full px-6 py-5 bg-foreground text-background hover:bg-foreground/90 font-medium font-sans flex items-center gap-2 shadow-sm transition-all hover:scale-[1.02]"
          >
            <Sparkles className="w-4 h-4 text-accent" />
            Plan a journey to {province.name}
          </Button>

          <Link 
            href="/trips" 
            className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors px-3 py-2"
          >
            <span>View all journeys</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    );
  }

  // 2. PLANNING STATE
  if (journey.status === 'PLANNING') {
    return (
      <section className="bg-card/60 border border-accent/30 rounded-3xl p-6 sm:p-10 space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-accent-foreground font-semibold">
            <Sparkles className="w-4 h-4 text-accent" />
            <span>Anticipation</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-foreground font-medium">
            Our next chapter is taking shape.
          </h2>
          <p className="text-muted-foreground font-serif text-base sm:text-lg leading-relaxed max-w-2xl">
            We are actively mapping out our time in {province.name}. Every itinerary begins with a shared dream.
          </p>
        </div>

        {currentActiveTrip && (
          <div className="relative z-10 bg-background/80 border border-border/60 rounded-2xl p-5 sm:p-6 space-y-4 backdrop-blur-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs uppercase tracking-wider font-semibold text-accent">Active Plan</span>
                <h3 className="font-serif text-xl sm:text-2xl font-medium text-foreground">
                  {currentActiveTrip.title}
                </h3>
              </div>
              <div className="flex items-center text-sm text-muted-foreground font-sans">
                <Calendar className="w-4 h-4 mr-1.5 opacity-70" />
                <span>{formatFuzzyDate(currentActiveTrip.startDate, currentActiveTrip.datePrecision)}</span>
              </div>
            </div>

            {currentActiveTrip.description && (
              <p className="text-sm text-foreground/80 font-serif italic border-l-2 border-accent/40 pl-3">
                &ldquo;{currentActiveTrip.description}&rdquo;
              </p>
            )}

            <div className="pt-2 flex justify-end">
              <Link
                href={`/trips/${currentActiveTrip.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                <span>View trip details</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </section>
    );
  }

  // 3. VISITED STATE
  const firstVisitDate = firstCompleted ? formatFuzzyDate(firstCompleted.startDate, firstCompleted.datePrecision) : null;
  const latestVisitDate = latestCompleted ? formatFuzzyDate(latestCompleted.startDate, latestCompleted.datePrecision) : null;

  return (
    <section className="bg-card/60 border border-primary/20 rounded-3xl p-6 sm:p-10 space-y-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-3 relative z-10">
        <div className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-primary font-semibold">
          <HeartHandshake className="w-4 h-4" />
          <span>Shared Memory</span>
        </div>
        
        <h2 className="font-serif text-2xl sm:text-3xl text-foreground font-medium">
          {firstVisitDate ? `Our story here began in ${firstVisitDate}.` : `Our footprints in ${province.name}.`}
        </h2>

        {/* Conversational travel language */}
        <p className="text-muted-foreground font-serif text-base sm:text-lg leading-relaxed max-w-2xl">
          {completedTrips.length === 1 ? (
            <>We visited {province.name} during <span className="text-foreground font-medium">{firstCompleted?.title}</span>. It holds a cherished spot in our Vietnam travel journal.</>
          ) : (
            <>We&apos;ve returned to {province.name} <span className="text-foreground font-medium">{completedTrips.length} times</span> across our adventures, making new memories with each return.</>
          )}
        </p>
      </div>

      {/* Multiple visits milestone highlights */}
      {completedTrips.length > 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10 pt-2">
          <div className="bg-background/80 border border-border/50 rounded-2xl p-4 sm:p-5 space-y-1 backdrop-blur-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">First Journey</span>
            <div className="font-serif text-lg font-medium text-foreground">{firstCompleted?.title}</div>
            <div className="text-xs text-muted-foreground font-sans">{firstVisitDate}</div>
          </div>

          <div className="bg-background/80 border border-border/50 rounded-2xl p-4 sm:p-5 space-y-1 backdrop-blur-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Latest Journey</span>
            <div className="font-serif text-lg font-medium text-foreground">{latestCompleted?.title}</div>
            <div className="text-xs text-muted-foreground font-sans">{latestVisitDate}</div>
          </div>
        </div>
      )}
    </section>
  );
}
