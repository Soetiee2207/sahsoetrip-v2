"use client";

import { motion } from "motion/react";
import { WhaleMascot } from "@/components/illustrations/WhaleMascot";

export function JourneyHero() {
  return (
    <section className="relative flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
        className="space-y-6"
      >
        <div className="flex flex-col items-center gap-6">
          <div className="w-32 h-20 opacity-80">
            <WhaleMascot />
          </div>
          <p className="font-sans text-sm font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            SAH × SOE
          </p>
        </div>

        <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-foreground">
          Our journey <br className="hidden md:block" />
          <span className="italic font-light text-primary">through Vietnam</span>
        </h1>

        <p className="max-w-xl mx-auto font-sans text-lg text-muted-foreground mt-4">
          An elegant digital travel journal inspired by sky, sea, and soft morning light.
        </p>

        <div className="pt-10">
          <button className="px-8 py-4 rounded-full bg-primary text-primary-foreground font-sans font-medium transition-colors hover:bg-primary/90">
            Explore our journey
          </button>
        </div>
      </motion.div>
    </section>
  );
}
