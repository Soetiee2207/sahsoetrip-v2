"use client";

import React, { useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProvinceDetail } from '@/features/provinces/hooks/useProvinceDetail';
import { useProvinceSearch } from '@/features/trips/hooks/useProvinceSearch';
import { ProvinceHero } from '@/features/provinces/components/ProvinceHero';
import { ProvinceStatusStory } from '@/features/provinces/components/ProvinceStatusStory';
import { ProvinceJourneyList } from '@/features/provinces/components/ProvinceJourneyList';
import { ProvincePlaces } from '@/features/provinces/components/ProvincePlaces';
import { ProvinceMemories } from '@/features/provinces/components/ProvinceMemories';
import { TripEditorModal } from '@/features/trips/components/TripEditorModal';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Compass } from 'lucide-react';

export default function ProvinceDetailPage({ params }: { params: Promise<{ code: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const code = resolvedParams.code;

  const { summary, trips, places, loading, error, notFound, mutate } = useProvinceDetail(code);
  const { allProvinces, loading: provincesLoading } = useProvinceSearch('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const getProvinceName = (pCode: string) => {
    return allProvinces.find(p => p.code === pCode)?.name || pCode;
  };

  if (loading || provincesLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-12 h-12 rounded-full bg-secondary/30 flex items-center justify-center animate-pulse">
            <Compass className="w-6 h-6 text-primary" />
          </div>
          <div className="font-serif text-xl text-foreground font-medium">Opening Chapter...</div>
          <p className="text-sm text-muted-foreground font-serif italic">Loading Vietnam travel journal records</p>
        </div>
      </div>
    );
  }

  if (notFound || !summary) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground mb-4">
          <Compass className="w-7 h-7 opacity-60" />
        </div>
        <h1 className="font-serif text-3xl text-foreground font-medium mb-2">Province Not Found</h1>
        <p className="text-muted-foreground font-serif italic mb-8 max-w-md">
          We couldn&apos;t find a historical province with code &ldquo;{code}&rdquo;. It may not exist in the 63-province dataset.
        </p>
        <Button onClick={() => router.push('/')} variant="outline" className="rounded-full px-6">
          Return to Journey Map
        </Button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center">
        <h1 className="font-serif text-2xl text-foreground mb-2">Something went wrong</h1>
        <p className="text-sm text-muted-foreground mb-6">Could not load province details.</p>
        <Button onClick={() => mutate()} variant="outline" className="rounded-full">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Sticky Context Navigation */}
      <nav className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors flex items-center gap-1">
              <ChevronLeft className="w-4 h-4" />
              <span>Map</span>
            </Link>
            <span className="opacity-30">/</span>
            <Link href="/trips" className="hover:text-foreground transition-colors hidden sm:inline">
              Journeys
            </Link>
            <span className="opacity-30 hidden sm:inline">/</span>
            <span className="text-foreground font-serif font-medium truncate max-w-[150px] sm:max-w-none">
              {summary.province.name}
            </span>
          </div>

          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowCreateModal(true)}
            className="rounded-full text-primary hover:bg-primary/10 text-xs sm:text-sm font-sans"
          >
            Plan Journey
          </Button>
        </div>
      </nav>

      {/* Main Content Sections */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-12 sm:space-y-16 animate-in fade-in duration-500">
        {/* 1. Hero */}
        <ProvinceHero summary={summary} />

        {/* 2. Status Story (Conversational Narrative) */}
        <ProvinceStatusStory 
          summary={summary} 
          trips={trips} 
          onOpenTripModal={() => setShowCreateModal(true)} 
        />

        {/* 3. Our Journeys (Upcoming / Planning & Past) */}
        <ProvinceJourneyList 
          provinceName={summary.province.name} 
          trips={trips} 
          getProvinceName={getProvinceName}
          onOpenTripModal={() => setShowCreateModal(true)}
        />

        {/* 4. Saved Places */}
        <ProvincePlaces 
          provinceName={summary.province.name} 
          places={places} 
        />

        {/* 5. Memories & Journal (Editorial Placeholder) */}
        <ProvinceMemories 
          provinceName={summary.province.name} 
          memoryCount={summary.journey.memoryCount} 
        />
      </main>

      {/* Trip Creator Modal pre-filled with this province */}
      {showCreateModal && (
        <TripEditorModal
          initialProvinceCode={summary.province.code}
          allProvinces={allProvinces}
          onClose={() => setShowCreateModal(false)}
          onSaved={() => {
            setShowCreateModal(false);
            mutate();
          }}
        />
      )}
    </div>
  );
}
