'use client';

import React, { useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3-geo';
import { motion } from 'motion/react';
import { ProvinceShape } from './ProvinceShape';
import { ProvinceTooltip } from './ProvinceTooltip';
import { ProvincePreview } from './ProvincePreview';
import { useProvinceSelection } from '../hooks/useProvinceSelection';
import { getProvinceState } from '../data/provinces';
import { Province } from '../types/province';

interface GeoJSONData {
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  features: any[];
}

export default function VietnamMap() {
  const [geoData, setGeoData] = useState<GeoJSONData | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const {
    selectedProvince,
    hoveredProvince,
    pointerPosition,
    selectProvince,
    clearSelection,
    hoverProvince,
  } = useProvinceSelection();

  // Load GeoJSON asynchronously to avoid blocking the main bundle
  useEffect(() => {
    fetch('/map/historical-63/vietnam-63.geojson')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load map data');
        return res.json();
      })
      .then(data => {
        // Fix winding order for d3-geo spherical projection
        data.features.forEach((f: any) => {
          if (f.geometry.type === 'Polygon') {
            f.geometry.coordinates.forEach((ring: any[]) => ring.reverse());
          } else if (f.geometry.type === 'MultiPolygon') {
            f.geometry.coordinates.forEach((poly: any[]) => poly.forEach((ring: any[]) => ring.reverse()));
          }
        });
        setGeoData(data);
      })
      .catch(err => {
        console.error(err);
        setError('Could not load map data.');
      });
  }, []);

  // Set up the projection
  // We use Mercator centered on Vietnam (approx. longitude 108, latitude 16)
  const { pathGenerator, viewBox } = useMemo(() => {
    if (!geoData) return { pathGenerator: null, viewBox: "0 0 800 1000" };

    const projection = d3.geoMercator()
      .fitSize([800, 1000], geoData as d3.ExtendedFeatureCollection);
      
    return {
      pathGenerator: d3.geoPath().projection(projection),
      viewBox: "0 0 800 1000"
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

  if (!geoData || !pathGenerator) {
    // Loading skeleton
    return (
      <div className="w-full aspect-[3/4] md:aspect-[4/3] rounded-[2.5rem] bg-gradient-to-b from-background to-muted/20 border border-border/30 flex items-center justify-center animate-pulse">
        <div className="text-muted-foreground tracking-widest text-xs uppercase font-sans">
          Unfolding map...
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-[3/4] md:aspect-[4/3] bg-gradient-to-b from-background to-muted/10 border border-border/30 rounded-[2.5rem] overflow-hidden shadow-[inset_0_0_100px_rgba(23,59,77,0.02)]">
      
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* SVG Map Container */}
      <div 
        className="absolute inset-0 flex items-center justify-center p-4 md:p-8"
        onClick={() => {
          // Clicking the background clears selection
          clearSelection();
        }}
      >
        <motion.svg
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full max-h-full drop-shadow-sm"
        >
          {geoData.features.map((feature, i) => {
            const props = feature.properties;
            const province: Province = {
              id: props.id,
              code: props.code,
              name: props.name,
              name_en: props.name_en,
            };
            
            const isSelected = selectedProvince?.code === province.code;
            // Only hover if nothing is selected or if this is the selected one? 
            // Usually we allow hover anyway.
            const isHovered = hoveredProvince?.code === province.code;
            const state = getProvinceState(province.code);

            return (
              <ProvinceShape
                key={province.code || i}
                feature={feature}
                pathGenerator={pathGenerator}
                province={province}
                state={state}
                isSelected={isSelected}
                isHovered={isHovered}
                onHover={hoverProvince}
                onLeave={() => hoverProvince(null)}
                onClick={(p, e) => {
                  e.stopPropagation();
                  selectProvince(p);
                }}
              />
            );
          })}
        </motion.svg>
      </div>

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
