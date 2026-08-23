'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { ProvinceJourneyState } from '../types/province';

interface JourneyMapContextValue {
  journeyStates: Record<string, ProvinceJourneyState>;
  isLoading: boolean;
  error: string | null;
  getProvinceState: (code: string) => ProvinceJourneyState;
}

const JourneyMapContext = createContext<JourneyMapContextValue | undefined>(undefined);

export function JourneyMapProvider({ children }: { children: React.ReactNode }) {
  const [journeyStates, setJourneyStates] = useState<Record<string, ProvinceJourneyState>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchJourneyStates() {
      try {
        const response = await fetch('/api/provinces/journey');
        if (!response.ok) {
          throw new Error('Failed to fetch journey states');
        }
        
        const data = await response.json();
        const stateMap: Record<string, ProvinceJourneyState> = {};
        
        // Ensure data.provinces exists
        if (data.provinces && Array.isArray(data.provinces)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data.provinces.forEach((item: any) => {
            stateMap[item.code] = {
              status: item.status,
              tripCount: item.tripCount || 0,
              memoryCount: item.memoryCount || 0,
            };
          });
        }
        
        setJourneyStates(stateMap);
      } catch (err) {
        console.error(err);
        setError('Could not load journey data. Showing map without visits.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchJourneyStates();
  }, []);

  const getProvinceState = (code: string): ProvinceJourneyState => {
    if (isLoading) {
      return {
        status: 'LOADING',
        tripCount: 0,
        memoryCount: 0,
      };
    }
    
    return journeyStates[code] || {
      status: 'NOT_VISITED',
      tripCount: 0,
      memoryCount: 0,
    };
  };

  return (
    <JourneyMapContext.Provider value={{ journeyStates, isLoading, error, getProvinceState }}>
      {children}
    </JourneyMapContext.Provider>
  );
}

export function useJourneyMap() {
  const context = useContext(JourneyMapContext);
  if (context === undefined) {
    throw new Error('useJourneyMap must be used within a JourneyMapProvider');
  }
  return context;
}
