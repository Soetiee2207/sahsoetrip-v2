import React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { Province, ProvinceJourneyState } from '../types/province';
import { useJourneyMap } from '../context/JourneyMapContext';
import { MapPin, Image as ImageIcon, Map, X } from 'lucide-react';

interface ProvincePreviewProps {
  province: Province | null;
  onClose: () => void;
}

export const ProvincePreview: React.FC<ProvincePreviewProps> = ({ province, onClose }) => {
  const { getProvinceState } = useJourneyMap();

  if (!province) return null;

  const state: ProvinceJourneyState = getProvinceState(province.code);

  const statusLabels: Record<string, string> = {
    NOT_VISITED: 'Not visited',
    PLANNING: 'Planning a trip',
    VISITED: 'Visited',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20, transition: { duration: 0.2 } }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="absolute bottom-4 left-4 right-4 md:bottom-auto md:top-4 md:left-auto md:right-4 z-40 md:w-full md:max-w-sm"
      >
        <div className="bg-background/80 backdrop-blur-xl border border-border/50 rounded-[24px] shadow-2xl overflow-hidden">
          {/* Header Image Area (Abstract placeholder for now) */}
          <div className="h-32 bg-secondary/20 relative flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
            <motion.div 
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute inset-0 opacity-30" 
              style={{
                backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54.627 0l.83.83v58.34h-58.34l-.83-.83L0 0h54.627zM27.314 27.314L0 54.627h54.627L27.314 27.314z\' fill=\'%23173B4D\' fill-opacity=\'0.05\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
              }}
            />
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-8 h-8 flex items-center justify-center rounded-full bg-background/50 hover:bg-background/80 transition-colors"
            >
              <X size={16} className="text-foreground" />
            </button>
          </div>

          <div className="p-6 relative z-20 -mt-8">
            {/* Status badge */}
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-background border border-border text-[10px] uppercase tracking-widest text-muted-foreground mb-4 shadow-sm">
              <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: `var(--color-${state.status.toLowerCase()})` }} />
              {statusLabels[state.status]}
            </div>

            <h3 className="font-serif text-3xl font-medium text-foreground mb-6">
              {province.name}
            </h3>

            <div className="space-y-4 mb-8">
              <div className="flex items-center text-sm">
                <div className="w-10 h-10 rounded-full bg-secondary/30 flex items-center justify-center mr-4">
                  <MapPin size={18} className="text-primary" />
                </div>
                <div>
                  <div className="font-medium text-foreground">{state.tripCount} Trip{state.tripCount !== 1 ? 's' : ''}</div>
                  <div className="text-xs text-muted-foreground tracking-wide">Recorded in journal</div>
                </div>
              </div>
              <div className="flex items-center text-sm">
                <div className="w-10 h-10 rounded-full bg-secondary/30 flex items-center justify-center mr-4">
                  <ImageIcon size={18} className="text-primary" />
                </div>
                <div>
                  <div className="font-medium text-foreground">{state.memoryCount} Memor{state.memoryCount !== 1 ? 'ies' : 'y'}</div>
                  <div className="text-xs text-muted-foreground tracking-wide">Photos and notes</div>
                </div>
              </div>
            </div>

            <Link 
              href={`/provinces/${province.code}`}
              className="w-full py-4 rounded-xl bg-foreground text-background font-medium hover:bg-foreground/90 transition-colors flex items-center justify-center gap-2"
            >
              <Map size={18} />
              Explore province
            </Link>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
