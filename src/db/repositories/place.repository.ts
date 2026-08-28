import { eq, and, asc } from 'drizzle-orm';
import { db } from '../index';
import { places, tripPlaces, trips, tripDestinations, provinces } from '../schema';

export class PlaceDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PlaceDomainError';
  }
}

export type CreatePlaceInput = {
  name: string;
  provinceCode: string;
  description?: string | null;
  address?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
};

export type UpdatePlaceInput = {
  name?: string;
  description?: string | null;
  address?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
};

export async function listPlaces(coupleId: string, filters?: { provinceCode?: string }) {
  const conditions = [eq(places.coupleId, coupleId)];
  if (filters?.provinceCode) {
    conditions.push(eq(places.provinceCode, filters.provinceCode));
  }

  return await db
    .select({
      id: places.id,
      coupleId: places.coupleId,
      provinceCode: places.provinceCode,
      provinceName: provinces.name,
      provinceNameEn: provinces.nameEn,
      name: places.name,
      description: places.description,
      address: places.address,
      latitude: places.latitude,
      longitude: places.longitude,
    })
    .from(places)
    .innerJoin(provinces, eq(places.provinceCode, provinces.code))
    .where(and(...conditions))
    .orderBy(asc(places.name));
}

export async function getPlaceById(coupleId: string, placeId: string) {
  const rows = await db
    .select({
      id: places.id,
      coupleId: places.coupleId,
      provinceCode: places.provinceCode,
      provinceName: provinces.name,
      provinceNameEn: provinces.nameEn,
      region: provinces.region,
      adminType: provinces.adminType,
      name: places.name,
      description: places.description,
      address: places.address,
      latitude: places.latitude,
      longitude: places.longitude,
    })
    .from(places)
    .innerJoin(provinces, eq(places.provinceCode, provinces.code))
    .where(and(eq(places.id, placeId), eq(places.coupleId, coupleId)));

  return rows[0] || null;
}

export async function createPlace(coupleId: string, input: CreatePlaceInput) {
  // 1. Verify province exists in 63 historical provinces
  const province = await db.query.provinces.findFirst({
    where: eq(provinces.code, input.provinceCode),
  });

  if (!province) {
    throw new PlaceDomainError(`Province code '${input.provinceCode}' does not exist.`);
  }

  const [inserted] = await db
    .insert(places)
    .values({
      coupleId,
      provinceCode: input.provinceCode,
      name: input.name,
      description: input.description ?? null,
      address: input.address ?? null,
      latitude: input.latitude !== null && input.latitude !== undefined ? input.latitude.toString() : null,
      longitude: input.longitude !== null && input.longitude !== undefined ? input.longitude.toString() : null,
    })
    .returning({ id: places.id });

  return inserted.id;
}

export async function updatePlace(coupleId: string, placeId: string, input: UpdatePlaceInput) {
  const existing = await db.query.places.findFirst({
    where: and(eq(places.id, placeId), eq(places.coupleId, coupleId)),
  });

  if (!existing) {
    throw new PlaceDomainError('Place not found or unauthorized');
  }

  const updateValues: Record<string, unknown> = {};
  if (input.name !== undefined) updateValues.name = input.name;
  if (input.description !== undefined) updateValues.description = input.description;
  if (input.address !== undefined) updateValues.address = input.address;
  if (input.latitude !== undefined) {
    updateValues.latitude = input.latitude !== null ? input.latitude.toString() : null;
  }
  if (input.longitude !== undefined) {
    updateValues.longitude = input.longitude !== null ? input.longitude.toString() : null;
  }

  if (Object.keys(updateValues).length === 0) {
    return;
  }

  await db
    .update(places)
    .set(updateValues)
    .where(and(eq(places.id, placeId), eq(places.coupleId, coupleId)));
}

export async function deletePlace(coupleId: string, placeId: string) {
  const existing = await db.query.places.findFirst({
    where: and(eq(places.id, placeId), eq(places.coupleId, coupleId)),
  });

  if (!existing) {
    throw new PlaceDomainError('Place not found or unauthorized');
  }

  await db.delete(places).where(and(eq(places.id, placeId), eq(places.coupleId, coupleId)));
}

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

export async function attachPlaceToTrip(
  coupleId: string,
  tripId: string,
  input: { placeId: string; order?: number | null; visitDate?: string | null }
) {
  return await db.transaction(async (tx) => {
    // 1. Check trip belongs to couple
    const trip = await tx.query.trips.findFirst({
      where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)),
    });
    if (!trip) {
      throw new PlaceDomainError('Trip not found or unauthorized');
    }

    // 2. Check place belongs to couple
    const place = await tx.query.places.findFirst({
      where: and(eq(places.id, input.placeId), eq(places.coupleId, coupleId)),
    });
    if (!place) {
      throw new PlaceDomainError('Place not found or unauthorized');
    }

    // 3. Check place's province is included in tripDestinations
    const matchingDestination = await tx.query.tripDestinations.findFirst({
      where: and(
        eq(tripDestinations.tripId, tripId),
        eq(tripDestinations.provinceCode, place.provinceCode)
      ),
    });

    if (!matchingDestination) {
      throw new PlaceDomainError(
        `Cannot attach place: Province '${place.provinceCode}' is not a destination of this Trip.`
      );
    }

    // 4. Check if already attached
    const existing = await tx.query.tripPlaces.findFirst({
      where: and(eq(tripPlaces.tripId, tripId), eq(tripPlaces.placeId, input.placeId)),
    });
    if (existing) {
      throw new PlaceDomainError('Place is already attached to this trip');
    }

    // 5. Insert
    const [inserted] = await tx
      .insert(tripPlaces)
      .values({
        tripId,
        placeId: input.placeId,
        order: input.order ?? null,
        visitDate: input.visitDate ?? null,
      })
      .returning({ id: tripPlaces.id });

    return inserted.id;
  });
}

export async function removePlaceFromTrip(coupleId: string, tripId: string, placeId: string) {
  // Check trip belongs to couple
  const trip = await db.query.trips.findFirst({
    where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)),
  });
  if (!trip) {
    throw new PlaceDomainError('Trip not found or unauthorized');
  }

  const result = await db
    .delete(tripPlaces)
    .where(and(eq(tripPlaces.tripId, tripId), eq(tripPlaces.placeId, placeId)))
    .returning({ id: tripPlaces.id });

  if (result.length === 0) {
    throw new PlaceDomainError('Place was not attached to this trip');
  }
}

export async function getTripPlaces(coupleId: string, tripId: string) {
  const trip = await db.query.trips.findFirst({
    where: and(eq(trips.id, tripId), eq(trips.coupleId, coupleId)),
  });
  if (!trip) {
    throw new PlaceDomainError('Trip not found or unauthorized');
  }

  return await db
    .select({
      id: tripPlaces.id,
      tripId: tripPlaces.tripId,
      placeId: tripPlaces.placeId,
      order: tripPlaces.order,
      visitDate: tripPlaces.visitDate,
      placeName: places.name,
      description: places.description,
      address: places.address,
      provinceCode: places.provinceCode,
      provinceName: provinces.name,
      latitude: places.latitude,
      longitude: places.longitude,
    })
    .from(tripPlaces)
    .innerJoin(places, eq(tripPlaces.placeId, places.id))
    .innerJoin(provinces, eq(places.provinceCode, provinces.code))
    .where(eq(tripPlaces.tripId, tripId))
    .orderBy(asc(tripPlaces.order), asc(places.name));
}
