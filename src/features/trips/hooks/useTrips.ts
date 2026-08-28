import { useState, useEffect, useCallback } from 'react';
import type { TripDTO } from '../types/trip.types';

export function useTrips() {
  const [trips, setTrips] = useState<TripDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTrips = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/trips');
      if (!res.ok) {
        throw new Error('Failed to fetch trips');
      }
      const data = await res.json();
      setTrips(data.trips);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrips();
  }, [fetchTrips]);

  return {
    trips,
    loading,
    error,
    mutate: fetchTrips,
  };
}

export function useTripDetail(id: string | null) {
  const [trip, setTrip] = useState<TripDTO | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState<Error | null>(null);

  const fetchTrip = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`/api/trips/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          setTrip(null);
          return;
        }
        throw new Error('Failed to fetch trip detail');
      }
      const data = await res.json();
      // The API returns the Trip details which is wrapped based on the repository structure.
      // E.g., { trip: { id... }, destinations: [...] }
      // I need to map it to TripDTO.
      const mappedTrip: TripDTO = {
        ...data.trip,
        destinations: data.destinations,
      };
      setTrip(mappedTrip);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTrip();
  }, [fetchTrip]);

  return {
    trip,
    loading,
    error,
    mutate: fetchTrip,
  };
}
