import type { TripStatus } from '@/lib/domain/trip-status';

export interface TripDestinationDTO {
  id: string;
  provinceCode: string;
  order: number;
  arrivalDate: string | null;
  departureDate: string | null;
}

export interface TripDTO {
  id: string;
  title: string;
  description: string | null;
  status: TripStatus;
  datePrecision: 'YEAR' | 'MONTH' | 'DAY';
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
  destinations: TripDestinationDTO[];
}
