'use client';

import React, { useMemo, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { useProvinceSelection } from '../hooks/useProvinceSelection';
import { useJourneyMap } from '../context/JourneyMapContext';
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
  LOADING: hexToColor(PROVINCE_COLORS.LOADING),
  SELECTED: hexToColor('#173B4D'), // Deep Ocean
  HOVER: new THREE.Color('#9AC9D8'), // Soft Sky adjusted
  EDGE: hexToColor('#173B4D'), // Subtle Navy Ink / Deep Ocean for edges
};

function CameraController({ 
  selectedProvince, 
  provinceMeshesRef, 
  width 
}: { 
  selectedProvince: Province | null, 
  provinceMeshesRef: React.MutableRefObject<Record<string, THREE.Mesh | null>>,
  width: number 
}) {
  const { camera, size } = useThree();
  const initialMount = React.useRef(true);

  useEffect(() => {
    // 1. Overview calculation
    // We want the entire 800-unit map to fit inside the current viewport size.
    const padding = size.width < 768 ? 0.95 : 0.9;
    const baseZoomX = size.width / 800;
    const baseZoomY = size.height / 800;
    const overviewZoom = Math.min(baseZoomX, baseZoomY) * padding;
    const isMobile = size.width < 768;

    if (selectedProvince && provinceMeshesRef.current[selectedProvince.code]) {
      const mesh = provinceMeshesRef.current[selectedProvince.code]!;
      const box = new THREE.Box3().setFromObject(mesh);
      const center = new THREE.Vector3();
      box.getCenter(center);
      const boxSize = new THREE.Vector3();
      box.getSize(boxSize);
      
      const maxDim = Math.max(boxSize.x, boxSize.y);
      
      // Calculate optimal focus zoom
      const targetZoomRatio = isMobile ? 0.45 : 0.55;
      const sizeBasedZoom = (size.width / maxDim) * targetZoomRatio;
      
      // Clamp zoom to preserve context and avoid extreme close-ups
      const focusZoom = Math.max(overviewZoom * 1.5, Math.min(sizeBasedZoom, overviewZoom * (isMobile ? 2.5 : 5)));

      // Shift camera down on mobile to push map up (safeguard for bottom sheet UI)
      let targetY = center.y;
      if (isMobile) {
        const worldHeight = size.height / focusZoom;
        targetY = center.y - (worldHeight * 0.18);
      }

      if (initialMount.current) {
        gsap.set(camera.position, { x: center.x, y: targetY });
        gsap.set(camera, { zoom: focusZoom });
        camera.updateProjectionMatrix();
        initialMount.current = false;
        return;
      }

      gsap.to(camera.position, {
        x: center.x,
        y: targetY,
        duration: 1.2,
        ease: 'power3.inOut',
        onUpdate: () => camera.updateProjectionMatrix()
      });
      
      gsap.to(camera, {
        zoom: focusZoom,
        duration: 1.2,
        ease: 'power3.inOut',
        onUpdate: () => camera.updateProjectionMatrix()
      });
    } else {
      // Return to Overview
      if (initialMount.current) {
        gsap.set(camera.position, { x: 0, y: 0 });
        gsap.set(camera, { zoom: overviewZoom });
        camera.updateProjectionMatrix();
        initialMount.current = false;
        return;
      }

      gsap.to(camera.position, {
        x: 0,
        y: 0,
        duration: 1.2,
        ease: 'power3.inOut',
        onUpdate: () => camera.updateProjectionMatrix()
      });
      
      gsap.to(camera, {
        zoom: overviewZoom,
        duration: 1.2,
        ease: 'power3.inOut',
        onUpdate: () => camera.updateProjectionMatrix()
      });
    }
  }, [selectedProvince, camera, size.width, size.height, width, provinceMeshesRef]);

  return null;
}

