import { JourneyStatus } from '../types/province';

export const PROVINCE_COLORS: Record<JourneyStatus, string> = {
  NOT_VISITED: '#DDEFF4', // Mist
  PLANNING: '#A9D8E6',    // Soft Sky
  VISITED: '#6FAFC4',     // Soe Blue
  LOADING: '#E2E8F0',     // Neutral gray
};

export const PROVINCE_COLOR_SELECTED = '#173B4D'; // Deep Ocean

export function getProvinceColor(status: JourneyStatus, isSelected: boolean): string {
  if (isSelected) return PROVINCE_COLOR_SELECTED;
  return PROVINCE_COLORS[status];
}
