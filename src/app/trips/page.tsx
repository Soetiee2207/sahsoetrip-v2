"use client";

import React, { useState } from 'react';
import { useTrips } from '@/features/trips/hooks/useTrips';
import { useProvinceSearch } from '@/features/trips/hooks/useProvinceSearch';
import { TripCard } from '@/features/trips/components/TripCard';
import { TripEditorModal } from '@/features/trips/components/TripEditorModal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default function TripsIndexPage() {
  const { trips, loading, mutate } = useTrips();
  const { allProvinces, loading: provincesLoading } = useProvinceSearch('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const getProvinceName = (code: string) => {
    return allProvinces.find(p => p.code === code)?.name || code;
  };

  if (loading || provincesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="font-serif text-lg text-muted-foreground animate-pulse">Loading journeys...</div>
      </div>
    );
  }

  // Categorize trips
  const plannedAndActive = trips.filter(t => t.status === 'PLANNED' || t.status === 'IN_PROGRESS');
  const pastJourneys = trips.filter(t => t.status === 'COMPLETED');
  const drafts = trips.filter(t => t.status === 'DRAFT' || t.status === 'CANCELLED');

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Navigation */}
      <nav className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Home
          </Link>
          <Button variant="ghost" size="sm" onClick={() => setShowCreateModal(true)} className="rounded-full text-primary hover:bg-primary/10">
            <Plus className="w-4 h-4 mr-2" />
            New Journey
          </Button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 pt-12 space-y-24">
        {/* Hero */}
        <section className="space-y-4 text-center md:text-left">
          <h1 className="font-serif text-4xl md:text-6xl font-medium tracking-tight text-foreground">
            Our Journeys
          </h1>
          <p className="text-lg text-muted-foreground font-serif italic max-w-xl">
            The places we&apos;ve been, the places we&apos;re dreaming of.
          </p>
        </section>

        {/* Upcoming / Planning */}
        <section className="space-y-8 animate-in slide-in-from-bottom-8 duration-700 ease-out">
          <h2 className="font-serif text-2xl border-b border-border/50 pb-2">Upcoming & Active</h2>
          {plannedAndActive.length === 0 ? (
            <div className="bg-card/30 rounded-2xl p-8 border border-dashed border-border text-center">
              <p className="text-muted-foreground font-serif italic mb-4">No upcoming journeys planned yet.</p>
              <Button variant="outline" onClick={() => setShowCreateModal(true)} className="rounded-full">
                Plan a trip
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {plannedAndActive.map(trip => (
                <TripCard key={trip.id} trip={trip} getProvinceName={getProvinceName} />
              ))}
            </div>
          )}
        </section>

        {/* Past Journeys */}
        {pastJourneys.length > 0 && (
          <section className="space-y-8 animate-in slide-in-from-bottom-8 duration-700 delay-150 ease-out fill-mode-both">
            <h2 className="font-serif text-2xl border-b border-border/50 pb-2">Past Journeys</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pastJourneys.map(trip => (
                <TripCard key={trip.id} trip={trip} getProvinceName={getProvinceName} />
              ))}
            </div>
          </section>
        )}

        {/* Drafts */}
        {drafts.length > 0 && (
          <section className="space-y-8 opacity-70 hover:opacity-100 transition-opacity animate-in slide-in-from-bottom-8 duration-700 delay-300 ease-out fill-mode-both">
            <h2 className="font-serif text-xl border-b border-border/50 pb-2">Drafts & Ideas</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {drafts.map(trip => (
                <TripCard key={trip.id} trip={trip} getProvinceName={getProvinceName} />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Create Modal */}
      {showCreateModal && (
        <TripEditorModal 
          onClose={() => setShowCreateModal(false)} 
          onSaved={() => {
            setShowCreateModal(false);
            mutate();
          }}
          allProvinces={allProvinces}
        />
      )}
    </div>
  );
}
