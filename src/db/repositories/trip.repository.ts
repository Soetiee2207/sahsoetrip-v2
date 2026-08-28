import { eq, and, asc, sql } from 'drizzle-orm';
import { db } from '../index';
import { trips, tripDestinations, provinces } from '../schema';
import { validateTripStatusTransition, TripStatus } from '@/lib/domain/trip-status';

export class TripDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TripDomainError';
  }
}

export async function listTrips(coupleId: string) {
  // A simple list returning destination count
  return await db.select({
    id: trips.id,
    title: trips.title,
    description: trips.description,
    status: trips.status,
    datePrecision: trips.datePrecision,
    startDate: trips.startDate,
    endDate: trips.endDate,
    destinationCount: sql<number>`count(${tripDestinations.id})::int`,
  })
  .from(trips)
  .leftJoin(tripDestinations, eq(trips.id, tripDestinations.tripId))
  .where(eq(trips.coupleId, coupleId))
  .groupBy(trips.id)
  .orderBy(asc(trips.startDate));
}

export async function getTripById(coupleId: string, tripId: string) {
  const trip = await db.query.trips.findFirst({
    where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)),
    with: {
      // Drizzle doesn't automatically support 'with' out of the box unless we use relations.
      // Wait, we didn't define relations in schema.ts. We must use standard joins.
    }
  });

  if (!trip) return null;

  // Since relations aren't defined in schema.ts, let's fetch destinations separately for simplicity
  const destinations = await db.select({
    id: tripDestinations.id,
    provinceCode: tripDestinations.provinceCode,
    provinceName: provinces.name,
    order: tripDestinations.order,
    arrivalDate: tripDestinations.arrivalDate,
    departureDate: tripDestinations.departureDate,
  })
  .from(tripDestinations)
  .innerJoin(provinces, eq(tripDestinations.provinceCode, provinces.code))
  .where(eq(tripDestinations.tripId, tripId))
  .orderBy(asc(tripDestinations.order));

  return { trip, destinations };
}

export type CreateTripInput = {
  title: string;
  description?: string | null;
  status: TripStatus;
  datePrecision: 'YEAR' | 'MONTH' | 'DAY';
  startDate: string;
  endDate?: string | null;
  destinations: {
    provinceCode: string;
    order: number;
    arrivalDate?: string | null;
    departureDate?: string | null;
  }[];
};

export async function createTrip(coupleId: string, input: CreateTripInput) {
  return await db.transaction(async (tx) => {
    const insertedTrips = await tx.insert(trips).values({
      coupleId,
      title: input.title,
      description: input.description,
      status: input.status,
      datePrecision: input.datePrecision,
      startDate: input.startDate,
      endDate: input.endDate,
    }).returning({ id: trips.id });

    const tripId = insertedTrips[0].id;

    // Verify all provinces exist
    const uniqueProvinceCodes = [...new Set(input.destinations.map(d => d.provinceCode))];
    const existingProvinces = await tx.select({ code: provinces.code }).from(provinces).where(sql`${provinces.code} IN ${uniqueProvinceCodes}`);
    if (existingProvinces.length !== uniqueProvinceCodes.length) {
      throw new TripDomainError('One or more province codes do not exist');
    }

    const destValues = input.destinations.map(dest => ({
      tripId,
      provinceCode: dest.provinceCode,
      order: dest.order,
      arrivalDate: dest.arrivalDate,
      departureDate: dest.departureDate,
    }));

    await tx.insert(tripDestinations).values(destValues);

    return tripId;
  });
}

export type UpdateTripInput = {
  title?: string;
  description?: string | null;
  status?: TripStatus;
  datePrecision?: 'YEAR' | 'MONTH' | 'DAY';
  startDate?: string;
  endDate?: string | null;
};

export async function updateTrip(coupleId: string, tripId: string, input: UpdateTripInput) {
  // First ensure ownership
  const trip = await db.query.trips.findFirst({ where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)) });
  if (!trip) throw new TripDomainError('Trip not found or unauthorized');

  if (input.status) {
    validateTripStatusTransition(trip.status, input.status);
  }

  await db.update(trips)
    .set({
      ...input,
      updatedAt: new Date(),
    })
    .where(and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)));
}

export async function deleteTrip(coupleId: string, tripId: string) {
  // First ensure ownership
  const trip = await db.query.trips.findFirst({ where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)) });
  if (!trip) throw new TripDomainError('Trip not found or unauthorized');

  try {
    await db.delete(trips).where(and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)));
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === '23503') { // PostgreSQL foreign_key_violation
      throw new TripDomainError('Cannot delete trip because it contains memories.');
    }
    throw error;
  }
}

