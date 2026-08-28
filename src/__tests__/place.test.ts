import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { places, tripPlaces, trips, tripDestinations, couples } from '@/db/schema';
import {
  createPlace,
  getPlaceById,
  listPlaces,
  updatePlace,
  deletePlace,
  attachPlaceToTrip,
  removePlaceFromTrip,
  getTripPlaces,
  PlaceDomainError,
} from '@/db/repositories/place.repository';
import { createTrip } from '@/db/repositories/trip.repository';
import { createPlaceSchema, updatePlaceSchema } from '@/lib/domain/place.service';
import { eq } from 'drizzle-orm';

describe('Place Domain & API Logic', () => {
  let coupleAId: string;
  let coupleBId: string;
  const provinceCodeHanoi = '01'; // Hà Nội
  const provinceCodeDanang = '48'; // Đà Nẵng
  const provinceCodeSaigon = '79'; // TP. Hồ Chí Minh

  beforeAll(async () => {
    // Create two isolated couples for authorization testing
    const [cA] = await db.insert(couples).values({ displayName: 'Test Couple A (Places)' }).returning({ id: couples.id });
    coupleAId = cA.id;

    const [cB] = await db.insert(couples).values({ displayName: 'Test Couple B (Places)' }).returning({ id: couples.id });
    coupleBId = cB.id;
  });

  afterAll(async () => {
    // Cleanup test data
    await db.delete(tripPlaces);
    await db.delete(tripDestinations);
    await db.delete(trips).where(eq(trips.coupleId, coupleAId));
    await db.delete(trips).where(eq(trips.coupleId, coupleBId));
    await db.delete(places).where(eq(places.coupleId, coupleAId));
    await db.delete(places).where(eq(places.coupleId, coupleBId));
    await db.delete(couples).where(eq(couples.id, coupleAId));
    await db.delete(couples).where(eq(couples.id, coupleBId));
  });

  describe('Zod Domain Validation', () => {
    it('accepts valid place creation input', () => {
      const valid = createPlaceSchema.parse({
        name: 'Hồ Hoàn Kiếm',
        provinceCode: '01',
        description: 'Trái tim của thủ đô',
        address: 'Hoàn Kiếm, Hà Nội',
        latitude: 21.0285,
        longitude: 105.8542,
      });

      expect(valid.name).toBe('Hồ Hoàn Kiếm');
      expect(valid.latitude).toBe(21.0285);
      expect(valid.longitude).toBe(105.8542);
    });

    it('accepts valid place update input', () => {
      const valid = updatePlaceSchema.parse({
        name: 'Hồ Gươm',
        latitude: '21.0285',
        longitude: '105.8542',
      });

      expect(valid.name).toBe('Hồ Gươm');
      expect(valid.latitude).toBe(21.0285);
    });

    it('rejects empty name', () => {
      expect(() =>
        createPlaceSchema.parse({
          name: '   ',
          provinceCode: '01',
        })
      ).toThrow();
    });

    it('rejects partial coordinates (latitude without longitude)', () => {
      expect(() =>
        createPlaceSchema.parse({
          name: 'Cafe Giảng',
          provinceCode: '01',
          latitude: 21.03,
        })
      ).toThrow(/Both latitude and longitude must be provided together/);
    });

    it('rejects partial coordinates on update', () => {
      expect(() =>
        updatePlaceSchema.parse({
          latitude: 21.03,
        })
      ).toThrow(/Both latitude and longitude must be provided together/);
    });

    it('rejects partial coordinates (longitude without latitude)', () => {
      expect(() =>
        createPlaceSchema.parse({
          name: 'Cafe Giảng',
          provinceCode: '01',
          longitude: 105.85,
        })
      ).toThrow(/Both latitude and longitude must be provided together/);
    });

    it('rejects out-of-range latitude (> 90)', () => {
      expect(() =>
        createPlaceSchema.parse({
          name: 'North Pole Spot',
          provinceCode: '01',
          latitude: 95.0,
          longitude: 105.0,
        })
      ).toThrow(/Latitude must be between -90 and 90/);
    });

    it('rejects out-of-range longitude (> 180)', () => {
      expect(() =>
        createPlaceSchema.parse({
          name: 'Far East Spot',
          provinceCode: '01',
          latitude: 21.0,
          longitude: 195.0,
        })
      ).toThrow(/Longitude must be between -180 and 180/);
    });
  });

  describe('Place Creation & Province Verification', () => {
    it('creates a place with valid province in repository', async () => {
      const placeId = await createPlace(coupleAId, {
        name: 'Văn Miếu Quốc Tử Giám',
        provinceCode: provinceCodeHanoi,
        description: 'Trường đại học đầu tiên',
        address: '58 Quốc Tử Giám, Đống Đa, Hà Nội',
        latitude: 21.0276,
        longitude: 105.8355,
      });

      expect(placeId).toBeDefined();

      const place = await getPlaceById(coupleAId, placeId);
      expect(place).toBeDefined();
      expect(place?.name).toBe('Văn Miếu Quốc Tử Giám');
      expect(place?.provinceCode).toBe(provinceCodeHanoi);
      expect(place?.provinceName).toBeDefined();
    });

    it('rejects place creation with unknown province code', async () => {
      await expect(
        createPlace(coupleAId, {
          name: 'Unknown Spot',
          provinceCode: 'UNKNOWN_999',
        })
      ).rejects.toThrow(PlaceDomainError);
    });
  });

  describe('Multi-Tenant Couple Authorization', () => {
    let placeAId: string;

    beforeAll(async () => {
      placeAId = await createPlace(coupleAId, {
        name: 'Couple A Secret Spot',
        provinceCode: provinceCodeHanoi,
      });
    });

    it('Couple B cannot read Couple A place', async () => {
      const place = await getPlaceById(coupleBId, placeAId);
      expect(place).toBeNull();
    });

    it('Couple B cannot update Couple A place', async () => {
      await expect(
        updatePlace(coupleBId, placeAId, { name: 'Attempted Hijack' })
      ).rejects.toThrow(PlaceDomainError);
    });

    it('Couple B cannot delete Couple A place', async () => {
      await expect(deletePlace(coupleBId, placeAId)).rejects.toThrow(PlaceDomainError);
    });

    it('listPlaces for Couple B does not return Couple A places', async () => {
      const listB = await listPlaces(coupleBId);
      expect(listB.some((p) => p.id === placeAId)).toBe(false);
    });
  });

  describe('Province Immutability & Update', () => {
    it('updates place metadata without altering provinceCode', async () => {
      const placeId = await createPlace(coupleAId, {
        name: 'Original Name',
        provinceCode: provinceCodeDanang,
        address: 'Old Address',
      });

      await updatePlace(coupleAId, placeId, {
        name: 'Updated Name',
        address: 'New Address',
        latitude: 16.0544,
        longitude: 108.2022,
      });

      const updated = await getPlaceById(coupleAId, placeId);
      expect(updated?.name).toBe('Updated Name');
      expect(updated?.address).toBe('New Address');
      expect(updated?.provinceCode).toBe(provinceCodeDanang); // Immutable
      expect(Number(updated?.latitude)).toBeCloseTo(16.0544, 4);
    });
  });

  describe('TripPlace Attachment Rules', () => {
    let tripHanoiId: string;
    let placeHanoiId: string;
    let placeSaigonId: string;

    beforeAll(async () => {
      // Create a trip to Hanoi only
      tripHanoiId = await createTrip(coupleAId, {
        title: 'Hanoi Autumn Journey',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2026-10-01',
        destinations: [{ provinceCode: provinceCodeHanoi, order: 1 }],
      });

      // Create a place in Hanoi
      placeHanoiId = await createPlace(coupleAId, {
        name: 'Nhà Hát Lớn Hà Nội',
        provinceCode: provinceCodeHanoi,
      });

      // Create a place in Saigon
      placeSaigonId = await createPlace(coupleAId, {
        name: 'Bưu Điện Trung Tâm',
        provinceCode: provinceCodeSaigon,
      });
    });

    it('attaches place to trip when place province matches trip destination', async () => {
      const tripPlaceId = await attachPlaceToTrip(coupleAId, tripHanoiId, {
        placeId: placeHanoiId,
        order: 1,
        visitDate: '2026-10-02',
      });

      expect(tripPlaceId).toBeDefined();

      const tripPlacesList = await getTripPlaces(coupleAId, tripHanoiId);
      expect(tripPlacesList).toHaveLength(1);
      expect(tripPlacesList[0].placeName).toBe('Nhà Hát Lớn Hà Nội');
      expect(tripPlacesList[0].visitDate).toBe('2026-10-02');
    });

    it('rejects attaching place from a province NOT in trip destinations', async () => {
      // Attempt to attach Saigon place to a Hanoi-only trip
      await expect(
        attachPlaceToTrip(coupleAId, tripHanoiId, {
          placeId: placeSaigonId,
        })
      ).rejects.toThrow(/is not a destination of this Trip/);
    });

    it('rejects foreign couple attaching place to trip', async () => {
      await expect(
        attachPlaceToTrip(coupleBId, tripHanoiId, {
          placeId: placeHanoiId,
        })
      ).rejects.toThrow(PlaceDomainError);
    });

    it('rejects attaching foreign couple place to trip', async () => {
      const placeB = await createPlace(coupleBId, {
        name: 'Couple B Place in Hanoi',
        provinceCode: provinceCodeHanoi,
      });

      await expect(
        attachPlaceToTrip(coupleAId, tripHanoiId, {
          placeId: placeB,
        })
      ).rejects.toThrow(PlaceDomainError);
    });

    it('removing trip place does not delete the underlying place', async () => {
      await removePlaceFromTrip(coupleAId, tripHanoiId, placeHanoiId);

      const tripPlacesList = await getTripPlaces(coupleAId, tripHanoiId);
      expect(tripPlacesList).toHaveLength(0);

      // Place still exists
      const placeStillExists = await getPlaceById(coupleAId, placeHanoiId);
      expect(placeStillExists).toBeDefined();
      expect(placeStillExists?.name).toBe('Nhà Hát Lớn Hà Nội');
    });
  });

  describe('Deletion & Cascade Behavior', () => {
    it('deleting place removes trip_places association and leaves trip intact', async () => {
      // 1. Create a trip & place
      const tripId = await createTrip(coupleAId, {
        title: 'Cascade Test Trip',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2026-11-01',
        destinations: [{ provinceCode: provinceCodeHanoi, order: 1 }],
      });

      const placeId = await createPlace(coupleAId, {
        name: 'Temporary Place',
        provinceCode: provinceCodeHanoi,
      });

      // 2. Attach place
      await attachPlaceToTrip(coupleAId, tripId, { placeId });

      let attached = await getTripPlaces(coupleAId, tripId);
      expect(attached).toHaveLength(1);

      // 3. Delete place
      await deletePlace(coupleAId, placeId);

      // 4. Check place is gone
      const deletedPlace = await getPlaceById(coupleAId, placeId);
      expect(deletedPlace).toBeNull();

      // 5. Check trip place association is cascaded
      attached = await getTripPlaces(coupleAId, tripId);
      expect(attached).toHaveLength(0);
    });
  });
});
