export type JourneyStatus = 'NOT_VISITED' | 'PLANNING' | 'VISITED' | 'LOADING';

export interface Province {
  id: string; // The canonical code used as ID
  code: string;
  name: string;
  name_en: string;
}

export interface ProvinceJourneyState {
  status: JourneyStatus;
  tripCount: number;
  memoryCount: number;
}
