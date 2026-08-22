"use client";

import { motion } from "motion/react";

export function JourneyMapPreview() {
  return (
    <section className="py-12 w-full">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, ease: [0.25, 1, 0.5, 1] }}
        className="w-full rounded-[2.5rem] bg-gradient-to-b from-background to-muted/30 border border-border/30 aspect-[4/3] md:aspect-[21/9] flex items-center justify-center relative overflow-hidden shadow-[inset_0_0_100px_rgba(23,59,77,0.03)]"
      >
        {/* Soft atmospheric depth layers */}
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none mix-blend-multiply" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[120px] pointer-events-none mix-blend-multiply" />

        {/* Floating Silhouette */}
        <motion.div 
          animate={{ y: [-5, 5, -5], rotateX: [0, 2, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{ perspective: 1000 }}
          className="absolute inset-0 flex items-center justify-center opacity-70 pointer-events-none"
        >
          <svg width="70%" height="90%" viewBox="0 0 500 700" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-2xl">
            {/* Base platform */}
            <path d="M250 150 Q 380 100, 420 300 T 300 550 T 150 600 T 80 400 Z" fill="url(#mapGrad)" fillOpacity="0.6" />
            <path d="M250 150 Q 380 100, 420 300 T 300 550 T 150 600 T 80 400 Z" stroke="url(#mapGradBorder)" strokeWidth="1.5" />
            
            {/* Topographic hint lines */}
            <path d="M220 200 Q 320 180, 350 320 T 250 480 T 150 500 T 120 350 Z" stroke="var(--primary)" strokeWidth="0.5" strokeOpacity="0.4" strokeDasharray="4 6" />
            <path d="M240 250 Q 280 230, 300 330 T 220 420 T 180 400 T 160 330 Z" stroke="var(--primary)" strokeWidth="0.5" strokeOpacity="0.2" />

            <defs>
              <linearGradient id="mapGrad" x1="0" y1="0" x2="500" y2="700" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="var(--background)" />
                <stop offset="100%" stopColor="var(--muted)" />
              </linearGradient>
              <linearGradient id="mapGradBorder" x1="0" y1="0" x2="500" y2="700" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="var(--border)" stopOpacity="0.5" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.2" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        <div className="relative z-10 text-center flex flex-col items-center">
          <div className="w-12 h-[1px] bg-primary/20 mb-6"></div>
          <h3 className="font-serif text-3xl md:text-4xl font-medium text-foreground mb-4">The Journey Map</h3>
          <p className="font-sans text-[11px] text-muted-foreground tracking-[0.2em] uppercase">Preparing exploration</p>
        </div>
      </motion.div>
    </section>
  );
}
