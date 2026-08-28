"use client";

import React, { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useTripDetail } from '@/features/trips/hooks/useTrips';
import { useProvinceSearch } from '@/features/trips/hooks/useProvinceSearch';
import { TripStatusBadge } from '@/features/trips/components/TripStatusBadge';
import { TripEditorModal } from '@/features/trips/components/TripEditorModal';
import { DeleteTripDialog } from '@/features/trips/components/DeleteTripDialog';
import { formatTripDuration } from '@/features/trips/utils/date-formatter';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Edit2, Trash2, MapPin, Map as MapIcon, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';

export default function TripDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  
  const { trip, loading, mutate, error } = useTripDetail(resolvedParams.id);
  const { allProvinces, loading: provincesLoading } = useProvinceSearch('');
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const getProvinceName = (code: string) => {
    return allProvinces.find(p => p.code === code)?.name || code;
  };

  if (loading || provincesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="font-serif text-lg text-muted-foreground animate-pulse">Loading journey...</div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
        <h1 className="font-serif text-2xl text-foreground mb-2">Journey Not Found</h1>
        <p className="text-muted-foreground mb-6">This trip may have been deleted or doesn&apos;t exist.</p>
        <Button onClick={() => router.push('/trips')} variant="outline" className="rounded-full">
          Return to Journeys
        </Button>
      </div>
    );
  }

  const duration = formatTripDuration(trip.startDate, trip.endDate, trip.datePrecision);
  const sortedDestinations = [...trip.destinations].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Navigation */}
      <nav className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/trips" className="flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Trips
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowEditModal(true)} className="rounded-full">
              <Edit2 className="w-4 h-4 mr-2" /> Edit
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setShowDeleteModal(true)} className="rounded-full text-destructive hover:bg-destructive/10">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 pt-12 space-y-16 animate-in fade-in duration-500">
        
        {/* Hero Section */}
        <section className="space-y-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <h1 className="font-serif text-4xl md:text-5xl font-medium tracking-tight text-foreground">
                {trip.title}
              </h1>
              <p className="text-lg text-muted-foreground font-sans">
                {duration}
              </p>
            </div>
            <TripStatusBadge status={trip.status} className="self-center md:self-end text-sm px-4 py-1.5" />
          </div>
          
          {trip.description && (
            <p className="text-lg text-foreground/80 font-serif leading-relaxed max-w-2xl border-l-2 border-primary/30 pl-4 py-1">
              {trip.description}
            </p>
          )}
        </section>

        {/* Route Section */}
        <section className="space-y-6">
          <h2 className="font-serif text-2xl border-b border-border/50 pb-2">The Route</h2>
          
          <div className="bg-card/50 border border-border/40 rounded-3xl p-6 md:p-8 space-y-8">
            <div className="flex flex-col gap-6 relative">
              {/* Route connecting line (desktop visual flair) */}
              <div className="absolute left-[15px] top-4 bottom-4 w-px bg-primary/20 hidden sm:block"></div>
              
              {sortedDestinations.map((dest) => (
                <div key={dest.id} className="flex items-start gap-4 relative z-10 group">
                  <div className="w-8 h-8 rounded-full bg-background border border-primary/30 flex items-center justify-center shrink-0 shadow-sm group-hover:bg-primary/10 transition-colors mt-1 sm:mt-0">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <Link href={`/provinces/${dest.provinceCode}`}>
                      <h3 className="font-serif text-xl text-foreground hover:text-primary transition-colors cursor-pointer inline-block">
                        {getProvinceName(dest.provinceCode)}
                      </h3>
                    </Link>
                    {/* Placeholder for future date overrides per destination */}
                    {dest.arrivalDate && <p className="text-sm text-muted-foreground mt-1">Arriving {dest.arrivalDate}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Places Placeholder */}
        <section className="space-y-6 opacity-60">
          <div className="flex items-center gap-3 border-b border-border/50 pb-2">
            <MapIcon className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-serif text-2xl text-muted-foreground">Places to Visit</h2>
          </div>
          <div className="bg-background border border-dashed border-border rounded-2xl p-8 text-center">
            <p className="text-muted-foreground font-serif italic">Place management coming soon.</p>
          </div>
        </section>

        {/* Memories Placeholder */}
        <section className="space-y-6 opacity-60">
          <div className="flex items-center gap-3 border-b border-border/50 pb-2">
            <ImageIcon className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-serif text-2xl text-muted-foreground">Memories</h2>
          </div>
          <div className="bg-background border border-dashed border-border rounded-2xl p-8 text-center">
            <p className="text-muted-foreground font-serif italic">Photo journal and memories coming soon.</p>
          </div>
        </section>

      </main>

      {/* Modals */}
      {showEditModal && (
        <TripEditorModal
          trip={trip}
          allProvinces={allProvinces}
          onClose={() => setShowEditModal(false)}
          onSaved={() => {
            setShowEditModal(false);
            mutate();
          }}
        />
      )}

      {showDeleteModal && (
        <DeleteTripDialog
          trip={trip}
          onClose={() => setShowDeleteModal(false)}
          onDeleted={() => {
            setShowDeleteModal(false);
            router.push('/trips');
          }}
        />
      )}
    </div>
  );
}
