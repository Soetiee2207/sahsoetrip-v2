'use client';

import React, { useMemo, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useProvinceSelection } from '../hooks/useProvinceSelection';
import { getProvinceState } from '../data/provinces';
import { Province } from '../types/province';
import { PROVINCE_COLORS } from '../utils/province-status';
import type * as d3 from 'd3-geo';

interface VietnamMap3DProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  geoData: any;
  projection: d3.GeoProjection;
  width: number;
  height: number;
  onFallback?: () => void;
}

// Convert Hex string to THREE.Color
function hexToColor(hex: string) {
  return new THREE.Color(hex);
}

const colors = {
  NOT_VISITED: hexToColor(PROVINCE_COLORS.NOT_VISITED),
  PLANNING: hexToColor(PROVINCE_COLORS.PLANNING),
  VISITED: hexToColor(PROVINCE_COLORS.VISITED),
  SELECTED: hexToColor('#173B4D'), // Deep Ocean
  HOVER: new THREE.Color('#9AC9D8'), // Soft Sky adjusted
};

// Component for a single province mesh
function ProvinceMesh({ 
  shapes, 
  state, 
  isSelected, 
  isHovered, 
  onClick,
  onPointerOver,
  onPointerOut
}: { 
  shapes: THREE.Shape[],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  state: any,
  isSelected: boolean,
  isHovered: boolean,
  onClick: () => void,
  onPointerOver: () => void,
  onPointerOut: () => void
}) {
  const geometry = useMemo(() => {
    return new THREE.ShapeGeometry(shapes);
  }, [shapes]);

  let targetColor = colors.NOT_VISITED;
  if (isSelected) targetColor = colors.SELECTED;
  else if (isHovered) targetColor = colors.HOVER;
  else if (state === 'VISITED') targetColor = colors.VISITED;
  else if (state === 'PLANNING') targetColor = colors.PLANNING;

  return (
    <mesh
      geometry={geometry}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onPointerOver();
      }}
      onPointerOut={() => {
        onPointerOut();
      }}
      position={[0, 0, isSelected ? 2 : (isHovered ? 1 : 0)]}
    >
      <meshStandardMaterial 
        color={targetColor}
        roughness={0.8}
        metalness={0.1}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function VietnamMap3D({ geoData, projection, width, height, onFallback }: VietnamMap3DProps) {
  const {
    selectedProvince,
    hoveredProvince,
    selectProvince,
    clearSelection,
    hoverProvince,
  } = useProvinceSelection();

  // Validate WebGL support, if failing, call onFallback
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        onFallback?.();
      }
    } catch {
      onFallback?.();
    }
  }, [onFallback]);

  // Convert GeoJSON to THREE.Shapes
  const provinceShapes = useMemo(() => {
    if (!geoData) return [];

    const halfW = width / 2;
    const halfH = height / 2;

    // Helper to map lon/lat to normalized 3D space
    const project = (coord: [number, number]) => {
      const projected = projection(coord);
      if (!projected) return [0, 0];
      const [x, y] = projected;
      return [x - halfW, -(y - halfH)]; // Three.js Y goes UP
    };

    const convertRingToPath = (ring: [number, number][], isHole = false) => {
      const path = isHole ? new THREE.Path() : new THREE.Shape();
      if (ring.length === 0) return path;
      
      const [startX, startY] = project(ring[0]);
      path.moveTo(startX, startY);
      
      for (let i = 1; i < ring.length; i++) {
        const [x, y] = project(ring[i]);
        path.lineTo(x, y);
      }
      return path;
    };

    return geoData.features.map((f: d3.ExtendedFeature) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const feature = f as any;
      const geomType = feature.geometry.type;
      const coords = feature.geometry.coordinates;
      const shapes: THREE.Shape[] = [];

      if (geomType === 'Polygon') {
        const outerShape = convertRingToPath(coords[0]) as THREE.Shape;
        for (let i = 1; i < coords.length; i++) {
          outerShape.holes.push(convertRingToPath(coords[i], true) as THREE.Path);
        }
        shapes.push(outerShape);
      } else if (geomType === 'MultiPolygon') {
        for (const poly of coords) {
          const outerShape = convertRingToPath(poly[0]) as THREE.Shape;
          for (let i = 1; i < poly.length; i++) {
            outerShape.holes.push(convertRingToPath(poly[i], true) as THREE.Path);
          }
          shapes.push(outerShape);
        }
      }

      return {
        feature,
        shapes,
        province: {
          id: feature.properties.id,
          code: feature.properties.code,
          name: feature.properties.name,
          name_en: feature.properties.name_en,
        }
      };
    });
  }, [geoData, projection, width, height]);

  return (
    <div 
      className="absolute inset-0 cursor-default"
      onPointerDown={() => {
        // Clear selection if clicking the canvas background (not intercepted by a mesh)
        clearSelection();
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 800], fov: 50, near: 0.1, far: 2000 }}
        orthographic
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 10]} intensity={0.5} />
        
        <group position={[0, 0, 0]}>
          {provinceShapes.map((item: { province: Province, shapes: THREE.Shape[] }, i: number) => {
            const { province, shapes } = item;
            const isSelected = selectedProvince?.code === province.code;
            const isHovered = hoveredProvince?.code === province.code;
            const state = getProvinceState(province.code);

            return (
              <ProvinceMesh
                key={province.code || i}
                shapes={shapes}
                state={state}
                isSelected={isSelected}
                isHovered={isHovered}
                onClick={() => selectProvince(province)}
                onPointerOver={() => hoverProvince(province)}
                onPointerOut={() => hoverProvince(null)}
              />
            );
          })}
        </group>
      </Canvas>
    </div>
  );
}
