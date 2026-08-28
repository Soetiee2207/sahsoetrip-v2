import { useState, useEffect, useCallback } from 'react';
import type { ProvinceSummaryDTO, PlaceDTO } from '../types/province-detail.types';
import type { TripDTO } from '@/features/trips/types/trip.types';

interface StaticProvince {
  code: string;
  name: string;
  name_en: string;
  region: string;
  admin_type: string;
  geometry_id: string;
}

export function useProvinceDetail(code: string | null) {
  const [summary, setSummary] = useState<ProvinceSummaryDTO | null>(null);
  const [trips, setTrips] = useState<TripDTO[]>([]);
  const [places, setPlaces] = useState<PlaceDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [notFound, setNotFound] = useState(false);

  const fetchData = useCallback(async () => {
    if (!code) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setNotFound(false);

      // 1. First check static provinces.json for fast validation & fallback metadata
      let staticProvinces: StaticProvince[] = [];
      try {
        const staticRes = await fetch('/map/historical-63/provinces.json');
        if (staticRes.ok) {
          staticProvinces = await staticRes.json();
        }
      } catch (e) {
        console.warn('Could not load static provinces.json:', e);
      }

      const matchingStatic = staticProvinces.find(p => p.code === code);
      if (staticProvinces.length > 0 && !matchingStatic) {
        // Province code truly does not exist in 63 historical provinces
        setNotFound(true);
        setLoading(false);
        return;
      }

      // 2. Fetch authenticated DB endpoints in parallel
      const [summaryRes, tripsRes, placesRes] = await Promise.all([
        fetch(`/api/provinces/${code}/summary`),
        fetch(`/api/provinces/${code}/trips`),
        fetch(`/api/provinces/${code}/places`),
      ]);

      if (summaryRes.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        const tripsData = tripsRes.ok ? await tripsRes.json() : { trips: [] };
        const placesData = placesRes.ok ? await placesRes.json() : { places: [] };

        setSummary(summaryData);
        setTrips(tripsData.trips || []);
        setPlaces(placesData.places || []);
      } else if (matchingStatic) {
        // Fallback for unauthenticated preview mode
        setSummary({
          province: {
            code: matchingStatic.code,
            name: matchingStatic.name,
            nameEn: matchingStatic.name_en,
            region: matchingStatic.region,
            adminType: matchingStatic.admin_type,
            geometryId: matchingStatic.geometry_id,
          },
          journey: {
            status: 'NOT_VISITED',
            completedTripCount: 0,
            memoryCount: 0,
          },
        });
        setTrips([]);
        setPlaces([]);
      } else {
        throw new Error('Failed to load province data');
      }
    } catch (err) {
      console.error('Error in useProvinceDetail:', err);
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  return {
    summary,
    trips,
    places,
    loading,
    error,
    notFound,
    mutate: fetchData,
  };
}
