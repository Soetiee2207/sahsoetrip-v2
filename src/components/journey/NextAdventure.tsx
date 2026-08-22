/* eslint-disable @next/next/no-img-element */
"use client";

import { motion } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function NextAdventure() {
  return (
    <section className="py-16">
      <div className="mb-10 text-center md:text-left">
        <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground">Next Adventure</h2>
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.6, ease: [0.25, 1, 0.5, 1] }}
        whileHover={{ y: -5 }}
        className="group cursor-pointer block"
      >
        <Card className="overflow-hidden border-border/40 shadow-sm transition-all duration-500 hover:shadow-md hover:border-primary/30 bg-card rounded-[2rem]">
          <div className="grid md:grid-cols-2 gap-0">
            {/* Image Placeholder */}
            <div className="bg-muted aspect-[4/3] md:aspect-auto md:h-full relative overflow-hidden">
              <div className="absolute inset-0 bg-primary/10 mix-blend-multiply z-10 transition-opacity duration-500 group-hover:opacity-0" />
              {/* Soft placeholder using Unsplash travel photo with a soft feel */}
              <img 
                src="https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?q=80&w=1200&auto=format&fit=crop" 
                alt="Ninh Binh" 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
            </div>
            
            <CardContent className="p-10 md:p-16 flex flex-col justify-center">
              <Badge variant="outline" className="w-fit mb-6 text-primary border-primary/30 tracking-widest uppercase text-xs px-3 py-1">
                Planning
              </Badge>
              <h3 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6 group-hover:text-primary transition-colors duration-500">
                Ninh Bình
              </h3>
              <div className="space-y-3 font-sans text-muted-foreground text-sm tracking-wide">
                <p className="flex items-center gap-4">
                  <span className="w-6 border-t border-muted-foreground/30"></span>
                  12 — 14 Sep
                </p>
                <p className="flex items-center gap-4">
                  <span className="w-6 border-t border-muted-foreground/30"></span>
                  3 days · 2 nights
                </p>
              </div>
            </CardContent>
          </div>
        </Card>
      </motion.div>
    </section>
  );
}
