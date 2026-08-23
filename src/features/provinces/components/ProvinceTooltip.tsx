import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Province, ProvinceJourneyState } from '../types/province';
import { useJourneyMap } from '../context/JourneyMapContext';

interface ProvinceTooltipProps {
  province: Province | null;
  position: { x: number; y: number };
}

export const ProvinceTooltip: React.FC<ProvinceTooltipProps> = ({ province, position }) => {
  const { getProvinceState } = useJourneyMap();
  
  if (!province) return null;

  const state: ProvinceJourneyState = getProvinceState(province.code);
  
  // Format status for display
  const statusLabels: Record<string, string> = {
    NOT_VISITED: 'Not visited',
    PLANNING: 'Planning',
    VISITED: 'Visited',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="fixed z-50 pointer-events-none"
        style={{
          left: position.x + 16,
          top: position.y + 16,
        }}
      >
        <div className="bg-background/95 backdrop-blur-md border border-border/50 shadow-xl rounded-xl p-3 max-w-[200px]">
          <h4 className="font-serif font-medium text-foreground text-lg mb-1 leading-tight">
            {province.name}
          </h4>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: `var(--color-${state.status.toLowerCase()})` }} />
            <span className="font-sans text-[10px] uppercase tracking-wider text-muted-foreground">
              {statusLabels[state.status]}
            </span>
          </div>
          {state.status === 'VISITED' && (
            <div className="flex gap-3 text-xs text-muted-foreground font-sans">
              <span>{state.tripCount} trip{state.tripCount !== 1 && 's'}</span>
              <span>{state.memoryCount} memor{state.memoryCount !== 1 ? 'ies' : 'y'}</span>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
