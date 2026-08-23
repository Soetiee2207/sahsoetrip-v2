import { eq, sql } from 'drizzle-orm';
import { db } from '../index';
import { trips, tripDestinations, memories } from '../schema';

export interface JourneyStateResult {
  code: string;
  status: 'VISITED' | 'PLANNING' | 'NOT_VISITED';
  tripCount: number;
  memoryCount: number;
}

export async function getProvinceJourneyStates(coupleId: string): Promise<JourneyStateResult[]> {
  // Aggregate trips per province
  const tripAgg = await db
    .select({
      provinceCode: tripDestinations.provinceCode,
      hasCompleted: sql<boolean>`bool_or(${trips.status} = 'COMPLETED')`,
      hasActive: sql<boolean>`bool_or(${trips.status} IN ('PLANNED', 'IN_PROGRESS'))`,
      completedCount: sql<number>`count(case when ${trips.status} = 'COMPLETED' then 1 end)::int`,
    })
    .from(tripDestinations)
    .innerJoin(trips, eq(tripDestinations.tripId, trips.id))
    .where(eq(trips.coupleId, coupleId))
    .groupBy(tripDestinations.provinceCode);

  // Aggregate memories per province
  const memAgg = await db
    .select({
      provinceCode: memories.provinceCode,
      memoryCount: sql<number>`count(*)::int`,
    })
    .from(memories)
    .where(eq(memories.coupleId, coupleId))
    .groupBy(memories.provinceCode);

  // Merge results in JavaScript for simplicity and performance over complex full outer joins
  const resultMap = new Map<string, JourneyStateResult>();

  // Process trips
  for (const row of tripAgg) {
    let status: 'VISITED' | 'PLANNING' | 'NOT_VISITED' = 'NOT_VISITED';
    if (row.hasCompleted) {
      status = 'VISITED';
    } else if (row.hasActive) {
      status = 'PLANNING';
    }

    resultMap.set(row.provinceCode, {
      code: row.provinceCode,
      status,
      tripCount: row.completedCount || 0,
      memoryCount: 0,
    });
  }

  // Process memories
  for (const row of memAgg) {
    const existing = resultMap.get(row.provinceCode);
    if (existing) {
      existing.memoryCount = row.memoryCount || 0;
    } else {
      resultMap.set(row.provinceCode, {
        code: row.provinceCode,
        status: 'NOT_VISITED',
        tripCount: 0,
        memoryCount: row.memoryCount || 0,
      });
    }
  }

  return Array.from(resultMap.values());
}
