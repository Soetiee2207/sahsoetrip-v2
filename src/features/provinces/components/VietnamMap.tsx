'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import * as d3 from 'd3-geo';
import gsap from 'gsap';
import { ProvinceTooltip } from './ProvinceTooltip';
import { ProvincePreview } from './ProvincePreview';
import { useProvinceSelection } from '../hooks/useProvinceSelection';
import { VietnamMap2D } from './VietnamMap2D';
import { VietnamMap3D } from './VietnamMap3D';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';
import { WhaleMascot } from '@/components/illustrations/WhaleMascot';

interface GeoJSONData {
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  features: any[];
}

import { JourneyMapProvider, useJourneyMap } from '../context/JourneyMapContext';

export default function VietnamMapWrapper() {
  return (
    <JourneyMapProvider>
      <VietnamMap />
    </JourneyMapProvider>
  );
}

function VietnamMap() {
  const [geoData, setGeoData] = useState<GeoJSONData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'2D' | '3D'>('2D');
  const [transitionState, setTransitionState] = useState<'IDLE' | 'TO_3D' | 'TO_2D'>('IDLE');
  
  const { error: journeyError } = useJourneyMap();

  const map2DContainerRef = useRef<HTMLDivElement>(null);
  const map3DContainerRef = useRef<HTMLDivElement>(null);
  const whaleRef = useRef<HTMLDivElement>(null);
  const atmosphereRef = useRef<HTMLDivElement>(null);

  const {
    selectedProvince,
    hoveredProvince,
    pointerPosition,
    clearSelection,
  } = useProvinceSelection();

  // Load GeoJSON asynchronously
  useEffect(() => {
    fetch('/map/historical-63/vietnam-63.geojson')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load map data');
        return res.json();
      })
      .then(data => setGeoData(data))
      .catch(err => {
        console.error(err);
        setError('Could not load map data.');
      });
  }, []);

  const width = 800;
  const height = 800;

  // Shared projection
  const { pathGenerator, projection, viewBox } = useMemo(() => {
    if (!geoData) return { pathGenerator: null, projection: null, viewBox: `0 0 ${width} ${height}` };

    const proj = d3.geoMercator()
      .fitExtent([[40, 40], [width - 40, height - 40]], geoData as d3.ExtendedFeatureCollection);
      
    return {
      projection: proj,
      pathGenerator: d3.geoPath().projection(proj),
      viewBox: `0 0 ${width} ${height}`
    };
  }, [geoData]);

  // Handle Transition Logic
  useEffect(() => {
    if (transitionState === 'IDLE') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (transitionState === 'TO_3D') {
      if (prefersReducedMotion) {
        gsap.to(map2DContainerRef.current, { opacity: 0, duration: 0.5 });
        gsap.to(map3DContainerRef.current, { 
          opacity: 1, 
          duration: 0.5,
          onComplete: () => {
            setViewMode('3D');
            setTransitionState('IDLE');
          }
        });
      } else {
        const tl = gsap.timeline({
          onComplete: () => {
            setViewMode('3D');
            setTransitionState('IDLE');
            gsap.set(map2DContainerRef.current, { filter: 'blur(0px)' }); 
          }
        });

        // Setup
        gsap.set(map3DContainerRef.current, { opacity: 0, scale: 0.98 });
        gsap.set(atmosphereRef.current, { opacity: 0 });
        if (whaleRef.current) {
          gsap.set(whaleRef.current, { x: -150, y: 150, opacity: 0 });
        }

        // 1. Defocus 2D Map
        tl.to(map2DContainerRef.current, {
          opacity: 0,
          filter: 'blur(10px)',
          duration: 1.2,
          ease: 'power2.inOut'
        }, 0);

        // Subtle Blue Atmospheric Layer
        tl.to(atmosphereRef.current, {
          opacity: 1,
          duration: 1.0,
          ease: 'power2.inOut'
        }, 0);

        tl.to(atmosphereRef.current, {
          opacity: 0,
          duration: 1.0,
          ease: 'power2.inOut'
        }, 1.5);

        // 2. Whale Swim with Gentle Arc
        if (whaleRef.current) {
          const isMobile = window.innerWidth < 768;
          const distance = isMobile ? window.innerWidth + 50 : window.innerWidth + 150;
          
          tl.to(whaleRef.current, { opacity: 1, duration: 0.6 }, 0.1);
          
          // Forward motion
          tl.to(whaleRef.current, {
            x: distance,
            duration: 2.4,
            ease: 'power1.inOut'
          }, 0);

          // Vertical arc (rise up)
          tl.to(whaleRef.current, {
            y: 0,
            duration: 1.2,
            ease: 'sine.out'
          }, 0);
          
          // Vertical arc (settle down slightly)
          tl.to(whaleRef.current, {
            y: 40,
            duration: 1.2,
            ease: 'sine.in'
          }, 1.2);

          // Exit fade
          tl.to(whaleRef.current, { opacity: 0, duration: 0.6 }, 1.8);
        }

        // 3. 3D Map Emerges & Settles
        tl.to(map3DContainerRef.current, {
          opacity: 1,
          scale: 1,
          duration: 1.4,
          ease: 'power2.out'
        }, 0.9);
      }
    } else if (transitionState === 'TO_2D') {
      const tl = gsap.timeline({
        onComplete: () => {
          setViewMode('2D');
          setTransitionState('IDLE');
        }
      });

      gsap.set(map2DContainerRef.current, { opacity: 0, scale: 0.98 });

      tl.to(map3DContainerRef.current, {
        opacity: 0,
        scale: 0.98,
        duration: 0.7,
        ease: 'power2.inOut'
      }, 0);

      tl.to(map2DContainerRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.7,
        ease: 'power2.inOut'
      }, 0.1);
    }
  }, [transitionState]);

  const handleToggle = (targetMode: '2D' | '3D') => {
    if (viewMode === targetMode || transitionState !== 'IDLE') return;
    clearSelection();
    setTransitionState(targetMode === '3D' ? 'TO_3D' : 'TO_2D');
  };

  if (error) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground border border-border/30 rounded-3xl bg-secondary/10">
        <p className="font-serif text-xl mb-2">Map unavailable</p>
        <p className="text-sm font-sans">{error}</p>
      </div>
    );
  }

  if (!geoData || !pathGenerator || !projection) {
    return (
      <div className="w-full aspect-[4/5] md:aspect-[1/1] rounded-[2.5rem] bg-gradient-to-b from-background to-muted/20 border border-border/30 flex items-center justify-center animate-pulse shadow-[inset_0_0_100px_rgba(23,59,77,0.02)]">
        <div className="text-muted-foreground tracking-widest text-xs uppercase font-sans">
          Unfolding map...
        </div>
      </div>
    );
  }

  const show2D = viewMode === '2D' || transitionState !== 'IDLE';
  const show3D = viewMode === '3D' || transitionState !== 'IDLE';

  return (
    <div className="relative w-full aspect-[4/5] md:aspect-[1/1] bg-gradient-to-b from-background to-muted/20 border border-border/40 rounded-[2.5rem] overflow-hidden shadow-[inset_0_0_100px_rgba(23,59,77,0.03)]">
      
      {journeyError && (
        <div className="absolute top-4 right-4 z-50 bg-destructive/10 text-destructive text-xs px-3 py-1.5 rounded-full border border-destructive/20 backdrop-blur-sm shadow-sm">
          {journeyError}
        </div>
      )}

      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* 2D/3D Toggle */}
      <div className="absolute top-6 left-6 z-40 bg-background/80 backdrop-blur-md rounded-full border border-border/50 p-1 flex shadow-sm">
        <button
          onClick={() => handleToggle('2D')}
          disabled={transitionState !== 'IDLE'}
          className={`px-4 py-1.5 rounded-full text-[11px] font-sans font-medium tracking-widest uppercase transition-colors ${
            viewMode === '2D' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          } disabled:opacity-50`}
        >
          2D
        </button>
        <button
          onClick={() => handleToggle('3D')}
          disabled={transitionState !== 'IDLE'}
          className={`px-4 py-1.5 rounded-full text-[11px] font-sans font-medium tracking-widest uppercase transition-colors ${
            viewMode === '3D' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          } disabled:opacity-50`}
        >
          3D
        </button>
      </div>

      {/* Shared Renderer Layers */}
      <div 
        ref={map2DContainerRef} 
        className={`absolute inset-0 ${viewMode === '2D' && transitionState === 'IDLE' ? 'z-10' : 'z-0 pointer-events-none'}`}
        style={{ opacity: viewMode === '2D' ? 1 : 0 }}
      >
        {show2D && (
          <VietnamMap2D 
            geoData={geoData} 
            pathGenerator={pathGenerator} 
            viewBox={viewBox} 
          />
        )}
      </div>

      {/* Subtle Atmospheric Layer for Transition */}
      <div 
        ref={atmosphereRef}
        className="absolute inset-0 z-[15] pointer-events-none bg-[#9AC9D8]/10" 
        style={{ opacity: 0 }}
      />

      <div 
        ref={map3DContainerRef} 
        className={`absolute inset-0 ${viewMode === '3D' && transitionState === 'IDLE' ? 'z-20' : 'z-0 pointer-events-none'}`}
        style={{ opacity: viewMode === '3D' ? 1 : 0 }}
      >
        {show3D && (
          <ErrorBoundary 
            fallback={
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-background/80 backdrop-blur-sm z-10">
                <p className="text-sm font-sans text-muted-foreground mb-4">3D is not supported on this device. Switching to 2D.</p>
                <button 
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-full text-xs font-sans tracking-widest uppercase"
                  onClick={() => handleToggle('2D')}
                >
                  Back to 2D
                </button>
              </div>
            }
            onError={() => handleToggle('2D')}
          >
            <VietnamMap3D 
              geoData={geoData} 
              projection={projection} 
              width={width}
              height={height}
              onFallback={() => handleToggle('2D')}
            />
          </ErrorBoundary>
        )}
      </div>

      {/* Whale Cinematic Overlay */}
      {transitionState === 'TO_3D' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && (
        <div ref={whaleRef} className="absolute top-[50%] left-0 w-24 h-24 md:w-32 md:h-32 z-30 pointer-events-none">
          <WhaleMascot />
        </div>
      )}

      {/* Tooltip Overlay */}
      {!selectedProvince && <ProvinceTooltip province={hoveredProvince} position={pointerPosition} />}

      {/* Detail Panel */}
      {selectedProvince && (
        <ProvincePreview 
          province={selectedProvince} 
          onClose={clearSelection} 
        />
      )}
    </div>
  );
}

