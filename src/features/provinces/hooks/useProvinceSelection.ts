import { useState, useCallback } from 'react';
import { Province } from '../types/province';

export function useProvinceSelection() {
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);
  const [hoveredProvince, setHoveredProvince] = useState<Province | null>(null);
  const [pointerPosition, setPointerPosition] = useState({ x: 0, y: 0 });

  const selectProvince = useCallback((province: Province) => {
    setSelectedProvince(province);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedProvince(null);
  }, []);

  const hoverProvince = useCallback((province: Province | null, e?: React.MouseEvent) => {
    setHoveredProvince(province);
    if (e) {
      setPointerPosition({ x: e.clientX, y: e.clientY });
    }
  }, []);

  return {
    selectedProvince,
    hoveredProvince,
    pointerPosition,
    selectProvince,
    clearSelection,
    hoverProvince,
  };
}
