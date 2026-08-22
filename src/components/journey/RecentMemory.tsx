/* eslint-disable @next/next/no-img-element */
"use client";

import { motion } from "motion/react";

export function RecentMemory() {
  return (
    <section className="py-24">
      <div className="mb-12 text-center md:text-right">
        <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground">Recent Memory</h2>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1] }}
        className="flex flex-col md:flex-row-reverse items-center gap-12 md:gap-24"
      >
        <div className="w-full md:w-5/12 aspect-[3/4] relative rounded-[2rem] overflow-hidden shadow-sm group">
          <div className="absolute inset-0 bg-primary/5 mix-blend-multiply z-10 transition-opacity duration-500 group-hover:opacity-0" />
          <img 
            src="https://images.unsplash.com/photo-1549492423-400259a2e574?q=80&w=800&auto=format&fit=crop" 
            alt="Recent memory" 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
        </div>

        <div className="w-full md:w-7/12 space-y-8 px-4 md:px-0 text-center md:text-left">
          <h3 className="font-serif text-2xl font-medium text-primary">Ninh Bình</h3>
          <blockquote className="font-serif text-3xl md:text-5xl leading-relaxed text-foreground italic font-light">
            &quot;Ngày đầu tiên của chuyến đi, mây giăng lưng chừng núi...&quot;
          </blockquote>
          <button className="font-sans text-sm text-muted-foreground tracking-[0.2em] uppercase mt-12 hover:text-primary transition-colors flex items-center gap-4 mx-auto md:mx-0">
            <span className="w-12 border-t border-muted-foreground/30"></span>
            View full entry
          </button>
        </div>
      </motion.div>
    </section>
  );
}
