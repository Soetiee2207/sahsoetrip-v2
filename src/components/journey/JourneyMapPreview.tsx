'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'motion/react';

// Lazy load the actual map component because it imports a 904KB GeoJSON file and d3-geo
const VietnamMap = dynamic(
  () => import('@/features/provinces/components/VietnamMap'),
  { 
    ssr: false, 
    loading: () => (
      <div className="w-full aspect-[4/5] md:aspect-[1/1] rounded-[2.5rem] bg-gradient-to-b from-background to-muted/20 border border-border/30 flex flex-col items-center justify-center animate-pulse shadow-[inset_0_0_100px_rgba(23,59,77,0.02)]">
        <div className="w-12 h-[1px] bg-primary/20 mb-6"></div>
        <div className="text-muted-foreground tracking-[0.2em] text-[11px] uppercase font-sans">
          Unfolding map...
        </div>
      </div>
    )
  }
);

export function JourneyMapPreview() {
  return (
    <section className="py-12 w-full">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: [0.25, 1, 0.5, 1] }}
        className="w-full flex flex-col items-center"
      >
        <div className="text-center mb-8">
          <h3 className="font-serif text-3xl md:text-4xl font-medium text-foreground mb-3">
            The Journey Map
          </h3>
          <p className="font-sans text-[11px] text-muted-foreground tracking-[0.2em] uppercase">
            63 Provinces & Municipalities
          </p>
        </div>

        <VietnamMap />

        <div className="mt-6 text-center">
          <p className="font-sans text-xs text-muted-foreground/80">
            Select a province to explore memories and trips.
          </p>
        </div>
      </motion.div>
    </section>
  );
}
