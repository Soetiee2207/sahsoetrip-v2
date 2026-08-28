import type { TripDTO } from '@/features/trips/types/trip.types';

export type JourneyStatus = 'NOT_VISITED' | 'PLANNING' | 'VISITED';

export interface ProvinceSummaryDTO {
  province: {
    code: string;
    name: string;
    nameEn: string;
    region: string;
    adminType: string;
    geometryId: string;
  };
  journey: {
    status: JourneyStatus;
    completedTripCount: number;
    memoryCount: number;
  };
}

export interface PlaceDTO {
  id: string;
  coupleId: string;
  provinceCode: string;
  name: string;
  description: string | null;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
}

export interface ProvinceDetailData {
  summary: ProvinceSummaryDTO;
  trips: TripDTO[];
  places: PlaceDTO[];
}
