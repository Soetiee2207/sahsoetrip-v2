/**
 * Formats a date string (YYYY-MM-DD) according to the given precision.
 */
export function formatFuzzyDate(dateStr: string | null | undefined, precision: 'YEAR' | 'MONTH' | 'DAY'): string {
  if (!dateStr) return '';

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr; // fallback to original if invalid

  // Format explicitly to avoid timezone issues with raw YYYY-MM-DD strings
  const [year, month, day] = dateStr.split('-');
  const dateLocal = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));

  switch (precision) {
    case 'YEAR':
      return dateLocal.toLocaleDateString('en-US', { year: 'numeric' });
    case 'MONTH':
      return dateLocal.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    case 'DAY':
    default:
      // "15 June 2027" format as requested
      return dateLocal.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}

/**
 * Formats a trip's start and end date into a single readable string.
 */
export function formatTripDuration(
  startDate: string,
  endDate: string | null | undefined,
  precision: 'YEAR' | 'MONTH' | 'DAY'
): string {
  const start = formatFuzzyDate(startDate, precision);
  if (!endDate) {
    return start;
  }
  const end = formatFuzzyDate(endDate, precision);
  if (start === end) {
    return start; // Same date
  }
  
  // For 'DAY' precision, if same month and year, we can do "12 — 16 September 2026"
  if (precision === 'DAY') {
    const [startYear, startMonth, startDay] = startDate.split('-');
    const [endYear, endMonth, endDay] = endDate.split('-');
    
    if (startYear === endYear && startMonth === endMonth) {
      const d1 = new Date(parseInt(startYear), parseInt(startMonth) - 1, parseInt(startDay));
      const d2 = new Date(parseInt(endYear), parseInt(endMonth) - 1, parseInt(endDay));
      const monthYear = d1.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return `${d1.getDate()} — ${d2.getDate()} ${monthYear}`;
    }
  }

  return `${start} — ${end}`;
}
