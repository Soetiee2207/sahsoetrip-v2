import React from 'react';
import Link from 'next/link';
import { ChevronLeft, Map, Compass } from 'lucide-react';
import type { ProvinceSummaryDTO, JourneyStatus } from '../types/province-detail.types';

interface ProvinceHeroProps {
  summary: ProvinceSummaryDTO;
}

export function ProvinceHero({ summary }: ProvinceHeroProps) {
  const { province, journey } = summary;

  const statusConfig: Record<JourneyStatus, { label: string; dotColor: string; bgBadge: string }> = {
    NOT_VISITED: {
      label: 'Waiting to be explored',
      dotColor: 'bg-muted-foreground/40',
      bgBadge: 'bg-background/80 border-border/40 text-muted-foreground',
    },
    PLANNING: {
      label: 'Planning a journey',
      dotColor: 'bg-accent',
      bgBadge: 'bg-accent/15 border-accent/30 text-accent-foreground',
    },
    VISITED: {
      label: 'Part of our story',
      dotColor: 'bg-primary',
      bgBadge: 'bg-primary/15 border-primary/30 text-primary-foreground text-foreground',
    },
  };

  const statusInfo = statusConfig[journey.status] || statusConfig.NOT_VISITED;

  // Regional aesthetic gradient accents
  const getRegionGradient = (region?: string) => {
    if (!region) return 'from-primary/15 via-secondary/10 to-background';
    if (region.includes('Bắc') || region.includes('North')) {
      return 'from-primary/20 via-muted/40 to-background';
    }
    if (region.includes('Trung') || region.includes('Central')) {
      return 'from-accent/20 via-secondary/20 to-background';
    }
    return 'from-secondary/25 via-primary/10 to-background';
  };

  return (
    <section className="relative w-full overflow-hidden rounded-[28px] md:rounded-[36px] border border-border/50 bg-card shadow-sm">
      {/* Visual Surface / Cover Layer */}
      <div className={`relative h-64 sm:h-80 md:h-96 w-full bg-gradient-to-br ${getRegionGradient(province.region)} overflow-hidden flex flex-col justify-between p-6 sm:p-8 md:p-12`}>
        
        {/* Subtle atmospheric backdrop pattern */}
        <div 
          className="absolute inset-0 opacity-15 pointer-events-none mix-blend-multiply"
          style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54.627 0l.83.83v58.34h-58.34l-.83-.83L0 0h54.627zM27.314 27.314L0 54.627h54.627L27.314 27.314z\' fill=\'%23173B4D\' fill-opacity=\'0.15\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
          }}
        />

        {/* Ambient light glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-secondary/30 blur-3xl pointer-events-none" />

        {/* Top Bar Navigation */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-background/80 backdrop-blur-md border border-border/50 text-xs font-medium text-foreground hover:bg-background transition-all shadow-sm group"
          >
            <ChevronLeft className="w-4 h-4 text-muted-foreground group-hover:-translate-x-0.5 transition-transform" />
            <Map className="w-3.5 h-3.5 text-primary opacity-80" />
            <span>Journey Map</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-background/70 backdrop-blur-md border border-border/40 text-xs font-sans text-muted-foreground">
            <Compass className="w-3.5 h-3.5 text-primary" />
            <span>Chapter {province.code}</span>
          </div>
        </div>

        {/* Hero Title & Identity Area */}
        <div className="relative z-10 space-y-3">
          {/* Status & Region Tag */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-medium backdrop-blur-md shadow-xs ${statusInfo.bgBadge}`}>
              <span className={`w-2 h-2 rounded-full ${statusInfo.dotColor}`} />
              {statusInfo.label}
            </span>

            {province.region && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-background/60 backdrop-blur-md border border-border/30 text-xs font-sans text-muted-foreground">
                {province.region}
              </span>
            )}

            {province.adminType && (
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-background/40 backdrop-blur-md border border-border/20 text-xs font-sans text-muted-foreground/80">
                {province.adminType}
              </span>
            )}
          </div>

          {/* Main Editorial Names */}
          <div>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight text-foreground">
              {province.name}
            </h1>
            {province.nameEn && province.nameEn !== province.name && (
              <p className="font-serif text-lg sm:text-xl text-muted-foreground/90 italic mt-1 tracking-wide">
                {province.nameEn}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
