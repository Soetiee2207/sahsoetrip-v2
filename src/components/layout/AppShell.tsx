"use client";

import { ReactNode, useState } from 'react';
import Link from 'next/link';

export function AppShell({ children }: { children: ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border/20 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-20 items-center justify-between px-6 md:px-12">
          {/* Logo */}
          <Link className="flex items-center space-x-2" href="/">
            <span className="font-serif text-2xl font-semibold text-primary tracking-tight">
              SahSoeTrip
            </span>
          </Link>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-10 text-sm font-medium text-muted-foreground">
            <Link href="/" className="text-primary transition-colors hover:text-primary/80">Journey</Link>
            <Link href="/" className="transition-colors hover:text-primary">Trips</Link>
            <Link href="/" className="transition-colors hover:text-primary">Memories</Link>
          </nav>

          {/* Desktop Identity Area */}
          <div className="hidden md:flex items-center">
            <div className="px-4 py-2 rounded-full bg-primary/5 border border-primary/10">
              <span className="font-sans text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">Sah × Soe</span>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-primary"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {isMobileMenuOpen ? (
                <>
                  <path d="M18 6L6 18"></path>
                  <path d="M6 6l12 12"></path>
                </>
              ) : (
                <>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border/10 bg-background/95 backdrop-blur-md px-6 py-6 space-y-6 shadow-xl">
            <nav className="flex flex-col space-y-6 text-sm font-medium text-muted-foreground text-center">
              <Link href="/" className="text-primary">Journey</Link>
              <Link href="/">Trips</Link>
              <Link href="/">Memories</Link>
            </nav>
            <div className="pt-6 border-t border-border/10 flex justify-center">
              <div className="px-4 py-2 rounded-full bg-primary/5 border border-primary/10 inline-block">
                <span className="font-sans text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">Sah × Soe</span>
              </div>
            </div>
          </div>
        )}
      </header>
      <main className="flex-1 w-full">
        {children}
      </main>
    </div>
  );
}
