import { db } from './index';
import { provinces, users, couples, coupleMembers } from './schema';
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
  
  // Insert Users
  const insertedUsers = await db.insert(users).values([
    { name: 'Sah', email: 'sah@example.com' },
    { name: 'Soe', email: 'soe@example.com' }
  ]).onConflictDoNothing().returning();

  let sahId, soeId;
  
  if (insertedUsers.length === 2) {
    sahId = insertedUsers[0].id;
    soeId = insertedUsers[1].id;
  } else {
    // If they already exist, fetch them
    const existingUsers = await db.query.users.findMany();
    sahId = existingUsers.find(u => u.email === 'sah@example.com')?.id;
    soeId = existingUsers.find(u => u.email === 'soe@example.com')?.id;
  }

  if (sahId && soeId) {
    // Insert Couple
    const insertedCouples = await db.insert(couples).values([
      { displayName: 'Sah & Soe' }
    ]).onConflictDoNothing().returning();

    const coupleId = insertedCouples.length > 0 ? insertedCouples[0].id : null;

    if (coupleId) {
      // Insert Members
      await db.insert(coupleMembers).values([
        { coupleId, userId: sahId, role: 'OWNER' },
        { coupleId, userId: soeId, role: 'OWNER' }
      ]).onConflictDoNothing();
    }
  }

  console.log('✅ Seed completed successfully!');
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
