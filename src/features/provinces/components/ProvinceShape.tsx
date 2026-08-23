import React from 'react';
import { motion } from 'motion/react';
import { Province, ProvinceJourneyState } from '../types/province';
import { getProvinceColor } from '../utils/province-status';

interface ProvinceShapeProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  feature: any; // GeoJSON Feature
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pathGenerator: any; // d3.geoPath instance
  province: Province;
  state: ProvinceJourneyState;
  isSelected: boolean;
  isHovered: boolean;
  onHover: (province: Province, e: React.MouseEvent) => void;
  onLeave: () => void;
  onClick: (province: Province, e: React.MouseEvent) => void;
}

export const ProvinceShape: React.FC<ProvinceShapeProps> = React.memo(({
  feature,
  pathGenerator,
  province,
  state,
  isSelected,
  isHovered,
  onHover,
  onLeave,
  onClick
}) => {
  const path = pathGenerator(feature);
  if (!path) return null;

  const fillColor = getProvinceColor(state.status, isSelected);

  // Z-index trick using SVG order is hard in React without resorting,
  // but we can use CSS transform and filter to elevate hovered elements slightly.
  // Actually, SVGs render in document order. We can stroke the hovered one differently, 
  // or use `strokeWidth` + `vectorEffect="non-scaling-stroke"`.
  
  return (
    <motion.path
      d={path}
      fill={fillColor}
      stroke={isSelected ? "var(--foreground)" : isHovered ? "var(--primary)" : "var(--background)"}
      strokeWidth={isSelected ? 1.5 : isHovered ? 1.5 : 0.75}
      vectorEffect="non-scaling-stroke"
      style={{ 
        cursor: 'pointer',
        filter: isSelected ? 'drop-shadow(0px 4px 12px rgba(23,59,77,0.15))' : 'none',
        transformOrigin: 'center center'
      }}
      initial={{ fillOpacity: 0.95 }}
      animate={{ 
        fillOpacity: isHovered || isSelected ? 1 : 0.95,
        scale: isHovered && !isSelected ? 1.002 : 1,
      }}
      transition={{ duration: 0.2 }}
      onMouseEnter={(e: React.MouseEvent) => onHover(province, e)}
      onMouseMove={(e: React.MouseEvent) => onHover(province, e)} // keep tooltip following
      onMouseLeave={onLeave}
      onClick={(e: React.MouseEvent) => onClick(province, e)}
      className="outline-none"
    />
  );
});

ProvinceShape.displayName = 'ProvinceShape';
