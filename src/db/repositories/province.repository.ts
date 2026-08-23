import { eq } from 'drizzle-orm';
import { db } from '../index';
import { provinces } from '../schema';

/**
 * Retrieves all provinces with standard relational data.
 * Does NOT include GeoJSON rendering logic.
 */
export async function getAllProvinces() {
  return await db.query.provinces.findMany({
    orderBy: (provinces, { asc }) => [asc(provinces.code)],
  });
}

/**
 * Retrieves a single province by its unique code.
 */
export async function getProvinceByCode(code: string) {
  const result = await db.query.provinces.findFirst({
    where: eq(provinces.code, code),
  });

  return result || null;
}
