import { db } from './index';
import { provinces, users, couples, coupleMembers, trips, tripDestinations } from './schema';
import * as fs from 'fs';
import * as path from 'path';

async function runSeed() {
  console.log('🌱 Starting database seed...');

  // 1. Seed Provinces
  const provincesPath = path.join(process.cwd(), 'public/map/historical-63/provinces.json');
  if (!fs.existsSync(provincesPath)) {
    throw new Error(`Canonical metadata not found at ${provincesPath}. Must be run from project root.`);
  }

  const rawData = fs.readFileSync(provincesPath, 'utf8');
  const metadata = JSON.parse(rawData);

  if (metadata.length !== 63) {
    throw new Error(`Validation failed: Expected 63 features, got ${metadata.length}`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const provinceRecords = metadata.map((props: Record<string, any>) => {
    if (!props.code || !props.name || !props.name_en || !props.region || !props.admin_type || !props.geometry_id) {
      throw new Error(`Validation failed: Province missing required properties: ${JSON.stringify(props)}`);
    }

    return {
      code: props.code,
      name: props.name,
      nameEn: props.name_en,
      region: props.region, 
      adminType: props.admin_type,
      geometryId: props.geometry_id, 
    };
  });

  // Verify uniqueness of codes
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const codes = provinceRecords.map((p: Record<string, any>) => p.code);
  if (new Set(codes).size !== 63) {
    throw new Error(`Validation failed: Province codes are not unique.`);
  }

  // Idempotent insert
  console.log('Inserting 63 historical provinces...');
  await db.insert(provinces).values(provinceRecords).onConflictDoNothing();

  // 2. Seed Initial Users and Couple (for Dev)
  console.log('Inserting initial Sah & Soe users and Couple boundary...');
  
  const sahEmail = process.env.SAH_ALLOWED_EMAIL;
  const soeEmail = process.env.SOE_ALLOWED_EMAIL;

  if (!sahEmail || !soeEmail) {
    console.error('❌ Seed aborted: SAH_ALLOWED_EMAIL and SOE_ALLOWED_EMAIL must be provided in the environment.');
    console.error('Please configure your .env file with authorized GitHub emails. Pure development environments cannot proceed without these.');
    process.exit(1);
  }

  const normalizedSahEmail = sahEmail.trim().toLowerCase();
  const normalizedSoeEmail = soeEmail.trim().toLowerCase();

  // Insert Users
  const insertedUsers = await db.insert(users).values([
    { name: 'Sah', email: normalizedSahEmail },
    { name: 'Soe', email: normalizedSoeEmail }
  ]).onConflictDoNothing().returning();

  let sahId, soeId;
  
  if (insertedUsers.length === 2) {
    sahId = insertedUsers[0].id;
    soeId = insertedUsers[1].id;
  } else {
    // If they already exist, fetch them
    const existingUsers = await db.query.users.findMany();
    sahId = existingUsers.find(u => u.email === normalizedSahEmail)?.id;
    soeId = existingUsers.find(u => u.email === normalizedSoeEmail)?.id;
  }

  if (sahId && soeId) {
    // Insert Couple
    const insertedCouples = await db.insert(couples).values([
      { displayName: 'Sah & Soe' }
    ]).onConflictDoNothing().returning();

    // The logic here is basic, just taking the first couple for the seed
    const existingCouples = await db.query.couples.findMany();
    const coupleId = insertedCouples.length > 0 ? insertedCouples[0].id : existingCouples[0]?.id;

    if (coupleId) {
      // Insert Members
      await db.insert(coupleMembers).values([
        { coupleId, userId: sahId, role: 'OWNER' },
        { coupleId, userId: soeId, role: 'OWNER' }
      ]).onConflictDoNothing();

      // 3. Seed Temporary Test Trips
      console.log('Inserting temporary test trips...');
      const insertedTrips = await db.insert(trips).values([
        { coupleId, title: 'Hanoi Trip', status: 'COMPLETED', datePrecision: 'DAY', startDate: '2023-01-01' },
        { coupleId, title: 'Quang Ninh Trip', status: 'PLANNED', datePrecision: 'DAY', startDate: '2023-02-01' },
        { coupleId, title: 'Ninh Binh Trip', status: 'COMPLETED', datePrecision: 'DAY', startDate: '2023-03-01' }
      ]).onConflictDoNothing().returning();
      
      if (insertedTrips.length === 3) {
        await db.insert(tripDestinations).values([
          { tripId: insertedTrips[0].id, provinceCode: '01', order: 1 }, // Hanoi
          { tripId: insertedTrips[1].id, provinceCode: '17', order: 1 }, // Quang Ninh
          { tripId: insertedTrips[2].id, provinceCode: '37', order: 1 }, // Ninh Binh
        ]).onConflictDoNothing();
      }
    }
  }

  console.log('✅ Seed completed successfully!');
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