// Component for a single province mesh
function ProvinceMesh({ 
  shapes, 
  state, 
  isSelected, 
  isHovered, 
  onClick,
  onPointerOver,
  onPointerOut,
  meshRef
}: { 
  shapes: THREE.Shape[],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  state: any,
  isSelected: boolean,
  isHovered: boolean,
  onClick: () => void,
  onPointerOver: () => void,
  onPointerOut: () => void,
  meshRef: (mesh: THREE.Mesh | null) => void
}) {
  // Map conceptual scale to actual 3D depth (map is 800 units wide)
  let depth = 8; // 0.08 * 100
  if (isSelected) depth = 30; // 0.30 * 100
  else if (state === 'VISITED') depth = 22; // 0.22 * 100
  else if (state === 'PLANNING') depth = 14; // 0.14 * 100
  
  if (isHovered && !isSelected) depth += 2; // Subtle hover lift

  const extrudeSettings = useMemo(() => ({
    depth: depth,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: 0.2,
    bevelThickness: 0.2,
  }), [depth]);

  const geometry = useMemo(() => {
    return new THREE.ExtrudeGeometry(shapes, extrudeSettings);
  }, [shapes, extrudeSettings]);

  let targetColor = colors.NOT_VISITED;
  if (isSelected) targetColor = colors.SELECTED;
  else if (isHovered) targetColor = colors.HOVER;
  else if (state === 'VISITED') targetColor = colors.VISITED;
  else if (state === 'PLANNING') targetColor = colors.PLANNING;
  else if (state === 'LOADING') targetColor = colors.LOADING;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      castShadow
      receiveShadow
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
    >
      <meshStandardMaterial 
        color={targetColor}
        roughness={0.9}
        metalness={0.02}
      />
      {/* Subtle edge boundary */}
      <lineSegments>
        <edgesGeometry args={[geometry, 30]} />
        <lineBasicMaterial color={colors.EDGE} transparent opacity={0.15} />
      </lineSegments>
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

  const { getProvinceState } = useJourneyMap();

  const provinceMeshesRef = React.useRef<Record<string, THREE.Mesh | null>>({});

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

  // Performance Measurement Baseline
  useEffect(() => {
    const startTime = performance.now();
    let frameCount = 0;
    
    // Request animation frame to measure "first usable frame" and rough FPS
    const measureFrame = () => {
      const now = performance.now();
      if (frameCount === 0) {
        console.log(`[3D Perf] First frame rendered in: ${(now - startTime).toFixed(2)}ms`);
      }
      
      frameCount++;
      
      if (now - startTime > 2000) {
        // Log FPS after 2 seconds (stabilization)
        const fps = (frameCount / ((now - startTime) / 1000)).toFixed(1);
        console.log(`[3D Perf] Stabilized FPS (~2s window): ${fps}`);
      } else {
        requestAnimationFrame(measureFrame);
      }
    };
    
    requestAnimationFrame(measureFrame);
  }, []);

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
        shadows
      >
        <CameraController selectedProvince={selectedProvince} provinceMeshesRef={provinceMeshesRef} width={width} />
        {/* Soft Ice Light */}
        <ambientLight intensity={0.75} color="#f0f7fa" />
        <directionalLight 
          position={[-200, 200, 400]} 
          intensity={0.65} 
          color="#ffffff" 
          castShadow 
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={100}
          shadow-camera-far={1000}
          shadow-camera-left={-width}
          shadow-camera-right={width}
          shadow-camera-top={height}
          shadow-camera-bottom={-height}
          shadow-bias={-0.001}
        />
        
        {/* Tilt the map backward slightly to reveal depth */}
        <group position={[0, 0, 0]} rotation={[-Math.PI / 15, 0, 0]}>
          
          {/* Subtle drop shadow receiver plane underneath the map */}
          <mesh position={[0, 0, -2]} receiveShadow>
            <planeGeometry args={[width * 3, height * 3]} />
            <shadowMaterial opacity={0.04} />
          </mesh>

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
                meshRef={(el) => { provinceMeshesRef.current[province.code] = el; }}
              />
            );
          })}
        </group>
      </Canvas>
    </div>
  );
}
