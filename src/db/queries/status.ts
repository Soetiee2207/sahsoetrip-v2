import { eq, max, sql } from 'drizzle-orm';
import { db } from '../index';
import { trips, tripDestinations } from '../schema';

export type DerivedProvinceStatus = 'VISITED' | 'PLANNING' | 'NOT_VISITED';

export async function getProvinceJourneyStatus(coupleId: string, provinceCode: string): Promise<DerivedProvinceStatus> {
  // Use a weight system: COMPLETED = 2, PLANNED/IN_PROGRESS = 1, DRAFT/CANCELLED = 0
  const result = await db
    .select({
      statusWeight: max(
        sql<number>`
        CASE 
          WHEN ${trips.status} = 'COMPLETED' THEN 2 
          WHEN ${trips.status} IN ('PLANNED', 'IN_PROGRESS') THEN 1 
          ELSE 0 
        END`
      ),
    })
    .from(tripDestinations)
    .innerJoin(trips, eq(tripDestinations.tripId, trips.id))
    .where(
      sql`${trips.coupleId} = ${coupleId} AND ${tripDestinations.provinceCode} = ${provinceCode}`
    );

  const weight = Number(result[0]?.statusWeight);

  if (weight === 2) return 'VISITED';
  if (weight === 1) return 'PLANNING';
  return 'NOT_VISITED';
}

export async function getAllProvincesJourneyStatus(coupleId: string): Promise<Record<string, DerivedProvinceStatus>> {
  const result = await db
    .select({
      provinceCode: tripDestinations.provinceCode,
      statusWeight: max(
        sql<number>`
        CASE 
          WHEN ${trips.status} = 'COMPLETED' THEN 2 
          WHEN ${trips.status} IN ('PLANNED', 'IN_PROGRESS') THEN 1 
          ELSE 0 
        END`
      ),
    })
    .from(tripDestinations)
    .innerJoin(trips, eq(tripDestinations.tripId, trips.id))
    .where(eq(trips.coupleId, coupleId))
    .groupBy(tripDestinations.provinceCode);

  const statuses: Record<string, DerivedProvinceStatus> = {};
  for (const row of result) {
    const weight = Number(row.statusWeight);
    if (weight === 2) statuses[row.provinceCode] = 'VISITED';
    else if (weight === 1) statuses[row.provinceCode] = 'PLANNING';
    else statuses[row.provinceCode] = 'NOT_VISITED';
  }

  return statuses;
}
