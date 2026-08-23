'use client';

import React, { useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3-geo';
import { ProvinceTooltip } from './ProvinceTooltip';
import { ProvincePreview } from './ProvincePreview';
import { useProvinceSelection } from '../hooks/useProvinceSelection';
import { VietnamMap2D } from './VietnamMap2D';
import { VietnamMap3D } from './VietnamMap3D';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';

interface GeoJSONData {
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  features: any[];
}

export default function VietnamMap() {
  const [geoData, setGeoData] = useState<GeoJSONData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'2D' | '3D'>('2D');
  
  const {
    selectedProvince,
    hoveredProvince,
    pointerPosition,
    clearSelection,
  } = useProvinceSelection();

  // Load GeoJSON asynchronously to avoid blocking the main bundle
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

  // Set up the shared projection
  // We use Mercator centered on Vietnam (approx. longitude 108, latitude 16)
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

  if (error) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground border border-border/30 rounded-3xl bg-secondary/10">
        <p className="font-serif text-xl mb-2">Map unavailable</p>
        <p className="text-sm font-sans">{error}</p>
      </div>
    );
  }

  if (!geoData || !pathGenerator || !projection) {
    // Loading skeleton
    return (
      <div className="w-full aspect-[4/5] md:aspect-[1/1] rounded-[2.5rem] bg-gradient-to-b from-background to-muted/20 border border-border/30 flex items-center justify-center animate-pulse shadow-[inset_0_0_100px_rgba(23,59,77,0.02)]">
        <div className="text-muted-foreground tracking-widest text-xs uppercase font-sans">
          Unfolding map...
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-[4/5] md:aspect-[1/1] bg-gradient-to-b from-background to-muted/20 border border-border/40 rounded-[2.5rem] overflow-hidden shadow-[inset_0_0_100px_rgba(23,59,77,0.03)]">
      
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* 2D/3D Toggle */}
      <div className="absolute top-6 left-6 z-20 bg-background/80 backdrop-blur-md rounded-full border border-border/50 p-1 flex shadow-sm">
        <button
          onClick={() => setViewMode('2D')}
          className={`px-4 py-1.5 rounded-full text-[11px] font-sans font-medium tracking-widest uppercase transition-colors ${
            viewMode === '2D' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          2D
        </button>
        <button
          onClick={() => setViewMode('3D')}
          className={`px-4 py-1.5 rounded-full text-[11px] font-sans font-medium tracking-widest uppercase transition-colors ${
            viewMode === '3D' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          3D
        </button>
      </div>

      {/* Shared Renderer Layer */}
      {viewMode === '2D' ? (
        <VietnamMap2D 
          geoData={geoData} 
          pathGenerator={pathGenerator} 
          viewBox={viewBox} 
        />
      ) : (
        <ErrorBoundary 
          fallback={
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-background/80 backdrop-blur-sm z-10">
              <p className="text-sm font-sans text-muted-foreground mb-4">3D is not supported on this device. Switching to 2D.</p>
              <button 
                className="px-4 py-2 bg-primary text-primary-foreground rounded-full text-xs font-sans tracking-widest uppercase"
                onClick={() => setViewMode('2D')}
              >
                Back to 2D
              </button>
            </div>
          }
          onError={() => setViewMode('2D')}
        >
          <VietnamMap3D 
            geoData={geoData} 
            projection={projection} 
            width={width}
            height={height}
            onFallback={() => setViewMode('2D')}
          />
        </ErrorBoundary>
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
