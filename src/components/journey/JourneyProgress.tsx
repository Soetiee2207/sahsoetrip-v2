"use client";

import { motion } from "motion/react";

export function JourneyProgress() {
  return (
    <section className="py-8 flex justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
        className="relative flex flex-col items-center w-full max-w-lg"
      >
        {/* Top route line with dashed style and milestone node */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-[1px] h-10 bg-gradient-to-b from-transparent to-primary/20 mb-1"></div>
          <div className="w-[1px] h-8 border-l border-dashed border-primary/40 mb-2"></div>
          <div className="w-2 h-2 rounded-full border-[1.5px] border-primary/60 bg-background"></div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <h2 className="font-serif text-5xl md:text-6xl font-medium text-foreground tracking-tight">
            17 <span className="text-2xl md:text-3xl font-light text-muted-foreground/60 italic">/ 63</span>
          </h2>
          <p className="mt-6 font-sans text-[11px] font-medium tracking-[0.3em] uppercase text-primary/80">
            Provinces discovered
          </p>
        </div>

        {/* Bottom route line with dashed style and milestone node */}
        <div className="flex flex-col items-center mt-8">
          <div className="w-2 h-2 rounded-full border-[1.5px] border-primary/60 bg-background mb-2"></div>
          <div className="w-[1px] h-8 border-l border-dashed border-primary/40 mb-1"></div>
          <div className="w-[1px] h-10 bg-gradient-to-t from-transparent to-primary/20"></div>
        </div>
      </motion.div>
    </section>
  );
}
