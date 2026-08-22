import { ProvinceJourneyState } from '../types/province';

// Mock state index by province ID (code)
export const MOCK_PROVINCE_STATE: Record<string, ProvinceJourneyState> = {
  // Hà Nội (01)
  '01': {
    status: 'VISITED',
    tripCount: 2,
    memoryCount: 14,
  },
  // Đà Nẵng (48)
  '48': {
    status: 'VISITED',
    tripCount: 1,
    memoryCount: 5,
  },
  // Ninh Bình (37)
  '37': {
    status: 'VISITED',
    tripCount: 1,
    memoryCount: 8,
  },
  // Quảng Ninh (17)
  '17': {
    status: 'PLANNING',
    tripCount: 0,
    memoryCount: 0,
  },
};

export function getProvinceState(code: string): ProvinceJourneyState {
  return MOCK_PROVINCE_STATE[code] || {
    status: 'NOT_VISITED',
    tripCount: 0,
    memoryCount: 0,
  };
}
