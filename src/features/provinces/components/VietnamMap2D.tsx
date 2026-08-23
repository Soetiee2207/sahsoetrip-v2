'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ProvinceShape } from './ProvinceShape';
import { useProvinceSelection } from '../hooks/useProvinceSelection';
import { useJourneyMap } from '../context/JourneyMapContext';
import { Province } from '../types/province';
import type * as d3 from 'd3-geo';

interface VietnamMap2DProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  geoData: any;
  pathGenerator: d3.GeoPath;
  viewBox: string;
}

export function VietnamMap2D({ geoData, pathGenerator, viewBox }: VietnamMap2DProps) {
  const { selectedProvince, hoveredProvince, selectProvince, clearSelection, hoverProvince } = useProvinceSelection();
  const { getProvinceState } = useJourneyMap();

  return (
    <div 
      className="absolute inset-0 flex items-center justify-center p-4 md:p-8"
      onClick={clearSelection}
    >
      <motion.svg
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full max-h-full drop-shadow-sm"
      >
        {geoData.features.map((f: d3.ExtendedFeature, i: number) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const feature = f as any;
          const props = feature.properties;
          const province: Province = {
            id: props.id,
            code: props.code,
            name: props.name,
            name_en: props.name_en,
          };
          
          const isSelected = selectedProvince?.code === province.code;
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
  );
}
