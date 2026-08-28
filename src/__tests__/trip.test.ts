import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { db } from '@/db';
import { trips, tripDestinations, couples, coupleMembers, users, provinces } from '@/db/schema';
import { createTrip, getTripById, deleteTrip, updateTrip, addDestination, reorderDestinations, deleteDestination } from '@/db/repositories/trip.repository';
import { getProvinceJourneyStates } from '@/db/repositories/journey.repository';
import { eq } from 'drizzle-orm';
import { TripDomainError } from '@/db/repositories/trip.repository';
import { InvalidTripStateTransitionError } from '@/lib/domain/trip-status';

describe('Trip CRUD & Domain Logic', () => {
  let coupleAId: string;
  let coupleBId: string;
  let provinceCode1 = '01'; // Hà Nội
  let provinceCode2 = '17'; // Quảng Ninh
  let provinceCode3 = '37'; // Ninh Bình

  beforeAll(async () => {
    // We assume the DB is already migrated and provinces are seeded.
    // Create two isolated couples for auth testing
    const [cA] = await db.insert(couples).values({ displayName: 'Test Couple A' }).returning({ id: couples.id });
    coupleAId = cA.id;
    
    const [cB] = await db.insert(couples).values({ displayName: 'Test Couple B' }).returning({ id: couples.id });
    coupleBId = cB.id;
  });

  afterAll(async () => {
    // Cleanup the test trips first since onDelete is restrict
    await db.delete(trips).where(eq(trips.coupleId, coupleAId));
    await db.delete(trips).where(eq(trips.coupleId, coupleBId));
    // Cleanup the test couples
    await db.delete(couples).where(eq(couples.id, coupleAId));
    await db.delete(couples).where(eq(couples.id, coupleBId));
  });

  describe('Creation Validation', () => {
    it('creates a valid trip', async () => {
      const tripId = await createTrip(coupleAId, {
        title: 'Test Trip',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });

      expect(tripId).toBeDefined();

      const result = await getTripById(coupleAId, tripId);
      expect(result).toBeDefined();
      expect(result?.trip.title).toBe('Test Trip');
      expect(result?.destinations).toHaveLength(1);
    });

    it('rolls back on invalid province', async () => {
      await expect(createTrip(coupleAId, {
        title: 'Bad Province Trip',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: 'XYZ_INVALID', order: 1 }]
      })).rejects.toThrow(TripDomainError);
    });
  });

  describe('Authorization Constraints', () => {
    let tripId: string;

    beforeAll(async () => {
      tripId = await createTrip(coupleAId, {
        title: 'Couple A Trip',
        status: 'DRAFT',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
    });

    it('Couple B cannot access Couple A trip', async () => {
      const result = await getTripById(coupleBId, tripId);
      expect(result).toBeNull();
    });

    it('Couple B cannot update Couple A trip', async () => {
      await expect(updateTrip(coupleBId, tripId, { title: 'Hacked' }))
        .rejects.toThrow(TripDomainError);
    });

    it('Couple B cannot delete Couple A trip', async () => {
      await expect(deleteTrip(coupleBId, tripId))
        .rejects.toThrow(TripDomainError);
    });
  });

  describe('State Transitions', () => {
    let tripId: string;

    beforeEach(async () => {
      // Create a fresh DRAFT trip for each transition sequence test
      tripId = await createTrip(coupleAId, {
        title: 'Transition Trip',
        status: 'DRAFT',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
    });

    describe('Valid Transitions', () => {
      it('allows DRAFT -> PLANNED', async () => {
        await expect(updateTrip(coupleAId, tripId, { status: 'PLANNED' })).resolves.not.toThrow();
      });

      it('allows DRAFT -> CANCELLED', async () => {
        await expect(updateTrip(coupleAId, tripId, { status: 'CANCELLED' })).resolves.not.toThrow();
      });

      it('allows PLANNED -> DRAFT', async () => {
        await updateTrip(coupleAId, tripId, { status: 'PLANNED' });
        await expect(updateTrip(coupleAId, tripId, { status: 'DRAFT' })).resolves.not.toThrow();
      });

      it('allows PLANNED -> IN_PROGRESS', async () => {
        await updateTrip(coupleAId, tripId, { status: 'PLANNED' });
        await expect(updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' })).resolves.not.toThrow();
      });

      it('allows PLANNED -> CANCELLED', async () => {
        await updateTrip(coupleAId, tripId, { status: 'PLANNED' });
        await expect(updateTrip(coupleAId, tripId, { status: 'CANCELLED' })).resolves.not.toThrow();
      });

      it('allows IN_PROGRESS -> COMPLETED', async () => {
        await updateTrip(coupleAId, tripId, { status: 'PLANNED' });
        await updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' });
        await expect(updateTrip(coupleAId, tripId, { status: 'COMPLETED' })).resolves.not.toThrow();
      });

      it('allows IN_PROGRESS -> CANCELLED', async () => {
        await updateTrip(coupleAId, tripId, { status: 'PLANNED' });
        await updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' });
        await expect(updateTrip(coupleAId, tripId, { status: 'CANCELLED' })).resolves.not.toThrow();
      });
    });

    describe('Invalid Transitions', () => {
      it('blocks DRAFT -> IN_PROGRESS', async () => {
        await expect(updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' })).rejects.toThrow(InvalidTripStateTransitionError);
      });

      it('blocks DRAFT -> COMPLETED', async () => {
        await expect(updateTrip(coupleAId, tripId, { status: 'COMPLETED' })).rejects.toThrow(InvalidTripStateTransitionError);
      });

      it('blocks PLANNED -> COMPLETED', async () => {
        await updateTrip(coupleAId, tripId, { status: 'PLANNED' });
        await expect(updateTrip(coupleAId, tripId, { status: 'COMPLETED' })).rejects.toThrow(InvalidTripStateTransitionError);
      });

      it('blocks COMPLETED -> PLANNED', async () => {
        await updateTrip(coupleAId, tripId, { status: 'PLANNED' });
        await updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' });
        await updateTrip(coupleAId, tripId, { status: 'COMPLETED' });
        await expect(updateTrip(coupleAId, tripId, { status: 'PLANNED' })).rejects.toThrow(InvalidTripStateTransitionError);
      });

      it('blocks COMPLETED -> CANCELLED', async () => {
        await updateTrip(coupleAId, tripId, { status: 'PLANNED' });
        await updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' });
        await updateTrip(coupleAId, tripId, { status: 'COMPLETED' });
        await expect(updateTrip(coupleAId, tripId, { status: 'CANCELLED' })).rejects.toThrow(InvalidTripStateTransitionError);
      });

      it('blocks CANCELLED -> PLANNED', async () => {
        await updateTrip(coupleAId, tripId, { status: 'CANCELLED' });
        await expect(updateTrip(coupleAId, tripId, { status: 'PLANNED' })).rejects.toThrow(InvalidTripStateTransitionError);
      });

      it('blocks CANCELLED -> IN_PROGRESS', async () => {
        await updateTrip(coupleAId, tripId, { status: 'CANCELLED' });
        await expect(updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' })).rejects.toThrow(InvalidTripStateTransitionError);
      });
    });
  });

  describe('Destination Management & Reordering', () => {
    let tripId: string;
    let d1Id: string;
    let d2Id: string;
    let d3Id: string;

    beforeAll(async () => {
      tripId = await createTrip(coupleAId, {
        title: 'Destinations Trip',
        status: 'DRAFT',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
      const data = await getTripById(coupleAId, tripId);
      d1Id = data!.destinations[0].id;
    });

    it('adds destinations', async () => {
      await addDestination(coupleAId, tripId, { provinceCode: provinceCode2, order: 2 });
      await addDestination(coupleAId, tripId, { provinceCode: provinceCode3, order: 3 });

      const data = await getTripById(coupleAId, tripId);
      expect(data?.destinations).toHaveLength(3);
      
      d2Id = data!.destinations[1].id;
      d3Id = data!.destinations[2].id;
    });

    it('reorders destinations atomically', async () => {
      // Current order: d1(1), d2(2), d3(3)
      // New order: d3(1), d1(2), d2(3)
      await reorderDestinations(coupleAId, tripId, [d3Id, d1Id, d2Id]);

      const data = await getTripById(coupleAId, tripId);
      expect(data?.destinations[0].id).toBe(d3Id);
      expect(data?.destinations[0].order).toBe(1);
      
      expect(data?.destinations[1].id).toBe(d1Id);
      expect(data?.destinations[1].order).toBe(2);
      
      expect(data?.destinations[2].id).toBe(d2Id);
      expect(data?.destinations[2].order).toBe(3);
    });

    it('deletes a destination', async () => {
      await deleteDestination(coupleAId, tripId, d1Id);
      const data = await getTripById(coupleAId, tripId);
      expect(data?.destinations).toHaveLength(2);
    });
  });

  describe('Derived Province Journey Status Tests', () => {
    afterEach(async () => {
      // Clean up trips for coupleA after each test to ensure a clean slate for derivation tests
      await db.delete(trips).where(eq(trips.coupleId, coupleAId));
    });

    it('derives NOT_VISITED for DRAFT only', async () => {
      await createTrip(coupleAId, {
        title: 'Draft Trip',
        status: 'DRAFT',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
      const states = await getProvinceJourneyStates(coupleAId);
      const state = states.find(s => s.code === provinceCode1);
      expect(state?.status ?? 'NOT_VISITED').toBe('NOT_VISITED');
    });

    it('derives NOT_VISITED for CANCELLED only', async () => {
      const tripId = await createTrip(coupleAId, {
        title: 'Cancelled Trip',
        status: 'DRAFT',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
      await updateTrip(coupleAId, tripId, { status: 'CANCELLED' });
      const states = await getProvinceJourneyStates(coupleAId);
      const state = states.find(s => s.code === provinceCode1);
      expect(state?.status ?? 'NOT_VISITED').toBe('NOT_VISITED');
    });

    it('derives PLANNING for PLANNED', async () => {
      await createTrip(coupleAId, {
        title: 'Planned Trip',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
      const states = await getProvinceJourneyStates(coupleAId);
      const state = states.find(s => s.code === provinceCode1);
      expect(state?.status).toBe('PLANNING');
    });

    it('derives PLANNING for IN_PROGRESS', async () => {
      const tripId = await createTrip(coupleAId, {
        title: 'In Progress Trip',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
      await updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' });
      const states = await getProvinceJourneyStates(coupleAId);
      const state = states.find(s => s.code === provinceCode1);
      expect(state?.status).toBe('PLANNING');
    });

    it('derives VISITED for COMPLETED', async () => {
      const tripId = await createTrip(coupleAId, {
        title: 'Completed Trip',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
      await updateTrip(coupleAId, tripId, { status: 'IN_PROGRESS' });
      await updateTrip(coupleAId, tripId, { status: 'COMPLETED' });
      const states = await getProvinceJourneyStates(coupleAId);
      const state = states.find(s => s.code === provinceCode1);
      expect(state?.status).toBe('VISITED');
    });

    it('derives VISITED for COMPLETED + future PLANNED', async () => {
      // Completed trip
      const t1 = await createTrip(coupleAId, {
        title: 'Completed Trip',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2023-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });
      await updateTrip(coupleAId, t1, { status: 'IN_PROGRESS' });
      await updateTrip(coupleAId, t1, { status: 'COMPLETED' });

      // Future planned trip
      await createTrip(coupleAId, {
        title: 'Future Trip',
        status: 'PLANNED',
        datePrecision: 'DAY',
        startDate: '2024-01-01',
        destinations: [{ provinceCode: provinceCode1, order: 1 }]
      });

      const states = await getProvinceJourneyStates(coupleAId);
      const state = states.find(s => s.code === provinceCode1);
      // VISITED should take precedence
      expect(state?.status).toBe('VISITED');
    });
  });
});
