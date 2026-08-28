import { eq, and, asc } from 'drizzle-orm';
import { db } from '../index';
import { places } from '../schema';

export async function getPlacesByProvince(coupleId: string, provinceCode: string) {
  return await db
    .select({
      id: places.id,
      coupleId: places.coupleId,
      provinceCode: places.provinceCode,
      name: places.name,
      description: places.description,
      address: places.address,
      latitude: places.latitude,
      longitude: places.longitude,
    })
    .from(places)
    .where(and(eq(places.coupleId, coupleId), eq(places.provinceCode, provinceCode)))
    .orderBy(asc(places.name));
}
