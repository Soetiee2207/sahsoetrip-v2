import { db } from './index';
import { trips, tripDestinations } from './schema';
import * as dotenv from 'dotenv';
dotenv.config();

async function runDemoSeed() {
  console.log('🏖️ Starting demo journey seed...');

  // 1. Resolve target Couple via environment constraints (similar to canonical seed)
  const sahEmail = process.env.SAH_ALLOWED_EMAIL;
  const soeEmail = process.env.SOE_ALLOWED_EMAIL;
  
  if (!sahEmail || !soeEmail) {
    console.error('❌ Missing SAH_ALLOWED_EMAIL or SOE_ALLOWED_EMAIL in environment.');
    process.exit(1);
  }

  try {
    const existingCouples = await db.query.couples.findMany();
    const coupleId = existingCouples[0]?.id;

    if (!coupleId) {
      console.error('❌ No Couple found. Please run the canonical seed (`npm run db:seed`) first.');
      process.exit(1);
    }

    // 2. Insert Temporary Test Trips
    console.log('Inserting temporary demo test trips...');
    const insertedTrips = await db.insert(trips).values([
      { coupleId, title: 'Demo Hanoi Trip', status: 'COMPLETED', datePrecision: 'DAY', startDate: '2023-01-01' },
      { coupleId, title: 'Demo Quang Ninh Trip', status: 'PLANNED', datePrecision: 'DAY', startDate: '2023-02-01' },
      { coupleId, title: 'Demo Ninh Binh Trip', status: 'COMPLETED', datePrecision: 'DAY', startDate: '2023-03-01' }
    ]).onConflictDoNothing().returning();
    
    if (insertedTrips.length === 3) {
      await db.insert(tripDestinations).values([
        { tripId: insertedTrips[0].id, provinceCode: '01', order: 1 }, // Hanoi
        { tripId: insertedTrips[1].id, provinceCode: '17', order: 1 }, // Quang Ninh
        { tripId: insertedTrips[2].id, provinceCode: '37', order: 1 }, // Ninh Binh
      ]).onConflictDoNothing();
      console.log('✅ Demo journey data seeded successfully.');
    } else {
      console.log('ℹ️ Demo trips might already exist (idempotent).');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Demo Seed failed:', error);
    process.exit(1);
  }
}

runDemoSeed();
