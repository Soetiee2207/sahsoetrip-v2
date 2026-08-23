import { eq, sql } from 'drizzle-orm';
import { db } from '../index';
import { provinces, trips, tripDestinations, memories } from '../schema';

export async function getProvinceJourneySummary(coupleId: string, provinceCode: string) {
  const province = await db.query.provinces.findFirst({
    where: eq(provinces.code, provinceCode),
  });

  if (!province) {
    return null; // Not found
  }

  // Aggregate trips for this specific province
  const tripAgg = await db
    .select({
      hasCompleted: sql<boolean>`bool_or(${trips.status} = 'COMPLETED')`,
      hasActive: sql<boolean>`bool_or(${trips.status} IN ('PLANNED', 'IN_PROGRESS'))`,
      completedCount: sql<number>`count(case when ${trips.status} = 'COMPLETED' then 1 end)::int`,
    })
    .from(tripDestinations)
    .innerJoin(trips, eq(tripDestinations.tripId, trips.id))
    .where(sql`${trips.coupleId} = ${coupleId} AND ${tripDestinations.provinceCode} = ${provinceCode}`);

  // Aggregate memories for this specific province
  const memAgg = await db
    .select({
      memoryCount: sql<number>`count(*)::int`,
    })
    .from(memories)
    .where(sql`${memories.coupleId} = ${coupleId} AND ${memories.provinceCode} = ${provinceCode}`);

  const tripData = tripAgg[0];
  const memData = memAgg[0];

  let status: 'VISITED' | 'PLANNING' | 'NOT_VISITED' = 'NOT_VISITED';
  if (tripData?.hasCompleted) {
    status = 'VISITED';
  } else if (tripData?.hasActive) {
    status = 'PLANNING';
  }

  return {
    province: {
      code: province.code,
      name: province.name,
      nameEn: province.nameEn,
      region: province.region,
      adminType: province.adminType,
      geometryId: province.geometryId,
    },
    journey: {
      status,
      completedTripCount: tripData?.completedCount || 0,
      memoryCount: memData?.memoryCount || 0,
    }
  };
}
