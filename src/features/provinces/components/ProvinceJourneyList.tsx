import React from 'react';
import { TripCard } from '@/features/trips/components/TripCard';
import type { TripDTO } from '@/features/trips/types/trip.types';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface ProvinceJourneyListProps {
  provinceName: string;
  trips: TripDTO[];
  getProvinceName: (code: string) => string;
  onOpenTripModal: () => void;
}

export function ProvinceJourneyList({
  provinceName,
  trips,
  getProvinceName,
  onOpenTripModal,
}: ProvinceJourneyListProps) {
  const upcomingTrips = trips.filter(t => t.status === 'PLANNED' || t.status === 'IN_PROGRESS');
  const pastTrips = trips.filter(t => t.status === 'COMPLETED');
  const draftTrips = trips.filter(t => t.status === 'DRAFT' || t.status === 'CANCELLED');

  if (trips.length === 0) {
    return (
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-border/50 pb-3">
          <h2 className="font-serif text-2xl font-medium text-foreground">Journeys</h2>
          <Button variant="ghost" size="sm" onClick={onOpenTripModal} className="rounded-full text-primary hover:bg-primary/10">
            <Plus className="w-4 h-4 mr-1.5" />
            Add to a Trip
          </Button>
        </div>

        <div className="bg-card/30 border border-dashed border-border/60 rounded-3xl p-8 text-center space-y-3">
          <p className="text-muted-foreground font-serif italic text-base">
            No journeys through {provinceName} recorded yet.
          </p>
          <Button variant="outline" onClick={onOpenTripModal} className="rounded-full">
            Start a new itinerary
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-12">
      {/* Upcoming & Active */}
      {upcomingTrips.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/50 pb-3">
            <h2 className="font-serif text-2xl font-medium text-foreground">Upcoming & Active</h2>
            <Button variant="ghost" size="sm" onClick={onOpenTripModal} className="rounded-full text-primary hover:bg-primary/10">
              <Plus className="w-4 h-4 mr-1.5" />
              New Journey
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingTrips.map(trip => (
              <TripCard key={trip.id} trip={trip} getProvinceName={getProvinceName} />
            ))}
          </div>
        </div>
      )}

      {/* Past Journeys */}
      {pastTrips.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-border/50 pb-3">
            <h2 className="font-serif text-2xl font-medium text-foreground">Past Journeys</h2>
            {upcomingTrips.length === 0 && (
              <Button variant="ghost" size="sm" onClick={onOpenTripModal} className="rounded-full text-primary hover:bg-primary/10">
                <Plus className="w-4 h-4 mr-1.5" />
                Plan Another Trip
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pastTrips.map(trip => (
              <TripCard key={trip.id} trip={trip} getProvinceName={getProvinceName} />
            ))}
          </div>
        </div>
      )}

      {/* Drafts */}
      {draftTrips.length > 0 && (
        <div className="space-y-6 opacity-75 hover:opacity-100 transition-opacity">
          <div className="border-b border-border/40 pb-3">
            <h2 className="font-serif text-xl font-medium text-muted-foreground">Draft Itineraries</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {draftTrips.map(trip => (
              <TripCard key={trip.id} trip={trip} getProvinceName={getProvinceName} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