export async function addDestination(coupleId: string, tripId: string, dest: { provinceCode: string, order: number, arrivalDate?: string | null, departureDate?: string | null }) {
  const trip = await db.query.trips.findFirst({ where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)) });
  if (!trip) throw new TripDomainError('Trip not found or unauthorized');

  await db.insert(tripDestinations).values({
    tripId,
    ...dest,
  });
}

export async function deleteDestination(coupleId: string, tripId: string, destinationId: string) {
  const trip = await db.query.trips.findFirst({ where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)) });
  if (!trip) throw new TripDomainError('Trip not found or unauthorized');

  const result = await db.delete(tripDestinations).where(and(eq(tripDestinations.id, destinationId), eq(tripDestinations.tripId, tripId))).returning({ id: tripDestinations.id });
  if (result.length === 0) {
    throw new TripDomainError('Destination not found');
  }
}

export async function reorderDestinations(coupleId: string, tripId: string, orderedDestinationIds: string[]) {
  return await db.transaction(async (tx) => {
    const trip = await tx.query.trips.findFirst({ where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)) });
    if (!trip) throw new TripDomainError('Trip not found or unauthorized');

    // Fetch existing destinations for the trip
    const currentDestinations = await tx.select({ id: tripDestinations.id }).from(tripDestinations).where(eq(tripDestinations.tripId, tripId));
    
    if (currentDestinations.length !== orderedDestinationIds.length) {
      throw new TripDomainError('Ordered list must contain exactly all existing destinations for this trip');
    }

    const existingIds = new Set(currentDestinations.map(d => d.id));
    for (const id of orderedDestinationIds) {
      if (!existingIds.has(id)) {
        throw new TripDomainError(`Destination ID ${id} does not belong to this trip`);
      }
    }

    // Atomic update: to avoid unique constraint violations on `order`, we use a large offset (> 0) to avoid check constraints
    const OFFSET = 10000;
    for (let i = 0; i < orderedDestinationIds.length; i++) {
      const destId = orderedDestinationIds[i];
      await tx.update(tripDestinations).set({ order: OFFSET + i + 1 }).where(eq(tripDestinations.id, destId));
    }
    
    // Now set them to their real final positive orders
    for (let i = 0; i < orderedDestinationIds.length; i++) {
      const destId = orderedDestinationIds[i];
      await tx.update(tripDestinations).set({ order: i + 1 }).where(eq(tripDestinations.id, destId));
    }
  });
}

export async function getTripsByProvince(coupleId: string, provinceCode: string) {
  // Find all distinct trip IDs for this couple and province
  const matchedTripRows = await db
    .select({ tripId: trips.id })
    .from(tripDestinations)
    .innerJoin(trips, eq(tripDestinations.tripId, trips.id))
    .where(and(eq(trips.coupleId, coupleId), eq(tripDestinations.provinceCode, provinceCode)))
    .groupBy(trips.id);

  if (matchedTripRows.length === 0) {
    return [];
  }

  const matchedTripIds = matchedTripRows.map(r => r.tripId);

  // Fetch full trips ordered chronologically by startDate
  const tripList = await db
    .select()
    .from(trips)
    .where(and(eq(trips.coupleId, coupleId), sql`${trips.id} IN ${matchedTripIds}`))
    .orderBy(asc(trips.startDate));

  // Fetch all destinations for these trips
  const allDestinations = await db
    .select({
      id: tripDestinations.id,
      tripId: tripDestinations.tripId,
      provinceCode: tripDestinations.provinceCode,
      provinceName: provinces.name,
      order: tripDestinations.order,
      arrivalDate: tripDestinations.arrivalDate,
      departureDate: tripDestinations.departureDate,
    })
    .from(tripDestinations)
    .innerJoin(provinces, eq(tripDestinations.provinceCode, provinces.code))
    .where(sql`${tripDestinations.tripId} IN ${matchedTripIds}`)
    .orderBy(asc(tripDestinations.order));

  // Group destinations by tripId
  const destinationsByTripId = new Map<string, typeof allDestinations>();
  for (const dest of allDestinations) {
    const list = destinationsByTripId.get(dest.tripId) || [];
    list.push(dest);
    destinationsByTripId.set(dest.tripId, list);
  }

  return tripList.map(trip => ({
    ...trip,
    destinations: destinationsByTripId.get(trip.id) || [],
  }));
}

